/* ============================================================
   Decred Koban Web — Dedicated Rust/WASM Web Worker
   Handles:
   - OPFS FileSystemSyncAccessHandle (.redb) + IndexedDB fallback
   - Compact-Filter Web-SPV (/api/v1/spv/headers.bin + /ws/p2p + /api/v1/spv/block)
   - StakeShuffle CoinJoin P2P pump & 1s epoch timer
   - Local streaming SHA-256 dcrtime hashing & Merkle verification
   - Politeia / Agendas / Treasury / Raw Tx broadcast forwarders
   ============================================================ */

import initWasm, { KobanWasmEngine } from './pkg/koban_wasm.js?v=4';

const META_DB_NAME = 'koban-web-meta-v1';
const META_DB_VERSION = 1;
const STORE_WALLETS = 'wallets';
const STORE_SETTINGS = 'settings';
const STORE_PROOFS = 'dcrtime_proofs';
const STORE_FALLBACK = 'redb_fallback';
const DEFAULT_API_BASE = 'https://data.dcr.pw';
const PVER_DEFAULT = 11;
const MAX_CFILTER_PIPELINE = 6;

let engine = null;
let opfsSupported = false;
let activeWalletId = null;
let activeStorageKind = 'memory';
let activeMode = 'none';
let spvWs = null;
let spvWsReady = false;
let spvPver = PVER_DEFAULT;
let spvSyncing = false;
let cfilterInFlightCount = 0;
let cfilterWatchdog = null;
let spvReconnectTimer = null;
let spvTimer = null;
let mixTimer = null;
let serverHeadersChunkCap = 50_000;
let serverHeadersCapEndpoint = '';
let serverHeadersCapVerified = false;
let cachedSettings = {
  apiBase: DEFAULT_API_BASE,
  strictPrivacy: false,
};
let spvState = {
  status: 'idle',
  tipHeight: 0,
  networkHeight: 0,
  pendingCfilters: 0,
  detail: 'Waiting to connect to Web-SPV endpoint.',
};

/* ============================================================
   IndexedDB Metadata & Fallback Persistence
   ============================================================ */
function openMetaDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(META_DB_NAME, META_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_WALLETS)) {
        db.createObjectStore(STORE_WALLETS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
        db.createObjectStore(STORE_SETTINGS, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(STORE_PROOFS)) {
        db.createObjectStore(STORE_PROOFS, { keyPath: 'digest' });
      }
      if (!db.objectStoreNames.contains(STORE_FALLBACK)) {
        db.createObjectStore(STORE_FALLBACK, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed opening IndexedDB'));
  });
}

async function idbGetAll(storeName) {
  const db = await openMetaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const req = tx.objectStore(storeName).getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet(storeName, key) {
  const db = await openMetaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const req = tx.objectStore(storeName).get(key);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

async function idbPut(storeName, value) {
  const db = await openMetaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).put(value);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbDelete(storeName, key) {
  const db = await openMetaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/* ============================================================
   OPFS SyncAccessHandle Helpers
   ============================================================ */
async function probeOpfsSupport() {
  try {
    if (!self.navigator || !navigator.storage || typeof navigator.storage.getDirectory !== 'function') {
      return false;
    }
    const root = await navigator.storage.getDirectory();
    const dir = await root.getDirectoryHandle('koban-wallets', { create: true });
    const fh = await dir.getFileHandle('.probe', { create: true });
    if (typeof fh.createSyncAccessHandle !== 'function') {
      await dir.removeEntry('.probe').catch(() => {});
      return false;
    }
    const syncHandle = await fh.createSyncAccessHandle();
    syncHandle.close();
    await dir.removeEntry('.probe').catch(() => {});
    return true;
  } catch {
    return false;
  }
}

async function openOpfsHandle(walletId, create) {
  const root = await navigator.storage.getDirectory();
  const dir = await root.getDirectoryHandle('koban-wallets', { create: true });
  const fh = await dir.getFileHandle(`${walletId}.redb`, { create });
  return fh.createSyncAccessHandle();
}

async function deleteOpfsFile(walletId) {
  try {
    const root = await navigator.storage.getDirectory();
    const dir = await root.getDirectoryHandle('koban-wallets', { create: true });
    await dir.removeEntry(`${walletId}.redb`);
  } catch {
    // Ignore missing OPFS file
  }
}

async function persistFallbackSnapshotIfNeeded() {
  if (!engine || !activeWalletId || activeStorageKind !== 'indexeddb') {
    return;
  }
  const bytes = engine.memory_db_snapshot();
  if (bytes) {
    await idbPut(STORE_FALLBACK, {
      id: activeWalletId,
      bytes: new Uint8Array(bytes),
      updatedAt: Date.now(),
    });
  }
}

function emitEvent(type, payload) {
  self.postMessage({ event: type, payload });
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function b64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

function b64ToUtf8(b64) {
  return new TextDecoder('utf-8', { fatal: false }).decode(b64ToBytes(b64));
}

function canonicalNetworkName(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (s === 'main' || s === 'mainnet') return 'mainnet';
  if (s === 'test' || s === 'testnet' || s === 'testnet3') return 'testnet';
  if (s === 'sim' || s === 'simnet') return 'simnet';
  return s;
}

function normalizeApiBase(raw) {
  const s = (raw || DEFAULT_API_BASE).trim().replace(/\/+$/, '');
  return s || DEFAULT_API_BASE;
}

function wsUrlFromApiBase(apiBase) {
  const u = new URL(apiBase);
  u.protocol = u.protocol === 'https:' ? 'wss:' : 'ws:';
  u.pathname = `${u.pathname.replace(/\/+$/, '')}/ws/p2p`;
  u.search = '';
  return u.toString();
}

function pushSnapshot() {
  if (!engine) return null;
  const raw = engine.dispatch('snapshot', JSON.stringify({ now_ms: Date.now() }));
  const snap = JSON.parse(raw);
  if (typeof snap.tip_height === 'number') {
    spvState.tipHeight = snap.tip_height;
  }
  if (typeof snap.pending_cfilters === 'number') {
    spvState.pendingCfilters = snap.pending_cfilters;
  }
  emitEvent('snapshot', snap);
  return snap;
}

/* ============================================================
   Compact-Filter Web-SPV + /ws/p2p StakeShuffle Transport
   ============================================================ */
function stopNetworkLoops() {
  if (spvTimer) {
    clearInterval(spvTimer);
    spvTimer = null;
  }
  if (mixTimer) {
    clearInterval(mixTimer);
    mixTimer = null;
  }
  if (cfilterWatchdog) {
    clearTimeout(cfilterWatchdog);
    cfilterWatchdog = null;
  }
  if (spvReconnectTimer) {
    clearTimeout(spvReconnectTimer);
    spvReconnectTimer = null;
  }
  spvWsReady = false;
  resetCfilterPipeline();
  if (spvWs) {
    try {
      spvWs.close();
    } catch {
      // ignore
    }
    spvWs = null;
  }
}

function updateSpvState(patch) {
  spvState = { ...spvState, ...patch };
  emitEvent('spv', spvState);
}

async function fetchNetworkTip(apiBase) {
  const resp = await fetch(`${apiBase}/api/v1/status`, { cache: 'no-store' });
  if (!resp.ok) {
    throw new Error(`status HTTP ${resp.status}`);
  }
  const data = await resp.json();
  const h = Number(
    data.indexed_height ??
    data.header_height ??
    data.best_block_height ??
    data.height ??
    data.bestblockheight ??
    0,
  );
  if (Number.isFinite(h) && h > 0) {
    updateSpvState({ networkHeight: Math.max(spvState.networkHeight, h) });
  }
  return data;
}

async function fetchHeadersChunk(apiBase, fromHeight, count) {
  const url = `${apiBase}/api/v1/spv/headers.bin?from=${fromHeight}&count=${count}`;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const resp = await fetch(url, { cache: 'no-store' });
    if (resp.status === 404) {
      return { status: 404, bytes: new Uint8Array(0), tipHeight: 0 };
    }
    if (resp.status === 429) {
      const retrySec = Number(resp.headers.get('Retry-After') || 2);
      const waitMs = Math.max(500, Math.min(5000, Math.round(retrySec * 1000)));
      await sleep(waitMs);
      continue;
    }
    if (!resp.ok) {
      throw new Error(`headers.bin HTTP ${resp.status}`);
    }
    const tipHeight = Number(resp.headers.get('X-Tip-Height') || 0);
    const bytes = new Uint8Array(await resp.arrayBuffer());
    return { status: 200, bytes, tipHeight };
  }
  throw new Error('headers.bin rate limited (HTTP 429)');
}

async function syncHeadersHttp(apiBase) {
  if (!engine || activeMode !== 'live') return { available: false };
  const HEADER_BYTES = 180;

  if (serverHeadersCapEndpoint !== apiBase) {
    serverHeadersCapEndpoint = apiBase;
    serverHeadersChunkCap = 50_000;
    serverHeadersCapVerified = false;
  }

  const initSnap = JSON.parse(engine.dispatch('snapshot', JSON.stringify({ now_ms: Date.now() })));
  let nextFrom = Number(initSnap.tip_height || 0) + Number(initSnap.pending_cfilters || 0) + 1;
  let totalAccepted = 0;
  let totalReqs = 0;
  let stepCount = 0;
  let lastUiEmit = 0;
  let lastVerifiedHeight = nextFrom - 1;
  let lastPendingCfilters = Number(initSnap.pending_cfilters || 0);

  try {
    engine.set_bulk_sync(true);
  } catch {
    // ignore on older bundles
  }

  try {
    while (engine && activeMode === 'live') {
      const knownTip = Number(spvState.networkHeight || 0);
      const chunkCount = serverHeadersChunkCap;
      const maxConc = chunkCount >= 25_000 ? 2 : 4;
      const chunksThisStep =
        !serverHeadersCapVerified
          ? 1
          : knownTip >= nextFrom
            ? Math.min(maxConc, Math.max(1, Math.ceil((knownTip - nextFrom + 1) / chunkCount)))
            : 1;
      const stepStart = Date.now();

      const jobs = [];
      for (let i = 0; i < chunksThisStep; i += 1) {
        jobs.push(fetchHeadersChunk(apiBase, nextFrom + i * chunkCount, chunkCount));
      }
      const chunks = await Promise.all(jobs);
      totalReqs += chunksThisStep;

      if (!engine || activeMode !== 'live') {
        return { available: false };
      }

      if (chunks[0].status === 404) {
        updateSpvState({
          status: 'endpoint_pending',
          detail: `SPV endpoint pending upgrade on ${apiBase} (HTTP 404). Offline wallet, OPFS .redb backups & local tools remain fully active.`,
        });
        return { available: false, status: 404 };
      }

      const contiguous = [];
      let totalBytes = 0;
      let reachedTip = false;
      for (let idx = 0; idx < chunks.length; idx += 1) {
        const chunk = chunks[idx];
        if (chunk.tipHeight > 0) {
          spvState.networkHeight = Math.max(spvState.networkHeight, chunk.tipHeight);
        }
        if (chunk.status !== 200 || chunk.bytes.byteLength === 0) {
          reachedTip = true;
          break;
        }
        const gotHeaders = Math.floor(chunk.bytes.byteLength / HEADER_BYTES);
        contiguous.push(chunk.bytes);
        totalBytes += chunk.bytes.byteLength;

        if (!serverHeadersCapVerified && idx === 0) {
          const effTip = Math.max(knownTip, chunk.tipHeight || 0);
          if (gotHeaders > 0 && gotHeaders < chunkCount && effTip >= nextFrom + gotHeaders) {
            serverHeadersChunkCap = gotHeaders;
            serverHeadersCapVerified = true;
            break;
          }
          if (gotHeaders >= chunkCount) {
            serverHeadersCapVerified = true;
          }
        }

        if (gotHeaders < chunkCount) {
          reachedTip = true;
          break;
        }
      }

      if (totalBytes === 0) {
        break;
      }

      let combined;
      if (contiguous.length === 1) {
        combined = contiguous[0];
      } else {
        combined = new Uint8Array(totalBytes);
        let off = 0;
        for (const b of contiguous) {
          combined.set(b, off);
          off += b.byteLength;
        }
      }

      const res = JSON.parse(engine.spv_ingest_raw_headers(combined));
      const accepted = Number(res.accepted || 0);
      lastVerifiedHeight = Number(res.verified_height ?? res.store_tip_height ?? lastVerifiedHeight);
      lastPendingCfilters = Number(res.pending_cfilter_count ?? 0);
      totalAccepted += accepted;
      nextFrom = lastVerifiedHeight + 1;
      stepCount += 1;

      if (stepCount % 12 === 0) {
        await persistFallbackSnapshotIfNeeded();
      }
      if (lastPendingCfilters > 0) {
        connectP2pRelay(apiBase);
      }

      const nowMs = Date.now();
      if (nowMs - lastUiEmit >= 150 || reachedTip || stepCount === 1) {
        lastUiEmit = nowMs;
        updateSpvState({
          status: 'syncing',
          tipHeight: lastVerifiedHeight,
          pendingCfilters: lastPendingCfilters,
          detail: `Verified ${lastVerifiedHeight.toLocaleString('en-US')} PoW headers (+${totalAccepted.toLocaleString('en-US')} this pass).`,
        });
      }

      if (reachedTip || accepted === 0) {
        break;
      }

      if (totalReqs >= 100) {
        const minStepMs = chunksThisStep * 28;
        const elapsed = Date.now() - stepStart;
        if (elapsed < minStepMs) {
          await sleep(minStepMs - elapsed);
        }
      }
    }
  } finally {
    try {
      if (engine) engine.set_bulk_sync(false);
    } catch {
      // ignore
    }
  }

  await persistFallbackSnapshotIfNeeded();
  return {
    available: true,
    totalAccepted,
    verifiedHeight: lastVerifiedHeight,
    pendingCfilters: lastPendingCfilters,
  };
}

async function fetchAndIngestMatchedBlock(apiBase, blockHash) {
  const resp = await fetch(`${apiBase}/api/v1/spv/block/${blockHash}.bin`, { cache: 'no-store' });
  if (!resp.ok) {
    throw new Error(`block ${blockHash.slice(0, 12)} HTTP ${resp.status}`);
  }
  const rawBlock = new Uint8Array(await resp.arrayBuffer());
  const res = JSON.parse(engine.spv_ingest_matched_block(rawBlock));
  await persistFallbackSnapshotIfNeeded();
  pushSnapshot();
  return res;
}

function resetCfilterPipeline() {
  cfilterInFlightCount = 0;
  if (cfilterWatchdog) {
    clearTimeout(cfilterWatchdog);
    cfilterWatchdog = null;
  }
  if (engine) {
    try {
      engine.spv_reset_cfilter_pipeline();
    } catch {
      // ignore
    }
  }
}

function pumpNextCfiltersRequest() {
  if (
    !engine ||
    activeMode !== 'live' ||
    !spvWs ||
    !spvWsReady ||
    spvWs.readyState !== WebSocket.OPEN
  ) {
    return;
  }
  try {
    let sent = 0;
    while (cfilterInFlightCount < MAX_CFILTER_PIPELINE) {
      const frame = engine.spv_encode_next_getcfilters(spvPver, 100);
      if (!frame || frame.byteLength === 0) {
        break;
      }
      cfilterInFlightCount += 1;
      sent += 1;
      spvWs.send(frame);
    }
    if (sent > 0 || cfilterInFlightCount > 0) {
      if (cfilterWatchdog) clearTimeout(cfilterWatchdog);
      cfilterWatchdog = setTimeout(() => {
        cfilterWatchdog = null;
        resetCfilterPipeline();
        pumpNextCfiltersRequest();
      }, 15_000);
    }
  } catch (err) {
    resetCfilterPipeline();
    updateSpvState({ detail: `CFilter request error: ${String(err)}` });
  }
}

function connectP2pRelay(apiBase) {
  if (activeMode !== 'live') return;
  if (spvWs && spvWs.readyState === WebSocket.OPEN) {
    if (spvWsReady) {
      pumpNextCfiltersRequest();
    }
    return;
  }
  if (spvWs && spvWs.readyState === WebSocket.CONNECTING) {
    return;
  }
  if (spvReconnectTimer) {
    clearTimeout(spvReconnectTimer);
    spvReconnectTimer = null;
  }
  let wsUrl;
  try {
    wsUrl = wsUrlFromApiBase(apiBase);
  } catch {
    return;
  }
  try {
    spvWs = new WebSocket(wsUrl);
    spvWs.binaryType = 'arraybuffer';
  } catch {
    return;
  }

  spvWs.onmessage = async (ev) => {
    if (!engine || activeMode !== 'live') return;
    if (typeof ev.data === 'string') {
      try {
        const ctrl = JSON.parse(ev.data);
        if (ctrl.type === 'ready') {
          spvWsReady = true;
          resetCfilterPipeline();
          spvPver = Number(ctrl.pver ?? ctrl.protocol_version ?? PVER_DEFAULT);
          const bestH = Number(ctrl.best_height || 0);
          if (bestH > 0) {
            spvState.networkHeight = Math.max(spvState.networkHeight, bestH);
          }
          updateSpvState({
            status: spvState.pendingCfilters > 0 ? 'syncing' : 'connected',
            detail: `P2P WebSocket relay ready (${ctrl.network || 'main'}, pver ${spvPver}). Verifying GCS v2 filters locally.`,
          });
          pumpNextCfiltersRequest();
        } else if (ctrl.type === 'error') {
          resetCfilterPipeline();
          updateSpvState({ detail: `P2P relay notice: ${ctrl.error || 'upstream error'}` });
        }
      } catch {
        // Ignore control frames
      }
      return;
    }

    if (ev.data instanceof ArrayBuffer) {
      try {
        const out = JSON.parse(engine.on_p2p_wire_frame(new Uint8Array(ev.data), spvPver));
        if (Array.isArray(out.outbound_b64)) {
          for (const b64 of out.outbound_b64) {
            if (spvWs && spvWs.readyState === WebSocket.OPEN) {
              spvWs.send(b64ToBytes(b64));
            }
          }
        }
        if (out.kind === 'cfilters' && out.result) {
          cfilterInFlightCount = Math.max(0, cfilterInFlightCount - 1);
          if (cfilterInFlightCount === 0 && cfilterWatchdog) {
            clearTimeout(cfilterWatchdog);
            cfilterWatchdog = null;
          }
          const matchedBlocks = Array.isArray(out.result.matched_blocks)
            ? out.result.matched_blocks
            : [];
          for (const blk of matchedBlocks) {
            const hash = typeof blk === 'string' ? blk : blk && blk.hash;
            if (hash) {
              await fetchAndIngestMatchedBlock(apiBase, hash);
            }
          }
          const rem = Number(out.result.pending_cfilter_count ?? 0);
          const verifiedCount = Number(out.result.verified_filters ?? 0);
          const storeTip = Number(out.result.store_tip_height ?? spvState.tipHeight);
          if (rem > 0) {
            updateSpvState({
              status: 'syncing',
              tipHeight: storeTip,
              pendingCfilters: rem,
              detail: `Verified ${verifiedCount} GCS v2 filters at #${storeTip.toLocaleString('en-US')} (${rem.toLocaleString('en-US')} remaining).`,
            });
            pumpNextCfiltersRequest();
          } else {
            await persistFallbackSnapshotIfNeeded();
            const snap = pushSnapshot();
            const tip = snap ? snap.tip_height : storeTip;
            updateSpvState({
              status: 'synced',
              tipHeight: tip,
              pendingCfilters: 0,
              detail: `Synced & verified at height ${tip.toLocaleString('en-US')} (0 addresses leaked).`,
            });
          }
        } else if (out.kind === 'headers' && out.result) {
          const rem = Number(out.result.pending_cfilter_count ?? 0);
          const tip = Number(out.result.verified_height ?? out.result.store_tip_height ?? spvState.tipHeight);
          updateSpvState({
            status: rem > 0 ? 'syncing' : 'synced',
            tipHeight: tip,
            pendingCfilters: rem,
          });
          if (rem > 0) {
            pumpNextCfiltersRequest();
          }
        }
      } catch (err) {
        const msg = String(err);
        if (msg.includes('non-contiguous header height')) {
          if (!spvSyncing) {
            runSpvSyncPass();
          }
          return;
        }
        resetCfilterPipeline();
        updateSpvState({ detail: `P2P frame error: ${msg}` });
      }
    }
  };

  spvWs.onclose = () => {
    spvWsReady = false;
    resetCfilterPipeline();
    spvWs = null;
    if (activeMode === 'live' && spvState.pendingCfilters > 0) {
      spvReconnectTimer = setTimeout(() => {
        spvReconnectTimer = null;
        connectP2pRelay(apiBase);
      }, 4000);
    }
  };
  spvWs.onerror = () => {
    spvWsReady = false;
    resetCfilterPipeline();
  };
}

async function runSpvSyncPass() {
  if (!engine || activeMode !== 'live' || spvSyncing) return;
  spvSyncing = true;
  const apiBase = normalizeApiBase(cachedSettings.apiBase);
  try {
    updateSpvState({ status: 'syncing', detail: `Contacting ${apiBase}...` });
    const statusData = await fetchNetworkTip(apiBase).catch(() => null);
    if (statusData && statusData.network && engine && activeMode === 'live') {
      const snap = JSON.parse(engine.dispatch('snapshot', JSON.stringify({ now_ms: Date.now() })));
      const wNet = canonicalNetworkName(snap.network);
      const apiNet = canonicalNetworkName(statusData.network);
      if (wNet && apiNet && wNet !== apiNet) {
        updateSpvState({
          status: 'offline',
          detail: `Endpoint ${apiBase} serves ${apiNet}, while this wallet is ${wNet}. Update Web-SPV Endpoint in Settings.`,
        });
        return;
      }
    }
    const hdrRes = await syncHeadersHttp(apiBase);
    if (hdrRes.available) {
      connectP2pRelay(apiBase);
      const snap = pushSnapshot();
      const pending = snap ? Number(snap.pending_cfilters || 0) : Number(hdrRes.pendingCfilters || 0);
      if (snap && pending === 0) {
        updateSpvState({
          status: 'synced',
          tipHeight: snap.tip_height,
          pendingCfilters: 0,
          detail: `Verified up to height ${Number(snap.tip_height || 0).toLocaleString('en-US')} via compact-filter SPV.`,
        });
      } else if (pending > 0) {
        updateSpvState({
          status: 'syncing',
          tipHeight: hdrRes.verifiedHeight || (snap ? snap.tip_height : spvState.tipHeight),
          pendingCfilters: pending,
          detail: `Verified PoW headers; requesting ${pending.toLocaleString('en-US')} GCS v2 compact filters over /ws/p2p.`,
        });
        pumpNextCfiltersRequest();
      }
    }
  } catch (err) {
    updateSpvState({
      status: 'offline',
      detail: `Sync unreachable (${String(err)}). Local wallet operations still work.`,
    });
  } finally {
    spvSyncing = false;
  }
}

function startLiveLoops() {
  stopNetworkLoops();
  runSpvSyncPass();
  spvTimer = setInterval(() => {
    runSpvSyncPass();
  }, 45_000);
  mixTimer = setInterval(() => {
    if (!engine || activeMode !== 'live') return;
    try {
      const tick = JSON.parse(engine.mix_tick(Date.now(), spvPver));
      if (Array.isArray(tick.outbound_b64) && spvWs && spvWsReady && spvWs.readyState === WebSocket.OPEN) {
        for (const b64 of tick.outbound_b64) {
          spvWs.send(b64ToBytes(b64));
        }
      }
      if (tick.status) {
        emitEvent('mix', tick.status);
      }
      if (tick.completed_txid) {
        pushSnapshot();
      }
    } catch {
      // Ignore tick error while locked
    }
  }, 1000);
}

/* ============================================================
   RPC Command Router
   ============================================================ */
async function handleRpc(method, params) {
  switch (method) {
    case 'init': {
      await initWasm({
        module_or_path: new URL('./pkg/koban_wasm_bg.wasm?v=4', import.meta.url),
      });
      engine = new KobanWasmEngine();
      opfsSupported = await probeOpfsSupport();
      const savedSettings = await idbGet(STORE_SETTINGS, 'app');
      if (savedSettings && savedSettings.value) {
        cachedSettings = { ...cachedSettings, ...savedSettings.value };
      }
      const wallets = await idbGetAll(STORE_WALLETS);
      const proofs = await idbGetAll(STORE_PROOFS);
      return {
        opfsSupported,
        storageEngine: opfsSupported ? 'OPFS SyncAccessHandle' : 'IndexedDB Fallback',
        settings: cachedSettings,
        wallets: wallets.sort((a, b) => (b.lastOpened || 0) - (a.lastOpened || 0)),
        proofs: proofs.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)),
      };
    }

    case 'list_wallets': {
      const wallets = await idbGetAll(STORE_WALLETS);
      return {
        wallets: wallets.sort((a, b) => (b.lastOpened || 0) - (a.lastOpened || 0)),
      };
    }

    case 'update_settings': {
      cachedSettings = {
        apiBase: normalizeApiBase(params.apiBase || cachedSettings.apiBase),
        strictPrivacy: Boolean(params.strictPrivacy),
      };
      await idbPut(STORE_SETTINGS, { key: 'app', value: cachedSettings });
      if (activeMode === 'live') {
        startLiveLoops();
      }
      return { settings: cachedSettings };
    }

    case 'open_demo': {
      stopNetworkLoops();
      activeWalletId = null;
      activeMode = 'demo';
      activeStorageKind = 'memory';
      const snap = JSON.parse(engine.dispatch('open_demo', JSON.stringify({ now_ms: Date.now() })));
      updateSpvState({
        status: 'synced',
        tipHeight: snap.tip_height,
        networkHeight: snap.tip_height,
        pendingCfilters: 0,
        detail: 'Demo Mode — simulated compact-filter SPV tip.',
      });
      return { snapshot: snap, storageKind: 'demo' };
    }

    case 'close_wallet': {
      stopNetworkLoops();
      await persistFallbackSnapshotIfNeeded();
      engine.dispatch('close_wallet', '{}');
      activeWalletId = null;
      activeMode = 'none';
      return { closed: true };
    }

    case 'create_wallet': {
      stopNetworkLoops();
      engine.dispatch('close_wallet', '{}');
      const id = `w_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      const nowSecs = Math.floor(Date.now() / 1000);
      const network = params.network || 'mainnet';
      let snapJson;
      let storageKind;

      if (opfsSupported) {
        const handle = await openOpfsHandle(id, true);
        const handleId = engine.register_opfs_handle(handle);
        try {
          snapJson = engine.create_opfs_wallet(
            handleId,
            network,
            params.seed_input,
            params.bip39_passphrase || '',
            params.priv_passphrase,
            params.birthday_input || '',
            nowSecs,
          );
          storageKind = 'opfs';
        } catch (err) {
          await deleteOpfsFile(id);
          throw err;
        }
      } else {
        snapJson = engine.create_memory_wallet(
          network,
          params.seed_input,
          params.bip39_passphrase || '',
          params.priv_passphrase,
          params.birthday_input || '',
          nowSecs,
        );
        storageKind = 'indexeddb';
      }

      activeWalletId = id;
      activeStorageKind = storageKind;
      activeMode = 'live';
      await persistFallbackSnapshotIfNeeded();

      const meta = {
        id,
        name: (params.name || 'Primary Wallet').trim(),
        network,
        storageKind,
        createdAt: Date.now(),
        lastOpened: Date.now(),
      };
      await idbPut(STORE_WALLETS, meta);
      startLiveLoops();
      return { wallet: meta, snapshot: JSON.parse(snapJson) };
    }

    case 'open_wallet': {
      stopNetworkLoops();
      engine.dispatch('close_wallet', '{}');
      const meta = await idbGet(STORE_WALLETS, params.id);
      if (!meta) throw new Error('Wallet metadata not found');
      let snapJson;
      if (meta.storageKind === 'opfs' && opfsSupported) {
        const handle = await openOpfsHandle(meta.id, false);
        const handleId = engine.register_opfs_handle(handle);
        snapJson = engine.open_opfs_wallet(handleId, meta.network);
        activeStorageKind = 'opfs';
      } else {
        const fb = await idbGet(STORE_FALLBACK, meta.id);
        if (!fb || !fb.bytes) {
          throw new Error('Stored wallet bytes missing for IndexedDB fallback');
        }
        snapJson = engine.open_memory_wallet(meta.network, new Uint8Array(fb.bytes));
        activeStorageKind = 'indexeddb';
      }
      activeWalletId = meta.id;
      activeMode = 'live';
      meta.lastOpened = Date.now();
      await idbPut(STORE_WALLETS, meta);
      startLiveLoops();
      return { wallet: meta, snapshot: JSON.parse(snapJson) };
    }

    case 'import_redb': {
      stopNetworkLoops();
      engine.dispatch('close_wallet', '{}');
      const bytes = new Uint8Array(params.bytes);
      const network = params.network || 'mainnet';
      engine.verify_backup_bytes(bytes, network);

      const id = `w_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      let snapJson;
      let storageKind;

      if (opfsSupported) {
        const handle = await openOpfsHandle(id, true);
        handle.truncate(0);
        handle.write(bytes, { at: 0 });
        handle.flush();
        const handleId = engine.register_opfs_handle(handle);
        snapJson = engine.open_opfs_wallet(handleId, network);
        storageKind = 'opfs';
      } else {
        snapJson = engine.open_memory_wallet(network, bytes);
        storageKind = 'indexeddb';
      }

      activeWalletId = id;
      activeStorageKind = storageKind;
      activeMode = 'live';
      await persistFallbackSnapshotIfNeeded();

      const meta = {
        id,
        name: (params.name || 'Imported Koban').trim(),
        network,
        storageKind,
        createdAt: Date.now(),
        lastOpened: Date.now(),
      };
      await idbPut(STORE_WALLETS, meta);
      startLiveLoops();
      return { wallet: meta, snapshot: JSON.parse(snapJson) };
    }

    case 'export_backup': {
      const nowSecs = Math.floor(Date.now() / 1000);
      const bytes = engine.export_verified_backup(nowSecs);
      return { bytes: new Uint8Array(bytes) };
    }

    case 'delete_wallet': {
      const targetId = params.id || activeWalletId;
      if (!targetId) throw new Error('No wallet selected');
      if (targetId === activeWalletId) {
        stopNetworkLoops();
        engine.dispatch('close_wallet', '{}');
        activeWalletId = null;
        activeMode = 'none';
      }
      await deleteOpfsFile(targetId);
      await idbDelete(STORE_FALLBACK, targetId);
      await idbDelete(STORE_WALLETS, targetId);
      const wallets = await idbGetAll(STORE_WALLETS);
      return { deleted: targetId, wallets };
    }

    case 'sync_now': {
      if (activeMode === 'live') {
        await runSpvSyncPass();
      }
      return { spv: spvState, snapshot: pushSnapshot() };
    }

    case 'hash_file': {
      const file = params.file;
      if (!file) throw new Error('Missing file');
      const hid = engine.hasher_start();
      if (typeof file.stream === 'function') {
        const reader = file.stream().getReader();
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value && value.byteLength > 0) {
            engine.hasher_update(hid, value);
          }
        }
      } else {
        const buf = new Uint8Array(await file.arrayBuffer());
        const chunkSize = 65536;
        for (let off = 0; off < buf.byteLength; off += chunkSize) {
          engine.hasher_update(hid, buf.subarray(off, off + chunkSize));
        }
      }
      const res = JSON.parse(engine.hasher_finish(hid));
      return { ...res, filename: file.name || 'file' };
    }

    case 'dcrtime_submit': {
      if (cachedSettings.strictPrivacy) {
        throw new Error('Disable Strict Privacy Mode in Settings to contact dcrtime');
      }
      const apiBase = normalizeApiBase(cachedSettings.apiBase);
      const bodyObj = JSON.parse(engine.dispatch('dcrtime_build_batch', JSON.stringify({ digests: [params.digest] })));
      const resp = await fetch(`${apiBase}/api/v1/dcrtime/timestamp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: bodyObj.body,
      });
      if (!resp.ok) {
        throw new Error(`dcrtime submit HTTP ${resp.status}`);
      }
      const data = await resp.json();
      const entry = {
        digest: params.digest,
        label: params.label || 'File digest',
        createdAt: Date.now(),
        status: 'submitted',
        verified: false,
        proofJson: JSON.stringify(data, null, 2),
      };
      await idbPut(STORE_PROOFS, entry);
      const proofs = await idbGetAll(STORE_PROOFS);
      return { response: data, entry, proofs: proofs.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)) };
    }

    case 'dcrtime_verify': {
      if (cachedSettings.strictPrivacy) {
        throw new Error('Disable Strict Privacy Mode in Settings to contact dcrtime');
      }
      const apiBase = normalizeApiBase(cachedSettings.apiBase);
      const bodyObj = JSON.parse(engine.dispatch('dcrtime_build_batch', JSON.stringify({ digests: [params.digest] })));
      const resp = await fetch(`${apiBase}/api/v1/dcrtime/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: bodyObj.body,
      });
      if (!resp.ok) {
        throw new Error(`dcrtime verify HTTP ${resp.status}`);
      }
      const data = await resp.json();
      const proofJson = JSON.stringify(data, null, 2);
      const report = JSON.parse(engine.dispatch('dcrtime_verify_proof_json', JSON.stringify({ json: proofJson })));
      const first = report && (Array.isArray(report.results) ? report.results[0] : report);
      const existing = (await idbGet(STORE_PROOFS, params.digest)) || {
        digest: params.digest,
        label: params.label || 'Verified digest',
        createdAt: Date.now(),
      };
      const stKind = first && first.state && typeof first.state === 'object' ? first.state.kind : first && first.state;
      const entry = {
        ...existing,
        status: stKind || 'checked',
        verified: Boolean(first && first.merkle_verified),
        txid: (first && first.transaction) || '',
        merkleRoot: (first && first.merkle_root) || '',
        chainTimestamp: (first && first.chain_timestamp) || 0,
        numLeaves: (first && first.num_leaves) || 0,
        proofJson: (first && first.proof_json) || proofJson,
      };
      await idbPut(STORE_PROOFS, entry);
      const proofs = await idbGetAll(STORE_PROOFS);
      return { report, entry, proofs: proofs.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)) };
    }

    case 'save_dcrtime_proof': {
      await idbPut(STORE_PROOFS, params.entry);
      const proofs = await idbGetAll(STORE_PROOFS);
      return { proofs: proofs.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)) };
    }

    case 'broadcast_tx': {
      const apiBase = normalizeApiBase(cachedSettings.apiBase);
      if (!params.hex || typeof params.hex !== 'string') {
        throw new Error('Missing raw transaction hex');
      }
      const resp = await fetch(`${apiBase}/api/v1/tools/broadcast`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hex: params.hex }),
      });
      if (!resp.ok) {
        const txt = await resp.text().catch(() => '');
        throw new Error(`broadcast HTTP ${resp.status}: ${txt.slice(0, 140)}`);
      }
      return resp.json();
    }

    case 'politeia_cast_vote': {
      const token = String(params.token || '').trim();
      const choice = Number(params.choice || 1);
      if (!token) throw new Error('Missing proposal token');
      if (activeMode === 'demo') {
        const voteBit = choice === 1 ? 2 : 1;
        return JSON.parse(
          engine.dispatch(
            'sign_politeia_ballot',
            JSON.stringify({ token, vote_bit: voteBit, eligible_tickets: [], now_ms: Date.now() }),
          ),
        );
      }
      if (cachedSettings.strictPrivacy) {
        throw new Error('Disable Strict Privacy Mode in Settings to submit Politeia ballots');
      }
      const apiBase = normalizeApiBase(cachedSettings.apiBase);
      const detResp = await fetch(`${apiBase}/api/v1/politeia/ticketvote/v1/details`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      if (!detResp.ok) {
        throw new Error(`Politeia details HTTP ${detResp.status}`);
      }
      const det = await detResp.json();
      const vote = det && det.vote;
      if (!vote) throw new Error('Politeia returned no vote details for this proposal');
      let yesBit = 2;
      let noBit = 1;
      for (const opt of (vote.params && vote.params.options) || []) {
        const id = String(opt.id || '').toLowerCase();
        if (id === 'yes' && Number(opt.bit) > 0) yesBit = Number(opt.bit);
        if (id === 'no' && Number(opt.bit) > 0) noBit = Number(opt.bit);
      }
      const voteBit = choice === 1 ? yesBit : noBit;
      const eligibleTickets = Array.isArray(vote.eligibletickets) ? vote.eligibletickets : [];
      const prepared = JSON.parse(
        engine.dispatch(
          'sign_politeia_ballot',
          JSON.stringify({
            token,
            vote_bit: voteBit,
            eligible_tickets: eligibleTickets,
            now_ms: Date.now(),
          }),
        ),
      );
      const castResp = await fetch(`${apiBase}/api/v1/politeia/ticketvote/v1/castballot`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: prepared.castballot_json,
      });
      if (!castResp.ok) {
        const txt = await castResp.text().catch(() => '');
        throw new Error(`Politeia castballot HTTP ${castResp.status}: ${txt.slice(0, 140)}`);
      }
      const castData = await castResp.json();
      let accepted = 0;
      let alreadyVoted = 0;
      const errors = [];
      for (const rcpt of castData.receipts || []) {
        if (!rcpt.errorcode) accepted += 1;
        else if (rcpt.errorcode === 9) alreadyVoted += 1;
        else errors.push(`${rcpt.ticket || 'ticket'}: ${rcpt.errorcontext || `code ${rcpt.errorcode}`}`);
      }
      return {
        token,
        signed_count: prepared.signed_count || 0,
        accepted,
        already_voted: alreadyVoted,
        errors,
      };
    }

    case 'fetch_governance': {
      if (cachedSettings.strictPrivacy) {
        return {
          strictPrivacy: true,
          agendas: [],
          treasury: null,
          proposals: [],
        };
      }
      const apiBase = normalizeApiBase(cachedSettings.apiBase);
      const [agendasResp, treasuryResp] = await Promise.allSettled([
        fetch(`${apiBase}/api/v1/agendas`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : [])),
        fetch(`${apiBase}/api/v1/treasury`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)),
      ]);
      let proposals = [];
      try {
        const pi = await fetch(`${apiBase}/api/v1/politeia/ticketvote/v1/inventory`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: '{}',
        });
        if (pi.ok) {
          const inv = await pi.json();
          const vetted = inv.vetted || {};
          const order = [
            ['started', 10],
            ['authorized', 3],
            ['unauthorized', 2],
            ['approved', 4],
            ['rejected', 3],
          ];
          const tokens = [];
          for (const [bucket, cap] of order) {
            for (const tok of (vetted[bucket] || []).slice(0, cap)) {
              if (tokens.length >= 10) break;
              if (!tokens.includes(tok)) tokens.push(tok);
            }
          }
          const recordsMap = {};
          const summariesMap = {};
          for (let i = 0; i < tokens.length; i += 5) {
            const chunk = tokens.slice(i, i + 5);
            const [recRes, sumRes] = await Promise.allSettled([
              fetch(`${apiBase}/api/v1/politeia/records/v1/records`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  requests: chunk.map((t) => ({
                    token: t,
                    filenames: ['proposalmetadata.json', 'index.md'],
                  })),
                }),
              }).then((r) => (r.ok ? r.json() : {})),
              fetch(`${apiBase}/api/v1/politeia/ticketvote/v1/summaries`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ tokens: chunk }),
              }).then((r) => (r.ok ? r.json() : {})),
            ]);
            if (recRes.status === 'fulfilled' && recRes.value && recRes.value.records) {
              Object.assign(recordsMap, recRes.value.records);
            }
            if (sumRes.status === 'fulfilled' && sumRes.value && sumRes.value.summaries) {
              Object.assign(summariesMap, sumRes.value.summaries);
            }
          }
          const invBest = Number(inv.bestblock || 0);
          proposals = tokens.map((token) => {
            const rec = recordsMap[token] || {};
            const sum = summariesMap[token] || {};
            let title = `Proposal ${String(token).slice(0, 12)}`;
            let budget = 'Unfunded';
            let summary = 'Open proposal on Politeia for full markdown specification.';
            for (const file of rec.files || []) {
              try {
                if (file.name === 'proposalmetadata.json' && file.payload) {
                  const meta = JSON.parse(b64ToUtf8(file.payload));
                  if (meta.name && String(meta.name).trim()) {
                    title = String(meta.name).trim();
                  }
                  if (Number(meta.amount) > 0) {
                    const usd = Math.round(Number(meta.amount) / 100);
                    budget = `$${usd.toLocaleString('en-US')}`;
                  }
                } else if (file.name === 'index.md' && file.payload) {
                  const md = b64ToUtf8(file.payload);
                  const cleaned = md
                    .split(/\r?\n/)
                    .map((l) => l.trim())
                    .filter((l) => l && !l.startsWith('#') && !l.startsWith('![') && !l.startsWith('---'))
                    .join(' ')
                    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
                    .replace(/[*_`>#]/g, '')
                    .replace(/\s+/g, ' ')
                    .trim();
                  if (cleaned) {
                    summary = cleaned.length > 260 ? `${cleaned.slice(0, 257)}...` : cleaned;
                  }
                }
              } catch {
                // Keep defaults on malformed attachment
              }
            }
            let author = (rec.username && String(rec.username).trim()) || '';
            if (!author) {
              for (const m of rec.metadata || []) {
                if (m.pluginid === 'usermd' && m.payload) {
                  try {
                    const u = JSON.parse(m.payload);
                    if (u.username && String(u.username).trim()) {
                      author = String(u.username).trim();
                      break;
                    }
                  } catch {
                    // ignore
                  }
                }
              }
            }
            if (!author) author = 'decred-contributor';

            const rawStatus = Number(sum.status || 1);
            const statusCode = rawStatus === 3 ? 0 : rawStatus === 5 ? 1 : rawStatus === 6 ? 2 : 3;
            const statusLabel =
              statusCode === 0
                ? 'Voting Active'
                : statusCode === 1
                  ? 'Approved'
                  : statusCode === 2
                    ? 'Rejected'
                    : 'Pre-Vote';

            let yesVotes = 0;
            let noVotes = 0;
            let yesBit = 2;
            let noBit = 1;
            for (const r of sum.results || []) {
              const id = String(r.id || '').toLowerCase();
              if (id === 'yes') {
                yesVotes = Number(r.votes || 0);
                if (Number(r.votebit) > 0) yesBit = Number(r.votebit);
              } else if (id === 'no') {
                noVotes = Number(r.votes || 0);
                if (Number(r.votebit) > 0) noBit = Number(r.votebit);
              }
            }
            const totalVotes = yesVotes + noVotes;
            const yesPct = totalVotes > 0 ? yesVotes / totalVotes : 0;
            const noPct = totalVotes > 0 ? noVotes / totalVotes : 0;
            const poolEligible = Number(sum.eligibletickets || 0);
            const quorumTarget = Number(sum.quorumpercentage || 20);
            const participationPct = poolEligible > 0 ? totalVotes / poolEligible : 0;
            const best = Number(sum.bestblock || invBest || 0);
            const endBlock = Number(sum.endblockheight || 0);
            let timeLabel = statusLabel;
            if (statusCode === 0 && endBlock > best) {
              const remSecs = (endBlock - best) * 300;
              const remHours = Math.max(1, Math.round(remSecs / 3600));
              timeLabel =
                remHours >= 48
                  ? `${Math.floor(remHours / 24)}d ${remHours % 24}h left`
                  : `${remHours}h left`;
            }

            return {
              token,
              title,
              author,
              budget,
              statusCode,
              statusLabel,
              timeLabel,
              summary,
              yesVotes,
              noVotes,
              yesPct,
              yesLabel: `${(yesPct * 100).toFixed(1)}% Yes`,
              noLabel: `${(noPct * 100).toFixed(1)}% No`,
              quorumPct: Math.min(1, participationPct),
              quorumLabel: `${(participationPct * 100).toFixed(1)}% / ${quorumTarget}% Quorum`,
              poolEligibleTickets: poolEligible,
              yesBit,
              noBit,
            };
          });
        }
      } catch {
        // Politeia proxy unreachable
      }
      return {
        strictPrivacy: false,
        agendas: agendasResp.status === 'fulfilled' ? agendasResp.value : [],
        treasury: treasuryResp.status === 'fulfilled' ? treasuryResp.value : null,
        proposals,
      };
    }

    default: {
      // Forward directly to KobanWasmEngine.dispatch
      if (method === 'spv_rollback') {
        resetCfilterPipeline();
      }
      const payload = { ...(params || {}), now_ms: Date.now() };
      const raw = engine.dispatch(method, JSON.stringify(payload));
      const parsed = JSON.parse(raw);
      if (
        method === 'create_account' ||
        method === 'rename_account' ||
        method === 'receive_address' ||
        method === 'sign_send' ||
        method === 'consolidate_utxos' ||
        method === 'change_passphrase' ||
        method === 'spv_rollback'
      ) {
        await persistFallbackSnapshotIfNeeded();
      }
      return parsed;
    }
  }
}

self.onmessage = async (ev) => {
  const { id, method, params } = ev.data || {};
  try {
    const result = await handleRpc(method, params || {});
    self.postMessage({ id, ok: true, result });
  } catch (err) {
    self.postMessage({
      id,
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    });
  }
};

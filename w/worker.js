/* ============================================================
   Decred Koban Web — Dedicated Rust/WASM Web Worker
   Handles:
   - OPFS FileSystemSyncAccessHandle (.redb) + IndexedDB fallback
   - Compact-Filter Web-SPV (/api/v1/spv/headers.bin + /ws/p2p + /api/v1/spv/block)
   - StakeShuffle CoinJoin P2P pump & 1s epoch timer
   - Local streaming SHA-256 dcrtime hashing & Merkle verification
   - Politeia / Agendas / Treasury / Raw Tx broadcast forwarders
   ============================================================ */

import initWasm, { KobanWasmEngine } from './pkg/koban_wasm.js';

const META_DB_NAME = 'koban-web-meta-v1';
const META_DB_VERSION = 1;
const STORE_WALLETS = 'wallets';
const STORE_SETTINGS = 'settings';
const STORE_PROOFS = 'dcrtime_proofs';
const STORE_FALLBACK = 'redb_fallback';
const DEFAULT_API_BASE = 'https://data.dcr.pw';
const PVER_DEFAULT = 11;

let engine = null;
let opfsSupported = false;
let activeWalletId = null;
let activeStorageKind = 'memory';
let activeMode = 'none';
let spvWs = null;
let spvWsReady = false;
let spvPver = PVER_DEFAULT;
let spvSyncing = false;
let spvTimer = null;
let mixTimer = null;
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

function b64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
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
  spvWsReady = false;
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
  const h = Number(data.best_block_height ?? data.height ?? data.bestblockheight ?? 0);
  if (Number.isFinite(h) && h > 0) {
    updateSpvState({ networkHeight: h });
  }
  return data;
}

async function syncHeadersHttp(apiBase) {
  if (!engine || activeMode !== 'live') return { available: false };
  let totalAccepted = 0;
  for (let batch = 0; batch < 12; batch += 1) {
    const snap = JSON.parse(engine.dispatch('snapshot', JSON.stringify({ now_ms: Date.now() })));
    const nextFrom = (snap.tip_height || 0) + 1;
    const url = `${apiBase}/api/v1/spv/headers.bin?from=${nextFrom}&count=2000`;
    const resp = await fetch(url, { cache: 'no-store' });
    if (resp.status === 404) {
      updateSpvState({
        status: 'endpoint_pending',
        detail: `SPV endpoint pending upgrade on ${apiBase} (HTTP 404). Offline wallet, OPFS .redb backups & local tools remain fully active.`,
      });
      return { available: false, status: 404 };
    }
    if (!resp.ok) {
      throw new Error(`headers.bin HTTP ${resp.status}`);
    }
    const tipHdr = Number(resp.headers.get('X-Tip-Height') || 0);
    if (tipHdr > 0) {
      spvState.networkHeight = Math.max(spvState.networkHeight, tipHdr);
    }
    const buf = new Uint8Array(await resp.arrayBuffer());
    if (buf.byteLength === 0) {
      break;
    }
    const res = JSON.parse(engine.spv_ingest_raw_headers(buf));
    totalAccepted += res.accepted || 0;
    await persistFallbackSnapshotIfNeeded();
    updateSpvState({
      status: 'syncing',
      tipHeight: res.tip_height,
      pendingCfilters: res.queued_cfilters || 0,
      detail: `Verified ${res.tip_height} PoW headers (+${totalAccepted} this pass).`,
    });
    if ((res.accepted || 0) < 2000) {
      break;
    }
  }
  return { available: true, totalAccepted };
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

function pumpNextCfiltersRequest() {
  if (!engine || !spvWs || !spvWsReady || spvWs.readyState !== WebSocket.OPEN) {
    return;
  }
  try {
    const frame = engine.spv_encode_next_getcfilters(spvPver, 64);
    if (frame && frame.byteLength > 0) {
      spvWs.send(frame);
    }
  } catch (err) {
    updateSpvState({ detail: `CFilter request error: ${String(err)}` });
  }
}

function connectP2pRelay(apiBase) {
  if (activeMode !== 'live') return;
  if (spvWs && (spvWs.readyState === WebSocket.OPEN || spvWs.readyState === WebSocket.CONNECTING)) {
    return;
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
          spvPver = Number(ctrl.protocol_version || PVER_DEFAULT);
          updateSpvState({
            status: 'connected',
            detail: `P2P WebSocket relay ready (peer ${ctrl.peer || 'connected'}). Verifying GCS v2 filters locally.`,
          });
          pumpNextCfiltersRequest();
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
          const matched = out.result.matched_hashes || [];
          for (const h of matched) {
            await fetchAndIngestMatchedBlock(apiBase, h);
          }
          const rem = out.result.remaining_pending || 0;
          updateSpvState({
            status: rem === 0 ? 'synced' : 'syncing',
            pendingCfilters: rem,
            detail: rem === 0
              ? `Synced & verified at height ${spvState.tipHeight} (0 addresses leaked).`
              : `Verified ${out.result.verified_count} GCS v2 filters (${rem} remaining).`,
          });
          if (rem > 0) {
            pumpNextCfiltersRequest();
          } else {
            pushSnapshot();
          }
        }
      } catch (err) {
        updateSpvState({ detail: `P2P frame error: ${String(err)}` });
      }
    }
  };

  spvWs.onclose = () => {
    spvWsReady = false;
  };
  spvWs.onerror = () => {
    spvWsReady = false;
  };
}

async function runSpvSyncPass() {
  if (!engine || activeMode !== 'live' || spvSyncing) return;
  spvSyncing = true;
  const apiBase = normalizeApiBase(cachedSettings.apiBase);
  try {
    updateSpvState({ status: 'syncing', detail: `Contacting ${apiBase}...` });
    await fetchNetworkTip(apiBase).catch(() => {});
    const hdrRes = await syncHeadersHttp(apiBase);
    if (hdrRes.available) {
      connectP2pRelay(apiBase);
      const snap = pushSnapshot();
      if (snap && snap.pending_cfilters === 0) {
        updateSpvState({
          status: 'synced',
          detail: `Verified up to height ${snap.tip_height} via compact-filter SPV.`,
        });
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
      await initWasm();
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
      const first = (report.results && report.results[0]) || null;
      const existing = (await idbGet(STORE_PROOFS, params.digest)) || {
        digest: params.digest,
        label: params.label || 'Verified digest',
        createdAt: Date.now(),
      };
      const entry = {
        ...existing,
        status: first ? first.state : 'checked',
        verified: Boolean(first && first.merkle_verified),
        proofJson,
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
      const resp = await fetch(`${apiBase}/api/v1/tx/send`, {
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
          body: JSON.stringify({ status: 3, page: 1 }),
        });
        if (pi.ok) {
          const inv = await pi.json();
          const tokens = (inv.vetted && (inv.vetted.started || inv.vetted.authorized)) || [];
          proposals = tokens.slice(0, 12).map((t) => ({
            token: t,
            name: `Politeia Proposal ${String(t).slice(0, 12)}`,
            status: 'voting',
            yes_votes: 0,
            no_votes: 0,
            eligible_tickets: [],
          }));
        }
      } catch {
        // Politeia proxy may be pending upgrade on live VPS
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

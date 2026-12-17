/* ============================================================
   Decred Koban Web (/w/) — Desktop-Parity Main-Thread Controller
   Mirrors crates/koban-ui/ui/ behaviors across all 9 routes.
   Strict CSP compliant: zero inline scripts, zero setAttribute('style').
   ============================================================ */

const ROUTE_META = [
  { id: 0, slug: 'overview', title: 'Overview', aura: 'gold' },
  { id: 1, slug: 'transactions', title: 'Transactions', aura: 'gold' },
  { id: 2, slug: 'privacy', title: 'Privacy · StakeShuffle', aura: 'mint' },
  { id: 3, slug: 'staking', title: 'Staking', aura: 'gold' },
  { id: 4, slug: 'governance', title: 'Governance', aura: 'cobalt' },
  { id: 5, slug: 'accounts', title: 'Accounts', aura: 'gold' },
  { id: 6, slug: 'dcrtime', title: 'Timestamps · dcrtime', aura: 'cobalt' },
  { id: 7, slug: 'tools', title: 'Security & Tools', aura: 'cobalt' },
  { id: 8, slug: 'settings', title: 'Settings', aura: 'cobalt' },
];

const THEMES = [
  { id: 'obsidian-gold', label: 'Obsidian & Gold', color: '#060911', logo: '../assets/images/koban-logo.svg' },
  { id: 'washi-ink', label: 'Washi & Ink', color: '#f3f1ea', logo: '../assets/images/koban-logo.svg' },
  { id: 'decred-modern', label: 'Decred Modern', color: '#000000', logo: '../assets/images/koban-logo-blue.svg' },
  { id: 'decred-blue', label: 'Decred Blue', color: '#061133', logo: '../assets/images/koban-logo-blue.svg' },
  { id: 'stealth', label: 'Stealth', color: '#000000', logo: '../assets/images/koban-logo-stealth.svg' },
];

const DEMO_VSPS = [
  { host: 'dcrvsp.com', fee: '1.5%', uptime: '99.98%', stats: '2,140 live tickets · 4.5% network share', recommended: true, accepting: true },
  { host: 'stakey.net', fee: '1.0%', uptime: '99.95%', stats: '2,810 live tickets · 5.9% network share', recommended: false, accepting: true },
  { host: 'dcrpool.io', fee: '1.2%', uptime: '99.94%', stats: '1,920 live tickets · 4.0% network share', recommended: false, accepting: true },
  { host: 'decredvoting.com', fee: '2.0%', uptime: '99.99%', stats: '3,610 live tickets · 7.6% network share', recommended: false, accepting: true },
];

const DEMO_TICKETS = [
  { status: 'Live', code: 0, hash: '8f4b2c71a09e4d12b5c68a91d0e3f2a1', price: '224.30 DCR', vsp: 'dcrvsp.com', paid: true, age: '4d' },
  { status: 'Live', code: 0, hash: '4a19e830f2b7c651d4a89012f3b4c5d6', price: '223.80 DCR', vsp: 'dcrvsp.com', paid: true, age: '11d' },
  { status: 'Immature', code: 1, hash: 'c71d04e59b2a1034f6e78c9d0a1b5e8a', price: '224.35 DCR', vsp: 'dcrvsp.com', paid: true, age: '1d' },
  { status: 'Voted', code: 2, hash: '9e64d218c3f0a9b271e4567890ab0a7c', price: '221.90 DCR', vsp: 'stakey.net', paid: true, age: '35d' },
];

const DEMO_PROPOSALS = [
  {
    token: '7a9f3e12c8b0d451',
    title: 'Rust Core Stack & Wallet Infrastructure Phase 2',
    author: 'decred-devs',
    budget: '$85,000',
    statusCode: 0,
    statusLabel: 'Voting Active',
    timeLabel: '4d left',
    summary: 'Continues development of the pure-Rust Decred stack (dcroxide, dcr-purse, and Decred Koban) including compact-filter SPV, StakeShuffle++ CoinJoin, and cross-platform WebAssembly support.',
    yesPct: 0.784,
    yesLabel: '78.4% Yes',
    noLabel: '21.6% No',
    quorumPct: 0.342,
    quorumLabel: '34.2% / 20% Quorum',
    eligibleTickets: 4,
    userVote: 0,
  },
  {
    token: '4c128a67f10e9b80',
    title: 'Decred Research & Security Audits 2027',
    author: 'security-wg',
    budget: '$62,000',
    statusCode: 0,
    statusLabel: 'Voting Active',
    timeLabel: '6d left',
    summary: 'Funds independent cryptographic audits covering post-quantum sntrup4591761 key exchange in StakeShuffle, GCS v2 filter commitment verification, and wallet database recovery paths.',
    yesPct: 0.841,
    yesLabel: '84.1% Yes',
    noLabel: '15.9% No',
    quorumPct: 0.295,
    quorumLabel: '29.5% / 20% Quorum',
    eligibleTickets: 4,
    userVote: 0,
  },
];

const DEMO_AGENDAS = [
  { id: 'blake3pow', title: 'DCP-0011 · BLAKE3 Proof-of-Work', status: 'Active', description: 'Activates the BLAKE3 PoW hash function for block header mining.', choice: 1 },
  { id: 'maxtreasuryspend', title: 'DCP-0012 · Treasury Expenditure Policy', status: 'Active', description: 'Refines decentralized treasury spend limits and voting cadence.', choice: 1 },
];

const DEMO_TSPENDS = [
  { hash: '4b81e2…90f4', expiresIn: '9d left', label: 'Contractor Operations Payout · Q4', amountLabel: '14,250.00 DCR', choice: 0 },
];

const REWARD_SERIES_DEMO = [
  { label: '+9.45 DCR', start: '30d ago', pts: [0.85, 0.82, 0.78, 0.72, 0.70, 0.61, 0.56, 0.50, 0.44, 0.39, 0.31, 0.24, 0.16], total: 9.45 },
  { label: '+26.92 DCR', start: '90d ago', pts: [0.88, 0.84, 0.77, 0.71, 0.65, 0.60, 0.52, 0.45, 0.39, 0.33, 0.26, 0.20, 0.14], total: 26.92 },
  { label: '+84.62 DCR', start: '1y ago', pts: [0.90, 0.86, 0.79, 0.73, 0.66, 0.58, 0.50, 0.43, 0.36, 0.29, 0.23, 0.18, 0.12], total: 84.62 },
  { label: '+142.18 DCR', start: 'Genesis', pts: [0.92, 0.85, 0.78, 0.72, 0.63, 0.55, 0.47, 0.39, 0.31, 0.25, 0.19, 0.15, 0.10], total: 142.18 },
];

const RING_CIRCUMFERENCE = 2 * Math.PI * 41; // 257.61

/* ============================================================
   Worker RPC Bridge
   ============================================================ */
const worker = new Worker(new URL('./worker.js?v=4', import.meta.url), { type: 'module' });
let rpcSeq = 1;
const pendingRpc = new Map();

function rpc(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = rpcSeq++;
    pendingRpc.set(id, { resolve, reject });
    worker.postMessage({ id, method, params });
  });
}

/* ============================================================
   Application State
   ============================================================ */
const state = {
  opfsSupported: false,
  storageEngine: 'Checking…',
  persistedStorage: 'Best-Effort',
  settings: { apiBase: 'https://data.dcr.pw', strictPrivacy: false },
  explorerIdx: 0, // 0=data.dcr.pw, 1=dcrdata.org
  themeIdx: 0,
  wallets: [],
  activeWalletMeta: null,
  snapshot: null,
  spv: { status: 'idle', tipHeight: 0, networkHeight: 0, pendingCfilters: 0, detail: 'Idle' },
  proofs: [],
  hideBalances: false,
  dcrUsdRate: 15.0,

  // Navigation & sub-states
  launcherMode: 0,
  createNet: 'mainnet',
  restoreNet: 'mainnet',
  importNet: 'mainnet',
  createSeedFmt: 'bip39',
  createSeedData: null,
  confirmIndices: [4, 19],
  importBytes: null,

  activeRoute: 0,
  chartRange: 1,
  txSubMode: 0,
  txFilter: 0,
  selectedTxIndex: -1,
  sendAccountNum: 0,
  receiveAccountNum: 0,
  lastReceiveAddress: '',
  lastReceiveUri: '',
  lastReceiveQrSvg: '',
  pendingSendPreview: null,
  pendingSendSweep: false,

  autoStaking: false,
  liquidReserve: '500.00',
  autoVsp: true,
  activeVspHost: 'dcrvsp.com',
  ticketFilter: 0,

  govTab: 0,
  selectedProposalIdx: 0,
  proposals: [],
  agendas: [],
  tspends: [],
  govLoaded: false,

  renamingAccountNum: -1,

  dcrtimeFilter: 0,
  selectedProofIdx: -1,
  lastHashedLabel: '',
  lastVerdictProofJson: '',
  lastVerdictDigest: '',

  toolsTab: 0,
  utxoMode: 0,
  utxoConfirmLink: false,
  lastSignature: '',

  wakeLockSentinel: null,
  unlockContinuation: null,
  paletteItems: [],
  paletteSelectedIdx: 0,
  diagLogLines: [],
};

/* ============================================================
   DOM & Formatting Helpers
   ============================================================ */
const $ = (id) => document.getElementById(id);

function clearEl(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

function el(tag, className, text) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  if (text !== undefined && text !== null) n.textContent = String(text);
  return n;
}

function svgUse(iconId, className = 'ico') {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', className);
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', `#${iconId}`);
  svg.appendChild(use);
  return svg;
}

function splitAtoms(atoms, fracDigits = 4) {
  const abs = Math.abs(Number(atoms || 0)) / 1e8;
  const fixed = abs.toFixed(fracDigits);
  const [wholeRaw, fracRaw = ''] = fixed.split('.');
  const whole = Number(wholeRaw).toLocaleString('en-US');
  const sign = Number(atoms || 0) < 0 ? '-' : '';
  return { whole: `${sign}${whole}`, frac: fracDigits > 0 ? `.${fracRaw}` : '' };
}

function setSplitBalance(node, atoms, fracDigits = 4, maskText = '••••••') {
  clearEl(node);
  if (state.hideBalances) {
    node.appendChild(el('span', 'sb-whole', maskText));
    node.appendChild(el('span', 'sb-unit', 'DCR'));
    return;
  }
  const { whole, frac } = splitAtoms(atoms, fracDigits);
  node.appendChild(el('span', 'sb-whole', whole));
  if (frac) node.appendChild(el('span', 'sb-frac', frac));
  node.appendChild(el('span', 'sb-unit', 'DCR'));
}

function formatDcr(atoms, decimals = 4) {
  const n = Number(atoms || 0) / 1e8;
  return `${n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })} DCR`;
}

function formatSignedDcr(atoms) {
  const n = Number(atoms || 0) / 1e8;
  const sign = n >= 0 ? '+' : '';
  return `${sign}${n.toFixed(4)} DCR`;
}

function parseDcrToAtoms(str) {
  const clean = String(str || '').trim().replace(/,/g, '');
  if (!clean) return 0;
  if (!/^\d+(\.\d{0,8})?$/.test(clean)) {
    throw new Error('Enter a valid DCR amount (up to 8 decimal places)');
  }
  const [whole, frac = ''] = clean.split('.');
  return Number(whole) * 100_000_000 + Number(`${frac}00000000`.slice(0, 8));
}

function shortHex(hex, head = 6, tail = 4) {
  const s = String(hex || '');
  if (s.length <= head + tail + 3) return s;
  return `${s.slice(0, head)}…${s.slice(-tail)}`;
}

function formatTimestamp(unixSecs) {
  if (!unixSecs) return 'Pending';
  const d = new Date(Number(unixSecs) * 1000);
  if (Number.isNaN(d.getTime())) return String(unixSecs);
  return d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function logDiag(line) {
  const ts = new Date().toISOString().slice(11, 19);
  state.diagLogLines.push(`[${ts}] ${line}`);
  if (state.diagLogLines.length > 120) state.diagLogLines.shift();
}

function explorerBaseUrl() {
  return state.explorerIdx === 1 ? 'https://dcrdata.org' : 'https://data.dcr.pw';
}

function explorerLabel() {
  return state.explorerIdx === 1 ? 'dcrdata.org' : 'data.dcr.pw';
}

/* ============================================================
   Floating Centered Frosted Toast with Hover-Pause Countdown Bar
   ============================================================ */
let toastRaf = null;
let toastRemainingMs = 0;
let toastLastTick = 0;
let toastHovered = false;
const TOAST_DURATION_MS = 4200;

function dismissToast() {
  if (toastRaf) cancelAnimationFrame(toastRaf);
  toastRaf = null;
  $('koban-toast').classList.add('hidden');
}

function toast(message, kind = 'ok') {
  const box = $('koban-toast');
  const dot = $('koban-toast-dot');
  const msg = $('koban-toast-msg');
  const fill = $('koban-toast-fill');

  box.classList.toggle('is-error', kind === 'err');
  dot.className = `k-dot size-8 ${kind === 'err' ? 'tone-danger' : 'tone-mint'}`;
  msg.textContent = String(message);
  box.classList.remove('hidden');

  toastRemainingMs = TOAST_DURATION_MS;
  toastLastTick = performance.now();
  fill.style.width = '100%';

  if (toastRaf) cancelAnimationFrame(toastRaf);
  const step = (now) => {
    const dt = now - toastLastTick;
    toastLastTick = now;
    if (!toastHovered) {
      toastRemainingMs = Math.max(0, toastRemainingMs - dt);
    } else {
      toastRemainingMs = TOAST_DURATION_MS;
    }
    fill.style.width = `${(toastRemainingMs / TOAST_DURATION_MS) * 100}%`;
    if (toastRemainingMs <= 0) {
      dismissToast();
      return;
    }
    toastRaf = requestAnimationFrame(step);
  };
  toastRaf = requestAnimationFrame(step);
}

async function copyText(text, label = 'Copied to clipboard') {
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    toast(label);
  } catch {
    toast('Clipboard permission denied', 'err');
  }
}

function downloadBlob(data, filename, mime = 'application/octet-stream') {
  const blob = data instanceof Blob ? data : new Blob([data], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/* ============================================================
   KobanSegmentedBar Controller (Sliding Frosted-Gold Pill Thumb)
   ============================================================ */
function setSegmentedIndex(segEl, index) {
  if (!segEl) return;
  const btns = Array.from(segEl.querySelectorAll('.k-seg-btn'));
  const count = Math.max(1, btns.length);
  const clamped = Math.max(0, Math.min(index, count - 1));
  const thumb = segEl.querySelector('.k-seg-thumb');
  if (thumb) {
    thumb.style.width = `calc((100% - 6px) / ${count})`;
    thumb.style.transform = `translateX(${clamped * 100}%)`;
  }
  btns.forEach((b, i) => {
    b.classList.toggle('active', i === clamped);
    b.setAttribute('aria-pressed', String(i === clamped));
  });
}

function bindSegmentedBar(segId, onSelect) {
  const segEl = $(segId);
  if (!segEl) return;
  const btns = Array.from(segEl.querySelectorAll('.k-seg-btn'));
  const initActive = Math.max(0, btns.findIndex((b) => b.classList.contains('active')));
  setSegmentedIndex(segEl, initActive);
  btns.forEach((b, idx) => {
    b.addEventListener('click', () => {
      setSegmentedIndex(segEl, idx);
      onSelect(idx);
    });
  });
}

/* ============================================================
   Theme, Aura & Wake Lock
   ============================================================ */
function applyThemeIndex(idx) {
  const clamped = Math.max(0, Math.min(Number(idx) || 0, THEMES.length - 1));
  const theme = THEMES[clamped];
  state.themeIdx = clamped;
  document.documentElement.setAttribute('data-theme', theme.id);
  const meta = $('meta-theme-color');
  if (meta) meta.setAttribute('content', theme.color);
  document.querySelectorAll('[data-koban-logo]').forEach((img) => {
    img.src = theme.logo;
  });
  setSegmentedIndex($('seg-theme-mode'), clamped);
  try {
    localStorage.setItem('koban-theme', theme.id);
    localStorage.setItem('koban_theme', theme.id);
  } catch {
    // ignore
  }
}

function updateAmbientAura() {
  const inLauncher = !$('launcher-root').classList.contains('hidden');
  if (inLauncher) {
    document.body.dataset.aura = 'gold';
    return;
  }
  const meta = ROUTE_META[state.activeRoute] || ROUTE_META[0];
  document.body.dataset.aura = meta.aura;
}

async function syncWakeLock(active) {
  const pill = $('wakelock-pill');
  if (active && 'wakeLock' in navigator && !state.wakeLockSentinel) {
    try {
      state.wakeLockSentinel = await navigator.wakeLock.request('screen');
      state.wakeLockSentinel.addEventListener('release', () => {
        state.wakeLockSentinel = null;
        pill.textContent = 'Wake Lock: Off';
        pill.className = 'k-pill';
      });
      pill.textContent = 'Wake Lock: Active';
      pill.className = 'k-pill tone-mint';
    } catch {
      pill.textContent = 'Wake Lock: Unavailable';
      pill.className = 'k-pill';
    }
  } else if (!active && state.wakeLockSentinel) {
    try {
      await state.wakeLockSentinel.release();
    } catch {
      // ignore
    }
    state.wakeLockSentinel = null;
    pill.textContent = 'Wake Lock: Off';
    pill.className = 'k-pill';
  }
}

/* ============================================================
   Launcher (launcher.slint)
   ============================================================ */
function setLauncherError(msg) {
  const bar = $('launcher-error');
  if (!msg) {
    bar.classList.add('hidden');
    bar.textContent = '';
  } else {
    bar.textContent = msg;
    bar.classList.remove('hidden');
  }
}

function setLauncherMode(modeIdx) {
  state.launcherMode = modeIdx;
  setLauncherError('');
  document.querySelectorAll('[data-launcher-mode]').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.launcherMode) === modeIdx);
  });
  for (let i = 0; i < 4; i += 1) {
    $(`launcher-pane-${i}`).classList.toggle('hidden', i !== modeIdx);
  }
  if (modeIdx === 1 && !state.createSeedData) {
    generateSeedInLauncher(state.createSeedFmt);
  }
}

function renderSavedWallets() {
  const list = $('saved-wallets-list');
  clearEl(list);
  if (!state.wallets.length) {
    const empty = el('div', 'empty-box');
    empty.appendChild(el('strong', 'text-primary', 'No local wallets yet'));
    empty.appendChild(
      el(
        'span',
        'text-secondary',
        'Create a new Decred wallet in seconds with zero-config compact-filter SPV, restore a 24-word BIP-39 or 33-word PGP seed, or explore the Interactive Demo.',
      ),
    );
    const btnRow = el('div', 'hstack wrap center gap-10');
    const bCreate = el('button', 'k-btn k-btn-primary', 'Create New Wallet');
    bCreate.type = 'button';
    bCreate.addEventListener('click', () => setLauncherMode(1));
    const bRestore = el('button', 'k-btn k-btn-secondary', 'Restore from Seed');
    bRestore.type = 'button';
    bRestore.addEventListener('click', () => setLauncherMode(2));
    const bDemo = el('button', 'k-btn k-btn-secondary', 'Explore Demo');
    bDemo.type = 'button';
    bDemo.addEventListener('click', openDemoWallet);
    btnRow.append(bCreate, bRestore, bDemo);
    empty.appendChild(btnRow);
    list.appendChild(empty);
    return;
  }

  for (const w of state.wallets) {
    const row = el('div', 'wallet-item-row');
    row.addEventListener('click', () => openSavedWallet(w.id));

    const left = el('div', 'hstack gap-12 stretch');
    left.appendChild(el('span', `k-dot size-10 ${w.network === 'mainnet' ? 'tone-gold' : 'tone-mint'}`));
    const meta = el('div', 'vstack stretch');
    meta.appendChild(el('strong', 'text-primary elide', w.name));
    meta.appendChild(
      el('span', 'text-muted', `wallet.redb · ${w.storageKind === 'opfs' ? 'OPFS' : 'IndexedDB'} · Compact-Filter SPV`),
    );
    left.appendChild(meta);

    const right = el('div', 'hstack gap-8');
    right.appendChild(el('span', `k-pill ${w.network === 'mainnet' ? 'tone-gold' : 'tone-mint'}`, w.network));

    const openBtn = el('button', 'k-btn k-btn-primary compact', 'Open');
    openBtn.type = 'button';
    openBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openSavedWallet(w.id);
    });

    const delBtn = el('button', 'k-btn k-btn-ghost compact', 'Delete');
    delBtn.type = 'button';
    delBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      if (!confirm(`Delete local wallet "${w.name}" from this browser?`)) return;
      try {
        const res = await rpc('delete_wallet', { id: w.id });
        state.wallets = res.wallets || [];
        renderSavedWallets();
        toast(`Deleted "${w.name}"`);
      } catch (err) {
        toast(err.message, 'err');
      }
    });

    right.append(openBtn, delBtn);
    row.append(left, right);
    list.appendChild(row);
  }
}

async function generateSeedInLauncher(format) {
  state.createSeedFmt = format;
  $('create-fmt-bip39').classList.toggle('active', format === 'bip39');
  $('create-fmt-pgp33').classList.toggle('active', format === 'pgp33');
  $('create-bip39-pass-wrap').classList.toggle('hidden', format !== 'bip39');
  $('create-pgp-note').classList.toggle('hidden', format !== 'pgp33');
  $('create-seed-heading').textContent =
    format === 'bip39'
      ? '24-Word Recovery Seed (BIP-39 · write down in order)'
      : '33-Word Recovery Seed (Decred PGP · write down in order)';

  try {
    const seed = await rpc('generate_seed', { format });
    state.createSeedData = seed;
    const perCol = Math.ceil(seed.words.length / 3);
    for (let col = 0; col < 3; col += 1) {
      const colEl = $(`seed-col-${col + 1}`);
      clearEl(colEl);
      for (let i = col * perCol; i < Math.min((col + 1) * perCol, seed.words.length); i += 1) {
        const chip = el('div', 'seed-row-chip');
        chip.appendChild(el('span', 'seed-row-num', String(i + 1).padStart(2, '0')));
        chip.appendChild(el('span', 'seed-row-word', seed.words[i]));
        colEl.appendChild(chip);
      }
    }
    const idx1 = 4;
    const idx2 = format === 'bip39' ? 19 : 26;
    state.confirmIndices = [idx1, idx2];
    $('confirm-label-1').textContent = `Confirm Word #${idx1}`;
    $('confirm-word-1').placeholder = `Type word #${idx1}`;
    $('confirm-word-1').dataset.wordIndex = String(idx1);
    $('confirm-word-1').value = '';
    $('confirm-label-2').textContent = `Confirm Word #${idx2}`;
    $('confirm-word-2').placeholder = `Type word #${idx2}`;
    $('confirm-word-2').dataset.wordIndex = String(idx2);
    $('confirm-word-2').value = '';
  } catch (err) {
    setLauncherError(`Seed generation failed: ${err.message}`);
  }
}

async function openSavedWallet(walletId) {
  setLauncherError('');
  try {
    const res = await rpc('open_wallet', { id: walletId });
    logDiag(`Opened wallet "${res.wallet.name}" (${res.wallet.network}, ${res.wallet.storageKind})`);
    enterWalletShell(res.wallet, res.snapshot);
  } catch (err) {
    setLauncherError(`Failed opening wallet: ${err.message}`);
  }
}

async function openDemoWallet() {
  setLauncherError('');
  try {
    const res = await rpc('open_demo');
    logDiag('Launched Interactive Demo Wallet');
    enterWalletShell(
      { id: 'demo', name: 'Main Wallet', network: 'mainnet', storageKind: 'demo' },
      res.snapshot,
    );
  } catch (err) {
    setLauncherError(`Demo failed: ${err.message}`);
  }
}

function enterWalletShell(meta, snapshot) {
  state.activeWalletMeta = meta;
  state.snapshot = snapshot;
  state.govLoaded = false;
  state.selectedTxIndex = -1;
  state.selectedProofIdx = -1;
  state.autoStaking = snapshot.mode === 'demo';
  state.proposals = snapshot.mode === 'demo' ? DEMO_PROPOSALS.map((p) => ({ ...p })) : [];
  state.agendas = snapshot.mode === 'demo' ? DEMO_AGENDAS.map((a) => ({ ...a })) : [];
  state.tspends = snapshot.mode === 'demo' ? DEMO_TSPENDS.map((t) => ({ ...t })) : [];

  $('launcher-root').classList.add('hidden');
  $('app-root').classList.remove('hidden');
  $('btn-back-to-wallet').classList.remove('hidden');
  $('rail-wallet-name').textContent = meta.name || 'Main Wallet';
  $('demo-pill').classList.toggle('hidden', snapshot.mode !== 'demo');
  $('btn-demo-step-mix').classList.toggle('hidden', snapshot.mode !== 'demo');

  const firstAcct = (snapshot.accounts && snapshot.accounts[0] && snapshot.accounts[0].number) || 0;
  state.sendAccountNum = firstAcct;
  state.receiveAccountNum = firstAcct;

  renderAll();
  const initial = parseInitialRoute();
  navigateTo(initial.route, initial.txSubMode);
  if (initial.uri) {
    applyIncomingDecredUri(initial.uri);
  }
  refreshReceiveView(false);
}

async function openLauncherOverlay() {
  const res = await rpc('list_wallets');
  state.wallets = res.wallets || [];
  renderSavedWallets();
  $('app-root').classList.add('hidden');
  $('launcher-root').classList.remove('hidden');
  $('btn-back-to-wallet').classList.toggle('hidden', !state.snapshot);
  setLauncherMode(0);
  updateAmbientAura();
}

function returnToActiveWallet() {
  if (!state.snapshot) return;
  $('launcher-root').classList.add('hidden');
  $('app-root').classList.remove('hidden');
  updateAmbientAura();
}

/* ============================================================
   Navigation & Routing (Routes 0..8)
   ============================================================ */
function parseInitialRoute() {
  const hash = (location.hash || '').replace(/^#/, '').toLowerCase();
  const params = new URLSearchParams(location.search);
  const uri = params.get('uri') || '';
  if (uri) return { route: 1, txSubMode: 1, uri };
  if (hash === 'send') return { route: 1, txSubMode: 1, uri: '' };
  if (hash === 'receive') return { route: 1, txSubMode: 2, uri: '' };
  const found = ROUTE_META.find((r) => r.slug === hash);
  return { route: found ? found.id : 0, txSubMode: null, uri: '' };
}

function navigateTo(routeId, txSubMode = null) {
  const meta = ROUTE_META[routeId] || ROUTE_META[0];
  state.activeRoute = meta.id;
  $('view-title').textContent = meta.title;

  for (let i = 0; i < ROUTE_META.length; i += 1) {
    $(`route-${i}`).classList.toggle('hidden', i !== meta.id);
  }
  document.querySelectorAll('[data-route]').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.route) === meta.id);
  });

  updateAmbientAura();

  if (meta.id === 1 && txSubMode !== null) {
    setTxSubMode(txSubMode);
  }
  if (meta.id === 4 && !state.govLoaded) {
    loadGovernanceData();
  }
  if (meta.id === 7 && state.toolsTab === 2) {
    refreshDiagnosticsView();
  }
  if (meta.id === 8) {
    refreshStoragePersistenceStatus();
  }
  if (location.hash !== `#${meta.slug}`) {
    history.replaceState(null, '', `#${meta.slug}`);
  }
}

function setTxSubMode(modeIdx) {
  state.txSubMode = modeIdx;
  setSegmentedIndex($('seg-tx-mode'), modeIdx);
  for (let i = 0; i < 3; i += 1) {
    $(`tx-pane-${i}`).classList.toggle('hidden', i !== modeIdx);
    $(`tx-ctx-${i}`).classList.toggle('hidden', i !== modeIdx);
  }
  if (modeIdx === 2) {
    refreshReceiveView(false);
  }
}

/* ============================================================
   Render All Views
   ============================================================ */
function renderAll() {
  if (!state.snapshot) return;
  renderHeaderAndRail();
  renderOverview();
  renderTransactions();
  renderPrivacyView(state.snapshot.mix);
  renderStakingView();
  renderGovernanceView();
  renderAccountsView();
  renderDcrtimeLedger();
  renderSettingsView();
}

function renderHeaderAndRail() {
  const s = state.snapshot;
  const locked = Boolean(s.locked);

  // Lock button
  const lockBtn = $('btn-lock-toggle');
  lockBtn.classList.toggle('locked-danger', locked);
  $('ico-hdr-lock').classList.toggle('hidden', !locked);
  $('ico-hdr-unlock').classList.toggle('hidden', locked);
  $('lock-toggle-label').textContent = locked ? 'Locked' : 'Unlocked';

  // Eye button
  const eyeBtn = $('btn-privacy-mask');
  eyeBtn.classList.toggle('active-gold', state.hideBalances);
  $('ico-eye-open').classList.toggle('hidden', state.hideBalances);
  $('ico-eye-closed').classList.toggle('hidden', !state.hideBalances);

  // Privacy rail mint dot
  const mixActive = Boolean(s.mix && s.mix.enabled);
  $('rail-mix-dot').classList.toggle('hidden', !mixActive);
  $('rail-mix-hint').classList.toggle('hidden', mixActive);
  $('nav-row-privacy').classList.toggle('has-collapsed-dot', mixActive);

  // Governance open proposals badge
  const openProps = state.proposals.filter((p) => p.statusCode === 0 && p.userVote === 0).length;
  $('rail-gov-badge').textContent = String(openProps);
  $('rail-gov-badge').classList.toggle('hidden', openProps === 0);
  $('rail-gov-hint').classList.toggle('hidden', openProps > 0);

  renderSyncRailPill();
}

function renderSyncRailPill() {
  const spv = state.spv;
  const dot = $('rail-sync-dot');
  const label = $('rail-sync-label');
  const fill = $('rail-sync-fill');

  dot.className = 'k-dot';
  fill.classList.remove('syncing');

  let pct = 100;
  if (spv.networkHeight > 0 && spv.tipHeight > 0) {
    pct = Math.max(4, Math.min(100, Math.round((spv.tipHeight * 100) / spv.networkHeight)));
  }

  if (state.snapshot && state.snapshot.mode === 'demo') {
    dot.classList.add('tone-mint');
    label.textContent = `SPV · Demo · #${(spv.tipHeight || 1142850).toLocaleString('en-US')}`;
    fill.style.width = '100%';
  } else if (spv.status === 'synced' || spv.status === 'connected') {
    dot.classList.add('tone-mint');
    label.textContent = `SPV · #${(spv.tipHeight || 0).toLocaleString('en-US')} · Synced`;
    fill.style.width = '100%';
  } else if (spv.status === 'syncing') {
    dot.classList.add('tone-gold', 'pulsing');
    label.textContent = `SPV · Syncing #${(spv.tipHeight || 0).toLocaleString('en-US')}`;
    fill.classList.add('syncing');
    fill.style.width = `${pct}%`;
  } else if (spv.status === 'endpoint_pending') {
    dot.classList.add('tone-gold');
    label.textContent = 'SPV · Endpoint Pending';
    fill.style.width = '100%';
  } else {
    label.textContent = `SPV · Local #${spv.tipHeight || 0}`;
    fill.style.width = '20%';
  }
}

/* ---- Route 0: Overview ---- */
function renderOverview() {
  const s = state.snapshot;
  const b = s.balances || {};
  const total = Number(b.total_atoms || 0);
  const spendable = Number(b.spendable_atoms || 0);
  const staked = Number(b.locked_tickets_atoms || 0);
  const mixing = Number(b.immature_atoms || 0) + Number(b.unconfirmed_atoms || 0);

  setSplitBalance($('ov-total-split'), total, 4, '••••••');
  setSplitBalance($('ov-spendable-split'), spendable, 2, '••••');
  setSplitBalance($('ov-staked-split'), staked, 2, '••••');
  setSplitBalance($('ov-mixing-split'), mixing, 2, '••••');

  const fiatEl = $('ov-fiat-line');
  fiatEl.classList.toggle('hidden', Boolean(state.settings.strictPrivacy));
  const usd = ((total / 1e8) * state.dcrUsdRate).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  fiatEl.textContent = state.hideBalances ? '≈ $•••••• USD' : `≈ $${usd} USD`;

  // 3-segment AllocationBar
  const denom = Math.max(1, spendable + staked + mixing);
  $('ov-bar-spendable').style.width = total > 0 ? `${(spendable * 100) / denom}%` : '0%';
  $('ov-bar-staked').style.width = total > 0 ? `${(staked * 100) / denom}%` : '0%';
  $('ov-bar-mixing').style.width = total > 0 ? `${(mixing * 100) / denom}%` : '0%';

  // Bento Card 1: Privacy Mixing
  const mixActive = Boolean(s.mix && s.mix.enabled);
  const mixTotal = Number(b.mixed_atoms || 0) + Number(b.unmixed_atoms || 0);
  const mixPct = mixTotal > 0 ? Math.min(100, Math.round((Number(b.mixed_atoms || 0) * 100) / mixTotal)) : 0;
  const mixPill = $('ov-mix-pill');
  clearEl(mixPill);
  mixPill.className = `k-pill ${mixActive ? 'tone-mint' : ''}`;
  mixPill.appendChild(el('span', `k-dot size-6 ${mixActive ? 'tone-mint pulsing' : ''}`));
  mixPill.appendChild(el('span', '', mixActive ? 'Active' : 'Paused'));
  $('ov-mix-pct').textContent = `${mixPct}% Mixed`;
  const offset = RING_CIRCUMFERENCE * (1 - mixPct / 100);
  $('ov-mix-ring-fill').setAttribute('stroke-dashoffset', offset.toFixed(2));

  // Bento Card 2: Auto-Staking
  const tickets = getTicketsForDisplay();
  const liveCount = tickets.filter((t) => t.code === 0).length;
  const stakePill = $('ov-stake-pill');
  stakePill.textContent = state.autoStaking ? 'Active' : 'Paused';
  stakePill.className = `k-pill ${state.autoStaking ? 'tone-gold' : ''}`;
  $('ov-live-tickets').textContent = `${state.hideBalances ? '••' : liveCount} Live Tickets`;
  $('ov-reserve-sub').textContent = `${state.hideBalances ? '•••• DCR' : `${state.liquidReserve} DCR`} liquid reserve · VSP Healthy`;

  // Bento Card 3: Governance
  const openProps = state.proposals.filter((p) => p.statusCode === 0 && p.userVote === 0).length;
  const govPill = $('ov-gov-pill');
  govPill.textContent = openProps > 0 ? `${openProps} Open` : 'Up to date';
  govPill.className = `k-pill ${openProps > 0 ? 'tone-cobalt' : 'tone-mint'}`;
  $('ov-gov-votes').textContent = `${state.hideBalances ? '••' : liveCount} Eligible Votes`;
  $('ov-gov-sub').textContent = openProps > 0 ? 'Politeia proposals awaiting vote →' : 'All active proposals voted ✓';

  // Recent Activity (top 4 rows with circular icon badges)
  const recList = $('ov-recent-list');
  clearEl(recList);
  const txs = (s.transactions || []).slice(0, 4);
  if (!txs.length) {
    const empty = el('div', 'empty-box');
    empty.appendChild(el('strong', 'text-primary', 'No recent activity yet'));
    empty.appendChild(el('span', 'text-muted', 'Receive DCR or open Transactions to make your first transfer.'));
    recList.appendChild(empty);
  } else {
    for (const tx of txs) {
      const row = el('div', 'activity-row');
      row.addEventListener('click', () => navigateTo(1, 0));

      const left = el('div', 'hstack gap-12 stretch');
      const kindMeta = txKindStyle(tx.kind);
      const circle = el('span', `tx-ico-circle ${kindMeta.circle}`);
      circle.appendChild(svgUse(kindMeta.icon, 'ico'));
      left.appendChild(circle);

      const info = el('div', 'vstack stretch');
      info.appendChild(el('strong', 'text-primary elide', kindMeta.label));
      info.appendChild(el('span', 'text-muted mono elide', `${formatTimestamp(tx.timestamp)} · ${shortHex(tx.txid, 6, 4)}`));
      left.appendChild(info);

      const amtText = state.hideBalances ? '••••' : formatSignedDcr(tx.net_atoms);
      row.append(left, el('strong', `tabular ${kindMeta.amtClass}`, amtText));
      recList.appendChild(row);
    }
  }

  renderRewardChart();
}

function txKindStyle(kind) {
  switch (kind) {
    case 'received':
      return { label: 'Received', icon: 'ico-arrow-down-left', circle: 'mint', amtClass: 'text-mint', filterCode: 2 };
    case 'sent':
      return { label: 'Sent', icon: 'ico-arrow-up-right', circle: 'danger', amtClass: 'text-danger', filterCode: 1 };
    case 'mix':
      return { label: 'StakeShuffle Mix', icon: 'ico-shuffle', circle: 'mint', amtClass: 'text-mint', filterCode: 4 };
    case 'ticket':
      return { label: 'Ticket Purchased', icon: 'ico-ticket', circle: '', amtClass: 'text-primary', filterCode: 3 };
    case 'vote':
      return { label: 'Ticket Vote', icon: 'ico-ticket', circle: 'gold', amtClass: 'text-gold', filterCode: 3 };
    default:
      return { label: kind || 'Transfer', icon: 'ico-shuffle', circle: '', amtClass: 'text-primary', filterCode: 0 };
  }
}

function getActiveRewardSeries() {
  const isDemo = state.snapshot && state.snapshot.mode === 'demo';
  const r = REWARD_SERIES_DEMO[state.chartRange] || REWARD_SERIES_DEMO[1];
  if (isDemo) return r;
  return {
    label: '+0.00 DCR',
    start: r.start,
    pts: Array(13).fill(0.9),
    total: 0,
  };
}

function renderRewardChart() {
  const series = getActiveRewardSeries();
  const suffix = ['30d', '90d', '1y', 'all-time'][state.chartRange] || '90d';
  $('ov-rewards-headline').textContent = state.hideBalances ? '+•••• DCR' : `${series.label} (${suffix})`;
  $('chart-axis-start').textContent = series.start;

  const coords = series.pts.map((yNorm, i) => ({
    x: (i / 12) * 294,
    y: Math.max(10, Math.min(110, yNorm * 120)),
  }));
  const lineD = coords.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaD = `${lineD} L 294 120 L 0 120 Z`;
  $('chart-line-path').setAttribute('d', lineD);
  $('chart-area-path').setAttribute('d', areaD);

  const last = coords[coords.length - 1];
  const bead = $('chart-bead-dot');
  bead.style.left = `${(last.x / 300) * 100}%`;
  bead.style.top = `${(last.y / 120) * 100}%`;
}

/* ---- Route 1: Transactions ---- */
function renderTransactions() {
  const s = state.snapshot;
  const accounts = s.accounts || [];

  // Send Account Chips
  const sendChips = $('send-account-chips');
  clearEl(sendChips);
  const activeSendAcct = accounts.find((a) => a.number === state.sendAccountNum) || accounts[0];
  if (activeSendAcct) state.sendAccountNum = activeSendAcct.number;

  for (const a of accounts) {
    const label = state.hideBalances ? a.name : `${a.name} · ${formatDcr(a.spendable_atoms, 4)}`;
    const chip = el('button', `k-chip ${a.number === state.sendAccountNum ? 'active' : ''}`, label);
    chip.type = 'button';
    chip.addEventListener('click', () => {
      state.sendAccountNum = a.number;
      renderTransactions();
    });
    sendChips.appendChild(chip);
  }
  $('send-accounts-wrap').classList.toggle('hidden', accounts.length <= 1);

  if (activeSendAcct) {
    const isMixed = activeSendAcct.name.toLowerCase() === 'mixed';
    $('send-available-label').textContent = state.hideBalances
      ? 'Available: ••••'
      : `Available (${activeSendAcct.name}): ${formatDcr(activeSendAcct.spendable_atoms, 4)}`;
    $('send-routing-note').textContent = isMixed
      ? 'Spending from Mixed (Private) · Live fee preview before broadcast'
      : `Spending from ${activeSendAcct.name} · Live fee preview before broadcast`;

    const sendPill = $('send-account-pill');
    clearEl(sendPill);
    sendPill.className = `k-pill ${isMixed ? 'tone-mint' : ''}`;
    sendPill.appendChild(el('span', `k-dot size-6 ${isMixed ? 'tone-mint' : ''}`));
    sendPill.appendChild(el('span', '', isMixed ? 'Private Spend (Mixed)' : `Account: ${activeSendAcct.name}`));
  }

  // Receive Account Chips
  const recvChips = $('receive-accounts-wrap');
  clearEl(recvChips);
  if (accounts.length > 1) {
    for (const a of accounts) {
      const chip = el('button', `k-chip ${a.number === state.receiveAccountNum ? 'active' : ''}`, a.name);
      chip.type = 'button';
      chip.addEventListener('click', () => {
        state.receiveAccountNum = a.number;
        renderTransactions();
        refreshReceiveView(false);
      });
      recvChips.appendChild(chip);
    }
  }

  const mixEnabled = Boolean(s.mix && s.mix.enabled);
  const recvPill = $('receive-route-pill');
  clearEl(recvPill);
  recvPill.className = `k-pill ${mixEnabled ? 'tone-mint' : ''}`;
  recvPill.appendChild(el('span', `k-dot size-6 ${mixEnabled ? 'tone-mint' : ''}`));
  recvPill.appendChild(
    el('span', '', mixEnabled ? 'Auto-Routing → Unmixed (StakeShuffle)' : 'Routing → Selected Account'),
  );

  // Activity Table
  const q = ($('tx-search').value || '').trim().toLowerCase();
  const allTxs = s.transactions || [];
  const rowsWrap = $('tx-history-rows');
  clearEl(rowsWrap);

  const filtered = allTxs
    .map((tx, origIdx) => ({ tx, origIdx, meta: txKindStyle(tx.kind) }))
    .filter(({ tx, meta }) => {
      if (state.txFilter !== 0 && meta.filterCode !== state.txFilter) return false;
      if (!q) return true;
      return (
        String(tx.txid || '').toLowerCase().includes(q) ||
        String(tx.address || '').toLowerCase().includes(q) ||
        String(tx.account || '').toLowerCase().includes(q) ||
        String(tx.op_return || '').toLowerCase().includes(q) ||
        meta.label.toLowerCase().includes(q)
      );
    });

  if (!filtered.length) {
    const empty = el('div', 'empty-box');
    empty.appendChild(el('span', 'text-muted', 'No matching transactions yet.'));
    rowsWrap.appendChild(empty);
  } else {
    for (const { tx, origIdx, meta } of filtered) {
      const row = el('div', `k-table-row cols-tx ${origIdx === state.selectedTxIndex ? 'selected' : ''}`);
      row.addEventListener('click', () => {
        state.selectedTxIndex = state.selectedTxIndex === origIdx ? -1 : origIdx;
        renderTransactions();
      });

      const colType = el('div', 'vstack');
      colType.appendChild(el('strong', 'text-primary elide', meta.label));
      colType.appendChild(el('span', 'text-muted mono elide', shortHex(tx.txid, 8, 6)));

      const colTime = el('span', 'text-secondary elide', formatTimestamp(tx.timestamp));

      const colAcct = el('div');
      const acctTone = tx.account.toLowerCase() === 'mixed' ? 'tone-mint' : tx.account.toLowerCase() === 'staking' ? 'tone-gold' : '';
      colAcct.appendChild(el('span', `k-pill ${acctTone}`, tx.account));

      const confirmed = Number(tx.confirmations || 0) > 0;
      const colStatus = el(
        'span',
        confirmed ? 'text-mint' : 'text-gold',
        confirmed ? `Confirmed (${tx.confirmations})` : 'Unconfirmed',
      );

      const colAmt = el('strong', `align-right tabular ${meta.amtClass}`, state.hideBalances ? '••••' : formatSignedDcr(tx.net_atoms));

      row.append(colType, colTime, colAcct, colStatus, colAmt);
      rowsWrap.appendChild(row);
    }
  }

  // Detail Drawer
  const drawer = $('tx-detail-drawer');
  if (state.selectedTxIndex >= 0 && state.selectedTxIndex < allTxs.length) {
    const tx = allTxs[state.selectedTxIndex];
    const meta = txKindStyle(tx.kind);
    const confirmed = Number(tx.confirmations || 0) > 0;
    drawer.classList.remove('hidden');
    $('txd-title').textContent = `${meta.label} · Transaction Details`;
    const sp = $('txd-status-pill');
    clearEl(sp);
    sp.className = `k-pill ${confirmed ? 'tone-mint' : 'tone-gold'}`;
    sp.appendChild(el('span', `k-dot size-6 ${confirmed ? 'tone-mint' : 'tone-gold'}`));
    sp.appendChild(el('span', '', confirmed ? `Confirmed (${tx.confirmations})` : 'Unconfirmed'));

    $('txd-txid').textContent = tx.txid;
    $('txd-amount').textContent = state.hideBalances
      ? '•••• (fee ••••)'
      : `${formatSignedDcr(tx.net_atoms)}  (fee ${formatDcr(tx.fee_atoms, 6)})`;
    $('txd-amount').className = `tabular ${meta.amtClass}`;
    $('txd-block').textContent = `${tx.height > 0 ? `#${tx.height}` : 'Mempool'} · ${tx.account}`;

    const addrDisplay = tx.op_return ? `OP_RETURN: ${tx.op_return}` : tx.address || '';
    $('txd-addr-box').classList.toggle('hidden', !addrDisplay);
    $('txd-addr-label').textContent = tx.op_return ? 'Attached OP_RETURN Memo' : 'Address';
    $('txd-addr-val').textContent = addrDisplay;
    $('btn-txd-copy-addr').classList.toggle('hidden', !tx.address);
    $('btn-txd-copy-addr').onclick = () => copyText(tx.address, 'Address copied to clipboard');
    $('btn-txd-copy-hash').onclick = () => copyText(tx.txid, 'Transaction hash copied to clipboard');

    const expLink = $('btn-txd-explorer');
    expLink.classList.toggle('hidden', Boolean(state.settings.strictPrivacy));
    expLink.textContent = `View on ${explorerLabel()} ↗`;
    expLink.href = `${explorerBaseUrl()}/tx/${tx.txid}`;
  } else {
    drawer.classList.add('hidden');
  }
}

/* ---- Route 2: Privacy · StakeShuffle ---- */
function mapMixStageToFourStep(stageStr) {
  switch (stageStr) {
    case 'queue':
      return 0;
    case 'key_exchange':
      return 1;
    case 'ciphertexts':
    case 'slot_reserve':
    case 'dc_net':
      return 2;
    case 'confirm':
      return 3;
    default:
      return -1;
  }
}

function renderPrivacyView(mix) {
  const s = state.snapshot;
  const b = s.balances || {};
  const enabled = Boolean(mix && mix.enabled);
  const stageIdx = enabled ? mapMixStageToFourStep(mix.stage) : -1;

  $('privacy-hero-card').classList.toggle('gold-accent', !enabled);
  $('btn-enable-privacy-cta').classList.toggle('hidden', enabled);
  $('toggle-auto-mix').setAttribute('aria-checked', String(enabled));

  const pill = $('privacy-master-pill');
  clearEl(pill);
  pill.className = `k-pill ${enabled ? 'tone-mint' : ''}`;
  pill.appendChild(el('span', `k-dot size-6 ${enabled ? 'tone-mint pulsing' : ''}`));
  pill.appendChild(el('span', '', enabled ? 'Auto-Mix: Active' : 'Auto-Mix: Off'));

  const mixTotal = Number(b.mixed_atoms || 0) + Number(b.unmixed_atoms || 0);
  const mixPct = mixTotal > 0 ? Math.min(100, Math.round((Number(b.mixed_atoms || 0) * 100) / mixTotal)) : 0;
  $('priv-ring-pct').textContent = `${mixPct}%`;
  const offset = RING_CIRCUMFERENCE * (1 - mixPct / 100);
  $('priv-ring-fill').setAttribute('stroke-dashoffset', offset.toFixed(2));
  setSplitBalance($('priv-mixed-split'), b.mixed_atoms || 0, 2, '••••');
  setSplitBalance($('priv-unmixed-split'), b.unmixed_atoms || 0, 2, '••••');

  // 4-step Live Mix Epoch Visualizer
  const peers = (mix && mix.peer_count) || 0;
  const rounds = (mix && mix.rounds_completed) || 0;
  $('mix-epoch-label').textContent = enabled
    ? `Stage: ${mix.stage} · ${peers} peers · ${rounds} rounds completed`
    : 'Epoch Idle';

  document.querySelectorAll('#mix-stepper .mix-step').forEach((stepEl) => {
    const idx = Number(stepEl.dataset.step);
    const circle = stepEl.querySelector('[data-circle]');
    const sub = stepEl.querySelector('[data-step-sub]');
    stepEl.classList.remove('done', 'active');
    clearEl(circle);
    if (!enabled) {
      sub.textContent = idx === 0 ? 'Idle' : 'Pending';
    } else if (idx < stageIdx || (idx === 3 && stageIdx === 3)) {
      stepEl.classList.add('done');
      circle.appendChild(svgUse('ico-check', 'ico ico-16'));
      sub.textContent = idx === 3 ? 'Broadcast ✓' : 'Completed';
    } else if (idx === stageIdx) {
      stepEl.classList.add('active');
      circle.appendChild(el('span', 'k-dot size-10 tone-mint pulsing'));
      sub.textContent = 'Active';
    } else {
      sub.textContent = 'Pending';
    }
  });

  document.querySelectorAll('#mix-stepper .mix-step-connector').forEach((conn) => {
    const idx = Number(conn.dataset.conn);
    conn.classList.toggle('done', enabled && stageIdx >= idx);
  });

  $('mixpool-dot').className = `k-dot size-8 ${enabled ? 'tone-mint pulsing' : ''}`;
  $('mixpool-status-text').textContent = (mix && mix.status_note) || 'StakeShuffle mixer is idle.';
  $('btn-mix-pause').textContent = enabled ? 'Pause' : 'Resume';

  // Recent CoinJoin Mixes table
  const mixTxs = (s.transactions || []).filter((t) => t.kind === 'mix');
  $('mix-tx-head').classList.toggle('hidden', mixTxs.length === 0);
  const rows = $('mix-tx-rows');
  clearEl(rows);
  if (!mixTxs.length) {
    const empty = el('div', 'empty-box');
    empty.appendChild(el('strong', 'text-primary', 'No StakeShuffle mixes recorded yet'));
    empty.appendChild(el('span', 'text-muted', 'Enable Automatic Privacy and unlock your wallet to mix unmixed funds automatically.'));
    rows.appendChild(empty);
  } else {
    for (const tx of mixTxs) {
      const row = el('div', 'k-table-row cols-mix');
      row.appendChild(el('span', 'text-secondary elide', formatTimestamp(tx.timestamp)));
      const pillCell = el('div');
      pillCell.appendChild(el('span', 'k-pill tone-mint', 'CoinJoin Mix'));
      row.appendChild(pillCell);
      row.appendChild(el('span', 'text-secondary elide', 'StakeShuffle++ P2P Epoch'));
      row.appendChild(el('strong', 'text-primary tabular', state.hideBalances ? '••••' : formatDcr(Math.abs(tx.net_atoms), 4)));
      row.appendChild(el('span', 'align-right mono text-muted', shortHex(tx.txid, 6, 4)));
      rows.appendChild(row);
    }
  }
}

/* ---- Route 3: Staking ---- */
function getTicketsForDisplay() {
  if (state.snapshot && state.snapshot.mode === 'demo') {
    return DEMO_TICKETS;
  }
  const txs = (state.snapshot && state.snapshot.transactions) || [];
  return txs
    .filter((t) => t.kind === 'ticket' || t.kind === 'vote' || t.kind === 'revocation')
    .map((t) => ({
      status: t.kind === 'vote' ? 'Voted' : t.kind === 'revocation' ? 'Revoked' : t.confirmations >= 256 ? 'Live' : 'Immature',
      code: t.kind === 'vote' ? 2 : t.kind === 'revocation' ? 3 : t.confirmations >= 256 ? 0 : 1,
      hash: t.txid,
      price: formatDcr(Math.abs(t.net_atoms), 2),
      vsp: state.activeVspHost,
      paid: true,
      age: t.height > 0 ? `#${t.height}` : 'Mempool',
    }));
}

function renderStakingView() {
  $('toggle-auto-staking').setAttribute('aria-checked', String(state.autoStaking));
  $('staking-reserve-input').value = state.liquidReserve;
  const activeVsp = DEMO_VSPS.find((v) => v.host === state.activeVspHost) || DEMO_VSPS[0];
  const vspPill = $('staking-vsp-pill');
  clearEl(vspPill);
  vspPill.appendChild(el('span', 'k-dot size-6 tone-mint'));
  vspPill.appendChild(
    el('span', '', `${state.autoVsp ? 'Auto-VSP' : activeVsp.host} · ${activeVsp.fee} fee · ${activeVsp.uptime} uptime`),
  );

  // VSP directory rows
  const vspList = $('vsp-list');
  clearEl(vspList);
  for (const v of DEMO_VSPS) {
    const isAct = v.host === state.activeVspHost;
    const row = el('div', `vsp-item-row ${isAct ? 'active' : ''}`);
    row.addEventListener('click', () => {
      state.activeVspHost = v.host;
      state.autoVsp = false;
      $('btn-enable-auto-vsp').classList.remove('active');
      renderStakingView();
      toast(`Selected VSP ${v.host}`);
    });
    const left = el('div', 'hstack gap-10 stretch');
    left.appendChild(el('span', `k-dot size-8 ${isAct ? 'tone-gold' : 'tone-mint'}`));
    const meta = el('div', 'vstack');
    const titleRow = el('div', 'hstack gap-8');
    titleRow.appendChild(el('strong', 'text-primary', v.host));
    if (v.recommended) titleRow.appendChild(el('span', 'k-pill tone-mint', 'Recommended'));
    meta.append(titleRow, el('span', 'text-muted', v.stats));
    left.appendChild(meta);

    const right = el('div', 'hstack gap-16');
    const fCol = el('div', 'vstack');
    fCol.append(el('span', 'text-muted', 'Fee'), el('strong', 'text-primary', v.fee));
    const uCol = el('div', 'vstack');
    uCol.append(el('span', 'text-muted', 'Uptime'), el('strong', 'text-mint', v.uptime));
    right.append(fCol, uCol);
    if (isAct) {
      right.appendChild(el('span', 'k-pill tone-gold', state.autoVsp ? 'Active · Auto' : 'Active'));
    }
    row.append(left, right);
    vspList.appendChild(row);
  }

  // KPIs
  const tickets = getTicketsForDisplay();
  const liveCount = tickets.filter((t) => t.code === 0).length;
  const lockedAtoms = (state.snapshot && state.snapshot.balances && state.snapshot.balances.locked_tickets_atoms) || 0;
  $('kpi-live-tickets').textContent = state.hideBalances ? '••' : String(liveCount);
  $('kpi-staked-locked').textContent = state.hideBalances ? '•••• DCR locked' : `${formatDcr(lockedAtoms, 2)} locked`;
  $('kpi-total-rewards').textContent = state.hideBalances
    ? '+•••• DCR'
    : state.snapshot && state.snapshot.mode === 'demo'
      ? '+84.62 DCR'
      : '+0.00 DCR';
  $('kpi-vsp-fees').textContent = state.hideBalances ? '•• / •• Paid' : `${liveCount} / ${liveCount} Paid`;
  $('kpi-vsp-sub').textContent = liveCount > 0 ? 'All active tickets voting' : 'No live tickets';

  // Tickets table
  const rows = $('tickets-rows');
  clearEl(rows);
  if (state.hideBalances) {
    const empty = el('div', 'empty-box');
    empty.appendChild(el('span', 'text-muted', 'Ticket list hidden while balances are hidden.'));
    rows.appendChild(empty);
    return;
  }
  const filtered = tickets.filter((t) => state.ticketFilter === 0 || t.code === state.ticketFilter - 1);
  if (!filtered.length) {
    const empty = el('div', 'empty-box');
    empty.appendChild(el('strong', 'text-primary', 'No tickets in wallet yet'));
    empty.appendChild(el('span', 'text-muted', 'Tickets purchased via your wallet appear here with live VSP voting status.'));
    rows.appendChild(empty);
    return;
  }
  for (const t of filtered) {
    const row = el('div', 'k-table-row cols-ticket');
    const tone = t.code === 0 ? 'tone-gold' : t.code === 1 ? 'tone-cobalt' : t.code === 2 ? 'tone-mint' : 'tone-danger';
    const stCell = el('div');
    stCell.appendChild(el('span', `k-pill ${tone}`, t.status));
    row.append(
      stCell,
      el('span', 'mono text-primary elide', shortHex(t.hash, 8, 6)),
      el('span', 'text-primary tabular', t.price),
      el('span', 'text-secondary elide', t.vsp),
      el('strong', t.paid ? 'text-mint' : 'text-danger', t.paid ? 'Paid ✓' : 'Retry'),
      el('span', 'align-right text-muted', t.age),
    );
    rows.appendChild(row);
  }
}

/* ---- Route 4: Governance (40%/60% Master-Detail) ---- */
async function loadGovernanceData() {
  state.govLoaded = true;
  try {
    const data = await rpc('fetch_governance');
    if (data.strictPrivacy) {
      renderGovernanceView(true);
      return;
    }
    if (Array.isArray(data.proposals) && data.proposals.length) {
      state.proposals = data.proposals.map((p) => ({
        token: p.token,
        title: p.title || p.name || `Proposal ${shortHex(p.token, 10, 6)}`,
        author: p.author || 'Politeia',
        budget: p.budget || 'Unfunded',
        statusCode: typeof p.statusCode === 'number' ? p.statusCode : 0,
        statusLabel: p.statusLabel || p.status || 'Voting Active',
        timeLabel: p.timeLabel || 'Voting',
        summary: p.summary || 'Open proposal on Politeia for full markdown specification.',
        yesPct: typeof p.yesPct === 'number' ? p.yesPct : 0,
        yesLabel: p.yesLabel || '0.0% Yes',
        noLabel: p.noLabel || '0.0% No',
        quorumPct: typeof p.quorumPct === 'number' ? p.quorumPct : 0,
        quorumLabel: p.quorumLabel || '0.0% Quorum',
        eligibleTickets: 0,
        userVote: 0,
      }));
    } else if (!state.proposals.length) {
      state.proposals = DEMO_PROPOSALS.map((p) => ({ ...p }));
    }
    if (Array.isArray(data.agendas) && data.agendas.length) {
      state.agendas = data.agendas.map((a) => ({
        id: a.id || a.name || 'agenda',
        title: a.id || 'Consensus Agenda',
        status: a.status || 'Active',
        description: a.description || '',
        choice: 0,
      }));
    } else if (!state.agendas.length) {
      state.agendas = DEMO_AGENDAS.map((a) => ({ ...a }));
    }
    const liveTspends =
      data.treasury && Array.isArray(data.treasury.recent_events)
        ? data.treasury.recent_events
            .filter((ev) => ev.kind === 'TSpend')
            .slice(0, 8)
            .map((ev) => ({
              hash: shortHex(ev.txid || '', 10, 6),
              label: `Treasury Spend (Block #${Number(ev.height || 0).toLocaleString('en-US')})`,
              amountLabel: ev.amount_dcr ? `${ev.amount_dcr} DCR` : formatDcr(ev.amount_atoms || 0, 4),
              expiresIn: ev.height ? `Mined #${Number(ev.height).toLocaleString('en-US')}` : 'Active',
              choice: 0,
            }))
        : [];
    if (liveTspends.length) {
      state.tspends = liveTspends;
    } else if (!state.tspends.length) {
      state.tspends = DEMO_TSPENDS.map((t) => ({ ...t }));
    }
    renderHeaderAndRail();
    renderOverview();
    renderGovernanceView(false);
  } catch (err) {
    toast(`Governance sync error: ${err.message}`, 'err');
  }
}

function renderGovernanceView(strictPrivacy = Boolean(state.settings.strictPrivacy)) {
  for (let i = 0; i < 3; i += 1) {
    $(`gov-pane-${i}`).classList.toggle('hidden', i !== state.govTab);
  }

  // Tab 0: Master-Detail
  const master = $('gov-master-list');
  const detail = $('gov-detail-card');
  clearEl(master);
  clearEl(detail);

  if (strictPrivacy) {
    const msg = el('div', 'k-pad-24 text-secondary', 'Strict Privacy Mode is enabled. Disable it in Settings to sync Politeia proposals.');
    detail.appendChild(msg);
    return;
  }

  if (!state.proposals.length) {
    const empty = el('div', 'k-pad-24 vstack gap-8');
    empty.append(
      el('strong', 'text-primary', 'No Politeia proposals loaded yet'),
      el('span', 'text-secondary', 'Click Sync Politeia above to fetch active proposals.'),
    );
    detail.appendChild(empty);
    return;
  }

  state.selectedProposalIdx = Math.max(0, Math.min(state.selectedProposalIdx, state.proposals.length - 1));

  state.proposals.forEach((p, idx) => {
    const card = el('div', `k-card interactive ${idx === state.selectedProposalIdx ? 'selected' : ''}`);
    card.addEventListener('click', () => {
      state.selectedProposalIdx = idx;
      renderGovernanceView(false);
    });
    const inner = el('div', 'k-pad-16 vstack gap-10');
    const top = el('div', 'hstack between gap-12');
    const stLeft = el('div', 'hstack gap-6');
    if (p.statusCode === 0 && p.userVote === 0) {
      stLeft.appendChild(el('span', 'k-dot tone-amber'));
      stLeft.appendChild(el('strong', 'text-gold', 'Action Needed'));
    } else if (p.userVote > 0) {
      stLeft.appendChild(svgUse('ico-check', 'ico ico-12 text-mint'));
      stLeft.appendChild(el('strong', 'text-mint', p.userVote === 1 ? 'Voted Yes' : 'Voted No'));
    } else {
      stLeft.appendChild(el('span', 'text-muted', p.statusLabel));
    }
    top.append(stLeft, el('span', `k-pill ${p.statusCode === 0 ? 'tone-gold' : 'tone-mint'}`, p.timeLabel));
    inner.appendChild(top);
    inner.appendChild(el('strong', 'text-primary', p.title));

    const progRow = el('div', 'hstack gap-10');
    const bar = el('div', 'k-progress h6 split-vote stretch');
    const fill = el('div', 'k-progress-fill mint');
    fill.style.width = `${Math.round(p.yesPct * 100)}%`;
    bar.appendChild(fill);
    progRow.append(bar, el('strong', 'text-secondary tabular', p.yesLabel));
    inner.appendChild(progRow);

    card.appendChild(inner);
    master.appendChild(card);
  });

  // Detail Reader
  const p = state.proposals[state.selectedProposalIdx];
  const dInner = el('div', 'k-pad-24 vstack gap-18');
  const pills = el('div', 'hstack wrap gap-8');
  pills.append(
    el('span', `k-pill ${p.statusCode === 0 ? 'tone-mint' : ''}`, p.timeLabel),
    el('span', 'k-pill', `Budget: ${p.budget}`),
    el('span', 'k-pill mono', `Token: ${shortHex(p.token, 8, 4)}`),
  );
  dInner.appendChild(pills);

  const titleEl = el('h2', 'open-header-title', p.title);
  dInner.appendChild(titleEl);
  dInner.appendChild(el('span', 'text-muted', `Submitted by ${p.author}`));
  dInner.appendChild(el('p', 'text-secondary', p.summary));

  // Telemetry box
  const tele = el('div', 'sub-box vstack gap-14');
  const appBlock = el('div', 'vstack gap-6');
  const appHead = el('div', 'hstack between');
  appHead.append(el('strong', 'text-primary', 'Approval Threshold'), el('span', 'text-secondary tabular', `${p.yesLabel} · ${p.noLabel}`));
  const appBar = el('div', 'k-progress h9 split-vote');
  const appFill = el('div', 'k-progress-fill mint');
  appFill.style.width = `${Math.round(p.yesPct * 100)}%`;
  appBar.appendChild(appFill);
  appBlock.append(appHead, appBar);

  const qBlock = el('div', 'vstack gap-6');
  const qHead = el('div', 'hstack between');
  qHead.append(el('strong', 'text-primary', 'Voter Participation'), el('span', 'text-secondary tabular', p.quorumLabel));
  const qBar = el('div', 'k-progress h9');
  const qFill = el('div', 'k-progress-fill cobalt');
  qFill.style.width = `${Math.round(p.quorumPct * 100)}%`;
  qBar.appendChild(qFill);
  qBlock.append(qHead, qBar);

  tele.append(appBlock, qBlock);
  dInner.append(tele, el('div', 'divider-h'));

  // Sticky Cast Vote Footer
  const footer = el('div', 'hstack between wrap gap-12');
  const ticketLbl = state.hideBalances ? '••' : String(p.eligibleTickets);
  const footMsg =
    p.userVote === 1
      ? `✓ Voted Yes with ${ticketLbl} tickets`
      : p.userVote === 2
        ? `✓ Voted No with ${ticketLbl} tickets`
        : `${ticketLbl} eligible tickets ready to vote (0 voted)`;
  footer.appendChild(el('span', p.userVote > 0 ? 'text-mint' : 'text-secondary', footMsg));

  const btnGroup = el('div', 'hstack gap-10');
  const noBtn = el('button', 'k-btn k-btn-danger', 'Vote No');
  noBtn.type = 'button';
  noBtn.addEventListener('click', () => castProposalVote(state.selectedProposalIdx, 2));
  const yesBtn = el('button', 'k-btn k-btn-primary', `Vote Yes (${ticketLbl} Tickets)`);
  yesBtn.type = 'button';
  yesBtn.addEventListener('click', () => castProposalVote(state.selectedProposalIdx, 1));
  btnGroup.append(noBtn, yesBtn);
  footer.appendChild(btnGroup);
  dInner.appendChild(footer);
  detail.appendChild(dInner);

  // Tab 1: Consensus Agendas
  const p1 = $('gov-pane-1');
  clearEl(p1);
  state.agendas.forEach((a, idx) => {
    const card = el('div', 'k-card');
    const row = el('div', 'k-pad-20 hstack between wrap gap-16');
    const left = el('div', 'vstack gap-6 stretch');
    const tags = el('div', 'hstack gap-8');
    tags.append(el('span', 'k-pill tone-gold', a.id), el('span', 'k-pill tone-mint', a.status));
    left.append(tags, el('strong', 'text-primary', a.title), el('span', 'text-secondary', a.description));

    const seg = createInlineSegmented(['Abstain', 'Yes', 'No'], a.choice, (c) => {
      state.agendas[idx].choice = c;
      toast(`Set consensus vote for ${a.id}: ${['Abstain', 'Yes', 'No'][c]}`);
    });
    row.append(left, seg);
    card.appendChild(row);
    p1.appendChild(card);
  });

  // Tab 2: Treasury Spends
  const p2 = $('gov-pane-2');
  clearEl(p2);
  state.tspends.forEach((ts, idx) => {
    const card = el('div', 'k-card');
    const row = el('div', 'k-pad-20 hstack between wrap gap-16');
    const left = el('div', 'vstack gap-6 stretch');
    const tags = el('div', 'hstack gap-8');
    tags.append(el('span', 'k-pill mono', ts.hash), el('span', 'k-pill tone-gold', ts.expiresIn));
    left.append(tags, el('strong', 'text-primary', ts.label), el('span', 'text-secondary', `Requested spend: ${ts.amountLabel}`));
    const seg = createInlineSegmented(['Abstain', 'Approve', 'Reject'], ts.choice, (c) => {
      state.tspends[idx].choice = c;
      toast(`Set TSpend vote (${ts.hash}): ${['Abstain', 'Approve', 'Reject'][c]}`);
    });
    row.append(left, seg);
    card.appendChild(row);
    p2.appendChild(card);
  });
}

function createInlineSegmented(options, activeIdx, onPick) {
  const seg = el('div', 'k-seg compact');
  const thumb = el('div', 'k-seg-thumb');
  seg.appendChild(thumb);
  options.forEach((opt, i) => {
    const btn = el('button', `k-seg-btn ${i === activeIdx ? 'active' : ''}`, opt);
    btn.type = 'button';
    btn.addEventListener('click', () => {
      setSegmentedIndex(seg, i);
      onPick(i);
    });
    seg.appendChild(btn);
  });
  setSegmentedIndex(seg, activeIdx);
  return seg;
}

function castProposalVote(idx, choice) {
  const p = state.proposals[idx];
  if (!p) return;
  withUnlockedWallet(async () => {
    try {
      const res = await rpc('politeia_cast_vote', {
        token: p.token,
        choice,
      });
      p.userVote = choice;
      renderHeaderAndRail();
      renderOverview();
      renderGovernanceView(false);
      if (res.demo) {
        toast(`Signed ${res.signed_count || 0} demo ticket ballot(s) locally in WASM`);
      } else {
        const extra = res.already_voted ? ` (${res.already_voted} already voted)` : '';
        toast(`Submitted ${res.accepted || 0}/${res.signed_count || 0} Politeia ticket vote(s)${extra}`);
      }
    } catch (err) {
      toast(`Ballot voting failed: ${err.message}`, 'err');
    }
  });
}

/* ---- Route 5: Accounts ---- */
function renderAccountsView() {
  const list = $('accounts-list');
  clearEl(list);
  const accounts = (state.snapshot && state.snapshot.accounts) || [];
  for (const acct of accounts) {
    const card = el('div', 'k-card');
    const inner = el('div', 'k-pad-20 vstack gap-12');
    const row = el('div', 'hstack between wrap gap-16');

    const left = el('div', 'vstack gap-6 stretch');
    const titleRow = el('div', 'hstack wrap gap-10');
    titleRow.appendChild(el('strong', 'text-primary', acct.name));
    const roleTone = acct.role === 'mixed' ? 'tone-mint' : acct.role === 'unmixed' ? 'tone-gold' : '';
    titleRow.appendChild(el('span', `k-pill ${roleTone}`, acct.role || 'account'));
    titleRow.appendChild(el('span', 'k-pill', `#${acct.number}`));
    left.appendChild(titleRow);
    const xpubPrev = state.hideBalances ? '••••••••••••••••••••••••' : shortHex(acct.xpub || '', 18, 12);
    left.appendChild(el('span', 'mono text-muted elide', `Extended Public Key: ${xpubPrev}`));

    const right = el('div', 'hstack gap-12');
    const balCol = el('div', 'vstack');
    balCol.appendChild(el('strong', 'text-primary align-right tabular', state.hideBalances ? '•••• DCR' : formatDcr(acct.total_atoms, 4)));
    balCol.appendChild(el('span', 'text-secondary align-right tabular', state.hideBalances ? 'Spendable: ••••' : `Spendable: ${formatDcr(acct.spendable_atoms, 4)}`));
    right.appendChild(balCol);

    if (acct.number > 0) {
      const renBtn = el('button', 'k-btn k-btn-ghost compact', 'Rename');
      renBtn.type = 'button';
      renBtn.addEventListener('click', () => {
        state.renamingAccountNum = state.renamingAccountNum === acct.number ? -1 : acct.number;
        renderAccountsView();
      });
      right.appendChild(renBtn);
    }

    const copyBtn = el('button', 'k-btn k-btn-secondary compact', 'Copy xpub');
    copyBtn.type = 'button';
    copyBtn.addEventListener('click', () => copyText(acct.xpub, `Copied ${acct.name} xpub`));
    right.appendChild(copyBtn);

    row.append(left, right);
    inner.appendChild(row);

    // Inline Rename Row (accounts.slint:151-178)
    if (state.renamingAccountNum === acct.number) {
      const renForm = el('form', 'hstack gap-8');
      const input = el('input', 'k-input compact stretch');
      input.type = 'text';
      input.value = acct.name;
      input.placeholder = 'New account name';
      const saveBtn = el('button', 'k-btn k-btn-primary compact', 'Save');
      saveBtn.type = 'submit';
      const cancelBtn = el('button', 'k-btn k-btn-secondary compact', 'Cancel');
      cancelBtn.type = 'button';
      cancelBtn.addEventListener('click', () => {
        state.renamingAccountNum = -1;
        renderAccountsView();
      });
      renForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const nextName = input.value.trim();
        if (!nextName) return;
        try {
          state.snapshot = await rpc('rename_account', { account: acct.number, name: nextName });
          state.renamingAccountNum = -1;
          renderAll();
          toast(`Renamed account to "${nextName}"`);
        } catch (err) {
          toast(err.message, 'err');
        }
      });
      renForm.append(input, saveBtn, cancelBtn);
      inner.appendChild(renForm);
    }

    card.appendChild(inner);
    list.appendChild(card);
  }
}

/* ---- Route 6: Timestamps · dcrtime ---- */
async function handleDcrtimeFile(file, target = 'timestamp') {
  if (!file) return;
  if (target === 'verify' && file.name.toLowerCase().endsWith('.json')) {
    const txt = await file.text();
    $('dcrtime-verify-input').value = txt;
    verifyDcrtimeInput();
    return;
  }
  try {
    const res = await rpc('hash_file', { file });
    state.lastHashedLabel = res.filename;
    if (target === 'timestamp') {
      $('dcrtime-digest-input').value = res.digest;
      $('dcrtime-preview-box').classList.remove('hidden');
      $('dcrtime-prev-label').textContent = res.filename;
      $('dcrtime-prev-size').textContent = `${Number(res.size_bytes).toLocaleString('en-US')} bytes`;
      $('dcrtime-prev-digest').textContent = res.digest;
      toast('Computed SHA-256 locally in WASM — file never left your browser');
    } else {
      $('dcrtime-verify-input').value = res.digest;
      verifyDcrtimeInput();
    }
  } catch (err) {
    toast(`Hashing failed: ${err.message}`, 'err');
  }
}

function showDcrtimeVerdict(kind, title, detail, hash, timeText, proofJson = '') {
  const box = $('dcrtime-verdict');
  box.className = `verdict-box ${kind}`;
  const circle = $('dcrtime-verdict-circle');
  clearEl(circle);
  circle.appendChild(svgUse(kind === 'err' ? 'ico-close' : 'ico-check', 'ico ico-12'));
  $('dcrtime-verdict-title').textContent = title;
  $('dcrtime-verdict-detail').textContent = detail;
  $('dcrtime-verdict-hash').textContent = hash ? `SHA-256: ${shortHex(hash, 10, 8)}` : '';
  $('dcrtime-verdict-time').textContent = timeText || '';
  state.lastVerdictProofJson = proofJson;
  state.lastVerdictDigest = hash;
  $('btn-verdict-export').classList.toggle('hidden', !proofJson);
}

async function verifyDcrtimeInput() {
  const raw = ($('dcrtime-verify-input').value || '').trim();
  if (!raw) return toast('Enter a SHA-256 digest, pick a file, or paste .dcrtime.json proof', 'err');

  // Offline JSON proof verification
  if (raw.startsWith('{')) {
    try {
      const report = await rpc('dcrtime_verify_proof_json', { json: raw });
      const first = report && (Array.isArray(report.results) ? report.results[0] : report);
      if (!first || !first.digest) {
        showDcrtimeVerdict('err', 'Invalid Proof Bundle', 'No digest entries found in proof JSON.', '', '');
        return;
      }
      const st = first.state || {};
      const ok = Boolean(first.merkle_verified);
      const kind = ok ? 'ok' : st.kind === 'pending_server_flush' || st.kind === 'confirming' ? 'warn' : 'err';
      const title = ok ? 'Merkle Proof Verified' : `${st.kind || 'Unverified'} · Offline Check`;
      const detail =
        st.reason ||
        (ok
          ? `Cryptographic SHA-256 Merkle proof verified (${first.num_leaves || 1} leaf batch, tx ${shortHex(first.transaction || '', 10, 6)}).`
          : JSON.stringify(st));
      showDcrtimeVerdict(kind, title, detail, first.digest, first.chain_timestamp ? formatTimestamp(first.chain_timestamp) : 'Offline', first.proof_json || raw);
      const saved = await rpc('save_dcrtime_proof', {
        entry: {
          digest: first.digest,
          label: 'Offline .dcrtime.json',
          createdAt: Date.now(),
          status: ok ? 'anchored' : st.kind || 'checked',
          verified: ok,
          proofJson: raw,
        },
      });
      state.proofs = saved.proofs || state.proofs;
      renderDcrtimeLedger();
      toast('Offline Merkle proof verification finished');
    } catch (err) {
      showDcrtimeVerdict('err', 'Proof Parse Error', err.message, '', '');
      toast(err.message, 'err');
    }
    return;
  }

  // Online dcrtime verify
  try {
    const res = await rpc('dcrtime_verify', { digest: raw, label: state.lastHashedLabel || 'Verified digest' });
    state.proofs = res.proofs || state.proofs;
    renderDcrtimeLedger();
    const first = res.report && (Array.isArray(res.report.results) ? res.report.results[0] : res.report);
    const st = (first && first.state) || {};
    const ok = Boolean(first && first.merkle_verified);
    const kind = ok ? 'ok' : st.kind === 'not_found' || st.kind === 'invalid_proof' ? 'err' : 'warn';
    const title =
      ok && st.kind === 'anchored'
        ? 'Anchored & Merkle Verified'
        : ok && st.kind === 'confirming'
          ? `Confirming (${st.confirmations || 0}/${st.min_confirmations || 6})`
          : st.kind === 'pending_server_flush'
            ? 'Queued for Hourly Anchor'
            : st.kind === 'not_found'
              ? 'Digest Not Found on dcrtime'
              : 'Checked with dcrtime';
    const detail = ok
      ? `SHA-256 Merkle inclusion branch verified locally in WASM (${first.num_leaves || 1} leaf batch · tx ${shortHex(first.transaction || '', 10, 6)}).`
      : st.reason || 'Verification response received from dcrtime.';
    const tsLabel = first && first.chain_timestamp ? formatTimestamp(first.chain_timestamp) : formatTimestamp(Math.floor(Date.now() / 1000));
    showDcrtimeVerdict(
      kind,
      title,
      detail,
      (first && first.digest) || raw,
      tsLabel,
      res.entry && res.entry.proofJson ? res.entry.proofJson : '',
    );
    toast('dcrtime verification completed');
  } catch (err) {
    showDcrtimeVerdict('err', 'Verification Error', err.message, raw, '');
    toast(err.message, 'err');
  }
}

function renderDcrtimeLedger() {
  $('dcrtime-strict-pill').classList.toggle('hidden', !state.settings.strictPrivacy);
  const rows = $('dcrtime-ledger-rows');
  clearEl(rows);
  const list = state.proofs || [];
  $('dcrtime-count-label').textContent = `${list.length} ${list.length === 1 ? 'tracked item' : 'tracked items'}`;

  const filtered = list
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => {
      if (state.dcrtimeFilter === 1) return Boolean(item.verified);
      if (state.dcrtimeFilter === 2) return !item.verified;
      return true;
    });

  if (!filtered.length) {
    const empty = el('div', 'empty-box');
    empty.appendChild(el('strong', 'text-primary', 'No files timestamped in this wallet yet'));
    empty.appendChild(el('span', 'text-muted', 'Choose a file or paste a SHA-256 digest above to anchor it into Decred via dcrtime.'));
    rows.appendChild(empty);
  } else {
    for (const { item, idx } of filtered) {
      const row = el('div', `k-table-row cols-dcrtime ${idx === state.selectedProofIdx ? 'selected' : ''}`);
      row.addEventListener('click', () => {
        state.selectedProofIdx = state.selectedProofIdx === idx ? -1 : idx;
        renderDcrtimeLedger();
      });

      const colFile = el('div', 'vstack');
      colFile.appendChild(el('strong', 'text-primary elide', item.label || 'File'));
      colFile.appendChild(el('span', 'mono text-muted elide', shortHex(item.digest, 10, 8)));

      const colSrv = el('span', 'text-secondary', formatTimestamp(Math.floor((item.createdAt || 0) / 1000)));
      const colAnchor = el('span', item.verified ? 'text-primary' : 'text-gold', item.verified ? 'Anchored' : 'Pending batch');
      const colMerkle = el('span', item.verified ? 'text-mint' : 'text-muted', item.verified ? 'Verified' : 'Awaiting branch');
      const colSt = el('div', 'align-right');
      colSt.appendChild(el('span', `k-pill ${item.verified ? 'tone-mint' : 'tone-gold'}`, item.verified ? 'Anchored' : String(item.status || 'Saved')));

      row.append(colFile, colSrv, colAnchor, colMerkle, colSt);
      rows.appendChild(row);
    }
  }

  // Detail Drawer
  const drawer = $('dcrtime-detail-drawer');
  if (state.selectedProofIdx >= 0 && state.selectedProofIdx < list.length) {
    const rec = list[state.selectedProofIdx];
    drawer.classList.remove('hidden');
    $('dtd-label').textContent = rec.label || 'Timestamp Proof';
    $('dtd-status-pill').textContent = rec.verified ? 'Anchored' : String(rec.status || 'Saved');
    $('dtd-status-pill').className = `k-pill ${rec.verified ? 'tone-mint' : 'tone-gold'}`;
    $('dtd-merkle-pill').classList.toggle('hidden', !rec.verified);
    $('dtd-digest').textContent = rec.digest;
    $('dtd-anchor').textContent = rec.verified ? 'Merkle proof verified locally' : 'Awaiting hourly Decred chain anchor';
    $('btn-dtd-copy-hash').onclick = () => copyText(rec.digest, 'SHA-256 digest copied to clipboard');
    $('btn-dtd-copy-json').onclick = () => copyText(rec.proofJson || JSON.stringify(rec, null, 2), 'Proof JSON copied to clipboard');
    $('btn-dtd-export').onclick = () =>
      downloadBlob(rec.proofJson || JSON.stringify(rec, null, 2), `${rec.digest.slice(0, 12)}.dcrtime.json`, 'application/json');
  } else {
    drawer.classList.add('hidden');
  }
}

/* ---- Route 7: Tools & Diagnostics ---- */
function updateUtxoModeUi() {
  const descs = [
    'Merges only confirmed UTXOs sharing the exact same receive address in non-mixed accounts — zero new on-chain address linkage. Mixed StakeShuffle denominations are never touched.',
    'Sweeps only sub-denomination dust (< 0.00265 DCR) in unmixed/default accounts so stranded dust can enter StakeShuffle CoinJoin. Mixed outputs are never touched.',
    'Warning: Sweeps up to 50 UTXOs across distinct addresses in an unmixed/default account, publicly linking those deposit addresses via Common-Input-Ownership. Mixed coins remain excluded.',
  ];
  const labels = ['Consolidate Same-Address UTXOs', 'Sweep Unmixable Dust', 'Consolidate All Non-Mixed'];
  const descEl = $('utxo-mode-desc');
  descEl.textContent = descs[state.utxoMode];
  descEl.className = state.utxoMode === 2 ? 'text-gold' : 'text-secondary';
  $('utxo-link-confirm-row').classList.toggle('hidden', state.utxoMode !== 2);
  $('toggle-utxo-link').setAttribute('aria-checked', String(state.utxoConfirmLink));

  const btn = $('btn-optimize-utxos');
  btn.textContent = labels[state.utxoMode];
  btn.className = `k-btn k-btn-full ${state.utxoMode === 2 && state.utxoConfirmLink ? 'k-btn-danger' : 'k-btn-secondary'}`;
}

function refreshDiagnosticsView() {
  const s = state.snapshot || {};
  const lines = [
    `Wallet: ${(state.activeWalletMeta && state.activeWalletMeta.name) || 'None'} (${s.network || 'mainnet'}, mode=${s.mode || 'none'})`,
    `Storage Engine: ${state.storageEngine} (Persistence: ${state.persistedStorage})`,
    `Web-SPV Endpoint: ${state.settings.apiBase}`,
    `SPV State: ${state.spv.status} · Verified Tip #${state.spv.tipHeight} · Network Tip #${state.spv.networkHeight} · Pending CFilters: ${state.spv.pendingCfilters}`,
    `SPV Detail: ${state.spv.detail}`,
    `StakeShuffle: ${(s.mix && s.mix.enabled) ? `Active (${s.mix.stage}, ${s.mix.peer_count} peers)` : 'Idle'}`,
    `Strict Privacy Mode: ${state.settings.strictPrivacy ? 'Enabled' : 'Disabled'}`,
    '--- Recent Events ---',
    ...state.diagLogLines.slice(-25),
  ];
  $('diag-logs-box').textContent = lines.join('\n');
}

/* ---- Route 8: Settings ---- */
function renderSettingsView() {
  setSegmentedIndex($('seg-theme-mode'), state.themeIdx);
  setSegmentedIndex($('seg-explorer'), state.explorerIdx);
  $('settings-api-base').value = state.settings.apiBase || 'https://data.dcr.pw';
  $('toggle-strict-privacy').setAttribute('aria-checked', String(Boolean(state.settings.strictPrivacy)));
  $('settings-storage-summary').textContent = `${state.storageEngine} · Browser persistence: ${state.persistedStorage}`;
}

async function refreshStoragePersistenceStatus() {
  try {
    if (navigator.storage && typeof navigator.storage.persisted === 'function') {
      const p = await navigator.storage.persisted();
      state.persistedStorage = p ? 'Persisted' : 'Best-Effort';
    } else {
      state.persistedStorage = 'Unsupported';
    }
  } catch {
    state.persistedStorage = 'Unknown';
  }
  renderSettingsView();
}

/* ============================================================
   Receive, Send Confirm Modal & Unlock Modal
   ============================================================ */
async function refreshReceiveView(advance = false) {
  if (!state.snapshot) return;
  try {
    const amount = ($('receive-amount').value || '').trim();
    $('btn-clear-recv-amt').classList.toggle('hidden', !amount);
    $('receive-qr-caption').textContent = amount ? 'Payment URI QR (Amount Embedded)' : 'Standard Decred Address QR';
    const res = await rpc('receive_address', {
      account: state.receiveAccountNum,
      advance,
      amount,
      op_return: '',
    });
    state.lastReceiveAddress = res.address;
    state.lastReceiveUri = res.uri;
    state.lastReceiveQrSvg = res.qr_svg;
    $('receive-address-text').textContent = res.address;
    $('receive-uri-text').textContent = res.uri;
    $('receive-qr-img').src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(res.qr_svg)}`;
  } catch (err) {
    toast(`Address derivation failed: ${err.message}`, 'err');
  }
}

async function applyIncomingDecredUri(uriText) {
  try {
    const parsed = await rpc('parse_uri', { uri: uriText });
    if (parsed && parsed.address) {
      $('send-recipient').value = parsed.address;
      if (parsed.amount_dcr) $('send-amount').value = parsed.amount_dcr;
      if (parsed.op_return) {
        $('send-op-return').value = parsed.op_return;
        $('send-adv-fields').classList.remove('hidden');
        updateOpReturnCounter();
      }
      toast('Parsed decred: payment URI');
    }
  } catch {
    // Plain address
  }
}

function updateOpReturnCounter() {
  const bytes = new TextEncoder().encode($('send-op-return').value || '').length;
  $('send-op-bytes').textContent = `${bytes}/80 B`;
}

function openSendConfirmModal(preview, acctName, opReturn) {
  state.pendingSendPreview = preview;
  $('cs-recipient').textContent = preview.recipient;
  $('cs-amount').textContent = formatDcr(preview.amount_atoms, 8);
  $('cs-fee').textContent = formatDcr(preview.fee_atoms, 8);
  $('cs-account').textContent = acctName;
  $('cs-op-wrap').classList.toggle('hidden', !opReturn);
  $('cs-op-return').textContent = opReturn || '';
  $('modal-send-confirm').classList.remove('hidden');
}

function closeSendConfirmModal() {
  $('modal-send-confirm').classList.add('hidden');
}

function openUnlockModal(continuation = null) {
  state.unlockContinuation = continuation;
  $('unlock-error').classList.add('hidden');
  $('unlock-error').textContent = '';
  $('unlock-passphrase').value = '';
  $('modal-unlock').classList.remove('hidden');
  $('unlock-passphrase').focus();
}

function closeUnlockModal() {
  $('modal-unlock').classList.add('hidden');
  state.unlockContinuation = null;
}

function withUnlockedWallet(action) {
  if (!state.snapshot) return;
  if (!state.snapshot.locked) {
    action();
    return;
  }
  openUnlockModal(action);
}

/* ============================================================
   Command Palette Spotlight (Ctrl+K)
   ============================================================ */
function buildPaletteItems(query) {
  const q = query.trim();
  const items = [];

  // Direct decred: URI or Decred address paste jump (just like desktop)
  if (/^(decred:|Ds|Ts|Ss|Dk|Tk|Sk)/i.test(q) && q.length >= 20) {
    items.push({
      title: `Send to ${shortHex(q, 18, 8)}`,
      subtitle: 'Open Send DCR composer with this destination pre-filled',
      shortcut: '↵',
      tone: 'tone-gold',
      run: () => {
        navigateTo(1, 1);
        if (q.toLowerCase().startsWith('decred:')) applyIncomingDecredUri(q);
        else $('send-recipient').value = q;
      },
    });
  }

  ROUTE_META.forEach((r) => {
    items.push({
      title: r.title,
      subtitle: `Navigate to ${r.title}`,
      shortcut: `^${r.id + 1}`,
      tone: r.id === 2 ? 'tone-mint' : r.aura === 'cobalt' ? 'tone-cobalt' : 'tone-gold',
      run: () => navigateTo(r.id),
    });
  });

  items.push(
    { title: 'Send DCR', subtitle: 'Open focused Send DCR composer', shortcut: 'Send', tone: 'tone-gold', run: () => navigateTo(1, 1) },
    { title: 'Receive DCR & Medallion QR', subtitle: 'Display address & decred: payment URI', shortcut: 'Recv', tone: 'tone-mint', run: () => navigateTo(1, 2) },
    { title: 'Backup & Verify Wallet (.redb)', subtitle: 'Export desktop-compatible verified live backup', shortcut: 'Backup', tone: 'tone-mint', run: triggerRedbBackupDownload },
    { title: 'Hide / Show Balances', subtitle: 'Mask all DCR amounts & xpubs', shortcut: '^H', tone: 'tone-gold', run: toggleHideBalances },
    { title: 'Lock / Unlock Wallet', subtitle: 'Protect or unlock spending keys in memory', shortcut: '^L', tone: 'tone-cobalt', run: toggleLockAction },
    { title: 'Collapse / Expand Sidebar', subtitle: 'Toggle floating navigation rail', shortcut: '^B', tone: '', run: toggleRailCollapse },
    { title: 'Sync Compact-Filter SPV Now', subtitle: 'Poll headers and verify GCS v2 filters', shortcut: 'SPV', tone: 'tone-mint', run: () => rpc('sync_now').then(() => toast('SPV sync check completed')) },
    { title: 'Switch Wallet / Launcher', subtitle: 'Open Multi-Wallet Launcher', shortcut: 'Wallets', tone: '', run: openLauncherOverlay },
  );

  THEMES.forEach((t, idx) => {
    items.push({
      title: `Theme: ${t.label}`,
      subtitle: 'Switch Liquid Glass palette immediately',
      shortcut: 'Theme',
      tone: 'tone-gold',
      run: () => applyThemeIndex(idx),
    });
  });

  const ql = q.toLowerCase();
  if (!ql) return items;
  return items.filter(
    (it) =>
      it.title.toLowerCase().includes(ql) ||
      it.subtitle.toLowerCase().includes(ql) ||
      it.shortcut.toLowerCase().includes(ql),
  );
}

function openPalette() {
  if (!state.snapshot) return;
  $('modal-palette').classList.remove('hidden');
  $('palette-input').value = '';
  state.paletteSelectedIdx = 0;
  renderPaletteList('');
  $('palette-input').focus();
}

function closePalette() {
  $('modal-palette').classList.add('hidden');
}

function renderPaletteList(query) {
  const filtered = buildPaletteItems(query);
  state.paletteItems = filtered;
  state.paletteSelectedIdx = Math.max(0, Math.min(state.paletteSelectedIdx, Math.max(0, filtered.length - 1)));

  const list = $('palette-list');
  clearEl(list);
  if (!filtered.length) {
    list.appendChild(el('div', 'k-pad-16 text-muted', 'No matching actions — try pasting a decred: URI, address, or route name.'));
    return;
  }

  filtered.forEach((item, idx) => {
    const row = el('button', `cmd-row ${idx === state.paletteSelectedIdx ? 'selected' : ''}`);
    row.type = 'button';
    const left = el('div', 'hstack gap-10 stretch');
    left.appendChild(el('span', `k-dot ${item.tone || ''}`));
    const txt = el('div', 'vstack stretch');
    txt.appendChild(el('span', 'text-primary elide', item.title));
    if (item.subtitle) txt.appendChild(el('span', 'cmd-row-sub text-muted elide', item.subtitle));
    left.appendChild(txt);
    row.appendChild(left);
    if (item.shortcut) row.appendChild(el('span', 'kbd-chip', item.shortcut));
    row.addEventListener('mouseenter', () => {
      state.paletteSelectedIdx = idx;
      list.querySelectorAll('.cmd-row').forEach((n, i) => n.classList.toggle('selected', i === idx));
    });
    row.addEventListener('click', () => {
      closePalette();
      item.run();
    });
    list.appendChild(row);
  });
}

/* ============================================================
   Shared Actions
   ============================================================ */
function toggleRailCollapse() {
  $('app-root').classList.toggle('rail-collapsed');
}

function toggleHideBalances() {
  state.hideBalances = !state.hideBalances;
  renderAll();
}

async function toggleLockAction() {
  if (!state.snapshot) return;
  if (state.snapshot.locked) {
    openUnlockModal();
  } else {
    state.snapshot = await rpc('lock');
    renderHeaderAndRail();
    toast('Wallet locked');
  }
}

async function triggerRedbBackupDownload() {
  if (!state.snapshot || state.snapshot.mode !== 'live') {
    return toast('Verified .redb backups are available for live wallets (not Demo Mode)', 'err');
  }
  try {
    const res = await rpc('export_backup');
    const date = new Date().toISOString().slice(0, 10);
    const net = state.snapshot.network || 'mainnet';
    downloadBlob(res.bytes, `koban-backup-${net}-${date}.redb`, 'application/octet-stream');
    const pill = $('tools-backup-pill');
    clearEl(pill);
    pill.appendChild(el('span', 'k-dot size-6 tone-mint'));
    pill.appendChild(el('span', '', `Verified today · ${Number(res.bytes.byteLength).toLocaleString('en-US')} B OK`));
    logDiag(`Exported verified live .redb backup (${res.bytes.byteLength} bytes)`);
    toast('Verified live .redb backup downloaded');
  } catch (err) {
    toast(`Backup export failed: ${err.message}`, 'err');
  }
}

/* ============================================================
   Worker Event Listener & UI Bindings
   ============================================================ */
worker.onmessage = (ev) => {
  const msg = ev.data || {};
  if (msg.event) {
    if (msg.event === 'snapshot') {
      state.snapshot = msg.payload;
      renderAll();
    } else if (msg.event === 'spv') {
      state.spv = msg.payload;
      logDiag(`SPV [${msg.payload.status}] #${msg.payload.tipHeight}: ${msg.payload.detail}`);
      renderSyncRailPill();
      if (state.activeRoute === 7 && state.toolsTab === 2) refreshDiagnosticsView();
    } else if (msg.event === 'mix') {
      if (state.snapshot) state.snapshot.mix = msg.payload;
      renderHeaderAndRail();
      renderPrivacyView(msg.payload);
    }
    return;
  }
  const waiter = pendingRpc.get(msg.id);
  if (!waiter) return;
  pendingRpc.delete(msg.id);
  if (msg.ok) waiter.resolve(msg.result);
  else waiter.reject(new Error(msg.error || 'Worker RPC failed'));
};

function bindEvents() {
  // Toast hover-pause & close
  $('koban-toast').addEventListener('mouseenter', () => { toastHovered = true; });
  $('koban-toast').addEventListener('mouseleave', () => { toastHovered = false; });
  $('koban-toast-close').addEventListener('click', dismissToast);

  // Launcher mode chips & actions
  document.querySelectorAll('[data-launcher-mode]').forEach((btn) => {
    btn.addEventListener('click', () => setLauncherMode(Number(btn.dataset.launcherMode)));
  });
  $('btn-launch-demo').addEventListener('click', openDemoWallet);
  $('btn-back-to-wallet').addEventListener('click', returnToActiveWallet);

  // Network chips in Launcher
  const bindNetChips = (attr, setter) => {
    document.querySelectorAll(`[${attr}]`).forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute(attr);
        setter(val);
        document.querySelectorAll(`[${attr}]`).forEach((b) => b.classList.toggle('active', b === btn));
      });
    });
  };
  bindNetChips('data-create-net', (v) => { state.createNet = v; });
  bindNetChips('data-restore-net', (v) => { state.restoreNet = v; });
  bindNetChips('data-import-net', (v) => { state.importNet = v; });

  // Create Wallet Wizard
  $('btn-toggle-create-adv').addEventListener('click', () => {
    const box = $('create-advanced-box');
    const hidden = box.classList.toggle('hidden');
    $('btn-toggle-create-adv').textContent = hidden ? 'Advanced ▾' : 'Advanced ▴';
  });
  $('create-fmt-bip39').addEventListener('click', () => generateSeedInLauncher('bip39'));
  $('create-fmt-pgp33').addEventListener('click', () => generateSeedInLauncher('pgp33'));
  $('btn-regen-seed').addEventListener('click', () => generateSeedInLauncher(state.createSeedFmt));
  $('btn-copy-seed').addEventListener('click', () => {
    if (state.createSeedData) copyText(state.createSeedData.phrase, 'Recovery seed copied to clipboard');
  });

  $('launcher-pane-1').addEventListener('submit', async (e) => {
    e.preventDefault();
    setLauncherError('');
    if (!state.createSeedData) return;

    for (let i = 0; i < state.confirmIndices.length; i += 1) {
      const oneBased = state.confirmIndices[i];
      const expected = state.createSeedData.words[oneBased - 1].toLowerCase();
      const got = ($(`confirm-word-${i + 1}`).value || '').trim().toLowerCase();
      if (got !== expected) {
        setLauncherError(`Confirmation Word #${oneBased} does not match your generated seed.`);
        return;
      }
    }

    if (state.createSeedFmt === 'bip39') {
      const bp1 = $('create-bip39-pass').value;
      const bp2 = $('create-bip39-pass-confirm').value;
      if (bp1 !== bp2) {
        setLauncherError('BIP-39 passphrases do not match.');
        return;
      }
    }

    const pass = $('create-pass').value;
    if (pass !== $('create-pass-confirm').value) {
      setLauncherError('Private passphrases do not match.');
      return;
    }

    $('btn-create-submit').disabled = true;
    try {
      const res = await rpc('create_wallet', {
        name: $('create-name').value.trim() || 'Main Wallet',
        network: state.createNet,
        seed_input: state.createSeedData.phrase,
        bip39_passphrase: state.createSeedFmt === 'bip39' ? $('create-bip39-pass').value : '',
        priv_passphrase: pass,
        birthday_input: '',
      });
      state.wallets.unshift(res.wallet);
      toast('Encrypted wallet created locally');
      enterWalletShell(res.wallet, res.snapshot);
    } catch (err) {
      setLauncherError(err.message);
    } finally {
      $('btn-create-submit').disabled = false;
    }
  });

  // Restore Seed Wizard
  $('btn-toggle-restore-adv').addEventListener('click', () => {
    const box = $('restore-advanced-box');
    const hidden = box.classList.toggle('hidden');
    $('btn-toggle-restore-adv').textContent = hidden ? 'BIP-39 Passphrase ▾' : 'Hide BIP-39 Passphrase ▴';
  });

  let valTimer = null;
  $('restore-seed-input').addEventListener('input', () => {
    clearTimeout(valTimer);
    valTimer = setTimeout(async () => {
      const raw = $('restore-seed-input').value.trim();
      const badge = $('restore-seed-badge');
      if (!raw) {
        badge.textContent = 'Paste words';
        badge.className = 'k-pill';
        return;
      }
      try {
        const res = await rpc('validate_seed', {
          phrase: raw,
          bip39_passphrase: $('restore-bip39-pass').value,
        });
        badge.textContent = `Valid ${res.format}`;
        badge.className = 'k-pill tone-mint';
      } catch {
        const count = raw.split(/\s+/).filter(Boolean).length;
        badge.textContent = `${count} words`;
        badge.className = 'k-pill tone-danger';
      }
    }, 180);
  });

  $('launcher-pane-2').addEventListener('submit', async (e) => {
    e.preventDefault();
    setLauncherError('');
    const pass = $('restore-pass').value;
    if (pass !== $('restore-pass-confirm').value) {
      setLauncherError('Private passphrases do not match.');
      return;
    }
    $('btn-restore-submit').disabled = true;
    try {
      const res = await rpc('create_wallet', {
        name: $('restore-name').value.trim() || 'Restored Wallet',
        network: state.restoreNet,
        seed_input: $('restore-seed-input').value.trim(),
        bip39_passphrase: $('restore-bip39-pass').value,
        priv_passphrase: pass,
        birthday_input: $('restore-birthday').value.trim() || '0',
      });
      state.wallets.unshift(res.wallet);
      toast('Wallet restored successfully');
      enterWalletShell(res.wallet, res.snapshot);
    } catch (err) {
      setLauncherError(err.message);
    } finally {
      $('btn-restore-submit').disabled = false;
    }
  });

  // Import .redb Wizard
  const impDrop = $('import-dropzone');
  const impInput = $('import-file-input');
  const loadImportFile = async (file) => {
    if (!file) return;
    state.importBytes = new Uint8Array(await file.arrayBuffer());
    $('import-file-label').textContent = `Selected: ${file.name} (${state.importBytes.byteLength.toLocaleString('en-US')} bytes)`;
    $('btn-import-submit').disabled = false;
  };
  impDrop.addEventListener('click', () => impInput.click());
  impInput.addEventListener('change', () => loadImportFile(impInput.files[0]));
  impDrop.addEventListener('dragover', (e) => { e.preventDefault(); impDrop.classList.add('drag-over'); });
  impDrop.addEventListener('dragleave', () => impDrop.classList.remove('drag-over'));
  impDrop.addEventListener('drop', (e) => {
    e.preventDefault();
    impDrop.classList.remove('drag-over');
    if (e.dataTransfer.files[0]) loadImportFile(e.dataTransfer.files[0]);
  });
  $('launcher-pane-3').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!state.importBytes) return;
    setLauncherError('');
    $('btn-import-submit').disabled = true;
    try {
      const res = await rpc('import_redb', {
        name: $('import-name').value.trim() || 'Imported Koban',
        network: state.importNet,
        bytes: state.importBytes,
      });
      state.wallets.unshift(res.wallet);
      toast('Verified .redb backup imported');
      enterWalletShell(res.wallet, res.snapshot);
    } catch (err) {
      setLauncherError(err.message);
    } finally {
      $('btn-import-submit').disabled = false;
    }
  });

  // Rail & Header controls
  document.querySelectorAll('[data-route]').forEach((btn) => {
    btn.addEventListener('click', () => navigateTo(Number(btn.dataset.route)));
  });
  document.querySelectorAll('[data-goto-route]').forEach((card) => {
    card.addEventListener('click', () => navigateTo(Number(card.dataset.gotoRoute)));
  });
  document.querySelectorAll('[data-open-tx]').forEach((btn) => {
    btn.addEventListener('click', () => navigateTo(1, Number(btn.dataset.openTx)));
  });

  $('btn-collapse-rail').addEventListener('click', toggleRailCollapse);
  $('btn-expand-rail').addEventListener('click', toggleRailCollapse);
  $('btn-switch-wallet').addEventListener('click', openLauncherOverlay);
  $('rail-sync-pill').addEventListener('click', () => navigateTo(8));
  $('btn-open-palette').addEventListener('click', openPalette);
  $('btn-privacy-mask').addEventListener('click', toggleHideBalances);
  $('btn-lock-toggle').addEventListener('click', toggleLockAction);

  // Segmented Bars
  bindSegmentedBar('seg-chart-range', (idx) => {
    state.chartRange = idx;
    renderRewardChart();
  });
  bindSegmentedBar('seg-tx-mode', setTxSubMode);
  bindSegmentedBar('seg-tx-filter', (idx) => {
    state.txFilter = idx;
    renderTransactions();
  });
  bindSegmentedBar('seg-ticket-filter', (idx) => {
    state.ticketFilter = idx;
    renderStakingView();
  });
  bindSegmentedBar('seg-gov-tab', (idx) => {
    state.govTab = idx;
    renderGovernanceView();
  });
  bindSegmentedBar('seg-dcrtime-filter', (idx) => {
    state.dcrtimeFilter = idx;
    renderDcrtimeLedger();
  });
  bindSegmentedBar('seg-tools-tab', (idx) => {
    state.toolsTab = idx;
    for (let i = 0; i < 3; i += 1) {
      $(`tools-pane-${i}`).classList.toggle('hidden', i !== idx);
    }
    if (idx === 2) refreshDiagnosticsView();
  });
  bindSegmentedBar('seg-utxo-mode', (idx) => {
    state.utxoMode = idx;
    state.utxoConfirmLink = false;
    updateUtxoModeUi();
  });
  bindSegmentedBar('seg-theme-mode', applyThemeIndex);
  bindSegmentedBar('seg-explorer', (idx) => {
    state.explorerIdx = idx;
    renderTransactions();
    toast(`Block explorer set to ${explorerLabel()}`);
  });

  // Interactive Staking Rewards Hover Crosshair (overview.slint:570-694)
  const stage = $('reward-chart-stage');
  stage.addEventListener('mousemove', (e) => {
    const rect = stage.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const stepIdx = Math.round(frac * 12);
    const series = getActiveRewardSeries();
    const xSvg = (stepIdx / 12) * 294;
    const ySvg = Math.max(10, Math.min(110, series.pts[stepIdx] * 120));
    $('chart-crosshair').setAttribute('x1', xSvg.toFixed(1));
    $('chart-crosshair').setAttribute('x2', xSvg.toFixed(1));
    $('chart-crosshair').classList.add('visible');
    const bead = $('chart-bead-dot');
    bead.style.left = `${(xSvg / 300) * 100}%`;
    bead.style.top = `${(ySvg / 120) * 100}%`;

    const valAtPt = (series.total * (stepIdx / 12)).toFixed(2);
    $('chart-tip-date').textContent = stepIdx === 12 ? 'Now' : `Point ${stepIdx + 1}/13`;
    $('chart-tip-val').textContent = state.hideBalances ? '+•••• DCR' : `+${valAtPt} DCR`;
    const tip = $('chart-tooltip');
    tip.classList.add('visible');
    const pxX = Math.max(4, Math.min(rect.width - 140, (xSvg / 300) * rect.width - 60));
    tip.style.transform = `translateX(${pxX}px)`;
  });
  stage.addEventListener('mouseleave', () => {
    $('chart-crosshair').classList.remove('visible');
    $('chart-tooltip').classList.remove('visible');
    renderRewardChart();
  });

  // Transactions Actions
  $('tx-search').addEventListener('input', renderTransactions);
  $('btn-close-txd').addEventListener('click', () => {
    state.selectedTxIndex = -1;
    renderTransactions();
  });
  $('btn-export-csv').addEventListener('click', async () => {
    try {
      const res = await rpc('export_csv');
      downloadBlob(res.csv, `koban-transactions-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv');
      toast('Exported transaction history CSV');
    } catch (err) {
      toast(err.message, 'err');
    }
  });

  $('send-recipient').addEventListener('change', () => {
    const v = $('send-recipient').value.trim();
    if (v.toLowerCase().startsWith('decred:')) applyIncomingDecredUri(v);
  });
  $('btn-send-adv').addEventListener('click', () => {
    const box = $('send-adv-fields');
    const hidden = box.classList.toggle('hidden');
    $('btn-send-adv').textContent = hidden ? 'Advanced ▾' : 'Advanced ▴';
  });
  $('send-op-return').addEventListener('input', updateOpReturnCounter);
  $('btn-send-max').addEventListener('click', async () => {
    try {
      const prev = await rpc('preview_send', {
        account: state.sendAccountNum,
        recipient: $('send-recipient').value.trim() || state.lastReceiveAddress,
        amount_atoms: 0,
        sweep_all: true,
        op_return: $('send-op-return').value.trim(),
      });
      state.pendingSendSweep = true;
      $('send-amount').value = (prev.amount_atoms / 1e8).toFixed(8);
      toast('Filled maximum spendable amount minus exact fee');
    } catch (err) {
      toast(err.message, 'err');
    }
  });
  $('send-amount').addEventListener('input', () => {
    state.pendingSendSweep = false;
  });

  $('send-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const recipient = $('send-recipient').value.trim();
      const opRet = $('send-op-return').value.trim();
      const atoms = state.pendingSendSweep ? 0 : parseDcrToAtoms($('send-amount').value);
      const prev = await rpc('preview_send', {
        account: state.sendAccountNum,
        recipient,
        amount_atoms: atoms,
        sweep_all: state.pendingSendSweep,
        op_return: opRet,
      });
      const acct = (state.snapshot.accounts || []).find((a) => a.number === state.sendAccountNum);
      openSendConfirmModal(prev, (acct && acct.name) || 'default', opRet);
    } catch (err) {
      toast(err.message, 'err');
    }
  });

  $('btn-cs-cancel').addEventListener('click', closeSendConfirmModal);
  $('btn-cs-confirm').addEventListener('click', () => {
    closeSendConfirmModal();
    withUnlockedWallet(async () => {
      try {
        const res = await rpc('sign_send', {
          account: state.sendAccountNum,
          recipient: $('send-recipient').value.trim(),
          amount_atoms: state.pendingSendSweep ? 0 : parseDcrToAtoms($('send-amount').value),
          sweep_all: state.pendingSendSweep,
          op_return: $('send-op-return').value.trim(),
        });
        state.snapshot = res.snapshot;
        $('send-recipient').value = '';
        $('send-amount').value = '';
        $('send-op-return').value = '';
        state.pendingSendSweep = false;
        renderAll();
        if (state.snapshot.mode === 'demo') {
          toast(`Demo transaction sent: ${shortHex(res.signed.txid, 8, 6)}`);
        } else {
          try {
            await rpc('broadcast_tx', { hex: res.signed.raw_tx_hex || res.signed.raw_hex });
            toast(`Broadcasted transaction ${shortHex(res.signed.txid, 8, 6)}`);
          } catch (bErr) {
            toast(`Signed locally (${shortHex(res.signed.txid, 8, 6)}), broadcast failed: ${bErr.message}`, 'err');
          }
        }
        setTxSubMode(0);
      } catch (err) {
        toast(err.message, 'err');
      }
    });
  });

  // Receive Actions
  $('receive-amount').addEventListener('input', () => refreshReceiveView(false));
  $('btn-clear-recv-amt').addEventListener('click', () => {
    $('receive-amount').value = '';
    refreshReceiveView(false);
  });
  $('btn-copy-uri').addEventListener('click', () => copyText(state.lastReceiveUri, 'Payment URI copied to clipboard'));
  $('btn-copy-address').addEventListener('click', () => copyText(state.lastReceiveAddress, 'Address copied to clipboard'));
  $('btn-save-qr').addEventListener('click', () => {
    if (!state.lastReceiveQrSvg) return;
    downloadBlob(state.lastReceiveQrSvg, `koban-qr-${state.lastReceiveAddress.slice(0, 10)}.svg`, 'image/svg+xml');
    toast('Saved Receive QR SVG');
  });
  $('btn-new-address').addEventListener('click', () => refreshReceiveView(true));

  // Privacy · StakeShuffle Actions
  const handleToggleMixing = () => {
    const currentlyEnabled = Boolean(state.snapshot && state.snapshot.mix && state.snapshot.mix.enabled);
    const run = async () => {
      try {
        const res = await rpc('set_mixing', { enabled: !currentlyEnabled });
        if (state.snapshot) state.snapshot.mix = res.mix;
        renderAll();
        await syncWakeLock(Boolean(res.mix && res.mix.enabled));
        toast(res.mix.enabled ? 'Automatic StakeShuffle mixing enabled' : 'StakeShuffle mixing paused');
      } catch (err) {
        toast(err.message, 'err');
      }
    };
    if (!currentlyEnabled) withUnlockedWallet(run);
    else run();
  };
  $('btn-enable-privacy-cta').addEventListener('click', handleToggleMixing);
  $('toggle-auto-mix').addEventListener('click', handleToggleMixing);
  $('btn-mix-pause').addEventListener('click', handleToggleMixing);
  $('btn-toggle-mapping').addEventListener('click', () => {
    const hidden = $('priv-mapping-note').classList.toggle('hidden');
    $('btn-toggle-mapping').textContent = hidden ? 'Account mapping ▾' : 'Hide mapping ▴';
  });
  $('btn-demo-step-mix').addEventListener('click', async () => {
    try {
      const res = await rpc('demo_step_mix');
      state.snapshot = res.snapshot;
      renderAll();
      toast(`StakeShuffle stage: ${res.mix.stage}`);
    } catch (err) {
      toast(err.message, 'err');
    }
  });

  // Staking Actions
  const toggleVspCard = () => {
    const hidden = $('staking-vsp-card').classList.toggle('hidden');
    $('btn-toggle-vsp-picker').textContent = hidden ? 'Choose VSP ▾' : 'Hide VSPs ▴';
  };
  $('btn-toggle-vsp-picker').addEventListener('click', toggleVspCard);
  $('staking-vsp-pill').addEventListener('click', toggleVspCard);
  $('toggle-auto-staking').addEventListener('click', () => {
    state.autoStaking = !state.autoStaking;
    renderStakingView();
    renderOverview();
    toast(state.autoStaking ? 'Auto-Staking enabled' : 'Auto-Staking paused');
  });
  $('btn-save-reserve').addEventListener('click', () => {
    state.liquidReserve = ($('staking-reserve-input').value || '500.00').trim();
    renderStakingView();
    renderOverview();
    toast(`Saved liquid reserve: ${state.liquidReserve} DCR`);
  });
  $('btn-enable-auto-vsp').addEventListener('click', () => {
    state.autoVsp = true;
    state.activeVspHost = DEMO_VSPS[0].host;
    $('btn-enable-auto-vsp').classList.add('active');
    renderStakingView();
    toast('Auto-VSP enabled');
  });
  $('btn-connect-custom-vsp').addEventListener('click', () => {
    const u = ($('custom-vsp-input').value || '').trim();
    if (!u) return toast('Enter a custom VSP URL', 'err');
    state.autoVsp = false;
    state.activeVspHost = u.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    $('custom-vsp-input').value = '';
    renderStakingView();
    toast(`Connected custom VSP: ${state.activeVspHost}`);
  });
  $('btn-buy-ticket-now').addEventListener('click', () => {
    toast(
      state.snapshot && state.snapshot.mode === 'demo'
        ? 'Demo ticket purchase queued via Auto-VSP'
        : 'Manual ticket purchasing via Web-SPV requires desktop Koban or VSP relay registration',
    );
  });

  // Governance Actions
  $('btn-gov-refresh').addEventListener('click', loadGovernanceData);

  // Accounts Actions
  $('create-account-form').addEventListener('submit', (e) => {
    e.preventDefault();
    withUnlockedWallet(async () => {
      try {
        const name = $('new-account-name').value.trim();
        const res = await rpc('create_account', { name });
        state.snapshot = res.snapshot;
        $('new-account-name').value = '';
        renderAll();
        toast(`Created account "${name}"`);
      } catch (err) {
        toast(err.message, 'err');
      }
    });
  });

  // dcrtime Actions
  const dtDrop = $('dcrtime-dropzone');
  $('btn-dcrtime-pick').addEventListener('click', () => $('dcrtime-file-input').click());
  $('dcrtime-file-input').addEventListener('change', (e) => handleDcrtimeFile(e.target.files[0], 'timestamp'));
  dtDrop.addEventListener('dragover', (e) => { e.preventDefault(); });
  dtDrop.addEventListener('drop', (e) => {
    e.preventDefault();
    if (e.dataTransfer.files[0]) handleDcrtimeFile(e.dataTransfer.files[0], 'timestamp');
  });
  $('btn-dcrtime-copy-prev').addEventListener('click', () =>
    copyText($('dcrtime-prev-digest').textContent, 'SHA-256 digest copied to clipboard'),
  );
  $('btn-dcrtime-submit').addEventListener('click', async () => {
    const digest = ($('dcrtime-digest-input').value || '').trim();
    if (!digest) return toast('Choose a file or enter a 64-hex SHA-256 digest first', 'err');
    try {
      const res = await rpc('dcrtime_submit', { digest, label: state.lastHashedLabel || 'File digest' });
      state.proofs = res.proofs || state.proofs;
      renderDcrtimeLedger();
      toast('Digest submitted to dcrtime for hourly Decred anchor');
    } catch (err) {
      toast(err.message, 'err');
    }
  });
  $('btn-dcrtime-verify-pick').addEventListener('click', () => $('dcrtime-verify-file').click());
  $('dcrtime-verify-file').addEventListener('change', (e) => handleDcrtimeFile(e.target.files[0], 'verify'));
  $('btn-dcrtime-verify').addEventListener('click', verifyDcrtimeInput);
  $('btn-dcrtime-refresh').addEventListener('click', async () => {
    const pending = (state.proofs || []).filter((p) => !p.verified && p.digest);
    if (!pending.length) {
      return toast('All recorded dcrtime proofs are already verified');
    }
    let checked = 0;
    for (const p of pending.slice(0, 10)) {
      try {
        const res = await rpc('dcrtime_verify', { digest: p.digest, label: p.label });
        state.proofs = res.proofs || state.proofs;
        checked += 1;
      } catch (err) {
        toast(`dcrtime refresh error: ${err.message}`, 'err');
        break;
      }
    }
    renderDcrtimeLedger();
    toast(`Refreshed ${checked} pending dcrtime proof(s)`);
  });
  $('btn-verdict-export').addEventListener('click', () => {
    if (!state.lastVerdictProofJson) return;
    downloadBlob(state.lastVerdictProofJson, `${(state.lastVerdictDigest || 'proof').slice(0, 12)}.dcrtime.json`, 'application/json');
  });
  $('btn-close-dtd').addEventListener('click', () => {
    state.selectedProofIdx = -1;
    renderDcrtimeLedger();
  });

  // Tools Actions
  $('btn-download-backup').addEventListener('click', triggerRedbBackupDownload);
  $('btn-validate-addr').addEventListener('click', async () => {
    const addr = ($('validate-addr-input').value || '').trim();
    const out = $('validate-addr-out');
    try {
      const res = await rpc('validate_address', { address: addr });
      out.classList.remove('hidden');
      if (res.valid) {
        const own = res.is_mine ? ` · Owned (${res.account || 'wallet'})` : ' · External';
        out.className = `k-pill ${res.matches_wallet_network ? 'tone-mint' : 'tone-gold'}`;
        out.textContent = `Valid ${res.detected_network} address${own}`;
      } else {
        out.className = 'k-pill tone-danger';
        out.textContent = res.error || 'Invalid Decred address';
      }
    } catch (err) {
      out.className = 'k-pill tone-danger';
      out.textContent = err.message;
      out.classList.remove('hidden');
    }
  });

  $('change-pass-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const newP = $('chpass-new').value;
    if (newP !== $('chpass-confirm').value) return toast('New passphrases do not match', 'err');
    try {
      await rpc('change_passphrase', { old_passphrase: $('chpass-old').value, new_passphrase: newP });
      $('chpass-old').value = '';
      $('chpass-new').value = '';
      $('chpass-confirm').value = '';
      toast('Master keys re-encrypted with new passphrase');
    } catch (err) {
      toast(err.message, 'err');
    }
  });

  $('toggle-utxo-link').addEventListener('click', () => {
    state.utxoConfirmLink = !state.utxoConfirmLink;
    updateUtxoModeUi();
  });
  $('btn-optimize-utxos').addEventListener('click', () => {
    if (state.utxoMode === 2 && !state.utxoConfirmLink) {
      return toast('Enable the confirmation toggle before linking distinct addresses', 'err');
    }
    withUnlockedWallet(async () => {
      try {
        const res = await rpc('consolidate_utxos', { account: state.sendAccountNum, max_inputs: 50 });
        state.snapshot = res.snapshot;
        renderAll();
        if (state.snapshot && state.snapshot.mode === 'live' && res.signed && res.signed.raw_tx_hex) {
          try {
            await rpc('broadcast_tx', { hex: res.signed.raw_tx_hex });
            toast(`Broadcasted UTXO consolidation ${shortHex(res.signed.txid, 8, 6)}`);
          } catch (bErr) {
            toast(`Signed consolidation (${shortHex(res.signed.txid, 8, 6)}), broadcast failed: ${bErr.message}`, 'err');
          }
        } else {
          toast(`Consolidated UTXOs: ${shortHex(res.signed.txid, 8, 6)}`);
        }
      } catch (err) {
        toast(err.message, 'err');
      }
    });
  });

  $('sign-msg-form').addEventListener('submit', (e) => {
    e.preventDefault();
    withUnlockedWallet(async () => {
      try {
        const res = await rpc('sign_message', {
          address: $('sign-msg-addr').value.trim(),
          message: $('sign-msg-text').value,
        });
        state.lastSignature = res.signature;
        $('sign-msg-out').textContent = res.signature;
        $('sign-msg-out').classList.remove('hidden');
        $('btn-copy-sig').classList.remove('hidden');
        toast('Message signed locally in WASM');
      } catch (err) {
        toast(err.message, 'err');
      }
    });
  });
  $('btn-copy-sig').addEventListener('click', () => copyText(state.lastSignature, 'Signature copied to clipboard'));

  $('verify-msg-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const out = $('verify-msg-out');
    try {
      const res = await rpc('verify_message', {
        address: $('verify-msg-addr').value.trim(),
        message: $('verify-msg-text').value,
        signature: $('verify-msg-sig').value.trim(),
      });
      out.textContent = res.valid ? 'VALID Decred Signature' : 'INVALID Signature';
      out.className = `k-pill ${res.valid ? 'tone-mint' : 'tone-danger'}`;
    } catch (err) {
      out.textContent = err.message;
      out.className = 'k-pill tone-danger';
    }
  });

  $('btn-refresh-logs').addEventListener('click', refreshDiagnosticsView);
  $('btn-copy-logs').addEventListener('click', () => copyText($('diag-logs-box').textContent, 'Copied diagnostic logs to clipboard'));
  $('btn-decode-tx').addEventListener('click', async () => {
    try {
      const dec = await rpc('decode_tx', { hex: $('decode-tx-hex').value.trim() });
      $('decode-tx-out').textContent = JSON.stringify(dec, null, 2);
      $('decode-tx-out').classList.remove('hidden');
    } catch (err) {
      toast(err.message, 'err');
    }
  });
  $('btn-broadcast-tx').addEventListener('click', async () => {
    const hex = $('decode-tx-hex').value.trim();
    if (!hex) return toast('Paste raw transaction hex first', 'err');
    try {
      const res = await rpc('broadcast_tx', { hex });
      toast(`Broadcasted: ${JSON.stringify(res).slice(0, 72)}`);
    } catch (err) {
      toast(err.message, 'err');
    }
  });

  // Settings Actions
  $('settings-endpoint-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const res = await rpc('update_settings', {
        apiBase: $('settings-api-base').value.trim(),
        strictPrivacy: state.settings.strictPrivacy,
      });
      state.settings = res.settings;
      state.govLoaded = false;
      toast('Saved endpoint & reconnecting Web-SPV');
    } catch (err) {
      toast(err.message, 'err');
    }
  });

  $('toggle-strict-privacy').addEventListener('click', async () => {
    try {
      const res = await rpc('update_settings', {
        apiBase: state.settings.apiBase,
        strictPrivacy: !state.settings.strictPrivacy,
      });
      state.settings = res.settings;
      state.govLoaded = false;
      renderAll();
      toast(state.settings.strictPrivacy ? 'Strict Privacy Mode enabled' : 'Strict Privacy Mode disabled');
    } catch (err) {
      toast(err.message, 'err');
    }
  });

  $('btn-rescan-spv').addEventListener('click', async () => {
    if (!state.snapshot || state.snapshot.mode !== 'live') return toast('Rescan applies to live wallets only', 'err');
    try {
      const keep = Math.max(0, Number(state.snapshot.birthday_height || 1) - 1);
      state.snapshot = await rpc('spv_rollback', { keep_height: keep });
      await rpc('sync_now');
      renderAll();
      toast(`Rolled back SPV to #${keep} and started rescan`);
    } catch (err) {
      toast(err.message, 'err');
    }
  });

  $('btn-request-persist').addEventListener('click', async () => {
    try {
      if (navigator.storage && typeof navigator.storage.persist === 'function') {
        const ok = await navigator.storage.persist();
        await refreshStoragePersistenceStatus();
        toast(ok ? 'Persistent browser storage granted' : 'Browser kept best-effort storage');
      } else {
        toast('navigator.storage.persist() unavailable', 'err');
      }
    } catch (err) {
      toast(err.message, 'err');
    }
  });

  $('btn-delete-wallet').addEventListener('click', async () => {
    if (!state.activeWalletMeta || state.activeWalletMeta.id === 'demo') {
      await rpc('close_wallet');
      state.snapshot = null;
      state.activeWalletMeta = null;
      openLauncherOverlay();
      return;
    }
    if (!confirm(`Permanently delete "${state.activeWalletMeta.name}" from this browser?`)) return;
    try {
      const res = await rpc('delete_wallet', { id: state.activeWalletMeta.id });
      state.wallets = res.wallets || [];
      state.snapshot = null;
      state.activeWalletMeta = null;
      openLauncherOverlay();
      toast('Local wallet deleted');
    } catch (err) {
      toast(err.message, 'err');
    }
  });

  // Unlock Modal
  $('btn-unlock-cancel').addEventListener('click', closeUnlockModal);
  $('modal-unlock').addEventListener('click', (e) => { if (e.target === $('modal-unlock')) closeUnlockModal(); });
  $('modal-send-confirm').addEventListener('click', (e) => { if (e.target === $('modal-send-confirm')) closeSendConfirmModal(); });
  $('unlock-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    $('unlock-error').classList.add('hidden');
    try {
      state.snapshot = await rpc('unlock', { passphrase: $('unlock-passphrase').value });
      const cont = state.unlockContinuation;
      closeUnlockModal();
      renderAll();
      toast('Wallet unlocked');
      if (typeof cont === 'function') cont();
    } catch (err) {
      $('unlock-error').textContent = err.message;
      $('unlock-error').classList.remove('hidden');
    }
  });

  // Command Palette Spotlight
  $('btn-palette-esc').addEventListener('click', closePalette);
  $('modal-palette').addEventListener('click', (e) => { if (e.target === $('modal-palette')) closePalette(); });
  $('palette-input').addEventListener('input', (e) => {
    state.paletteSelectedIdx = 0;
    renderPaletteList(e.target.value);
  });
  $('palette-input').addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      state.paletteSelectedIdx = (state.paletteSelectedIdx + 1) % Math.max(1, state.paletteItems.length);
      renderPaletteList($('palette-input').value);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      state.paletteSelectedIdx = (state.paletteSelectedIdx - 1 + Math.max(1, state.paletteItems.length)) % Math.max(1, state.paletteItems.length);
      renderPaletteList($('palette-input').value);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const sel = state.paletteItems[state.paletteSelectedIdx];
      if (sel) {
        closePalette();
        sel.run();
      }
    }
  });

  // Global Desktop Keyboard Shortcuts (app.slint:502-629)
  window.addEventListener('keydown', (e) => {
    const mod = e.ctrlKey || e.metaKey;
    if (e.key === 'Escape') {
      if (!$('modal-palette').classList.contains('hidden')) return closePalette();
      if (!$('modal-send-confirm').classList.contains('hidden')) return closeSendConfirmModal();
      if (!$('modal-unlock').classList.contains('hidden')) return closeUnlockModal();
      if (!$('launcher-root').classList.contains('hidden') && state.snapshot) return returnToActiveWallet();
      if (state.activeRoute === 1 && state.selectedTxIndex >= 0) {
        state.selectedTxIndex = -1;
        return renderTransactions();
      }
      if (state.activeRoute === 6 && state.selectedProofIdx >= 0) {
        state.selectedProofIdx = -1;
        return renderDcrtimeLedger();
      }
      if (!$('koban-toast').classList.contains('hidden')) return dismissToast();
      return;
    }

    if (!mod || !state.snapshot || !$('launcher-root').classList.contains('hidden')) return;
    const key = e.key.toLowerCase();
    if (key === 'k') {
      e.preventDefault();
      if ($('modal-palette').classList.contains('hidden')) openPalette();
      else closePalette();
    } else if (key === 'b') {
      e.preventDefault();
      closePalette();
      toggleRailCollapse();
    } else if (key === 'h' || key === 'm') {
      e.preventDefault();
      closePalette();
      toggleHideBalances();
    } else if (key === 'l') {
      e.preventDefault();
      closePalette();
      toggleLockAction();
    } else if (key >= '1' && key <= '9') {
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      e.preventDefault();
      closePalette();
      navigateTo(Number(key) - 1);
    }
  });
}

/* ============================================================
   Bootstrap
   ============================================================ */
async function boot() {
  let savedId = 'obsidian-gold';
  try {
    savedId = localStorage.getItem('koban-theme') || localStorage.getItem('koban_theme') || 'obsidian-gold';
  } catch {
    // ignore
  }
  const idx = THEMES.findIndex((t) => t.id === savedId);
  applyThemeIndex(idx >= 0 ? idx : 0);
  bindEvents();
  updateUtxoModeUi();

  try {
    const initRes = await rpc('init');
    state.opfsSupported = Boolean(initRes.opfsSupported);
    state.storageEngine = initRes.storageEngine;
    state.settings = initRes.settings || state.settings;
    state.wallets = initRes.wallets || [];
    state.proofs = initRes.proofs || [];

    const pill = $('launcher-storage-pill');
    clearEl(pill);
    pill.appendChild(el('span', `k-dot ${state.opfsSupported ? 'tone-mint' : 'tone-gold'}`));
    pill.appendChild(el('span', '', state.storageEngine));
    logDiag(`Initialized koban-wasm (${state.storageEngine})`);
    renderSavedWallets();
    refreshStoragePersistenceStatus();
  } catch (err) {
    const pill = $('launcher-storage-pill');
    clearEl(pill);
    pill.appendChild(el('span', 'k-dot tone-danger'));
    pill.appendChild(el('span', '', `WASM Init Error`));
    setLauncherError(`WASM initialization failed: ${err.message}`);
  }
}

boot();

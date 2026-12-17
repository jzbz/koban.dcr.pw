/* ============================================================
   Decred Koban (koban.dcr.pw) — 1:1 Interactive Desktop Wallet
   Mirrors crates/koban-ui/ui/{app,components,views/*}.slint,
   crates/koban-core/src/mock.rs, and crates/koban-app/src/main.rs.
   ============================================================ */
(function () {
    'use strict';

    var winEl = document.getElementById('kobanWindow');
    if (!winEl) return;

    var site = window.KobanSite || {
        THEMES: {},
        THEME_ORDER: ['obsidian-gold', 'washi-ink', 'decred-modern', 'decred-blue', 'stealth'],
        setTheme: function () { },
        getTheme: function () { return 'obsidian-gold'; },
        getThemeIndex: function () { return 0; },
        getLogoSrc: function () { return 'assets/images/koban-logo.svg'; },
        copyText: function () { },
        showPageToast: function () { },
        isApple: false
    };

    var ROUTE_META = [
        { title: 'Overview', aura: 'gold' },
        { title: 'Transactions', aura: 'gold' },
        { title: 'Privacy · StakeShuffle', aura: 'mint' },
        { title: 'Staking', aura: 'gold' },
        { title: 'Governance', aura: 'cobalt' },
        { title: 'Accounts', aura: 'gold' },
        { title: 'Timestamps · dcrtime', aura: 'cobalt' },
        { title: 'Security & Tools', aura: 'cobalt' },
        { title: 'Settings', aura: 'cobalt' }
    ];

    var RECEIVE_ADDRESSES = [
        'Dsf8k2Q9mL4pR7vN3xW6yB8cT2hJ5kP9mP4x',
        'Dsb4n9K7vC2qH5wM8zY1fA6dE3rU7tX2qN9k',
        'Dsh7m3P5xF9tB2cL6wQ4yV8nR1kG5jZ9eW2a',
        'Dsk2r8V4nJ6pT9mC3xH7bW5fY2qL8dN4cS6v',
        'Dsm5q1W8zK3vP6nB9xR4tL7cF2yH8gJ5wA3u'
    ];

    var BIP39_DEMO_SETS = [
        ['sovereign', 'ledger', 'cipher', 'timber', 'lantern', 'cobalt', 'harbor', 'summit', 'velvet', 'quartz', 'beacon', 'orchard', 'compass', 'granite', 'horizon', 'meadow', 'anchor', 'glacier', 'bronze', 'phoenix', 'cedar', 'aurora', 'prism', 'koban'],
        ['obsidian', 'mint', 'verdict', 'ballot', 'quorum', 'circuit', 'canyon', 'voyage', 'marble', 'zephyr', 'signal', 'lattice', 'matrix', 'falcon', 'garnet', 'solstice', 'ripple', 'ember', 'citadel', 'matrix', 'pillar', 'voyager', 'stream', 'archive']
    ];

    var PGP_DEMO_WORDS = [
        'aardvark', 'absurd', 'accrue', 'acme', 'adrift', 'adult', 'afflict', 'ahead', 'aimless', 'algol', 'allow',
        'alone', 'ammo', 'ancient', 'apple', 'artist', 'assume', 'athens', 'atlas', 'aztec', 'baboon', 'backfield',
        'backward', 'banjo', 'beaming', 'bedlamp', 'beehive', 'beeswax', 'befriend', 'belfast', 'berserk', 'billiard', 'bison'
    ];

    var REWARD_SERIES = [
        {
            key: '30D',
            headline: '+12.90 DCR (30D)',
            start: '30d ago',
            points: [
                { d: '30d ago', v: 0.00 }, { d: '27d ago', v: 1.40 }, { d: '24d ago', v: 2.85 },
                { d: '22d ago', v: 4.30 }, { d: '19d ago', v: 4.30 }, { d: '16d ago', v: 6.10 },
                { d: '13d ago', v: 8.80 }, { d: '10d ago', v: 8.80 }, { d: '8d ago', v: 10.22 },
                { d: '6d ago', v: 11.48 }, { d: '4d ago', v: 12.90 }, { d: '2d ago', v: 12.90 },
                { d: 'Now', v: 12.90 }
            ]
        },
        {
            key: '90D',
            headline: '+26.92 DCR (90D)',
            start: '90d ago',
            points: [
                { d: '90d ago', v: 0.00 }, { d: '82d ago', v: 2.85 }, { d: '74d ago', v: 7.12 },
                { d: '66d ago', v: 7.12 }, { d: '58d ago', v: 10.45 }, { d: '48d ago', v: 14.02 },
                { d: '40d ago', v: 14.02 }, { d: '32d ago', v: 16.20 }, { d: '22d ago', v: 18.32 },
                { d: '16d ago', v: 20.60 }, { d: '13d ago', v: 22.82 }, { d: '4d ago', v: 26.92 },
                { d: 'Now', v: 26.92 }
            ]
        },
        {
            key: '1Y',
            headline: '+73.42 DCR (1Y)',
            start: '1y ago',
            points: [
                { d: '365d ago', v: 0.00 }, { d: '330d ago', v: 5.40 }, { d: '300d ago', v: 11.20 },
                { d: '270d ago', v: 17.50 }, { d: '240d ago', v: 23.10 }, { d: '210d ago', v: 29.80 },
                { d: '180d ago', v: 36.20 }, { d: '150d ago', v: 42.90 }, { d: '120d ago', v: 49.40 },
                { d: '90d ago', v: 55.20 }, { d: '45d ago', v: 64.10 }, { d: '10d ago', v: 71.85 },
                { d: 'Now', v: 73.42 }
            ]
        },
        {
            key: 'ALL',
            headline: '+84.62 DCR (ALL)',
            start: 'Genesis',
            points: [
                { d: '420d ago', v: 11.20 }, { d: '385d ago', v: 18.40 }, { d: '350d ago', v: 24.90 },
                { d: '310d ago', v: 31.60 }, { d: '270d ago', v: 38.20 }, { d: '230d ago', v: 45.10 },
                { d: '190d ago', v: 52.00 }, { d: '150d ago', v: 58.90 }, { d: '110d ago', v: 65.40 },
                { d: '74d ago', v: 71.80 }, { d: '42d ago', v: 77.25 }, { d: '13d ago', v: 82.10 },
                { d: 'Now', v: 84.62 }
            ]
        }
    ];

    var EPOCH_STAGES = [
        { num: 1, name: 'Peer Discovery', desc: 'Matching denominations over P2P mixpool' },
        { num: 2, name: 'Input Commitment', desc: 'Signing blinded CoinJoin input commitments' },
        { num: 3, name: 'CoinJoin Shuffle', desc: 'DC-net anonymous output slot shuffle' },
        { num: 4, name: 'Broadcast', desc: 'Verifying signatures and publishing epoch tx' }
    ];

    /* ---- Live Wallet State (seeded from koban-core/src/mock.rs) ---- */
    var state = {
        walletName: 'Main Wallet',
        savedWallets: [
            { name: 'Main Wallet', network: 'Mainnet', balance: 8128.2560, mode: 'SPV · Encrypted', active: true },
            { name: 'Cold Storage', network: 'Mainnet', balance: 18500.00, mode: 'Watch-Only · Trezor Safe 3', active: false }
        ],
        hardwareDevice: '',
        route: 0,
        launcherVisible: false,
        launcherTab: 0,
        launcherSeedFormat: 'bip39',
        launcherSeedSetIdx: 0,
        launcherNewName: 'Treasury Vault',
        launcherRestoreSeed: '',
        launcherRestoreName: 'Restored Wallet',
        launcherRestoreBirthday: '2025-01-01',
        railCollapsed: false,
        hideBalances: false,
        locked: false,
        pendingUnlockAction: null,

        // Balances & Pricing
        dcrUsdPrice: 15.00,
        spendable: 1963.2560,
        staked: 6140.00,
        mixing: 25.00,

        // Overview Chart
        rewardRangeIdx: 1,
        hoveredChartIdx: 9,

        // Transactions
        txSubTab: 0,
        txFilter: 'all',
        txSearch: '',
        selectedTxIdx: -1,
        sendForm: {
            to: '',
            amount: '',
            opReturn: '',
            account: 'mixed'
        },
        receiveIdx: 0,
        receiveAmount: '',
        receiveAccount: 'unmixed',
        transactions: [
            {
                id: '8f3a2c91b40e7d62c15f98a0e3d74b1209f5c8e3d6a41b70f2e1c4a987b65d1c',
                type: 'vote',
                title: 'Ticket Vote',
                subtitle: 'Block 1,073,412 · dcrvsp.com',
                amount: 1.4250,
                fee: 0.0000,
                status: 'Confirmed',
                confirmations: 42,
                account: 'mixed',
                time: '14m ago',
                address: 'Dsf8k2Q9mL4pR7vN3xW6yB8cT2hJ5kP9mP4x',
                opReturn: ''
            },
            {
                id: 'c29e10a4f83d5b71e90c4a26d71f3b85e4c2a190d7f63b84a1c5e920f4d87a4b',
                type: 'mix',
                title: 'StakeShuffle Mix',
                subtitle: 'Epoch #492,014 · 7 peers',
                amount: 32.0000,
                fee: 0.0004,
                status: 'Confirmed',
                confirmations: 98,
                account: 'mixed',
                time: '1h ago',
                address: 'Dsb4n9K7vC2qH5wM8zY1fA6dE3rU7tX2qN9k',
                opReturn: ''
            },
            {
                id: '5b1e74d9a20c8f63b47e19c5a82d6f40e7b3c912d4a85f70c6e2b184a9f53c88',
                type: 'receive',
                title: 'Received',
                subtitle: 'Dsf8k2...mP4x · unmixed',
                amount: 250.0000,
                fee: 0.0000,
                status: 'Confirmed',
                confirmations: 214,
                account: 'unmixed',
                time: '5h ago',
                address: 'Dsf8k2Q9mL4pR7vN3xW6yB8cT2hJ5kP9mP4x',
                opReturn: ''
            },
            {
                id: 'a71d84e2c95b3f60d18a74e9c35b2f86a4d1e907c2b58f43e6a9c120d7f4b902',
                type: 'send',
                title: 'Sent',
                subtitle: 'a71d84...b902 → Dsh7m3...eW2a',
                amount: -45.5000,
                fee: 0.0003,
                status: 'Confirmed',
                confirmations: 412,
                account: 'mixed',
                time: '1d ago',
                address: 'Dsh7m3P5xF9tB2cL6wQ4yV8nR1kG5jZ9eW2a',
                opReturn: ''
            },
            {
                id: '3e90c5a7d14b8f26e53c91a4d78b2f60e9c4a153d8f72b60a4c9e315d2f86e71',
                type: 'ticket',
                title: 'Ticket Purchased',
                subtitle: 'VSP dcrvsp.com · Fee 0.50%',
                amount: -224.3500,
                fee: 0.0005,
                status: 'Confirmed',
                confirmations: 688,
                account: 'mixed',
                time: '2d ago',
                address: 'Dsk2r8V4nJ6pT9mC3xH7bW5fY2qL8dN4cS6v',
                opReturn: ''
            }
        ],

        // Privacy · StakeShuffle
        mixedDcr: 7965.7560,
        unmixedDcr: 162.50,
        mixEnabled: true,
        mixStage: 1,
        mixTargetPct: 100,
        autoMixChange: true,
        autoMixUnmixed: true,
        mixEpoch: 492014,
        mixHistory: [
            { epoch: '#492,014', time: '1h ago', peers: 7, amount: '32.0000 DCR', fee: '0.0004', tx: 'c29e10...7a4b', status: 'Completed' },
            { epoch: '#491,988', time: '4h ago', peers: 9, amount: '64.0000 DCR', fee: '0.0005', tx: '91b4c2...18ef', status: 'Completed' },
            { epoch: '#491,951', time: '9h ago', peers: 6, amount: '16.0000 DCR', fee: '0.0003', tx: '7a3d90...4c21', status: 'Completed' },
            { epoch: '#491,904', time: '1d ago', peers: 11, amount: '128.0000 DCR', fee: '0.0006', tx: '4f81a5...9d03', status: 'Completed' }
        ],

        // Staking · Auto-VSP
        autoStake: true,
        liquidReserve: 500,
        activeVsp: 'dcrvsp.com',
        autoVsp: true,
        showVspPicker: false,
        ticketPrice: 224.35,
        ticketFilter: 'all',
        vsps: [
            { host: 'dcrvsp.com', fee: 0.50, voting: 4120, missedPct: 0.08, recommended: true },
            { host: 'stakey.net', fee: 1.00, voting: 3840, missedPct: 0.11, recommended: false },
            { host: 'dcrpool.io', fee: 1.25, voting: 2910, missedPct: 0.14, recommended: false },
            { host: 'decredvoting.com', fee: 1.50, voting: 2450, missedPct: 0.19, recommended: false },
            { host: 'ultrapool.eu', fee: 1.75, voting: 1890, missedPct: 0.22, recommended: false },
            { host: 'vsp.stakedcr.org', fee: 2.00, voting: 1420, missedPct: 0.28, recommended: false }
        ],
        tickets: [
            { hash: '3e90c5a7...6e71', status: 'Live', price: 224.35, vsp: 'dcrvsp.com', age: '2d', reward: '—' },
            { hash: '9d14b2f0...8c3a', status: 'Live', price: 221.80, vsp: 'dcrvsp.com', age: '9d', reward: '—' },
            { hash: '6c48e1a9...4f12', status: 'Live', price: 219.40, vsp: 'stakey.net', age: '17d', reward: '—' },
            { hash: '2a75f9c3...1b8e', status: 'Live', price: 218.10, vsp: 'dcrvsp.com', age: '26d', reward: '—' },
            { hash: '5e80a3d6...1b94', status: 'Live', price: 217.25, vsp: 'dcrvsp.com', age: '31d', reward: '—' },
            { hash: '7f21d8b4...9a50', status: 'Immature', price: 224.90, vsp: 'dcrvsp.com', age: '4h', reward: '—' },
            { hash: '8f3a2c91...5d1c', status: 'Voted', price: 216.50, vsp: 'dcrvsp.com', age: '34d', reward: '+1.4250' }
        ],

        // Governance
        govTab: 0,
        selectedPropIdx: 0,
        proposals: [
            {
                token: '7a4f2c91',
                title: 'Rust Core Stack & Wallet Infrastructure Phase 2',
                author: 'dcr-rust',
                budget: '$145,000 USD',
                status: 'Voting',
                endsIn: '3d 14h left',
                yesVotes: 16420,
                noVotes: 1820,
                quorumPct: 68,
                myVote: 'none',
                summary: 'Funds continued engineering of the pure-Rust Decred core libraries (dcroxide, purse, StakeShuffle P2P mixclient, and Koban desktop/WASM wallets).\n\nKey deliverables:\n• Full consensus-parity dcroxide archival & pruned sync\n• Embedded Arti Tor stream-isolation hardening\n• Hardware wallet signing audits for Trezor & Ledger'
            },
            {
                token: 'c91e83b4',
                title: 'Decred Research & Security Audits 2027',
                author: 'decred-sec',
                budget: '$92,000 USD',
                status: 'Voting',
                endsIn: '5d 06h left',
                yesVotes: 12180,
                noVotes: 2410,
                quorumPct: 54,
                myVote: 'none',
                summary: 'Establishes a rolling cryptographic review budget covering consensus upgrades, StakeShuffle anonymity-set modeling, and VSP protocol audits.\n\nAll audit reports and proof-of-concept test vectors are published openly under permissive licenses.'
            },
            {
                token: '4e09b7d2',
                title: 'StakeShuffle P2P Mixpool Scalability Upgrade',
                author: 'privacy-wg',
                budget: '$68,000 USD',
                status: 'Approved',
                endsIn: 'Closed · 6d ago',
                yesVotes: 19840,
                noVotes: 910,
                quorumPct: 79,
                myVote: 'yes',
                summary: 'Expands concurrent epoch throughput and introduces adaptive denomination splitting for higher anonymity sets during peak ticket-buying windows.'
            },
            {
                token: '1f63d8a0',
                title: 'Treasury Policy Automation Standards',
                author: 'gov-ops',
                budget: '$38,500 USD',
                status: 'Approved',
                endsIn: 'Closed · 19d ago',
                yesVotes: 15290,
                noVotes: 3140,
                quorumPct: 64,
                myVote: 'abstain',
                summary: 'Standardizes machine-readable milestone tracking and deterministic TSpend verification tooling across Politeia and stakeholder wallets.'
            }
        ],
        agendas: [
            {
                id: 'DCP0012',
                title: 'Explicit Version Upgrades & Stake Validation Tightening',
                status: 'Active Voting',
                yesPct: 86,
                noPct: 4,
                threshold: 75,
                myVote: 'yes',
                desc: 'Activates stricter coinbase and vote-bit validation rules at the next Rule Change Interval (RCI) once 75% stakeholder approval locks in.'
            },
            {
                id: 'DCP0013',
                title: 'Schnorr Aggregate Verification Primitives',
                status: 'Defined',
                yesPct: 62,
                noPct: 11,
                threshold: 75,
                myVote: 'abstain',
                desc: 'Introduces compact signature verification opcodes to lower script footprint for multi-party vaults and bridges.'
            }
        ],
        tspends: [
            {
                hash: '4b81e2c9f40a7d13b6e582a190c7f34e8d2b6a15c9e07f43a2d81b6e5c90f4',
                shortHash: '4b81e2...90f4',
                amount: '14,250.00 DCR',
                expiry: 'Block 1,078,200 (~16d left)',
                yesPct: 78,
                noPct: 9,
                myVote: 'none',
                memo: 'Q4 Contractor Disbursement · Politeia Verified Batch'
            }
        ],

        // Accounts
        accounts: [
            { index: 1, name: 'mixed', role: 'Mix Target', spendable: 1825.7560, total: 7965.7560, addresses: 24 },
            { index: 2, name: 'unmixed', role: 'Mix Source', spendable: 137.50, total: 162.50, addresses: 9 },
            { index: 0, name: 'default', role: 'Default', spendable: 0.00, total: 0.00, addresses: 4 }
        ],
        renamingAccountIdx: -1,
        renameDraft: '',
        creatingAccount: false,
        newAccountName: '',

        // Timestamps (dcrtime)
        tsText: 'Decred Koban v0.1.0 release manifest',
        tsDigest: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
        tsFileName: '',
        tsVerifyInput: '',
        tsVerdict: null,
        selectedTsIdx: -1,
        timestamps: [
            {
                label: 'decred-research-audit-2026.pdf',
                digest: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
                status: 'Anchored',
                leaves: 3,
                chainTs: 1797412800,
                time: '2026-12-16 09:00 UTC',
                tx: '9a4f7c2b1e8d3a5f6c9b0e4d2a8c1f7e5b3d9a6c8e2f4b1a7d3c5e9f0b2a8f3a',
                merkleRoot: '4c91b7e28a5d3f10c6e8b2a4d7f91c3e5a8b2d4f6c9e1a3b5d7f9e2c4a6b8d10',
                siblings: [
                    '7b31c9e4a20d8f56b4e1a9c3d7f25e80a6c4b192d8e5f307c1a9b6d4e2f83a51',
                    '1d84e2a9c5b73f60d2e8a4c1f9b63d75e0a2c8b4f1d9e6a3c7b5f2d8a0e4c916'
                ]
            },
            {
                label: 'release-SHA256SUMS.asc',
                digest: '2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae',
                status: 'Anchored',
                leaves: 1,
                chainTs: 1797456000,
                time: '2026-12-16 21:00 UTC',
                tx: '6e1d9b4a2c8f5e70a3d1b9c6e4f82a5d7c3b1e9a4f6d8c2b5e7a1f9c3d4b8e20',
                merkleRoot: '2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae',
                siblings: []
            },
            {
                label: 'treasury-proposal-draft.md',
                digest: '4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce',
                status: 'Pending',
                leaves: 1,
                chainTs: 0,
                time: 'Queued · Next hourly anchor',
                tx: '',
                merkleRoot: '',
                siblings: []
            }
        ],

        // Security & Tools
        toolsTab: 0,
        rescanActive: false,
        rescanPct: 100,
        seedRevealed: false,
        signAddress: 'Dsf8k2Q9mL4pR7vN3xW6yB8cT2hJ5kP9mP4x',
        signMessage: 'Decred Koban stakeholder attestation · block 1,073,412',
        signResult: '',
        verifyAddress: 'Dsf8k2Q9mL4pR7vN3xW6yB8cT2hJ5kP9mP4x',
        verifyMessage: 'Decred Koban stakeholder attestation · block 1,073,412',
        verifySig: '',
        verifyStatus: null,
        logFilter: 'all',
        logs: [
            { ts: '02:18:04', lvl: 'INFO', msg: 'purse-spv: synced compact filter headers to height 1,073,412 (8 peers)' },
            { ts: '02:18:19', lvl: 'INFO', msg: 'purse-mixclient: epoch #492,014 settled (7 peers, 32.0000 DCR mixed)' },
            { ts: '02:19:02', lvl: 'INFO', msg: 'purse-ticketbuyer: reserve check OK (1,963.26 >= 500.00 DCR liquid reserve)' },
            { ts: '02:20:11', lvl: 'DEBUG', msg: 'koban-services: politeia sync complete (2 active proposals, 4 total)' },
            { ts: '02:21:44', lvl: 'INFO', msg: 'koban-ui: femtovg GPU backend active · 5-theme glass token table ready' }
        ],

        // Settings
        syncMode: 0, // 0=SPV, 1=Managed dcroxide, 2=External RPC
        rpcHost: '127.0.0.1:9109',
        rpcUser: 'dcrd',
        rpcCert: 'rpc.cert',
        torMode: 0, // 0=Direct, 1=Built-In Arti Tor, 2=External SOCKS5
        torBootstrapPct: 100,
        torBootstrapping: false,
        socksAddr: '127.0.0.1:9050',
        explorerIdx: 0, // 0=data.dcr.pw, 1=dcrdata.org
        strictPrivacy: false,

        // Modals
        confirmSendPending: null,
        cmdOpen: false,
        cmdQuery: '',
        cmdSelectedIdx: 0,
        cmdReturnFocus: null
    };

    /* ---- DOM References ---- */
    var launcherEl = document.getElementById('kLauncherView');
    var shellEl = document.getElementById('kWalletShell');
    var viewportEl = document.getElementById('kRouteViewport');
    var titleEl = document.getElementById('simViewTitle');
    var railWalletNameEl = document.getElementById('railWalletName');
    var railPrivacyDotEl = document.getElementById('railPrivacyDot');
    var govOpenBadgeEl = document.getElementById('govOpenBadge');
    var railStatusDotEl = document.getElementById('railStatusDot');
    var railStatusTextEl = document.getElementById('railStatusText');
    var railSyncFillEl = document.getElementById('railSyncFill');
    var maskBtnEl = document.getElementById('maskBalanceBtn');
    var maskEyeUseEl = document.getElementById('maskEyeUse');
    var lockBtnEl = document.getElementById('lockToggleBtn');
    var lockIconUseEl = document.getElementById('lockIconUse');
    var lockLabelEl = document.getElementById('lockToggleLabel');
    var confirmModalEl = document.getElementById('kConfirmSendModal');
    var confirmCardEl = document.getElementById('kConfirmSendCard');
    var unlockModalEl = document.getElementById('kUnlockModal');
    var unlockFormEl = document.getElementById('kUnlockForm');
    var unlockPassEl = document.getElementById('kUnlockPassInput');
    var unlockCancelEl = document.getElementById('kUnlockCancelBtn');
    var cmdOverlayEl = document.getElementById('kCmdOverlay');
    var cmdInputEl = document.getElementById('kCmdInput');
    var cmdEscBtnEl = document.getElementById('kCmdEscBtn');
    var cmdListEl = document.getElementById('kCmdList');
    var winToastEl = document.getElementById('kWinToast');
    var winToastDotEl = document.getElementById('kWinToastDot');
    var winToastMsgEl = document.getElementById('kWinToastMsg');
    var winToastCloseEl = document.getElementById('kWinToastClose');
    var winToastBarEl = document.getElementById('kWinToastBar');

    /* ---- Utilities ---- */
    function esc(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function fmtNum(val, decimals) {
        var d = typeof decimals === 'number' ? decimals : 2;
        return Number(val || 0).toLocaleString('en-US', {
            minimumFractionDigits: d,
            maximumFractionDigits: d
        });
    }

    function totalBalance() {
        return state.spendable + state.staked + state.mixing;
    }

    function splitBalanceHtml(amount, sizeClass, decimals) {
        var d = typeof decimals === 'number' ? decimals : 4;
        if (state.hideBalances) {
            return '<span class="k-split-bal ' + (sizeClass || 'k-split-lg') + ' tabular">' +
                '<span class="sb-whole">••••</span><span class="sb-frac">.••••</span><span class="sb-unit">DCR</span></span>';
        }
        var fixed = Number(amount || 0).toFixed(d);
        var parts = fixed.split('.');
        var whole = Number(parts[0]).toLocaleString('en-US');
        return '<span class="k-split-bal ' + (sizeClass || 'k-split-lg') + ' tabular">' +
            '<span class="sb-whole">' + whole + '</span>' +
            '<span class="sb-frac">.' + parts[1] + '</span>' +
            '<span class="sb-unit">DCR</span></span>';
    }

    function maskedOr(text, mask) {
        return state.hideBalances ? (mask || '••••••') : text;
    }

    function shortHex(hex) {
        if (!hex || hex.length < 14) return hex || '';
        return hex.slice(0, 6) + '...' + hex.slice(-4);
    }

    function explorerBase() {
        return state.explorerIdx === 0 ? 'https://data.dcr.pw' : 'https://dcrdata.org';
    }

    function explorerName() {
        return state.explorerIdx === 0 ? 'data.dcr.pw' : 'dcrdata.org';
    }

    function addLog(lvl, msg) {
        var now = new Date();
        var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
        var ts = pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds());
        state.logs.unshift({ ts: ts, lvl: lvl, msg: msg });
        if (state.logs.length > 40) state.logs.pop();
    }

    function sha256Hex(buffer) {
        if (window.crypto && window.crypto.subtle) {
            return window.crypto.subtle.digest('SHA-256', buffer).then(function (digest) {
                var bytes = new Uint8Array(digest);
                var out = '';
                for (var i = 0; i < bytes.length; i++) {
                    out += bytes[i].toString(16).padStart(2, '0');
                }
                return out;
            });
        }
        // Fallback deterministic 64-hex hash if crypto.subtle unavailable
        var bytes = new Uint8Array(buffer);
        var h1 = 0x811c9dc5, h2 = 0x01000193, h3 = 0x9e3779b9, h4 = 0x85ebca6b;
        for (var j = 0; j < bytes.length; j++) {
            var b = bytes[j];
            h1 = Math.imul(h1 ^ b, 16777619) >>> 0;
            h2 = Math.imul(h2 ^ (b + j), 2246822519) >>> 0;
            h3 = Math.imul(h3 ^ (b * 3), 3266489917) >>> 0;
            h4 = Math.imul(h4 ^ (b + 7), 668265263) >>> 0;
        }
        var hex = '';
        var seeds = [h1, h2, h3, h4, h1 ^ h3, h2 ^ h4, h1 + h2, h3 + h4];
        for (var k = 0; k < seeds.length; k++) {
            hex += (seeds[k] >>> 0).toString(16).padStart(8, '0');
        }
        return Promise.resolve(hex);
    }

    function downloadFile(filename, content, mime) {
        var blob = new Blob([content], { type: mime || 'application/octet-stream' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }

    function renderQrSvg(uri) {
        var size = 25;
        var hash = 2166136261 >>> 0;
        for (var i = 0; i < uri.length; i++) {
            hash ^= uri.charCodeAt(i);
            hash = Math.imul(hash, 16777619) >>> 0;
        }
        function isFinder(r, c) {
            return (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);
        }
        function isFinderQuiet(r, c) {
            return (r < 8 && c < 8) || (r < 8 && c >= size - 8) || (r >= size - 8 && c < 8);
        }
        function finderFilled(r, c) {
            var lr = r >= size - 7 ? r - (size - 7) : r;
            var lc = c >= size - 7 ? c - (size - 7) : c;
            if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
            if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
            return false;
        }
        var rects = [];
        for (var r = 0; r < size; r++) {
            for (var c = 0; c < size; c++) {
                // Leave center 7x7 clear for KobanLogo medallion (EcLevel::H)
                if (r >= 9 && r <= 15 && c >= 9 && c <= 15) continue;
                var filled = false;
                if (isFinder(r, c)) {
                    filled = finderFilled(r, c);
                } else if (isFinderQuiet(r, c)) {
                    filled = false;
                } else if (r === 6 || c === 6) {
                    filled = (r + c) % 2 === 0;
                } else {
                    hash = (Math.imul(hash ^ (r * 37 + c * 17), 1103515245) + 12345) >>> 0;
                    filled = ((hash >>> 16) & 1) === 1;
                }
                if (filled) {
                    rects.push('<rect x="' + (c * 8 + 4) + '" y="' + (r * 8 + 4) + '" width="7.4" height="7.4" rx="1.4" fill="#090c12"/>');
                }
            }
        }
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 208 208" aria-label="Decred Receive QR code">' +
            '<rect width="208" height="208" fill="#ffffff"/>' +
            rects.join('') +
            '</svg>';
    }

    function parseDecredInput(raw) {
        var text = (raw || '').trim();
        if (!text) return null;
        if (/^decred:/i.test(text)) {
            var rest = text.slice(7);
            var qIdx = rest.indexOf('?');
            var addr = qIdx === -1 ? rest : rest.slice(0, qIdx);
            var qs = qIdx === -1 ? '' : rest.slice(qIdx + 1);
            var params = new URLSearchParams(qs);
            return {
                address: addr.trim(),
                amount: params.get('amount') || '',
                opReturn: params.get('op_return') || params.get('message') || ''
            };
        }
        if (/^[DTS][a-zA-Z0-9]{24,42}$/.test(text)) {
            return { address: text, amount: '', opReturn: '' };
        }
        return null;
    }

    /* ---- In-Window Frosted Toast with Hover-Pause & 3px Countdown ---- */
    var winToastRaf = null;
    var winToastDuration = 4200;
    var winToastRemaining = 0;
    var winToastLastTick = 0;
    var winToastHovered = false;

    function dismissWinToast() {
        if (winToastRaf) cancelAnimationFrame(winToastRaf);
        winToastRaf = null;
        winToastRemaining = 0;
        if (winToastEl) {
            winToastEl.classList.remove('show');
            winToastEl.setAttribute('aria-hidden', 'true');
        }
    }

    function tickWinToast(now) {
        if (!winToastLastTick) winToastLastTick = now;
        var dt = now - winToastLastTick;
        winToastLastTick = now;
        if (!winToastHovered) {
            winToastRemaining -= dt;
        }
        if (winToastRemaining <= 0) {
            dismissWinToast();
            return;
        }
        if (winToastBarEl) {
            var pct = Math.max(0, Math.min(100, (winToastRemaining / winToastDuration) * 100));
            winToastBarEl.style.transform = 'scaleX(' + (pct / 100).toFixed(4) + ')';
        }
        winToastRaf = requestAnimationFrame(tickWinToast);
    }

    function showWinToast(message, tone) {
        if (!winToastEl || !winToastMsgEl) return;
        var t = tone || 'mint';
        winToastMsgEl.textContent = message;
        winToastEl.classList.toggle('accent', t === 'accent');
        winToastEl.classList.toggle('danger', t === 'danger');
        if (winToastDotEl) winToastDotEl.className = 'k-win-toast-dot' + (t === 'mint' ? '' : ' ' + t);
        if (winToastBarEl) {
            winToastBarEl.className = 'k-win-toast-bar' + (t === 'mint' ? '' : ' ' + t);
            winToastBarEl.style.transform = 'scaleX(1)';
        }
        winToastEl.classList.add('show');
        winToastEl.setAttribute('aria-hidden', 'false');
        winToastRemaining = winToastDuration;
        winToastLastTick = 0;
        if (winToastRaf) cancelAnimationFrame(winToastRaf);
        winToastRaf = requestAnimationFrame(tickWinToast);
    }

    if (winToastEl) {
        winToastEl.addEventListener('mouseenter', function () { winToastHovered = true; });
        winToastEl.addEventListener('mouseleave', function () { winToastHovered = false; });
    }
    if (winToastCloseEl) winToastCloseEl.addEventListener('click', dismissWinToast);

    /* ---- SegmentedBar Animated Thumb Positioning ---- */
    function positionSegBars(container) {
        var root = container || winEl;
        root.querySelectorAll('.k-segbar').forEach(function (bar) {
            var thumb = bar.querySelector('.k-segbar-thumb');
            var active = bar.querySelector('.k-segbar-btn[aria-selected="true"]');
            if (!thumb || !active) return;
            var offsetLeft = active.offsetLeft - 3;
            thumb.style.width = active.offsetWidth + 'px';
            thumb.style.transform = 'translateX(' + offsetLeft + 'px)';
        });
    }

    /* ---- Shell & Chrome Sync ---- */
    function countOpenProposals() {
        return state.proposals.filter(function (p) { return p.status === 'Voting' && p.myVote === 'none'; }).length;
    }

    function countLiveTickets() {
        return state.tickets.filter(function (t) { return t.status === 'Live'; }).length;
    }

    function mixedPercent() {
        var total = state.mixedDcr + state.unmixedDcr;
        if (total <= 0) return 0;
        return Math.min(100, Math.round((state.mixedDcr / total) * 100));
    }

    function syncShellChrome() {
        var meta = state.launcherVisible
            ? { title: 'Wallet Launcher', aura: 'gold' }
            : (ROUTE_META[state.route] || ROUTE_META[0]);

        winEl.setAttribute('data-win-aura', meta.aura);
        winEl.classList.toggle('rail-collapsed', state.railCollapsed);
        winEl.classList.toggle('launcher-open', state.launcherVisible);

        if (launcherEl) launcherEl.hidden = !state.launcherVisible;
        if (shellEl) shellEl.hidden = state.launcherVisible;

        if (titleEl) titleEl.textContent = meta.title;
        if (railWalletNameEl) railWalletNameEl.textContent = state.walletName;

        // Rail route active state
        winEl.querySelectorAll('.rail-item[data-route]').forEach(function (btn) {
            var idx = parseInt(btn.getAttribute('data-route'), 10);
            btn.setAttribute('aria-selected', String(idx === state.route));
        });

        // Privacy live pulse dot
        if (railPrivacyDotEl) railPrivacyDotEl.hidden = !state.mixEnabled;

        // Governance open unvoted badge
        var openCount = countOpenProposals();
        if (govOpenBadgeEl) {
            govOpenBadgeEl.textContent = String(openCount);
            if (govOpenBadgeEl.parentElement) govOpenBadgeEl.parentElement.hidden = openCount <= 0;
        }

        // Balance eye button
        if (maskBtnEl) maskBtnEl.setAttribute('aria-pressed', String(state.hideBalances));
        if (maskEyeUseEl) maskEyeUseEl.setAttribute('href', state.hideBalances ? '#ico-eye-off' : '#ico-eye');

        // Lock / Hardware badge in top header
        if (lockBtnEl && lockIconUseEl && lockLabelEl) {
            if (state.hardwareDevice) {
                lockBtnEl.className = 'win-ctrl win-lock-pill hw-paired';
                lockBtnEl.setAttribute('aria-pressed', 'false');
                lockIconUseEl.setAttribute('href', '#ico-lock');
                lockLabelEl.textContent = state.hardwareDevice;
            } else if (state.locked) {
                lockBtnEl.className = 'win-ctrl win-lock-pill locked';
                lockBtnEl.setAttribute('aria-pressed', 'true');
                lockIconUseEl.setAttribute('href', '#ico-lock');
                lockLabelEl.textContent = 'Locked';
            } else {
                lockBtnEl.className = 'win-ctrl win-lock-pill';
                lockBtnEl.setAttribute('aria-pressed', 'false');
                lockIconUseEl.setAttribute('href', '#ico-unlock');
                lockLabelEl.textContent = 'Unlocked';
            }
        }

        // Rail bottom status pill & 2px sync hairline
        var syncNames = ['SPV', 'dcroxide', 'RPC'];
        var torPrefix = state.torMode === 1 ? 'Tor · ' : (state.torMode === 2 ? 'SOCKS5 · ' : '');
        var strictTag = state.strictPrivacy ? ' · Strict' : '';
        var statusLine = '';
        var pct = 100;
        var syncing = false;

        if (state.torBootstrapping) {
            statusLine = 'Arti Tor · Bootstrapping ' + state.torBootstrapPct + '%';
            pct = state.torBootstrapPct;
            syncing = true;
        } else if (state.rescanActive) {
            statusLine = 'Rescanning · ' + state.rescanPct + '%';
            pct = state.rescanPct;
            syncing = true;
        } else {
            var peers = state.syncMode === 2 ? 'TLS' : '8 peers';
            statusLine = torPrefix + syncNames[state.syncMode] + ' · ' + peers + ' · Synced' + strictTag;
        }

        if (railStatusTextEl) railStatusTextEl.textContent = statusLine;
        if (railStatusDotEl) {
            railStatusDotEl.className = 'rail-status-dot' + (syncing ? ' syncing' : '');
        }
        if (railSyncFillEl) {
            railSyncFillEl.style.width = pct + '%';
            railSyncFillEl.className = 'rail-sync-fill' + (syncing ? ' syncing' : '');
        }
    }

    /* ---- Lock Guard ---- */
    function requireUnlocked(actionFn) {
        if (!state.locked) {
            actionFn();
            return;
        }
        state.pendingUnlockAction = actionFn;
        openUnlockModal();
    }

    function openUnlockModal() {
        if (!unlockModalEl) return;
        unlockModalEl.hidden = false;
        if (unlockPassEl) {
            unlockPassEl.value = '';
            unlockPassEl.focus();
        }
    }

    function closeUnlockModal() {
        if (!unlockModalEl) return;
        unlockModalEl.hidden = true;
        state.pendingUnlockAction = null;
    }

    if (unlockCancelEl) unlockCancelEl.addEventListener('click', closeUnlockModal);
    if (unlockModalEl) {
        unlockModalEl.addEventListener('click', function (e) {
            if (e.target === unlockModalEl) closeUnlockModal();
        });
    }
    if (unlockFormEl) {
        unlockFormEl.addEventListener('submit', function (e) {
            e.preventDefault();
            var next = state.pendingUnlockAction;
            state.locked = false;
            state.pendingUnlockAction = null;
            unlockModalEl.hidden = true;
            addLog('INFO', 'koban-core: wallet unlocked in memory');
            showWinToast('Wallet unlocked', 'mint');
            render();
            if (typeof next === 'function') next();
        });
    }

    /* ---- Confirm Send Modal ---- */
    function openConfirmSendModal(txDraft) {
        state.confirmSendPending = txDraft;
        if (!confirmModalEl || !confirmCardEl) return;
        var fiatStr = state.strictPrivacy ? '' : '≈ $' + fmtNum(txDraft.amount * state.dcrUsdPrice, 2) + ' USD';
        confirmCardEl.innerHTML =
            '<div class="k-pad-24 k-vstack k-gap-16">' +
                '<div class="k-hstack k-between">' +
                    '<div class="k-vstack k-gap-4">' +
                        '<h4 id="kConfirmTitle" class="k-dialog-title">Confirm Transaction</h4>' +
                        '<span class="k-sub-text">Review destination and fee before signing and broadcasting.</span>' +
                    '</div>' +
                    '<span class="k-pill k-pill-accent">' + esc(txDraft.account) + '</span>' +
                '</div>' +
                '<div class="k-code-box k-vstack k-gap-8">' +
                    '<div class="k-hstack k-between"><span class="k-muted-text">Destination</span><span class="mono" style="color:var(--text-primary)">' + esc(shortHex(txDraft.to)) + '</span></div>' +
                    '<div class="k-hstack k-between"><span class="k-muted-text">Amount</span><span class="mono" style="color:var(--accent);font-weight:700">' + fmtNum(txDraft.amount, 4) + ' DCR ' + (fiatStr ? '(' + esc(fiatStr) + ')' : '') + '</span></div>' +
                    '<div class="k-hstack k-between"><span class="k-muted-text">Estimated Fee</span><span class="mono">' + fmtNum(txDraft.fee, 4) + ' DCR</span></div>' +
                    (txDraft.opReturn ? '<div class="k-hstack k-between"><span class="k-muted-text">OP_RETURN (0 DCR)</span><span class="mono" style="color:var(--accent-cobalt)">' + esc(txDraft.opReturn) + '</span></div>' : '') +
                    (state.hardwareDevice ? '<div class="k-hstack k-between"><span class="k-muted-text">Signer</span><span class="mono" style="color:var(--accent-mint)">' + esc(state.hardwareDevice) + ' (USB)</span></div>' : '') +
                '</div>' +
                '<div class="k-hstack k-end k-gap-10">' +
                    '<button type="button" class="k-btn k-btn-sm" data-confirm-action="cancel">Cancel</button>' +
                    '<button type="button" class="k-btn k-btn-accent k-btn-sm" data-confirm-action="broadcast">' +
                        (state.hardwareDevice ? 'Sign on ' + esc(state.hardwareDevice) : 'Sign & Broadcast') +
                    '</button>' +
                '</div>' +
            '</div>';
        confirmModalEl.hidden = false;
    }

    function closeConfirmSendModal() {
        state.confirmSendPending = null;
        if (confirmModalEl) confirmModalEl.hidden = true;
    }

    if (confirmModalEl) {
        confirmModalEl.addEventListener('click', function (e) {
            if (e.target === confirmModalEl) {
                closeConfirmSendModal();
                return;
            }
            var act = e.target.closest('[data-confirm-action]');
            if (!act) return;
            if (act.getAttribute('data-confirm-action') === 'cancel') {
                closeConfirmSendModal();
                return;
            }
            if (act.getAttribute('data-confirm-action') === 'broadcast' && state.confirmSendPending) {
                var d = state.confirmSendPending;
                closeConfirmSendModal();
                executeSend(d);
            }
        });
    }

    function executeSend(d) {
        var totalCost = d.amount + d.fee;
        state.spendable = Math.max(0, state.spendable - totalCost);
        if (d.account === 'mixed') {
            state.mixedDcr = Math.max(0, state.mixedDcr - totalCost);
        } else {
            state.unmixedDcr = Math.max(0, state.unmixedDcr - totalCost);
        }
        var accObj = state.accounts.find(function (a) { return a.name === d.account; });
        if (accObj) {
            accObj.spendable = Math.max(0, accObj.spendable - totalCost);
            accObj.total = Math.max(0, accObj.total - totalCost);
        }
        var fakeHash = (Date.now().toString(16) + '9f4b2c71a83e5d06c29a4f71b83e5d06c29a4f71b83e5d06').slice(0, 64);
        state.transactions.unshift({
            id: fakeHash,
            type: 'send',
            title: 'Sent',
            subtitle: shortHex(fakeHash) + ' → ' + shortHex(d.to),
            amount: -d.amount,
            fee: d.fee,
            status: 'Mempool (0 conf)',
            confirmations: 0,
            account: d.account,
            time: 'Just now',
            address: d.to,
            opReturn: d.opReturn
        });
        state.sendForm = { to: '', amount: '', opReturn: '', account: d.account };
        state.txSubTab = 0;
        state.selectedTxIdx = 0;
        addLog('INFO', 'koban-core: broadcast tx ' + shortHex(fakeHash) + ' (-' + fmtNum(d.amount, 4) + ' DCR)');
        showWinToast('Broadcast ' + fmtNum(d.amount, 4) + ' DCR to ' + shortHex(d.to), 'mint');
        render();
    }

    /* ============================================================
       View Renderers (9 Desktop Routes + Multi-Wallet Launcher)
       ============================================================ */

    function renderTxIcon(type) {
        if (type === 'receive') return '<span class="tx-ico tx-ico-mint"><svg aria-hidden="true"><use href="#ico-arrow-down-left"/></svg></span>';
        if (type === 'send') return '<span class="tx-ico tx-ico-danger"><svg aria-hidden="true"><use href="#ico-arrow-up-right"/></svg></span>';
        if (type === 'mix') return '<span class="tx-ico tx-ico-mint"><svg aria-hidden="true"><use href="#ico-shuffle"/></svg></span>';
        if (type === 'ticket') return '<span class="tx-ico tx-ico-neutral"><svg aria-hidden="true"><use href="#ico-ticket"/></svg></span>';
        return '<span class="tx-ico tx-ico-accent"><svg aria-hidden="true"><use href="#ico-ticket"/></svg></span>';
    }

    function renderTxAmt(tx) {
        if (state.hideBalances) return '<span class="tx-amt tabular tx-neutral">••••</span>';
        if (tx.type === 'mix') {
            var vol = tx.amount > 0 ? tx.amount : 32.00;
            return '<span class="tx-amt tabular tx-pos">CoinJoin · ' + fmtNum(vol, 2) + ' DCR</span>';
        }
        if (tx.type === 'vote') return '<span class="tx-amt tabular tx-gold">+' + fmtNum(tx.amount, 4) + ' DCR</span>';
        if (tx.type === 'receive') return '<span class="tx-amt tabular tx-pos">+' + fmtNum(tx.amount, 4) + ' DCR</span>';
        if (tx.type === 'send') return '<span class="tx-amt tabular tx-neg">' + fmtNum(tx.amount, 4) + ' DCR</span>';
        return '<span class="tx-amt tabular tx-neutral">' + fmtNum(tx.amount, 4) + ' DCR</span>';
    }

    /* ---- Route 0: Overview ---- */
    function renderOverview() {
        var total = totalBalance();
        var spPct = total > 0 ? (state.spendable / total) * 100 : 0;
        var stPct = total > 0 ? (state.staked / total) * 100 : 0;
        var mxPct = total > 0 ? (state.mixing / total) * 100 : 0;
        var privPct = mixedPercent();
        var ringCirc = 97.4;
        var ringOffset = (ringCirc * (1 - privPct / 100)).toFixed(1);
        var liveTickets = countLiveTickets();
        var openGov = countOpenProposals();
        var fiatLine = state.strictPrivacy
            ? '<div class="balance-fiat">Fiat rate hidden (Strict Privacy Mode)</div>'
            : '<div class="balance-fiat tabular">' + maskedOr('≈ $' + fmtNum(total * state.dcrUsdPrice, 2) + ' USD', '≈ $•••••• USD') + '</div>';

        var recentRows = state.transactions.slice(0, 4).map(function (tx, idx) {
            return '<div class="tx-row clickable" data-open-tx="' + idx + '">' +
                renderTxIcon(tx.type) +
                '<div class="tx-info">' +
                    '<span class="tx-title">' + esc(tx.title) + '</span>' +
                    '<span class="tx-meta">' + esc(tx.subtitle) + '</span>' +
                '</div>' +
                renderTxAmt(tx) +
            '</div>';
        }).join('');

        var series = REWARD_SERIES[state.rewardRangeIdx] || REWARD_SERIES[1];
        var chartSvg = buildRewardChartHtml(series);

        return '' +
            '<div class="k-card gold-accent">' +
                '<img class="k-watermark" src="assets/images/koban-watermark.svg" alt="" width="210" height="252" aria-hidden="true">' +
                '<div class="k-pad-24 k-vstack k-gap-16">' +
                    '<div class="balance-top">' +
                        '<div>' +
                            '<div class="balance-label">Total Balance</div>' +
                            splitBalanceHtml(total, 'k-split-lg', 4) +
                            fiatLine +
                        '</div>' +
                        '<div class="balance-actions">' +
                            '<button type="button" class="k-btn k-btn-accent" data-overview-act="send">Send</button>' +
                            '<button type="button" class="k-btn" data-overview-act="receive">Receive</button>' +
                            '<button type="button" class="k-btn" data-overview-act="stake">Buy Tickets</button>' +
                        '</div>' +
                    '</div>' +
                    '<div class="k-alloc-bar" aria-label="Balance allocation">' +
                        '<span class="bar-seg bar-spendable" style="width:' + spPct.toFixed(1) + '%"></span>' +
                        '<span class="bar-seg bar-staked" style="width:' + stPct.toFixed(1) + '%"></span>' +
                        '<span class="bar-seg bar-mixing" style="width:' + Math.max(1.2, mxPct).toFixed(1) + '%"></span>' +
                    '</div>' +
                    '<div class="balance-legend">' +
                        '<div class="legend-item">' +
                            '<span class="legend-label"><span class="legend-dot dot-mint"></span>Spendable</span>' +
                            '<span class="legend-val tabular">' + maskedOr(fmtNum(state.spendable, 2), '••••') + '<span class="dcr">DCR</span></span>' +
                        '</div>' +
                        '<div class="legend-item">' +
                            '<span class="legend-label"><span class="legend-dot dot-accent"></span>Staked</span>' +
                            '<span class="legend-val tabular">' + maskedOr(fmtNum(state.staked, 2), '••••') + '<span class="dcr">DCR</span></span>' +
                        '</div>' +
                        '<div class="legend-item">' +
                            '<span class="legend-label"><span class="legend-dot dot-cobalt"></span>Mixing</span>' +
                            '<span class="legend-val tabular">' + maskedOr(fmtNum(state.mixing, 2), '••••') + '<span class="dcr">DCR</span></span>' +
                        '</div>' +
                    '</div>' +
                '</div>' +
            '</div>' +

            '<div class="k-grid-3">' +
                '<button type="button" class="k-card k-card-clickable k-pad-16 k-vstack k-gap-10" data-nav-route="2">' +
                    '<div class="k-hstack k-between">' +
                        '<span class="k-sub-text">StakeShuffle Privacy</span>' +
                        '<span class="k-pill ' + (state.mixEnabled ? 'k-pill-mint' : 'k-pill-neutral') + '">' +
                            (state.mixEnabled ? '<span class="k-pill-dot"></span>Mixing' : 'Paused') +
                        '</span>' +
                    '</div>' +
                    '<div class="k-hstack k-between">' +
                        '<div>' +
                            '<div class="telemetry-big tabular">' + privPct + '% Mixed</div>' +
                            '<div class="k-muted-text tabular">Epoch #' + state.mixEpoch.toLocaleString('en-US') + '</div>' +
                        '</div>' +
                        '<svg class="ring-gauge" viewBox="0 0 38 38" aria-hidden="true">' +
                            '<circle class="ring-track" cx="19" cy="19" r="15.5"/>' +
                            '<circle class="ring-fill" cx="19" cy="19" r="15.5" stroke-dasharray="97.4" stroke-dashoffset="' + ringOffset + '"/>' +
                        '</svg>' +
                    '</div>' +
                '</button>' +

                '<button type="button" class="k-card k-card-clickable k-pad-16 k-vstack k-gap-10" data-nav-route="3">' +
                    '<div class="k-hstack k-between">' +
                        '<span class="k-sub-text">PoS Staking</span>' +
                        '<span class="k-pill ' + (state.autoStake ? 'k-pill-accent' : 'k-pill-neutral') + '">' +
                            (state.autoStake ? 'Auto-Stake' : 'Manual') +
                        '</span>' +
                    '</div>' +
                    '<div>' +
                        '<div class="telemetry-big tabular">' + liveTickets + ' Live Tickets</div>' +
                        '<div class="k-muted-text tabular">' + esc(state.activeVsp) + ' · ~6.8% APY</div>' +
                    '</div>' +
                '</button>' +

                '<button type="button" class="k-card k-card-clickable k-pad-16 k-vstack k-gap-10" data-nav-route="4">' +
                    '<div class="k-hstack k-between">' +
                        '<span class="k-sub-text">Governance</span>' +
                        '<span class="k-pill ' + (openGov > 0 ? 'k-pill-cobalt' : 'k-pill-mint') + '">' +
                            (openGov > 0 ? openGov + ' Open' : 'All Voted') +
                        '</span>' +
                    '</div>' +
                    '<div>' +
                        '<div class="telemetry-big tabular">' + liveTickets + ' Eligible Votes</div>' +
                        '<div class="k-muted-text">Politeia · DCP · TSpend</div>' +
                    '</div>' +
                '</button>' +
            '</div>' +

            '<div class="k-split-58-42">' +
                '<div class="k-card k-pad-20 k-vstack k-gap-12">' +
                    '<div class="k-hstack k-between">' +
                        '<span class="k-sec-title">Recent Activity</span>' +
                        '<button type="button" class="k-btn k-btn-ghost k-btn-sm" data-nav-route="1">View All →</button>' +
                    '</div>' +
                    '<div class="k-vstack k-gap-4">' + recentRows + '</div>' +
                '</div>' +

                '<div class="k-card k-pad-20 k-vstack k-gap-8">' +
                    '<div class="k-hstack k-between k-wrap k-gap-8">' +
                        '<span class="k-sec-title">Staking Rewards</span>' +
                        '<div class="k-segbar k-segbar-sm" role="tablist" aria-label="Reward range">' +
                            '<span class="k-segbar-thumb"></span>' +
                            REWARD_SERIES.map(function (s, i) {
                                return '<button type="button" class="k-segbar-btn" role="tab" data-reward-range="' + i + '" aria-selected="' + (i === state.rewardRangeIdx) + '">' + s.key + '</button>';
                            }).join('') +
                        '</div>' +
                    '</div>' +
                    '<div class="chart-headline tabular">' + maskedOr(series.headline, '+••.•• DCR') + '</div>' +
                    chartSvg +
                '</div>' +
            '</div>';
    }

    function buildRewardChartHtml(series) {
        var pts = series.points;
        var w = 360, h = 132, padX = 12, padTop = 18, padBot = 14;
        var maxV = Math.max.apply(null, pts.map(function (p) { return p.v; }).concat([1]));
        var coords = pts.map(function (p, i) {
            var x = padX + (i / (pts.length - 1)) * (w - padX * 2);
            var y = padTop + (1 - p.v / maxV) * (h - padTop - padBot);
            return { x: x, y: y, d: p.d, v: p.v };
        });

        // Smooth cubic Bezier path (mirrors overview.slint spline curve)
        var lineD = 'M' + coords[0].x.toFixed(1) + ',' + coords[0].y.toFixed(1);
        for (var i = 0; i < coords.length - 1; i++) {
            var p0 = coords[i];
            var p1 = coords[i + 1];
            var cx = ((p0.x + p1.x) / 2).toFixed(1);
            lineD += ' C' + cx + ',' + p0.y.toFixed(1) + ' ' + cx + ',' + p1.y.toFixed(1) + ' ' + p1.x.toFixed(1) + ',' + p1.y.toFixed(1);
        }
        var areaD = lineD + ' L' + coords[coords.length - 1].x.toFixed(1) + ',' + (h - padBot) + ' L' + coords[0].x.toFixed(1) + ',' + (h - padBot) + ' Z';
        var hi = Math.max(0, Math.min(coords.length - 1, state.hoveredChartIdx));
        var pt = coords[hi];
        var leftPct = Math.max(14, Math.min(86, (pt.x / w) * 100));
        var topPct = Math.max(18, (pt.y / h) * 100);

        return '<div class="chart-wrap" id="kRewardChartWrap">' +
            '<div class="chart-tooltip-pill" id="kChartTooltip" style="left:' + leftPct.toFixed(1) + '%;top:' + topPct.toFixed(1) + '%">' +
                '<span class="chart-tooltip-val tabular">' + maskedOr('+' + fmtNum(pt.v, 2) + ' DCR', '+••.•• DCR') + '</span>' +
                '<span class="chart-tooltip-date">' + esc(pt.d) + '</span>' +
            '</div>' +
            '<svg class="reward-svg" id="kRewardSvg" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">' +
                '<defs>' +
                    '<linearGradient id="kChartAreaGrad" x1="0" y1="0" x2="0" y2="1">' +
                        '<stop offset="0%" stop-color="var(--accent)" stop-opacity="0.72"/>' +
                        '<stop offset="100%" stop-color="var(--accent)" stop-opacity="0"/>' +
                    '</linearGradient>' +
                '</defs>' +
                '<line class="chart-grid-line" x1="' + padX + '" y1="28" x2="' + (w - padX) + '" y2="28"/>' +
                '<line class="chart-grid-line" x1="' + padX + '" y1="72" x2="' + (w - padX) + '" y2="72"/>' +
                '<line class="chart-grid-line" x1="' + padX + '" y1="118" x2="' + (w - padX) + '" y2="118"/>' +
                '<path class="chart-area" fill="url(#kChartAreaGrad)" d="' + areaD + '"/>' +
                '<path class="chart-line" d="' + lineD + '"/>' +
                '<line class="chart-crosshair" id="kChartCross" x1="' + pt.x.toFixed(1) + '" y1="12" x2="' + pt.x.toFixed(1) + '" y2="118"/>' +
                '<circle class="chart-bead-halo" id="kChartHalo" cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="9"/>' +
                '<circle class="chart-bead" id="kChartBead" cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="4.5"/>' +
            '</svg>' +
            '<div class="chart-axis"><span>' + esc(series.start) + '</span><span>Cumulative PoS Rewards</span><span>Now</span></div>' +
        '</div>';
    }

    /* ---- Route 1: Transactions (Activity | Send DCR | Receive DCR) ---- */
    function renderTransactions() {
        var subTabs = ['Activity', 'Send DCR', 'Receive DCR'];
        var headerBar =
            '<div class="k-hstack k-between k-wrap k-gap-12">' +
                '<div class="k-segbar" role="tablist" aria-label="Transactions mode">' +
                    '<span class="k-segbar-thumb"></span>' +
                    subTabs.map(function (lbl, i) {
                        return '<button type="button" class="k-segbar-btn" role="tab" data-tx-subtab="' + i + '" aria-selected="' + (i === state.txSubTab) + '">' + lbl + '</button>';
                    }).join('') +
                '</div>' +
                '<span class="k-muted-text tabular">Spendable: <strong style="color:var(--text-primary)">' + maskedOr(fmtNum(state.spendable, 4) + ' DCR', '•••• DCR') + '</strong></span>' +
            '</div>';

        if (state.txSubTab === 0) {
            var filters = [
                { k: 'all', lbl: 'All' },
                { k: 'receive', lbl: 'Received' },
                { k: 'send', lbl: 'Sent' },
                { k: 'mix', lbl: 'Mixed' },
                { k: 'staking', lbl: 'Staking' }
            ];
            var q = state.txSearch.trim().toLowerCase();
            var rows = state.transactions.map(function (tx, origIdx) { return { tx: tx, origIdx: origIdx }; }).filter(function (entry) {
                var t = entry.tx;
                if (state.txFilter === 'staking' && t.type !== 'vote' && t.type !== 'ticket') return false;
                if (state.txFilter !== 'all' && state.txFilter !== 'staking' && t.type !== state.txFilter) return false;
                if (q && (t.title + ' ' + t.subtitle + ' ' + t.id + ' ' + t.address + ' ' + t.account).toLowerCase().indexOf(q) === -1) return false;
                return true;
            });

            var drawerHtml = '';
            if (state.selectedTxIdx >= 0 && state.transactions[state.selectedTxIdx]) {
                var sel = state.transactions[state.selectedTxIdx];
                drawerHtml =
                    '<div class="k-card gold-accent k-pad-20 k-vstack k-gap-12">' +
                        '<div class="k-hstack k-between k-wrap k-gap-8">' +
                            '<div class="k-hstack k-gap-10">' +
                                renderTxIcon(sel.type) +
                                '<div class="k-vstack k-gap-4">' +
                                    '<span class="k-sec-title">' + esc(sel.title) + '</span>' +
                                    '<span class="k-muted-text">' + esc(sel.status) + ' · ' + sel.confirmations + ' confirmations · Account: ' + esc(sel.account) + '</span>' +
                                '</div>' +
                            '</div>' +
                            '<div class="k-hstack k-gap-8">' +
                                '<button type="button" class="k-btn k-btn-sm" data-copy-demo="' + esc(sel.id) + '" data-copy-label="Transaction ID copied">Copy TxID</button>' +
                                (!state.strictPrivacy
                                    ? '<a class="k-btn k-btn-sm" href="' + explorerBase() + '/tx/' + esc(sel.id) + '" target="_blank" rel="noopener">Open on ' + esc(explorerName()) + '</a>'
                                    : '<span class="k-pill k-pill-neutral">Explorer hidden (Strict)</span>') +
                                '<button type="button" class="k-btn k-btn-ghost k-btn-sm" data-close-tx-drawer>Close</button>' +
                            '</div>' +
                        '</div>' +
                        '<div class="k-code-box k-vstack k-gap-6">' +
                            '<div><span class="k-muted-text">TxID: </span>' + esc(sel.id) + '</div>' +
                            '<div><span class="k-muted-text">Address: </span>' + esc(sel.address) + '</div>' +
                            '<div><span class="k-muted-text">Amount: </span>' + renderTxAmt(sel) + ' &nbsp;·&nbsp; <span class="k-muted-text">Fee: </span>' + fmtNum(sel.fee, 4) + ' DCR' + (sel.opReturn ? ' &nbsp;·&nbsp; <span class="k-muted-text">OP_RETURN: </span>' + esc(sel.opReturn) : '') + '</div>' +
                        '</div>' +
                    '</div>';
            }

            return headerBar +
                '<div class="k-hstack k-between k-wrap k-gap-10">' +
                    '<div class="k-hstack k-wrap k-gap-6">' +
                        filters.map(function (f) {
                            return '<button type="button" class="k-chip" data-tx-filter="' + f.k + '" aria-pressed="' + (state.txFilter === f.k) + '">' + f.lbl + '</button>';
                        }).join('') +
                    '</div>' +
                    '<input type="search" class="k-input mono" style="max-width:270px" id="kTxSearchInput" value="' + esc(state.txSearch) + '" placeholder="Filter txid, address, account...">' +
                '</div>' +
                drawerHtml +
                '<div class="k-card">' +
                    '<div class="k-table-wrap">' +
                        '<table class="k-table">' +
                            '<thead><tr><th>Type</th><th>Details</th><th>Account</th><th>Status</th><th style="text-align:right">Amount</th></tr></thead>' +
                            '<tbody>' +
                                (rows.length ? rows.map(function (entry) {
                                    var t = entry.tx;
                                    var isSel = entry.origIdx === state.selectedTxIdx;
                                    return '<tr class="clickable' + (isSel ? ' selected' : '') + '" data-select-tx="' + entry.origIdx + '">' +
                                        '<td><div class="k-hstack k-gap-10">' + renderTxIcon(t.type) + '<span style="color:var(--text-primary);font-weight:600;white-space:nowrap">' + esc(t.title) + '</span></div></td>' +
                                        '<td><span class="mono" style="font-size:11.5px">' + esc(t.subtitle) + '</span><br><span class="k-muted-text">' + esc(t.time) + '</span></td>' +
                                        '<td><span class="k-pill k-pill-neutral">' + esc(t.account) + '</span></td>' +
                                        '<td><span class="k-pill ' + (t.confirmations > 0 ? 'k-pill-mint' : 'k-pill-accent') + '">' + esc(t.status) + '</span></td>' +
                                        '<td style="text-align:right">' + renderTxAmt(t) + '</td>' +
                                    '</tr>';
                                }).join('') : '<tr><td colspan="5" style="text-align:center;padding:24px">No matching transactions.</td></tr>') +
                            '</tbody>' +
                        '</table>' +
                    '</div>' +
                '</div>';
        }

        if (state.txSubTab === 1) {
            var amtNum = parseFloat(state.sendForm.amount) || 0;
            var estFee = state.sendForm.opReturn.trim() ? 0.0005 : 0.0003;
            var accOptions = state.accounts.map(function (a) {
                return '<option value="' + esc(a.name) + '"' + (state.sendForm.account === a.name ? ' selected' : '') + '>' +
                    esc(a.name) + ' (#' + a.index + ' · ' + maskedOr(fmtNum(a.spendable, 2) + ' DCR', '•••• DCR') + ')</option>';
            }).join('');

            return headerBar +
                '<div class="k-card gold-accent k-pad-24 k-vstack k-gap-16">' +
                    '<div class="k-hstack k-between k-wrap k-gap-8">' +
                        '<div class="k-vstack k-gap-4">' +
                            '<span class="k-sec-title">Send Decred (DCR)</span>' +
                            '<span class="k-sub-text">Paste a mainnet address or a <code>decred:</code> payment URI (auto-parses amount &amp; <code>OP_RETURN</code>).</span>' +
                        '</div>' +
                        '<button type="button" class="k-btn k-btn-sm" data-fill-demo-uri>Paste Demo Bridge URI</button>' +
                    '</div>' +
                    '<div class="k-grid-2">' +
                        '<div>' +
                            '<label class="k-field-label" for="kSendAccount">Source Account</label>' +
                            '<select class="k-select" id="kSendAccount">' + accOptions + '</select>' +
                        '</div>' +
                        '<div>' +
                            '<label class="k-field-label" for="kSendAmount">Amount (DCR)</label>' +
                            '<div class="k-hstack k-gap-8">' +
                                '<input type="text" class="k-input mono" id="kSendAmount" value="' + esc(state.sendForm.amount) + '" placeholder="0.0000">' +
                                '<button type="button" class="k-btn k-btn-sm" data-send-max>Max</button>' +
                            '</div>' +
                        '</div>' +
                    '</div>' +
                    '<div>' +
                        '<label class="k-field-label" for="kSendTo">Recipient Address or decred: URI</label>' +
                        '<input type="text" class="k-input mono" id="kSendTo" value="' + esc(state.sendForm.to) + '" placeholder="Ds... or decred:Ds...?amount=25&op_return=rosen:..."> ' +
                    '</div>' +
                    '<div>' +
                        '<label class="k-field-label" for="kSendOpReturn">Optional OP_RETURN Memo (0-DCR data output, max 80 bytes)</label>' +
                        '<input type="text" class="k-input mono" id="kSendOpReturn" value="' + esc(state.sendForm.opReturn) + '" placeholder="Optional hex or UTF-8 bridge payload">' +
                    '</div>' +
                    '<div class="k-setting-row">' +
                        '<div class="k-vstack k-gap-4">' +
                            '<span style="font-size:12.5px;font-weight:600;color:var(--text-primary)">Estimated Network Fee: <span class="mono" style="color:var(--accent)">' + fmtNum(estFee, 4) + ' DCR</span></span>' +
                            '<span class="k-muted-text">' + (amtNum > 0 && !state.strictPrivacy ? 'Total ≈ $' + fmtNum((amtNum + estFee) * state.dcrUsdPrice, 2) + ' USD' : 'Single-input coin selection · Mixed outputs preferred') + '</span>' +
                        '</div>' +
                        '<button type="button" class="k-btn k-btn-accent" data-review-send>Review &amp; Send</button>' +
                    '</div>' +
                '</div>';
        }

        // Sub-tab 2: Receive DCR
        var addr = RECEIVE_ADDRESSES[state.receiveIdx % RECEIVE_ADDRESSES.length];
        var amtClean = state.receiveAmount.trim();
        var uri = 'decred:' + addr + (amtClean ? '?amount=' + encodeURIComponent(amtClean) : '');
        var qrSvg = renderQrSvg(uri);
        var logoSrc = site.getLogoSrc ? site.getLogoSrc() : 'assets/images/koban-logo.svg';
        var recvAccounts = state.accounts.filter(function (a) { return a.role !== 'Mix Target'; });
        var recvAcc = recvAccounts.find(function (a) { return a.name === state.receiveAccount; }) ||
            recvAccounts.find(function (a) { return a.role === 'Mix Source'; }) ||
            recvAccounts[0] ||
            state.accounts[0];
        var recvName = recvAcc ? recvAcc.name : 'unmixed';
        var recvIdxNum = recvAcc ? recvAcc.index : 2;
        state.receiveAccount = recvName;

        return headerBar +
            '<div class="k-card gold-accent k-pad-24">' +
                '<div class="k-hstack k-align-start k-wrap k-gap-24">' +
                    '<div class="k-qr-tile">' +
                        qrSvg +
                        '<div class="k-qr-medallion"><img src="' + esc(logoSrc) + '" data-koban-logo alt="" width="34" height="40"></div>' +
                    '</div>' +
                    '<div class="k-vstack k-gap-14 k-grow">' +
                        '<div class="k-vstack k-gap-4">' +
                            '<div class="k-hstack k-gap-8"><span class="k-sec-title">Receive Decred</span><span class="k-pill k-pill-mint">EcLevel::H Branded QR</span></div>' +
                            '<span class="k-sub-text">Fresh HD address derived from <code>m/44\'/42\'/' + recvIdxNum + '\'/0/' + (14 + state.receiveIdx) + '</code> · Incoming DCR enters <code>' + esc(recvName) + '</code> for automatic StakeShuffle mixing.</span>' +
                        '</div>' +
                        '<div class="k-code-box">' + esc(uri) + '</div>' +
                        '<div class="k-grid-2">' +
                            '<div>' +
                                '<label class="k-field-label" for="kRecvAccount">Receive Account</label>' +
                                '<select class="k-select" id="kRecvAccount">' +
                                    recvAccounts.map(function (a) {
                                        return '<option value="' + esc(a.name) + '"' + (recvName === a.name ? ' selected' : '') + '>' + esc(a.name) + ' (#' + a.index + ')</option>';
                                    }).join('') +
                                '</select>' +
                            '</div>' +
                            '<div>' +
                                '<label class="k-field-label" for="kRecvAmount">Request Amount (Optional DCR)</label>' +
                                '<input type="text" class="k-input mono" id="kRecvAmount" value="' + esc(state.receiveAmount) + '" placeholder="e.g. 25.0">' +
                            '</div>' +
                        '</div>' +
                        '<div class="k-hstack k-wrap k-gap-8">' +
                            '<button type="button" class="k-btn k-btn-accent k-btn-sm" data-copy-demo="' + esc(uri) + '" data-copy-label="Payment URI copied">Copy URI</button>' +
                            '<button type="button" class="k-btn k-btn-sm" data-copy-demo="' + esc(addr) + '" data-copy-label="Receive address copied">Copy Address</button>' +
                            '<button type="button" class="k-btn k-btn-sm" data-rotate-receive>New Address</button>' +
                            '<button type="button" class="k-btn k-btn-sm" data-save-qr>Save QR…</button>' +
                        '</div>' +
                    '</div>' +
                '</div>' +
            '</div>';
    }

    /* ---- Route 2: Privacy · StakeShuffle ---- */
    function renderPrivacy() {
        var pct = mixedPercent();
        var circ = 339.3;
        var offset = (circ * (1 - pct / 100)).toFixed(1);

        return '' +
            '<div class="k-split-46-54">' +
                '<div class="k-card mint-accent k-pad-20 k-vstack k-gap-16">' +
                    '<div class="k-hstack k-between">' +
                        '<span class="k-sec-title">StakeShuffle Anonymity</span>' +
                        '<span class="k-pill ' + (state.mixEnabled ? 'k-pill-mint' : 'k-pill-neutral') + '">' +
                            (state.mixEnabled ? '<span class="k-pill-dot"></span>Active' : 'Paused') +
                        '</span>' +
                    '</div>' +
                    '<div class="k-hstack k-gap-18 k-wrap">' +
                        '<div class="k-priv-ring-wrap">' +
                            '<svg viewBox="0 0 132 132" aria-hidden="true">' +
                                '<circle class="ring-track" cx="66" cy="66" r="54" stroke-width="8"/>' +
                                '<circle class="ring-fill" cx="66" cy="66" r="54" stroke-width="8" stroke-dasharray="339.3" stroke-dashoffset="' + offset + '"/>' +
                            '</svg>' +
                            '<div class="k-priv-ring-center">' +
                                '<span class="k-priv-ring-pct tabular">' + pct + '%</span>' +
                                '<span class="k-priv-ring-lbl">PRIVATE</span>' +
                            '</div>' +
                        '</div>' +
                        '<div class="k-vstack k-gap-10 k-grow">' +
                            '<div><div class="k-muted-text">Mixed Account (#1)</div><div class="mono" style="font-size:15px;font-weight:700;color:var(--accent-mint)">' + maskedOr(fmtNum(state.mixedDcr, 2) + ' DCR', '•••• DCR') + '</div></div>' +
                            '<div><div class="k-muted-text">Unmixed Account (#2)</div><div class="mono" style="font-size:15px;font-weight:700;color:var(--text-primary)">' + maskedOr(fmtNum(state.unmixedDcr, 2) + ' DCR', '•••• DCR') + '</div></div>' +
                            '<div><div class="k-muted-text">In Current Epoch</div><div class="mono" style="font-size:13px;color:var(--accent-cobalt)">' + maskedOr(fmtNum(state.mixing, 2) + ' DCR', '•••• DCR') + ' · #' + state.mixEpoch.toLocaleString('en-US') + '</div></div>' +
                        '</div>' +
                    '</div>' +
                    '<div class="k-hstack k-gap-8">' +
                        '<button type="button" class="k-btn ' + (state.mixEnabled ? 'k-btn-danger' : 'k-btn-mint') + ' k-grow" data-toggle-mix>' +
                            (state.mixEnabled ? 'Stop Mixing' : 'Mix Now') +
                        '</button>' +
                        '<button type="button" class="k-btn" data-advance-mix>Advance Epoch Stage →</button>' +
                    '</div>' +
                '</div>' +

                '<div class="k-card k-pad-20 k-vstack k-gap-12">' +
                    '<span class="k-sec-title">Automation Rules</span>' +
                    '<div class="k-setting-row">' +
                        '<div><div style="font-size:12.5px;font-weight:600;color:var(--text-primary)">Auto-Mix Change Outputs</div><div class="k-muted-text">Route spend change into <code>unmixed</code> for next CoinJoin epoch</div></div>' +
                        '<button type="button" class="k-toggle mint" role="switch" aria-checked="' + state.autoMixChange + '" data-priv-toggle="autoMixChange"></button>' +
                    '</div>' +
                    '<div class="k-setting-row">' +
                        '<div><div style="font-size:12.5px;font-weight:600;color:var(--text-primary)">Auto-Mix Unmixed Inflows</div><div class="k-muted-text">Queue new deposits automatically once confirmed</div></div>' +
                        '<button type="button" class="k-toggle mint" role="switch" aria-checked="' + state.autoMixUnmixed + '" data-priv-toggle="autoMixUnmixed"></button>' +
                    '</div>' +
                    '<div class="k-setting-row">' +
                        '<div><div style="font-size:12.5px;font-weight:600;color:var(--text-primary)">Target Mixed Ratio</div><div class="k-muted-text">Stop automatic mixing once wallet reaches target</div></div>' +
                        '<div class="k-stepper" role="group" aria-label="Target mixed ratio">' +
                            '<button type="button" class="k-stepper-btn" data-mix-target="-5" aria-label="Decrease target mixed ratio"' + (state.mixTargetPct <= 50 ? ' disabled' : '') + '>' +
                                '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><line x1="2.5" y1="6" x2="9.5" y2="6"/></svg>' +
                            '</button>' +
                            '<span class="k-stepper-val tabular">' + state.mixTargetPct + '%</span>' +
                            '<button type="button" class="k-stepper-btn" data-mix-target="5" aria-label="Increase target mixed ratio"' + (state.mixTargetPct >= 100 ? ' disabled' : '') + '>' +
                                '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><line x1="6" y1="2.5" x2="6" y2="9.5"/><line x1="2.5" y1="6" x2="9.5" y2="6"/></svg>' +
                            '</button>' +
                        '</div>' +
                    '</div>' +
                '</div>' +
            '</div>' +

            '<div class="k-card k-pad-20 k-vstack k-gap-12">' +
                '<div class="k-hstack k-between k-wrap k-gap-8">' +
                    '<div class="k-vstack k-gap-4">' +
                        '<span class="k-sec-title">P2P CoinJoin Epoch Pipeline</span>' +
                        '<span class="k-muted-text">Decentralized DiceMix / StakeShuffle via <code>purse-mixclient</code> · Epoch #' + state.mixEpoch.toLocaleString('en-US') + '</span>' +
                    '</div>' +
                    '<span class="k-pill k-pill-mint">Stage ' + (state.mixStage + 1) + ' of 4</span>' +
                '</div>' +
                '<div class="k-epoch-steps">' +
                    EPOCH_STAGES.map(function (st, idx) {
                        var cls = idx < state.mixStage ? 'done' : (idx === state.mixStage ? 'active' : '');
                        return '<div class="k-epoch-step ' + cls + '">' +
                            '<span class="k-epoch-num">' + (idx < state.mixStage ? '✓' : st.num) + '</span>' +
                            '<span class="k-epoch-name">' + st.name + '</span>' +
                            '<span class="k-epoch-desc">' + st.desc + '</span>' +
                        '</div>';
                    }).join('') +
                '</div>' +
            '</div>' +

            '<div class="k-card">' +
                '<div class="k-pad-16 k-hstack k-between"><span class="k-sec-title">Recent Mix History</span><span class="k-muted-text">' + state.mixHistory.length + ' settled epochs</span></div>' +
                '<div class="k-table-wrap">' +
                    '<table class="k-table">' +
                        '<thead><tr><th>Epoch</th><th>Peers</th><th>Mixed Output</th><th>Fee</th><th>TxID</th></tr></thead>' +
                        '<tbody>' +
                            state.mixHistory.map(function (m) {
                                return '<tr>' +
                                    '<td class="mono" style="color:var(--text-primary);font-weight:600">' + esc(m.epoch) + '<br><span class="k-muted-text">' + esc(m.time) + '</span></td>' +
                                    '<td class="mono">' + m.peers + ' peers</td>' +
                                    '<td class="mono" style="color:var(--accent-mint);font-weight:600">' + maskedOr(esc(m.amount), '•••• DCR') + '</td>' +
                                    '<td class="mono">' + esc(m.fee) + ' DCR</td>' +
                                    '<td class="mono">' + esc(m.tx) + '</td>' +
                                '</tr>';
                            }).join('') +
                        '</tbody>' +
                    '</table>' +
                '</div>' +
            '</div>';
    }

    /* ---- Route 3: Staking ---- */
    function renderStaking() {
        var liveCount = countLiveTickets();
        var filteredTickets = state.tickets.filter(function (t) {
            return state.ticketFilter === 'all' || t.status.toLowerCase() === state.ticketFilter;
        });

        var vspDrawer = !state.showVspPicker ? '' :
            '<div class="k-card k-pad-20 k-vstack k-gap-12">' +
                '<div class="k-hstack k-between k-wrap k-gap-8">' +
                    '<div class="k-vstack k-gap-4">' +
                        '<span class="k-sec-title">VSP Directory</span>' +
                        '<span class="k-muted-text">Scored by fee, live voting share, and missed-vote reliability</span>' +
                    '</div>' +
                    '<div class="k-hstack k-gap-8">' +
                        '<button type="button" class="k-btn k-btn-sm" data-use-auto-vsp>Use Auto-VSP</button>' +
                        '<button type="button" class="k-btn k-btn-ghost k-btn-sm" data-toggle-vsp-picker>Close</button>' +
                    '</div>' +
                '</div>' +
                '<div class="k-table-wrap">' +
                    '<table class="k-table">' +
                        '<thead><tr><th>VSP Host</th><th>Fee</th><th>Voting Tickets</th><th>Missed %</th><th style="text-align:right">Action</th></tr></thead>' +
                        '<tbody>' +
                            state.vsps.map(function (v) {
                                var active = v.host === state.activeVsp;
                                return '<tr class="clickable' + (active ? ' selected' : '') + '" data-select-vsp="' + esc(v.host) + '">' +
                                    '<td class="mono" style="color:var(--text-primary);font-weight:600">' + esc(v.host) + (v.recommended ? ' <span class="k-pill k-pill-mint">Recommended</span>' : '') + '</td>' +
                                    '<td class="mono">' + fmtNum(v.fee, 2) + '%</td>' +
                                    '<td class="mono">' + v.voting.toLocaleString('en-US') + '</td>' +
                                    '<td class="mono">' + fmtNum(v.missedPct, 2) + '%</td>' +
                                    '<td style="text-align:right">' + (active ? '<span class="k-pill k-pill-accent">Selected</span>' : '<span class="k-muted-text">Select</span>') + '</td>' +
                                '</tr>';
                            }).join('') +
                        '</tbody>' +
                    '</table>' +
                '</div>' +
            '</div>';

        return '' +
            '<div class="k-card gold-accent k-pad-20 k-vstack k-gap-16">' +
                '<div class="k-hstack k-between k-wrap k-gap-12">' +
                    '<div class="k-hstack k-gap-12">' +
                        '<button type="button" class="k-toggle" role="switch" aria-checked="' + state.autoStake + '" data-toggle-autostake aria-label="Toggle Auto-Staking"></button>' +
                        '<div class="k-vstack k-gap-4">' +
                            '<span class="k-sec-title">Auto-Staking · Liquid Reserve</span>' +
                            '<span class="k-muted-text">Automatically buys single-input mixed tickets whenever spendable balance exceeds reserve</span>' +
                        '</div>' +
                    '</div>' +
                    '<button type="button" class="k-btn k-btn-accent" data-buy-ticket>Buy Ticket Now (' + fmtNum(state.ticketPrice, 2) + ' DCR)</button>' +
                '</div>' +
                '<div class="k-grid-2">' +
                    '<div class="k-setting-row">' +
                        '<div><div style="font-size:12px;font-weight:600;color:var(--text-primary)">Liquid Reserve (DCR)</div><div class="k-muted-text">Always kept spendable</div></div>' +
                        '<div class="k-hstack k-gap-6">' +
                            '<input type="number" class="k-input mono" style="width:94px;padding:6px 9px" id="kReserveInput" value="' + state.liquidReserve + '" min="0" step="25">' +
                            '<button type="button" class="k-btn k-btn-sm" data-apply-reserve>Apply</button>' +
                        '</div>' +
                    '</div>' +
                    '<div class="k-setting-row">' +
                        '<div><div style="font-size:12px;font-weight:600;color:var(--text-primary)">Active VSP</div><div class="mono" style="font-size:11.5px;color:var(--accent)">' + esc(state.activeVsp) + (state.autoVsp ? ' · Auto-VSP' : ' · Manual') + '</div></div>' +
                        '<button type="button" class="k-btn k-btn-sm" data-toggle-vsp-picker>' + (state.showVspPicker ? 'Hide VSPs' : 'Change VSP') + '</button>' +
                    '</div>' +
                '</div>' +
            '</div>' +

            vspDrawer +

            '<div class="k-grid-4">' +
                '<div class="k-kpi"><span class="k-kpi-label">Live Tickets</span><span class="k-kpi-val accent tabular">' + liveCount + '</span><span class="k-kpi-sub">Voting eligible</span></div>' +
                '<div class="k-kpi"><span class="k-kpi-label">Ticket Price</span><span class="k-kpi-val tabular">' + fmtNum(state.ticketPrice, 2) + '</span><span class="k-kpi-sub">DCR · Window #7,454</span></div>' +
                '<div class="k-kpi"><span class="k-kpi-label">Estimated APY</span><span class="k-kpi-val mint tabular">6.84%</span><span class="k-kpi-sub">Net of 0.50% VSP fee</span></div>' +
                '<div class="k-kpi"><span class="k-kpi-label">Total Rewards</span><span class="k-kpi-val tabular">' + maskedOr('+84.62', '+••.••') + '</span><span class="k-kpi-sub">DCR all-time</span></div>' +
            '</div>' +

            '<div class="k-card">' +
                '<div class="k-pad-16 k-hstack k-between k-wrap k-gap-10">' +
                    '<span class="k-sec-title">Ticket Ledger</span>' +
                    '<div class="k-hstack k-wrap k-gap-6">' +
                        ['all', 'live', 'immature', 'voted'].map(function (f) {
                            var lbl = f.charAt(0).toUpperCase() + f.slice(1);
                            return '<button type="button" class="k-chip" data-ticket-filter="' + f + '" aria-pressed="' + (state.ticketFilter === f) + '">' + lbl + '</button>';
                        }).join('') +
                    '</div>' +
                '</div>' +
                '<div class="k-table-wrap">' +
                    '<table class="k-table">' +
                        '<thead><tr><th>Ticket Hash</th><th>Status</th><th>Price</th><th>VSP</th><th>Age</th><th style="text-align:right">Reward</th></tr></thead>' +
                        '<tbody>' +
                            filteredTickets.map(function (t) {
                                var pill = t.status === 'Live' ? 'k-pill-mint' : (t.status === 'Voted' ? 'k-pill-accent' : 'k-pill-cobalt');
                                return '<tr>' +
                                    '<td class="mono" style="color:var(--text-primary)">' + esc(t.hash) + '</td>' +
                                    '<td><span class="k-pill ' + pill + '">' + esc(t.status) + '</span></td>' +
                                    '<td class="mono">' + maskedOr(fmtNum(t.price, 2) + ' DCR', '•••• DCR') + '</td>' +
                                    '<td class="mono">' + esc(t.vsp) + '</td>' +
                                    '<td class="mono">' + esc(t.age) + '</td>' +
                                    '<td class="mono" style="text-align:right;color:var(--accent-mint);font-weight:600">' + esc(t.reward) + '</td>' +
                                '</tr>';
                            }).join('') +
                        '</tbody>' +
                    '</table>' +
                '</div>' +
            '</div>';
    }

    /* ---- Route 4: Governance (Politeia Master-Detail | Agendas | TSpends) ---- */
    function renderGovernance() {
        var tabs = ['Politeia Proposals', 'Consensus Agendas', 'Treasury Spends'];
        var bar =
            '<div class="k-hstack k-between k-wrap k-gap-12">' +
                '<div class="k-segbar" role="tablist" aria-label="Governance category">' +
                    '<span class="k-segbar-thumb"></span>' +
                    tabs.map(function (lbl, i) {
                        return '<button type="button" class="k-segbar-btn" role="tab" data-gov-tab="' + i + '" aria-selected="' + (i === state.govTab) + '">' + lbl + '</button>';
                    }).join('') +
                '</div>' +
                '<span class="k-pill k-pill-accent">' + countLiveTickets() + ' Voting Tickets Eligible</span>' +
            '</div>';

        if (state.govTab === 0) {
            var sel = state.proposals[state.selectedPropIdx] || state.proposals[0];
            var totalVotes = sel.yesVotes + sel.noVotes;
            var yesPct = totalVotes > 0 ? Math.round((sel.yesVotes / totalVotes) * 100) : 0;

            return bar +
                (state.strictPrivacy ? '<div class="k-card k-pad-14"><span class="k-sub-text">Strict Privacy Mode active: showing cached Politeia snapshots (live fetches paused).</span></div>' : '') +
                '<div class="k-split-40-60">' +
                    '<div class="k-vstack k-gap-8">' +
                        state.proposals.map(function (p, i) {
                            var tot = p.yesVotes + p.noVotes;
                            var yp = tot > 0 ? Math.round((p.yesVotes / tot) * 100) : 0;
                            var voteBadge = p.myVote === 'yes' ? '<span class="k-pill k-pill-mint">Voted Yes</span>'
                                : (p.myVote === 'no' ? '<span class="k-pill k-pill-danger">Voted No</span>'
                                    : (p.myVote === 'abstain' ? '<span class="k-pill k-pill-accent">Abstained</span>'
                                        : '<span class="k-pill ' + (p.status === 'Voting' ? 'k-pill-cobalt' : 'k-pill-neutral') + '">' + esc(p.status) + '</span>'));
                            return '<button type="button" class="k-prop-item' + (i === state.selectedPropIdx ? ' selected' : '') + '" data-select-prop="' + i + '">' +
                                '<div class="k-hstack k-between k-gap-8">' +
                                    '<span class="mono" style="font-size:10.5px;color:var(--text-muted)">#' + esc(p.token) + '</span>' +
                                    voteBadge +
                                '</div>' +
                                '<div style="font-size:13px;font-weight:600;color:var(--text-primary);line-height:1.35">' + esc(p.title) + '</div>' +
                                '<div class="k-prog-bar"><span class="k-prog-fill mint" style="width:' + yp + '%"></span><span class="k-prog-fill danger" style="width:' + (100 - yp) + '%"></span></div>' +
                                '<div class="k-hstack k-between mono" style="font-size:10.5px;color:var(--text-muted)"><span>' + yp + '% Yes · ' + esc(p.budget) + '</span><span>' + esc(p.endsIn) + '</span></div>' +
                            '</button>';
                        }).join('') +
                    '</div>' +

                    '<div class="k-card gold-accent k-pad-20 k-vstack k-gap-14">' +
                        '<div class="k-hstack k-between k-wrap k-gap-8">' +
                            '<span class="mono" style="font-size:11px;color:var(--accent)">Token ' + esc(sel.token) + ' · by ' + esc(sel.author) + '</span>' +
                            '<span class="k-pill k-pill-cobalt">' + esc(sel.endsIn) + '</span>' +
                        '</div>' +
                        '<h4 class="k-dialog-title">' + esc(sel.title) + '</h4>' +
                        '<div class="k-grid-3">' +
                            '<div class="k-kpi"><span class="k-kpi-label">Budget</span><span class="k-kpi-val" style="font-size:14px">' + esc(sel.budget) + '</span></div>' +
                            '<div class="k-kpi"><span class="k-kpi-label">Approval</span><span class="k-kpi-val mint" style="font-size:14px">' + yesPct + '% Yes</span></div>' +
                            '<div class="k-kpi"><span class="k-kpi-label">Quorum</span><span class="k-kpi-val accent" style="font-size:14px">' + sel.quorumPct + '%</span></div>' +
                        '</div>' +
                        '<div class="k-vstack k-gap-6">' +
                            '<div class="k-prog-bar" style="height:8px"><span class="k-prog-fill mint" style="width:' + yesPct + '%"></span><span class="k-prog-fill danger" style="width:' + (100 - yesPct) + '%"></span></div>' +
                            '<div class="k-hstack k-between mono" style="font-size:11px"><span style="color:var(--accent-mint)">Yes: ' + sel.yesVotes.toLocaleString('en-US') + '</span><span style="color:var(--accent-danger)">No: ' + sel.noVotes.toLocaleString('en-US') + '</span></div>' +
                        '</div>' +
                        '<div class="k-prop-body">' + esc(sel.summary) + '</div>' +
                        '<div class="k-hstack k-between k-wrap k-gap-10">' +
                            '<span class="k-muted-text">Your ballot (' + countLiveTickets() + ' live tickets): <strong style="color:var(--text-primary)">' + esc(sel.myVote.toUpperCase()) + '</strong></span>' +
                            '<div class="k-hstack k-gap-8">' +
                                '<button type="button" class="k-btn ' + (sel.myVote === 'yes' ? 'k-btn-mint' : '') + ' k-btn-sm" data-vote-prop="yes">Vote Yes</button>' +
                                '<button type="button" class="k-btn ' + (sel.myVote === 'no' ? 'k-btn-danger' : '') + ' k-btn-sm" data-vote-prop="no">Vote No</button>' +
                                '<button type="button" class="k-btn ' + (sel.myVote === 'abstain' ? 'k-btn-accent' : '') + ' k-btn-sm" data-vote-prop="abstain">Abstain</button>' +
                            '</div>' +
                        '</div>' +
                    '</div>' +
                '</div>';
        }

        if (state.govTab === 1) {
            return bar +
                '<div class="k-vstack k-gap-12">' +
                    state.agendas.map(function (ag, idx) {
                        return '<div class="k-card k-pad-20 k-vstack k-gap-12">' +
                            '<div class="k-hstack k-between k-wrap k-gap-8">' +
                                '<div class="k-hstack k-gap-10"><span class="k-pill k-pill-accent">' + esc(ag.id) + '</span><span class="k-sec-title">' + esc(ag.title) + '</span></div>' +
                                '<span class="k-pill k-pill-cobalt">' + esc(ag.status) + '</span>' +
                            '</div>' +
                            '<p class="k-sub-text">' + esc(ag.desc) + '</p>' +
                            '<div class="k-vstack k-gap-6">' +
                                '<div class="k-prog-bar" style="height:8px"><span class="k-prog-fill mint" style="width:' + ag.yesPct + '%"></span><span class="k-prog-fill danger" style="width:' + ag.noPct + '%"></span></div>' +
                                '<div class="k-hstack k-between mono" style="font-size:11px"><span style="color:var(--accent-mint)">Yes ' + ag.yesPct + '% (Lock-in ≥ ' + ag.threshold + '%)</span><span style="color:var(--accent-danger)">No ' + ag.noPct + '%</span></div>' +
                            '</div>' +
                            '<div class="k-hstack k-between k-wrap k-gap-8">' +
                                '<span class="k-muted-text">Vote preference sent to ' + esc(state.activeVsp) + ': <strong style="color:var(--text-primary)">' + esc(ag.myVote.toUpperCase()) + '</strong></span>' +
                                '<div class="k-hstack k-gap-6">' +
                                    ['yes', 'no', 'abstain'].map(function (c) {
                                        var cls = ag.myVote === c ? (c === 'yes' ? 'k-btn-mint' : c === 'no' ? 'k-btn-danger' : 'k-btn-accent') : '';
                                        return '<button type="button" class="k-btn k-btn-sm ' + cls + '" data-vote-agenda="' + idx + ':' + c + '">' + c.charAt(0).toUpperCase() + c.slice(1) + '</button>';
                                    }).join('') +
                                '</div>' +
                            '</div>' +
                        '</div>';
                    }).join('') +
                '</div>';
        }

        // Sub-tab 2: Treasury Spends
        return bar +
            '<div class="k-vstack k-gap-12">' +
                state.tspends.map(function (ts, idx) {
                    return '<div class="k-card gold-accent k-pad-20 k-vstack k-gap-12">' +
                        '<div class="k-hstack k-between k-wrap k-gap-8">' +
                            '<div class="k-vstack k-gap-4">' +
                                '<div class="k-hstack k-gap-8"><span class="k-pill k-pill-accent">TSpend</span><span class="mono" style="font-weight:700;color:var(--text-primary)">' + esc(ts.shortHash) + '</span></div>' +
                                '<span class="k-sub-text">' + esc(ts.memo) + '</span>' +
                            '</div>' +
                            '<span class="mono" style="font-size:17px;font-weight:700;color:var(--accent)">' + esc(ts.amount) + '</span>' +
                        '</div>' +
                        '<div class="k-prog-bar" style="height:8px"><span class="k-prog-fill mint" style="width:' + ts.yesPct + '%"></span><span class="k-prog-fill danger" style="width:' + ts.noPct + '%"></span></div>' +
                        '<div class="k-hstack k-between k-wrap k-gap-8">' +
                            '<span class="k-muted-text mono">' + esc(ts.expiry) + ' · ' + ts.yesPct + '% Approve / ' + ts.noPct + '% Reject</span>' +
                            '<div class="k-hstack k-gap-6">' +
                                '<button type="button" class="k-btn k-btn-sm ' + (ts.myVote === 'yes' ? 'k-btn-mint' : '') + '" data-vote-tspend="' + idx + ':yes">Approve</button>' +
                                '<button type="button" class="k-btn k-btn-sm ' + (ts.myVote === 'no' ? 'k-btn-danger' : '') + '" data-vote-tspend="' + idx + ':no">Reject</button>' +
                                '<button type="button" class="k-btn k-btn-sm ' + (ts.myVote === 'abstain' ? 'k-btn-accent' : '') + '" data-vote-tspend="' + idx + ':abstain">Abstain</button>' +
                            '</div>' +
                        '</div>' +
                    '</div>';
                }).join('') +
            '</div>';
    }

    /* ---- Route 5: Accounts ---- */
    function renderAccounts() {
        var creatorHtml = !state.creatingAccount ? '' :
            '<div class="k-card gold-accent k-pad-16 k-hstack k-wrap k-gap-10">' +
                '<input type="text" class="k-input k-grow" id="kNewAccInput" value="' + esc(state.newAccountName) + '" placeholder="New HD account name (e.g. cold-vault)">' +
                '<button type="button" class="k-btn k-btn-accent k-btn-sm" data-confirm-new-acc>Create Account</button>' +
                '<button type="button" class="k-btn k-btn-ghost k-btn-sm" data-cancel-new-acc>Cancel</button>' +
            '</div>';

        return '' +
            '<div class="k-hstack k-between k-wrap k-gap-10">' +
                '<div class="k-vstack k-gap-4">' +
                    '<span class="k-sec-title">HD Wallet Accounts</span>' +
                    '<span class="k-muted-text">BIP-44 Coin Type 42 · Segregated privacy accounts for StakeShuffle</span>' +
                '</div>' +
                '<button type="button" class="k-btn k-btn-accent k-btn-sm" data-start-new-acc>+ New Account</button>' +
            '</div>' +
            creatorHtml +
            '<div class="k-vstack k-gap-12">' +
                state.accounts.map(function (a, i) {
                    var badgeClass = a.role === 'Mix Target' ? 'k-pill-mint' : (a.role === 'Mix Source' ? 'k-pill-cobalt' : 'k-pill-neutral');
                    var isRenaming = state.renamingAccountIdx === i;
                    return '<div class="k-card ' + (a.role === 'Mix Target' ? 'mint-accent' : '') + ' k-pad-20 k-vstack k-gap-14">' +
                        '<div class="k-hstack k-between k-wrap k-gap-10">' +
                            '<div class="k-hstack k-gap-10">' +
                                (isRenaming
                                    ? '<input type="text" class="k-input" style="width:190px;padding:5px 9px" id="kRenameAccInput" value="' + esc(state.renameDraft) + '">' +
                                      '<button type="button" class="k-btn k-btn-accent k-btn-sm" data-save-rename-acc="' + i + '">Save</button>' +
                                      '<button type="button" class="k-btn k-btn-ghost k-btn-sm" data-cancel-rename-acc>Cancel</button>'
                                    : '<span class="k-sec-title">' + esc(a.name) + '</span>' +
                                      '<span class="mono k-muted-text">#' + a.index + '</span>' +
                                      '<span class="k-pill ' + badgeClass + '">' + esc(a.role) + '</span>') +
                            '</div>' +
                            '<div class="k-hstack k-gap-6">' +
                                (a.index > 0 && !isRenaming ? '<button type="button" class="k-btn k-btn-ghost k-btn-sm" data-start-rename-acc="' + i + '">Rename</button>' : '') +
                                (a.role !== 'Mix Target' ? '<button type="button" class="k-btn k-btn-sm" data-acc-receive="' + esc(a.name) + '">Receive</button>' : '') +
                                '<button type="button" class="k-btn k-btn-sm" data-acc-send="' + esc(a.name) + '">Send</button>' +
                            '</div>' +
                        '</div>' +
                        '<div class="k-grid-3">' +
                            '<div><div class="k-muted-text">Total Balance</div>' + splitBalanceHtml(a.total, 'k-split-sm', 2) + '</div>' +
                            '<div><div class="k-muted-text">Spendable</div>' + splitBalanceHtml(a.spendable, 'k-split-sm', 2) + '</div>' +
                            '<div><div class="k-muted-text">Derived Addresses</div><div class="mono" style="font-size:15px;font-weight:700;color:var(--text-primary)">' + a.addresses + ' keys</div></div>' +
                        '</div>' +
                    '</div>';
                }).join('') +
            '</div>';
    }

    /* ---- Route 6: Timestamps · dcrtime ---- */
    function renderTimestamps() {
        var pendingCount = state.timestamps.filter(function (t) { return t.status === 'Pending'; }).length;
        var netStatus = state.strictPrivacy
            ? 'Offline Only (Strict Privacy Mode)'
            : (state.torMode === 1 ? 'dcrtime.decred.org via Arti Tor' : (state.torMode === 2 ? 'dcrtime.decred.org via SOCKS5' : 'dcrtime.decred.org · Connected'));

        var verdictHtml = '';
        if (state.tsVerdict) {
            var vCls = state.tsVerdict.tone === 'mint' ? 'mint-accent' : (state.tsVerdict.tone === 'danger' ? 'danger-accent' : 'gold-accent');
            verdictHtml = '<div class="k-card ' + vCls + ' k-pad-16 k-hstack k-between k-wrap k-gap-10">' +
                '<div class="k-vstack k-gap-4">' +
                    '<span style="font-size:13px;font-weight:700;color:var(--text-primary)">' + esc(state.tsVerdict.title) + '</span>' +
                    '<span class="k-sub-text">' + esc(state.tsVerdict.detail) + '</span>' +
                '</div>' +
                '<button type="button" class="k-btn k-btn-ghost k-btn-sm" data-dismiss-verdict>Dismiss</button>' +
            '</div>';
        }

        var detailDrawer = '';
        if (state.selectedTsIdx >= 0 && state.timestamps[state.selectedTsIdx]) {
            var rec = state.timestamps[state.selectedTsIdx];
            detailDrawer =
                '<div class="k-card gold-accent k-pad-20 k-vstack k-gap-12">' +
                    '<div class="k-hstack k-between k-wrap k-gap-8">' +
                        '<div class="k-vstack k-gap-4">' +
                            '<span class="k-sec-title">Proof Details · ' + esc(rec.label) + '</span>' +
                            '<span class="k-muted-text">' + esc(rec.status) + ' · ' + esc(rec.time) + '</span>' +
                        '</div>' +
                        '<div class="k-hstack k-gap-8">' +
                            '<button type="button" class="k-btn k-btn-accent k-btn-sm" data-export-proof="' + state.selectedTsIdx + '">Export .dcrtime.json</button>' +
                            (rec.tx && !state.strictPrivacy
                                ? '<a class="k-btn k-btn-sm" href="' + explorerBase() + '/tx/' + esc(rec.tx) + '" target="_blank" rel="noopener">View on ' + esc(explorerName()) + '</a>'
                                : '') +
                            '<button type="button" class="k-btn k-btn-ghost k-btn-sm" data-close-ts-drawer>Close</button>' +
                        '</div>' +
                    '</div>' +
                    '<div class="k-code-box k-vstack k-gap-6">' +
                        '<div><span class="k-muted-text">SHA-256 Digest: </span>' + esc(rec.digest) + '</div>' +
                        (rec.merkleRoot ? '<div><span class="k-muted-text">Merkle Root: </span>' + esc(rec.merkleRoot) + '</div>' : '') +
                        (rec.tx ? '<div><span class="k-muted-text">Anchor TxID: </span>' + esc(rec.tx) + '</div>' : '<div><span class="k-muted-text">Status: </span>Queued for next hourly Decred block anchor.</div>') +
                        (rec.siblings && rec.siblings.length ? '<div><span class="k-muted-text">Merkle Path (' + rec.siblings.length + ' hops): </span>' + rec.siblings.map(shortHex).join(' → ') + '</div>' : '') +
                    '</div>' +
                '</div>';
        }

        return '' +
            '<div class="k-card k-pad-14 k-hstack k-between k-wrap k-gap-10">' +
                '<div class="k-hstack k-gap-10">' +
                    '<span class="rail-status-dot' + (state.strictPrivacy ? ' syncing' : '') + '"></span>' +
                    '<span class="mono" style="font-size:12px;color:var(--text-primary)">' + esc(netStatus) + '</span>' +
                    '<span class="k-pill k-pill-mint">Free · Local SHA-256 Only</span>' +
                '</div>' +
                '<button type="button" class="k-btn k-btn-sm" data-ts-refresh' + (state.strictPrivacy ? ' disabled' : '') + '>' +
                    'Refresh Pending' + (pendingCount > 0 ? ' (' + pendingCount + ')' : '') +
                '</button>' +
            '</div>' +

            '<div class="k-grid-2">' +
                '<div class="k-card k-pad-20 k-vstack k-gap-12">' +
                    '<span class="k-sec-title">Timestamp File or Digest</span>' +
                    '<span class="k-muted-text">Files are hashed locally in 64 KiB chunks; only the 32-byte SHA-256 digest is anchored.</span>' +
                    '<label class="k-dropzone" id="kTsDropzone">' +
                        '<span>' + esc(state.tsFileName || 'Drop any local file here or click to hash locally…') + '</span>' +
                        '<span class="k-pill k-pill-accent">SHA-256</span>' +
                        '<input type="file" id="kTsFileInput" hidden>' +
                    '</label>' +
                    '<input type="text" class="k-input mono" id="kTsTextInput" value="' + esc(state.tsText) + '" placeholder="Or type text / paste 64-char SHA-256 hex">' +
                    '<div class="k-code-box" style="color:var(--accent-mint);border-color:var(--border-mint)">SHA-256: ' + esc(state.tsDigest) + '</div>' +
                    '<button type="button" class="k-btn k-btn-accent" data-ts-anchor>Anchor Digest on Decred</button>' +
                '</div>' +

                '<div class="k-card k-pad-20 k-vstack k-gap-12">' +
                    '<span class="k-sec-title">Verify Proof or File</span>' +
                    '<span class="k-muted-text">Verify a digest online or drop a <code>.dcrtime.json</code> proof bundle for offline Merkle verification.</span>' +
                    '<label class="k-dropzone" id="kTsVerifyDrop">' +
                        '<span>Drop a .dcrtime.json proof or original file to verify…</span>' +
                        '<span class="k-pill k-pill-cobalt">Offline OK</span>' +
                        '<input type="file" id="kTsVerifyFileInput" hidden>' +
                    '</label>' +
                    '<input type="text" class="k-input mono" id="kTsVerifyInput" value="' + esc(state.tsVerifyInput) + '" placeholder="Paste 64-char SHA-256 digest to verify">' +
                    '<div class="k-hstack k-gap-8">' +
                        '<button type="button" class="k-btn k-btn-accent k-grow" data-ts-verify>Verify Now</button>' +
                        '<button type="button" class="k-btn" data-ts-verify-sample>Load Anchored Sample</button>' +
                    '</div>' +
                '</div>' +
            '</div>' +

            verdictHtml +
            detailDrawer +

            '<div class="k-card">' +
                '<div class="k-pad-16 k-hstack k-between"><span class="k-sec-title">Timestamp Proof Ledger</span><span class="k-muted-text">Click a row to inspect or export .dcrtime.json</span></div>' +
                '<div class="k-table-wrap">' +
                    '<table class="k-table">' +
                        '<thead><tr><th>Document / Label</th><th>SHA-256 Digest</th><th>Status</th><th>Timestamp</th><th style="text-align:right">Merkle</th></tr></thead>' +
                        '<tbody>' +
                            state.timestamps.map(function (rec, idx) {
                                var pill = rec.status === 'Anchored' ? 'k-pill-mint' : 'k-pill-accent';
                                return '<tr class="clickable' + (idx === state.selectedTsIdx ? ' selected' : '') + '" data-select-ts="' + idx + '">' +
                                    '<td style="color:var(--text-primary);font-weight:600">' + esc(rec.label) + '</td>' +
                                    '<td class="mono">' + esc(shortHex(rec.digest)) + '</td>' +
                                    '<td><span class="k-pill ' + pill + '">' + esc(rec.status) + '</span></td>' +
                                    '<td class="mono" style="font-size:11.5px">' + esc(rec.time) + '</td>' +
                                    '<td class="mono" style="text-align:right">' + rec.leaves + (rec.leaves === 1 ? ' leaf' : ' leaves') + '</td>' +
                                '</tr>';
                            }).join('') +
                        '</tbody>' +
                    '</table>' +
                '</div>' +
            '</div>';
    }

    /* ---- Route 7: Security & Tools ---- */
    function renderTools() {
        var tabs = ['Maintenance & Backup', 'Message Signing', 'Diagnostics & Logs'];
        var bar =
            '<div class="k-segbar" role="tablist" aria-label="Tools category">' +
                '<span class="k-segbar-thumb"></span>' +
                tabs.map(function (lbl, i) {
                    return '<button type="button" class="k-segbar-btn" role="tab" data-tools-tab="' + i + '" aria-selected="' + (i === state.toolsTab) + '">' + lbl + '</button>';
                }).join('') +
            '</div>';

        if (state.toolsTab === 0) {
            var seedWords = BIP39_DEMO_SETS[0];
            return bar +
                '<div class="k-grid-2">' +
                    '<div class="k-card k-pad-20 k-vstack k-gap-12">' +
                        '<span class="k-sec-title">Verified Live Wallet Backup</span>' +
                        '<span class="k-sub-text">Exports an atomic, integrity-checked snapshot of the embedded <code>.redb</code> wallet database without stopping SPV or StakeShuffle.</span>' +
                        '<button type="button" class="k-btn k-btn-accent" data-tool-backup>Export .redb Backup…</button>' +
                    '</div>' +

                    '<div class="k-card k-pad-20 k-vstack k-gap-12">' +
                        '<div class="k-hstack k-between">' +
                            '<span class="k-sec-title">Rescan Blockchain</span>' +
                            '<span class="k-pill ' + (state.rescanActive ? 'k-pill-accent' : 'k-pill-mint') + '">' + (state.rescanActive ? state.rescanPct + '%' : 'Synced') + '</span>' +
                        '</div>' +
                        '<span class="k-sub-text">Re-scans compact block filters from your wallet birthday height to rediscover missing transactions or accounts.</span>' +
                        '<div class="k-prog-bar"><span class="k-prog-fill ' + (state.rescanActive ? '' : 'mint') + '" style="width:' + state.rescanPct + '%"></span></div>' +
                        '<button type="button" class="k-btn" data-tool-rescan' + (state.rescanActive ? ' disabled' : '') + '>' + (state.rescanActive ? 'Rescanning Filters…' : 'Start Rescan from Birthday') + '</button>' +
                    '</div>' +
                '</div>' +

                '<div class="k-card ' + (state.seedRevealed ? 'danger-accent' : '') + ' k-pad-20 k-vstack k-gap-12">' +
                    '<div class="k-hstack k-between k-wrap k-gap-8">' +
                        '<div class="k-vstack k-gap-4">' +
                            '<span class="k-sec-title">Recovery Seed Phrase (24-word BIP-39)</span>' +
                            '<span class="k-muted-text">Demo seed shown for preview only · Never share a real wallet seed.</span>' +
                        '</div>' +
                        '<button type="button" class="k-btn ' + (state.seedRevealed ? 'k-btn-sm' : 'k-btn-danger k-btn-sm') + '" data-tool-reveal-seed>' +
                            (state.seedRevealed ? 'Hide Seed' : 'Reveal Demo Seed') +
                        '</button>' +
                    '</div>' +
                    (state.seedRevealed
                        ? '<div class="k-seed-grid">' + seedWords.map(function (w, i) {
                            return '<div class="k-seed-word"><span class="k-seed-idx">' + (i + 1) + '.</span><span>' + w + '</span></div>';
                        }).join('') + '</div>'
                        : '') +
                '</div>';
        }

        if (state.toolsTab === 1) {
            return bar +
                '<div class="k-grid-2">' +
                    '<div class="k-card k-pad-20 k-vstack k-gap-12">' +
                        '<span class="k-sec-title">Sign Message</span>' +
                        '<div><label class="k-field-label" for="kSignAddr">Signing Address</label><input type="text" class="k-input mono" id="kSignAddr" value="' + esc(state.signAddress) + '"></div>' +
                        '<div><label class="k-field-label" for="kSignMsg">Message</label><textarea class="k-textarea" id="kSignMsg">' + esc(state.signMessage) + '</textarea></div>' +
                        '<button type="button" class="k-btn k-btn-accent" data-tool-sign>Sign with Wallet Key</button>' +
                        (state.signResult
                            ? '<div class="k-code-box" style="color:var(--accent-mint);border-color:var(--border-mint)">' + esc(state.signResult) + '</div>' +
                              '<div class="k-hstack k-gap-8">' +
                                  '<button type="button" class="k-btn k-btn-sm" data-copy-demo="' + esc(state.signResult) + '" data-copy-label="Signature copied">Copy Signature</button>' +
                                  '<button type="button" class="k-btn k-btn-sm" data-copy-to-verify>Load into Verifier →</button>' +
                              '</div>'
                            : '') +
                    '</div>' +

                    '<div class="k-card k-pad-20 k-vstack k-gap-12">' +
                        '<span class="k-sec-title">Verify Signature</span>' +
                        '<div><label class="k-field-label" for="kVerAddr">Decred Address</label><input type="text" class="k-input mono" id="kVerAddr" value="' + esc(state.verifyAddress) + '"></div>' +
                        '<div><label class="k-field-label" for="kVerMsg">Message</label><textarea class="k-textarea" id="kVerMsg">' + esc(state.verifyMessage) + '</textarea></div>' +
                        '<div><label class="k-field-label" for="kVerSig">Base64 Signature</label><input type="text" class="k-input mono" id="kVerSig" value="' + esc(state.verifySig) + '" placeholder="H..."></div>' +
                        '<button type="button" class="k-btn k-btn-accent" data-tool-verify>Verify Signature</button>' +
                        (state.verifyStatus
                            ? '<div class="k-pill ' + (state.verifyStatus.ok ? 'k-pill-mint' : 'k-pill-danger') + '" style="align-self:flex-start">' + esc(state.verifyStatus.text) + '</div>'
                            : '') +
                    '</div>' +
                '</div>';
        }

        // Sub-tab 2: Diagnostics & Logs
        var visibleLogs = state.logs.filter(function (l) {
            return state.logFilter === 'all' || l.lvl.toLowerCase() === state.logFilter;
        });

        return bar +
            '<div class="k-grid-4">' +
                '<div class="k-kpi"><span class="k-kpi-label">Best Block</span><span class="k-kpi-val accent tabular">1,073,412</span><span class="k-kpi-sub">Mainnet tip</span></div>' +
                '<div class="k-kpi"><span class="k-kpi-label">Peers</span><span class="k-kpi-val mint tabular">' + (state.syncMode === 2 ? '1 RPC' : '8 SPV') + '</span><span class="k-kpi-sub">Compact filters</span></div>' +
                '<div class="k-kpi"><span class="k-kpi-label">Tor Circuit</span><span class="k-kpi-val tabular">' + (state.torMode === 1 ? 'Arti' : state.torMode === 2 ? 'SOCKS5' : 'Direct') + '</span><span class="k-kpi-sub">IsolationToken</span></div>' +
                '<div class="k-kpi"><span class="k-kpi-label">Storage</span><span class="k-kpi-val tabular">14.2 MB</span><span class="k-kpi-sub">redb atomic DB</span></div>' +
            '</div>' +
            '<div class="k-card k-pad-20 k-vstack k-gap-12">' +
                '<div class="k-hstack k-between k-wrap k-gap-8">' +
                    '<div class="k-hstack k-gap-6">' +
                        ['all', 'info', 'warn', 'debug'].map(function (f) {
                            return '<button type="button" class="k-chip" data-log-filter="' + f + '" aria-pressed="' + (state.logFilter === f) + '">' + f.toUpperCase() + '</button>';
                        }).join('') +
                    '</div>' +
                    '<button type="button" class="k-btn k-btn-sm" data-copy-logs>Copy Logs</button>' +
                '</div>' +
                '<div class="k-log-console">' +
                    visibleLogs.map(function (l) {
                        var cls = l.lvl === 'WARN' ? 'k-log-lvl-warn' : (l.lvl === 'DEBUG' ? 'k-log-lvl-debug' : 'k-log-lvl-info');
                        return '<div class="k-log-line"><span class="k-log-ts">' + esc(l.ts) + '</span><span class="' + cls + '">[' + esc(l.lvl) + ']</span><span>' + esc(l.msg) + '</span></div>';
                    }).join('') +
                '</div>' +
            '</div>';
    }

    /* ---- Route 8: Settings ---- */
    function renderSettings() {
        var themeLabels = ['Obsidian', 'Washi', 'Modern', 'Blue', 'Stealth'];
        var activeThemeIdx = site.getThemeIndex ? site.getThemeIndex() : 0;
        var syncModes = ['SPV (Default)', 'Managed dcroxide', 'External RPC'];
        var torModes = ['Direct Clearnet', 'Built-In Arti Tor', 'External SOCKS5'];
        var isolated = state.torMode !== 0;

        var syncExtra = '';
        if (state.syncMode === 1) {
            syncExtra = '<div class="k-setting-row">' +
                '<div><div style="font-size:12.5px;font-weight:600;color:var(--text-primary)">Managed <code>dcroxide</code> Full Node</div><div class="k-muted-text">Supervised pure-Rust full node over authenticated loopback TLS JSON-RPC</div></div>' +
                '<span class="k-pill k-pill-mint">Running · 127.0.0.1:9109</span>' +
            '</div>';
        } else if (state.syncMode === 2) {
            syncExtra = '<div class="k-grid-3">' +
                '<div><label class="k-field-label" for="kRpcHost">RPC Endpoint</label><input type="text" class="k-input mono" id="kRpcHost" value="' + esc(state.rpcHost) + '"></div>' +
                '<div><label class="k-field-label" for="kRpcUser">RPC Username</label><input type="text" class="k-input mono" id="kRpcUser" value="' + esc(state.rpcUser) + '"></div>' +
                '<div><label class="k-field-label" for="kRpcCert">TLS Cert File</label><input type="text" class="k-input mono" id="kRpcCert" value="' + esc(state.rpcCert) + '"></div>' +
            '</div>';
        }

        var torExtra = '';
        if (state.torMode === 1) {
            torExtra = '<div class="k-vstack k-gap-10">' +
                '<div class="k-hstack k-between">' +
                    '<span class="k-sub-text">Embedded <code>arti-client</code> loopback bridge · clearnet-leak protection while circuits bootstrap</span>' +
                    '<span class="k-pill ' + (state.torBootstrapping ? 'k-pill-accent' : 'k-pill-mint') + '">' + (state.torBootstrapping ? 'Bootstrapping ' + state.torBootstrapPct + '%' : 'Circuits Ready (100%)') + '</span>' +
                '</div>' +
                '<div class="k-prog-bar"><span class="k-prog-fill mint" style="width:' + state.torBootstrapPct + '%"></span></div>' +
            '</div>';
        } else if (state.torMode === 2) {
            torExtra = '<div class="k-hstack k-gap-10">' +
                '<div class="k-grow"><label class="k-field-label" for="kSocksAddr">External SOCKS5 Proxy</label><input type="text" class="k-input mono" id="kSocksAddr" value="' + esc(state.socksAddr) + '"></div>' +
                '<button type="button" class="k-btn k-btn-sm" style="margin-top:18px" data-apply-socks>Test Proxy</button>' +
            '</div>';
        }

        return '' +
            '<div class="k-card k-pad-20 k-vstack k-gap-12">' +
                '<div class="k-vstack k-gap-4"><span class="k-sec-title">Appearance · Five-Theme Glass Engine</span><span class="k-muted-text">Switches both the desktop window and page palette live.</span></div>' +
                '<div class="k-segbar full" role="tablist" aria-label="Appearance theme">' +
                    '<span class="k-segbar-thumb"></span>' +
                    themeLabels.map(function (lbl, i) {
                        return '<button type="button" class="k-segbar-btn" role="tab" data-settings-theme="' + i + '" aria-selected="' + (i === activeThemeIdx) + '">' + lbl + '</button>';
                    }).join('') +
                '</div>' +
            '</div>' +

            '<div class="k-card k-pad-20 k-vstack k-gap-12">' +
                '<div class="k-vstack k-gap-4"><span class="k-sec-title">Chain Synchronization</span><span class="k-muted-text">Select between zero-config SPV compact filters, managed dcroxide, or an external node.</span></div>' +
                '<div class="k-segbar full" role="tablist" aria-label="Sync backend">' +
                    '<span class="k-segbar-thumb"></span>' +
                    syncModes.map(function (lbl, i) {
                        return '<button type="button" class="k-segbar-btn" role="tab" data-settings-sync="' + i + '" aria-selected="' + (i === state.syncMode) + '">' + lbl + '</button>';
                    }).join('') +
                '</div>' +
                syncExtra +
            '</div>' +

            '<div class="k-card ' + (isolated ? 'mint-accent' : '') + ' k-pad-20 k-vstack k-gap-12">' +
                '<div class="k-hstack k-between k-wrap k-gap-8">' +
                    '<div class="k-vstack k-gap-4"><span class="k-sec-title">Network Privacy &amp; Tor</span><span class="k-muted-text">Per-subsystem <code>IsolationToken</code> stream isolation across every outbound service.</span></div>' +
                    '<span class="k-pill ' + (isolated ? 'k-pill-mint' : 'k-pill-neutral') + '">' + (isolated ? 'Stream-Isolated' : 'Direct') + '</span>' +
                '</div>' +
                '<div class="k-segbar full" role="tablist" aria-label="Tor transport">' +
                    '<span class="k-segbar-thumb"></span>' +
                    torModes.map(function (lbl, i) {
                        return '<button type="button" class="k-segbar-btn" role="tab" data-settings-tor="' + i + '" aria-selected="' + (i === state.torMode) + '">' + lbl + '</button>';
                    }).join('') +
                '</div>' +
                torExtra +
                '<div class="k-circuit-pills">' +
                    ['SPV Peers', 'StakeShuffle', 'VSP API', 'Politeia', 'dcrtime', 'dcroxide'].map(function (c) {
                        return '<span class="k-circuit-pill' + (isolated ? ' isolated' : '') + '">' + c + (isolated ? ' · Isolated' : '') + '</span>';
                    }).join('') +
                '</div>' +
            '</div>' +

            '<div class="k-grid-2">' +
                '<div class="k-card k-pad-20 k-vstack k-gap-12">' +
                    '<span class="k-sec-title">External Block Explorer</span>' +
                    '<span class="k-muted-text">Used for transaction and dcrtime anchor links (hidden when Strict Privacy Mode is enabled).</span>' +
                    '<div class="k-segbar full" role="tablist" aria-label="Block explorer">' +
                        '<span class="k-segbar-thumb"></span>' +
                        '<button type="button" class="k-segbar-btn" role="tab" data-settings-explorer="0" aria-selected="' + (state.explorerIdx === 0) + '">data.dcr.pw</button>' +
                        '<button type="button" class="k-segbar-btn" role="tab" data-settings-explorer="1" aria-selected="' + (state.explorerIdx === 1) + '">dcrdata.org</button>' +
                    '</div>' +
                '</div>' +

                '<div class="k-card ' + (state.strictPrivacy ? 'gold-accent' : '') + ' k-pad-20 k-vstack k-gap-12">' +
                    '<div class="k-hstack k-between">' +
                        '<span class="k-sec-title">Strict Privacy Mode</span>' +
                        '<button type="button" class="k-toggle" role="switch" aria-checked="' + state.strictPrivacy + '" data-settings-strict aria-label="Toggle Strict Privacy Mode"></button>' +
                    '</div>' +
                    '<span class="k-muted-text">Disables fiat USD exchange rate lookups, live Politeia fetches, online dcrtime calls (offline Merkle verification stays active), and external explorer links.</span>' +
                '</div>' +
            '</div>' +

            '<div class="k-card k-pad-16 k-hstack k-between k-wrap k-gap-10">' +
                '<div class="k-hstack k-gap-10">' +
                    '<img src="' + esc(site.getLogoSrc ? site.getLogoSrc() : 'assets/images/koban-logo.svg') + '" data-koban-logo alt="" width="24" height="28">' +
                    '<div><div style="font-size:13px;font-weight:700;color:var(--text-primary)">Decred Koban v0.1.0</div><div class="k-muted-text">100% Safe Rust · Slint GPU UI · ISC License</div></div>' +
                '</div>' +
                '<span class="k-pill k-pill-neutral mono">Interactive Desktop Preview</span>' +
            '</div>';
    }

    /* ---- Multi-Wallet Launcher View (views/launcher.slint) ---- */
    function renderLauncher() {
        var tabs = ['Open Wallet', 'Create New', 'Restore Seed', 'Hardware'];
        var logoSrc = site.getLogoSrc ? site.getLogoSrc() : 'assets/images/koban-logo.svg';
        var body = '';

        if (state.launcherTab === 0) {
            body = '<div class="k-vstack k-gap-10">' +
                state.savedWallets.map(function (w, idx) {
                    var isCurrent = w.name === state.walletName;
                    return '<div class="k-wallet-row' + (isCurrent ? ' active' : '') + '">' +
                        '<div class="k-vstack k-gap-4">' +
                            '<div class="k-hstack k-gap-8"><span style="font-size:14px;font-weight:700;color:var(--text-primary)">' + esc(w.name) + '</span><span class="k-pill k-pill-neutral">' + esc(w.network) + '</span>' + (isCurrent ? '<span class="k-pill k-pill-mint">Active</span>' : '') + '</div>' +
                            '<span class="k-muted-text mono">' + esc(w.mode) + ' · ' + maskedOr(fmtNum(w.balance, 2) + ' DCR', '•••• DCR') + '</span>' +
                        '</div>' +
                        '<button type="button" class="k-btn ' + (isCurrent ? 'k-btn-accent' : '') + ' k-btn-sm" data-open-wallet="' + idx + '">' + (isCurrent ? 'Resume' : 'Open') + '</button>' +
                    '</div>';
                }).join('') +
            '</div>';
        } else if (state.launcherTab === 1) {
            var words = state.launcherSeedFormat === 'bip39' ? BIP39_DEMO_SETS[state.launcherSeedSetIdx % BIP39_DEMO_SETS.length] : PGP_DEMO_WORDS;
            body = '<div class="k-vstack k-gap-14">' +
                '<div class="k-grid-2">' +
                    '<div><label class="k-field-label" for="kNewWalletName">Wallet Name</label><input type="text" class="k-input" id="kNewWalletName" value="' + esc(state.launcherNewName) + '"></div>' +
                    '<div><label class="k-field-label">Seed Standard</label><div class="k-hstack k-gap-6">' +
                        '<button type="button" class="k-chip" data-seed-fmt="bip39" aria-pressed="' + (state.launcherSeedFormat === 'bip39') + '">24-Word BIP-39 (Default)</button>' +
                        '<button type="button" class="k-chip" data-seed-fmt="pgp" aria-pressed="' + (state.launcherSeedFormat === 'pgp') + '">33-Word Decred PGP</button>' +
                    '</div></div>' +
                '</div>' +
                '<div class="k-seed-grid">' +
                    words.map(function (w, i) {
                        return '<div class="k-seed-word"><span class="k-seed-idx">' + (i + 1) + '.</span><span>' + w + '</span></div>';
                    }).join('') +
                '</div>' +
                '<div class="k-hstack k-between k-wrap k-gap-8">' +
                    '<div class="k-hstack k-gap-8">' +
                        '<button type="button" class="k-btn k-btn-sm" data-regen-seed>Generate Fresh Seed</button>' +
                        '<button type="button" class="k-btn k-btn-sm" data-copy-demo="' + esc(words.join(' ')) + '" data-copy-label="Demo seed copied">Copy Seed</button>' +
                    '</div>' +
                    '<button type="button" class="k-btn k-btn-accent" data-create-wallet>Create &amp; Open Wallet</button>' +
                '</div>' +
            '</div>';
        } else if (state.launcherTab === 2) {
            body = '<div class="k-vstack k-gap-14">' +
                '<div class="k-grid-2">' +
                    '<div><label class="k-field-label" for="kRestoreName">Wallet Name</label><input type="text" class="k-input" id="kRestoreName" value="' + esc(state.launcherRestoreName) + '"></div>' +
                    '<div><label class="k-field-label" for="kRestoreBirthday">Wallet Birthday (Date or Block Height)</label><input type="text" class="k-input mono" id="kRestoreBirthday" value="' + esc(state.launcherRestoreBirthday) + '"></div>' +
                '</div>' +
                '<div><label class="k-field-label" for="kRestoreSeed">24-Word BIP-39 or 33-Word Decred PGP Seed</label><textarea class="k-textarea mono" id="kRestoreSeed" placeholder="Enter space-separated recovery words...">' + esc(state.launcherRestoreSeed) + '</textarea></div>' +
                '<div class="k-hstack k-end"><button type="button" class="k-btn k-btn-accent" data-restore-wallet>Restore &amp; Rescan Wallet</button></div>' +
            '</div>';
        } else {
            body = '<div class="k-vstack k-gap-14">' +
                '<p class="k-sub-text">Pair a hardware signer over native USB HID or Trezor Bridge. Private keys never leave the device; Koban operates as a watch-only + hardware signing wallet.</p>' +
                '<div class="k-grid-2">' +
                    '<div class="k-card k-pad-16 k-vstack k-gap-10">' +
                        '<div class="k-hstack k-between"><span class="k-sec-title">Trezor Safe 3 / Model T</span><span class="k-pill k-pill-mint">Bridge + HID</span></div>' +
                        '<span class="k-muted-text mono">Derivation: m/44\'/42\'/0\' · Full StakeShuffle &amp; VSP</span>' +
                        '<button type="button" class="k-btn k-btn-accent k-btn-sm" data-pair-hw="Trezor Safe 3">Connect Trezor</button>' +
                    '</div>' +
                    '<div class="k-card k-pad-16 k-vstack k-gap-10">' +
                        '<div class="k-hstack k-between"><span class="k-sec-title">Ledger Nano X / S Plus</span><span class="k-pill k-pill-cobalt">USB HID</span></div>' +
                        '<span class="k-muted-text mono">Derivation: m/44\'/42\'/0\' · Decred App v2.x</span>' +
                        '<button type="button" class="k-btn k-btn-accent k-btn-sm" data-pair-hw="Ledger Nano X">Connect Ledger</button>' +
                    '</div>' +
                '</div>' +
                (state.hardwareDevice ? '<div class="k-hstack k-between k-setting-row"><span>Paired hardware device: <strong style="color:var(--accent)">' + esc(state.hardwareDevice) + '</strong></span><button type="button" class="k-btn k-btn-sm" data-pair-hw="">Disconnect Hardware</button></div>' : '') +
            '</div>';
        }

        return '<div class="k-card gold-accent k-launcher-card k-pad-24 k-vstack k-gap-18">' +
            '<div class="k-hstack k-between k-wrap k-gap-12">' +
                '<div class="k-hstack k-gap-12">' +
                    '<img src="' + esc(logoSrc) + '" data-koban-logo alt="" width="38" height="44">' +
                    '<div class="k-vstack k-gap-4">' +
                        '<h4 class="k-dialog-title">Decred Koban · Wallet Launcher</h4>' +
                        '<span class="k-muted-text">Open an encrypted wallet, mint a new seed, restore, or pair hardware</span>' +
                    '</div>' +
                '</div>' +
                '<button type="button" class="k-btn k-btn-ghost k-btn-sm" data-close-launcher>← Back to ' + esc(state.walletName) + '</button>' +
            '</div>' +
            '<div class="k-segbar full" role="tablist" aria-label="Launcher mode">' +
                '<span class="k-segbar-thumb"></span>' +
                tabs.map(function (t, i) {
                    return '<button type="button" class="k-segbar-btn" role="tab" data-launcher-tab="' + i + '" aria-selected="' + (i === state.launcherTab) + '">' + t + '</button>';
                }).join('') +
            '</div>' +
            body +
        '</div>';
    }

    /* ---- Master Render ---- */
    function render() {
        syncShellChrome();
        if (state.launcherVisible) {
            if (launcherEl) launcherEl.innerHTML = renderLauncher();
            requestAnimationFrame(function () { positionSegBars(launcherEl); });
            return;
        }
        var html = '';
        switch (state.route) {
            case 0: html = renderOverview(); break;
            case 1: html = renderTransactions(); break;
            case 2: html = renderPrivacy(); break;
            case 3: html = renderStaking(); break;
            case 4: html = renderGovernance(); break;
            case 5: html = renderAccounts(); break;
            case 6: html = renderTimestamps(); break;
            case 7: html = renderTools(); break;
            case 8: html = renderSettings(); break;
            default: html = renderOverview();
        }
        if (viewportEl) viewportEl.innerHTML = html;
        if (state.route === 0) bindRewardChartHover();
        if (state.route === 6) bindDcrtimeInputs();
        requestAnimationFrame(function () { positionSegBars(viewportEl); });
    }

    /* ---- Interactive Overview Reward Chart Scrubbing ---- */
    function bindRewardChartHover() {
        var svg = document.getElementById('kRewardSvg');
        if (!svg) return;
        var series = REWARD_SERIES[state.rewardRangeIdx] || REWARD_SERIES[1];
        var pts = series.points;
        var w = 360, h = 132, padX = 12, padTop = 18, padBot = 14;
        var maxV = Math.max.apply(null, pts.map(function (p) { return p.v; }).concat([1]));
        var coords = pts.map(function (p, i) {
            var x = padX + (i / (pts.length - 1)) * (w - padX * 2);
            var y = padTop + (1 - p.v / maxV) * (h - padTop - padBot);
            return { x: x, y: y, d: p.d, v: p.v };
        });

        function updatePoint(idx) {
            state.hoveredChartIdx = idx;
            var pt = coords[idx];
            var cross = document.getElementById('kChartCross');
            var halo = document.getElementById('kChartHalo');
            var bead = document.getElementById('kChartBead');
            var tip = document.getElementById('kChartTooltip');
            if (cross) { cross.setAttribute('x1', pt.x.toFixed(1)); cross.setAttribute('x2', pt.x.toFixed(1)); }
            if (halo) { halo.setAttribute('cx', pt.x.toFixed(1)); halo.setAttribute('cy', pt.y.toFixed(1)); }
            if (bead) { bead.setAttribute('cx', pt.x.toFixed(1)); bead.setAttribute('cy', pt.y.toFixed(1)); }
            if (tip) {
                var leftPct = Math.max(14, Math.min(86, (pt.x / w) * 100));
                var topPct = Math.max(18, (pt.y / h) * 100);
                tip.style.left = leftPct.toFixed(1) + '%';
                tip.style.top = topPct.toFixed(1) + '%';
                tip.innerHTML =
                    '<span class="chart-tooltip-val tabular">' + maskedOr('+' + fmtNum(pt.v, 2) + ' DCR', '+••.•• DCR') + '</span>' +
                    '<span class="chart-tooltip-date">' + esc(pt.d) + '</span>';
            }
        }

        function onPointer(clientX) {
            var rect = svg.getBoundingClientRect();
            var rel = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
            var idx = Math.round(rel * (coords.length - 1));
            if (idx !== state.hoveredChartIdx) updatePoint(idx);
        }

        svg.addEventListener('mousemove', function (e) { onPointer(e.clientX); });
        svg.addEventListener('touchmove', function (e) {
            if (e.touches && e.touches[0]) onPointer(e.touches[0].clientX);
        }, { passive: true });
    }

    /* ---- dcrtime File Drop & Live SHA-256 Bindings ---- */
    function computeTextDigest(str) {
        var trimmed = (str || '').trim();
        if (/^[0-9a-fA-F]{64}$/.test(trimmed)) {
            state.tsDigest = trimmed.toLowerCase();
            return Promise.resolve(state.tsDigest);
        }
        var enc = new TextEncoder();
        return sha256Hex(enc.encode(str || '')).then(function (hex) {
            state.tsDigest = hex;
            return hex;
        });
    }

    function handleTsAnchorFile(file) {
        if (!file) return;
        state.tsFileName = file.name + ' (' + file.size.toLocaleString('en-US') + ' bytes · hashed locally)';
        file.arrayBuffer().then(sha256Hex).then(function (hex) {
            state.tsDigest = hex;
            state.tsText = hex;
            showWinToast('Hashed ' + file.name + ' locally via SHA-256', 'mint');
            render();
        });
    }

    function handleTsVerifyFile(file) {
        if (!file) return;
        if (/\.json$/i.test(file.name)) {
            file.text().then(function (txt) {
                try {
                    var parsed = JSON.parse(txt);
                    var digest = parsed.digest || (parsed.digests && parsed.digests[0] && parsed.digests[0].digest) || '';
                    if (/^[0-9a-fA-F]{64}$/.test(digest)) {
                        state.tsVerifyInput = digest.toLowerCase();
                        state.tsVerdict = {
                            tone: 'mint',
                            title: 'Offline Merkle Proof Verified (.dcrtime.json)',
                            detail: 'Digest ' + shortHex(digest) + ' matches Merkle root in ' + file.name + ' without any network call.'
                        };
                        showWinToast('Verified offline .dcrtime.json proof', 'mint');
                        render();
                        return;
                    }
                } catch (e) { }
                state.tsVerdict = { tone: 'danger', title: 'Invalid Proof Bundle', detail: 'Could not parse a valid dcrtime v2 proof inside ' + file.name + '.' };
                render();
            });
            return;
        }
        file.arrayBuffer().then(sha256Hex).then(function (hex) {
            state.tsVerifyInput = hex;
            runTsVerify();
        });
    }

    function runTsVerify() {
        var q = state.tsVerifyInput.trim().toLowerCase();
        if (!/^[0-9a-fA-F]{64}$/.test(q)) {
            state.tsVerdict = { tone: 'danger', title: 'Invalid SHA-256 Digest', detail: 'Enter a 64-character hexadecimal SHA-256 digest or drop a file.' };
            render();
            return;
        }
        var match = state.timestamps.find(function (t) { return t.digest.toLowerCase() === q; });
        if (match && match.status === 'Anchored') {
            state.tsVerdict = {
                tone: 'mint',
                title: 'Anchored & Verified on Decred Mainnet',
                detail: match.label + ' · Anchored ' + match.time + ' · Tx ' + shortHex(match.tx) + (state.strictPrivacy ? ' (verified offline from local ledger)' : '')
            };
            showWinToast('Digest verified against Decred Merkle anchor', 'mint');
        } else if (match && match.status === 'Pending') {
            state.tsVerdict = {
                tone: 'accent',
                title: 'Pending Next Hourly Anchor',
                detail: match.label + ' is queued at dcrtime. Click "Refresh Pending" to simulate block anchoring.'
            };
        } else if (state.strictPrivacy) {
            state.tsVerdict = {
                tone: 'accent',
                title: 'Strict Privacy Mode: Online Lookup Blocked',
                detail: 'Digest not found in local proof ledger. Drop a .dcrtime.json proof bundle to verify offline.'
            };
        } else {
            state.tsVerdict = {
                tone: 'danger',
                title: 'Digest Not Found on dcrtime',
                detail: shortHex(q) + ' has not been anchored yet. Submit it using "Anchor Digest on Decred".'
            };
        }
        render();
    }

    function bindDcrtimeInputs() {
        var fileIn = document.getElementById('kTsFileInput');
        var drop = document.getElementById('kTsDropzone');
        var verFileIn = document.getElementById('kTsVerifyFileInput');
        var verDrop = document.getElementById('kTsVerifyDrop');

        if (fileIn) fileIn.addEventListener('change', function () { if (fileIn.files[0]) handleTsAnchorFile(fileIn.files[0]); });
        if (verFileIn) verFileIn.addEventListener('change', function () { if (verFileIn.files[0]) handleTsVerifyFile(verFileIn.files[0]); });

        [
            { el: drop, handler: handleTsAnchorFile },
            { el: verDrop, handler: handleTsVerifyFile }
        ].forEach(function (pair) {
            if (!pair.el) return;
            pair.el.addEventListener('dragover', function (e) { e.preventDefault(); pair.el.classList.add('drag-over'); });
            pair.el.addEventListener('dragleave', function () { pair.el.classList.remove('drag-over'); });
            pair.el.addEventListener('drop', function (e) {
                e.preventDefault();
                pair.el.classList.remove('drag-over');
                if (e.dataTransfer && e.dataTransfer.files[0]) pair.handler(e.dataTransfer.files[0]);
            });
        });
    }

    /* ---- Async Animations (Arti Tor Bootstrap & Blockchain Rescan) ---- */
    var artiTimers = [];
    function runArtiBootstrap() {
        artiTimers.forEach(clearTimeout);
        artiTimers = [];
        state.torBootstrapping = true;
        state.torBootstrapPct = 25;
        addLog('INFO', 'koban-tor: starting embedded arti-client (127.0.0.1:0 loopback SOCKS5 bridge)');
        render();

        artiTimers.push(setTimeout(function () {
            if (state.torMode !== 1) return;
            state.torBootstrapPct = 65;
            addLog('INFO', 'koban-tor: fetching directory consensus & building guard circuits (65%)');
            render();
        }, 420));

        artiTimers.push(setTimeout(function () {
            if (state.torMode !== 1) return;
            state.torBootstrapPct = 100;
            state.torBootstrapping = false;
            addLog('INFO', 'koban-tor: Arti Tor circuits ready (100%) · per-service IsolationToken active');
            showWinToast('Built-In Arti Tor circuits ready (100%)', 'mint');
            render();
        }, 900));
    }

    function runRescan() {
        if (state.rescanActive) return;
        state.rescanActive = true;
        state.rescanPct = 18;
        addLog('INFO', 'purse-spv: rescanning compact block filters from birthday height');
        render();
        var steps = [44, 73, 100];
        steps.forEach(function (pct, i) {
            setTimeout(function () {
                state.rescanPct = pct;
                if (pct >= 100) {
                    state.rescanActive = false;
                    addLog('INFO', 'purse-spv: blockchain rescan complete (height 1,073,412)');
                    showWinToast('Blockchain rescan complete', 'mint');
                }
                render();
            }, (i + 1) * 420);
        });
    }

    /* ============================================================
       Delegated Event Handling inside #kobanWindow
       ============================================================ */
    function setRoute(idx, opts) {
        if (idx < 0 || idx >= ROUTE_META.length) return;
        state.launcherVisible = false;
        state.route = idx;
        if (opts && typeof opts.txSubTab === 'number') state.txSubTab = opts.txSubTab;
        if (viewportEl) viewportEl.scrollTop = 0;
        render();
    }

    // Rail clicks
    winEl.querySelectorAll('.rail-item[data-route]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            setRoute(parseInt(btn.getAttribute('data-route'), 10));
        });
    });

    var collapseBtn = document.getElementById('railCollapseBtn');
    var expandBtn = document.getElementById('railExpandBtn');
    if (collapseBtn) collapseBtn.addEventListener('click', function () { state.railCollapsed = true; syncShellChrome(); });
    if (expandBtn) expandBtn.addEventListener('click', function () { state.railCollapsed = false; syncShellChrome(); });

    var walletSwitcherBtn = document.getElementById('walletSwitcherBtn');
    if (walletSwitcherBtn) {
        walletSwitcherBtn.addEventListener('click', function () {
            state.launcherVisible = true;
            state.launcherTab = 0;
            render();
        });
    }

    var railStatusPill = document.getElementById('railStatusPill');
    if (railStatusPill) {
        railStatusPill.addEventListener('click', function () { setRoute(8); });
    }

    if (maskBtnEl) {
        maskBtnEl.addEventListener('click', function () {
            state.hideBalances = !state.hideBalances;
            showWinToast(state.hideBalances ? 'Balances masked (Ctrl+H)' : 'Balances visible', 'accent');
            render();
        });
    }

    if (lockBtnEl) {
        lockBtnEl.addEventListener('click', function () {
            if (state.hardwareDevice) {
                state.launcherVisible = true;
                state.launcherTab = 3;
                render();
                return;
            }
            if (state.locked) {
                openUnlockModal();
            } else {
                state.locked = true;
                addLog('INFO', 'koban-core: wallet locked · spending keys cleared from memory');
                showWinToast('Wallet locked (Ctrl+L)', 'accent');
                render();
            }
        });
    }

    // Main delegated click handler for route viewport & launcher
    winEl.addEventListener('click', function (e) {
        var el = e.target.closest('button, tr, [data-open-tx], [data-nav-route]');
        if (!el) return;

        // Copy helper inside demo window
        var copyVal = el.getAttribute('data-copy-demo');
        if (copyVal !== null) {
            site.copyText(copyVal, '', true);
            showWinToast(el.getAttribute('data-copy-label') || 'Copied to clipboard', 'mint');
            return;
        }

        // Overview actions
        var ovAct = el.getAttribute('data-overview-act');
        if (ovAct === 'send') { setRoute(1, { txSubTab: 1 }); return; }
        if (ovAct === 'receive') { setRoute(1, { txSubTab: 2 }); return; }
        if (ovAct === 'stake') { setRoute(3); return; }

        if (el.hasAttribute('data-nav-route')) {
            setRoute(parseInt(el.getAttribute('data-nav-route'), 10));
            return;
        }

        if (el.hasAttribute('data-open-tx')) {
            state.selectedTxIdx = parseInt(el.getAttribute('data-open-tx'), 10);
            state.txSubTab = 0;
            setRoute(1);
            return;
        }

        if (el.hasAttribute('data-reward-range')) {
            state.rewardRangeIdx = parseInt(el.getAttribute('data-reward-range'), 10);
            state.hoveredChartIdx = 9;
            render();
            return;
        }

        // Transactions
        if (el.hasAttribute('data-tx-subtab')) {
            state.txSubTab = parseInt(el.getAttribute('data-tx-subtab'), 10);
            render();
            return;
        }
        if (el.hasAttribute('data-tx-filter')) {
            state.txFilter = el.getAttribute('data-tx-filter');
            render();
            return;
        }
        if (el.hasAttribute('data-select-tx')) {
            var ti = parseInt(el.getAttribute('data-select-tx'), 10);
            state.selectedTxIdx = state.selectedTxIdx === ti ? -1 : ti;
            render();
            return;
        }
        if (el.hasAttribute('data-close-tx-drawer')) {
            state.selectedTxIdx = -1;
            render();
            return;
        }
        if (el.hasAttribute('data-fill-demo-uri')) {
            state.sendForm.to = 'Dsb4n9K7vC2qH5wM8zY1fA6dE3rU7tX2qN9k';
            state.sendForm.amount = '12.5000';
            state.sendForm.opReturn = 'rosen:erg:9f4a8c21b7e0';
            showWinToast('Parsed decred: bridge payment URI', 'mint');
            render();
            return;
        }
        if (el.hasAttribute('data-send-max')) {
            var acc = state.accounts.find(function (a) { return a.name === state.sendForm.account; });
            var maxAmt = Math.max(0, (acc ? acc.spendable : state.spendable) - 0.0005);
            state.sendForm.amount = maxAmt.toFixed(4);
            render();
            return;
        }
        if (el.hasAttribute('data-review-send')) {
            var parsed = parseDecredInput(state.sendForm.to);
            var dest = parsed ? parsed.address : state.sendForm.to.trim();
            var amt = parseFloat(state.sendForm.amount);
            var fee = state.sendForm.opReturn.trim() ? 0.0005 : 0.0003;
            if (!dest || dest.length < 24 || !/^[DTS]/.test(dest)) {
                showWinToast('Enter a valid Decred address (starts with Ds…)', 'danger');
                return;
            }
            if (!amt || amt <= 0) {
                showWinToast('Enter a valid amount greater than 0 DCR', 'danger');
                return;
            }
            if (amt + fee > state.spendable) {
                showWinToast('Insufficient spendable balance (' + fmtNum(state.spendable, 2) + ' DCR available)', 'danger');
                return;
            }
            requireUnlocked(function () {
                openConfirmSendModal({
                    to: dest,
                    amount: amt,
                    fee: fee,
                    opReturn: state.sendForm.opReturn.trim(),
                    account: state.sendForm.account
                });
            });
            return;
        }
        if (el.hasAttribute('data-rotate-receive')) {
            state.receiveIdx = (state.receiveIdx + 1) % RECEIVE_ADDRESSES.length;
            showWinToast('Derived fresh receive address', 'mint');
            render();
            return;
        }
        if (el.hasAttribute('data-save-qr')) {
            var rAddr = RECEIVE_ADDRESSES[state.receiveIdx % RECEIVE_ADDRESSES.length];
            var rUri = 'decred:' + rAddr + (state.receiveAmount.trim() ? '?amount=' + encodeURIComponent(state.receiveAmount.trim()) : '');
            downloadFile('koban-receive-' + rAddr.slice(0, 8) + '.svg', renderQrSvg(rUri), 'image/svg+xml');
            showWinToast('Saved branded receive QR SVG', 'mint');
            return;
        }

        // Privacy
        if (el.hasAttribute('data-toggle-mix')) {
            requireUnlocked(function () {
                state.mixEnabled = !state.mixEnabled;
                addLog('INFO', 'purse-mixclient: StakeShuffle mixing ' + (state.mixEnabled ? 'resumed' : 'paused'));
                showWinToast(state.mixEnabled ? 'StakeShuffle mixing resumed' : 'StakeShuffle mixing paused', state.mixEnabled ? 'mint' : 'accent');
                render();
            });
            return;
        }
        if (el.hasAttribute('data-advance-mix')) {
            requireUnlocked(function () {
                state.mixEnabled = true;
                if (state.mixStage < 3) {
                    state.mixStage += 1;
                    showWinToast('Epoch #' + state.mixEpoch.toLocaleString('en-US') + ' → ' + EPOCH_STAGES[state.mixStage].name, 'mint');
                } else {
                    var moved = Math.min(state.unmixedDcr, 32.00);
                    if (moved > 0) {
                        state.unmixedDcr = Math.max(0, state.unmixedDcr - moved);
                        state.mixedDcr += moved;
                        var mAcc = state.accounts.find(function (a) { return a.name === 'mixed'; });
                        var uAcc = state.accounts.find(function (a) { return a.name === 'unmixed'; });
                        if (mAcc) { mAcc.spendable += moved; mAcc.total += moved; }
                        if (uAcc) { uAcc.spendable = Math.max(0, uAcc.spendable - moved); uAcc.total = Math.max(0, uAcc.total - moved); }
                    }
                    state.mixEpoch += 1;
                    state.mixStage = 0;
                    var txId = (Date.now().toString(16) + 'c4a2e8b19d7f5036e2c4a8b19d7f5036e2c4a8b19d7f5036').slice(0, 64);
                    state.mixHistory.unshift({
                        epoch: '#' + state.mixEpoch.toLocaleString('en-US'),
                        time: 'Just now',
                        peers: 8,
                        amount: fmtNum(moved || 16.0, 4) + ' DCR',
                        fee: '0.0004',
                        tx: shortHex(txId),
                        status: 'Completed'
                    });
                    state.transactions.unshift({
                        id: txId,
                        type: 'mix',
                        title: 'StakeShuffle Mix',
                        subtitle: 'Epoch #' + state.mixEpoch.toLocaleString('en-US') + ' · 8 peers',
                        amount: moved || 16.0,
                        fee: 0.0004,
                        status: 'Mempool (0 conf)',
                        confirmations: 0,
                        account: 'mixed',
                        time: 'Just now',
                        address: RECEIVE_ADDRESSES[1],
                        opReturn: ''
                    });
                    addLog('INFO', 'purse-mixclient: CoinJoin epoch #' + state.mixEpoch + ' broadcast (' + fmtNum(moved || 16.0, 2) + ' DCR)');
                    showWinToast('CoinJoin epoch #' + state.mixEpoch.toLocaleString('en-US') + ' broadcast!', 'mint');
                }
                render();
            });
            return;
        }
        var pTog = el.getAttribute('data-priv-toggle');
        if (pTog) {
            state[pTog] = !state[pTog];
            render();
            return;
        }
        if (el.hasAttribute('data-mix-target')) {
            var delta = parseInt(el.getAttribute('data-mix-target'), 10);
            state.mixTargetPct = Math.max(50, Math.min(100, state.mixTargetPct + delta));
            render();
            return;
        }

        // Staking
        if (el.hasAttribute('data-toggle-autostake')) {
            state.autoStake = !state.autoStake;
            showWinToast(state.autoStake ? 'Auto-Staking enabled' : 'Auto-Staking paused', state.autoStake ? 'mint' : 'accent');
            render();
            return;
        }
        if (el.hasAttribute('data-apply-reserve')) {
            var resIn = document.getElementById('kReserveInput');
            var val = Math.max(0, parseInt(resIn ? resIn.value : state.liquidReserve, 10) || 0);
            state.liquidReserve = val;
            showWinToast('Liquid reserve updated to ' + val + ' DCR', 'mint');
            render();
            return;
        }
        if (el.hasAttribute('data-toggle-vsp-picker')) {
            state.showVspPicker = !state.showVspPicker;
            render();
            return;
        }
        if (el.hasAttribute('data-use-auto-vsp')) {
            state.autoVsp = true;
            state.activeVsp = 'dcrvsp.com';
            state.showVspPicker = false;
            showWinToast('Auto-VSP selected dcrvsp.com (0.50% fee)', 'mint');
            render();
            return;
        }
        if (el.hasAttribute('data-select-vsp')) {
            state.activeVsp = el.getAttribute('data-select-vsp');
            state.autoVsp = false;
            state.showVspPicker = false;
            showWinToast('Active VSP set to ' + state.activeVsp, 'mint');
            render();
            return;
        }
        if (el.hasAttribute('data-ticket-filter')) {
            state.ticketFilter = el.getAttribute('data-ticket-filter');
            render();
            return;
        }
        if (el.hasAttribute('data-buy-ticket')) {
            var cost = state.ticketPrice + 0.0005;
            if (state.spendable < cost) {
                showWinToast('Need ' + fmtNum(cost, 2) + ' DCR spendable to buy a ticket', 'danger');
                return;
            }
            requireUnlocked(function () {
                state.spendable = Math.max(0, state.spendable - cost);
                state.staked += state.ticketPrice;
                var mAcc = state.accounts.find(function (a) { return a.name === 'mixed'; });
                if (mAcc) mAcc.spendable = Math.max(0, mAcc.spendable - cost);
                var tHash = (Date.now().toString(16) + 'a4f9c2e1b80d7365a4f9c2e1b80d7365a4f9c2e1b80d7365').slice(0, 64);
                state.tickets.unshift({
                    hash: tHash.slice(0, 8) + '...' + tHash.slice(-4),
                    status: 'Immature',
                    price: state.ticketPrice,
                    vsp: state.activeVsp,
                    age: 'Just now',
                    reward: '—'
                });
                state.transactions.unshift({
                    id: tHash,
                    type: 'ticket',
                    title: 'Ticket Purchased',
                    subtitle: 'VSP ' + state.activeVsp + ' · Immature',
                    amount: -state.ticketPrice,
                    fee: 0.0005,
                    status: 'Mempool (0 conf)',
                    confirmations: 0,
                    account: 'mixed',
                    time: 'Just now',
                    address: RECEIVE_ADDRESSES[3],
                    opReturn: ''
                });
                addLog('INFO', 'purse-ticketbuyer: purchased ticket ' + shortHex(tHash) + ' via ' + state.activeVsp);
                showWinToast('Purchased PoS ticket via ' + state.activeVsp, 'mint');
                render();
            });
            return;
        }

        // Governance
        if (el.hasAttribute('data-gov-tab')) {
            state.govTab = parseInt(el.getAttribute('data-gov-tab'), 10);
            render();
            return;
        }
        if (el.hasAttribute('data-select-prop')) {
            state.selectedPropIdx = parseInt(el.getAttribute('data-select-prop'), 10);
            render();
            return;
        }
        if (el.hasAttribute('data-vote-prop')) {
            var choice = el.getAttribute('data-vote-prop');
            requireUnlocked(function () {
                var p = state.proposals[state.selectedPropIdx];
                if (!p) return;
                var weight = countLiveTickets();
                if (p.myVote === 'yes') p.yesVotes = Math.max(0, p.yesVotes - weight);
                if (p.myVote === 'no') p.noVotes = Math.max(0, p.noVotes - weight);
                p.myVote = choice;
                if (choice === 'yes') p.yesVotes += weight;
                if (choice === 'no') p.noVotes += weight;
                addLog('INFO', 'koban-services: cast Politeia ballot (' + choice.toUpperCase() + ', ' + weight + ' tickets) on #' + p.token);
                showWinToast('Cast ' + choice.toUpperCase() + ' ballot (' + weight + ' tickets)', 'mint');
                render();
            });
            return;
        }
        if (el.hasAttribute('data-vote-agenda')) {
            var parts = el.getAttribute('data-vote-agenda').split(':');
            var agIdx = parseInt(parts[0], 10);
            var agChoice = parts[1];
            requireUnlocked(function () {
                state.agendas[agIdx].myVote = agChoice;
                showWinToast('Updated ' + state.agendas[agIdx].id + ' preference to ' + agChoice.toUpperCase(), 'mint');
                render();
            });
            return;
        }
        if (el.hasAttribute('data-vote-tspend')) {
            var tParts = el.getAttribute('data-vote-tspend').split(':');
            var tsIdx = parseInt(tParts[0], 10);
            var tsChoice = tParts[1];
            requireUnlocked(function () {
                state.tspends[tsIdx].myVote = tsChoice;
                showWinToast('TSpend ' + state.tspends[tsIdx].shortHash + ' ballot set to ' + tsChoice.toUpperCase(), 'mint');
                render();
            });
            return;
        }

        // Accounts
        if (el.hasAttribute('data-start-new-acc')) {
            state.creatingAccount = true;
            state.newAccountName = '';
            render();
            return;
        }
        if (el.hasAttribute('data-cancel-new-acc')) {
            state.creatingAccount = false;
            render();
            return;
        }
        if (el.hasAttribute('data-confirm-new-acc')) {
            var nInput = document.getElementById('kNewAccInput');
            var nm = (nInput ? nInput.value : state.newAccountName).trim();
            if (!nm) { showWinToast('Enter an account name', 'danger'); return; }
            requireUnlocked(function () {
                var nextIdx = state.accounts.reduce(function (m, a) { return Math.max(m, a.index); }, 0) + 1;
                state.accounts.push({ index: nextIdx, name: nm, role: 'Custom', spendable: 0, total: 0, addresses: 1 });
                state.creatingAccount = false;
                showWinToast('Created HD account "' + nm + '" (#' + nextIdx + ')', 'mint');
                render();
            });
            return;
        }
        if (el.hasAttribute('data-start-rename-acc')) {
            var rIdx = parseInt(el.getAttribute('data-start-rename-acc'), 10);
            state.renamingAccountIdx = rIdx;
            state.renameDraft = state.accounts[rIdx].name;
            render();
            return;
        }
        if (el.hasAttribute('data-cancel-rename-acc')) {
            state.renamingAccountIdx = -1;
            render();
            return;
        }
        if (el.hasAttribute('data-save-rename-acc')) {
            var sIdx = parseInt(el.getAttribute('data-save-rename-acc'), 10);
            var rin = document.getElementById('kRenameAccInput');
            var newName = (rin ? rin.value : state.renameDraft).trim();
            if (newName && state.accounts[sIdx]) {
                var oldName = state.accounts[sIdx].name;
                state.accounts[sIdx].name = newName;
                if (state.receiveAccount === oldName) state.receiveAccount = newName;
                if (state.sendForm.account === oldName) state.sendForm.account = newName;
                state.renamingAccountIdx = -1;
                showWinToast('Renamed account to "' + newName + '"', 'mint');
                render();
            }
            return;
        }
        if (el.hasAttribute('data-acc-receive')) {
            state.receiveAccount = el.getAttribute('data-acc-receive');
            setRoute(1, { txSubTab: 2 });
            return;
        }
        if (el.hasAttribute('data-acc-send')) {
            state.sendForm.account = el.getAttribute('data-acc-send');
            setRoute(1, { txSubTab: 1 });
            return;
        }

        // Timestamps (dcrtime)
        if (el.hasAttribute('data-ts-anchor')) {
            if (state.strictPrivacy) {
                showWinToast('Online anchoring paused in Strict Privacy Mode', 'accent');
                return;
            }
            var label = state.tsFileName ? state.tsFileName.split(' (')[0] : (state.tsText.slice(0, 36) || 'inline-digest');
            state.timestamps.unshift({
                label: label,
                digest: state.tsDigest,
                status: 'Pending',
                leaves: 1,
                chainTs: 0,
                time: 'Queued · Next hourly anchor',
                tx: '',
                merkleRoot: '',
                siblings: []
            });
            state.selectedTsIdx = 0;
            addLog('INFO', 'koban-services: submitted dcrtime digest ' + shortHex(state.tsDigest));
            showWinToast('Digest queued on dcrtime (click Refresh Pending to anchor)', 'mint');
            render();
            return;
        }
        if (el.hasAttribute('data-ts-refresh')) {
            var promoted = 0;
            state.timestamps.forEach(function (t) {
                if (t.status === 'Pending') {
                    t.status = 'Anchored';
                    t.chainTs = Math.floor(Date.now() / 1000);
                    t.time = 'Just now (Block 1,073,413)';
                    t.tx = '7c3e9a1f5b8d2046e9c1a7f3b5d82046e9c1a7f3b5d82046e9c1a7f3b5d89a2c';
                    t.merkleRoot = t.digest;
                    promoted++;
                }
            });
            showWinToast(promoted > 0 ? 'Anchored ' + promoted + ' pending digest(s) on-chain' : 'All digests are already anchored', 'mint');
            render();
            return;
        }
        if (el.hasAttribute('data-ts-verify')) {
            runTsVerify();
            return;
        }
        if (el.hasAttribute('data-ts-verify-sample')) {
            state.tsVerifyInput = state.timestamps[0].digest;
            runTsVerify();
            return;
        }
        if (el.hasAttribute('data-dismiss-verdict')) {
            state.tsVerdict = null;
            render();
            return;
        }
        if (el.hasAttribute('data-select-ts')) {
            var idxTs = parseInt(el.getAttribute('data-select-ts'), 10);
            state.selectedTsIdx = state.selectedTsIdx === idxTs ? -1 : idxTs;
            render();
            return;
        }
        if (el.hasAttribute('data-close-ts-drawer')) {
            state.selectedTsIdx = -1;
            render();
            return;
        }
        if (el.hasAttribute('data-export-proof')) {
            var rec = state.timestamps[parseInt(el.getAttribute('data-export-proof'), 10)];
            if (rec) {
                var bundle = {
                    version: 2,
                    source: rec.label,
                    digest: rec.digest,
                    status: rec.status,
                    chain_information: rec.tx ? {
                        chaintimestamp: rec.chainTs,
                        transaction: rec.tx,
                        merkleroot: rec.merkleRoot,
                        merklepath: { hashes: rec.siblings || [], flags: (rec.siblings || []).map(function () { return 1; }) }
                    } : null
                };
                downloadFile(rec.label.replace(/[^a-zA-Z0-9._-]/g, '_') + '.dcrtime.json', JSON.stringify(bundle, null, 2), 'application/json');
                showWinToast('Exported .dcrtime.json proof bundle', 'mint');
            }
            return;
        }

        // Tools
        if (el.hasAttribute('data-tools-tab')) {
            state.toolsTab = parseInt(el.getAttribute('data-tools-tab'), 10);
            render();
            return;
        }
        if (el.hasAttribute('data-tool-backup')) {
            downloadFile('koban-' + state.walletName.toLowerCase().replace(/\s+/g, '-') + '-demo.redb.json', JSON.stringify({
                format: 'koban-redb-demo-backup',
                wallet: state.walletName,
                network: 'mainnet',
                accounts: state.accounts.length,
                exportedAt: new Date().toISOString()
            }, null, 2), 'application/json');
            showWinToast('Exported verified wallet backup snapshot', 'mint');
            return;
        }
        if (el.hasAttribute('data-tool-rescan')) {
            runRescan();
            return;
        }
        if (el.hasAttribute('data-tool-reveal-seed')) {
            if (state.seedRevealed) {
                state.seedRevealed = false;
                render();
            } else {
                requireUnlocked(function () {
                    state.seedRevealed = true;
                    render();
                });
            }
            return;
        }
        if (el.hasAttribute('data-tool-sign')) {
            requireUnlocked(function () {
                var enc = new TextEncoder();
                sha256Hex(enc.encode(state.signAddress + '|' + state.signMessage)).then(function (h) {
                    state.signResult = 'H' + btoa(h.slice(0, 48)).replace(/=+$/, '');
                    showWinToast('Message signed with secp256k1 key', 'mint');
                    render();
                });
            });
            return;
        }
        if (el.hasAttribute('data-copy-to-verify')) {
            state.verifyAddress = state.signAddress;
            state.verifyMessage = state.signMessage;
            state.verifySig = state.signResult;
            state.verifyStatus = null;
            render();
            return;
        }
        if (el.hasAttribute('data-tool-verify')) {
            var enc = new TextEncoder();
            sha256Hex(enc.encode(state.verifyAddress + '|' + state.verifyMessage)).then(function (h) {
                var expected = 'H' + btoa(h.slice(0, 48)).replace(/=+$/, '');
                var ok = state.verifySig.trim() === expected;
                state.verifyStatus = ok
                    ? { ok: true, text: 'Valid signature for ' + shortHex(state.verifyAddress) }
                    : { ok: false, text: 'Signature does not match address and message' };
                render();
            });
            return;
        }
        if (el.hasAttribute('data-log-filter')) {
            state.logFilter = el.getAttribute('data-log-filter');
            render();
            return;
        }
        if (el.hasAttribute('data-copy-logs')) {
            var dump = state.logs.map(function (l) { return l.ts + ' [' + l.lvl + '] ' + l.msg; }).join('\n');
            site.copyText(dump, '', true);
            showWinToast('Diagnostic logs copied to clipboard', 'mint');
            return;
        }

        // Settings
        if (el.hasAttribute('data-settings-theme')) {
            var thIdx = parseInt(el.getAttribute('data-settings-theme'), 10);
            site.setTheme(thIdx, true);
            return;
        }
        if (el.hasAttribute('data-settings-sync')) {
            state.syncMode = parseInt(el.getAttribute('data-settings-sync'), 10);
            var sNames = ['SPV compact filters', 'Managed dcroxide full node', 'External TLS RPC node'];
            addLog('INFO', 'koban-node: sync backend switched to ' + sNames[state.syncMode]);
            showWinToast('Sync backend: ' + sNames[state.syncMode], 'mint');
            render();
            return;
        }
        if (el.hasAttribute('data-settings-tor')) {
            state.torMode = parseInt(el.getAttribute('data-settings-tor'), 10);
            if (state.torMode === 1) {
                runArtiBootstrap();
            } else {
                artiTimers.forEach(clearTimeout);
                state.torBootstrapping = false;
                state.torBootstrapPct = 100;
                showWinToast(state.torMode === 2 ? 'Routing via External SOCKS5 (' + state.socksAddr + ')' : 'Switched to Direct Clearnet', 'mint');
                render();
            }
            return;
        }
        if (el.hasAttribute('data-apply-socks')) {
            showWinToast('SOCKS5 proxy ' + state.socksAddr + ' reachable (stream isolation ON)', 'mint');
            return;
        }
        if (el.hasAttribute('data-settings-explorer')) {
            state.explorerIdx = parseInt(el.getAttribute('data-settings-explorer'), 10);
            showWinToast('Block explorer set to ' + explorerName(), 'mint');
            render();
            return;
        }
        if (el.hasAttribute('data-settings-strict')) {
            state.strictPrivacy = !state.strictPrivacy;
            addLog('INFO', 'koban-core: Strict Privacy Mode ' + (state.strictPrivacy ? 'ENABLED' : 'DISABLED'));
            showWinToast(state.strictPrivacy ? 'Strict Privacy Mode enabled' : 'Strict Privacy Mode disabled', state.strictPrivacy ? 'accent' : 'mint');
            render();
            return;
        }

        // Launcher
        if (el.hasAttribute('data-close-launcher')) {
            state.launcherVisible = false;
            render();
            return;
        }
        if (el.hasAttribute('data-launcher-tab')) {
            state.launcherTab = parseInt(el.getAttribute('data-launcher-tab'), 10);
            render();
            return;
        }
        if (el.hasAttribute('data-open-wallet')) {
            var wIdx = parseInt(el.getAttribute('data-open-wallet'), 10);
            var w = state.savedWallets[wIdx];
            if (w) {
                state.walletName = w.name;
                state.launcherVisible = false;
                showWinToast('Opened wallet "' + w.name + '"', 'mint');
                render();
            }
            return;
        }
        if (el.hasAttribute('data-seed-fmt')) {
            state.launcherSeedFormat = el.getAttribute('data-seed-fmt');
            render();
            return;
        }
        if (el.hasAttribute('data-regen-seed')) {
            state.launcherSeedSetIdx += 1;
            showWinToast('Generated fresh CSPRNG seed words', 'mint');
            render();
            return;
        }
        if (el.hasAttribute('data-create-wallet')) {
            var wName = state.launcherNewName.trim() || 'New Wallet';
            state.savedWallets.push({ name: wName, network: 'Mainnet', balance: 0.00, mode: 'SPV · ' + state.launcherSeedFormat.toUpperCase(), active: true });
            state.walletName = wName;
            state.launcherVisible = false;
            showWinToast('Created encrypted wallet "' + wName + '"', 'mint');
            render();
            return;
        }
        if (el.hasAttribute('data-restore-wallet')) {
            var rName = state.launcherRestoreName.trim() || 'Restored Wallet';
            state.savedWallets.push({ name: rName, network: 'Mainnet', balance: 8128.2560, mode: 'SPV · Restored', active: true });
            state.walletName = rName;
            state.launcherVisible = false;
            showWinToast('Restored "' + rName + '" from birthday ' + state.launcherRestoreBirthday, 'mint');
            render();
            return;
        }
        if (el.hasAttribute('data-pair-hw')) {
            var hw = el.getAttribute('data-pair-hw');
            state.hardwareDevice = hw;
            state.locked = false;
            state.launcherVisible = false;
            showWinToast(hw ? 'Paired ' + hw + ' hardware signer' : 'Disconnected hardware signer', hw ? 'mint' : 'accent');
            render();
        }
    });

    // Delegated input & change handlers inside #kobanWindow
    winEl.addEventListener('input', function (e) {
        var id = e.target.id;
        if (id === 'kTxSearchInput') {
            state.txSearch = e.target.value;
            render();
            var refocused = document.getElementById('kTxSearchInput');
            if (refocused) { refocused.focus(); refocused.setSelectionRange(refocused.value.length, refocused.value.length); }
        } else if (id === 'kSendTo') {
            var parsed = parseDecredInput(e.target.value);
            if (parsed && /^decred:/i.test(e.target.value.trim())) {
                state.sendForm.to = parsed.address;
                if (parsed.amount) state.sendForm.amount = parsed.amount;
                if (parsed.opReturn) state.sendForm.opReturn = parsed.opReturn;
                showWinToast('Parsed decred: payment URI', 'mint');
                render();
            } else {
                state.sendForm.to = e.target.value;
            }
        } else if (id === 'kSendAmount') {
            state.sendForm.amount = e.target.value;
        } else if (id === 'kSendOpReturn') {
            state.sendForm.opReturn = e.target.value;
        } else if (id === 'kRecvAmount') {
            state.receiveAmount = e.target.value;
            render();
            var rIn = document.getElementById('kRecvAmount');
            if (rIn) { rIn.focus(); rIn.setSelectionRange(rIn.value.length, rIn.value.length); }
        } else if (id === 'kTsTextInput') {
            state.tsText = e.target.value;
            state.tsFileName = '';
            computeTextDigest(state.tsText).then(function (hex) {
                var box = viewportEl ? viewportEl.querySelector('.k-code-box') : null;
                if (box && state.route === 6) box.textContent = 'SHA-256: ' + hex;
            });
        } else if (id === 'kTsVerifyInput') {
            state.tsVerifyInput = e.target.value;
        } else if (id === 'kSignAddr') { state.signAddress = e.target.value; }
        else if (id === 'kSignMsg') { state.signMessage = e.target.value; }
        else if (id === 'kVerAddr') { state.verifyAddress = e.target.value; }
        else if (id === 'kVerMsg') { state.verifyMessage = e.target.value; }
        else if (id === 'kVerSig') { state.verifySig = e.target.value; }
        else if (id === 'kRpcHost') { state.rpcHost = e.target.value; }
        else if (id === 'kRpcUser') { state.rpcUser = e.target.value; }
        else if (id === 'kRpcCert') { state.rpcCert = e.target.value; }
        else if (id === 'kSocksAddr') { state.socksAddr = e.target.value; }
        else if (id === 'kNewWalletName') { state.launcherNewName = e.target.value; }
        else if (id === 'kRestoreName') { state.launcherRestoreName = e.target.value; }
        else if (id === 'kRestoreBirthday') { state.launcherRestoreBirthday = e.target.value; }
        else if (id === 'kRestoreSeed') { state.launcherRestoreSeed = e.target.value; }
    });

    winEl.addEventListener('change', function (e) {
        if (e.target.id === 'kSendAccount') {
            state.sendForm.account = e.target.value;
            render();
        } else if (e.target.id === 'kRecvAccount') {
            state.receiveAccount = e.target.value;
            render();
        }
    });

    /* ============================================================
       In-Window Ctrl+K Frosted Spotlight Command Palette (main.rs)
       ============================================================ */
    var currentCmdItems = [];

    function buildCommandItems(query) {
        var q = (query || '').trim();
        var ql = q.toLowerCase();
        var dynamic = [];

        // Smart Paste Detection (mirrors koban-app/src/main.rs)
        var parsedUri = parseDecredInput(q);
        if (parsedUri && parsedUri.address) {
            dynamic.push({
                title: 'Send DCR to Pasted Address / Payment URI',
                sub: parsedUri.address + (parsedUri.amount ? ' · ' + parsedUri.amount + ' DCR' : ''),
                badge: 'Smart Send',
                run: function () {
                    state.sendForm.to = parsedUri.address;
                    if (parsedUri.amount) state.sendForm.amount = parsedUri.amount;
                    if (parsedUri.opReturn) state.sendForm.opReturn = parsedUri.opReturn;
                    setRoute(1, { txSubTab: 1 });
                    showWinToast('Pre-filled Send form from pasted URI/address', 'mint');
                }
            });
        }
        if (/^[0-9a-fA-F]{64}$/.test(q)) {
            dynamic.push({
                title: 'Search Transaction History for Hash',
                sub: shortHex(q),
                badge: 'Tx Lookup',
                run: function () {
                    state.txSearch = q;
                    setRoute(1, { txSubTab: 0 });
                }
            });
            dynamic.push({
                title: 'Verify Digest in dcrtime',
                sub: 'Check Decred blockchain Merkle proof for ' + shortHex(q),
                badge: 'dcrtime',
                run: function () {
                    state.tsVerifyInput = q;
                    setRoute(6);
                    runTsVerify();
                }
            });
        }

        var base = [
            { title: 'Go to Overview', sub: 'Balance, StakeShuffle telemetry, Staking rewards', badge: '^1', run: function () { setRoute(0); } },
            { title: 'Send DCR', sub: 'Open Transactions → Send DCR composer', badge: 'Action', run: function () { setRoute(1, { txSubTab: 1 }); } },
            { title: 'Receive DCR (Branded QR)', sub: 'Generate EcLevel::H receive QR & payment URI', badge: 'Action', run: function () { setRoute(1, { txSubTab: 2 }); } },
            { title: 'Go to Transactions Activity', sub: 'Search and inspect wallet transaction history', badge: '^2', run: function () { setRoute(1, { txSubTab: 0 }); } },
            { title: 'Go to Privacy · StakeShuffle', sub: 'Mix status, 4-step epoch pipeline, automation', badge: '^3', run: function () { setRoute(2); } },
            { title: 'Go to Staking · Auto-VSP', sub: 'Liquid reserve, VSP directory, ticket ledger', badge: '^4', run: function () { setRoute(3); } },
            { title: 'Go to Governance', sub: 'Politeia proposals, Consensus Agendas, TSpends', badge: '^5', run: function () { setRoute(4); } },
            { title: 'Go to Accounts', sub: 'Manage mixed, unmixed, and custom HD accounts', badge: '^6', run: function () { setRoute(5); } },
            { title: 'Go to Timestamps · dcrtime', sub: 'Hash local files via SHA-256 and verify Merkle proofs', badge: '^7', run: function () { setRoute(6); } },
            { title: 'Go to Security & Tools', sub: 'Backup .redb, rescan, message signing, logs', badge: '^8', run: function () { setRoute(7); } },
            { title: 'Go to Settings', sub: '5 themes, SPV/dcroxide, Arti Tor, Strict Privacy', badge: '^9', run: function () { setRoute(8); } },
            { title: 'Switch or Create Wallet (Launcher)', sub: 'Open Launcher, generate BIP-39/PGP seed, pair hardware', badge: 'Wallet', run: function () { state.launcherVisible = true; state.launcherTab = 0; render(); } },
            { title: state.hideBalances ? 'Show Balances' : 'Hide Balances (Privacy Mask)', sub: 'Toggle balance masking across every view', badge: '^H', run: function () { state.hideBalances = !state.hideBalances; render(); } },
            { title: state.locked ? 'Unlock Wallet' : 'Lock Wallet', sub: 'Toggle wallet memory lock state', badge: '^L', run: function () { if (state.locked) openUnlockModal(); else { state.locked = true; render(); } } },
            { title: 'Toggle Floating Navigation Rail', sub: 'Collapse or expand the left glass rail', badge: '^B', run: function () { state.railCollapsed = !state.railCollapsed; syncShellChrome(); } },
            { title: 'Theme: Obsidian & Gold', sub: 'Switch to dark obsidian glass palette', badge: 'Theme', run: function () { site.setTheme('obsidian-gold', true); } },
            { title: 'Theme: Washi & Ink', sub: 'Switch to light ceramic glass palette', badge: 'Theme', run: function () { site.setTheme('washi-ink', true); } },
            { title: 'Theme: Decred Modern', sub: 'Switch to pure-black OLED smoked glass', badge: 'Theme', run: function () { site.setTheme('decred-modern', true); } },
            { title: 'Theme: Decred Blue', sub: 'Switch to sapphire glass over Decred navy', badge: 'Theme', run: function () { site.setTheme('decred-blue', true); } },
            { title: 'Theme: Stealth', sub: 'Switch to jet-black carbon & platinum', badge: 'Theme', run: function () { site.setTheme('stealth', true); } }
        ];

        var filtered = base.filter(function (item) {
            return !ql || (item.title + ' ' + item.sub + ' ' + item.badge).toLowerCase().indexOf(ql) !== -1;
        });
        return dynamic.concat(filtered);
    }

    function renderCommandList() {
        if (!cmdListEl) return;
        currentCmdItems = buildCommandItems(state.cmdQuery);
        state.cmdSelectedIdx = 0;
        if (!currentCmdItems.length) {
            cmdListEl.innerHTML = '<div style="padding:18px;text-align:center;color:var(--text-muted);font-size:12.5px">No matching actions</div>';
            return;
        }
        cmdListEl.innerHTML = currentCmdItems.map(function (it, idx) {
            return '<button type="button" class="k-cmd-row' + (idx === 0 ? ' selected' : '') + '" role="option" data-cmd-exec="' + idx + '">' +
                '<div><span class="k-cmd-row-title">' + esc(it.title) + '</span><span class="k-cmd-row-sub">' + esc(it.sub) + '</span></div>' +
                '<span class="k-pill k-pill-neutral mono">' + esc(it.badge) + '</span>' +
            '</button>';
        }).join('');
    }

    function highlightCommand(nextIdx) {
        if (!cmdListEl || !currentCmdItems.length) return;
        state.cmdSelectedIdx = (nextIdx + currentCmdItems.length) % currentCmdItems.length;
        cmdListEl.querySelectorAll('.k-cmd-row').forEach(function (row, i) {
            row.classList.toggle('selected', i === state.cmdSelectedIdx);
            if (i === state.cmdSelectedIdx) row.scrollIntoView({ block: 'nearest' });
        });
    }

    function openCommandPalette(returnEl) {
        if (!cmdOverlayEl) return;
        state.cmdOpen = true;
        state.cmdReturnFocus = returnEl || document.activeElement;
        state.cmdQuery = '';
        cmdOverlayEl.hidden = false;
        if (cmdInputEl) {
            cmdInputEl.value = '';
            renderCommandList();
            cmdInputEl.focus();
        }
    }

    function closeCommandPalette(restoreFocus) {
        if (!cmdOverlayEl || cmdOverlayEl.hidden) return;
        state.cmdOpen = false;
        cmdOverlayEl.hidden = true;
        var target = state.cmdReturnFocus;
        state.cmdReturnFocus = null;
        if (restoreFocus && target && typeof target.focus === 'function') {
            requestAnimationFrame(function () { target.focus(); });
        }
    }

    var simCmdBtn = document.getElementById('simCmdBtn');
    if (simCmdBtn) simCmdBtn.addEventListener('click', function () { openCommandPalette(simCmdBtn); });
    if (cmdEscBtnEl) cmdEscBtnEl.addEventListener('click', function () { closeCommandPalette(true); });
    if (cmdOverlayEl) {
        cmdOverlayEl.addEventListener('click', function (e) {
            if (e.target === cmdOverlayEl) closeCommandPalette(true);
        });
    }
    if (cmdListEl) {
        cmdListEl.addEventListener('click', function (e) {
            var row = e.target.closest('[data-cmd-exec]');
            if (!row) return;
            var item = currentCmdItems[parseInt(row.getAttribute('data-cmd-exec'), 10)];
            closeCommandPalette(false);
            if (item) item.run();
        });
    }
    if (cmdInputEl) {
        cmdInputEl.addEventListener('input', function () {
            state.cmdQuery = cmdInputEl.value;
            renderCommandList();
        });
        cmdInputEl.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowDown') { e.preventDefault(); highlightCommand(state.cmdSelectedIdx + 1); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); highlightCommand(state.cmdSelectedIdx - 1); }
            else if (e.key === 'Enter' && currentCmdItems[state.cmdSelectedIdx]) {
                e.preventDefault();
                e.stopPropagation();
                var chosen = currentCmdItems[state.cmdSelectedIdx];
                closeCommandPalette(false);
                chosen.run();
            }
        });
    }

    /* ============================================================
       Desktop Keyboard Shortcuts (mirrors app.slint)
       Ctrl+K, Ctrl+B, Ctrl+H, Ctrl+L, Ctrl+1..9, Escape
       ============================================================ */
    document.addEventListener('keydown', function (e) {
        var mod = e.ctrlKey || e.metaKey;
        var tag = document.activeElement ? document.activeElement.tagName : '';
        var inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

        if (mod && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            if (state.cmdOpen) closeCommandPalette(true);
            else openCommandPalette(document.activeElement);
            return;
        }
        if (mod && !inInput && e.key.toLowerCase() === 'b') {
            e.preventDefault();
            state.railCollapsed = !state.railCollapsed;
            syncShellChrome();
            return;
        }
        if (mod && !inInput && e.key.toLowerCase() === 'h') {
            e.preventDefault();
            state.hideBalances = !state.hideBalances;
            showWinToast(state.hideBalances ? 'Balances masked' : 'Balances visible', 'accent');
            render();
            return;
        }
        if (mod && !inInput && e.key.toLowerCase() === 'l') {
            e.preventDefault();
            if (state.locked) openUnlockModal();
            else { state.locked = true; showWinToast('Wallet locked', 'accent'); render(); }
            return;
        }
        if (mod && !inInput && e.key >= '1' && e.key <= '9') {
            e.preventDefault();
            setRoute(parseInt(e.key, 10) - 1);
            return;
        }
        if (e.key === 'Escape') {
            if (state.cmdOpen) { closeCommandPalette(true); return; }
            if (confirmModalEl && !confirmModalEl.hidden) { closeConfirmSendModal(); return; }
            if (unlockModalEl && !unlockModalEl.hidden) { closeUnlockModal(); return; }
            if (state.launcherVisible) { state.launcherVisible = false; render(); return; }
            if (state.selectedTxIdx >= 0) { state.selectedTxIdx = -1; render(); return; }
            if (state.selectedTsIdx >= 0) { state.selectedTsIdx = -1; render(); return; }
            dismissWinToast();
        }
    });

    // Keep Settings theme bar & Receive QR medallion synced when page theme changes
    window.addEventListener('koban:themechange', function () {
        if (state.route === 8 || state.route === 1 || state.launcherVisible) {
            render();
        }
    });

    window.addEventListener('resize', function () {
        positionSegBars(winEl);
    });

    // Expose public API for app.js
    window.KobanDemo = {
        setRoute: setRoute,
        openCommandPalette: openCommandPalette,
        render: render
    };

    // Initial SHA-256 digest & first desktop render
    computeTextDigest(state.tsText).then(function () {
        render();
    });
})();

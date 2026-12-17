/* ============================================================
   Decred Koban (koban.dcr.pw) — Site Controller
   Global 5-theme glass engine, install tabs, clipboard, and
   bridge to the embedded desktop wallet (koban-demo.js).
   ============================================================ */
(function () {
    'use strict';

    var THEME_ORDER = ['obsidian-gold', 'washi-ink', 'decred-modern', 'decred-blue', 'stealth'];

    var THEMES = {
        'obsidian-gold': {
            index: 0,
            name: 'Obsidian & Gold',
            short: 'Obsidian',
            swatch: 'swatch-obsidian',
            metaColor: '#060911',
            logo: 'assets/images/koban-logo.svg'
        },
        'washi-ink': {
            index: 1,
            name: 'Washi & Ink',
            short: 'Washi',
            swatch: 'swatch-washi',
            metaColor: '#f3f1ea',
            logo: 'assets/images/koban-logo.svg'
        },
        'decred-modern': {
            index: 2,
            name: 'Decred Modern',
            short: 'Modern',
            swatch: 'swatch-modern',
            metaColor: '#000000',
            logo: 'assets/images/koban-logo-blue.svg'
        },
        'decred-blue': {
            index: 3,
            name: 'Decred Blue',
            short: 'Blue',
            swatch: 'swatch-blue',
            metaColor: '#061133',
            logo: 'assets/images/koban-logo-blue.svg'
        },
        'stealth': {
            index: 4,
            name: 'Stealth',
            short: 'Stealth',
            swatch: 'swatch-stealth',
            metaColor: '#000000',
            logo: 'assets/images/koban-logo-stealth.svg'
        }
    };

    var activeTheme = document.documentElement.dataset.theme || 'obsidian-gold';
    if (!THEMES[activeTheme]) activeTheme = 'obsidian-gold';

    /* ---- Page Toast & Clipboard ---- */
    var toastEl = document.getElementById('toast');
    var toastMsg = document.getElementById('toastMessage');
    var copyStatus = document.getElementById('copyStatus');
    var toastTimer = null;

    function showPageToast(message) {
        if (!toastEl || !toastMsg) return;
        toastMsg.textContent = message;
        toastEl.classList.add('show');
        toastEl.setAttribute('aria-hidden', 'false');
        if (copyStatus) copyStatus.textContent = message;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
            toastEl.classList.remove('show');
            toastEl.setAttribute('aria-hidden', 'true');
        }, 2300);
    }

    function fallbackCopy(text, onDone) {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (e) { }
        document.body.removeChild(ta);
        if (onDone) onDone();
    }

    function copyText(text, label, quiet) {
        var done = function () {
            if (!quiet) showPageToast(label || 'Copied to clipboard');
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(done, function () {
                fallbackCopy(text, done);
            });
        } else {
            fallbackCopy(text, done);
        }
    }

    document.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-copy-target], [data-copy-raw]');
        if (!btn) return;
        var raw = btn.getAttribute('data-copy-raw');
        if (raw) {
            copyText(raw, 'Copied to clipboard');
            return;
        }
        var targetId = btn.getAttribute('data-copy-target');
        var el = targetId ? document.getElementById(targetId) : null;
        if (el) {
            copyText(el.textContent.trim(), 'Command copied to clipboard');
        }
    });

    /* ---- Global Five-Theme Manager ---- */
    var themeMenuBtn = document.getElementById('themeMenuBtn');
    var themeMenu = document.getElementById('themeMenu');
    var activeThemeSwatch = document.getElementById('activeThemeSwatch');
    var activeThemeLabel = document.getElementById('activeThemeLabel');
    var metaThemeColor = document.getElementById('metaThemeColor');

    function setTheme(themeIdOrIdx, persist) {
        var themeId = typeof themeIdOrIdx === 'number'
            ? (THEME_ORDER[themeIdOrIdx] || 'obsidian-gold')
            : themeIdOrIdx;
        if (!THEMES[themeId]) themeId = 'obsidian-gold';
        var cfg = THEMES[themeId];
        activeTheme = themeId;
        document.documentElement.dataset.theme = themeId;

        if (metaThemeColor) metaThemeColor.setAttribute('content', cfg.metaColor);
        if (activeThemeSwatch) activeThemeSwatch.className = 'swatch-dot ' + cfg.swatch;
        if (activeThemeLabel) activeThemeLabel.textContent = cfg.short;

        document.querySelectorAll('[data-koban-logo]').forEach(function (img) {
            img.src = cfg.logo;
        });

        document.querySelectorAll('[data-theme-select]').forEach(function (el) {
            var isMatch = el.getAttribute('data-theme-select') === themeId;
            if (el.getAttribute('role') === 'menuitemradio') {
                el.setAttribute('aria-checked', String(isMatch));
            } else {
                el.setAttribute('aria-pressed', String(isMatch));
            }
        });

        if (persist) {
            try { localStorage.setItem('koban-theme', themeId); } catch (e) { }
        }

        window.dispatchEvent(new CustomEvent('koban:themechange', {
            detail: { id: themeId, index: cfg.index, config: cfg }
        }));
    }

    function toggleThemeMenu(force) {
        if (!themeMenu || !themeMenuBtn) return;
        var open = typeof force === 'boolean' ? force : !themeMenu.classList.contains('open');
        themeMenu.classList.toggle('open', open);
        themeMenuBtn.setAttribute('aria-expanded', String(open));
    }

    if (themeMenuBtn) {
        themeMenuBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            toggleThemeMenu();
        });
    }

    document.addEventListener('click', function (e) {
        if (themeMenu && themeMenu.classList.contains('open') && !e.target.closest('.theme-dropdown')) {
            toggleThemeMenu(false);
        }
    });

    document.querySelectorAll('[data-theme-select]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            setTheme(btn.getAttribute('data-theme-select'), true);
            toggleThemeMenu(false);
        });
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') toggleThemeMenu(false);
    });

    /* ---- Mac vs PC Keyboard Hint Labels ---- */
    var isApple = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');
    var cmdKbdLabel = document.getElementById('cmdKbdLabel');
    var simCmdKbd = document.getElementById('simCmdKbd');
    if (isApple) {
        if (cmdKbdLabel) cmdKbdLabel.textContent = '⌘K';
        if (simCmdKbd) simCmdKbd.textContent = '⌘K';
    }

    /* ---- Header Command Trigger & Deep-Link Bridges ---- */
    var cmdTrigger = document.getElementById('cmdTrigger');
    if (cmdTrigger) {
        cmdTrigger.addEventListener('click', function () {
            var showcase = document.getElementById('showcase');
            if (showcase) showcase.scrollIntoView({ behavior: 'smooth', block: 'center' });
            if (window.KobanDemo && typeof window.KobanDemo.openCommandPalette === 'function') {
                window.KobanDemo.openCommandPalette(cmdTrigger);
            }
        });
    }

    document.querySelectorAll('[data-jump-route]').forEach(function (link) {
        link.addEventListener('click', function () {
            var idx = parseInt(link.getAttribute('data-jump-route'), 10);
            if (!isNaN(idx) && window.KobanDemo && typeof window.KobanDemo.setRoute === 'function') {
                window.KobanDemo.setRoute(idx);
            }
        });
    });

    /* ---- Install Tabs (WAI-ARIA Tablist + Platform Detection) ---- */
    var installTabs = Array.prototype.slice.call(document.querySelectorAll('.install-tab[data-install-tab]'));

    function activateInstallTab(tabKey, focusTab) {
        installTabs.forEach(function (tab) {
            var match = tab.getAttribute('data-install-tab') === tabKey;
            tab.setAttribute('aria-selected', String(match));
            tab.tabIndex = match ? 0 : -1;
            var panelId = tab.getAttribute('aria-controls');
            var panel = panelId ? document.getElementById(panelId) : null;
            if (panel) panel.classList.toggle('active', match);
            if (match && focusTab) tab.focus();
        });
    }

    installTabs.forEach(function (tab, idx) {
        tab.addEventListener('click', function () {
            activateInstallTab(tab.getAttribute('data-install-tab'), false);
        });
        tab.addEventListener('keydown', function (e) {
            var nextIdx = null;
            if (e.key === 'ArrowRight') nextIdx = (idx + 1) % installTabs.length;
            else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + installTabs.length) % installTabs.length;
            else if (e.key === 'Home') nextIdx = 0;
            else if (e.key === 'End') nextIdx = installTabs.length - 1;
            if (nextIdx !== null) {
                e.preventDefault();
                activateInstallTab(installTabs[nextIdx].getAttribute('data-install-tab'), true);
            }
        });
    });

    var ua = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || navigator.userAgent || '';
    if (/Win/i.test(ua)) activateInstallTab('windows', false);
    else if (/Mac/i.test(ua)) activateInstallTab('macos', false);
    else if (/Linux/i.test(ua)) activateInstallTab('linux', false);
    else activateInstallTab('source', false);

    /* ---- Public Bridge ---- */
    window.KobanSite = {
        THEMES: THEMES,
        THEME_ORDER: THEME_ORDER,
        setTheme: setTheme,
        getTheme: function () { return activeTheme; },
        getThemeIndex: function () { return THEMES[activeTheme].index; },
        getLogoSrc: function () { return THEMES[activeTheme].logo; },
        copyText: copyText,
        showPageToast: showPageToast,
        isApple: isApple
    };

    // Sync logos, active swatches, and aria states with initial theme
    setTheme(activeTheme, false);
})();

// ============================================================================
// ICONS.JS — one line-icon set for every mode (UI only, no engine logic)
//
// The builder used emoji as icons everywhere (🏀 🛡️ ⚔️ 🏆 …), many of them
// coming from engine data (synergy and trait icons) that must not change.
// This file:
//   • injects one inline SVG sprite (24×24 line icons, stroke = currentColor),
//   • exposes ic(name) for markup that wants an icon directly,
//   • swaps any known emoji in the page's text for its sprite icon — once at
//     load and then on every DOM change (a MutationObserver runs before the
//     browser paints, so the emoji never shows).
// Icons are sized to the surrounding text (1.15em) and inherit its colour.
// ============================================================================
(function () {
    'use strict';

    const P = {
        ball: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M5.6 5.6c3.6 3.4 3.6 9.4 0 12.8M18.4 5.6c-3.6 3.4-3.6 9.4 0 12.8"/>',
        shield: '<path d="M12 3l7 3v6c0 4.5-3 7.7-7 9-4-1.3-7-4.5-7-9V6z"/>',
        star: '<path d="M12 3.5l2.6 5.5 6 .7-4.4 4.1 1.2 6-5.4-3-5.4 3 1.2-6L3.4 9.7l6-.7z"/>',
        scale: '<path d="M12 4v16M8 20h8M5 7h14M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/>',
        target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
        spacing: '<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>',
        trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8M10 17h4"/>',
        warning: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.01"/>',
        battery: '<rect x="3" y="8" width="16" height="9" rx="2"/><path d="M21 11v3M7 11v3M11 11v3"/>',
        ice: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>',
        bolt: '<path d="M13 3 5 13h6l-1 8 8-10h-6z"/>',
        bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
        coin: '<circle cx="12" cy="12" r="9"/><path d="M14.6 9.4c-.5-.9-1.4-1.4-2.6-1.4-1.5 0-2.6.8-2.6 2s1.1 1.7 2.6 2 2.6.8 2.6 2-1.1 2-2.6 2c-1.2 0-2.1-.5-2.6-1.4M12 6.5V8M12 16v1.5"/>',
        user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
        users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 2.9-6 6.5-6s6.5 2.5 6.5 6"/><circle cx="17" cy="9" r="3"/><path d="M17.5 14c2.4.3 4 2.3 4 5"/>',
        cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
        glasses: '<circle cx="6.5" cy="14" r="3.5"/><circle cx="17.5" cy="14" r="3.5"/><path d="M10 14h4M3 13l1.5-5M21 13l-1.5-5"/>',
        ruler: '<path d="M4 4v16h16z"/><path d="M8 16h3M8 12v4M4 8h2M4 12h2M4 16h2"/>',
        fin: '<path d="M3 18c5-1 9-6 11-13 1 5 3 9 7 13z"/><path d="M2 21h20"/>',
        clipboard: '<rect x="5.5" y="4.5" width="13" height="16.5" rx="2"/><rect x="9" y="2.5" width="6" height="3.5" rx="1"/><path d="M9 11h6M9 15h6"/>',
        clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M10 2h4"/>',
        versus: '<path d="M5 4l14 14M19 4 5 18M15 18l3 3M6 21l3-3M4 4h3.5M4 4v3.5M20 4h-3.5M20 4v3.5"/>',
        xcircle: '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
        home: '<path d="M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-5h4v5"/>',
        dot: '<circle cx="12" cy="12" r="6" fill="currentColor" stroke="none"/>',
        lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
        check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
        x: '<path d="M6 6l12 12M18 6 6 18"/>',
        refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/>',
        dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.3" fill="currentColor"/><circle cx="15" cy="15" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/>',
        medal: '<circle cx="12" cy="15" r="5"/><path d="M8.5 3l3.5 7M15.5 3 12 10"/>',
        crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
        heartbreak: '<path d="M12 20s-8-4.7-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.3 12 20 12 20z"/><path d="M12 7l-1.5 4 3 2-1.5 4"/>',
        burst: '<path d="M12 2l2 6 6-2-3 5 5 3-6 1 1 6-5-4-5 4 1-6-6-1 5-3-3-5 6 2z"/>',
        save: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
        sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
        fast: '<path d="M4 6l7 6-7 6M12 6l7 6-7 6"/>',
        towers: '<path d="M8 21V5M16 21V5M5 21h14M8 9h8M8 14h8"/>',
        waves: '<path d="M3 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>',
        arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
        handshake: '<path d="M3 11l4-4 5 3 5-3 4 4M7 13l3 3 2-1 2 2 3-3M3 11v4l4 2M21 11v4l-4 2"/>',
    };

    // Emoji → icon. Longest sequences first so ZWJ/variation forms match whole.
    const EMOJI = {
        '🧑‍🤝‍🧑': 'users', '🏀': 'ball', '🛡️': 'shield', '🛡': 'shield', '⭐': 'star', '★': 'star', '⚖️': 'scale', '⚖': 'scale',
        '🎯': 'target', '🏹': 'spacing', '🏆': 'trophy', '⚠️': 'warning', '⚠': 'warning', '🔋': 'battery',
        '🧊': 'ice', '⚡': 'bolt', '🧠': 'bulb', '🪙': 'coin', '💰': 'coin', '💸': 'coin', '🫵': 'user',
        '🤖': 'cpu', '🤓': 'glasses', '📐': 'ruler', '🦈': 'fin', '📋': 'clipboard', '⏱️': 'clock', '⏱': 'clock',
        '⚔️': 'versus', '⚔': 'versus', '💀': 'xcircle', '🏠': 'home', '🟡': 'dot:p1', '🔵': 'dot:p2',
        '🔒': 'lock', '✅': 'check', '✓': 'check', '❌': 'x', '✕': 'x', '🔄': 'refresh', '↺': 'refresh', '↻': 'refresh',
        '🎲': 'dice', '🎖️': 'medal', '🎖': 'medal', '🥈': 'medal', '👑': 'crown', '💔': 'heartbreak', '💥': 'burst',
        '💾': 'save', '☀️': 'sun', '☀': 'sun', '🏃': 'fast', '🗼': 'towers', '🌊': 'waves', '➜': 'arrow', '🤝': 'handshake',
    };
    const keys = Object.keys(EMOJI).sort((a, b) => b.length - a.length)
        .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const RE = new RegExp('(' + keys.join('|') + ')\\uFE0F?', 'gu');
    const TEST = new RegExp('(' + keys.join('|') + ')', 'u');

    function ic(name, extra) {
        const [base, variant] = String(name).split(':');
        return '<svg class="ic ic-' + base + (variant ? ' ic-' + variant : '') + (extra ? ' ' + extra : '') +
            '" aria-hidden="true" focusable="false"><use href="#i-' + base + '"/></svg>';
    }
    window.ic = ic;

    // Sprite: one hidden <svg> of <symbol>s.
    const sprite = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    sprite.setAttribute('id', 'cv-sprite');
    sprite.setAttribute('aria-hidden', 'true');
    sprite.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    sprite.innerHTML = Object.entries(P).map(([k, v]) =>
        '<symbol id="i-' + k + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + v + '</symbol>').join('');
    document.body.insertBefore(sprite, document.body.firstChild);

    // Text nodes that can't hold markup just lose the emoji.
    const PLAIN = new Set(['OPTION', 'TITLE', 'TEXTAREA', 'SCRIPT', 'STYLE', 'INPUT']);

    function swapNode(t) {
        const s = t.nodeValue;
        if (!s || !TEST.test(s)) return;
        const parent = t.parentNode;
        if (!parent || parent.closest && parent.closest('svg')) return;
        if (PLAIN.has(parent.nodeName)) { t.nodeValue = s.replace(RE, '').replace(/^\s+/, ''); return; }
        const frag = document.createDocumentFragment();
        let last = 0;
        s.replace(RE, (m, key, off) => {
            if (off > last) frag.appendChild(document.createTextNode(s.slice(last, off)));
            const tpl = document.createElement('template');
            tpl.innerHTML = ic(EMOJI[key]);
            frag.appendChild(tpl.content.firstChild);
            last = off + m.length;
            return m;
        });
        if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
        parent.replaceChild(frag, t);
    }
    function swapTree(root) {
        if (root.nodeType === 3) { swapNode(root); return; }
        if (root.nodeType !== 1 || root.id === 'cv-sprite') return;
        const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const list = [];
        while (w.nextNode()) list.push(w.currentNode);
        list.forEach(swapNode);
    }
    window.cvSwapIcons = swapTree;

    swapTree(document.body);
    new MutationObserver((muts) => {
        muts.forEach((m) => {
            if (m.type === 'characterData') swapNode(m.target);
            else m.addedNodes.forEach(swapTree);
        });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
})();

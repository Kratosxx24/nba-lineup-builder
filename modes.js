// ════════════════════════════════════════════════════════════════════════════
// MODES.JS — moving between Home, Dynasty Roulette, PvP Draft and Practice,
// plus the few helpers the result screens share.
//
// Roulette runs inside #builder-view (it borrows the old Lineup Builder's roster,
// scoreboard and report). PvP and Practice are the two halves of duel.js.
// Each mode has an address, so refresh, the back button and links all work:
//   (none) Home   #roulette   #pvp   #pvp/CODE (an online room)   #practice   #guide/SECTION
// Load after duel.js and conference.js.
// ════════════════════════════════════════════════════════════════════════════

// ── Series playback (PvP and Practice result screens) ───────
// Steps through the games of a finished series: reveals each game row,
// ticks the scoreboard and plays a tick, then the win/loss sound and
// onDone(). Everything it touches is looked up inside `root`, so a result
// panel left in another (hidden) mode can never receive this score.
// Timers are kept per owner so leaving a mode can
// cancel them. With prefers-reduced-motion, or `instant`, the final state
// shows at once with no sound.
const SeriesPlayback = (function () {
    const running = {};   // owner -> [timeout ids]

    function reducedMotion() {
        return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }
    function cancel(owner) {
        (running[owner] || []).forEach(clearTimeout);
        delete running[owner];
    }
    function showAllRows(root) {
        root.querySelectorAll('.game-row-reveal').forEach(row => {
            row.style.transition = 'none';
            row.style.opacity = '1';
            row.style.transform = 'none';
        });
    }
    // Sounds only while the owning view is on screen.
    function sound(viewId, name) {
        if (typeof playSound !== 'function') return;
        const v = document.getElementById(viewId);
        if (v && v.classList.contains('active')) playSound(name);
    }
    function pop(el) {
        el.classList.remove('landed');
        void el.offsetWidth;
        el.classList.add('landed');
    }

    // o: { owner, viewId, root, games, stepMs, instant, onDone }
    function play(o) {
        cancel(o.owner);
        if (!o.root || !o.root.isConnected) return;
        if (o.instant || reducedMotion()) {
            showAllRows(o.root);
            o.onDone();
            return;
        }
        const uEl = o.root.querySelector('.rs-wins[data-side="user"]');
        const oEl = o.root.querySelector('.rs-wins[data-side="opp"]');
        const ids = running[o.owner] = [];
        let u = 0, p = 0;
        o.games.forEach((g, i) => {
            ids.push(setTimeout(() => {
                o.root.querySelectorAll(`.game-row-reveal[data-game-idx="${i}"]`).forEach(row => { row.style.opacity = '1'; row.style.transform = 'none'; });
                if (g.userWon) { u++; if (uEl) { uEl.textContent = u; pop(uEl); } }
                else           { p++; if (oEl) { oEl.textContent = p; pop(oEl); } }
                if (i === o.games.length - 1) {
                    sound(o.viewId, u > p ? 'win' : 'loss');
                    ids.push(setTimeout(() => { delete running[o.owner]; o.onDone(); }, 380));
                } else {
                    sound(o.viewId, 'draft');
                }
            }, o.stepMs * (i + 1)));
        });
    }
    return { play, cancel };
})();
window.SeriesPlayback = SeriesPlayback;

function drColor(dr) {
    if (dr >= 94) return '#a855f7';
    if (dr >= 88) return '#ef4444';
    if (dr >= 80) return '#f97316';
    if (dr >= 70) return '#FDB927';
    return '#22c55e';
}

function gameTagChip(tag, userWon) {
    const map = {
        iron:     { icon: '🔋', text: 'Iron Man held up', color: '#22d3ee' },
        iq:       { icon: '🧠', text: 'Decoded their sets', color: '#a78bfa' },
        blitz:    { icon: '⚡', text: 'Blitzed early', color: '#facc15' },
        survive:  { icon: '🛡️', text: 'Owned elimination', color: '#fb923c' },
        tight:    { icon: '⏱️', text: 'Came down to the wire', color: '#94a3b8' },
        clutch:   { icon: '🧊', text: 'Closed it out', color: '#22c55e' },
        noclutch: { icon: '💔', text: 'No closer — collapsed late', color: '#ef4444' },
        blowout:  { icon: '💥', text: userWon ? 'Statement blowout' : 'Got run off the floor', color: '#94a3b8' },
    };
    return map[tag.t] || null;
}

const CV_MODES = {
    home:     { view: 'home',     title: 'Court Vision' },
    roulette: { view: 'roulette', title: 'Dynasty Roulette · Court Vision' },
    pvp:      { view: 'duel',     title: 'PvP Draft · Court Vision' },
    practice: { view: 'duel',     title: 'Practice · Court Vision' },
    guide:    { view: 'guide',    title: 'Guide · Court Vision' }
};
let cvMode = 'home', cvFirst = true;

// The address decides the mode. Anything unknown (old quiz links, say) is Home.
function cvModeFromHash() {
    const h = location.hash.slice(1).split('/')[0];   // #pvp/CODE is an online room
    return Object.hasOwn(CV_MODES, h) ? h : 'home';
}

// Anything after #pvp/ is meant as a room code; the room server says if there is no such room.
const cvRoomFromHash = () => (location.hash.match(/^#pvp\/([^/?&]+)/)?.[1] || '').toUpperCase();

// Go to a mode. fromAddress: the address already changed (back button, first load).
function cvGo(mode, fromAddress) {
    if (!Object.hasOwn(CV_MODES, mode)) mode = 'home';
    if (mode !== 'guide' && Guide.backToGame()) return;   // guide.js: a tab opened over a live game
    const view = CV_MODES[mode].view;
    cvMenu(false);
    // Set before anything is shown, so no other mode's styles ever paint.
    document.body.setAttribute('data-mode', view);
    if (typeof leaveBuilderPanels === 'function') leaveBuilderPanels();
    Duel.leave();
    if (view !== 'roulette' && window.CONFERENCE_MODE) exitConferenceMode();   // parks the run

    document.getElementById('home-view').hidden = view !== 'home';
    document.getElementById('builder-view').style.display = view === 'roulette' ? 'flex' : 'none';
    const duel = document.getElementById('duel-view');
    duel.style.display = view === 'duel' ? 'flex' : 'none';
    duel.classList.toggle('active', view === 'duel');
    if (view !== 'duel') duel.innerHTML = '';   // rebuilt from state on return

    cvMode = mode;
    if (mode === 'pvp') Pvp.address(cvRoomFromHash());
    if (view === 'duel') Duel.open(mode === 'pvp' ? 'pvp' : 'cpu');
    else if (view === 'roulette' && !window.CONFERENCE_MODE) setConferenceMode();
    else if (view === 'home') cvPaintHome();
    else if (view === 'guide') Guide.open();

    if (!fromAddress && cvModeFromHash() !== mode) {
        history.pushState(null, '', mode === 'home' ? location.pathname + location.search : '#' + mode);
        if (mode === 'pvp') Pvp.showRoom();
    }
    document.title = CV_MODES[mode].title;
    cvSyncNav();
    if (cvFirst) cvFirst = false;   // page load: leave scroll and focus alone
    else {
        window.scrollTo(0, 0);   // instant jump (no smooth scroll)
        cvFocusHead();
    }
    if (mode === 'guide') Guide.land();
}

// Move focus to the new view's visible h1 (it gets tabindex=-1), so keyboard
// and screen-reader users start at the top of the new mode.
function cvFocusHead() {
    const h = [...document.querySelectorAll('h1')].find(el => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
    });
    if (!h) return;
    if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1');
    h.focus({ preventScroll: true });
}

function cvSyncNav() {
    document.querySelectorAll('#cv-nav [data-go]').forEach(el => {
        // Practice lives under PvP in the top bar; the phone menu lists both.
        const here = el.dataset.go === cvMode || (el.closest('.nav-links') && cvMode === 'practice' && el.dataset.go === 'pvp');
        if (here) el.setAttribute('aria-current', 'page');
        else el.removeAttribute('aria-current');
    });
}

// Home shows what is waiting: an unfinished Roulette run, a PvP draft in progress, a GM Mode league.
function cvPaintHome() {
    const run = window.rouletteProgress ? rouletteProgress() : null;
    document.getElementById('home-roulette-go').textContent =
        !run ? 'Spin' : run.done ? 'See your last run' : `Resume run · ${run.picked}/5`;
    document.getElementById('home-pvp-go').textContent = Pvp.underway() ? 'Back to your draft' : 'Start a draft';
    cvGmLeague(n => { document.getElementById('home-gm-go').textContent = n > 1 ? 'Back to your leagues' : n ? 'Back to your league' : 'Take over a team'; });
}

// How many GM Mode leagues are in this browser? Each has a key starting with "league:"; before
// leagues had places of their own there was just `main`. Only looks: GM Mode must be the one to create its
// storage, so when there is none yet, the open is cancelled and nothing is left behind.
function cvGmLeague(done) {
    try {
        const open = indexedDB.open('hoops-gm');
        open.onupgradeneeded = () => open.transaction.abort();
        open.onerror = e => { e.preventDefault(); done(0); };
        open.onsuccess = () => {
            const db = open.result;
            try {
                const store = db.transaction('leagues').objectStore('leagues');
                const old = store.count('main'), all = store.count(IDBKeyRange.bound('league:', 'league:\uffff'));
                all.onsuccess = () => done(all.result || old.result);
            } catch (e) { done(0); }
            db.close();   // finishes the read first, then lets go
        };
    } catch (e) { done(0); }
}

// First load: open the mode in the address. conference.js has loaded any saved run.
document.addEventListener('DOMContentLoaded', function () {
    document.documentElement.removeAttribute('data-boot');
    cvGo(cvModeFromHash(), true);
    window.addEventListener('popstate', function () {
        if (cvModeFromHash() !== cvMode) cvGo(cvModeFromHash(), true);
        else if (cvMode === 'pvp') Pvp.address(cvRoomFromHash());   // an invite link opened from PvP
        else if (cvMode === 'guide') Guide.moved();
    });
});

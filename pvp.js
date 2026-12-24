// ════════════════════════════════════════════════════════════════════════════
// PVP.JS — the screens of a PvP draft: setup, coin flip, draft, tale of the tape,
// series, and the picture you can send. The rules live in pvp-rules.js; this file
// sends actions to them and draws what comes back.
//
// The draft is saved as its list of actions, so a refresh picks up on the same pick.
// Online, the room keeps that list instead and this file draws what the room sends;
// `net` is null on one device.
// Shares duel.js's board pieces (duelRosterColHTML, duelCardBodyHTML, ...).
// ════════════════════════════════════════════════════════════════════════════
const PVP_COLORS = { p1: 'var(--pvp-p1)', p2: 'var(--pvp-p2)' };
const PVP_ICONS = { p1: '🟡', p2: '🔵' };

const Pvp = window.Pvp = (() => {
    const SAVE_KEY = 'pvp-draft', CLOCKS = [0, 15, 30, 60];
    const FLIP_MS = 2300, REEL_STEPS = 18;
    const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sound = name => { if (typeof playSound === 'function') playSound(name); };
    const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];
    // Ratings decide what a replay deals, so a draft saved before a data change is dropped.
    const dataStamp = db.length + ':' + db.reduce((a, p) => (a * 31 + p.ovr) % 1000003, 7);

    // What the players chose, kept between drafts.
    const setup = { names: { p1: '', p2: '' }, mode: 'classic', clock: 30, wins: { p1: 0, p2: 0 }, online: false };
    let log = [], s = null;                 // the draft: its actions, and the state they add up to
    let watched = false;                    // the series has been played out on screen
    let pending = null;                     // a card waiting for its slot
    let flipping = false, rolling = false, shownDeal = 0;
    let timers = [];
    let net = null;                         // {code, side, clock, here, votes, wins, up, ends, names} in an online room
    let invite = null;                      // {code, host, mode, clock} from an invite link, before joining
    let notice = '';                        // one line for the setup screen (room gone, can't connect...)

    const wins = () => net ? net.wins : setup.wins;
    const clockSecs = () => net ? net.clock : setup.clock;
    const myTurn = () => !net || PvpRules.turn(s) === net.side;
    const you = side => net && net.side === side ? ' <button class="pvp-rename" onclick="Pvp.rename()">(you, edit)</button>' : '';

    const name = side => (net && net.names[side]) || (s ? s.names[side] : '');
    const nameHTML = side => dEsc(name(side));
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const onScreen = () => duelRoot === 'pvp' && duelViewActive();
    const draw = focus => { if (onScreen()) { renderDuelView(); if (focus) duelFocus(focus); } };
    const underway = () => !!net || !!PvpOnline.liveRoom() || !!s && (s.phase === 'draft' || s.phase === 'matchup');

    // ── Saving ──
    function save() {
        if (net) return;   // the room keeps online drafts
        try { localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, data: dataStamp, setup, log, watched })); } catch (e) {}
    }
    // Online, only the choices (your name, the mode) are worth keeping here.
    function remember() {
        try {
            const d = JSON.parse(localStorage.getItem(SAVE_KEY)) || { v: 1, data: dataStamp, log: [], watched: false };
            localStorage.setItem(SAVE_KEY, JSON.stringify({ ...d, setup }));
        } catch (e) {}
    }
    (function load() {
        let d = null;
        try { d = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) {}
        if (!d || d.v !== 1 || !d.setup) return;
        for (const side of ['p1', 'p2']) {
            setup.names[side] = String(d.setup.names?.[side] ?? '').slice(0, 18);
            setup.wins[side] = Math.max(0, Math.min(999, Math.floor(+d.setup.wins?.[side]) || 0));
        }
        if (Object.hasOwn(PvpRules.MODES, d.setup.mode)) setup.mode = d.setup.mode;
        if (CLOCKS.includes(d.setup.clock)) setup.clock = d.setup.clock;
        setup.online = d.setup.online === true;
        if (d.data !== dataStamp || !Array.isArray(d.log) || !d.log.length) return;
        try { s = PvpRules.replay(d.log); } catch (e) { s = null; }
        if (!s) return;
        log = d.log; watched = d.watched === true; shownDeal = s.deals;
    })();

    // ── Actions: every change to a draft goes through here ──
    function send(action) {
        if (net) { PvpOnline.say({ t: 'act', a: action }); return false; }   // it comes back through receive()
        action.seed = newSeed();
        if (!PvpRules.apply(s, action)) return false;
        log.push(action);
        pending = null;
        save();
        return true;
    }
    function start() {
        const read = n => (document.getElementById('pvp-name-' + n)?.value ?? '').trim().slice(0, 18);
        const names = { p1: read(1) || 'Player 1', p2: read(2) || 'Player 2' };
        if (names.p1 === names.p2) names.p2 = names.p2.slice(0, 14) + ' (2)';
        // The running score belongs to a pair of names.
        if (names.p1 !== (setup.names.p1 || 'Player 1') || names.p2 !== (setup.names.p2 || 'Player 2')) setup.wins = { p1: 0, p2: 0 };
        setup.names = { p1: names.p1 === 'Player 1' ? '' : names.p1, p2: names.p2 === 'Player 2' ? '' : names.p2 };
        begin(names);
    }
    function begin(names) {
        stop();
        log = [{ t: 'start', seed: newSeed(), mode: setup.mode, names }];
        s = PvpRules.start(log[0]);
        watched = false; pending = null; shownDeal = 0; clock.key = null;
        save();
        setModeActiveDot('duel', true);
        flipping = true;
        sound('reroll');
        draw('.pvp-flip-skip');
        later(endFlip, FLIP_MS + 1100);
    }
    function endFlip() {
        if (!flipping) return;
        flipping = false;
        stop();
        draw('.duel-turn-banner');
    }
    function rematch() {
        if (!net) { begin({ ...s.names }); return; }
        PvpOnline.say({ t: 'rematch' });
    }

    function pick(idx, slot) {
        if (rolling || flipping || !s || s.phase !== 'draft' || !myTurn() || (net && !net.up)) return;
        const slots = PvpRules.legalSlots(s, idx);
        if (!slots.length) return;
        if (!slot && slots.length > 1) { pending = idx; draw('.duel-slot-choice-btn'); return; }
        if (send({ t: 'pick', n: s.n, side: PvpRules.turn(s), idx, slot: slot || slots[0] })) afterPick();
    }
    function cancelSlot() { const idx = pending; pending = null; draw(`.duel-card[data-idx="${idx}"]`); }
    function afterPick() {
        sound('draft');
        draw(s.phase === 'matchup' ? '.duel-fight-btn' : '.duel-turn-banner');
    }
    function respin() {
        if (rolling || !s || !myTurn()) return;
        if (send({ t: 'respin', n: s.n, side: PvpRules.turn(s) })) draw('.duel-turn-banner');
    }

    // ── The clock. Leaving the page pauses it; a refresh gives the pick a fresh one. ──
    const clock = { key: null, left: 0, at: 0, id: 0 };
    function runClock() {
        clearInterval(clock.id);
        if (held || !clockSecs() || !s || s.phase !== 'draft' || flipping || rolling) return;
        const key = s.n + '/' + s.deals;
        if (clock.key !== key) { clock.key = key; clock.left = clockSecs() * 1000; }
        if (net) clock.left = Math.min(clockSecs() * 1000, net.ends - Date.now());
        clock.at = Date.now();
        let said = Math.ceil(clock.left / 1000);
        const paint = () => {
            const now = Date.now();
            clock.left -= now - clock.at; clock.at = now;
            const secs = Math.max(0, Math.ceil(clock.left / 1000));
            const el = document.querySelector('#duel-view .pvp-clock');
            if (el) {
                el.firstElementChild.textContent = secs;
                el.style.setProperty('--left', Math.max(0, clock.left / (clockSecs() * 1000)));
                el.classList.toggle('low', secs <= 5);
            }
            if (secs !== said && secs <= 5 && secs > 0 && myTurn()) sound('tick');
            said = secs;
            if (clock.left > 0) return;
            clearInterval(clock.id);
            if (net) return;   // the room makes the pick
            if (send({ t: 'auto', n: s.n })) afterPick();
        };
        paint();
        if (clock.left > 0) clock.id = setInterval(paint, 200);
    }
    // The guide is open over a draft on one device: the clock waits. Online it can't.
    let held = false;
    function hold(on) {
        if (net || held === on) return;
        held = on;
        if (on) clearInterval(clock.id);
        else if (onScreen()) runClock();
    }
    function stop() { timers.forEach(clearTimeout); timers = []; clearInterval(clock.id); }

    // Leaving PvP for another screen. Coming back shows where things stand.
    function pause() {
        if (clock.id && s && s.phase === 'draft' && !flipping && !rolling && clock.key && clock.at) clock.left -= Date.now() - clock.at;
        stop();
        clock.at = 0;
        flipping = false; rolling = false;
        if (s) shownDeal = s.deals;
        if (s && s.phase === 'result' && !watched) { watched = true; save(); }
    }
    // Back to the setup screen: names, mode, clock and running score are kept.
    function reset() {
        stop();
        SeriesPlayback.cancel('duel');
        s = null; log = []; pending = null; flipping = false; rolling = false;
        if (net || invite) {
            PvpOnline.leave();
            net = null; invite = null;
            showCode('');
        }
        save();
        setModeActiveDot('duel', false);
    }
    function quit() { reset(); draw('#pvp-name-1'); }

    // ── Drawing ──
    function render(view) {
        clearInterval(clock.id);
        const el = document.createElement('div');
        view.appendChild(el);
        if (!s && (net || invite)) drawLobby(el);
        else if (!s) drawSetup(el);
        else if (flipping) drawFlip(el);
        else if (s.phase === 'draft') { drawDraft(el); if (s.mode === 'dynasty' && shownDeal !== s.deals) roll(el); shownDeal = s.deals; runClock(); }
        else if (s.phase === 'matchup') drawTape(el);
        else drawResult(el);
    }

    function drawSetup(el) {
        el.className = 'pvp-setup';
        const online = setup.online, { p1, p2 } = setup.wins, played = p1 || p2;
        const side = (key, n) => `
            <div class="pvp-side pvp-side-${key}">
                <label for="pvp-name-${n}">${online ? (n === 1 ? 'You' : 'Your friend') : 'Player ' + n}</label>
                ${online && n === 2 ? '<p class="pvp-note">Joins from the link you send</p>' : `<input id="pvp-name-${n}" class="pvp-name" maxlength="18" autocomplete="off" spellcheck="false"
                       enterkeyhint="${n === 1 ? 'next' : 'go'}" placeholder="${online ? 'Your name' : 'Enter a name'}" value="${dEsc(setup.names[key])}">`}
                ${online && n === 1 ? '<p class="pvp-need" role="alert"></p>' : ''}
            </div>`;
        const modes = Object.entries(PvpRules.MODES).map(([key, m]) => `
            <label class="pvp-mode"><input type="radio" name="pvp-mode" value="${key}" ${key === setup.mode ? 'checked' : ''}>
                <span><b>${m.name}</b><small>${m.line}</small></span></label>`).join('');
        const clocks = CLOCKS.map(c => `
            <label><input type="radio" name="pvp-clock" value="${c}" ${c === setup.clock ? 'checked' : ''}><span>${c ? c + 's' : 'Off'}</span></label>`).join('');
        el.innerHTML = `
            <fieldset class="pvp-where"><legend>Where</legend>
                <label><input type="radio" name="pvp-where" value="here" ${online ? '' : 'checked'}><span>On this device</span></label>
                <label><input type="radio" name="pvp-where" value="online" ${online ? 'checked' : ''}><span>Online</span></label></fieldset>
            ${notice ? `<p class="pvp-notice" role="alert">${notice}</p>` : ''}
            <div class="pvp-stage">
                ${side('p1', 1)}
                <div class="pvp-vs">${played && !online ? `<b aria-label="Series won so far: ${p1} to ${p2}">${p1}–${p2}</b><small>series won</small>` : '<b>VS</b>'}</div>
                ${side('p2', 2)}
            </div>
            <fieldset class="pvp-modes"><legend>Draft mode</legend>${modes}</fieldset>
            <div class="pvp-go">
                <fieldset class="pvp-clocks"><legend>Pick clock</legend>${clocks}</fieldset>
                <button class="duel-fight-btn" onclick="Pvp.${online ? 'host(this)' : 'start()'}">${online ? 'Create invite link' : 'Flip the coin and draft'}</button>
                <button class="duel-practice-link" onclick="cvGo('practice')">Nobody around? Practice vs the computer</button>
            </div>`;
        const [one, two] = el.querySelectorAll('.pvp-name');
        one.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (two) two.focus(); else el.querySelector('.duel-fight-btn').click(); } });
        two?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); start(); } });
        el.addEventListener('change', e => {
            if (e.target.name === 'pvp-mode') setup.mode = e.target.value;
            if (e.target.name === 'pvp-clock') setup.clock = +e.target.value;
            if (e.target.name === 'pvp-where') {
                setup.online = e.target.value === 'online'; notice = '';
                const typed = [...el.querySelectorAll('.pvp-name')].map(i => i.value);
                typed.forEach((v, i) => { setup.names[i ? 'p2' : 'p1'] = v.trim().slice(0, 18); });
                draw('[name=pvp-where]:checked');
            }
            save();
        });
    }

    function drawFlip(el) {
        const first = PvpRules.turn(s);
        el.className = 'pvp-flip';
        el.innerHTML = `
            <div class="pvp-stage pvp-flip-stage lands-${first} ${still() ? 'is-still' : ''}" style="--flip:${FLIP_MS}ms">
                <div class="pvp-flip-name pvp-side-p1">${nameHTML('p1')}</div>
                <div class="pvp-coin" aria-hidden="true"><i class="heads">${dEsc([...name('p1')][0] || '1')}</i><i class="tails">${dEsc([...name('p2')][0] || '2')}</i></div>
                <div class="pvp-flip-name pvp-side-p2">${nameHTML('p2')}</div>
                <p class="pvp-flip-call" role="status">${nameHTML(first)} picks first</p>
            </div>
            <button class="g-action-btn secondary pvp-flip-skip" onclick="Pvp.endFlip()">Skip</button>`;
    }

    function drawDraft(el) {
        const side = PvpRules.turn(s), color = PVP_COLORS[side], mode = PvpRules.MODES[s.mode];
        el.className = `duel-draft pvp-${s.mode}` + (mode.rounds && shownDeal !== s.deals && !still() ? ' new-board' : '');
        const cards = s.board.map((e, idx) => {
            const p = e.player, slots = PvpRules.legalSlots(s, idx), can = slots.length > 0 && myTurn(), choosing = pending === idx;
            const posHTML = e.eligible.map(pos => `<span class="duel-pos-tag ${slots.includes(pos) ? 'open' : ''}">${pos}</span>`).join('<span class="duel-pos-sep">/</span>');
            const chooser = choosing ? `
                <div class="duel-slot-choice" onclick="event.stopPropagation()">
                    ${slots.map(sl => `<button class="duel-slot-choice-btn" aria-label="Put ${dEsc(p.name)} at ${sl}" onclick="Pvp.pick(${idx},'${sl}')">${sl}</button>`).join('')}
                    <button class="duel-slot-choice-btn cancel" aria-label="Cancel slot choice" onclick="Pvp.cancelSlot()">✕</button>
                </div>` : '';
            return `
                <div class="duel-card line-card ${e.takenBy ? 'taken taken-' + e.takenBy : can ? 'clickable' : slots.length ? 'theirs' : 'dimmed'} ${choosing ? 'choosing' : ''}"
                     style="${Broadcast.kit(p)};--i:${idx}" data-idx="${idx}"
                     ${can && !choosing ? `onclick="Pvp.pick(${idx})" aria-label="Draft ${dEsc(p.name)}, ${dEsc(p.eraTeam)}, ${slots.join(' or ')}"` : ''}>
                    ${e.takenBy ? `<div class="duel-claim duel-claim-${e.takenBy}">${PVP_ICONS[e.takenBy]} ${e.takenBy.toUpperCase()}</div>` : ''}
                    ${duelCardBodyHTML(p, e.eligible.join('/'), duelTraitIcons(p).join(' '), posHTML)}
                    ${chooser}
                </div>`;
        }).join('');
        const rollBar = s.roll ? `
            <div class="pvp-roll">
                <div class="pvp-roll-name"><b>${dEsc(Dynasties.label(s.roll.teamKey, s.roll.decade))}</b> <em>${Dynasties.decadeLabel(s.roll.decade)}</em></div>
                ${s.n % 2 === 0 ? `<button onclick="Pvp.respin()" ${PvpRules.mayRespin(s, side) && myTurn() ? '' : 'disabled'}>${s.respins[side] ? 'Re-spin (1 left)' : 'Re-spin used'}</button>`
                                : `<span>${nameHTML(PvpRules.other(side))} has picked</span>`}
            </div>` : '';
        const last = s.picks[s.picks.length - 1];
        const feed = !last ? `🪙 <strong>${nameHTML(s.order[0])}</strong> won the coin flip and picks first.`
            : `${PVP_ICONS[last.side]} ${last.auto ? 'Time ran out: ' : ''}<strong>${nameHTML(last.side)}</strong> ${last.auto ? 'gets' : 'drafts'} <strong>${dEsc(last.player.name)}</strong> (${dEsc(last.player.eraTeam)}) at ${last.slot}`;
        el.innerHTML = `
            <div class="duel-draft-header" style="border-left:4px solid ${color}">
                <button class="duel-home-btn" onclick="duelConfirm(this, Pvp.quit)">← Quit</button>
                <div class="duel-turn-banner" tabindex="-1" style="--side-color:${color}"><span>${PVP_ICONS[side]} ${!net ? `${dEsc(name(side).toUpperCase())}<span class="pvp-your"> — YOUR PICK</span>` : myTurn() ? 'YOUR PICK' : `${dEsc(name(side).toUpperCase())} IS PICKING`}</span></div>
                <div class="duel-pick-count">${mode.rounds ? `<span class="pvp-round">Round ${PvpRules.round(s) + 1} / 5 · </span>` : ''}<span class="pvp-word">Pick </span>${s.n + 1} / 10</div>
                ${clockSecs() ? `<div class="pvp-clock" role="timer" aria-label="Seconds left"><b>${clockSecs()}</b></div>` : ''}
            </div>
            ${lineHTML()}
            <div class="duel-board">
                ${duelRosterColHTML(s.rosters.p1, PVP_ICONS.p1 + ' ' + nameHTML('p1') + you('p1'), PVP_COLORS.p1, side === 'p1')}
                <div class="pvp-middle">${rollBar}<div class="duel-pool" style="--pool-accent:${color}">${cards}</div></div>
                ${duelRosterColHTML(s.rosters.p2, PVP_ICONS.p2 + ' ' + nameHTML('p2') + you('p2'), PVP_COLORS.p2, side === 'p2')}
            </div>
            <div class="duel-feed" aria-live="polite"><div class="duel-feed-line duel-feed-${last ? last.side : s.order[0]}">${feed}</div></div>`;
        if (s.roll) Dynasties.tint(el.querySelector('.pvp-roll'), s.roll);
    }

    // Dynasty: the team and decade flicker past before the new board shows.
    function roll(el) {
        if (still()) return;
        const bar = el.querySelector('.pvp-roll'), label = bar.querySelector('b'), decade = bar.querySelector('em');
        const all = Dynasties.combos(), set = c => {
            label.textContent = Dynasties.label(c.teamKey, c.decade); decade.textContent = Dynasties.decadeLabel(c.decade); Dynasties.tint(bar, c);
        };
        rolling = true;
        el.classList.add('is-rolling');
        el.querySelector('.pvp-middle').inert = true;
        sound('reroll');
        let step = 0;
        (function flick() {
            if (step++ < REEL_STEPS) {
                set(all[Math.floor(Math.random() * all.length)]);
                sound('tick');
                later(flick, 40 + Math.pow(step / REEL_STEPS, 2.4) * 120);
                return;
            }
            rolling = false;
            set(s.roll);
            el.classList.remove('is-rolling');
            el.querySelector('.pvp-middle').inert = false;
            sound('draft');
            runClock();
        })();
    }

    function drawTape(el) {
        el.className = 'duel-matchup';
        const side = key => {
            const dr = calcDominanceRating(s.rosters[key]), traits = traitLabels(detectTraits(Object.values(s.rosters[key])));
            return `
                <div class="duel-tape-side">
                    <div class="duel-tape-name" style="--side-color:${PVP_COLORS[key]}">${PVP_ICONS[key]} ${nameHTML(key)}</div>
                    <div class="duel-tape-dr" style="color:${drColor(dr)}">${dr.toFixed(1)}</div>
                    <div class="duel-tape-drlabel">Dominance Rating</div>
                    <div class="duel-tape-traits">${traits.length ? traits.map(l => `<span class="duel-trait-chip" title="${dEsc(l.desc)}">${l.icon} ${dEsc(l.name)}</span>`).join('')
                        : '<span class="duel-trait-chip none">No traits</span>'}</div>
                </div>`;
        };
        el.innerHTML = `
            <div class="duel-matchup-titlerow">
                <button class="duel-home-btn" onclick="duelConfirm(this, Pvp.quit)">← Quit</button>
                <h2 class="duel-matchup-title">Tale of the Tape</h2>
            </div>
            ${lineHTML()}
            <div class="duel-tape">${side('p1')}<div class="duel-tape-vs">VS</div>${side('p2')}</div>
            <div class="duel-board" style="margin-top:14px">
                ${duelRosterColHTML(s.rosters.p1, nameHTML('p1'), PVP_COLORS.p1, false)}
                <div class="duel-tape-center-note">
                    <button class="duel-fight-btn" onclick="Pvp.tipOff(this)">🏀 TIP OFF THE SERIES</button>
                    <span>Best-of-7. Stamina, IQ, blitz, and clutch traits all swing games — a DR edge is a lean, not a lock.</span>
                </div>
                ${duelRosterColHTML(s.rosters.p2, nameHTML('p2'), PVP_COLORS.p2, false)}
            </div>`;
    }
    function tipOff(btn) {
        if (!s || s.phase !== 'matchup' || btn.disabled) return;
        btn.disabled = true;
        if (net) { send({ t: 'series' }); return; }
        sound('tip_off');
        later(() => {
            if (!send({ t: 'series' })) return;
            setup.wins[winner()]++;
            watched = false;
            save();
            setModeActiveDot('duel', false);
            draw('.result-headline');
        }, 420);
    }
    const winner = () => s.result.seriesWon ? 'p1' : 'p2';
    const score = () => [s.result.userWins, s.result.oppWins];

    // ── The series (result.js draws it) ──
    function drawResult(el) {
        const r = s.result, five = { p1: name('p1'), p2: name('p2') };
        el.replaceWith(ResultView.build({
            r, names: five, rosters: s.rosters, instant: watched,
            dr: { p1: r.userBaseDR, p2: r.oppBaseDR },
            headline: win => `${name(win)} wins`,
            line: `<span class="pvp-tally">${tallyText()}</span>`,
            extra: lineHTML(),
            buttons: `
                <button class="g-action-btn gold pvp-rematch" onclick="Pvp.rematch()">${dEsc(rematchText())}</button>
                <button class="g-action-btn secondary" onclick="Pvp.share(this)">${canShareFiles() ? 'Send the result' : 'Save the picture'}</button>
                <button class="g-action-btn secondary" onclick="Pvp.rename()">Change ${net ? 'my name' : 'names'}</button>
                <button class="g-action-btn secondary" onclick="Pvp.quit()">${net ? 'Leave the room' : 'New setup'}</button>
                <button class="g-action-btn secondary" onclick="exitDuel()">Home</button>`,
            onDone() { if (net) paintNet(); if (!watched) { watched = true; save(); } }
        }));
        if (net) paintNet();
    }

    // ── Names: one device changes both, online each player changes their own ──
    function rename() {
        const sides = net ? [net.side] : ['p1', 'p2'];
        const box = document.createElement('dialog');
        box.className = 'pvp-namer';
        box.innerHTML = `<form method="dialog">${sides.map((side, i) => `
            <label for="pvp-new-${side}" ${i ? 'style="margin-top:14px"' : ''}>${net ? 'Your name' : 'Player ' + (i + 1)}</label>
            <input id="pvp-new-${side}" maxlength="18" autocomplete="off" spellcheck="false" value="${dEsc(isBlank(name(side)) ? '' : name(side))}">`).join('')}
            <div><button value="cancel" formnovalidate>Cancel</button><button value="save">Save</button></div></form>`;
        document.body.appendChild(box);
        // Enter in a field saves (the first button in a form would otherwise get it).
        box.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); box.close('save'); } });
        box.addEventListener('close', () => {
            if (box.returnValue === 'save') setNames(Object.fromEntries(sides.map(side => [side, box.querySelector('#pvp-new-' + side).value.trim().slice(0, 18)])));
            box.remove();
        });
        box.showModal();
        box.querySelector('input').select();
    }
    const isBlank = n => /^Player [12]$/.test(n);
    function setNames(to) {
        if (net) {
            const mine = to[net.side];
            if (!mine) return;
            setup.names.p1 = mine; remember();
            PvpOnline.say({ t: 'name', name: mine });
            return;
        }
        if (!s) return;
        const p1 = to.p1 || 'Player 1', p2 = to.p2 || 'Player 2';
        s.names = { p1, p2: p2 === p1 ? p2.slice(0, 14) + ' (2)' : p2 };
        log[0].names = { ...s.names };
        setup.names = { p1: isBlank(p1) ? '' : p1, p2: isBlank(p2) ? '' : s.names.p2 };
        save();
        draw();
    }

    // ── Online ──
    const siteLink = () => `${location.origin}/#pvp/${net.code}`;
    // The room's code sits in the address, so a refresh or the shared link leads back to it.
    function showCode(code) {
        if (cvMode === 'pvp') history.replaceState(null, '', code ? '#pvp/' + code : '#pvp');
    }
    const WHY = {
        bad: 'That invite link isn\'t complete. Ask your friend to send it again.',
        gone: 'That room has closed: it was cancelled, or a day went by since the last move.',
        full: 'That draft already has two players.',
        version: 'You and your friend have different versions of the site. Both refresh the page, then make a new link.',
        lost: 'The connection dropped and didn\'t come back. Open the invite link again to pick up where you left off.',
        offline: 'Couldn\'t reach the online server. Check your connection and try again.'
    };
    function fail(why) { reset(); setup.online = true; notice = WHY[why] || WHY.offline; draw(); }

    // Online you need a name: it's how your friend knows who they're playing.
    function myName() {
        const input = document.getElementById('pvp-name-1'), name = input.value.trim().slice(0, 18);
        if (name) return name;
        input.classList.add('is-missing');
        document.querySelector('.pvp-need').textContent = 'Add your name first';
        input.focus();
        return '';
    }
    async function host(btn) {
        const name = myName();
        if (!name) return;
        setup.names.p1 = name; notice = ''; save();
        btn.disabled = true;
        try {
            const code = await PvpOnline.create({ name, mode: setup.mode, clock: setup.clock, stamp: dataStamp });
            enter(code, {});
        } catch (e) { btn.disabled = false; notice = WHY.offline; draw(); }
    }
    function join(btn) {
        const name = myName();
        if (!name) return;
        setup.names.p1 = name; remember();
        btn.disabled = true;
        enter(invite.code, { join: true, name });
    }
    function enter(code, extra) {
        net = { code, side: null, clock: 0, here: {}, votes: {}, wins: { p1: 0, p2: 0 }, up: false, ends: 0, names: {} };
        s = null; log = [];
        PvpOnline.connect(code, { stamp: dataStamp, ...extra }, {
            room: onRoom, act: onAct, no: fail,
            here: m => { net.here = m.here; paintNet(); },
            wins: m => { net.wins = m.wins; paintNet(); },
            votes: m => { net.votes = m.votes; paintNet(); },
            names: m => { net.names = m.names; if (!s || s.phase !== 'result' || watched) draw(); },   // not mid-series: that would replay it
            line: up => { net.up = up; paintNet(); }
        });
        showCode(code);
    }
    const setEnds = left => { net.ends = left === null ? 0 : Date.now() + left; };

    // The whole room: on joining, reconnecting, or a new draft starting.
    function onRoom(m) {
        const known = net.side && log.length && m.log.length && m.log[0].seed === log[0].seed;
        const same = known && m.log.length === log.length;
        Object.assign(net, { side: m.you, clock: m.clock, here: m.here, votes: m.votes, wins: m.wins, names: m.names, mode: m.mode });
        invite = null;
        setEnds(m.left);
        if (!m.log.length) { draw(); return; }          // still waiting for the friend
        if (same) { paintNet(); if (s.phase === 'draft') runClock(); return; }
        const next = PvpRules.replay(m.log);
        if (!next) { fail('version'); return; }
        stop(); SeriesPlayback.cancel('duel');
        s = next; log = m.log; pending = null; rolling = false; clock.key = null;
        const fresh = !known && log.length === 1;
        flipping = fresh;
        shownDeal = fresh ? 0 : s.deals;
        watched = s.phase === 'result';
        setModeActiveDot('duel', s.phase !== 'result');
        if (fresh) { sound('reroll'); draw(); if (onScreen()) later(endFlip, FLIP_MS + 1100); else flipping = false; }
        else draw();
    }
    function onAct(m) {
        if (!s || m.i !== log.length) { PvpOnline.say({ t: 'sync' }); return; }
        setEnds(m.left);
        net.here = m.here;
        if (!PvpRules.apply(s, m.a)) { fail('version'); return; }
        log.push(m.a);
        pending = null; clock.key = null;
        // A move can land while this side is still watching the coin or the reel.
        if (flipping || rolling) { flipping = false; rolling = false; stop(); }
        if (m.a.t !== 'series') { m.a.t === 'respin' ? draw('.duel-turn-banner') : afterPick(); return; }
        watched = false;
        setModeActiveDot('duel', false);
        PvpOnline.say({ t: 'won', side: winner() });
        sound('tip_off');
        draw('.result-headline');
    }

    const friend = () => PvpRules.other(net.side);
    function lineText() {
        if (!net) return '';
        if (!net.up) return 'Reconnecting…';
        return net.side && s && !net.here[friend()] ? `${name(friend())} is offline. The same link lets them back in.` : '';
    }
    const lineHTML = () => net ? `<p class="pvp-line" role="status">${dEsc(lineText())}</p>` : '';
    const tallyText = () => `Series so far: ${wins().p1}–${wins().p2}.`;
    const rematchText = () => !net ? 'Rematch' : net.votes[net.side] ? `Waiting for ${name(friend())}…` : net.votes[friend()] ? `${name(friend())} wants a rematch` : 'Rematch';
    function paintVotes(el) {
        const btn = el.querySelector('.pvp-rematch');
        if (!btn || !net) return;
        btn.disabled = !!net.votes[net.side];
        btn.textContent = rematchText();
    }
    function paintNet() {
        const view = document.getElementById('duel-view');
        if (!net || !onScreen()) return;
        const line = view.querySelector('.pvp-line'); if (line) line.textContent = lineText();
        const tally = view.querySelector('.pvp-tally'); if (tally) tally.textContent = tallyText();
        if (s) paintVotes(view);
    }

    // Waiting for a friend, or deciding whether to accept an invite.
    function drawLobby(el) {
        el.className = 'pvp-setup';
        const joining = !net, about = joining ? invite : { mode: net.mode, clock: net.clock };
        const rules = about.mode ? `${PvpRules.MODES[about.mode].name}. ${PvpRules.MODES[about.mode].line} ${about.clock ? about.clock + ' seconds a pick.' : 'No pick clock.'}` : 'Connecting…';
        el.innerHTML = joining ? `
            <div class="pvp-stage">
                <div class="pvp-side pvp-side-p1"><p class="pvp-label">Invited by</p><div class="pvp-lobby-name">${dEsc(invite.host)}</div></div>
                <div class="pvp-vs"><b>VS</b></div>
                <div class="pvp-side pvp-side-p2"><label for="pvp-name-1">You</label>
                    <input id="pvp-name-1" class="pvp-name" maxlength="18" autocomplete="off" spellcheck="false" enterkeyhint="go" placeholder="Your name" value="${dEsc(setup.names.p1)}"><p class="pvp-need" role="alert"></p></div>
            </div>
            <p class="pvp-rules">${rules}</p>
            <div class="pvp-lobby-go"><button class="duel-fight-btn" onclick="Pvp.join(this)">Join the draft</button>
                <button class="duel-practice-link" onclick="Pvp.quit()">No thanks</button></div>` : `
            <div class="pvp-stage">
                <div class="pvp-side pvp-side-p1"><p class="pvp-label">You</p><div class="pvp-lobby-name">${dEsc(net.names.p1 || '')}</div>${net.side ? '<button class="pvp-rename" onclick="Pvp.rename()">Change name</button>' : ''}</div>
                <div class="pvp-vs"><b>VS</b></div>
                <div class="pvp-side pvp-side-p2"><p class="pvp-label">Your friend</p><div class="pvp-lobby-name pvp-waiting" role="status">Waiting…</div></div>
            </div>
            <p class="pvp-rules">${rules} The draft starts as soon as they join.</p>
            <div class="pvp-lobby-go">
                <input class="pvp-link" readonly aria-label="Invite link" value="${dEsc(siteLink())}" onclick="this.select()">
                <button class="duel-fight-btn" onclick="Pvp.sendLink(this)">${navigator.share && matchMedia('(pointer: coarse)').matches ? 'Send the link' : 'Copy the link'}</button>
                <button class="duel-practice-link" onclick="Pvp.quit()">Cancel</button>
            </div>
            ${lineHTML()}`;
        el.querySelector('.pvp-name')?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); el.querySelector('.duel-fight-btn').click(); } });
    }
    async function sendLink(btn) {
        const label = btn.textContent;
        try {
            if (label === 'Send the link') { await navigator.share({ title: 'Court Vision PvP', text: `Draft against me: ${PvpRules.MODES[net.mode].name}`, url: siteLink() }); return; }
            await navigator.clipboard.writeText(siteLink());
            btn.textContent = 'Copied';
        } catch (e) {
            if (e.name === 'AbortError') return;
            document.querySelector('.pvp-link')?.select();
            btn.textContent = 'Copy it from the box';
        }
        setTimeout(() => { btn.textContent = label; }, 2500);
    }

    // The address names a room (#pvp/CODE): go back to a seat we hold, or show the invite.
    async function address(code) {
        // Coming back without the code (Home, a fresh visit): return to the room still open.
        if (!code && !net && !invite && !(s && s.phase !== 'result')) code = PvpOnline.liveRoom();
        if (!code || (net && net.code === code) || (invite && invite.code === code)) return;
        if (!/^[A-Z2-9]{6}$/.test(code)) { if (net) showCode(net.code); else { notice = WHY.bad; showCode(''); } return; }
        if (net) { PvpOnline.close(); net = null; }
        stop(); s = null; log = []; notice = ''; flipping = false; rolling = false;
        if (PvpOnline.tokenFor(code)) { enter(code, {}); draw(); return; }
        invite = { code, host: '…' };
        draw();
        try {
            const room = await PvpOnline.look(code);
            if (!invite || invite.code !== code) return;
            if (!room.open) { fail('full'); return; }
            if (!Object.hasOwn(PvpRules.MODES, room.mode)) { fail('version'); return; }
            invite = { code, host: room.host, mode: room.mode, clock: room.clock };
            draw('.pvp-name');
        } catch (e) { fail(e.message === 'gone' || e.message === 'not found' ? 'gone' : 'offline'); }
    }

    // ── The picture: 1080x1350, drawn from the finished draft ──
    function canShareFiles() {
        try { return navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] }) === true && matchMedia('(pointer: coarse)').matches; } catch (e) { return false; }
    }
    async function picture() {
        const W = 1080, H = 1350, c = document.createElement('canvas');
        c.width = W; c.height = H;
        const g = c.getContext('2d'), show = 'CVPoster, Impact, sans-serif', body = 'Manrope, sans-serif';
        await Promise.all(['400 90px CVPoster', '800 30px Manrope', '600 26px Manrope'].map(f => document.fonts.load(f)));
        const text = (str, x, y, font, color, align = 'left', max) => { g.font = font; g.fillStyle = color; g.textAlign = align; g.fillText(str, x, y, max); };
        const fit = (str, size, max) => { do { g.font = `400 ${size}px ${show}`; } while (g.measureText(str).width > max && --size > 24); return g.font; };
        const bg = g.createLinearGradient(0, 0, W, H * .55);
        [[0, '#8c5a08'], [.46, '#0a1526'], [.54, '#0a1526'], [1, '#1c4fa3']].forEach(([at, col]) => bg.addColorStop(at, col));
        g.fillStyle = bg; g.fillRect(0, 0, W, H);
        g.fillStyle = '#f3b93c'; g.fillRect(0, 0, W / 2, 14); g.fillStyle = '#6aa5ff'; g.fillRect(W / 2, 0, W / 2, 14);
        const win = winner(), [a, b] = score(), tint = { p1: '#f6cd74', p2: '#a5c9ff' };
        text('COURT VISION', 60, 96, `400 40px ${show}`, '#fff');
        text(PvpRules.MODES[s.mode].name, W - 60, 94, `700 28px ${body}`, '#d5ddea', 'right');
        text(name('p1').toUpperCase(), 60, 210, fit(name('p1').toUpperCase(), 58, 440), tint.p1);
        text(name('p2').toUpperCase(), W - 60, 210, fit(name('p2').toUpperCase(), 58, 440), tint.p2, 'right');
        text(String(a), 60, 470, `400 260px ${show}`, win === 'p1' ? '#fff' : '#ffffff80');
        text(String(b), W - 60, 470, `400 260px ${show}`, win === 'p2' ? '#fff' : '#ffffff80', 'right');
        const call = `${name(win).toUpperCase()} WINS`;
        text(call, W / 2, 580, fit(call, 76, W - 120), '#ff9255', 'center');
        ['p1', 'p2'].forEach((key, col) => {
            const x = col ? W / 2 + 12 : 60, w = W / 2 - 72;
            PvpRules.POS.forEach((pos, i) => {
                const p = s.rosters[key][pos], y = 636 + i * 112, wash = Broadcast.palette(p.teamKey)[0];
                g.fillStyle = '#0a1526'; g.beginPath(); g.roundRect(x, y, w, 98, 14); g.fill();
                g.globalAlpha = .55; g.fillStyle = wash; g.fill(); g.globalAlpha = 1;
                text(pos, x + 20, y + 62, `400 32px ${show}`, tint[key]);
                text(p.name, x + 84, y + 46, `800 27px ${body}`, '#fff', 'left', w - 170);
                text(p.eraTeam, x + 84, y + 78, `600 22px ${body}`, '#d5ddea', 'left', w - 170);
                text(String(p.ovr), x + w - 20, y + 64, `400 44px ${show}`, '#fff', 'right');
            });
        });
        const dr = [s.result.userBaseDR, s.result.oppBaseDR];
        text(`Dominance ${dr[0].toFixed(1)}`, 60, 1246, `700 28px ${body}`, tint.p1);
        text(`Dominance ${dr[1].toFixed(1)}`, W - 60, 1246, `700 28px ${body}`, tint.p2, 'right');
        text(location.host, W / 2, 1306, `600 26px ${body}`, '#d5ddea', 'center');
        return new Promise(done => c.toBlob(done, 'image/png'));
    }
    async function share(btn) {
        if (!s || s.phase !== 'result') return;
        const label = btn.textContent;
        btn.disabled = true;
        try {
            const file = new File([await picture()], 'court-vision-pvp.png', { type: 'image/png' });
            if (canShareFiles()) await navigator.share({ files: [file] });
            else {
                const a = document.createElement('a');
                a.href = URL.createObjectURL(file); a.download = file.name; a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 5000);
                btn.textContent = 'Saved';
            }
        } catch (e) {
            if (e.name !== 'AbortError') btn.textContent = 'Couldn\'t make the picture';
        }
        btn.disabled = false;
        if (btn.textContent !== label) setTimeout(() => { btn.textContent = label; }, 2500);
    }

    return { render, pause, hold, reset, quit, underway, start, rematch, endFlip, pick, cancelSlot, respin, tipOff, share, picture, host, join, sendLink, address, rename, showRoom: () => { if (net) showCode(net.code); }, state: () => s };
})();

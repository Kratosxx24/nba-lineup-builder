// ════════════════════════════════════════════════════════════════════════════
// GUIDE.JS — the look-up drawer: synergies, archetypes, players.
//
// Opens over whatever is on screen and closes back to it; nothing underneath moves.
// The synergy amounts mirror projectRecord (script.js) and functionSynergyDetails /
// functionCoverageWinDelta (scouting-knowledge.js): change them together. Archetype
// examples and counts come from the player data, so they can't go out of date.
// ════════════════════════════════════════════════════════════════════════════
const Guide = (() => {
    const SYNERGIES = [
        ['Pace & Space', '+4', 'Three or more real shooters and an elite playmaker to feed them.'],
        ['Splash Zone', '+4', 'One of the great shooters, plus two elite defenders at the rim or on the ball.'],
        ['Heliocentric Spacing', '+3', 'A top shot creator with at least three real shooters around him.'],
        ['Showtime Transition', '+3', 'A five that wants to run, with two or more elite finishers.'],
        ['Midrange Grit', '+2', 'An elite one-on-one scorer paired with an elite rebounder.'],
        ['Twin Towers', '+2', 'Your PF and C are both elite rim protectors. Think Duncan and Robinson.'],
        ['Championship DNA', '+1 to +4', 'Players from the same title team: two add 1, three add 2, four add 4. All five gets that team\'s real record.'],
        ['Two-way totals', '+2 each', 'Total Offense of 220 or more, and total Defense of 220 or more.'],
        ['No weak spots', 'up to +3', 'Strong at all seven skills: rim protection, perimeter defense, rebounding, shot creation, spacing, playmaking and finishing.']
    ];
    const CLASHES = [
        ['Can\'t defend', '−15', 'Total Defense under 160.'],
        ['A skill nobody has', '−1.5 to −6', 'One missing skill costs 1.5, two cost 3.5, three or more cost 6.'],
        ['Not enough ball', '−3 and up', 'Combined usage over 126% starts to hurt: about 3 wins at 140%, 9 at 150%.'],
        ['Diminishing Returns', '−2', 'Two or more Heliocentric Playmakers.'],
        ['Too Many Cooks', '−1', 'Three or more guards and wings at 29% usage or higher. A team-first star raises that to four.']
    ];
    const FAMILIES = [
        ['Playmakers', [
            ['Generational Playmaker', 'The rarest tier. A passer and organizer who changes how the game is played.'],
            ['Heliocentric Playmaker', 'The whole offense revolves around them, scoring first. Very high usage.'],
            ['Elite Playmaker', 'A true lead guard: runs the offense, finds teammates, creates advantages.'],
            ['Floor General', 'Runs the system, controls the tempo and makes everyone better.'],
            ['Secondary Playmaker', 'A solid backup initiator who keeps things moving.']]],
        ['Scorers', [
            ['Elite Shot Creator', 'Makes their own shot off the dribble at will. Can take over any game.'],
            ['Shot Creator', 'A capable one-on-one scorer and a go-to option on a good team.'],
            ['Elite Post Scorer', 'Scores from the block or facing up. Impossible to guard with one man.'],
            ['Post Scorer', 'Punishes mismatches with their back to the basket.']]],
        ['Shooters', [
            ['Elite Off-Ball Sniper', 'Defenses have to track them everywhere, which opens up everyone else.'],
            ['Off-Ball Sniper', 'A reliable catch-and-shoot specialist.'],
            ['Stretch Big', 'A big who pulls the defense out and opens the paint.']]],
        ['Wings and stoppers', [
            ['Elite Lockdown Defender', 'Can erase the other team\'s best scorer.'],
            ['Lockdown Defender', 'Makes a good wing work hard for every bucket.'],
            ['Elite 3&D Wing', 'Elite shooting and real perimeter defense in one player.'],
            ['3&D Wing', 'Spaces the floor and doesn\'t give up easy baskets.'],
            ['Two-Way Anchor', 'Guards several positions and helps on offense too.']]],
        ['Bigs', [
            ['Defensive Unicorn', 'Protects the rim and guards the perimeter. Almost nobody does both.'],
            ['Elite Enforcer', 'Controls the paint through force: rebounds, blocks and a physical tone.'],
            ['Enforcer', 'Rebounds, defends and sets hard screens.'],
            ['Rim Protector', 'A shot blocker whose main job is guarding the basket.'],
            ['Elite Rim Runner', 'An explosive finisher on lobs and in transition.'],
            ['Rim Runner', 'Rolls hard, runs the floor and scores close to the basket.']]],
        ['Runners and role players', [
            ['Elite Transition Maestro', 'The engine of a fast break. Pushes the pace and finishes at speed.'],
            ['Transition Maestro', 'Thrives in the open court before the defense sets.'],
            ['Glue Guy', 'High IQ, does the little things, never hurts the team.'],
            ['Role Player', 'Does one job well without overreaching.']]]
    ];
    const SORTS = { ovr: 'Overall', ppg: 'Points', rpg: 'Rebounds', apg: 'Assists', off: 'Offense', def: 'Defense', year: 'Newest' };
    const PAGE = 50, POS = ['PG', 'SG', 'SF', 'PF', 'C'];

    const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const plain = v => String(v).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    // Veteran mode hides ratings on purpose; the guide keeps the secret.
    const blind = () => document.body.classList.contains('veteran-blind') && !document.body.classList.contains('veteran-revealed');
    let box = null, tab = 'synergies', find = { q: '', pos: '', arch: '', sort: 'ovr', shown: PAGE };
    const $ = sel => box.querySelector(sel);

    function build() {
        box = document.createElement('dialog');
        box.className = 'guide';
        box.setAttribute('aria-label', 'Guide');
        box.innerHTML = `
            <div class="guide-in">
                <header class="guide-top">
                    <div class="guide-tabs" role="tablist" aria-label="Guide">${['synergies', 'archetypes', 'players'].map(t =>
                        `<button role="tab" id="guide-tab-${t}" data-tab="${t}" aria-controls="guide-body">${t}</button>`).join('')}</div>
                    <button class="guide-close" aria-label="Close the guide">✕</button>
                </header>
                <div class="guide-find" hidden></div>
                <div class="guide-body" id="guide-body" role="tabpanel" tabindex="-1"></div>
            </div>`;
        document.body.appendChild(box);
        $('.guide-close').onclick = () => box.close();
        box.addEventListener('click', e => {
            if (e.target === box) { box.close(); return; }
            const t = e.target.closest('[data-tab]'); if (t) { show(t.dataset.tab); return; }
            const a = e.target.closest('[data-arch]'); if (a) { find = { q: '', pos: '', arch: a.dataset.arch, sort: 'ovr', shown: PAGE }; show('players'); return; }
            const row = e.target.closest('.guide-player'); if (row) { toggleRow(row); return; }
            if (e.target.closest('.guide-more')) { find.shown += PAGE; paintPlayers(true); }
        });
        $('.guide-tabs').addEventListener('keydown', e => {
            const all = [...box.querySelectorAll('[role=tab]')], i = all.indexOf(document.activeElement);
            const to = { ArrowRight: i + 1, ArrowLeft: i - 1 }[e.key];
            if (to === undefined || i < 0) return;
            const next = all[(to + all.length) % all.length];
            show(next.dataset.tab); next.focus();
        });
        box.addEventListener('close', () => { document.documentElement.classList.remove('guide-open'); Pvp.hold(false); });
    }

    function open(which) {
        if (!box) build();
        if (!box.open) { find = { q: '', pos: '', arch: '', sort: 'ovr', shown: PAGE }; box.showModal(); document.documentElement.classList.add('guide-open'); Pvp.hold(true); }
        show(which || tab);
        $('[aria-selected=true]').focus();
    }
    function show(which) {
        tab = which;
        box.querySelectorAll('[role=tab]').forEach(t => {
            const on = t.dataset.tab === which;
            t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
        });
        const body = $('.guide-body');
        body.setAttribute('aria-labelledby', 'guide-tab-' + which);
        $('.guide-find').hidden = which !== 'players';
        if (which === 'synergies') body.innerHTML = synergies();
        else if (which === 'archetypes') body.innerHTML = archetypes();
        else { paintFind(); paintPlayers(); }
        body.scrollTop = 0;
    }

    const lines = (list, bad) => `<dl class="guide-list${bad ? ' bad' : ''}">${list.map(([name, amount, why]) =>
        `<div><dt>${esc(name)}</dt><dd class="guide-amount">${esc(amount)}</dd><dd>${esc(why)}</dd></div>`).join('')}</dl>`;
    const synergies = () => `
        <p class="guide-note">Wins added to a Roulette season. In PvP and Practice the six named combinations count too, for half as many points of Dominance Rating.</p>
        <h2>What helps</h2>${lines(SYNERGIES)}
        <h2>What hurts</h2>${lines(CLASHES, true)}`;

    function archetypes() {
        const best = {};
        db.forEach(p => { const b = best[p.arch] ||= {}; if (!b[p.name] || p.ovr > b[p.name]) b[p.name] = p.ovr; });
        return `<p class="guide-note">Every player card has one of these. Tap one to see who has it.</p>` + FAMILIES.map(([family, list]) => `
            <h2>${family}</h2><div class="guide-archs">${list.map(([name, why]) => {
                const names = Object.entries(best[name] || {}).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
                return `<button data-arch="${esc(name)}"><b>${esc(name)}</b><span>${esc(why)}</span>
                    <small>${names.slice(0, 3).map(n => esc(n[0])).join(', ')}${names.length > 3 ? ` and ${names.length - 3} more` : ''}</small></button>`;
            }).join('')}</div>`).join('');
    }

    function paintFind() {
        const hidden = blind(), names = FAMILIES.flatMap(f => f[1].map(a => a[0]));
        $('.guide-find').innerHTML = `
            <input type="search" class="guide-q" placeholder="Player, team or city" aria-label="Search players" autocomplete="off" spellcheck="false" value="${esc(find.q)}">
            <div class="guide-filters">
                <div class="guide-pos" role="group" aria-label="Position">${POS.map(p => `<button data-pos="${p}" aria-pressed="${find.pos === p}">${p}</button>`).join('')}</div>
                ${hidden ? '' : `<select data-f="arch" aria-label="Archetype"><option value="">Any archetype</option>${names.map(n => `<option ${n === find.arch ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>
                <select data-f="sort" aria-label="Sort by">${Object.entries(SORTS).map(([k, v]) => `<option value="${k}" ${k === find.sort ? 'selected' : ''}>${v}</option>`).join('')}</select>`}
            </div>`;
        $('.guide-q').oninput = e => { find.q = e.target.value; find.shown = PAGE; paintPlayers(); };
        $('.guide-find').onchange = e => { const f = e.target.dataset.f; if (f) { find[f] = e.target.value; find.shown = PAGE; paintPlayers(); } };
        $('.guide-pos').onclick = e => {
            const b = e.target.closest('button'); if (!b) return;
            find.pos = find.pos === b.dataset.pos ? '' : b.dataset.pos; find.shown = PAGE;
            box.querySelectorAll('.guide-pos button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.pos === find.pos)));
            paintPlayers();
        };
    }
    function matches() {
        const hidden = blind(), words = plain(find.q).split(/\s+/).filter(Boolean);
        const list = db.filter(p => {
            if (find.pos && !p.positions.includes(find.pos)) return false;
            if (!hidden && find.arch && p.arch !== find.arch) return false;
            if (!words.length) return true;
            const hay = plain([p.name, displayTeam(p.eraTeam), p.eraTeam, yearNum(p.eraTeam), ...teamSearchAliases(p.eraTeam)].join(' '));
            return words.every(w => hay.includes(w));
        });
        const by = hidden ? 'name' : find.sort;
        return list.sort((a, b) => by === 'name' ? (a.name < b.name ? -1 : a.name > b.name ? 1 : yearNum(a.eraTeam) - yearNum(b.eraTeam))
            : by === 'year' ? yearNum(b.eraTeam) - yearNum(a.eraTeam) || b.ovr - a.ovr : b[by] - a[by] || b.ovr - a.ovr);
    }
    function paintPlayers(keep) {
        const hidden = blind(), all = matches(), body = $('.guide-body'), at = body.scrollTop;
        const shows = !hidden && ['ppg', 'rpg', 'apg', 'off', 'def'].includes(find.sort) ? find.sort : 'ovr';
        body.innerHTML = `
            <p class="guide-note" role="status">${all.length === 1 ? '1 season' : all.length + ' seasons'}${hidden ? '. Ratings stay hidden in Veteran mode.' : ''}</p>
            <div class="guide-players">${all.slice(0, find.shown).map(p => `
                <button class="guide-player" data-i="${db.indexOf(p)}" ${hidden ? 'disabled' : 'aria-expanded="false"'} style="${Broadcast.kit(p)}">
                    ${hidden ? '' : `<b>${shows === 'ovr' ? p.ovr : shows === 'off' || shows === 'def' ? p[shows] : p[shows].toFixed(1)}</b>`}
                    <span><strong>${esc(p.name)}</strong><small>${yearNum(p.eraTeam)} ${esc(displayTeam(p.eraTeam))} · ${p.positions.join('/')}${hidden ? '' : ' · ' + esc(p.arch)}</small></span>
                </button>`).join('')}</div>
            ${all.length > find.shown ? `<button class="guide-more">Show ${Math.min(PAGE, all.length - find.shown)} more</button>` : ''}
            ${all.length ? '' : '<p class="guide-none">No players match. Try fewer letters or clear a filter.</p>'}`;
        body.scrollTop = keep ? at : 0;
    }
    function toggleRow(row) {
        const openRow = row.getAttribute('aria-expanded') === 'true';
        box.querySelectorAll('.guide-line').forEach(x => x.remove());
        box.querySelectorAll('.guide-player[aria-expanded=true]').forEach(x => x.setAttribute('aria-expanded', 'false'));
        if (openRow) return;
        const p = db[row.dataset.i], est = yearNum(p.eraTeam) < 1974, one = v => Number.isFinite(v) ? v.toFixed(1) + (est ? ' est.' : '') : '—';
        const stats = [['PTS', p.ppg.toFixed(1)], ['REB', p.rpg.toFixed(1)], ['AST', p.apg.toFixed(1)], ['STL', one(p.stl)], ['BLK', one(p.blk)], ['USG', p.usg + '%'],
            ['TS', p.ts + '%'], ['WS/48', p.ws.toFixed(3).replace(/^0/, '')], ['OFF', p.off], ['DEF', p.def], ['OVR', p.ovr]];
        row.setAttribute('aria-expanded', 'true');
        row.insertAdjacentHTML('afterend', `<dl class="guide-line">${stats.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`);
    }

    return { open };
})();
function cvGuide(tab) { cvMenu(false); Guide.open(tab); }

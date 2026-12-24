// ════════════════════════════════════════════════════════════════════════════
// GUIDE.JS — the Guide page (#guide): how each game scores a five, synergies,
// series traits, archetypes and every player.
//
// Each section is a tab with an address (#guide/synergies ...), so links, refresh and the
// back button work; #guide/players/rim-runner also sets the archetype filter. To add a
// section, add a line to SECTIONS.
//
// The amounts mirror projectRecord (script.js), calcDominanceRating and
// simulate7GameSeries (gauntlet-engine.js) and the function... helpers in
// scouting-knowledge.js: change them together. Archetype and trait examples and counts
// come from the player data, so they can't go out of date.
// ════════════════════════════════════════════════════════════════════════════
const Guide = (() => {
    // [name, wins in Roulette, points of Dominance Rating in PvP and Practice, what it takes]
    const HELPS = [
        ['Pace & Space', '+4', '+2', 'Three or more real shooters and an elite playmaker to feed them.'],
        ['Splash Zone', '+4', '+2', 'One of the great shooters, plus two elite defenders at the rim or on the ball.'],
        ['Heliocentric Spacing', '+3', '+1.5', 'A top shot creator with at least three real shooters around him.'],
        ['Showtime Transition', '+3', '+1.5', 'A five that wants to run, with two or more elite finishers.'],
        ['Midrange Grit', '+2', '+1', 'An elite one-on-one scorer paired with an elite rebounder.'],
        ['Twin Towers', '+2', '+1', 'Your PF and C are both elite rim protectors. Think Duncan and Robinson.'],
        ['Championship DNA', '+1 to +4', '+0.6 to +5', 'Two, three or four players from the same title team: 1, 2 or 4 wins in Roulette, 0.6, 1.2 or 2 points in PvP. All five gets that team\'s real record in Roulette and 5 points in PvP.'],
        ['Superstars', '+0.5 to +2.5 each', '+0.9 to +2.2 each', 'A bonus on top of their overall. It starts at 46 overall in Roulette and 48 in PvP, and is biggest at 50.'],
        ['Two-way totals', '+2 each', 'up to +1.9 each', 'Total Offense and total Defense, counted separately. Roulette pays at 220. PvP pays a little from 200, and 1.5 by 220.'],
        ['No weak spots', 'up to +2.1', 'up to +1.05', 'Someone elite at each of seven skills: rim protection, perimeter defense, rebounding, shot creation, spacing, playmaking and finishing.'],
        ['Right player, right spot', '', '±2', 'Whether each player\'s strengths suit the position you put them in. Scoring matters most at guard, defense most at center.']
    ];
    const HURTS = [
        ['Can\'t defend', '−15', '−6', 'Total Defense under 160.'],
        ['A skill nobody has', '−1.5 to −6', '−0.6 to −3', 'Any of those seven skills. One missing costs 1.5 wins, two cost 3.5, three or more cost 6. In PvP: 0.6, 1.8 and 3 points.'],
        ['Not enough ball', '−9 at 150%', '−1.3 at 150%', 'Combined usage. It starts to hurt over 126% in Roulette and 132% in PvP, slowly at first: at 140% it costs 3 wins, or 0.3 points.'],
        ['Nobody to run it through', '−0.5 per 1%', '−0.2 per 1%', 'Combined usage under 90%.'],
        ['Diminishing Returns', '−2', '−2', 'Two or more Heliocentric Playmakers.'],
        ['Too Many Cooks', '−1', '−1.5', 'Three or more guards and wings at 29% usage or higher. Stephen Curry never counts, and a team-first star like Pau Gasol raises it to four.'],
        ['Same job twice over', '', '−0.5 to −1.2', 'Three players who all run the offense, all play stopper, or all play big. Four or more costs the full 1.2.']
    ];
    const TRAITS = [
        ['🔋', 'Iron Man', 'Doesn\'t tire. Without one, a five loses 2 to 4 points every game from Game 5 on.', TRAIT_IRON_MAN],
        ['🧠', 'Elite IQ', 'Figures the other team out: +1 in Game 3, +2 in Game 4, up to +5 in Game 7.', TRAIT_ELITE_IQ],
        ['⚡', 'Blitz', '+3 in Games 1 and 2, unless the other five has a Survivalist. −2 in Games 6 and 7.', TRAIT_BLITZ],
        ['🛡️', 'Survivalist', 'Cancels the other side\'s Blitz bonus, and adds 3 in Games 6 and 7.', TRAIT_SURVIVALIST],
        ['🧊', 'Ice in Veins', 'Wins 78% of close games when the other five has nobody with it.', TRAIT_ICE]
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
    const LEAD = '<p class="guide-lead">Look things up here: what makes five players fit together, what the labels on their cards mean, and every player you can draft. It covers both games, and shows where they score the same five differently.</p>';
    // The players table: [what it sorts by, heading, full name, how a cell reads]. Clicking a
    // heading sorts by it, best first (names A to Z); clicking again turns it around.
    const est = p => yearNum(p.eraTeam) < 1974 ? '~' : '';   // steals and blocks weren't counted before then
    const COLS = [
        ['name', 'Player', 'Name', p => `<strong>${esc(p.name)}</strong><small><span class="guide-yr">${yearNum(p.eraTeam)} </span>${esc(displayTeam(p.eraTeam))} · ${p.positions.join('/')}</small>`],
        ['year', 'Year', 'Year', p => yearNum(p.eraTeam)],
        ['ovr', 'OVR', 'Overall', p => p.ovr],
        ['ppg', 'PTS', 'Points per game', p => p.ppg.toFixed(1)],
        ['rpg', 'REB', 'Rebounds per game', p => p.rpg.toFixed(1)],
        ['apg', 'AST', 'Assists per game', p => p.apg.toFixed(1)],
        ['stl', 'STL', 'Steals per game', p => est(p) + p.stl.toFixed(1)],
        ['blk', 'BLK', 'Blocks per game', p => est(p) + p.blk.toFixed(1)],
        ['usg', 'USG%', 'Usage: share of the team\'s plays they finish', p => p.usg.toFixed(1)],
        ['ts', 'TS%', 'True shooting: scoring efficiency, counting threes and free throws', p => p.ts.toFixed(1)],
        ['ws', 'WS/48', 'Win shares per 48 minutes', p => p.ws.toFixed(3).replace(/^(-?)0/, '$1')],
        ['off', 'OFF', 'Offense rating', p => p.off],
        ['def', 'DEF', 'Defense rating', p => p.def],
        ['arch', 'Archetype', 'Archetype', p => pill(p.arch)]
    ];
    const AZ = ['name', 'arch'], BLIND_COLS = ['name', 'year'];
    const PAGE = 50, POS = ['PG', 'SG', 'SF', 'PF', 'C'];
    // [address, name on its tab, heading, what fills it]
    const SECTIONS = [
        ['games', 'Games', 'Two games, one pool of players', games],
        ['synergies', 'Synergies', 'Synergies', synergies],
        ['traits', 'Traits', 'Series traits', traits],
        ['archetypes', 'Archetypes', 'Archetypes', archetypes],
        ['players', 'Players', 'Every player', () => '<div class="guide-find"></div><div class="guide-results"></div>']
    ];

    const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const plain = v => String(v).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const slug = name => plain(name).replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-');
    // The label a player card wears, in the same colours (styles.css).
    const pill = arch => `<b class="arch-pill arch-${arch.toLowerCase().replace(/[^a-z0-9]+/g, '-')}">${esc(arch)}</b>`;
    const ARCHES = FAMILIES.flatMap(f => f[1].map(a => a[0]));
    // Veteran mode hides ratings on purpose; the guide keeps the secret.
    const blind = () => rouletteBlind();
    const BLIND = 'Veteran mode is on in Dynasty Roulette, so ratings and archetypes stay hidden until your five are locked.';
    const box = document.getElementById('guide-view'), $ = sel => box.querySelector(sel);
    const section = key => document.getElementById('guide-' + key);
    const fresh = arch => ({ q: '', pos: '', arch, sort: 'ovr', flip: false, shown: PAGE });
    let find = fresh(''), from = '';   // from: the mode the guide was opened from

    // ── A guide opened over a live game ──
    // Roulette and a draft on one device wait exactly where they were left. An online clock
    // can't wait and a Practice draft isn't saved, so over those the guide gets its own tab.
    const TAB = 'cv-guide';
    const isTab = () => window.name === TAB && !!window.opener && !window.opener.closed;
    const practising = () => duelState.phase === 'draft' || duelState.phase === 'matchup';
    const needsTab = () => cvMode === 'pvp' ? !!PvpOnline.liveRoom() : cvMode === 'practice' && practising();
    function visit(key) {
        const hash = '#guide' + (key ? '/' + key : '');
        if (needsTab()) {
            const w = window.open(location.pathname + location.search + hash, TAB);
            if (w) { cvMenu(false); w.focus(); return; }   // blocked: open it here, the game is still kept
        }
        if (cvMode !== 'guide') from = cvMode;
        if (location.hash !== hash) history.pushState(null, '', hash);
        cvGo('guide', true);
    }
    // In that tab every way out leads back to the game: a second copy of it would fight the first.
    function backToGame() {
        if (!isTab()) return false;
        window.close();
        return true;
    }
    function paintBack() {
        const run = rouletteProgress(), room = PvpOnline.liveRoom(), go = [];
        let note = 'Your game is saved where you left it.';
        if (isTab()) { go.push(['pvp', 'Back to your draft']); note = 'Your draft is still open in the other tab.'; }
        else {
            if (run && !run.done) go.push(['roulette', `Back to your run · ${run.picked}/5`]);
            if (Pvp.underway()) go.push(['pvp', 'Back to your draft']);
            if (practising()) go.push(['practice', 'Back to practice']);
            go.sort((a, b) => (b[0] === from) - (a[0] === from));   // the game just left comes first
            if (room) note = 'Your online draft keeps going while you read.';
        }
        document.body.classList.toggle('guide-tab', isTab());
        $('.guide-back').innerHTML = go.length ? go.map(([mode, label]) => `<button onclick="cvGo('${mode}')">${label}</button>`).join('') + `<p>${note}</p>` : '';
    }

    // ── The page ──
    function open() {
        find = fresh('');
        paintBack();
        $('.guide-page').innerHTML = `
            <nav class="guide-nav" aria-label="Guide sections">${SECTIONS.map(([key, label]) => `<a href="#guide/${key}">${label}</a>`).join('')}</nav>
            <div class="guide-body">${SECTIONS.map(([key, , title, fill]) => `
                <section id="guide-${key}" aria-labelledby="guide-h-${key}">${key === 'games' ? LEAD : ''}<h2 id="guide-h-${key}" tabindex="-1">${title}</h2>${fill()}</section>`).join('')}</div>`;
        readAddress();
        paintFind(); paintPlayers();
        show();
    }
    // One section at a time, the one in the address (or the first).
    const current = () => { const key = location.hash.split('/')[1]; return SECTIONS.some(s => s[0] === key) ? key : SECTIONS[0][0]; };
    function show() {
        const now = current();
        SECTIONS.forEach(([key]) => { section(key).hidden = key !== now; });
        box.querySelectorAll('.guide-nav a').forEach(a => {
            if (a.hash === '#guide/' + now) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
        });
    }
    // #guide/players/rim-runner: the players with that archetype. True if the filter changed.
    function readAddress() {
        const [, key, name] = location.hash.slice(1).split('/');
        const arch = (key === 'players' && !blind() && ARCHES.find(a => slug(a) === name)) || '';
        if (key !== 'players' || arch === find.arch) return false;   // other tabs leave the search alone
        find = fresh(arch);
        return true;
    }
    // Arriving straight at a section from a game: start there, not at the page's title.
    function land() {
        if (location.hash.includes('/')) section(current()).querySelector('h2').focus({ preventScroll: true });
    }
    // The address changed while reading. A link starts its section from the top; Back
    // returns to the spot that was left, which the browser remembers.
    let jumped = false;
    function moved() {
        if (readAddress()) { paintFind(); paintPlayers(); }
        show();
        if (!jumped) return;
        jumped = false;
        window.scrollTo(0, 0);
        section(current()).querySelector('h2').focus({ preventScroll: true });
    }
    box.addEventListener('click', e => {
        const a = e.target.closest('a[href^="#guide/"]');
        if (a && !(e.metaKey || e.ctrlKey || e.shiftKey)) {
            jumped = true;
            if (a.hash === location.hash) { e.preventDefault(); moved(); }   // same address again: nothing else would fire
            return;
        }
        const by = e.target.closest('[data-sort]');
        if (by) {
            sortBy(by.dataset.sort, by.dataset.sort === sorting() && !find.flip);
            box.querySelector(`[data-sort="${find.sort}"]`).focus({ preventScroll: true });
            return;
        }
        if (e.target.closest('.guide-more')) {
            const had = find.shown;
            find.shown += PAGE; paintPlayers();
            box.querySelectorAll('.guide-player')[had]?.focus({ preventScroll: true });
        }
    });

    // ── Sections ──
    function games() {
        const card = (cls, name, facts) => `<article class="guide-game ${cls}"><h3>${name}</h3><dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></article>`;
        return `<div class="guide-games">
            ${card('is-roulette', 'Dynasty Roulette', [
                ['You\'re after', 'The best record over an 82-game season. 82-0 is perfect.'],
                ['Your cards', 'Each spin lands on a team and a decade, and you draft one player from it. You can change the team once and the decade once per run.'],
                ['What counts', 'Projected wins. Weak spots are punished hard, because they come up all season. Past 72 wins, each extra win takes more than twice as much.'],
                ['Only here', 'Veteran mode, which hides ratings until all five are locked.']])}
            ${card('is-pvp', 'PvP Draft', [
                ['You\'re after', 'Four wins in a best-of-7 against a friend\'s five.'],
                ['Your cards', 'Classic Board shares one board of 20. Fresh Board deals 20 new cards every round. Dynasty Draft spins a team and decade every round, and you each get one respin per draft.'],
                ['What counts', 'Dominance Rating, out of 100. The higher five is the favorite, not a sure winner. Most weak spots cost less than in Roulette.'],
                ['Only here', 'Series traits, and a pick clock. If it runs out you get the highest-rated card that fits.']])}
        </div>
        <p class="guide-note">Practice is PvP against the computer, so everything here about PvP counts there too. Roulette also shows a Dominance Rating, but your record is the score.</p>`;
    }
    const amount = v => v ? esc(v) : '<span class="guide-none">none</span>';
    const table = (title, list, bad) => `<table class="guide-table${bad ? ' bad' : ''}">
        <thead><tr><th scope="col">${title}</th><th scope="col">Roulette<small>wins</small></th><th scope="col">PvP<small>rating</small></th></tr></thead>
        <tbody>${list.map(([name, wins, points, why]) => `<tr><th scope="row"><b>${esc(name)}</b><span>${esc(why)}</span></th><td>${amount(wins)}</td><td>${amount(points)}</td></tr>`).join('')}</tbody></table>`;
    function synergies() {
        return `<p class="guide-note">The same five is worth different amounts in each game. Roulette adds or takes away wins from the season. PvP and Practice add or take away points of Dominance Rating.</p>
            ${table('What helps', HELPS)}${table('What hurts', HURTS, true)}`;
    }
    function traits() {
        return `<p class="guide-note"><b>PvP and Practice only.</b> Some seasons carry a trait that moves their five's rating during the best-of-7. Having two players with the same trait doesn't double it.</p>
            <dl class="guide-traits">${TRAITS.map(([icon, name, why, who]) => {
                const names = [...new Map([...who].reverse().map(k => k.split('|')))].reverse();   // one season each
                return `<div><dt><i aria-hidden="true">${icon}</i>${name}</dt><dd>${why}</dd>
                    <dd class="guide-who">${names.slice(0, 3).map(([n, t]) => esc(`${n} (${t})`)).join(', ')} and ${names.length - 3} more</dd></div>`;
            }).join('')}</dl>
            <p class="guide-note">Clutch play, basketball IQ, effort, sharing the ball and one-on-one matchups can move a series by up to 4 more points. The rating on screen doesn't include that.</p>`;
    }
    function archetypes() {
        const best = {}, hidden = blind();
        db.forEach(p => { const b = best[p.arch] ||= {}; if (!b[p.name] || p.ovr > b[p.name]) b[p.name] = p.ovr; });
        return `<p class="guide-note">Every player card in every mode has one of these. ${hidden ? BLIND : 'Pick one to see who has it.'}</p>` + FAMILIES.map(([family, list]) => `
            <h3>${family}</h3><div class="guide-archs">${list.map(([name, why]) => {
                const names = Object.entries(best[name] || {}).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
                const text = `${pill(name)}<span>${esc(why)}</span>`;
                return hidden ? `<div>${text}</div>` : `<a href="#guide/players/${slug(name)}">${text}
                    <small>${names.slice(0, 3).map(n => esc(n[0])).join(', ')}${names.length > 3 ? ` and ${names.length - 3} more` : ''}</small></a>`;
            }).join('')}</div>`).join('');
    }

    function paintFind() {
        const hidden = blind();
        $('.guide-find').innerHTML = `
            <input type="search" class="guide-q" placeholder="Player, team or city" aria-label="Search players" autocomplete="off" spellcheck="false" value="${esc(find.q)}">
            <div class="guide-filters">
                <div class="guide-pos" role="group" aria-label="Position">${POS.map(p => `<button data-pos="${p}" aria-pressed="${find.pos === p}">${p}</button>`).join('')}</div>
                ${hidden ? '' : `<select data-f="arch" aria-label="Archetype"><option value="">Any archetype</option>${ARCHES.map(n => `<option ${n === find.arch ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>
                <select data-f="sort" aria-label="Sort by">${COLS.map(([k, , full]) => `<option value="${k}" ${k === find.sort ? 'selected' : ''}>${esc(full.split(':')[0])}</option>`).join('')}</select>`}
            </div>`;
        $('.guide-q').oninput = e => { find.q = e.target.value; search(); };
        $('.guide-find').onchange = e => {
            const f = e.target.dataset.f; if (!f) return;
            if (f === 'sort') { sortBy(e.target.value, false); return; }
            find[f] = e.target.value;
            if (f === 'arch') history.replaceState(null, '', '#guide/players' + (find.arch ? '/' + slug(find.arch) : ''));
            search();
        };
        $('.guide-pos').onclick = e => {
            const b = e.target.closest('button'); if (!b) return;
            find.pos = find.pos === b.dataset.pos ? '' : b.dataset.pos;
            box.querySelectorAll('.guide-pos button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.pos === find.pos)));
            search();
        };
    }
    // A new search starts from its first result, even from far down the old list.
    function search() {
        find.shown = PAGE; paintPlayers();
        const top = section('players');
        if (top.getBoundingClientRect().top < 0) top.scrollIntoView();
    }
    const sorting = () => blind() && !BLIND_COLS.includes(find.sort) ? 'name' : find.sort;
    function sortBy(key, flip) {
        find.sort = key; find.flip = flip;
        const pick = $('[data-f=sort]'); if (pick) pick.value = key;
        search();
        // Where the table scrolls sideways, bring the sorted column into view beside the names.
        const wrap = $('.guide-scroll'), th = $('[aria-sort]'), name = $('.guide-name');
        if (wrap.scrollWidth > wrap.clientWidth && th !== name) wrap.scrollLeft = th.offsetLeft - name.offsetWidth - 8;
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
        const by = sorting(), way = AZ.includes(by) === find.flip ? -1 : 1;   // names start at A, numbers at the highest
        const val = p => by === 'year' ? yearNum(p.eraTeam) : p[by];
        const cmp = (a, b) => val(a) < val(b) ? -1 : val(a) > val(b) ? 1 : 0;
        return list.sort((a, b) => way * cmp(a, b)
            || (hidden || by === 'name' ? yearNum(a.eraTeam) - yearNum(b.eraTeam) : b.ovr - a.ovr) || (a.name < b.name ? -1 : 1));
    }
    function paintPlayers() {
        const hidden = blind(), all = matches(), by = sorting(), up = AZ.includes(by) !== find.flip, side = $('.guide-scroll')?.scrollLeft || 0;
        const cols = hidden ? COLS.filter(c => BLIND_COLS.includes(c[0])) : COLS;
        const cls = k => [k === 'name' ? 'guide-name' : k === 'arch' ? 'guide-arch' : k === 'ovr' ? 'guide-ovr' : '', k === by ? 'is-sorted' : ''].join(' ').trim();
        $('.guide-results').innerHTML = `
            <p class="guide-note" role="status">${all.length === 1 ? '1 season' : all.length + ' seasons'}. ${hidden ? BLIND : 'Pick a heading to sort by it, and again to flip the order.'}</p>
            <div class="guide-scroll"><table class="guide-players">
                <thead><tr>${cols.map(([k, short, full]) => `<th scope="col" class="${cls(k)}" ${k === by ? `aria-sort="${up ? 'ascending' : 'descending'}"` : ''}>
                    <button data-sort="${k}" title="${esc(full)}">${short}<i aria-hidden="true">${k === by ? (up ? '▲' : '▼') : ''}</i></button></th>`).join('')}</tr></thead>
                <tbody>${all.slice(0, find.shown).map(p => `<tr class="guide-player" tabindex="-1" style="${Broadcast.kit(p)}">${cols.map(([k, , , cell]) => k === 'name'
                    ? `<th scope="row" class="${cls(k)}">${cell(p)}</th>` : `<td class="${cls(k)}">${cell(p)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
            ${all.length > find.shown ? `<button class="guide-more">Show ${Math.min(PAGE, all.length - find.shown)} more</button>` : ''}
            ${all.length ? '' : '<p class="guide-note">No players match. Try fewer letters or clear a filter.</p>'}
            ${hidden ? '' : '<p class="guide-note guide-est">~ marks an estimate. Steals and blocks weren\'t counted before 1973-74.</p>'}`;
        $('.guide-scroll').scrollLeft = side;
    }

    return { open, land, moved, visit, backToGame };
})();
// The section to open: 'synergies', 'archetypes', 'players' ... or none for the top.
function cvGuide(section) { Guide.visit(section); }

// ════════════════════════════════════════════════════════════════════════════
// RESULT.JS — the series result, shared by PvP (pvp.js) and Practice (duel.js):
// a slim score, then the two fives head to head, the team totals and each game.
//
// Everything is in place before the first game plays: the score, the pips and the
// game list fill in, and nothing moves. "user" in the series data is the left side.
// ════════════════════════════════════════════════════════════════════════════
const ResultView = (() => {
    const POS = ['PG', 'SG', 'SF', 'PF', 'C'];

    function matchup(pos, a, b, top) {
        const gap = a.ovr - b.ovr;
        const side = (p, won, cls) => `
            <div class="rv-man ${cls} ${won ? 'has-edge' : ''}" style="${Broadcast.kit(p)}">
                <div class="rv-who"><b>${dEsc(p.name)}</b><small>${dEsc(p.eraTeam)}${duelTraitIcons(p).length ? ' ' + duelTraitIcons(p).join(' ') : ''}</small></div>
                <div class="rv-line">${p.ppg.toFixed(1)} <i>pts</i> ${p.rpg.toFixed(1)} <i>reb</i> ${p.apg.toFixed(1)} <i>ast</i></div>
                <strong aria-label="Overall ${p.ovr}">${p.ovr}</strong>
            </div>`;
        return `<div class="rv-row ${top ? 'is-top' : ''}">
            ${side(a, gap > 0, 'rv-left')}
            <div class="rv-mid"><b>${pos}</b><span class="${gap > 0 ? 'to-left' : gap < 0 ? 'to-right' : ''}">${gap ? '+' + Math.abs(gap) : 'Even'}</span></div>
            ${side(b, gap < 0, 'rv-right')}
        </div>`;
    }

    function bar(label, a, b, digits = 0) {
        // Stretch the difference so a few points show, but never past 80/20.
        const share = Math.max(20, Math.min(80, 50 + (a - b) / (a + b) * 220));
        return `<div class="rv-bar" style="--share:${share.toFixed(1)}%">
            <b class="${a > b ? 'has-edge' : ''}">${a.toFixed(digits)}</b><span>${label}</span><b class="${b > a ? 'has-edge' : ''}">${b.toFixed(digits)}</b><i></i></div>`;
    }

    function chips(five, traits) {
        const list = [...functionSynergyDetails(five).map(x => ({ icon: x.icon, name: x.name, desc: x.text })), ...traitLabels(traits)];
        return list.length ? list.map(l => `<span title="${dEsc(l.desc)}">${l.icon} ${dEsc(l.name)}</span>`).join('') : '<em>No synergies or traits</em>';
    }

    // Each game's line starts with who won it, so it may only give that side's reasons.
    // The simulator tags games from the left side's view: "noclutch" is a close one it lost.
    function reasons(g, r) {
        if (g.userWon) return g.tags;
        return g.tags.flatMap(t => t.side === 'neutral' ? [t] : t.t === 'noclutch' && r.oppTraits.ice ? [{ t: 'clutch' }] : []);
    }

    // One sentence on how the fives compare, from the ratings alone.
    function summary(names, rosters) {
        const gaps = POS.map(pos => ({ pos, gap: rosters.p1[pos].ovr - rosters.p2[pos].ovr }));
        const won = { p1: gaps.filter(g => g.gap > 0).length, p2: gaps.filter(g => g.gap < 0).length };
        const big = gaps.reduce((a, b) => Math.abs(b.gap) > Math.abs(a.gap) ? b : a);
        if (!big.gap) return { text: 'Dead even at all five spots.', top: null };
        const up = big.gap > 0 ? 'p1' : 'p2', down = up === 'p1' ? 'p2' : 'p1';
        const lead = won.p1 === won.p2 ? `Matchups split ${won.p1}–${won.p2}.` : `${names[won.p1 > won.p2 ? 'p1' : 'p2']} had the better player at ${Math.max(won.p1, won.p2)} of 5 spots.`;
        return { text: `${lead} Biggest edge: ${rosters[up][big.pos].name} over ${rosters[down][big.pos].name}.`, top: big.pos };
    }

    // o: { r, names, rosters, dr:{p1,p2}, headline(side), line, buttons, extra, instant, onDone }
    function build(o) {
        const { r, names, rosters } = o, win = r.seriesWon ? 'p1' : 'p2', sum = summary(names, rosters);
        const total = (key, stat) => POS.reduce((a, pos) => a + rosters[key][pos][stat], 0);
        const el = document.createElement('div');
        el.className = 'rv';
        const games = Array.from({ length: 7 }, (_, i) => {
            const g = r.games[i];
            if (!g) return `<li><b>Game ${i + 1}</b><span class="rv-none">Not needed</span></li>`;
            const why = reasons(g, r).map(t => gameTagChip(t, true)).filter(Boolean).map(c => `${c.icon} ${c.text}`).join(' · ');
            return `<li class="won-${g.userWon ? 'p1' : 'p2'}"><b>Game ${i + 1}</b><span class="game-row-reveal" data-game-idx="${i}"><strong>${dEsc(names[g.userWon ? 'p1' : 'p2'])}</strong> ${why}</span></li>`;
        }).join('');
        el.innerHTML = `
            <section class="rv-score" aria-label="Series score">
                <div class="rv-team rv-p1"><h2>${dEsc(names.p1)}</h2><div class="rs-wins" data-side="user">0</div></div>
                <div class="rv-call">
                    <div class="result-headline" role="status" tabindex="-1">Best of seven</div>
                    <ol aria-hidden="true">${Array.from({ length: 7 }, (_, i) => `<li>${r.games[i] ? `<i class="game-row-reveal ${r.games[i].userWon ? 'p1' : 'p2'}" data-game-idx="${i}"></i>` : ''}</li>`).join('')}</ol>
                    <p class="rv-tally">${o.line || ''}</p>
                </div>
                <div class="rv-team rv-p2"><div class="rs-wins" data-side="opp">0</div><h2>${dEsc(names.p2)}</h2></div>
            </section>
            <div class="rv-actions result-tail" inert>${o.buttons}</div>
            ${o.extra || ''}
            <div class="rv-board">
                <section class="rv-men" aria-label="Head to head">
                    <p class="rv-sum">${dEsc(sum.text)}</p>
                    ${POS.map(pos => matchup(pos, rosters.p1[pos], rosters.p2[pos], pos === sum.top)).join('')}
                </section>
                <section class="rv-side" aria-label="Teams and games">
                    ${bar('Dominance', o.dr.p1, o.dr.p2, 1)}${bar('Offense', total('p1', 'off'), total('p2', 'off'))}${bar('Defense', total('p1', 'def'), total('p2', 'def'))}
                    <div class="rv-chips"><div>${chips(rosters.p1, r.userTraits)}</div><div>${chips(rosters.p2, r.oppTraits)}</div></div>
                    <ol class="rv-games">${games}</ol>
                </section>
            </div>`;
        const done = () => {
            el.classList.add('is-over', 'won-' + win);
            el.querySelector('.result-headline').textContent = o.headline(win);
            el.querySelectorAll('.rv-none').forEach(x => x.classList.add('show'));
            duelRevealScore(el, r);
            o.onDone?.();
        };
        queueMicrotask(() => SeriesPlayback.play({ owner: 'duel', viewId: 'duel-view', root: el, games: r.games, stepMs: 780, instant: o.instant, onDone: done }));
        return el;
    }
    return { build };
})();

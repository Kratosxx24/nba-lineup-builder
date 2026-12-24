// ════════════════════════════════════════════════════════════════════════════
// PVP-RULES.JS — the rules of a PvP draft, with no screen and no clock.
//
// A draft is a list of actions. Replaying the list rebuilds the draft exactly:
// that is how a refresh restores one, and how two phones can stay in step. So
//   • everything random comes from the `seed` each action carries, never from
//     Math.random directly (withSeed swaps it in for shared code), and
//   • an action that isn't allowed changes nothing and returns false.
//
//   { t:'start',  seed, mode, names:{p1,p2}, first? }
//   { t:'pick',   seed, n, side, idx, slot }   n = picks made so far
//   { t:'respin', seed, n, side }              Dynasty only, one each
//   { t:'auto',   seed, n }                    clock ran out: best card available
//   { t:'series', seed }                       play the best-of-7
//
// Depends on: db, calcDominanceRating, simulate7GameSeries, LineupIntangibles,
// Dynasties (conference.js). Loads after conference.js.
// ════════════════════════════════════════════════════════════════════════════
const PvpRules = (() => {
    const POS = ['PG', 'SG', 'SF', 'PF', 'C'];
    const BOARD = 20, DYNASTY_BOARD = 10, PICKS = 10;
    // `order`: A won the coin flip. Each pair of picks is also one round with one pick
    // each. Tuned by simulation (1,100+ best-available drafts per order): A wins 48-51%
    // of series. A plain alternating or Thue-Morse order gave A up to 59%.
    const MODES = {
        classic: { name: 'Classic Board', line: 'One board of 20. What you take, they can\'t.', rounds: false, order: 'ABBABAABBA' },
        fresh:   { name: 'Fresh Board',   line: 'A new board of 20 every round.', rounds: true, order: 'ABBAABBABA' },
        dynasty: { name: 'Dynasty Draft', line: 'Spin a team and decade every round.', rounds: true, order: 'ABABBABABA' }
    };

    // ── Random numbers ──
    function rngFrom(seed) {
        let s = seed >>> 0;
        return () => {
            s = (s + 0x6D2B79F5) | 0;
            let t = Math.imul(s ^ (s >>> 15), 1 | s);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }
    function withSeed(seed, fn) {
        const real = Math.random;
        Math.random = rngFrom(seed);
        try { return fn(); } finally { Math.random = real; }
    }
    const pickOne = list => list[Math.floor(Math.random() * list.length)];
    function shuffle(list) {   // not sort(random): browsers order that differently
        const a = list.slice();
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    // ── Reading a draft ──
    const other = side => side === 'p1' ? 'p2' : 'p1';
    const turn = s => s.phase === 'draft' ? s.order[s.n] : null;
    const round = s => Math.min(4, Math.floor(s.n / 2));
    const openSlots = (s, side) => POS.filter(pos => !s.rosters[side][pos]);
    const positionsOf = p => p.positions && p.positions.length ? p.positions : [p.pos];
    const draftedNames = s => new Set([...Object.values(s.rosters.p1), ...Object.values(s.rosters.p2)].filter(Boolean).map(p => p.name));

    // Can the untaken cards still fill every seat in `seats` ([[pos,...], ...] = the slots each accepts)?
    function canSeat(cards, seats) {
        const held = new Array(cards.length).fill(-1);
        const seat = (i, seen) => cards.some((c, k) => {
            if (seen[k] || !seats[i].some(pos => c.eligible.includes(pos))) return false;
            seen[k] = true;
            if (held[k] !== -1 && !seat(held[k], seen)) return false;
            held[k] = i;
            return true;
        });
        return seats.every((_, i) => seat(i, []));
    }
    // What the board must still supply after n picks: every open slot in Classic, just
    // the other side's pick when the board is about to be replaced.
    function boardWorks(s, n) {
        const cards = s.board.filter(e => !e.takenBy);
        if (!MODES[s.mode].rounds)
            return canSeat(cards, ['p1', 'p2'].flatMap(side => openSlots(s, side).map(pos => [pos])));
        return canSeat(cards, [openSlots(s, s.order[n])]);   // mid-round: one pick left on this board
    }

    // The slots this card can fill for whoever is up, without stranding anyone.
    function legalSlots(s, idx) {
        const side = turn(s), e = s.board[idx];
        if (!side || !e || e.takenBy) return [];
        const five = s.rosters[side];
        return e.eligible.filter(pos => {
            if (five[pos]) return false;
            e.takenBy = side; five[pos] = e.player;
            const next = s.n + 1;
            // After a round's second pick the board is replaced, so nothing more to supply.
            const ok = MODES[s.mode].rounds && next % 2 === 0 ? true : boardWorks(s, next);
            e.takenBy = null; five[pos] = null;
            return ok;
        });
    }

    // ── Dealing ──
    const card = player => ({ player, eligible: POS.filter(pos => positionsOf(player).includes(pos)), takenBy: null });

    // Per position: one star, two solid players, one wildcard, repeating. Only
    // positions someone still needs are dealt, so late boards aren't dead weight.
    function dealBoard(s) {
        const need = POS.filter(pos => !s.rosters.p1[pos] || !s.rosters.p2[pos]);
        const used = new Set([...draftedNames(s), ...s.seen]);
        const byPos = {};
        need.forEach(pos => { byPos[pos] = db.filter(p => positionsOf(p).includes(pos)).sort((a, b) => b.ovr - a.ovr); });
        const tiers = [(l, n) => l.slice(0, Math.max(4, Math.floor(n * .25))), (l, n) => l.slice(Math.floor(n * .25), Math.floor(n * .75)),
            (l, n) => l.slice(Math.floor(n * .25), Math.floor(n * .75)), l => l];
        const out = [];
        for (let i = 0; out.length < BOARD; i++) {
            const pos = need[i % need.length], all = byPos[pos];
            const free = list => list.filter(p => !used.has(p.name));
            const list = free(tiers[Math.floor(i / need.length) % 4](all, all.length));
            const p = pickOne(list.length ? list : free(all));
            used.add(p.name);
            out.push(card(p));
        }
        out.forEach(e => s.seen.push(e.player.name));
        s.board = shuffle(out);
    }

    // The best season of every player on a team-decade that helps either side.
    function dynastyCards(s, combo) {
        const gone = draftedNames(s), need = new Set([...openSlots(s, 'p1'), ...openSlots(s, 'p2')]), best = {};
        combo.players.forEach(p => {
            if (gone.has(p.name) || !positionsOf(p).some(pos => need.has(pos))) return;
            if (!best[p.name] || p.ovr > best[p.name].ovr) best[p.name] = p;
        });
        return Object.values(best).sort((a, b) => b.ovr - a.ovr || (a.name < b.name ? -1 : 1)).slice(0, DYNASTY_BOARD).map(card);
    }
    function dealDynasty(s) {
        const choices = (cards, side) => { const open = openSlots(s, side); return cards.filter(c => c.eligible.some(pos => open.includes(pos))).length; };
        // Prefer a roll with a real choice for both sides; relax only if there is none.
        for (const want of [4, 3, 2, 1]) {
            const good = Dynasties.combos().filter(c => {
                if (s.rolled.includes(c.teamKey + '|' + c.decade)) return false;
                const cards = dynastyCards(s, c);
                return choices(cards, 'p1') >= want && choices(cards, 'p2') >= want && canSeat(cards, [openSlots(s, 'p1'), openSlots(s, 'p2')]);
            });
            if (!good.length) continue;
            const combo = Dynasties.pickWeighted(good);
            s.roll = { teamKey: combo.teamKey, decade: combo.decade };
            s.rolled.push(combo.teamKey + '|' + combo.decade);
            s.board = dynastyCards(s, combo);
            return;
        }
        s.rolled = [];   // every team-decade seen (can't happen in one draft)
        dealDynasty(s);
    }
    const deal = s => { s.deals++; if (s.mode === 'dynasty') dealDynasty(s); else dealBoard(s); };

    // ── Playing ──
    const mayRespin = (s, side) => s.mode === 'dynasty' && s.phase === 'draft' && s.n % 2 === 0 && turn(s) === side && s.respins[side] > 0;

    // Highest OVR on the board that fits; its listed position if that is open.
    function bestPick(s) {
        let best = null;
        s.board.forEach((e, idx) => {
            const slots = legalSlots(s, idx);
            if (slots.length && (!best || e.player.ovr > s.board[best.idx].player.ovr))
                best = { idx, slot: slots.includes(e.player.pos) ? e.player.pos : slots[0] };
        });
        return best;
    }

    function start(a) {
        if (!a || a.t !== 'start' || !Object.hasOwn(MODES, a.mode)) return null;
        const s = { mode: a.mode, names: { p1: String(a.names.p1), p2: String(a.names.p2) }, phase: 'draft', n: 0, order: [],
            rosters: { p1: {}, p2: {} }, board: [], seen: [], roll: null, rolled: [], respins: { p1: 1, p2: 1 }, deals: 0, picks: [], result: null };
        POS.forEach(pos => { s.rosters.p1[pos] = null; s.rosters.p2[pos] = null; });
        withSeed(a.seed, () => {
            const flip = Math.random() < .5 ? 'p1' : 'p2';
            const A = a.first === 'p1' || a.first === 'p2' ? a.first : flip, B = other(A);   // online, the room flips
            s.order = [...MODES[s.mode].order].map(x => x === 'A' ? A : B);
            deal(s);
        });
        return s;
    }

    function apply(s, a) {
        if (a.t === 'series') {
            if (s.phase !== 'matchup') return false;
            withSeed(a.seed, () => { s.result = playSeries(s); });
            s.phase = 'result';
            return true;
        }
        if (s.phase !== 'draft' || a.n !== s.n) return false;
        if (a.t === 'respin') {
            if (!mayRespin(s, a.side)) return false;
            s.respins[a.side]--;
            withSeed(a.seed, () => deal(s));
            return true;
        }
        const side = turn(s);
        const choice = a.t === 'auto' ? bestPick(s) : a.t === 'pick' && a.side === side ? { idx: a.idx, slot: a.slot } : null;
        if (!choice || !legalSlots(s, choice.idx).includes(choice.slot)) return false;
        const e = s.board[choice.idx];
        e.takenBy = side;
        s.rosters[side][choice.slot] = e.player;
        s.picks.push({ side, player: e.player, slot: choice.slot, auto: a.t === 'auto' });
        s.n++;
        if (s.n === PICKS) s.phase = 'matchup';
        else if (MODES[s.mode].rounds && s.n % 2 === 0) withSeed(a.seed, () => deal(s));
        return true;
    }

    // "user" is player 1 in the shared series simulator.
    function playSeries(s) {
        const { p1, p2 } = s.rosters, dr = calcDominanceRating(p2);
        const edge = window.LineupIntangibles ? LineupIntangibles.duelEdge(p1, p2) : 0;
        const r = simulate7GameSeries(p1, { name: s.names.p2, drTarget: Math.max(20, Math.min(99, dr - edge)), players: Object.values(p2) });
        r.oppBaseDR = dr;
        return r;
    }

    // Rebuild a draft from its actions; null if any of them doesn't fit.
    function replay(actions) {
        const s = start(actions[0]);
        return s && actions.slice(1).every(a => apply(s, a)) ? s : null;
    }

    return { MODES, POS, PICKS, start, apply, replay, turn, round, legalSlots, mayRespin, bestPick, other };
})();

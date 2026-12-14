// Loads the builder's data + win math into a Node VM context, no browser needed.
// Used by tools/balance-sim.js and tools/rating-audit.js.
//   const E = require('./load-engine')();   E.db, E.projectRecord(roster), ...
const fs = require('fs');
const path = require('path');
const vm = require('vm');

module.exports = function loadEngine(opts = {}) {
    const root = path.resolve(__dirname, '..');
    const read = f => fs.readFileSync(path.join(root, f), 'utf8');
    const script = read('script.js');

    // Pull a top-level-ish function out of script.js by brace matching.
    function grabFunction(name) {
        const start = script.indexOf('function ' + name + '(');
        if (start < 0) throw new Error('script.js: no function ' + name);
        let depth = 0, i = script.indexOf('{', start);
        for (; i < script.length; i++) {
            if (script[i] === '{') depth++;
            else if (script[i] === '}' && --depth === 0) break;
        }
        return script.slice(start, i + 1);
    }
    const dbStart = script.indexOf('const db = PLAYER_CSV');
    const dbEnd = script.indexOf('\n});', dbStart) + 4;

    const ctx = { console, Math, JSON, Set, Map, Object, Array, String, Number };
    ctx.window = ctx;
    vm.createContext(ctx);
    const src = [
        // opts.extraCsv: candidate rows appended to PLAYER_CSV (tools/suggest-ratings.js)
        read('players.js').replace(/\n`;/, '\n' + (opts.extraCsv || '') + '\n`;'),
        read('players-meta.js'), read('balance.js'),
        script.slice(dbStart, dbEnd),
        'const realLifeRecords = REAL_LIFE_RECORDS;',
        grabFunction('dedupePlayers'), grabFunction('projectRecord'),
        read('scouting-knowledge.js'),
        'window.__E = { PLAYER_CSV, db, projectRecord, REAL_LIFE_RECORDS, CHAMPIONSHIP_TEAMS, HARD_LOCKS, OVR_OVERRIDES, PANTHEON_TIER, playerFunctionProfile };',
    ].join('\n;\n');
    vm.runInContext(src, ctx, { filename: 'engine' });
    return ctx.__E;
};

// Presentation helpers only. All ratings, roles and eligibility come from the game.
const Broadcast = (() => {
    const roles = {rimProtect:'Rim protection',perimeterD:'Perimeter defense',rebound:'Rebounding',
        shotCreate:'Shot creation',spacing:'Spacing',playmake:'Playmaking',finish:'Finishing'};
    const safe = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    function positionMap(pos) {
        const spots = {PG:[26,33], SG:[8,24], SF:[45,18], PF:[14,10], C:[27,8]};
        const [x,y] = spots[pos];
        return `<svg class="position-map" viewBox="0 0 52 39" fill="none" aria-hidden="true">
            <path stroke="currentColor" d="M1 38V1H51V38ZM5 1V9a21 21 0 0 0 42 0V1M19 1V17H33V1M20 17a6 6 0 0 0 12 0M23 5H29"/>
            <circle cx="${x}" cy="${y}" r="3.4" fill="var(--accent)"/>
        </svg>`;
    }

    // The wash and trim identify the franchise, independent of player rating.
    const kits = {
        Warriors:['#1052bc','#ffcc35'], Wizards:['#356295','#fa454c'], Sonics:['#007343','#ffcf36'],
        Spurs:['#86909a','#cbd4dc'], Lakers:['#772580','#ffd132'], Bulls:['#bb1439','#ec3452'],
        Celtics:['#007a45','#c5d6b4'], Heat:['#98002e','#ffb81c'], Jazz:['#17497b','#f9ca48'],
        Suns:['#602f90','#f47a30'], Thunder:['#007ac1','#fd7337'], Cavaliers:['#860038','#fdbb30'],
        Rockets:['#b9173c','#e1e3e6'], Nets:['#505d70','#f0f3fa'], Mavericks:['#005b9a','#bed0dc'],
        Bucks:['#166449','#eee1c6'], '76ers':['#1264ba','#f74962'], Magic:['#0077c0','#ccd3dc'],
        Knicks:['#1557b2','#ff843c'], Timberwolves:['#194472','#81c656'], Raptors:['#a82042','#c5cbd4'],
        Kings:['#664290','#bfcbd4'], Pacers:['#1b467a','#ffca36'], Grizzlies:['#506b9a','#9ed2ff'],
        Blazers:['#b33342','#ebebeb'], Nuggets:['#244a7c','#ffcf3f'], Hornets:['#007e91','#b7a3ff'],
        Pistons:['#1546a5','#fa4454'], Clippers:['#225497','#ee4557'], Hawks:['#bd2b37','#ffe260'],
        Pelicans:['#224972','#c7a16d'], Royals:['#6f263d','#b5c9ea']
    };
    function palette(key) {
        // Own keys only: a storage-derived key like '__proto__' falls back to the default kit.
        if (Object.hasOwn(kits, key)) return kits[key];
        const tc = typeof teamColors === 'object' && teamColors && Object.hasOwn(teamColors, key) ? teamColors[key] : null;
        return [typeof tc === 'string' && /^#[0-9a-f]{3,8}$/i.test(tc) ? tc : '#526583','#b8c5d9'];
    }
    function kit(p) {
        const [wash,trim] = palette(p.teamKey);
        return `--wash:${wash};--trim:${trim}`;
    }
    function identity(p,pos,blind=false) {
        const season = yearNum(p.eraTeam) || yearLabel(p.eraTeam);
        return `<svg class="court-lines" viewBox="0 0 160 150" fill="none" stroke="currentColor" aria-hidden="true">
            <path d="M2 0A136 136 0 0 0 138 136H160M20 66H160M99 66V130"/>
        </svg>
        <div class="line-top"><span class="pos-badge">${safe(pos)}</span><span class="line-year">${safe(season)}</span></div>
        ${blind ? '' : `<div class="line-rating veteran-stat">${safe(p.ovr)} <small>OVR</small></div>`}
        <div class="line-name">${safe(p.name)}</div>
        <div class="line-club">${safe(teamPart(p.eraTeam))}</div>
        ${blind ? '' : `<div class="line-role veteran-stat"><span>${safe(p.arch)}</span></div>`}`;
    }

    // The stat row every player card carries, always visible: PTS, REB, AST and
    // USG% as large numbers over small labels, one fixed-height line.
    //   usage:false  drops USG% (Casual View keeps only the counting stats)
    //   more:true    adds one fixed line of secondary numbers (TS, WS/48, OFF, DEF)
    // Callers leave it out entirely where stats are hidden (Roulette Veteran mode).
    // Usage: `${Broadcast.identity(p,pos)}${Broadcast.stats(p,{usage:!casual})}`
    // inside a .line-card; it sits at the foot of the card, above any .line-footer.
    const one = v => v !== null && v !== '' && Number.isFinite(+v) ? (+v).toFixed(1) : '\u2014';
    function stats(p, {usage=true, more=false} = {}) {
        const cells = [['PTS',one(p.ppg)],['REB',one(p.rpg)],['AST',one(p.apg)]];
        if (usage) cells.push(['USG%',one(p.usg)]);
        // Steals and blocks before 1973-74 were not tracked; players.js holds estimates.
        const est = typeof yearNum === 'function' && yearNum(p.eraTeam) && yearNum(p.eraTeam) < 1974 ? ' (est.)' : '';
        const extra = more ? [['STL',one(p.stl)],['BLK',one(p.blk) + est],['TS',p.ts+'%'],['WS/48',(+p.ws).toFixed(3).replace(/^0/,'')],['OFF',p.off],['DEF',p.def]]
            .map(([k,v])=>`<span>${k} ${safe(v)}</span>`).join(' \u00b7 ') : '';
        return `<dl class="line-stats" data-cells="${cells.length}">${cells.map(([k,v])=>`<div><dt>${k}</dt><dd>${safe(v)}</dd></div>`).join('')}</dl>`+
            (extra ? `<p class="line-more">${extra}</p>` : '');
    }

    // The scoreboard has room for one sentence; the Team panel has the rest.
    const firstSentence = text => String(text).match(/^.*?[.!?](?=\s+[A-Z]|$)/)?.[0] || String(text);

    function team(five, proj, chem) {
        const complete = Object.values(five).filter(Boolean).length === 5;
        const record = complete && proj.historic ? 'Actual record' : 'Projected record';
        document.body.classList.toggle('full-five',complete);
        document.getElementById('ss-record-label').textContent = record;
        document.querySelector('#record-display').nextElementSibling.textContent = record;
        // The headline read lives in the scoreboard's reserved line (.ss-read);
        // the details live in the Team panel. Neither adds a block on pick five.
        const read = document.getElementById('ss-read');
        const box = document.getElementById('readout');
        box.replaceChildren();
        box.hidden = !complete;
        read.textContent = complete ? (proj.historic ? 'Historic recreation: the real record is restored.' : '')
            : 'Draft all five for the scouting read.';
        read.toggleAttribute('data-empty', !complete);
        if (!complete) return;
        const squad = Object.values(five);
        const sum = k => squad.reduce((a,p)=>a+p[k],0);
        box.innerHTML = '<div class="lead-read"></div>';
        if (!window.buildScoutingReport || !window.teamFunctionProfile) return;
        const dr = calcDominanceRating(five);
        const {findings} = buildScoutingReport(five,{dr,totalOff:sum('off'),totalDef:sum('def'),totalUsg:sum('usg'),wins:proj.wins});
        const lead = findings.find(f=>f.say);
        const risk = findings.find(f=>f!==lead && f.kind!=='strength' && f.say);
        const patterns = proj.synergies.filter(s=>s.players?.length).map(s=>{
            const title = s.text.match(/<b>(.*?)<\/b>/)?.[1]?.replace(/\s*\(.*$/,'').replace(/:$/,'');
            if (!title) return '';
            const positions = Object.keys(five).filter(pos=>s.players.some(p=>p.name===five[pos].name));
            return `<button type="button" class="pattern" data-slots="${positions.join(' ')}"><b>${safe(title)}</b> · ${s.players.map(p=>safe(p.name)).join(', ')}</button>`;
        }).join('');
        const {best,providers} = teamFunctionProfile(five);
        const insight = f => `<h3>${safe(f.label)}</h3><p>${safe(f.say)}</p>`;
        if (!proj.historic) read.innerHTML = lead ? `<b>${safe(lead.label)}.</b> ${safe(firstSentence(lead.say))}` : '<b>Team scouting</b> is in the Team panel.';
        box.querySelector('.lead-read').innerHTML = (lead ? insight(lead) : '<h3>Team scouting</h3>')+
            `<details><summary>Coverage &amp; usage</summary>${risk?insight(risk):''}
            ${patterns ? '<h3>Connections</h3>'+patterns : ''}<table><thead><tr><th>Function</th><th>Top player</th><th>Providers</th></tr></thead><tbody>
            ${Object.entries(roles).map(([key,name])=>`<tr><td>${name}</td><td>${safe(best[key].player?.name)}</td><td>${providers[key] || 'Gap'}</td></tr>`).join('')}
            </tbody></table><p>Providers score 6 or higher out of 10 for that skill. The top player can still fall below that mark.</p>
            <p>Combined usage · ${sum('usg').toFixed(1)}% &nbsp; / &nbsp; Chemistry · ${chem}%</p>
            <p>${window.CONFERENCE_MODE?'Picks are locked. Use this read for the next run.':'Drop a player to try another fit.'} Synergy bonuses feed the projection before other adjustments.</p></details>`;
    }

    function trace(event) {
        const item = event.target.closest?.('.pattern');
        if (!item) return;
        const on = ['focusin','pointerover'].includes(event.type);
        document.querySelectorAll('#roster .filled').forEach(el=>{
            el.classList.toggle('connected',on && item.dataset.slots.split(' ').includes(el.dataset.pos));
        });
    }
    for (const name of ['focusin','focusout','pointerover','pointerout']) document.addEventListener(name,trace);

    function showdown(rows) {
        const sides = rows.map(({saved,overall,grade})=>{
            const players = ['PG','SG','SF','PF','C'].map(pos=>[pos,saved.roster[pos]]);
            return `<section><h2>${safe(saved.name)}</h2><div class="match-score"><b>${overall}</b><span><small>Overall</small>DR ${grade.dr.toFixed(1)}</span></div>
                <div class="match-five">${players.map(([pos,p])=>`<div><b>${pos}</b>${safe(p?.name)}<small>${safe(p?.eraTeam)}</small></div>`).join('')}</div></section>`;
        });
        const meters = ['Offense','Defense','Spacing'].map(label=>{
            const values = rows.map(r=>r.catByLabel[label] || 0);
            const split = values[0]+values[1] ? values[0]/(values[0]+values[1])*100 : 50;
            return `<div><span>${values[0]}</span>${label}<span>${values[1]}</span><i style="--share:${split}%"></i></div>`;
        }).join('');
        return `<div class="matchup">${sides.join('<em>VS</em>')}<div class="meters">${meters}</div></div>
            <p class="match-note">Overall combines Dominance with intangibles and head-to-head adjustments.</p>`;
    }
    return { positionMap, palette, kit, identity, stats, team, showdown };
})();

// Keep keyboard interaction available as the game replaces panels.
document.addEventListener('keydown', event => {
    if (event.defaultPrevented) return;
    const report = document.querySelector('#report-card-overlay');
    if (report?.style.display === 'flex') {
        if (event.key === 'Escape') closeReportCard();
        if (event.key === 'Tab') {
            const first = report.querySelector('.rc-close-btn');
            const last = report.querySelector('.rc-dismiss-btn');
            if (event.shiftKey && event.target === first || !event.shiftKey && event.target === last) {
                event.preventDefault();
                (event.shiftKey ? last : first).focus();
            }
        }
        return;
    }
    if (event.key === 'Escape' && document.querySelector('#draft-section')?.style.display === 'block') closeDraft();
});
document.addEventListener('DOMContentLoaded', () => {
    for (const id of ['duel-view','gauntlet-view']) {
        const root = document.getElementById(id);
        function refresh() {
            for (const el of root.querySelectorAll('div[onclick]:is(.gauntlet-diff-btn,.g-slot,.duel-gm-card,.duel-card.clickable)')) {
                el.tabIndex = 0;
                el.setAttribute('role','button');
                el.onkeydown = e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        el.click();
                    }
                };
            }
        }
        new MutationObserver(refresh).observe(root,{childList:true,subtree:true});
        refresh();
    }
});

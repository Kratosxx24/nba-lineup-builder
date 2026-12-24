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
    // The first edition's three-part stripe across the top of each player card.
    const stripes = {
        Bulls:'#ce1141,#e8e4de,#ce1141', Lakers:'#552583,#fdb927,#552583', Warriors:'#1d428a,#ffc72c,#1d428a',
        Spurs:'#c4ced4,#e8e4de,#c4ced4', Celtics:'#007a33,#ba9653,#007a33', Heat:'#98002e,#f9a01b,#98002e',
        Pistons:'#c8102e,#006bb6,#c8102e', Knicks:'#006bb6,#f58426,#006bb6', '76ers':'#006bb6,#ed174c,#006bb6',
        Rockets:'#ce1141,#c4ced4,#ce1141', Thunder:'#007ac1,#ef3b24,#007ac1', Cavaliers:'#860038,#fdbb30,#860038',
        Blazers:'#e03a3e,#e8e4de,#e03a3e', Jazz:'#002b5c,#f9a01b,#002b5c', Suns:'#1d1160,#e56020,#1d1160',
        Mavericks:'#00538c,#b8c4ca,#00538c', Bucks:'#00471b,#eee1c6,#00471b', Nuggets:'#0e2240,#fec524,#0e2240',
        Raptors:'#ce1141,#b4975a,#ce1141', Magic:'#0077c0,#e8e4de,#0077c0', Pacers:'#002d62,#fdbb30,#002d62',
        Kings:'#5a2d81,#63727a,#5a2d81', Grizzlies:'#5d76a9,#12173f,#5d76a9', Nets:'#aaaaaa,#e8e4de,#aaaaaa',
        Sonics:'#00653a,#ffc200,#00653a', Timberwolves:'#0c2340,#236192,#0c2340', Pelicans:'#0c2340,#c8102e,#0c2340',
        Hornets:'#1d1160,#00788c,#1d1160', Hawks:'#c1d32f,#e03a3e,#c1d32f', Wizards:'#002b5c,#e31837,#002b5c',
        Clippers:'#c8102e,#1d428a,#c8102e'
    };
    // In light mode a wash is lifted to one lightness for every team (broadcast.css),
    // which turns these two pink. [hue source, lightness shift, colour strength]
    const lightKits = {Lakers:['#552583',0,.85], Cavaliers:['#860038',-.05,.6]};
    function kit(p) {
        const [wash,trim] = palette(p.teamKey);
        const stripe = Object.hasOwn(stripes,p.teamKey) ? stripes[p.teamKey] : `${wash},${trim},${wash}`;
        const [hue,lift,chroma] = Object.hasOwn(lightKits,p.teamKey) ? lightKits[p.teamKey] : [wash,0,.85];
        return `--wash:${wash};--trim:${trim};--stripe:${stripe};--hue:${hue};--lift:${lift};--chroma:${chroma}`;
    }
    // Manrope 800 letter widths (1/100 em), so a card can size each name to fit.
    const glyph = {' ':20,"'":28,'-':42,'.':32,A:68,B:64,C:75,D:71,E:59,F:53,G:74,H:73,I:30,J:51,K:67,L:54,M:86,N:73,O:76,P:65,Q:76,R:67,S:67,T:61,U:73,V:65,W:99,X:67,Y:63,Z:68,
        a:58,b:62,c:58,d:63,e:61,f:39,g:62,h:64,i:30,j:30,k:55,l:30,m:92,n:64,o:63,p:62,q:63,r:41,s:55,t:44,u:64,v:57,w:81,x:56,y:57,z:54};
    const ems = t => [...t].reduce((a,ch)=>a+(glyph[ch]||66)/100-.028,0);
    // --n: the name on one line. --w: the longer line of its best two-line split.
    function nameFit(name) {
        let two = ems(name);
        [...name].forEach((ch,i)=>{ if (ch===' ' || ch==='-') two = Math.min(two,Math.max(ems(name.slice(0,ch==='-'?i+1:i)),ems(name.slice(i+1)))); });
        return `--n:${ems(name).toFixed(2)};--w:${two.toFixed(2)}`;
    }
    const archSlug = arch => String(arch).toLowerCase().replace(/[^a-z0-9]+/g,'-');
    function identity(p,pos,blind=false) {
        const season = yearNum(p.eraTeam) || yearLabel(p.eraTeam);
        return `<div class="line-top"><span class="pos-badge">${safe(pos)}</span><span class="line-year">${safe(season)}</span></div>
        ${blind ? '' : `<div class="line-rating veteran-stat">${safe(p.ovr)} <small>OVR</small></div>`}
        <div class="line-name" style="${nameFit(p.name)}"><span>${safe(p.name)}</span></div>
        <div class="line-club">${safe(teamPart(p.eraTeam))}</div>
        ${blind ? '' : `<div class="line-role veteran-stat"><span class="arch-pill arch-${archSlug(p.arch)}">${safe(p.arch)}</span></div>`}`;
    }

    // The stat row every player card carries, always visible: PTS, REB, AST and
    // USG% as large numbers over small labels, one fixed-height line.
    //   usage:false  drops USG% (Casual View keeps only the counting stats)
    //   full:true    puts TS%, WS/48, OFF and DEF in a grid above the row (drafted Roulette cards)
    //   more:true    adds one fixed line of secondary numbers (TS, WS/48, OFF, DEF)
    // Callers leave it out entirely where stats are hidden (Roulette Veteran mode).
    // Usage: `${Broadcast.identity(p,pos)}${Broadcast.stats(p,{usage:!casual})}`
    // inside a .line-card; it sits at the foot of the card, above any .line-footer.
    const one = v => v !== null && v !== '' && Number.isFinite(+v) ? (+v).toFixed(1) : '\u2014';
    function stats(p, {usage=true, more=false, full=false} = {}) {
        const cells = [['PTS',one(p.ppg)],['REB',one(p.rpg)],['AST',one(p.apg)]];
        if (usage) cells.push(['USG%',one(p.usg)]);
        // Steals and blocks before 1973-74 were not tracked; players.js holds estimates.
        const est = typeof yearNum === 'function' && yearNum(p.eraTeam) && yearNum(p.eraTeam) < 1974 ? ' (est.)' : '';
        const extra = more ? [['STL',one(p.stl)],['BLK',one(p.blk) + est],['TS',p.ts+'%'],['WS/48',(+p.ws).toFixed(3).replace(/^0/,'')],['OFF',p.off],['DEF',p.def]]
            .map(([k,v])=>`<span>${k} ${safe(v)}</span>`).join(' \u00b7 ') : '';
        const grid = full ? [['TS%',one(p.ts)],['WS/48',(+p.ws).toFixed(3).replace(/^0/,'')],['OFF',p.off],['DEF',p.def]]
            .map(([k,v])=>`<div><dt>${k}</dt><dd>${safe(v)}</dd></div>`).join('') : '';
        return (grid ? `<dl class="line-full">${grid}</dl>` : '')+
            `<dl class="line-stats" data-cells="${cells.length}">${cells.map(([k,v])=>`<div><dt>${k}</dt><dd>${safe(v)}</dd></div>`).join('')}</dl>`+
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

    return { positionMap, palette, kit, identity, stats, team };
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
    const root = document.getElementById('duel-view');
    function refresh() {
        for (const el of root.querySelectorAll('div[onclick]:is(.duel-gm-card,.duel-card.clickable)')) {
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
});

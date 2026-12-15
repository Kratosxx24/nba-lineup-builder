// Presentation helpers only. All ratings, roles and eligibility come from the game.
const Broadcast = (() => {
    const roles = {rimProtect:'Rim protection',perimeterD:'Perimeter defense',rebound:'Rebounding',
        shotCreate:'Shot creation',spacing:'Spacing',playmake:'Playmaking',finish:'Finishing'};
    const safe = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    const season = p => safe(p.eraTeam?.match(/\d\d/)?.[0] || 'CV');

    // Use identity only so that blind drafts never leak scouting information.
    function playerPrint(p) {
        const color = teamColors[p.teamKey] || '#55436d';
        const parts = p.name.trim().split(/\s+/).filter(word => !/^(Jr\.?|Sr\.?|II|III|IV)$/i.test(word));
        const initials = parts[0][0] + (parts.length > 1 ? parts.at(-1)[0] : '');
        const seed = Array.from(p.name).reduce((n,c) => (n * 31 + c.codePointAt(0)) >>> 0, 0);
        const motifs = [
            '<path d="M-20 98L70 -10M0 98L90 -10M20 98L110 -10" stroke-width="10"/>',
            '<circle cx="45" cy="46" r="34"/><circle cx="45" cy="46" r="43"/><circle cx="45" cy="46" r="52"/>',
            '<path d="M-5 0L48 48L101 0M-5 20L48 68L101 20M-5 40L48 88L101 40" stroke-width="9"/>',
            '<path d="M0 18H100M0 31H120M0 44H140M0 57H120M0 70H100" stroke-width="6"/>'
        ];
        return `<svg class="player-print" viewBox="0 0 200 90" aria-hidden="true" style="--club:${color}">
            <g fill="none" stroke="currentColor" stroke-width="3" opacity=".58">${motifs[seed % motifs.length]}</g>
            <g transform="translate(9 0) skewX(-10)">
                <path fill="#100c17" opacity=".65" d="M104 0H200V90H104Z"/>
                <path stroke="#ffd075" stroke-width="2" d="M104 10V80"/>
                <text x="49" y="74" font-size="68" stroke="#160f19" stroke-width="5" paint-order="stroke">${safe(initials.toUpperCase())}</text>
                <text x="149" y="25" font-size="13" letter-spacing="2">SEASON</text>
                <text x="148" y="74" font-size="51" fill="#ffd075">’${season(p)}</text>
            </g></svg>`;
    }

    function details(p) {
        return `<details class="film"><summary>Box score</summary><div>${[['PPG',p.ppg],['RPG',p.rpg],['APG',p.apg],['Usage',p.usg+'%'],['TS',p.ts+'%'],['WS/48',p.ws.toFixed(3)],['Offense',p.off],['Defense',p.def]].map(([k,v])=>`<span>${k} <b>${v}</b></span>`).join('')}</div></details>`;
    }

    function team(five, proj, chem) {
        const complete = Object.values(five).filter(Boolean).length === 5;
        const record = complete && proj.historic ? 'Actual record' : 'Projected record';
        document.body.classList.toggle('full-five',complete);
        document.querySelector('#ss-record').previousElementSibling.textContent = record;
        document.querySelector('#record-display').nextElementSibling.textContent = record;
        const box = document.getElementById('readout');
        box.replaceChildren();
        box.hidden = !complete;
        if (!complete) return;
        const squad = Object.values(five);
        const sum = k => squad.reduce((a,p)=>a+p[k],0);
        const tag = proj.historic ? 'Historic recreation' : proj.wins===82 ? 'Perfect season' : 'Starting five';
        box.innerHTML = `<div class="read-score"><small>${tag} · ${record}</small><strong>${proj.historic ? safe(document.getElementById('record-display').textContent) : proj.wins+'–'+(82-proj.wins)}</strong></div><div class="lead-read"></div>`;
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
    return { playerPrint, details, team, showdown };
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
    if (event.key === 'Escape' && document.querySelector('#roster.conf-drafting')) window.__confCloseDraft();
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

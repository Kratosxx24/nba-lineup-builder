// ════════════════════════════════════════════════════════════════════════════
// PVP-ONLINE.JS — the line to an online room (court-vision's worker/index.js).
//
// It only carries messages: what the room says goes to Pvp (pvp.js), which replays
// it like any other draft. The room decides turns, the clock and every seed.
// If the line drops it reconnects by itself and asks for the whole room again.
// ════════════════════════════════════════════════════════════════════════════
const PvpOnline = (() => {
    // {code, token, live}: lets a refresh, or the same link later, back into the seat.
    // live goes false when the player leaves on purpose.
    const KEEP = 'pvp-room';
    let ws = null, code = null, hello = null, on = null, tries = 0, retry = 0, beat = 0, heard = 0;

    const kept = () => { try { return JSON.parse(localStorage.getItem(KEEP)) || {}; } catch (e) { return {}; } };
    const tokenFor = c => kept().code === c ? kept().token : null;
    function keep(token, live = true) { try { localStorage.setItem(KEEP, JSON.stringify({ code, token, live })); } catch (e) {} }
    const liveRoom = () => kept().live && /^[A-Z2-9]{6}$/.test(kept().code) ? kept().code : '';
    function leave() { say({ t: 'bye' }); if (code && tokenFor(code)) keep(tokenFor(code), false); close(); }

    async function api(path, body) {
        const res = await fetch('/api/room' + path, body ? { method: 'POST', body: JSON.stringify(body) } : {});
        if (!(res.headers.get('content-type') || '').includes('json')) throw new Error('offline');
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'offline');
        return data;
    }
    const create = async setup => { const r = await api('', setup); code = r.code; keep(r.token); return r.code; };
    const look = c => api('/' + c);

    // handlers: { room, act, here, wins, votes, line(up), no(why) }
    function connect(c, greeting, handlers) {
        close();
        code = c; hello = greeting; on = handlers; tries = 0;
        dial();
    }
    function dial() {
        clearTimeout(retry);
        const mine = ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/room/${code}`);
        mine.onopen = () => {
            mine.send(JSON.stringify({ t: 'hello', token: tokenFor(code), ...hello }));
            clearInterval(beat);
            heard = Date.now();
            // The room answers pings in its sleep; every other one also asks who's there.
            let n = 0;
            beat = setInterval(() => {
                if (mine !== ws) return;
                // Two pings with no answer: the line is dead, even if the browser hasn't noticed.
                if (Date.now() - heard > 25000) { dropped(mine); return; }
                if (mine.readyState !== 1) return;
                mine.send('ping');
                if (n++ % 2) mine.send('{"t":"who"}');
            }, 10000);
        };
        mine.onmessage = e => {
            if (mine !== ws) return;
            heard = Date.now();
            if (e.data === 'pong') return;
            const m = JSON.parse(e.data);
            if (m.t === 'no') { const h = on; leave(); h.no(m.why); return; }
            if (m.t === 'room') { tries = 0; keep(m.token); on.line(true); }
            on[m.t]?.(m);
        };
        mine.onclose = e => {
            if (mine !== ws) return;
            if (e.code === 4004) { clearInterval(beat); const h = on; leave(); h.no('gone'); return; }
            dropped(mine);
        };
    }
    function dropped(old) {
        clearInterval(beat); clearTimeout(retry);
        ws = null;
        old.close();
        on.line(false);
        if (++tries > 40) { const h = on; close(); h.no('lost'); return; }
        retry = setTimeout(dial, Math.min(8000, 400 * 2 ** Math.min(tries, 5)));
    }
    function say(m) { if (ws && ws.readyState === 1) { ws.send(JSON.stringify(m)); return true; } return false; }
    function close() {
        clearTimeout(retry); clearInterval(beat);
        const old = ws;
        ws = null; on = null;
        if (old) old.close();
    }
    // Phones cut the line when the screen locks: dial again the moment it's back.
    const wake = () => { if (on && !document.hidden && (!ws || ws.readyState > 1)) { tries = 0; dial(); } };
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('online', wake);
    // Closing the page hangs up, so the friend sees it at once. If the browser brings
    // the same page back (the back button), dial again.
    window.addEventListener('pagehide', () => { if (ws) ws.close(); });
    window.addEventListener('pageshow', e => { if (e.persisted) wake(); });

    return { create, look, connect, say, close, leave, liveRoom, tokenFor };
})();

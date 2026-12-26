/* 별빛 용병단 v3.5 — 🌐 별빛 칼날 아레나 온라인 매칭 (공개 MQTT-over-WSS)
   · 타일ON v2.0에서 검증된 무료 공개 브로커(wss://public.cloud.shiftr.io/)를 그대로 쓴다. (서버비 0 · 가입 0)
   · 외부 SDK 없이 MQTT 3.1.1 최소 클라이언트(CONNECT · SUBSCRIBE · PUBLISH QoS0 · PING) 직접 구현.
   · 접속자가 없거나 연결에 실패하면 오프라인 'AI 라이벌(연습전)'으로 즉시 전환된다.
   · 공개 브로커이므로 닉네임·좌표·점수 같은 대전 정보만 오간다. 계정·개인정보는 보내지 않는다. */
(function () {
  'use strict';
  const BROKERS = [
    { url: 'wss://public.cloud.shiftr.io/', user: 'public', pass: 'public', name: 'shiftr' },
    { url: 'wss://broker.hivemq.com:8884/mqtt', name: 'hivemq' },
    { url: 'wss://broker.emqx.io:8084/mqtt', name: 'emqx' }
  ];
  const NS = 'sb35/arena/';
  const KEEPALIVE = 30, CONNECT_TIMEOUT = 4200;

  function utf8(s) { return new TextEncoder().encode(String(s)); }
  function dec(u8) { return new TextDecoder().decode(u8); }
  function varLen(n) { const out = []; do { let d = n % 128; n = Math.floor(n / 128); if (n > 0) d |= 128; out.push(d); } while (n > 0); return out; }
  function packet(type, flags, body) { const rl = varLen(body.length); const out = new Uint8Array(1 + rl.length + body.length); out[0] = (type << 4) | flags; out.set(rl, 1); out.set(body, 1 + rl.length); return out; }
  function strField(s) { const b = utf8(s); const out = new Uint8Array(2 + b.length); out[0] = b.length >> 8; out[1] = b.length & 255; out.set(b, 2); return out; }
  function join() { let total = 0; for (let i = 0; i < arguments.length; i++) total += arguments[i].length; const out = new Uint8Array(total); let off = 0; for (let i = 0; i < arguments.length; i++) { out.set(arguments[i], off); off += arguments[i].length; } return out; }

  const clientId = 'sb35_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  const subs = new Set();
  let ws = null, st = 'idle', brokerIdx = -1, brokerName = '', reconnectTimer = null, reconnectDelay = 600;
  let rx = new Uint8Array(0), pktId = 1, lastError = '', curFinish = null, connPromise = null, pingTimer = null, wantOpen = false;

  const Net = { clientId: clientId, onMsg: null, onStatus: null };
  Net.status = function () { return st; };
  Net.brokerName = function () { return brokerName; };
  Net.lastError = function () { return lastError; };
  function setStatus(s, info) { st = s; if (typeof Net.onStatus === 'function') { try { Net.onStatus(s, info || {}); } catch (e) { /* ignore */ } } }

  function sendConnect() {
    const br = BROKERS[brokerIdx];
    const flags = 0x02 | 0x80 | 0x40;
    const parts = [strField('MQTT'), new Uint8Array([4, flags, KEEPALIVE >> 8, KEEPALIVE & 255]), strField(clientId)];
    if (br.user) { parts.push(strField(br.user)); parts.push(strField(br.pass || '')); }
    ws.send(packet(1, 0, join.apply(null, parts)));
  }
  function sendSubscribe(filter) { const id = pktId = (pktId % 65535) + 1; const body = join(new Uint8Array([id >> 8, id & 255]), strField(filter), new Uint8Array([0])); ws.send(packet(8, 2, body)); }
  function sendPublish(topic, payload) { ws.send(packet(3, 0, join(strField(topic), utf8(payload)))); }
  function sendPing() { try { ws.send(new Uint8Array([0xC0, 0x00])); } catch (e) { /* ignore */ } }

  function handlePacket(type, flags, body) {
    if (type === 2) {
      const rc = body.length > 1 ? body[1] : 1;
      if (rc === 0) {
        reconnectDelay = 600; setStatus('ready', { broker: brokerName });
        subs.forEach(function (f) { try { sendSubscribe(f); } catch (e) { /* ignore */ } });
        if (curFinish) { const f = curFinish; curFinish = null; f(true); }
      } else {
        lastError = 'connack ' + rc;
        if (curFinish) { const f = curFinish; curFinish = null; f(false); }
        try { ws.close(); } catch (e) { /* ignore */ }
      }
      return;
    }
    if (type === 3) {
      const qos = (flags >> 1) & 3;
      const tlen = (body[0] << 8) | body[1];
      const topic = dec(body.slice(2, 2 + tlen));
      let pos = 2 + tlen; if (qos > 0) pos += 2;
      let msg = null; try { msg = JSON.parse(dec(body.slice(pos))); } catch (e) { return; }
      if (msg && typeof Net.onMsg === 'function') { try { Net.onMsg(topic, msg); } catch (e) { /* ignore */ } }
    }
  }
  function onWsMessage(ev) {
    const chunk = new Uint8Array(ev.data);
    const merged = new Uint8Array(rx.length + chunk.length); merged.set(rx, 0); merged.set(chunk, rx.length); rx = merged;
    let i = 0;
    while (rx.length - i >= 2) {
      let mult = 1, len = 0, p = i + 1, byte, done = false;
      while (p < rx.length) { byte = rx[p++]; len += (byte & 127) * mult; if (!(byte & 128)) { done = true; break; } mult *= 128; if (mult > 128 * 128 * 128 * 8) { done = false; break; } }
      if (!done) break;
      if (rx.length < p + len) break;
      handlePacket(rx[i] >> 4, rx[i] & 15, rx.slice(p, p + len));
      i = p + len;
    }
    rx = rx.slice(i);
  }

  function openBroker(idx) {
    return new Promise(function (resolve) {
      const br = BROKERS[idx];
      let settled = false;
      function finish(ok) { if (settled) return; settled = true; clearTimeout(timer); if (curFinish === finish) curFinish = null; resolve(!!ok); }
      curFinish = finish; brokerIdx = idx; brokerName = br.name || br.url; rx = new Uint8Array(0);
      const timer = setTimeout(function () { lastError = 'timeout ' + br.name; finish(false); try { ws && ws.close(); } catch (e) { /* ignore */ } }, CONNECT_TIMEOUT);
      try {
        ws = new WebSocket(br.url, 'mqtt');
        ws.binaryType = 'arraybuffer';
        ws.onopen = function () { sendConnect(); };
        ws.onmessage = onWsMessage;
        ws.onerror = function () { lastError = 'ws error ' + br.name; finish(false); };
        ws.onclose = function () {
          finish(false);
          if (st === 'ready') { setStatus('closed'); if (wantOpen) scheduleReconnect(); }
        };
      } catch (e) { lastError = String(e); finish(false); }
    });
  }
  function scheduleReconnect() {
    clearTimeout(reconnectTimer);
    reconnectTimer = setTimeout(function () { if (wantOpen) Net.connect().catch(function () {}); reconnectDelay = Math.min(8000, reconnectDelay * 1.6); }, reconnectDelay);
  }
  Net.connect = function () {
    if (st === 'ready') return Promise.resolve(true);
    if (connPromise) return connPromise;
    wantOpen = true;
    connPromise = (async function () {
      setStatus('connecting');
      for (let i = 0; i < BROKERS.length; i++) {
        const ok = await openBroker(i);
        if (ok) { clearInterval(pingTimer); pingTimer = setInterval(function () { if (st === 'ready') sendPing(); }, 20000); return true; }
      }
      wantOpen = false; setStatus('closed'); return false;
    })();
    connPromise.then(function () { connPromise = null; });
    return connPromise;
  };
  Net.subscribe = function (filter) { subs.add(filter); if (st === 'ready' && ws) { try { sendSubscribe(filter); } catch (e) { /* ignore */ } } };
  Net.unsubscribe = function (filter) { subs.delete(filter); };
  Net.publish = function (topic, obj) { if (st !== 'ready' || !ws || ws.readyState !== 1) return false; try { sendPublish(topic, JSON.stringify(obj)); return true; } catch (e) { return false; } };
  Net.close = function () { wantOpen = false; clearTimeout(reconnectTimer); clearInterval(pingTimer); subs.clear(); try { ws && ws.close(); } catch (e) { /* ignore */ } ws = null; st = 'idle'; };

  /* 빠른 매칭: 로비에 인사 → 0.7초 안에 다른 유저가 답하면 온라인 대전, 없으면 AI 라이벌(연습전) */
  Net.quickMatch = async function (opts) {
    opts = opts || {};
    const me = { id: clientId, nick: opts.nick || '용병', hero: opts.hero || 'luna', ts: Date.now() };
    const peers = new Map();
    const timeoutMs = opts.timeoutMs || 900;
    const prevHandler = Net.onMsg;
    const onLobby = function (topic, msg) {
      if (!msg || msg.id === clientId) return;
      if (topic === NS + 'lobby' || topic === NS + 'lobby/' + me.id) {
        if (msg.t === 'hello') {
          peers.set(msg.id, { id: msg.id, nick: msg.nick, hero: msg.hero, ts: msg.ts });
          Net.publish(NS + 'lobby/' + msg.id, { t: 'hi', id: clientId, nick: me.nick, hero: me.hero, ts: Date.now() });
        } else if (msg.t === 'hi') {
          peers.set(msg.id, { id: msg.id, nick: msg.nick, hero: msg.hero, ts: msg.ts });
        }
      }
    };
    Net.onMsg = function (topic, msg) { try { onLobby(topic, msg); } catch (e) { /* ignore */ } if (prevHandler) prevHandler(topic, msg); };
    let connected = false;
    try { connected = await Net.connect(); } catch (e) { connected = false; }
    if (!connected) { Net.onMsg = prevHandler; return { online: false, peers: [], id: clientId, broker: '' }; }
    Net.subscribe(NS + 'lobby'); Net.subscribe(NS + 'lobby/' + me.id);
    Net.publish(NS + 'lobby', { t: 'hello', id: clientId, nick: me.nick, hero: me.hero, ts: Date.now() });
    await new Promise(function (r) { setTimeout(r, timeoutMs); });
    const live = [];
    const now = Date.now();
    peers.forEach(function (p, id) { if (now - (p.ts || 0) < 9000) live.push(p); });
    live.sort(function (a, b) { return String(a.id).localeCompare(String(b.id)); });
    const list = live.slice(0, 3);
    const online = list.length > 0;
    if (online) {
      const room = 'sb35/arena/room/' + [clientId].concat(list.map(function (p) { return p.id; })).sort().slice(0, 4).join('-').slice(0, 80);
      Net.room = room; Net.subscribe(room);
    } else { Net.room = ''; }
    return { online: online, peers: list, id: clientId, broker: brokerName, room: Net.room };
  };
  Net.sendState = function (state) { if (Net.room) Net.publish(Net.room, Object.assign({ t: 'st', id: clientId }, state)); };
  Net.sendHit = function (to, dmg) { if (Net.room) Net.publish(Net.room, { t: 'hit', id: clientId, to: to, dmg: dmg }); };

  window.SBNet = Net;
})();

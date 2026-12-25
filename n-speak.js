/* Speaking. He hears a line, thinks, then says it. The phone's own voice typing turns what he says into words.
   Words he says turn green and stay green, and the game goes on when enough of them are green.
   The game never keeps the sound. Papa picks who checks: the phone, a grown-up, or nobody (he taps the thumb). */
(function () {
  'use strict';
  const { $, $$, clean, F, FAM, R, IOS, V, X, UI, save, nap, word, roman, day } = H, S = H.S;

  /* ---------- the ear: the voice typing built into the phone ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const mode = t => { if (navigator.audioSession) try { navigator.audioSession.type = t; } catch (e) { /* ignore */ } }; // iPhones: voice typing goes deaf in playback mode, so it is off while he speaks
  const EAR = { off: R.nomic || !SR ? 'none' : '', net: 0, busy: false, did: false, lang: 'en-IN' }, LINK = (window.FAMILY || {}).link || '';
  const WHY = {
    none: R.nomic ? '' : 'This app cannot turn speech into words. Open the game in Chrome on Android, or in Safari on iPhone and iPad.',
    denied: IOS ? 'The microphone is not allowed yet. When the phone asks, tap Allow. Also keep Dictation on: Settings, General, Keyboard.' : 'The microphone is not allowed yet. Tap the icon beside the web address, open Permissions and allow the microphone.',
    nomic: 'No microphone was found on this device.', net: 'No internet right now. The phone needs it to turn speech into words.', lang: 'This device has no English voice typing.'
  };
  EAR.why = () => EAR.off || (Date.now() - EAR.net < 60000 ? 'net' : ''); EAR.text = () => WHY[EAR.why()] || '';
  const fault = e => { if (e === 'not-allowed' || e === 'service-not-allowed') EAR.off = 'denied'; else if (e === 'audio-capture') EAR.off = 'nomic'; else if (e === 'network') EAR.net = Date.now(); else if (e === 'language-not-supported') { if (EAR.lang === 'en-IN') EAR.lang = 'en-US'; else EAR.off = 'lang'; } return EAR.why(); };
  /* one listening turn. It ends by itself when he stops talking. Resolves { texts, err }; texts holds every guess the phone made. */
  EAR.listen = ({ part = () => { }, state = () => { } } = {}) => new Promise(res => {
    if (!SR) return res({ texts: [], err: 'none' }); if (EAR.busy) return res({ texts: [], err: 'busy' });
    let r, done = false, err = '', soft, hard, gone; const texts = [], end = () => { if (done) return; done = true; [soft, hard, gone].forEach(clearTimeout); mode('playback'); EAR.busy = false; EAR.did = true; state('off'); res({ texts, err }); };
    /* iPhones can go deaf when a turn is cut short, so there it gets longer to end by itself */
    const close = () => { try { r.stop(); } catch (e) { /* ignore */ } gone = setTimeout(() => { try { r.abort(); } catch (e) { /* ignore */ } end(); }, 1600); }, quietFor = ms => { clearTimeout(soft); soft = setTimeout(close, ms); };
    try { r = new SR(); } catch (e) { EAR.off = 'none'; return res({ texts, err: 'none' }); }
    EAR.busy = true; r.lang = EAR.lang; r.continuous = false; r.interimResults = true; r.maxAlternatives = 6;
    r.onstart = r.onaudiostart = () => state('on'); r.onerror = e => { err = e.error || 'aborted'; }; r.onend = end;
    r.onresult = e => {
      const a = Array.from(e.results), n = Math.max(1, ...a.map(x => x.length)); for (let i = 0; i < n; i++) { const t = a.map(x => (x[i] || x[0] || {}).transcript || '').join(' ').trim(); if (t && !texts.includes(t)) texts.push(t); }
      part(texts); quietFor(a.length && a[a.length - 1].isFinal ? (IOS ? 2600 : 900) : IOS ? 4000 : 2600);
    };
    hard = setTimeout(close, 13000); mode('auto'); try { r.start(); } catch (e) { err = e.name === 'NotAllowedError' ? 'not-allowed' : 'busy'; end(); }
  });

  /* ---------- did he say it? Small children and Indian English get the benefit of the doubt ---------- */
  const SMALL = new Set('a an the to is am are it i me my of on in at be do so and we he us'.split(' ')), ALSO = { u: 'you', r: 'are', ur: 'your', b: 'be', c: 'see', n: 'and', k: 'okay', ok: 'okay', ya: 'yes', yeah: 'yes', thanks: 'thank', plz: 'please', mumma: 'mummy', mommy: 'mummy', mum: 'mummy', baba: 'papa', pappa: 'papa', poppa: 'papa' };
  const norm = t => roman(String(t)).toLowerCase().replace(/[’‘`]/g, "'").replace(/\bi'm\b/g, 'i am').replace(/\b(it|that|what|where|who|he|she)'s\b/g, '$1 is').replace(/'/g, '').replace(/\d+/g, n => +n < 100 ? ' ' + word(+n) + ' ' : ' ').replace(/[^a-z ]+/g, ' ').trim().split(/\s+/).filter(Boolean).map(w => ALSO[w] || w);
  /* the bare sound of a word: omelette = omlet, zoo = joo, want = won't, van = wan, three = tree */
  const key = w => { let s = w.replace(/^kn/, 'n').replace(/^wr/, 'r').replace(/^wh/, 'w').replace(/ough|augh/g, 'o').replace(/eigh|igh/g, 'e').replace(/ph/g, 'f').replace(/tion/g, 'sn').replace(/tch|ch|sh|zh|z|j/g, 's').replace(/g(?=[ey])/g, 's').replace(/c(?=[eiy])/g, 's').replace(/x/g, 'ks').replace(/[cq]/g, 'k').replace(/th|d/g, 't').replace(/([aeiou])w(?![aeiou])/g, '$1').replace(/w/g, 'v').replace(/r(?![aeiouy])/g, '').replace(/([a-z])h/g, '$1'); const v = /^[aeiou]/.test(s) ? 'A' : ''; s = v + s.replace(/(?!^)y/g, '').replace(/[aeiou]/g, ''); return s.replace(/(.)\1+/g, '$1'); };
  const sim = (a, b) => { const m = a.length, n = b.length; if (!m || !n) return 0; let p = Array.from({ length: n + 1 }, (_, j) => j); for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return 1 - p[n] / Math.max(m, n); };
  const like = (t, h) => { if (t === h) return true; const a = key(t), b = key(h); return (a === b && a.length > 0 && (t.length > 2 || h.length < 4)) || sim(t, h) >= (t.length > 5 ? .6 : t.length > 3 ? .74 : 2) || (a.length > 2 && b.length > 1 && sim(a, b) >= .66); };
  const near = (t, h) => t === h || sim(t, h) >= .8 || (key(t) === key(h) && key(t).length > 2 && Math.abs(t.length - h.length) < 2); // two words written as one, or one as two. The lengths must agree, or 'thank' would also count for 'thank you'
  const makeLine = en => {
    const f = FAM(), names = new Set(norm([f.papaFull, f.mummyFull, f.papa, f.mummy, ...f.friends, S().name].join(' ')).filter(w => !/^(papa|mummy|mama|daddy|dad)$/.test(w))), shown = en.split(/\s+/).filter(Boolean), P = [];
    shown.forEach((w, i) => norm(w).forEach(t => P.push({ t, i, w: names.has(t) ? .25 : SMALL.has(t) ? .5 : 1, ok: false }))); const all = P.reduce((a, x) => a + x.w, 0) || 1;
    /* best match in order: which words of the line are in this guess */
    const inOrder = hs => { const M = {}, go = (i, j) => { if (i >= P.length || j >= hs.length) return [0, []]; const id = i * 99 + j; if (M[id]) return M[id]; let b = go(i + 1, j), t = go(i, j + 1); if (t[0] > b[0]) b = t; const add = (n, k, l) => { const w = P.slice(i, i + n).reduce((a, x) => a + x.w, 0) + l, r = go(i + n, j + k); if (r[0] + w > b[0]) b = [r[0] + w, [...Array.from({ length: n }, (_, q) => i + q), ...r[1]]]; };
      if (like(P[i].t, hs[j])) add(1, 1, P[i].t === hs[j] ? .01 : 0); if (j + 1 < hs.length && P[i].t.length > 3 && near(P[i].t, hs[j] + hs[j + 1])) add(1, 2, 0); if (i + 1 < P.length && P[i].t.length > 2 && P[i + 1].t.length > 2 && near(P[i].t + P[i + 1].t, hs[j])) add(2, 1, 0); return M[id] = b; }; return go(0, 0); };
    const L = {
      html: () => shown.map((w, i) => `<span class="w" data-i="${i}">${w}</span>`).join(' '),
      hear: texts => { let top = [0, '']; texts.forEach(t => { const r = inOrder(norm(t)); if (r[0] > top[0]) top = [r[0], t]; r[1].forEach(i => { P[i].ok = true; }); }); const big = P.filter(x => x.w > .5); /* phones often drop 'a' and 'the': forgive them when most big words were heard */ if (big.length && big.filter(x => x.ok).length >= big.length * .75) P.forEach((x, i) => { if (!x.ok && x.w <= .5 && (!P[i - 1] || P[i - 1].ok) && (!P[i + 1] || P[i + 1].ok)) x.ok = true; }); return top[1] || texts[texts.length - 1] || ''; },
      pct: () => P.reduce((a, x) => a + (x.ok ? x.w : 0), 0) / all,
      ok: i => P.filter(x => x.i === i).every(x => x.ok),
      /* the words worth teaching again, the big ones first */
      missed: () => { const m = shown.map((w, i) => [w, i, Math.max(0, ...P.filter(x => x.i === i && !x.ok).map(x => x.w))]).filter(x => x[2] >= .5); return (m.some(x => x[2] === 1) ? m.filter(x => x[2] === 1) : m).map(x => [x[0].replace(/[.,!?]+$/, ''), x[1]]); },
      paint: (box, fix = []) => $$('.w', box).forEach(e => { const i = +e.dataset.i, g = L.ok(i); if (g && !e.classList.contains('ok')) UI.zap(e, 'hop'); e.classList.toggle('ok', g); e.classList.toggle('fix', !g && fix.includes(i)); })
    }; return L;
  };

  /* ---------- his turn ---------- */
  const both = (en, hi) => { en = F(en); hi = F(hi, 1); UI.cap(en, hi, true); return V.help(en, hi); };
  /* he hears the line, gets time to think, and then the button wakes up. A brand-new line is said once more after the gap, right before his turn; a line he knows he has to remember. */
  const lead = (en, m, btn, woke, how) => {
    const k = UI.run, live = () => k === UI.run && btn.isConnected, fresh = !S().line[en];
    const model = async (first, sp = .95) => { V.stop(); const t = V.tok, on = () => t === V.tok && live(); UI.zap(m, 'saying'); if (first && !await V.speak('Listen.', 'en', 1, 'w')) return; if (on()) await V.speak(en, 'en', sp, 'w'); };
    m.onclick = () => { if (EAR.busy) return; X.tap(); model(); }; UI.last = ['Now you say it: ' + en, 'अब तुम बोलो: ' + en]; UI.cap('Listen. Then say it.', 'सुनो, फिर बोलो।', true);
    const p = model(fresh); let on = 0; const go = () => { if (on++ || !live()) return; UI.think(null, btn).then(async () => { if (!live()) return; if (how) await how(); if (!live()) return; if (fresh) { await model(false, .85); await nap(200); if (!live()) return; } btn.classList.remove('zzz'); UI.zap(btn, 'glow'); UI.hint(btn); woke(); }); };
    p.then(go); UI.after(9000 + en.length * 420, go);
  };
  const row = (en, inner, line, cls = '') => `<div class="turn ${cls}"><div class="sayline"><p class="line">${line || en}</p><p class="got" hidden></p></div><div class="row"><button class="tile say" aria-label="Hear it again">${ART.pic('mouth')}</button>${inner}</div></div>`;
  const over = en => { S().line[en] = (S().line[en] || 0) + 1; S().seen.turn = 1; save(); X.good(); UI.last = null; UI.hint(null); };
  /* what he said is kept as words and a score, so Papa can see which lines to practise. Never the sound. */
  const keep = (en, L, heard, pass) => { const a = S().say, o = a[en] = Object.assign({ n: 0, p: 0, b: 0 }, a[en]); o.n++; if (pass) o.p++; o.b = Math.max(o.b, Math.round(L.pct() * 100)); o.m = L.missed().map(x => x[0]).slice(0, 3); if (heard) o.h = heard.slice(0, 70); o.d = day(); const all = Object.keys(a); if (all.length > 80) delete a[all[0]]; save(); };

  /* nobody checks: he says it and taps the thumb */
  const thumb = (en, hi, box, note, now) => new Promise(res => {
    box.innerHTML = row(en, `<button class="tile thumb ${now ? '' : 'zzz'}" aria-label="I said it">${ART.pic('thumb')}</button>`); const th = $('.thumb', box), g = $('.got', box); if (note) { g.hidden = false; g.textContent = `For ${FAM().papa}: ${note}`; }
    const woke = () => { UI.cap('Now you say it!', 'अब तुम बोलो!', true); V.speak('Now you say it!', 'en', 1, 'w'); }; if (now) { $('.say', box).onclick = () => { X.tap(); V.stop(); V.speak(en, 'en', .95, 'w'); }; UI.last = ['Now you say it: ' + en, 'अब तुम बोलो: ' + en]; UI.hint(th); woke(); } else lead(en, $('.say', box), th, woke);
    th.onclick = () => { over(en); V.stop(); res(); };
  });

  /* a grown-up holds the button for two seconds, so he cannot skip it alone */
  const hold = (b, done) => { let t = 0; const off = () => { clearTimeout(t); t = 0; b.classList.remove('holding'); }; b.onpointerdown = e => { e.preventDefault(); off(); b.classList.add('holding'); t = setTimeout(() => { off(); done(); }, 2000); }; ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => b.addEventListener(n, off)); b.oncontextmenu = e => e.preventDefault(); };

  /* the phone checks */
  const ear = (en, hi, box) => new Promise(res => {
    const k = UI.run, live = () => k === UI.run && box.isConnected, L = makeLine(en), st = S().set; let tries = 0, deaf = 0, end = false;
    box.innerHTML = row(en, `<button class="tile mic zzz" aria-label="Say it now"><i></i><i></i>${ART.pic('mic')}</button><button class="tile help" hidden aria-label="For ${FAM().papa} or ${FAM().mummy}">${ART.pic('lock')}</button>`, L.html(), 'hear');
    const mic = $('.mic', box), say = $('.say', box), help = $('.help', box), got = $('.got', box), line = $('.line', box);
    const finish = () => { if (end) return; end = true; over(en); res(); };
    const wake = (q, h) => { if (!live() || end) return; mic.className = 'tile mic'; UI.last = ['Now you say it: ' + en, 'अब तुम बोलो: ' + en]; UI.cap(q, h, true); UI.hint(mic); };
    const swap = () => { if (end) return; end = true; thumb(en, hi, box, EAR.text(), true).then(res); }; // the phone cannot listen here: carry on with the thumb and tell Papa why
    const needHelp = () => { if (!help.hidden) return; help.hidden = false; UI.zap(help, 'hop'); };
    lead(en, say, mic, () => { UI.cap('Tap the mic. Say it!', 'माइक दबाओ और बोलो!', true); V.speak('Now you say it!', 'en', 1, 'w'); }, async () => { const n = S().seen.mic = (S().seen.mic || 0) + 1; if (n < 4) await both('Your turn is next. Tap the red mic, then say it.', 'अब तुम्हारी बारी। लाल माइक दबाओ, फिर बोलो।'); });
    const listen = async again => {
      if (EAR.busy || end || mic.classList.contains('zzz')) return; UI.last = null; UI.hint(null); V.stop(); got.hidden = true; mic.className = 'tile mic wait'; UI.cap('I am listening...', 'मैं सुन रहा हूँ...', true);
      if (IOS && EAR.did && !again) { await V.speak('Speak now!', 'en', 1.15, 'w'); if (!live() || end) return; } // iPhones hear best right after the phone itself has spoken
      const r = await EAR.listen({ state: s => { if (live() && !end && s === 'on') mic.className = 'tile mic on'; }, part: t => { if (live() && !end) { L.hear(t); L.paint(line); } } }); if (!live() || end) return; mic.className = 'tile mic zzz';
      if (r.err === 'busy' && !again) { await nap(700); mic.className = 'tile mic'; return listen(true); }
      if (!r.texts.length) {
        const why = fault(r.err); if (why) return swap(); deaf++; if (r.err === 'language-not-supported') { mic.className = 'tile mic'; return listen(true); }
        if (deaf > 2) { if (st.stuck === 'next') return together(); needHelp(); } await both('I could not hear you. Come close and speak loudly!', 'सुनाई नहीं दिया। पास आओ और ज़ोर से बोलो!'); return wake('Tap the mic. Say it!', 'माइक दबाओ और बोलो!');
      }
      deaf = 0; tries++; const heard = L.hear(r.texts), pass = L.pct() >= R.pass() - .005, miss = L.missed(); keep(en, L, heard, pass); got.hidden = false; got.textContent = `I heard: “${heard}”`; L.paint(line, miss.map(x => x[1]));
      if (pass) {
        const y = UI.yes(); X.star(); await UI.tell(`${y[0]} I heard you!`, `${y[1]} मैंने सुना!`, true); if (!live() || end) return; const m = miss[0]; if (m) { UI.cap(`Listen again: ${m[0]}`, `फिर से सुनो: ${m[0]}`, true); await V.speak('Listen again.', 'en', 1, 'w'); await V.speak(m[0], 'en', .72, 'w'); await nap(350); } if (live()) finish(); return;
      }
      if (tries > 2) { if (st.stuck === 'next') return together(); needHelp(); if (tries === 3 && st.stuck === 'papa') { await both('Let’s call {papa} to help!', 'चलो {papa} को बुलाते हैं!'); if (!live() || end) return; } }
      /* correct him: only the words that are still missing, slowly */
      await both(L.pct() > .3 ? 'Good try! Listen to this.' : 'Good try! Listen once more.', L.pct() > .3 ? 'अच्छी कोशिश! यह सुनो।' : 'अच्छी कोशिश! एक बार और सुनो।'); if (!live() || end) return; const t = V.tok; UI.zap(say, 'saying');
      if (L.pct() > .3 && miss.length < 4) for (const [w, i] of miss.slice(0, 2)) for (const sp of [.7, .82]) { UI.zap($(`.w[data-i="${i}"]`, line), 'hop'); if (!await V.speak(w, 'en', sp, 'w') || t !== V.tok) break; await nap(300); } else await V.speak(en, 'en', .78, 'w');
      if (!live() || end) return; wake('Now you say it!', 'अब तुम बोलो!'); V.speak('Now you!', 'en', 1, 'w');
    };
    const together = async () => { mic.className = 'tile mic zzz'; await both('Let’s say it together!', 'चलो साथ में बोलें!'); if (!live() || end) return; UI.zap(say, 'saying'); await V.speak(en, 'en', .75, 'w'); await nap(900); if (live()) finish(); };
    mic.onclick = () => listen();
    if (st.stuck === 'papa') hold(help, finish); else help.onclick = async () => { X.tap(); V.stop(); const a = await App.askPapa(en); if (!live() || end) return; if (a === 'ok') finish(); else if (a === 'free') { st.mode = 'free'; save(); finish(); } else wake('Now you say it!', 'अब तुम बोलो!'); };
    if (st.stuck === 'papa') help.setAttribute('aria-label', 'Grown-ups: press and hold for two seconds');
  });

  /* a grown-up checks: he hears himself played back from this phone, then Papa holds the thumb or taps again */
  const canRec = () => !R.nomic && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder) && EAR.off !== 'denied';
  const grown = (en, hi, box) => new Promise(res => {
    const k = UI.run, live = () => k === UI.run && box.isConnected; let rec = null, url = '', busy = false, tm;
    box.innerHTML = row(en, `<button class="tile mic zzz" aria-label="Say it now"><i></i><i></i>${ART.pic('mic')}</button><button class="tile thumb hold" hidden aria-label="Grown-ups: press and hold for two seconds if he said it well">${ART.pic('thumb')}</button>`, '', 'hear');
    const mic = $('.mic', box), th = $('.thumb', box), got = $('.got', box); const free = () => { if (url) URL.revokeObjectURL(url); url = ''; };
    const ask = () => { if (!live()) return; busy = false; th.hidden = false; UI.zap(th, 'hop'); mic.className = 'tile mic'; got.hidden = false; got.textContent = `${FAM().papa} or ${FAM().mummy}: hold the thumb for 2 seconds if he said it well. Or tap the mic to try again.`; UI.cap(`Ask ${FAM().papa}: was it good?`, `${FAM().papa} से पूछो: ठीक था?`, true); V.speak(`Ask ${FAM().papa}. Was it good?`, 'en', 1, 'w'); UI.hint(th); };
    lead(en, $('.say', box), mic, () => { UI.cap('Tap the mic. Say it!', 'माइक दबाओ और बोलो!', true); V.speak('Now you say it!', 'en', 1, 'w'); if (!canRec()) ask(); });
    mic.onclick = async () => {
      if (mic.classList.contains('zzz')) return; if (rec) { try { rec.stop(); } catch (e) { /* ignore */ } return; } if (busy) return; busy = true; V.stop(); UI.last = null; UI.hint(null); th.hidden = true; got.hidden = true; free(); if (!canRec()) return ask(); mic.className = 'tile mic wait'; let s;
      try { s = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { if (live()) { EAR.off = EAR.off || 'denied'; ask(); } return; } const bits = [], stop = () => s.getTracks().forEach(t => t.stop()); if (!live()) return stop();
      rec = new MediaRecorder(s); rec.ondataavailable = e => { if (e.data && e.data.size) bits.push(e.data); };
      rec.onstop = async () => { clearTimeout(tm); stop(); rec = null; if (!live()) return; mic.className = 'tile mic zzz'; UI.cap('This is you!', 'यह तुम हो!', true); url = URL.createObjectURL(new Blob(bits, { type: (bits[0] || {}).type || 'audio/mp4' })); const a = new Audio(url); await new Promise(r => { a.onended = a.onerror = r; setTimeout(r, 10000); a.play().catch(r); }); await nap(250); ask(); };
      rec.start(); mic.className = 'tile mic on'; UI.cap('Speak! Tap again when you finish.', 'बोलो! फिर माइक दबाओ।', true); tm = setTimeout(() => { if (rec) rec.stop(); }, 4000 + en.length * 160);
    };
    hold(th, () => { free(); over(en); V.stop(); res(); });
  });

  UI.turn = (en, hi, box) => { en = F(en); hi = F(hi || '', 1); const m = R.ear(), why = EAR.why(); return m === 'papa' ? grown(en, hi, box) : m === 'phone' && !why ? ear(en, hi, box) : thumb(en, hi, box, m === 'phone' ? EAR.text() : ''); };

  /* Papa tries the microphone himself: one short line, and what the phone heard */
  EAR.test = async (out, btn) => {
    if (EAR.busy || R.nomic) return; V.stop(); if (EAR.off !== 'none') EAR.off = ''; EAR.net = 0; const show = (t, c) => { if (out.isConnected) { out.hidden = false; out.className = 'micout ' + (c || ''); out.textContent = t; } }, L = makeLine('I love cricket.'); if (EAR.off) return show(EAR.text(), 'bad');
    show('Say: “I love cricket.”', 'on'); if (btn) btn.classList.add('on'); const r = await EAR.listen({ part: t => show(`Hearing: “${t[t.length - 1]}”`, 'on') }); if (btn) btn.classList.remove('on');
    if (!r.texts.length) { const why = fault(r.err); return show(why ? EAR.text() : 'Nothing was heard. Hold the phone closer and try once more.', 'bad'); }
    const h = L.hear(r.texts), p = Math.round(L.pct() * 100); show(`It works. The phone heard: “${h}”. Score: ${p}%.`, 'good'); return p;
  };
  H.EAR = EAR; H.sayLine = makeLine;
})();

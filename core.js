/* Hero City core: saving, voice, sounds, screens and hints. Everything stays on this device. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const day = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

  /* ---------- saving ---------- */
  const KEY = 'herocity1';
  const fresh = () => ({ v: 1, name: '', fam: null, lang: 'mix', hi: null, mins: 20, pace: 1, vox: {}, num: {}, run: {}, miss: {}, score: 0, goal: 0, fifty: 0, box: {}, met: {}, word: {}, line: {}, mann: {}, asked: {}, stars: 0, stick: [], hero: { suit: 0, cape: 1, mask: 4, sign: 1, name: 0, made: 0 }, last: {}, n: 0, days: {}, path: null, seen: {}, rest: 0 });
  let S = fresh();
  try { const t = JSON.parse(localStorage.getItem(KEY) || 'null'); if (t && t.v === 1) S = Object.assign(fresh(), t); } catch (e) { /* no storage: play without saving */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } };
  /* a setup code carries the family names. As a link (#set=code) the part after # never leaves the phone. */
  const setup = code => {
    try {
      const o = JSON.parse(decodeURIComponent(escape(atob(String(code).replace(/^[\s\S]*#set=/, '').replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/'))))); if (!o.fam && !o.name) return false;
      if (o.fam) S.fam = o.fam; if (o.name) S.name = String(o.name).slice(0, 18); save(); return true;
    } catch (e) { return false; }
  };
  if (/^#set=/.test(location.hash)) { setup(location.hash); try { history.replaceState(null, '', location.pathname); } catch (e) { /* ignore */ } }
  const clean = t => String(t == null ? '' : t).replace(/[<>&"'`{}\\]/g, '').trim().slice(0, 18), PALS = ['Aman', 'Mia', 'Rohan', 'Sam', 'Zoya'];
  const FAM = () => { const a = Object.assign({}, window.FAMILY || {}, S.fam || {}), f = a.friends || []; return { papa: clean(a.papa) || 'Papa', mummy: clean(a.mummy) || 'Mummy', papaFull: clean(a.papaFull) || clean(a.papa) || 'Papa', mummyFull: clean(a.mummyFull) || clean(a.mummy) || 'Mummy', friends: PALS.map((d, i) => clean(f[i]) || d) }; };
  const HERO = [['Captain Bijli', 'कैप्टन बिजली'], ['Super Jugnu', 'सुपर जुगनू'], ['Star Boy', 'स्टार बॉय'], ['Rocket Raja', 'रॉकेट राजा'], ['Tiger Tez', 'टाइगर तेज़'], ['Commander Chand', 'कमांडर चाँद']];
  const F = (t, hi) => { const f = FAM(); return String(t).replace(/\{(papa|mummy|papaFull|mummyFull)\}/g, (_, k) => f[k]).replace(/\{f(\d)\}/g, (_, i) => f.friends[i]).replace(/\{hero\}/g, HERO[S.hero.name % 6][hi ? 1 : 0]).replace(/\{name\}/g, clean(S.name) || (hi ? 'दोस्त' : 'my friend')); };
  const today = () => { const k = day(); if (!S.days[k]) S.days[k] = { sec: 0, g: {} }; return S.days[k]; };

  /* ---------- voice ---------- */
  const synth = window.speechSynthesis; let vs = [];
  const load = () => { try { vs = synth.getVoices() || []; } catch (e) { vs = []; } };
  if (synth) { load(); try { synth.addEventListener('voiceschanged', load); } catch (e) { synth.onvoiceschanged = load; } }
  const MAN = /\b(rishi|ravi|prabhat|madhur|hemant|aarav|kunal|rehaan|arjun|daniel|male)\b/i, ODD = /\b(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|albert|bahh|bells|boing|bubbles|cellos|fred|jester|junior|kathy|organ|ralph|superstar|trinoids|whisper|wobble|zarvox)\b|bad news|good news/i;
  /* the clearest voice first: Indian ones, and among them the natural sounding ones */
  const score = (v, l) => { const c = (v.lang || '').replace('_', '-'); let s = l === 'hi' ? (/^hi/i.test(c) ? 100 : 0) : /^en-IN/i.test(c) ? 100 : /^en-GB/i.test(c) ? 60 : /^en-US/i.test(c) ? 50 : /^en/i.test(c) ? 30 : 0; if (s) { if (/natural|neural|premium|enhanced/i.test(v.name)) s += 30; else if (/google/i.test(v.name)) s += 15; if (ODD.test(v.name)) s -= 25; if (v.localService === false && navigator.onLine === false) s -= 28; /* no internet: use a voice that lives on the device */ } return s; };
  const voices = l => { if (!vs.length) load(); return vs.map(v => [score(v, l), v]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]).map(x => x[1]); };
  const voice = (l, who) => { const a = voices(l), mine = S.vox && S.vox[l] && a.find(v => v.name === S.vox[l]); if (mine || !a.length) return mine || null; if (who === 'm' || who === 'w') { const top = a.filter(v => score(v, l) === score(a[0], l)), g = top.find(v => MAN.test(v.name) === (who === 'm')); if (g) return g; } return a[0]; };
  const hasHindi = () => S.hi === true || (S.hi !== false && !!voice('hi'));
  /* if a phone has no Hindi voice, read the Hindi words in English letters */
  const CON = { 'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'n', 'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'n', 'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n', 'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n', 'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm', 'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h' };
  const NUK = { 'ज': 'z', 'ड': 'r', 'ढ': 'rh', 'फ': 'f' }, VOW = { 'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'ऑ': 'o', 'ऋ': 'ri' };
  const MAT = { 'ा': 'aa', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o', 'ृ': 'ri', '्': '' };
  const roman = t => t.replace(/[\u0900-\u0963]+/g, w => {
    const u = []; for (let i = 0; i < w.length; i++) { const ch = w[i]; if (CON[ch]) { const o = { c: CON[ch], v: null }; if (w[i + 1] === '\u093c') { i++; o.c = NUK[ch] || o.c; } if (w[i + 1] in MAT) { i++; o.v = MAT[w[i]]; } u.push(o); } else if (VOW[ch]) u.push({ c: '', v: VOW[ch] }); else if (ch === 'ं' || ch === 'ँ') u.push({ c: 'n', v: '' }); }
    return u.map((o, i) => { if (o.v !== null) return o.c + o.v; const n = u[i + 1], lastOne = i === u.length - 1; if (i > 0 && (lastOne || (n && n.v && u[i - 1].v !== ''))) return o.c; return o.c + 'a'; }).join('');
  }).replace(/।/g, '.');
  /* Speaking to a six-year-old: slow, one short phrase at a time, a breath after each, and never under a sound effect */
  const V = { on: true, tok: 0, cut: 0, now: -1, hush: 0, who: 'w' }, PACE = [.58, .7, .86], GAP = [560, 420, 240], nap = ms => new Promise(r => setTimeout(r, ms));
  V.busy = () => V.now === V.tok;
  V.stop = () => { V.tok++; if (synth) try { if (synth.speaking || synth.pending) { synth.cancel(); V.cut = Date.now(); } } catch (e) { /* ignore */ } };
  V.parts = t => { const a = []; String(t).split(/(♪)/).forEach(x => { if (x === '♪') a.push(x); else (x.match(/[^.!?।…:]+[.!?।…:]*/g) || []).forEach(y => { y = y.replace(/^[\s,]+/, '').trim(); if (/[A-Za-z0-9\u0900-\u097F]/.test(y)) a.push(y); }); }); return a; };
  const one = (text, l, k, who, my) => new Promise(res => {
    let done = false, tm; const end = () => { if (!done) { done = true; clearTimeout(tm); res(); } }; let t = text, lang = l; if (l === 'hi' && !hasHindi()) { t = roman(text); lang = 'en'; }
    const rate = Math.max(.4, Math.min(1.1, (PACE[S.pace] + (lang === 'hi' ? .04 : 0)) * k)); if (!synth) return setTimeout(end, 500 + t.length * 60);
    const go = () => { if (my !== V.tok) return end(); tm = setTimeout(end, 2600 + t.length * 90); /* a silent phone never stops the game */ try { const u = V.u = new SpeechSynthesisUtterance(t), v = voice(lang, who); u.onstart = () => { clearTimeout(tm); tm = setTimeout(end, 2000 + t.length * 130 / rate); }; if (v) u.voice = v; u.lang = v ? v.lang.replace('_', '-') : lang === 'hi' ? 'hi-IN' : 'en-IN'; u.rate = rate; u.pitch = who === 'bird' ? 1.15 : who === 'kid' ? 1.1 : 1; u.volume = 1; u.onend = end; u.onerror = end; synth.speak(u); } catch (e) { end(); } };
    /* iPhones let the very first line speak only inside the tap itself, so that one never waits */
    const late = V.woke ? Math.max(0, V.hush - Date.now(), 90 - (Date.now() - V.cut)) : 0; V.woke = true; if (late) setTimeout(go, late); else go();
  });
  V.speak = async (text, l = 'en', k = 1, who = V.who) => {
    const my = V.tok; if (!V.on || !text) { await nap(300); return my === V.tok; } V.now = my; const a = V.parts(text);
    for (let i = 0; i < a.length && my === V.tok; i++) { if (i) await nap(GAP[S.pace]); if (my !== V.tok) break; if (a[i] === '♪') { X.ask(); await nap(380); } else await one(a[i], l, k || 1, who, my); }
    if (V.now === my) V.now = -1; return my === V.tok;
  };
  V.say = async (en, hi) => { V.stop(); const t = V.tok; if (S.lang === 'hi' && hi) { if (!await V.speak(hi, 'hi') || t !== V.tok) return false; V.now = t; await nap(500); if (t !== V.tok) return false; } return await V.speak(en, 'en') && t === V.tok; };
  V.help = async (en, hi) => { V.stop(); const t = V.tok; if (S.lang === 'en' || !hi) return V.speak(en, 'en', .92); if (!await V.speak(hi, 'hi') || t !== V.tok) return false; if (S.lang === 'hi') return true; V.now = t; await nap(500); return t === V.tok && V.speak(en, 'en', .92); };

  /* ---------- sounds, made in code ---------- */
  let ac = null, stale = true, nb = null;
  const wake = () => {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    if (!ac || stale) { if (ac) try { ac.close(); } catch (e) { /* ignore */ } try { ac = new AC(); } catch (e) { ac = null; return; } stale = false; nb = null; if (navigator.audioSession) try { navigator.audioSession.type = 'playback'; } catch (e) { /* ignore */ } }
    if (ac.state !== 'running') ac.resume().catch(() => { });
  };
  ['pointerdown', 'pointerup', 'touchend', 'click'].forEach(e => addEventListener(e, wake, true));
  document.addEventListener('visibilitychange', () => { if (document.hidden) { stale = true; V.stop(); } });
  const duck = () => V.busy() ? .3 : 1;
  const note = (f, t = 0, len = .16, type = 'sine', vol = .2, to) => { if (!ac || !V.on) return; vol *= duck(); const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + len); g.gain.setValueAtTime(vol, s); g.gain.exponentialRampToValueAtTime(.001, s + len); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + len + .02); };
  const hiss = (t = 0, len = .5, freq = 1200, vol = .16, to) => { if (!ac || !V.on) return; vol *= duck(); if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), s = ac.currentTime + t; n.buffer = nb; n.loop = true; f.type = 'bandpass'; f.frequency.setValueAtTime(freq, s); if (to) f.frequency.exponentialRampToValueAtTime(to, s + len); g.gain.setValueAtTime(.001, s); g.gain.linearRampToValueAtTime(vol, s + len * .25); g.gain.exponentialRampToValueAtTime(.001, s + len); n.connect(f).connect(g).connect(ac.destination); n.start(s); n.stop(s + len + .02); };
  const X = {
    tap: () => note(620, 0, .07, 'triangle', .14), pop: n => note(300 * Math.pow(1.059, (n || 0) % 24), 0, .12, 'sine', .22), back: () => note(330, 0, .12, 'sine', .15, 220),
    hmm: () => { note(300, 0, .16, 'sine', .13); note(260, .13, .2, 'sine', .13); }, good: () => [523, 659, 784].forEach((f, i) => note(f, i * .09, .22, 'triangle', .18)),
    party: () => { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => note(f, i * .11, .28, 'triangle', .18)); hiss(.1, 1.3, 1800, .08); }, cheer: () => { hiss(0, 1.5, 1500, .2, 2200); hiss(.2, 1.2, 800, .12); }, bat: () => { note(180, 0, .09, 'square', .3, 90); hiss(0, .08, 2500, .4); },
    horn: () => { note(392, 0, .32, 'sawtooth', .07); note(494, 0, .32, 'sawtooth', .07); note(392, .4, .5, 'sawtooth', .07); note(494, .4, .5, 'sawtooth', .07); }, whoosh: () => hiss(0, .5, 500, .22, 2400), rocket: () => { hiss(0, 2.6, 180, .5, 900); note(70, 0, 2.4, 'sawtooth', .12, 260); }, star: () => [880, 1175, 1568].forEach((f, i) => note(f, i * .07, .2, 'sine', .14)), crack: () => { hiss(0, .07, 3200, .4); hiss(.1, .06, 2600, .3); }, coin: () => { note(1319, 0, .08, 'square', .08); note(1760, .07, .22, 'square', .08); }, pour: () => hiss(0, .8, 900, .16, 1500)
  };

  X.ask = () => { note(523, 0, .14, 'sine', .2); note(784, .15, .22, 'sine', .2); };
  Object.entries({ pop: 90, back: 90, hmm: 300, good: 380, party: 950, cheer: 1000, bat: 160, horn: 900, whoosh: 350, star: 260, crack: 160, coin: 260, pour: 650 }).forEach(([k, ms]) => { const f = X[k]; X[k] = n => { f(n); V.hush = Math.max(V.hush, Date.now() + ms); }; });

  /* ---------- screens ---------- */
  const app = $('#app');
  app.innerHTML = '<div id="bg"></div><header id="bar" hidden></header><section id="stage"></section><div id="fx" aria-hidden="true"></div><div id="hand" hidden aria-hidden="true">' + ART.pic('hand') + '</div>';
  const size = () => { const w = app.clientWidth, h = app.clientHeight; if (w && h) { app.style.setProperty('--w', w / 100 + 'px'); app.style.setProperty('--h', h / 100 + 'px'); app.style.setProperty('--m', Math.min(w, h) / 100 + 'px'); } };
  size(); addEventListener('resize', size); if (window.ResizeObserver) new ResizeObserver(() => requestAnimationFrame(size)).observe(app);
  const bg = $('#bg'), bar = $('#bar'), stage = $('#stage'), fx = $('#fx'), hand = $('#hand');
  const UI = { run: 0, last: null, back: null, stage }; let scene = '', t1, t2, t3, hel = null, capT;
  UI.after = (ms, f) => { const k = UI.run; return setTimeout(() => { if (k === UI.run) f(); }, ms); };
  UI.wait = ms => { const k = UI.run; return new Promise(r => setTimeout(() => { if (k === UI.run) r(); }, ms)); };
  UI.lock = () => stage.classList.add('lock'); UI.free = () => stage.classList.remove('lock');
  stage.addEventListener('click', e => { if (stage.classList.contains('lock')) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  UI.zap = (e, c) => { if (!e) return; e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
  const quiet = () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); hand.hidden = true; };
  UI.show = o => {
    UI.run++; quiet(); hel = null; if (RO) RO.disconnect(); UI.last = null; clearTimeout(capT); stage.classList.remove('lock'); V.who = o.who || 'w';
    if (o.scene && o.scene !== scene) { scene = o.scene; bg.innerHTML = ART.scene(scene); app.dataset.scene = scene; }
    app.className = 'v-' + (o.cls || 'x').split(' ')[0]; stage.removeAttribute('style'); stage.onclick = null; stage.className = o.cls || ''; stage.innerHTML = o.html || ''; stage.scrollTop = 0;
    bar.hidden = o.bar === false; app.classList.toggle('nobar', o.bar === false);
    if (o.bar !== false) {
      bar.innerHTML = `<button class="rb" id="bhome" aria-label="Go back">${ART.pic('home')}</button><div class="mid"><div class="cap" id="cap" aria-live="polite"></div><div class="dots" id="dots"></div></div><button class="rb" id="bear" aria-label="Say it again">${ART.pic('ear')}</button>`;
      $('#bhome').onclick = () => { X.tap(); V.stop(); (UI.back || App.home)(); }; let taps = 0; $('#bear').onclick = () => { taps++; if (!UI.last) return; UI.cap(UI.last[0], UI.last[1], true); (taps % 2 ? V.help : V.say)(UI.last[0], UI.last[1]); };
    }
    UI.zap(stage, 'in'); return stage;
  };
  UI.dots = (i, n) => { const d = $('#dots'); if (d) d.innerHTML = n > 1 ? Array.from({ length: n }, (_, k) => `<i class="${k < i ? 'on' : k === i ? 'now' : ''}"></i>`).join('') : ''; };
  UI.cap = (en, hi, both) => { const c = $('#cap'); if (!c) return; c.textContent = ''; const b = document.createElement('b'); b.textContent = en.replace(/♪/g, '__'); c.append(b); if (hi && (both || S.lang === 'hi')) { const s = document.createElement('span'); s.lang = 'hi'; s.textContent = hi; c.append(s); } c.style.fontSize = ''; for (let z = parseFloat(getComputedStyle(c).fontSize); z > 13 && (c.scrollHeight > c.clientHeight + 1 || c.scrollWidth > c.clientWidth + 1); z -= 1) c.style.fontSize = z + 'px'; };
  UI.point = e => { if (!e || !e.isConnected) { hand.hidden = true; return; } const a = app.getBoundingClientRect(), q = e.getBoundingClientRect(), z = Math.min(a.width, a.height) * .16; hand.style.width = z + 'px'; hand.style.left = Math.min(a.width - z, q.left - a.left + q.width * .5 - z * .32) + 'px'; hand.style.top = Math.min(a.height - z, q.top - a.top + q.height * .52) + 'px'; hand.hidden = false; };
  const arm = first => { quiet(); if (!hel && !UI.last) return; const k = UI.run, live = () => k === UI.run; if (first) t3 = setTimeout(() => live() && UI.point(hel), 1700); /* the waiting starts only when the voice has finished */
    const when = (f, ms) => { const go = () => { if (!live() || document.hidden) return; if (V.busy()) { t1 = setTimeout(go, 2500); return; } f(); }; t1 = setTimeout(go, ms); };
    when(() => { UI.point(hel); if (UI.last) { UI.cap(UI.last[0], UI.last[1], true); V.help(UI.last[0], UI.last[1]); } when(() => { UI.point(hel); if (UI.last) V.say(UI.last[0], UI.last[1]); }, 12000); }, 8500); };
  UI.hint = (e, first) => { hel = e || null; arm(first); }; UI.helper = () => hel;
  stage.addEventListener('pointerdown', () => { if (hel || UI.last) arm(); }, true);
  const here = p => { const k = UI.run; return p.then(v => k === UI.run ? v : new Promise(() => { })); };
  UI.speak = (t, l, r) => here(V.speak(t, l, r));
  /* ask: something he has to do. tell: a short comment, then the question comes back on screen */
  UI.ask = (en, hi, e, first) => { en = F(en); hi = F(hi || '', 1); UI.last = [en, hi]; UI.cap(en, hi); const p = V.say(en, hi); UI.hint(e, first); return here(p); };
  UI.tell = (en, hi, keep) => { en = F(en); hi = F(hi || '', 1); clearTimeout(capT); UI.cap(en, hi); const k = UI.run, p = V.say(en, hi); if (!keep) p.then(() => { capT = setTimeout(() => { if (k === UI.run && UI.last) UI.cap(UI.last[0], UI.last[1]); }, 500); }); return here(p); };
  const YES = [['Well done!', 'शाबाश!'], ['Super!', 'बहुत बढ़िया!'], ['You did it!', 'तुमने कर दिखाया!'], ['Wow!', 'वाह!'], ['Very good!', 'बहुत अच्छे!'], ['Great job!', 'कमाल कर दिया!']];
  const TRY = [['Good try. One more time!', 'अच्छी कोशिश। एक बार और!'], ['Almost! Try again.', 'बस ज़रा सा! फिर से कोशिश करो।'], ['Let’s try another one.', 'चलो दूसरा देखते हैं।']];
  UI.yes = () => pick(YES); UI.tryAgain = () => pick(TRY);
  UI.party = () => { X.party(); fx.innerHTML = Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 3.9 + 1) % 100}%;background:${['#ff4f6d', '#ffc02e', '#46b563', '#2f8fe8', '#a56be0', '#fff'][i % 6]};animation-delay:${(i % 9) * .07}s;--r:${(i * 83) % 360}deg"></i>`).join('') + `<div class="fly">${ART.hero(S.hero, 'fly')}</div>`; const k = UI.run; setTimeout(() => { if (k === UI.run || fx.innerHTML) fx.innerHTML = ''; }, 2700); };
  UI.wide = () => app.clientWidth > app.clientHeight;
  /* a metro: engine and coaches */
  UI.train = (coaches, cls = '') => `<div class="train ${cls}"><div class="eng">${ART.pic('engine')}</div>${coaches.join('')}</div>`;
  UI.coach = (inner, cls = '', attr = '', tag = 'div') => `<${tag} class="coach ${cls}" ${attr}>${ART.pic('coach')}<b>${inner}</b>${tag === 'div' ? '<span></span>' : ''}</${tag}>`;
  UI.tile = (inner, cls = '', lab = '', data = '') => `<button class="tile ${cls}" aria-label="${lab}" ${data}>${inner}</button>`;
  /* his turn to speak: hear it, say it, tap the thumb. Nothing listens and nothing is marked. */
  UI.turn = (en, hi, box) => new Promise(res => {
    en = F(en); hi = F(hi || '', 1); const k = UI.run; box.innerHTML = `<div class="turn"><p class="line">${en}</p><div class="row"><button class="tile say" aria-label="Hear it again">${ART.pic('mouth')}</button><button class="tile thumb zzz" aria-label="I said it">${ART.pic('thumb')}</button></div></div>`;
    const m = $('.say', box), th = $('.thumb', box); UI.last = ['Now you say it: ' + en, 'अब तुम बोलो: ' + en]; UI.cap('Now you say it!', 'अब तुम बोलो!', true);
    const ready = () => { if (k !== UI.run || !th.isConnected || !th.classList.contains('zzz')) return; th.classList.remove('zzz'); UI.zap(th, 'glow'); UI.hint(th, !S.seen.turn); };
    const model = async () => { V.stop(); const t = V.tok, on = () => t === V.tok && k === UI.run, fresh1 = !S.line[en]; UI.zap(m, 'saying'); if (fresh1 && !await V.speak('Listen.', 'en', 1, 'w')) return; if (!on() || !await V.speak(en, 'en', .95, 'w') || !on()) return; if (fresh1) { await nap(500); if (!on()) return; UI.zap(m, 'saying'); if (!await V.speak(en, 'en', .85, 'w') || !on()) return; } await nap(300); if (!on()) return; ready(); await V.speak('Now you say it!', 'en', 1, 'w'); };
    model(); UI.after(5000 + en.length * 330, ready); m.onclick = () => { X.tap(); model(); };
    th.onclick = () => { S.seen.turn = 1; S.line[en] = (S.line[en] || 0) + 1; save(); X.good(); UI.last = null; UI.hint(null); quiet(); V.stop(); res(); };
  });

  /* lay out the children of a box as big as the box allows */
  const RO = window.ResizeObserver ? new ResizeObserver(a => requestAnimationFrame(() => a.forEach(x => x.target.fitNow && x.target.fitNow()))) : null;
  UI.fit = (box, ratio = 1, max = 9999, pad = 1) => {
    box.classList.add('fit'); box.fitNow = () => {
      const n = box.children.length, st = getComputedStyle(box), w = box.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight), h = box.clientHeight - parseFloat(st.paddingTop) - parseFloat(st.paddingBottom); if (!n || w < 1 || h < 1 || !box.classList.contains('fit')) return; const g = Math.max(6, Math.min(w, h) * .035) * pad; let b = 0, bv = 0, bc = 1;
      for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c), t = Math.min((w - (c - 1) * g) / c, (h - (r - 1) * g - 8) / r * ratio, max); const v = n % c && ratio < 2 ? t * .8 : t; if (v > bv + .5) { bv = v; b = t; bc = c; } }
      b = Math.floor(b); box.style.gridTemplateColumns = `repeat(${bc * 2},${(b - g) / 2}px)`; box.style.gap = g + 'px'; const odd = n % bc; Array.from(box.children).forEach((e, i) => { e.style.gridColumn = odd && i === n - odd ? `${bc - odd + 1} / span 2` : 'span 2'; }); /* a short last row sits in the middle */ box.style.setProperty('--tw', b + 'px'); box.style.setProperty('--th', Math.floor(b / ratio) + 'px');
    }; box.fitNow(); if (RO) RO.observe(box); return box;
  };
  const ONE = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TEN = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
  const HIN = 'शून्य एक दो तीन चार पाँच छह सात आठ नौ दस'.split(' ');
  const word = n => n < 20 ? ONE[n] : TEN[n / 10 | 0] + (n % 10 ? '-' + ONE[n % 10] : ''), DEV1 = ' वन टू थ्री फ़ोर फ़ाइव सिक्स सेवन एट नाइन टेन इलेवन ट्वेल्व थर्टीन फ़ोर्टीन फ़िफ़्टीन सिक्सटीन सेवनटीन एटीन नाइनटीन'.split(' '), DEV10 = '- - ट्वेंटी थर्टी फ़ोर्टी फ़िफ़्टी'.split(' '), hword = n => n <= 10 ? HIN[n] : n < 20 ? DEV1[n] : DEV10[n / 10 | 0] + (n % 10 ? ' ' + DEV1[n % 10] : ''), Cap = t => t[0].toUpperCase() + t.slice(1);
  UI.count = n => { V.stop(); return V.speak(word(n), 'en', 1.15); };
  /* boxes of ten, so he sees 34 as three tens and four */
  UI.frames = cap => Array.from({ length: Math.ceil(cap / 10) }, (_, f) => `<div class="frame">${Array.from({ length: 10 }, (_, i) => `<i data-n="${f * 10 + i + 1}"></i>`).join('')}</div>`).join('');
  /* a question with choices. A wrong tap only fades. Resolves true if he got it first time. */
  UI.quiz = (box, items, o = {}) => new Promise(res => {
    let first = true; box.innerHTML = items.map((t, i) => UI.tile(t.html, t.cls || '', t.lab || '', `data-i="${i}"`)).join(''); UI.fit(box, o.ratio || 1, o.max); const btn = $$('.tile', box); if (o.ready) o.ready(btn[items.findIndex(t => t.ok)], btn);
    box.onclick = e => { const b = e.target.closest('.tile'); if (!b || !box.contains(b) || b.classList.contains('no')) return; const t = items[+b.dataset.i]; if (t.ok) { box.onclick = null; UI.lock(); quiet(); b.classList.add('yes'); X.good(); res(first); } else { first = false; b.classList.add('no'); X.hmm(); if (o.wrong) o.wrong(t, b); } };
  });

  /* ---------- levels ---------- */
  const L = { lv: id => S.num[id] || 0, grade(id, ok, max, need = 4) { S.run[id] = ok ? (S.run[id] || 0) + 1 : Math.max(0, (S.run[id] || 0) - 1); S.miss[id] = ok ? 0 : (S.miss[id] || 0) + 1; if (S.run[id] >= need && L.lv(id) < max) { S.num[id] = L.lv(id) + 1; S.run[id] = 0; L.up = 1; } if (S.miss[id] >= 3 && L.lv(id) > 0) { S.num[id] = L.lv(id) - 1; S.run[id] = 0; S.miss[id] = 0; } save(); } };

  /* time played, only while he is really playing */
  let act = 0; const sess = { sec: 0 }; addEventListener('pointerdown', () => { act = Date.now(); }, true);
  setInterval(() => { if (!document.hidden && Date.now() - act < 40000) { today().sec += 10; sess.sec += 10; save(); } }, 10000);

  window.H = { $, $$, word, hword, Cap, rnd, pick, shuffle, day, clean, S: () => S, save, setup, reset: () => { const f = S.fam, n = S.name; S = fresh(); S.fam = f; S.name = n; save(); }, F, FAM, HERO, V, X, UI, L, today, sess, hasHindi, roman, voice, voices, app };
  window.GAMES = {}; window.App = window.App || {};
})();

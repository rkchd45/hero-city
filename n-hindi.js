/* Hindi letters. Only the letters, nothing else: see it, hear it, trace it with a finger, and one picture to remember it by.
   One line per letter: the letter, its picture, the word, and 1 when no word starts with it, so the word only has it inside. */
(function () {
  'use strict';
  const { $, $$, rnd, pick, shuffle, R, V, X, UI, L, save } = H, S = H.S;
  const HL = [
    ['अ', 'anar', 'अनार'], ['आ', 'mango', 'आम'], ['इ', 'imli', 'इमली'], ['ई', 'eekh', 'ईख'], ['उ', 'owl', 'उल्लू'], ['ऊ', 'wool', 'ऊन'], ['ऋ', 'rishi', 'ऋषि'], ['ए', 'one', 'एक'], ['ऐ', 'specs', 'ऐनक'], ['ओ', 'okhli', 'ओखली'], ['औ', 'hammer', 'औज़ार'], ['अं', 'grapes', 'अंगूर'], ['अः', 'sun', 'प्रातः', 1],
    ['क', 'pigeon', 'कबूतर'], ['ख', 'rabbit', 'खरगोश'], ['ग', 'cow', 'गाय'], ['घ', 'watch', 'घड़ी'], ['ङ'], ['च', 'moon', 'चाँद'], ['छ', 'umbrella', 'छाता'], ['ज', 'plane', 'जहाज़'], ['झ', 'swing', 'झूला'], ['ञ'],
    ['ट', 'tomato', 'टमाटर'], ['ठ', 'thela', 'ठेला'], ['ड', 'damru', 'डमरू'], ['ढ', 'dholak', 'ढोलक'], ['ण', 'arrow', 'बाण', 1], ['त', 'parrot', 'तोता'], ['थ', 'thali', 'थाली'], ['द', 'door', 'दरवाज़ा'], ['ध', 'bow', 'धनुष'], ['न', 'tap', 'नल'],
    ['प', 'kite', 'पतंग'], ['फ', 'flower', 'फूल'], ['ब', 'goat', 'बकरी'], ['भ', 'bear', 'भालू'], ['म', 'fish', 'मछली'], ['य', 'rocket', 'यान'], ['र', 'queen', 'रानी'], ['ल', 'lattu', 'लट्टू'], ['व', 'forest', 'वन'], ['श', 'lion', 'शेर'], ['ष', 'hexagon', 'षट्कोण'], ['स', 'apple', 'सेब'], ['ह', 'elephant', 'हाथी'],
    ['क्ष', 'peacock', 'पक्षी', 1], ['त्र', 'triangle', 'त्रिकोण'], ['ज्ञ', 'book', 'ज्ञान'], ['श्र', 'worker', 'श्रमिक'], ['ड़', 'tree', 'पेड़', 1], ['ढ़', 'stairs', 'सीढ़ी', 1]
  ];
  const ALL = HL.map(a => a[0]), OF = Object.fromEntries(HL.map(a => [a[0], a])), COL = ['#ef3b4c', '#2f6fe0', '#2c9a4b', '#7f45bd', '#d9620a', '#128a8f'], col = c => COL[ALL.indexOf(c) % 6];
  /* letters that look or sound alike are never offered together at first */
  const ALIKE = ['इ ई', 'उ ऊ', 'ए ऐ', 'ओ औ', 'अ आ अं अः ओ औ', 'श ष स', 'ब व', 'ङ ड ड़ इ ई', 'ढ ढ़ ट ठ', 'ण न', 'ञ ज', 'घ ध छ', 'भ म', 'प ष फ', 'र ऋ', 'क फ क्ष', 'त त्र', 'ज्ञ ग य', 'य थ', 'ख श र व', 'ड़ ढ़', 'श श्र'].map(t => t.split(' '));
  const shape = (c, draw, k) => { const d = DEV.g[c], h = DEV.h[c], f = k || col(c); return draw ? `<svg class="glyph dev" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="dvb"><rect x="-5" y="${h}" width="110" height="${110 - h}"/></clipPath><clipPath id="dvt"><rect x="-5" y="-5" width="110" height="${h + 5}"/></clipPath></defs><g class="dbody"><g clip-path="url(#dvb)"><path d="${d}" fill="${f}"/></g></g><g class="dline"><g clip-path="url(#dvt)"><path d="${d}" fill="${f}"/></g></g></svg>` : `<svg class="glyph dev" viewBox="0 0 100 100" aria-hidden="true"><path d="${d}" fill="${f}"/></svg>`; };
  const line = c => { const [, , w, inside] = OF[c]; return !w ? '' : inside ? `${c}, जैसे ${w}।` : `${c} से ${w}।`; }, box = () => S().hin || (S().hin = {}), known = c => (box()[c] || 0) >= 3, met = () => ALL.filter(c => box()[c]);
  const mark = c => { const w = OF[c][2] || ''; return w ? `<span class="wd" lang="hi">${w}</span>` : ''; };
  const tell = (h, keep) => UI.tell(h, h, keep), hop = e => UI.zap(e, 'hop');

  /* he paints the letter with his finger. Paint stays inside the letter, so it always looks good. It is done when nearly all of it is painted */
  const trace = (holder, c) => new Promise(res => {
    const cv = document.createElement('canvas'), Z = 800, u = Z / 100, k = col(c); cv.width = cv.height = Z; cv.setAttribute('aria-label', 'Trace ' + c); holder.innerHTML = ''; holder.append(cv); const g = cv.getContext('2d'), path = new Path2D(DEV.g[c]); g.setTransform(u, 0, 0, u, 0, 0);
    const base = () => { g.clearRect(0, 0, 100, 100); g.fillStyle = '#e4d9f4'; g.fill(path); }; base(); const t = document.createElement('canvas'); t.width = t.height = 100; const tg = t.getContext('2d'); tg.fill(new Path2D(DEV.g[c])); const px = tg.getImageData(0, 0, 100, 100).data, pts = []; for (let y = 1; y < 100; y += 3) for (let x = 1; x < 100; x += 3) if (px[(y * 100 + x) * 4 + 3] > 120) pts.push([x, y, 0]);
    let at = null, end = false, hits = 0, still; const pos = e => { const q = cv.getBoundingClientRect(); return [(e.clientX - q.left) / q.width * 100, (e.clientY - q.top) / q.height * 100]; }, nudge = () => { clearTimeout(still); still = setTimeout(() => { if (end || !cv.isConnected) return; UI.zap(cv, 'hop'); if (!V.busy()) tell('पूरे अक्षर में रंग भरो।', true); nudge(); }, 11000); };
    const stroke = (a, b) => { g.save(); g.clip(path); g.strokeStyle = k; g.lineWidth = 17; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0] + .01, b[1]); g.stroke(); g.restore(); const dx = b[0] - a[0], dy = b[1] - a[1], m = dx * dx + dy * dy; let n = 0; for (const p of pts) { if (p[2]) continue; const f = m ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / m)) : 0, x = a[0] + f * dx - p[0], y = a[1] + f * dy - p[1]; if (x * x + y * y < 80) { p[2] = 1; n++; } } if (n) { const was = hits / pts.length * 8 | 0; hits += n; if ((hits / pts.length * 8 | 0) > was) X.pop(hits / pts.length * 14 | 0); nudge(); } if (!end && hits >= pts.length * .9) fin(); };
    const fin = () => { end = true; clearTimeout(still); at = null; g.fillStyle = k; g.fill(path); cv.style.pointerEvents = 'none'; X.star(); UI.zap(cv, 'glow'); setTimeout(res, 500); };
    cv.onpointerdown = e => { if (end) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } at = pos(e); stroke(at, at); }; cv.onpointermove = e => { if (!at || end) return; const a = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (a.length ? a : [e]).forEach(z => { if (!at) return; const b = pos(z); stroke(at, b); at = b; }); }; cv.onpointerup = cv.onpointercancel = () => { at = null; }; nudge(); trace.skip = () => { if (!end) fin(); };
  });

  /* a new letter: it writes itself, he hears it twice, sees one picture, then paints it */
  const meet = async (c, i, n) => {
    const p = OF[c][1]; UI.show({ scene: 'city', cls: 'learn hlearn', html: `<button class="tile card gl" aria-label="${c}">${shape(c, 1)}</button>${p ? `<button class="tile card pc" aria-label="${OF[c][2]}">${ART.pic(p)}${mark(c)}</button>` : ''}<div class="ctl one"><button class="big next" aria-label="Next">${ART.pic('play')}</button></div>` }); if (!p) UI.stage.classList.add('nopic'); UI.dots(i, n);
    const gl = $('.gl'), pc = $('.pc'), nx = $('.next'); gl.onclick = () => { X.tap(); gl.innerHTML = shape(c, 1); tell(`${c}।`, true); }; if (pc) pc.onclick = () => { X.tap(); hop(pc); tell(line(c), true); }; const go = new Promise(r => { nx.onclick = () => { X.tap(); V.stop(); UI.last = null; r(); }; });
    (async () => { if (await tell(`यह अक्षर है: ${c}। ${c}।`, true) && pc) { hop(pc); await tell(line(c), true); } UI.last = [`${c}। ${line(c)}`, `${c}। ${line(c)}`]; UI.hint(nx); UI.zap(nx, 'glow'); })(); await go;
    await write(c, i, n);
  };
  const write = async (c, i, n) => {
    UI.show({ scene: 'city', cls: 'tracey', html: `<div class="tile card pad5"></div><div class="side"><button class="tile hs" aria-label="Hear it">${ART.pic('ear')}</button><button class="tile sk" aria-label="Next">${ART.pic('next')}</button></div>` }); UI.dots(i, n); $('.hs').onclick = () => { X.tap(); tell(`${c}।`, true); }; const done = trace($('.pad5'), c); $('.sk').onclick = () => { X.tap(); trace.skip(); };
    UI.act(`उँगली से अक्षर में रंग भरो: ${c}।`, `उँगली से अक्षर में रंग भरो: ${c}।`); await done; UI.last = null; UI.hint(null); const y = UI.yes(); S().hw = S().hw || {}; S().hw[c] = (S().hw[c] || 0) + 1; save(); await tell(`${c}। ${y[1]}`, true); await UI.wait(250);
  };
  /* hear a letter, find it */
  const quiz = async (c, i, n, pool) => {
    const lv = box()[c] || 0, bad = lv > 2 ? [] : ALIKE.filter(g => g.includes(c)).flat(), ds = shuffle((pool.length > 4 ? pool : ALL.slice(0, 13)).filter(k => k !== c && !bad.includes(k))).slice(0, lv > 2 ? 3 : 2);
    UI.show({ scene: 'city', cls: 'ask hask', html: `<button class="tile card top" aria-label="Hear it again">${ART.pic('ear')}</button><div class="ctl"></div>` }); UI.dots(i, n); const top = $('.top'), q = `यह अक्षर ढूँढो: ${c}। ${c}।¦सुनो और अक्षर ढूँढो।`; top.onclick = () => { X.tap(); hop(top); V.stop(); V.speak(`${c}।`, 'hi'); };
    const ok = await UI.quiz($('.ctl'), shuffle([c, ...ds]).map(k => ({ html: shape(k), lab: k, cls: 'lt', ok: k === c, k })), { max: 260, ready: el => UI.ask(q, q, el), wrong: t => tell(`यह ${t.k} है। फिर से सुनो: ${c}।¦फिर से सुनो और ढूँढो।`) });
    box()[c] = Math.max(1, Math.min(4, lv + (ok ? 1 : -1))); save(); UI.last = null; top.innerHTML = (OF[c][1] ? ART.pic(OF[c][1]) : '') + shape(c); hop(top); const y = UI.yes(); await tell(`${y[1]} ${line(c) || c + '।'}`, true); await UI.wait(300);
  };

  GAMES.hlearn = { zone: 'hin', pic: 'hsee', bg: '#ffc9a3', en: 'नए अक्षर', hi: 'नए अक्षर', async run() {
    const b = box(), old = met(), weak = old.filter(c => b[c] < 2), add = ALL.filter(c => !b[c]).slice(0, old.length ? (weak.length > 4 ? 0 : 2) : 3), n = add.length + 4; let i = 0; for (const c of add) { await meet(c, i++, n); b[c] = b[c] || 1; save(); }
    const pool = [...old, ...add], last = old.slice().sort((x, y) => (b[x] - b[y]) || Math.random() - .5), list = [...shuffle(add), ...last].slice(0, 4); while (list.length < 4) list.push(pick(pool.filter(c => c !== list[list.length - 1]))); for (const c of list) await quiz(c, i++, n, pool); App.win('hlearn');
  } };
  GAMES.hfind = { zone: 'hin', pic: 'hhear', bg: '#b5e6ff', en: 'सुनो और ढूँढो', hi: 'सुनो और ढूँढो', async run() {
    const b = box(), pool = met().length > 4 ? met() : ALL.slice(0, 6), list = shuffle(pool).sort((x, y) => (b[x] || 0) - (b[y] || 0)).slice(0, 5); for (let i = 0; i < list.length; i++) await quiz(list[i], i, list.length, pool); App.win('hfind');
  } };
  GAMES.htrace = { zone: 'hin', pic: 'htrace', bg: '#c8f0b8', en: 'अक्षर लिखो', hi: 'अक्षर लिखो', async run() {
    const w = S().hw || {}, pool = met().length > 2 ? met() : ALL.slice(0, 4), list = shuffle(pool).sort((x, y) => (w[x] || 0) - (w[y] || 0)).slice(0, 3); for (let i = 0; i < list.length; i++) await write(list[i], i, list.length); App.win('htrace');
  } };
  /* the whole varnmala, any letter, any time */
  GAMES.hwall = { zone: 'hin', pic: 'hwall', bg: '#e3c5ff', en: 'वर्णमाला', hi: 'वर्णमाला', free: true, async run() {
    let auto = 0, cur = null; UI.show({ scene: 'city', cls: 'wall hwallg', html: `<button class="tile card show" aria-label="Hear it again"></button><div class="grid26">${ALL.map(c => `<button class="tile lt ${known(c) ? 'kn' : ''}" data-c="${c}" aria-label="${c}">${shape(c)}</button>`).join('')}</div><button class="big next" aria-label="Hear them all">${ART.pic('play')}</button>` });
    const show = $('.show'), g = $('.grid26'), lay = () => { const w = g.clientWidth - 6, n = Math.max(5, Math.min(13, Math.floor((w + 6) / (Math.max(48, Math.min(H.app.clientWidth, H.app.clientHeight) * .092) + 6)))), t = Math.floor((w - (n - 1) * 6) / n); if (t > 9) { g.style.gridTemplateColumns = `repeat(${n}, ${t}px)`; g.style.gridAutoRows = t + 'px'; } }; lay(); if (window.ResizeObserver) new ResizeObserver(lay).observe(g); show.innerHTML = ART.pic('hwall');
    const open = (c, talk) => { cur = c; show.innerHTML = `<span class="gl">${shape(c, 1)}</span>${OF[c][1] ? `<span class="pw">${ART.pic(OF[c][1])}${mark(c)}</span>` : ''}`; $$('.now', g).forEach(e => e.classList.remove('now')); const b = $(`[data-c="${c}"]`, g); b.classList.add('now'); hop(b); if (b.scrollIntoView) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); if (talk) { const t = `${c}। ${line(c)}`; UI.last = [t, t]; UI.cap(t, ''); V.stop(); V.speak(t, 'hi'); } };
    g.onclick = e => { const b = e.target.closest('.tile'); if (!b) return; auto++; X.tap(); open(b.dataset.c, 1); UI.hint(null); }; show.onclick = () => { if (cur) { auto++; X.tap(); open(cur, 1); } };
    $('.next').onclick = async () => { const my = ++auto, k = UI.run; X.tap(); V.stop(); for (const c of ALL) { if (my !== auto || k !== UI.run) return; open(c, 0); UI.last = null; UI.cap(c + (OF[c][2] ? ', ' + OF[c][2] : ''), ''); V.stop(); await V.speak(`${c}। ${OF[c][2] ? OF[c][2] + '।' : ''}`, 'hi', 1.05); await H.nap(100); } if (my === auto && k === UI.run) { X.party(); tell('पूरी वर्णमाला! ' + UI.yes()[1], true); } };
    UI.act('किसी भी अक्षर पर टैप करो।', 'किसी भी अक्षर पर टैप करो।');
  } };
  window.HIN = { ALL, OF, known, met, line, shape };
})();

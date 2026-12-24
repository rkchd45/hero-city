/* Letter games: all 26 letters by their sounds, then small words built from them. */
(function () {
  'use strict';
  const { $, $$, rnd, pick, shuffle, Cap, R, V, X, UI, L, save } = H, S = H.S, D = DATA;
  const COL = ['#ef3b4c', '#2f6fe0', '#2c9a4b', '#7f45bd', '#d9620a', '#128a8f'], col = c => COL[(c.toLowerCase().charCodeAt(0) - 97) % 6];
  const glyph = (c, draw) => ART.letter(c, col(c), draw), ORDER = D.groups.join('').split('');
  const pic0 = c => D.A[c][0], say = c => { const a = D.A[c], w = D.en(a[0]); return [w, a[1], a[2]]; };
  const known = c => (S().box[c] || 0) >= 3;
  const far = (c, n, pool) => { const bad = D.alike.filter(g => g.includes(c)).join(''); return shuffle(pool.filter(k => k !== c && !bad.includes(k))).slice(0, n); };

  /* one new letter: it draws itself, then its picture and three words with the same first sound */
  const learn = c => new Promise(async res => {
    const U = c.toUpperCase(), w = say(c), x = c === 'x';
    UI.show({ scene: 'city', cls: 'learn', html: `<div class="tile card gl" role="button" aria-label="${U}">${glyph(U, 1)}${glyph(c, 1)}</div><button class="tile card pc" aria-label="${w[0]}">${ART.pic(pic0(c))}<span class="wd">${mark(w[0], c)}</span></button><div class="ctl one"><button class="big next" aria-label="Next">${ART.pic('play')}</button></div>` });
    const nx = $('.next'), pc = $('.pc'), gl = $('.gl'), line = () => x ? 'Box ends with X. Box. Fox. Six.' : `${Cap(w[0])} starts with ${U}. ${w.map(Cap).join('. ')}.`;
    gl.onclick = () => { X.tap(); $$('svg', gl).forEach(g => { g.outerHTML = g.outerHTML; }); V.say(`${U}.`); }; pc.onclick = () => { X.tap(); UI.zap(pc, 'hop'); V.say(line()); };
    nx.onclick = () => { X.tap(); V.stop(); UI.last = null; res(); };
    UI.last = [line(), x ? 'बॉक्स के आख़िर में एक्स है।' : `${D.hi(pic0(c))} यानी ${w[0]}। यह ${U} से शुरू होता है।`]; const v = await UI.tell(`This is the letter ${U}.`, `यह अक्षर ${U} है।`); if (!v) return UI.hint(nx); UI.zap(pc, 'hop'); await UI.tell(line(), ''); UI.hint(nx, true); UI.zap(nx, 'glow');
  });
  const mark = (w, c) => { const i = c === 'x' ? w.length - 1 : 0; return `${w.slice(0, i)}<u style="color:${col(c)}">${w[i]}</u>${w.slice(i + 1)}`; };

  /* picture to letter, or letter to picture */
  const quizLetter = async (c, i, n, pool, flip) => {
    const w = say(c)[0], x = c === 'x', U = c.toUpperCase(), up = (S().box[c] || 0) > 1 && i % 2, ds = far(c, 2, pool.length > 4 ? pool : ORDER.slice(0, 12)), verb = x ? 'end' : 'start';
    UI.show({ scene: 'city', cls: 'ask', html: `<button class="tile card top" aria-label="${flip ? 'letter ' + U : w}">${flip ? glyph(U) + glyph(c) : ART.pic(pic0(c))}</button><div class="ctl"></div>` }); UI.dots(i, n); const top = $('.top'), q = flip ? [`Which one ${verb}s with ${U}? ${say(c).slice(1).map(Cap).join('. ')}.`, `${U} से क्या ${x ? 'ख़त्म' : 'शुरू'} होता है?`] : [`${Cap(w)}. ${Cap(w)}. Which letter does ${w} ${verb} with?`, `${D.hi(pic0(c))} यानी ${w}। ${w} किस अक्षर ${x ? 'पर ख़त्म' : 'से शुरू'} होता है?`];
    top.onclick = () => { X.tap(); UI.zap(top, 'hop'); V.say(flip ? `${U}. ${say(c).slice(1).map(Cap).join('. ')}.` : `${Cap(w)}.`); };
    const items = shuffle([c, ...ds]).map(k => ({ html: flip ? ART.pic(pic0(k)) : glyph(up ? k.toUpperCase() : k), lab: flip ? say(k)[0] : k, cls: flip ? '' : 'lt', ok: k === c, k }));
    const ok = await UI.quiz($('.ctl'), items, { max: 230, ready: el => UI.ask(q[0], q[1], el, !S().seen.sound), wrong: t => UI.tell(flip ? `That is ${say(t.k)[0]}. It ${t.k === 'x' ? 'ends' : 'starts'} with ${t.k.toUpperCase()}. Find one for ${U}.` : `That is ${t.k.toUpperCase()}, for ${say(t.k)[0]}. Listen again. ${Cap(w)}.`, flip ? `यह ${say(t.k)[0]} है। ${U} वाला ढूँढो।` : `यह ${t.k.toUpperCase()} है। फिर से सुनो।`) });
    const s = S(); s.seen.sound = 1; s.box[c] = Math.max(1, Math.min(4, (s.box[c] || 0) + (ok ? 1 : -1))); save(); UI.last = null; UI.zap(top, 'hop');
    await UI.tell(x ? `Yes! Box ends with X.` : `Yes! ${Cap(w)} starts with ${U}.`, UI.yes()[1], true); await UI.wait(250);
  };
  GAMES.sound = { zone: 'abc', pic: 'ear', bg: '#ffb0c4', en: 'Sound hero', hi: 'अक्षरों की आवाज़', async run() {
    const s = S(), met = ORDER.filter(c => s.box[c]), weak = met.filter(c => s.box[c] < 2), add = ORDER.filter(c => !s.box[c]).slice(0, met.length ? (weak.length > 3 ? 0 : 2) : 3);
    for (const c of add) { await learn(c); s.box[c] = s.box[c] || 1; s.met[c] = 1; save(); }
    const pool = [...met, ...add], old = met.slice().sort((a, b) => (s.box[a] - s.box[b]) || Math.random() - .5); const list = [...shuffle(add), ...old].slice(0, 5); while (list.length < 5) list.push(pick(pool.filter(c => c !== list[list.length - 1])));
    for (let i = 0; i < 5; i++) await quizLetter(list[i], i, 5, pool, i % 2 === 1); App.win('sound');
  } };

  /* free play: the whole alphabet, any letter, any time */
  GAMES.wall = { zone: 'abc', pic: 'abc', bg: '#ffe08a', en: 'ABC wall', hi: 'एबीसी की दीवार', free: true, async run() {
    const s = S(), AZ = 'abcdefghijklmnopqrstuvwxyz'.split(''); let auto = 0, cur = null;
    UI.show({ scene: 'city', cls: 'wall', html: `<button class="tile card show" aria-label="Hear it again"></button><div class="grid26">${AZ.map(c => `<button class="tile lt ${known(c) ? 'kn' : ''}" data-c="${c}" aria-label="${c}">${glyph(c.toUpperCase())}${glyph(c)}</button>`).join('')}</div><button class="big next" aria-label="Say A to Z">${ART.pic('play')}</button>` });
    const show = $('.show'), g = $('.grid26'); UI.fit(g, 1.12, 170, .7);
    const open = (c, talk) => { cur = c; const w = say(c); show.innerHTML = `<span class="gl">${glyph(c.toUpperCase(), 1)}${glyph(c, 1)}</span><span class="pw">${ART.pic(pic0(c))}<span class="wd">${mark(w[0], c)}</span></span>`; $$('.now', g).forEach(e => e.classList.remove('now')); const b = $(`[data-c="${c}"]`, g); b.classList.add('now'); UI.zap(b, 'hop'); s.met[c] = 1; save(); if (talk) { const t = c === 'x' ? 'X. Box. Fox. Six.' : `${c.toUpperCase()}. ${w.map(Cap).join('. ')}.`; UI.last = [t, `${w[0]} यानी ${D.hi(pic0(c))}।`]; UI.cap(t, UI.last[1], true); V.say(t); } };
    show.innerHTML = ART.pic('abc'); g.onclick = e => { const b = e.target.closest('.tile'); if (!b) return; auto++; X.tap(); open(b.dataset.c, 1); UI.hint(null); }; show.onclick = () => { if (cur) { auto++; X.tap(); open(cur, 1); } };
    $('.next').onclick = async () => { const my = ++auto; X.tap(); V.stop(); const k = UI.run; for (const c of AZ) { if (my !== auto || k !== UI.run) return; open(c, 0); UI.last = null; UI.cap(c.toUpperCase() + ', ' + say(c)[0], ''); X.pop(c.charCodeAt(0) - 97); V.stop(); await V.speak(`${c.toUpperCase()}, ${say(c)[0]}.`, 'en', 1.15); await new Promise(r => setTimeout(r, 120)); } if (my === auto && k === UI.run) { const y = UI.yes(); UI.tell('A to Z! ' + y[0], y[1], true); X.party(); } };
    UI.act('Tap any letter. Or press play to hear them all.', 'किसी भी अक्षर पर टैप करो। या सब सुनने के लिए प्ले दबाओ।', $('.tile', g), !s.seen.wall); s.seen.wall = 1;
  } };

  /* ---------- Word metro: every coach carries one letter ---------- */
  const words = () => D.words.slice(0, L.lv('words') + 1).flat(), choose = n => { const s = S(), a = words(); const w = shuffle(a).sort((x, y) => (s.word[x] || 0) - (s.word[y] || 0)); return shuffle(w.slice(0, n)); };
  const like = (c, not) => { const a = say(c).filter(w => w !== not); return a[0]; };
  GAMES.words = { zone: 'abc', pic: 'bus', bg: '#9fd6ff', en: 'Word metro', hi: 'शब्दों की मेट्रो', async run() {
    const s = S(), list = choose(4), N = list.length;
    for (let i = 0; i < N; i++) {
      const w = list[i], lv = Math.min(2, s.word[w] || 0), fixed = lv === 0 ? 1 : 0; let j = 0, first = true;
      UI.show({ scene: 'metro', cls: 'wordg', html: `<button class="tile card top" aria-label="${w}">${ART.pic(w)}</button><div class="track">${UI.train(w.split('').map((c, k) => UI.coach(fixed && k ? glyph(c) : '', fixed && k ? 'full' : 'gap')), 't3')}</div><div class="ctl"></div>` }); UI.dots(i, N);
      const top = $('.top'), co = $$('.coach'), ctl = $('.ctl'), need = fixed ? [w[0]] : w.split(''), tiles = shuffle([...need, ...far(w[0], fixed || lv > 1 ? 2 : 0, ORDER.slice(0, 16).filter(c => !w.includes(c)))]);
      ctl.innerHTML = tiles.map(c => UI.tile(glyph(c), 'lt', c, `data-c="${c}"`)).join(''); UI.fit(ctl, 1, 200); top.onclick = () => { X.tap(); UI.zap(top, 'hop'); V.say(`${Cap(w)}.`); };
      const at = () => $(`.tile[data-c="${need[j]}"]:not(.off)`, ctl), ask = j2 => { const c = need[j2]; if (!R.hand() && lv > 0) return j2 === 0 ? [`Let’s make ${w}. Which letter comes first?`, `चलो ${w} बनाएँ। पहला अक्षर कौन सा है?`] : [`${Cap(w)}. Which letter comes ${j2 === 2 ? 'last' : 'next'}?`, `${w}। ${j2 === 2 ? 'आख़िरी' : 'अगला'} अक्षर कौन सा है?`]; return j2 === 0 ? [`Let’s make ${w}. ${Cap(w)} starts like ${like(c, w)}.`, `चलो ${w} बनाएँ। पहला अक्षर ढूँढो।`] : [`${j2 === 2 ? 'Last letter' : 'Next letter'}. It is ${c.toUpperCase()}, like in ${like(c, w)}.`, `${j2 === 2 ? 'आख़िरी' : 'अगला'} अक्षर। ${c.toUpperCase()}, जैसे ${like(c, w)}।`]; };
      const a0 = ask(0); UI.ask(a0[0], a0[1], at(), !s.seen.words); s.seen.words = 1; UI.zap($('.train'), 'come'); X.whoosh();
      await new Promise(r => { ctl.onclick = e => { const b = e.target.closest('.tile'); if (!b || b.classList.contains('off')) return; const c = b.dataset.c;
        if (c !== need[j]) { first = false; X.hmm(); UI.zap(b, 'wig'); if (!R.hand()) { UI.think(UI.tell(`That is ${c.toUpperCase()}, like in ${like(c, w)}. Listen again. ${Cap(w)}.`, `यह ${c.toUpperCase()} है। फिर से सुनो। ${w}।`), at()); return; } UI.tell(`That is ${c.toUpperCase()}. We need ${need[j].toUpperCase()}, like in ${like(need[j], w)}.`, `यह ${c.toUpperCase()} है। हमें ${need[j].toUpperCase()} चाहिए।`); UI.point(at()); return; }
        b.classList.add('off'); const q = co[j]; q.classList.remove('gap'); q.classList.add('full'); $('b', q).innerHTML = glyph(c); UI.zap(q, 'hop'); X.pop(j * 5 + 5); j++; if (j === need.length) { ctl.onclick = null; return r(); } const l = ask(j); UI.ask(l[0], l[1], at()); }; });
      UI.lock(); UI.last = null; UI.hint(null); s.word[w] = (s.word[w] || 0) + 1; L.grade('words', first, 3, 5); X.good(); UI.cap(w, ''); V.stop(); co.forEach((q, k) => UI.after(k * 420, () => UI.zap(q, 'hop'))); await UI.speak(w, 'en', .72); await UI.wait(100); await UI.tell(`${Cap(w)}! You made ${w}!`, `${w} यानी ${D.hi(w)}! शाबाश!`, true); X.horn(); $('.train').classList.add('leave'); await UI.wait(1300);
    }
    App.win('words');
  } };

  /* ---------- Read and find: read the word, tap its picture ---------- */
  GAMES.find = { zone: 'abc', pic: 'cat', bg: '#c9b2ff', en: 'Read and find', hi: 'पढ़ो और ढूँढो', async run() {
    const s = S(), list = choose(5);
    for (let i = 0; i < 5; i++) {
      const w = list[i], ds = shuffle(D.words.flat().filter(k => k !== w && k[0] !== w[0] && k.slice(1) !== w.slice(1))).slice(0, 2);
      UI.show({ scene: 'room', cls: 'ask findg', html: `<div class="tile card top wordy">${w.split('').map(c => `<button data-c="${c}" aria-label="${c}">${glyph(c)}</button>`).join('')}</div><div class="ctl"></div>` }); UI.dots(i, 5); const top = $('.top');
      top.onclick = e => { const b = e.target.closest('button'); if (!b) return; X.pop(b.dataset.c.charCodeAt(0) - 97); UI.zap(b, 'hop'); V.stop(); V.speak(`${b.dataset.c.toUpperCase()}, like in ${like(b.dataset.c, w)}.`); };
      const q = [`Read the word. It starts like ${like(w[0], w)}. Which picture is it?`, `शब्द पढ़ो। यह ${like(w[0], w)} जैसा शुरू होता है। कौन सी तस्वीर है?`];
      const ok = await UI.quiz($('.ctl'), shuffle([w, ...ds]).map(k => ({ html: ART.pic(k), lab: k, ok: k === w, k })), { max: 240, ready: el => { UI.ask(q[0], q[1], el, !s.seen.find); if (R.hand()) UI.after(8000, () => { UI.last = [`The word says... ${w}. Find the ${w}.`, `यहाँ लिखा है ${w}, यानी ${D.hi(w)}। ${w} ढूँढो।`]; }); }, wrong: t => { if (R.hand()) UI.last = [`The word says... ${w}. Find the ${w}.`, `यहाँ लिखा है ${w}, यानी ${D.hi(w)}।`]; return UI.tell(`That is a ${t.k}. ${Cap(t.k)} starts with ${t.k[0].toUpperCase()}. Our word starts with ${w[0].toUpperCase()}.`, `यह ${t.k} है। हमारा शब्द ${w[0].toUpperCase()} से शुरू होता है।`); } });
      s.seen.find = 1; if (ok) s.word[w] = (s.word[w] || 0) + 1; L.grade('words', ok, 3, 6); UI.last = null; $$('button', top).forEach((b, k) => UI.after(k * 330, () => UI.zap(b, 'hop'))); V.stop(); await UI.speak(w, 'en', .75); await UI.wait(60); const y = UI.yes(); await UI.tell(`${Cap(w)}! ${y[0]}`, `${D.hi(w)}! ${y[1]}`, true); await UI.wait(250);
    }
    App.win('find');
  } };
  window.LET = { ORDER, known, glyph };
})();

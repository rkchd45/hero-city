/* Brain games: remembering, patterns, planning, putting things in order, and making things. Every one can be played without reading.
   To add a story for "What happens first?", write one more line in TALES. */
(function () {
  'use strict';
  const { $, $$, rnd, pick, shuffle, word, hword, Cap, F, R: RULE, V, X, UI, L, save, note, hiss } = H, S = H.S, D = DATA, en = D.en, hi = D.hi;
  const POOL = 'lion tiger elephant monkey cow dog cat rabbit bear owl parrot fish apple mango banana orange tomato car bus metro rocket plane kite star moon sun tree flower umbrella ball bat drum chick peacock'.split(' ').filter(k => ART.has(k));
  const look = () => Math.max(2.5, RULE.gap()) * 1000; // time to look and remember
  const say = (e, h) => S().lang === 'hi' ? V.speak(h, 'hi', 1.05) : V.speak(e, 'en', 1.05);

  /* ---------- Matching pairs: look, remember, find ---------- */
  GAMES.pairs = { zone: 'brain', pic: 'cards', bg: '#ffd0a1', en: 'Matching pairs', hi: 'जोड़ी मिलाओ', async run() {
    const N = 2; for (let i = 0; i < N; i++) {
      const n = [3, 4, 6, 8][L.lv('pairs')], ks = shuffle(POOL).slice(0, n), deck = shuffle([...ks, ...ks]); let open = [], left = n, miss = 0, busy = true;
      UI.show({ scene: 'park', cls: 'pairsg', html: `<div class="cards">${deck.map((k, j) => `<button class="mc up" data-j="${j}" data-k="${k}" aria-label="card ${j + 1}"><i>${ART.pic('star')}</i><b>${ART.pic(k)}</b></button>`).join('')}</div>` }); UI.dots(i, N); const box = $('.cards'), c = $$('.mc', box); UI.fit(box, .9, 230, .8);
      await UI.tell('Look and remember! Where is each picture?', 'देखो और याद रखो! कौन सी तस्वीर कहाँ है?', true); await UI.wait(look() + n * 350); c.forEach((b, j) => UI.after(j * 50, () => b.classList.remove('up'))); X.whoosh(); await UI.wait(c.length * 50 + 400); busy = false;
      const q = ['Now find two that are the same.', 'अब एक जैसी दो ढूँढो।']; UI.act(q[0], q[1]);
      await new Promise(r => { box.onclick = async e => {
        const b = e.target.closest('.mc'); if (!b || busy || b.classList.contains('up')) return; b.classList.add('up'); X.pop(open.length * 5 + 6); open.push(b); if (open.length < 2) return; const [a] = open, k = b.dataset.k; open = [];
        if (a.dataset.k === k) { left--; UI.after(260, () => { [a, b].forEach(x => { x.classList.add('ok'); UI.zap(x, 'hop'); }); X.good(); }); V.stop(); say(Cap(en(k)) + '!', hi(k) + '!'); if (!left) { box.onclick = null; UI.last = null; UI.hint(null); await UI.wait(1100); r(); } return; }
        busy = true; miss++; await UI.wait(1100); X.back(); [a, b].forEach(x => x.classList.remove('up')); busy = false;
      }; });
      L.grade('pairs', miss <= n, 3, 2); const y = UI.yes(); await UI.tell(`You remembered them all! ${y[0]}`, `तुम्हें सब याद रहा! ${y[1]}`, true); await UI.wait(300);
    } App.win('pairs');
  } };

  /* ---------- What comes next: patterns ---------- */
  const PAT = [['AB', 'AAB', 'ABB'], ['AAB', 'ABB', 'ABC'], ['ABC', 'AABB', 'ABAC'], ['ABCB', 'AABC', 'ABBC']];
  GAMES.next = { zone: 'brain', pic: 'pattern', bg: '#b5e6ff', en: 'What comes next?', hi: 'आगे क्या आएगा?', async run() {
    const N = 4; for (let i = 0; i < N; i++) {
      const p = pick(PAT[L.lv('next')]), id = [...new Set(p)], ks = shuffle(POOL).slice(0, Math.max(3, id.length)), at = j => ks[id.indexOf(p[j % p.length])], T = Math.min(8, p.length * 2 + rnd(1, p.length > 2 ? 2 : 1)), ans = at(T);
      UI.show({ scene: 'city', cls: 'nextg', html: `<div class="strip">${Array.from({ length: T }, (_, j) => `<span class="pc1" data-k="${at(j)}">${ART.pic(at(j))}</span>`).join('')}<span class="pc1 q">?</span></div><div class="ctl"></div>` }); UI.dots(i, N); const c = $$('.pc1'), box = $('.strip'), g = $('.q'), ctl = $('.ctl'); UI.fit(box, 1, 150, .7);
      /* the pattern is said aloud first, like a little song */
      const sing = async () => { V.stop(); const t = V.tok; for (let j = 0; j < T; j++) { UI.zap(c[j], 'hop'); X.pop(id.indexOf(p[j % p.length]) * 5 + 4); if (!await say(Cap(en(at(j))) + '.', hi(at(j)) + '।') || t !== V.tok) return false; } return true; };
      box.onclick = () => { X.tap(); sing(); }; const its = shuffle(ks.slice(0, 3)).map(k => ({ html: ART.pic(k), lab: en(k), ok: k === ans, k }));
      const ok = await UI.quiz(ctl, its, { max: 230, ready: el => { UI.cap('What comes next?', 'आगे क्या आएगा?', true); UI.lock(); const k = UI.run; sing().then(() => { if (k === UI.run) { UI.free(); UI.ask('What comes next?', 'आगे क्या आएगा?', el); } }); }, wrong: () => UI.tell('Look at the pattern again. What comes next?', 'पैटर्न फिर से देखो। आगे क्या आएगा?') });
      L.grade('next', ok, 3, 4); g.classList.remove('q'); g.innerHTML = ART.pic(ans); UI.zap(g, 'hop'); UI.last = null; const y = UI.yes(); await UI.tell(`${Cap(en(ans))}! ${y[0]}`, `${hi(ans)}! ${y[1]}`, true); await UI.wait(300);
    } App.win('next');
  } };

  /* ---------- Odd one out ---------- */
  const SET = [['animals', 'जानवर', 'lion tiger elephant monkey cow dog cat zebra rabbit bear goat'], ['fruits', 'फल', 'apple mango banana orange'], ['things that take us places', 'गाड़ियाँ', 'car bus auto van metro plane'], ['things in the sky', 'आसमान की चीज़ें', 'sun moon star cloud rainbow'], ['birds', 'पक्षी', 'parrot owl hen peacock chick'], ['toys', 'खिलौने', 'ball kite yoyo lattu']].map(a => [a[0], a[1], a[2].split(' ').filter(k => ART.has(k))]);
  GAMES.odd = { zone: 'brain', pic: 'odd', bg: '#c8f0b8', en: 'Odd one out', hi: 'अलग कौन है?', async run() {
    const N = 4; let was = -1; for (let i = 0; i < N; i++) {
      const lv = L.lv('odd'); let a; do a = rnd(0, SET.length - 1); while (a === was); was = a; const far = SET.map((_, j) => j).filter(j => j !== a && !(lv < 2 && [a, j].every(k => k === 0 || k === 4))), b = pick(far), odd = pick(SET[b][2]), same = lv ? shuffle(SET[a][2]).slice(0, lv > 1 ? Math.min(4, SET[a][2].length) : 3) : Array(3).fill(pick(SET[a][2]));
      UI.show({ scene: 'park', cls: 'oddg', html: '<div class="ctl"></div>' }); UI.dots(i, N); const ctl = $('.ctl'), its = shuffle([...same, odd].map((k, j) => ({ html: ART.pic(k), lab: en(k), ok: j === same.length, k })));
      ctl.style.cssText = ''; const why = [lv ? `The others are ${SET[a][0]}.` : 'The others are the same.', lv ? `बाकी सब ${SET[a][1]} हैं।` : 'बाकी सब एक जैसे हैं।'];
      const ok = await UI.quiz(ctl, its, { max: 280, ready: el => UI.ask(lv ? 'One does not belong here. Which one is it?' : 'Which one is different?', lv ? 'एक यहाँ का नहीं है। कौन सा?' : 'कौन सा अलग है?', el), wrong: t => UI.tell(lv ? `${Cap(en(t.k))}. Many here are like that. Which one is not?` : 'There are more like that one. Which one is different?', lv ? `${hi(t.k)}। ऐसे और भी हैं। कौन सा अलग है?` : 'ऐसे और भी हैं। अलग कौन है?') });
      L.grade('odd', ok, 2, 4); UI.last = null; await UI.tell(`The ${en(odd)} is different! ${why[0]}`, `${hi(odd)} अलग है! ${why[1]}`, true); await UI.wait(350);
    } App.win('odd');
  } };

  /* ---------- Whose shadow is this? ---------- */
  GAMES.shade = { zone: 'brain', pic: 'shade', bg: '#ffe08a', en: 'Whose shadow?', hi: 'किसकी परछाई?', async run() {
    const N = 4, G = ['lion tiger bear cat dog', 'rabbit monkey owl parrot cow elephant', 'car bus van auto metro', 'apple orange tomato ball', 'mango banana fish kite', 'rocket plane umbrella tree flower']; let was = ''; for (let i = 0; i < N; i++) {
      const lv = L.lv('shade'); let k; do k = pick(G.join(' ').split(' ')); while (k === was); was = k; const mine = G.find(g => g.includes(k)).split(' ').filter(x => x !== k), ds = lv ? shuffle(mine).slice(0, lv > 1 ? 3 : 2) : shuffle(G.filter(g => !g.includes(k)).join(' ').split(' ')).slice(0, 2);
      UI.show({ scene: 'room', cls: 'ask shadeg', html: `<div class="tile card top"><span class="shad">${ART.pic(k)}</span></div><div class="ctl"></div>` }); UI.dots(i, N); const sh = $('.shad');
      const ok = await UI.quiz($('.ctl'), shuffle([k, ...ds]).map(x => ({ html: ART.pic(x), lab: en(x), ok: x === k, k: x })), { max: 240, ready: el => UI.ask('Whose shadow is this?', 'यह किसकी परछाई है?', el), wrong: () => UI.tell('Look at the shape again. Whose shadow is this?', 'आकार फिर से देखो। यह किसकी परछाई है?') });
      L.grade('shade', ok, 2, 4); UI.last = null; sh.classList.add('lit'); X.star(); const y = UI.yes(); await UI.tell(`${Cap(en(k))}! ${y[0]}`, `${hi(k)}! ${y[1]}`, true); await UI.wait(300);
    } App.win('shade');
  } };

  /* ---------- Metro route: plan first, then press go. His first step in coding ---------- */
  const DIR = { l: [-1, 0, 'aleft', 'Left', 'बाएँ'], u: [0, -1, 'aup', 'Up', 'ऊपर'], d: [0, 1, 'adown', 'Down', 'नीचे'], r: [1, 0, 'aright', 'Right', 'दाएँ'] };
  /* shortest way from a to b that does not cross a block */
  const way = (n, a, b, bad) => { const key = p => p[0] + ',' + p[1], seen = new Set([key(a)]); let q = [[a, []]]; while (q.length) { const [p, path] = q.shift(); if (key(p) === key(b)) return path; for (const k in DIR) { const m = [p[0] + DIR[k][0], p[1] + DIR[k][1]]; if (m[0] < 0 || m[1] < 0 || m[0] >= n || m[1] >= n || bad.has(key(m)) || seen.has(key(m))) continue; seen.add(key(m)); q.push([m, [...path, k]]); } } return null; };
  const plan = lv => { const [n, blocks, lo, top, pal] = [[3, 0, 2, 3, 0], [3, 2, 3, 4, 0], [4, 4, 4, 6, 0], [4, 3, 4, 7, 1], [5, 6, 5, 8, 1]][lv]; for (let t = 0; t < 900; t++) {
    const cells = shuffle(Array.from({ length: n * n }, (_, i) => [i % n, i / n | 0])), [a, b, f] = cells, rest = cells.slice(3, 3 + blocks), bad = new Set(rest.map(p => p.join(','))), one = way(n, a, pal ? f : b, bad), two = one && pal ? way(n, f, b, bad) : []; if (!one || !two || !one.length || (pal && (!two.length || one.length + two.length > top))) continue; const len = one.length + two.length; if (len < lo || len > top) continue; if (blocks > 1 && !pal && len === Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) && t < 500 && Math.random() < .6) continue; return { n, a, b, f: pal ? f : null, bad: rest, best: len }; } return { n: 3, a: [0, 2], b: [2, 2], f: null, bad: [], best: 2 }; };
  GAMES.route = { zone: 'brain', pic: 'route', bg: '#a9e8c4', en: 'Metro route', hi: 'मेट्रो का रास्ता', async run() {
    const N = 3; for (let i = 0; i < N; i++) {
      const g = plan(L.lv('route')), n = g.n, pal = 'f' + rnd(0, 4), is = (p, x, y) => p && p[0] === x && p[1] === y, bl = ['cow', 'forest', 'puddle'], cmd = []; let first = true, busy = false;
      UI.show({ scene: 'park', cls: 'routeg', html: `<div class="map" style="--n:${n}">${Array.from({ length: n * n }, (_, j) => { const x = j % n, y = j / n | 0, b = g.bad.findIndex(p => is(p, x, y)); return `<i class="${b >= 0 ? 'blk' : ''}">${is(g.b, x, y) ? ART.pic('house') : b >= 0 ? ART.pic(bl[b % 3]) : is(g.f, x, y) ? ART.pic(pal, 'pal') : ''}</i>`; }).join('')}<div class="mt">${ART.pic('metro')}</div></div><div class="cmds"></div><div class="ctl keys">${['l', 'u', 'd', 'r'].map(k => `<button class="tile ar" data-d="${k}" aria-label="${DIR[k][3]}">${ART.pic(DIR[k][2])}</button>`).join('')}<button class="tile un" aria-label="Take one back">${ART.pic('undo')}</button><button class="tile go" aria-label="Go">${ART.pic('play')}</button></div>` }); UI.dots(i, N);
      const map = $('.map'), mt = $('.mt'), list = $('.cmds'), keys = $('.keys'), go = $('.go'), cells = $$('i', map); let here = g.a; const put = p => { here = p; const c = cells[p[1] * n + p[0]]; ['left', 'top', 'width', 'height'].forEach(k => { mt.style[k] = c['offset' + Cap(k)] + 'px'; }); }, draw = (at = -1, bad) => { list.innerHTML = cmd.map((k, j) => `<b class="${j === at ? bad ? 'bad' : 'now' : j < at ? 'did' : ''}">${ART.pic(DIR[k][2])}</b>`).join('') || '<em></em>'; }; put(g.a); draw(); if (window.ResizeObserver) new ResizeObserver(() => put(here)).observe(map); UI.fit(keys, 1, 150, .8);
      const q = g.f ? [`Pick up {${pal}} first. Then take the metro home!`, `पहले {${pal}} को बिठाओ। फिर मेट्रो को घर पहुँचाओ!`] : ['Take the metro home! Tap the arrows, then press go.', 'मेट्रो को घर पहुँचाओ! तीर दबाओ, फिर गो दबाओ।']; UI.ask(q[0], q[1], $('[data-d="u"]', keys));
      await new Promise(done => {
        const back = async (e, h) => { first = false; X.hmm(); UI.zap(mt, 'shake'); await UI.tell(e, h); put(g.a); const p = $('.pal', map); if (p) p.classList.remove('in'); draw(); busy = false; };
        keys.onclick = async e => {
          const b = e.target.closest('.tile'); if (!b || busy) return; const d = b.dataset.d;
          if (d) { if (cmd.length > 11) { X.hmm(); return; } cmd.push(d); draw(); X.pop(cmd.length + 3); V.stop(); say(DIR[d][3], DIR[d][4]); UI.hint(go); return; } if (b.classList.contains('un')) { if (cmd.length) { cmd.pop(); draw(); X.back(); } return; }
          if (!cmd.length) { X.hmm(); UI.tell('Tap the arrows first. Then press go.', 'पहले तीर दबाओ। फिर गो दबाओ।'); return; }
          busy = true; V.stop(); X.horn(); let p = g.a.slice(), on = !g.f; await UI.wait(500);
          for (let j = 0; j < cmd.length; j++) { const [dx, dy] = DIR[cmd[j]], m = [p[0] + dx, p[1] + dy]; draw(j); if (m[0] < 0 || m[1] < 0 || m[0] >= n || m[1] >= n) { draw(j, 1); return back('Oops! No track there. Change the arrows and try again.', 'अरे! वहाँ पटरी नहीं है। तीर बदलो और फिर कोशिश करो।'); } if (g.bad.some(z => is(z, m[0], m[1]))) { draw(j, 1); return back('Oops! Something is on the track. Try another way.', 'अरे! पटरी पर कुछ है। दूसरा रास्ता ढूँढो।'); } p = m; put(p); X.pop(j * 2 + 6); await UI.wait(480); if (is(g.f, p[0], p[1]) && !on) { on = true; $('.pal', map).classList.add('in'); X.star(); await UI.wait(260); } if (is(g.b, p[0], p[1]) && on && j === cmd.length - 1) { keys.onclick = null; UI.last = null; UI.hint(null); return done(); } }
          return back(is(g.b, p[0], p[1]) ? 'Your friend is still waiting. Go there first.' : 'The metro is not home yet. Change the arrows and try again.', is(g.b, p[0], p[1]) ? 'दोस्त अभी इंतज़ार कर रहा है। पहले वहाँ जाओ।' : 'मेट्रो अभी घर नहीं पहुँची। तीर बदलो और फिर कोशिश करो।');
        };
      });
      L.grade('route', first, 4, 3); UI.lock(); X.party(); UI.zap(mt, 'hop'); const y = UI.yes(); await UI.tell(`The metro is home! ${y[0]}`, `मेट्रो घर पहुँच गई! ${y[1]}`, true); await UI.wait(400); UI.free();
    } App.win('route');
  } };

  /* ---------- Beat it: listen to the drums and play the same ---------- */
  const PAD = [['drums', '#ff9d1f', () => { note(150, 0, .26, 'sine', .5, 90); hiss(0, .05, 900, .3); }], ['dholak', '#ef3b4c', () => { note(230, 0, .18, 'sine', .45, 170); hiss(0, .04, 1600, .3); }], ['damru', '#46b563', () => { note(420, 0, .1, 'triangle', .35, 330); note(420, .12, .1, 'triangle', .3, 330); }], ['thali', '#2f8fe8', () => { note(1180, 0, .5, 'triangle', .2, 1150); note(1770, 0, .35, 'sine', .12); }]];
  GAMES.beats = { zone: 'brain', pic: 'drums', bg: '#ffb8a8', en: 'Beat it', hi: 'ताल मिलाओ', async run() {
    const lv = L.lv('beats'), N = 3; let miss = 0; UI.show({ scene: 'night', cls: 'beatg', html: `<div class="bdots"></div><div class="ctl">${PAD.map((p, j) => `<button class="tile bt4" data-j="${j}" aria-label="drum ${j + 1}" style="--c:${p[1]}">${ART.pic(p[0])}</button>`).join('')}</div>` }); const ctl = $('.ctl'), b = $$('.bt4'), dots = $('.bdots'); UI.fit(ctl, 1, 330);
    const hit = j => { PAD[j][2](); UI.zap(b[j], 'lit'); }, seq = [];
    for (let i = 0; i < N; i++) {
      const len = 2 + lv + i; UI.dots(i, N); while (seq.length < len) { const j = rnd(0, 3); if (seq.length > 1 && seq[seq.length - 1] === j && seq[seq.length - 2] === j) continue; seq.push(j); } const show = k => { dots.innerHTML = seq.map((_, j) => `<i class="${j < k ? 'on' : ''}"></i>`).join(''); }; show(0);
      const demo = async (e, h) => { UI.lock(); await UI.tell(e, h, true); await UI.wait(250); for (const j of seq) { hit(j); await UI.wait(620); } await UI.wait(200); UI.free(); }; await demo(i ? 'One more beat now. Listen!' : 'Listen and watch!', i ? 'अब एक ताल और। सुनो!' : 'सुनो और देखो!');
      const turn = () => { UI.act('Now you play it!', 'अब तुम बजाओ!'); }; turn(); let k = 0; await new Promise(r => { ctl.onclick = async e => { const t = e.target.closest('.bt4'); if (!t || UI.stage.classList.contains('lock')) return; const j = +t.dataset.j; hit(j); if (j === seq[k]) { show(++k); if (k === seq.length) { ctl.onclick = null; UI.last = null; UI.hint(null); setTimeout(r, 600); } return; } miss++; k = 0; UI.last = null; await UI.wait(450); X.hmm(); show(0); await demo('Good try! Listen again.', 'अच्छी कोशिश! फिर से सुनो।'); turn(); }; });
      X.good(); const y = UI.yes(); await UI.tell(y[0], y[1], true); await UI.wait(250);
    } L.grade('beats', miss < 2, 2, 2); App.win('beats');
  } };

  /* ---------- What happens first? Three or four pictures of a story, in the right order ---------- */
  const TALES = [
    [['Plant a seed.', 'बीज बोओ।', 'sky|seed,46,24,70'], ['Give it water. It grows!', 'पानी दो। वह बढ़ता है!', 'sky|sprout,62,28,64,grow|cloud,14,2,46|drop,30,46,20,down'], ['Now it is a big tree.', 'अब यह बड़ा पेड़ है।', 'sky|tree,42,6,90|sun,8,4,34'], ['The mangoes are ready. Yum!', 'आम पक गए। मज़ा आ गया!', 'sky|tree,8,8,84|mango,88,42,50,bob']],
    [['The egg is in the nest.', 'अंडा घोंसले में है।', 'sky|nest,38,34,76|egg,60,14,44'], ['Crack! Who is inside?', 'टक! अंदर कौन है?', 'sky|crackegg,44,14,72,shake'], ['It is a little chick.', 'यह छोटा चूज़ा है।', 'park|chick,46,16,70,bob'], ['The chick is a big hen now.', 'चूज़ा अब बड़ी मुर्गी है।', 'park|hen,38,6,88']],
    [['Dark clouds are coming.', 'काले बादल आ रहे हैं।', 'sky|cloud,24,8,64|cloud,78,20,56'], ['It rains. Open the umbrella!', 'बारिश हो रही है। छाता खोलो!', 'sky|cloud,6,2,48|umbrella,58,8,84|drop,28,56,20,down'], ['Now there is a puddle. Splash!', 'अब पानी भर गया। छपाक!', 'sky|puddle,34,18,86,bob'], ['The sun comes out. A rainbow!', 'सूरज निकला। इंद्रधनुष!', 'sky|rainbow,34,14,86|sun,4,2,40']],
    [['Good morning! Wake up.', 'गुड मॉर्निंग! उठो।', 'room|sleepy,44,16,76'], ['Brush your teeth.', 'दाँत साफ़ करो।', 'room|me,14,20,74|brush,86,16,60,shake'], ['Eat your egg.', 'अंडा खाओ।', 'room|me,10,22,70|boiled,82,28,66'], ['Take your bag. Go to school!', 'बस्ता लो। स्कूल चलो!', 'sky|school,60,8,90|bag,10,44,48,bob']],
    [['Papa throws the ball.', 'पापा गेंद फेंकते हैं।', 'sky|papa,10,18,76|cball,98,30,34,bob'], ['You hit it with the bat!', 'तुमने बल्ले से मारा!', 'sky|bat,30,16,78,wag|cball,106,8,32,up'], ['It is a six!', 'छक्का!', 'sky|cball,66,4,30,up|star,24,20,40,pop|star,104,24,40,pop'], ['You win the trophy!', 'तुमने ट्रॉफ़ी जीती!', 'sky|trophy,40,6,86,pop']],
    [['Pour the milk in the pot.', 'पतीले में दूध डालो।', 'room|pan,56,30,72|milk,16,8,56'], ['Add rice and sugar.', 'चावल और चीनी डालो।', 'room|rice,14,24,64|sugar,82,22,64'], ['Stir it on the fire.', 'आग पर चलाओ।', 'room|pan,42,8,76|fire,58,72,36,shake'], ['The kheer is ready!', 'खीर तैयार है!', 'room|kheer,36,10,88']],
    [['Your hands are dirty.', 'तुम्हारे हाथ गंदे हैं।', 'room|hand,20,14,76|germ,96,30,46,shake'], ['Rub the soap.', 'साबुन लगाओ।', 'room|soap,42,18,76,shake'], ['Wash with water.', 'पानी से धो लो।', 'room|tap,42,8,82'], ['Now eat your food.', 'अब खाना खाओ।', 'room|thali,36,12,86']],
    [['The rocket is on the ground.', 'रॉकेट ज़मीन पर है।', 'sky|rocket,46,16,78'], ['Five, four, three, two, one. Go!', 'पाँच, चार, तीन, दो, एक। चलो!', 'sky|rocket,48,-2,72,shake|smoke,46,60,46|fire,66,62,32,shake'], ['It flies up in the sky.', 'वह आसमान में उड़ता है।', 'sky|rocket,56,6,60,up|cloud,8,40,50|cloud,104,30,50'], ['It lands on the moon.', 'वह चाँद पर उतरता है।', 'space|moon,60,20,90|rocket,28,12,54']]
  ];
  GAMES.order = { zone: 'brain', pic: 'order', bg: '#c9c4ff', en: 'What happens first?', hi: 'पहले क्या होगा?', async run() {
    const s = S(), seen = s.told || (s.told = {}), N = 2, ids = shuffle(TALES.map((_, i) => i)).sort((a, b) => (seen[a] || 0) - (seen[b] || 0)).slice(0, N);
    for (let i = 0; i < N; i++) {
      const lv = L.lv('order'), t = TALES[ids[i]], st = lv ? t : [t[0], t[1], t[3]], n = st.length, mix = shuffle(st.map((_, j) => j)); if (mix.every((v, j) => v === j)) mix.reverse(); let k = 0, first = true;
      UI.show({ scene: 'room', cls: 'orderg', html: `<div class="slots">${st.map((_, j) => `<span class="slot"><u>${j + 1}</u></span>`).join('')}</div><div class="ctl"></div>` }); UI.dots(i, N); const slots = $('.slots'), sl = $$('.slot'), ctl = $('.ctl'); UI.fit(slots, 1.6, 300, .7);
      ctl.innerHTML = mix.map(j => `<button class="tile st" data-j="${j}" aria-label="${st[j][0]}">${ART.tale(st[j][2])}</button>`).join(''); UI.fit(ctl, 1.6, 340, .8);
      const ask = () => k ? k === n - 1 ? ['What happens last?', 'आख़िर में क्या होगा?'] : ['What happens next?', 'उसके बाद क्या होगा?'] : ['Look at the pictures. What happens first?', 'तस्वीरें देखो। सबसे पहले क्या होगा?'], cur = () => $(`[data-j="${k}"]:not(.off)`, ctl);
      UI.ask(...ask(), cur());
      await new Promise(r => { ctl.onclick = async e => { const b = e.target.closest('.st'); if (!b || b.classList.contains('off')) return; const j = +b.dataset.j; if (j !== k) { first = false; X.hmm(); UI.zap(b, 'wig'); const l = ask(); UI.think(UI.tell('Hmm. Something happens before that. ' + (k === n - 1 ? l[0] : 'Think again.'), 'हम्म। उससे पहले कुछ होता है। फिर से सोचो।'), cur()); return; }
        b.classList.add('off'); sl[k].innerHTML = ART.tale(st[k][2]); sl[k].classList.add('in'); UI.zap(sl[k], 'hop'); X.pop(k * 5 + 5); const line = st[k]; k++; UI.last = null; UI.hint(null); if (k === n) ctl.onclick = null; UI.lock(); await UI.tell(line[0], line[1], true); UI.free(); if (k === n) return r(); if (k === n - 1) { UI.wait(350).then(() => { const z = cur(); if (z && ctl.onclick) z.click(); }); return; } UI.ask(...ask(), cur()); }; });
      L.grade('order', first, 1, 3); seen[ids[i]] = (seen[ids[i]] || 0) + 1; save(); ctl.innerHTML = ''; X.star(); await UI.tell('Now hear the whole story!', 'अब पूरी कहानी सुनो!', true);
      for (let j = 0; j < n; j++) { UI.zap(sl[j], 'glow'); await UI.tell(st[j][0], st[j][1], true); await UI.wait(150); }
      ctl.innerHTML = `<button class="big glow" id="told" aria-label="I told the story">${ART.pic('thumb')}</button>`; ctl.className = 'ctl one'; ctl.style = ''; UI.act('Now you tell the story! Then tap the thumb.', 'अब तुम कहानी सुनाओ! फिर अंगूठा दबाओ।', $('#told')); await new Promise(r => { $('#told').onclick = r; }); X.good(); const y = UI.yes(); await UI.tell(y[0], y[1], true); await UI.wait(200);
    } App.win('order');
  } };

  /* ---------- Rangoli maker: one line becomes sixteen ---------- */
  GAMES.rangoli = { zone: 'brain', pic: 'rangoli', bg: '#ffc4dc', en: 'Rangoli maker', hi: 'रंगोली बनाओ', free: true, async run() {
    const COL = ['#ff4f6d', '#ffc02e', '#46c768', '#3fa3ff', '#b57bff', '#ffffff']; let col = COL[0], any = 0, at = null;
    UI.show({ scene: 'room', cls: 'rangg', html: `<div class="floor"><canvas aria-label="Draw here"></canvas></div><div class="ctl pal">${COL.map((k, j) => `<button class="tile dab ${j ? '' : 'on'}" data-c="${k}" aria-label="colour ${j + 1}" style="--c:${k}"></button>`).join('')}<button class="tile wp" aria-label="Clean the floor">${ART.pic('wipe')}</button><button class="tile fin" aria-label="Done">${ART.pic('thumb')}</button></div>` });
    const fl = $('.floor'), cv = $('canvas'), g = cv.getContext('2d'), pal = $('.pal'); UI.fit(pal, 1, 96, .8); const Z = 900; cv.width = cv.height = Z;
    const clean = () => { g.fillStyle = '#6b2f3f'; g.fillRect(0, 0, Z, Z); g.fillStyle = '#ffffff2e'; for (let a = 0; a < 6; a++) for (let j = 0; j < (a ? a * 8 : 1); j++) { g.beginPath(); g.arc(Z / 2 + Math.cos(j * Math.PI / (a * 4 || 1)) * a * 74, Z / 2 + Math.sin(j * Math.PI / (a * 4 || 1)) * a * 74, 5, 0, 7); g.fill(); } any = 0; }; clean();
    const pos = e => { const q = cv.getBoundingClientRect(); return [(e.clientX - q.left) / q.width * Z - Z / 2, (e.clientY - q.top) / q.height * Z - Z / 2]; }, line = (a, b) => { g.strokeStyle = col; g.lineWidth = 17; g.lineCap = 'round'; for (let i = 0; i < 8; i++) for (const m of [1, -1]) { g.save(); g.translate(Z / 2, Z / 2); g.rotate(i * Math.PI / 4); g.scale(1, m); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0] + .01, b[1]); g.stroke(); g.restore(); } };
    cv.onpointerdown = e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } at = pos(e); line(at, at); any++; X.pop(any % 12 + 4); UI.last = null; UI.hint(null); }; cv.onpointermove = e => { if (!at) return; (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(z => { const b = pos(z); line(at, b); at = b; }); any++; }; cv.onpointerup = cv.onpointercancel = () => { at = null; };
    UI.act('Make a rangoli! Draw with your finger and see the magic.', 'रंगोली बनाओ! उँगली से बनाओ और जादू देखो।');
    await new Promise(r => { pal.onclick = e => { const b = e.target.closest('.tile'); if (!b) return; if (b.dataset.c) { col = b.dataset.c; $$('.dab', pal).forEach(x => x.classList.toggle('on', x === b)); X.tap(); return; } if (b.classList.contains('wp')) { X.whoosh(); clean(); return; } if (!any) { X.hmm(); UI.tell('Draw on the floor first. Use your finger!', 'पहले फ़र्श पर बनाओ। उँगली से!'); return; } pal.onclick = null; r(); }; });
    cv.style.pointerEvents = 'none'; UI.last = null; UI.hint(null); fl.classList.add('done'); X.party(); UI.party(); await UI.tell('What a beautiful rangoli! Show it to {mummy}.', 'कितनी सुंदर रंगोली! {mummy} को दिखाओ।', true); await UI.wait(1800); App.win('rangoli');
  } };

  /* ---------- My city: he builds it, and it stays ---------- */
  const THING = ['house', 'tree', 'school', 'shopb', 'swing', 'flower', 'car', 'bus', 'dog', 'cow'], NAME = { house: ['house', 'घर'], tree: ['tree', 'पेड़'], school: ['school', 'स्कूल'], shopb: ['shop', 'दुकान'], swing: ['swing', 'झूला'], flower: ['flower', 'फूल'], car: ['car', 'कार'], bus: ['bus', 'बस'], dog: ['dog', 'कुत्ता'], cow: ['cow', 'गाय'] }, W = 5, T = 4;
  GAMES.city = { zone: 'brain', pic: 'build', bg: '#a5e3b0', en: 'My city', hi: 'मेरा शहर', free: true, async run() {
    const s = S(); let m = Array.isArray(s.city) && s.city.length === W * T ? s.city : Array(W * T).fill(''); if (m.filter(x => !x).length < 10) m = Array(W * T).fill(''); s.city = m; let hold = 'house', goal = null;
    UI.show({ scene: 'park', cls: 'cityg', html: `<div class="land">${m.map((k, i) => `<button class="plot" data-i="${i}" aria-label="plot ${i + 1}"></button>`).join('')}</div><div class="ctl bin">${THING.map(k => `<button class="tile th ${k === hold ? 'on' : ''}" data-k="${k}" aria-label="${NAME[k][0]}">${ART.pic(k)}</button>`).join('')}</div><button class="big fin" hidden aria-label="Done">${ART.pic('thumb')}</button>` });
    const land = $('.land'), bin = $('.bin'), fin = $('.fin'), p = $$('.plot'); UI.fit(bin, 1, 110, .7); const draw = i => { p[i].innerHTML = m[i] ? ART.pic(m[i]) : ''; p[i].classList.toggle('has', !!m[i]); }; m.forEach((_, i) => draw(i));
    const count = k => m.filter(x => x === k).length, near = (a, b) => m.some((x, i) => x === a && [[i - 1, i % W > 0], [i + 1, i % W < W - 1], [i - W, i >= W], [i + W, i < W * (T - 1)]].some(([j, ok]) => ok && m[j] === b));
    const mk = t => { if (t === 0) { const k = pick(['tree', 'flower', 'house']), n = rnd(2, 4), from = count(k); return { k, say: [`Put ${word(n)} ${NAME[k][0]}s in your city.`, `अपने शहर में ${hword(n)} ${NAME[k][1]} लगाओ।`], ok: () => count(k) - from >= n }; } if (t === 1) { const [a, b] = pick([['swing', 'tree'], ['school', 'house'], ['dog', 'house'], ['shopb', 'school'], ['cow', 'tree']]); return { k: a, say: [`Put a ${NAME[a][0]} next to a ${NAME[b][0]}.`, `${NAME[b][1]} के पास ${NAME[a][1]} रखो।`], ok: i => m[i] && near(a, b) && (m[i] === a || m[i] === b) }; } const k = pick(['flower', 'tree', 'car']); return { k, say: [`Make a row of three ${NAME[k][0]}s.`, `तीन ${NAME[k][1]} एक लाइन में लगाओ।`], ok: () => m.some((x, i) => x === k && i % W < W - 2 && m[i + 1] === k && m[i + 2] === k) || m.some((x, i) => x === k && i < W * (T - 2) && m[i + W] === k && m[i + 2 * W] === k) }; };
    bin.onclick = e => { const b = e.target.closest('.th'); if (!b) return; hold = b.dataset.k; $$('.th', bin).forEach(x => x.classList.toggle('on', x === b)); X.tap(); V.stop(); say(Cap(NAME[hold][0]) + '.', NAME[hold][1] + '।'); };
    let put = () => { }; land.onclick = e => { const b = e.target.closest('.plot'); if (!b) return; const i = +b.dataset.i; if (m[i] === hold) { m[i] = ''; X.back(); } else { m[i] = hold; X.pop(i + 4); UI.zap(b, 'hop'); } draw(i); save(); put(i); };
    for (let i = 0; i < 3; i++) { UI.dots(i, 3); goal = mk(i); UI.act(goal.say[0], goal.say[1]); await new Promise(r => { put = j => { if (goal.ok(j)) { put = () => { }; r(); } }; }); X.star(); UI.last = null; const y = UI.yes(); await UI.tell(y[0], y[1], true); await UI.wait(200); }
    fin.hidden = false; UI.dots(3, 3); UI.act('Your city looks great! Build more, or tap the thumb.', 'तुम्हारा शहर बहुत सुंदर है! और बनाओ, या अंगूठा दबाओ।', fin); await new Promise(r => { fin.onclick = r; }); land.onclick = bin.onclick = null; UI.last = null; UI.party(); X.cheer(); await UI.tell('{Name}, this is your own city!', '{name}, यह तुम्हारा अपना शहर है!', true); await UI.wait(700); App.win('city');
  } };
})();

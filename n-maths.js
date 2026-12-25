/* Number games. Every one grows up to 50 by itself as he gets them right. */
(function () {
  'use strict';
  const { $, $$, rnd, pick, shuffle, word, hword, Cap, R: RULE, V, X, UI, L, save } = H, S = H.S;
  const num = (n, i) => ({ html: `<b class="n c${i % 6}">${n}</b>`, lab: String(n), n });
  /* three different answers: the right one and two near ones */
  const near = (n, lo, hi, step = 1, skip = []) => { const a = shuffle([n - step, n + step, n + 2 * step, n - 2 * step, n + 3 * step]).filter(k => k >= lo && k <= hi && !skip.includes(k)).slice(0, 2); return shuffle([n, ...a]); };

  /* ---------- Feed the monkey: count out a number ---------- */
  const R = [[1, 5], [6, 10], [11, 15], [16, 20], [21, 30], [31, 40], [41, 50]];
  const feed = (n, i) => new Promise(res => {
    const big = n > 10, org = !big && i % 2 === 1, it = org ? 'orange' : 'banana', en = org ? 'orange' : 'banana', hi = org ? 'संतरे' : 'केले', cap = big ? Math.min(50, Math.ceil((n + 3) / 10) * 10) : 10;
    const tens = n / 10 | 0, ones = n % 10, help = RULE.hand(), show = help && (S().run.monkey || 0) < 2, how = (S().seen.monkey || 0) < 4; let c = 0, first = true, busy = false;
    const mini = big ? Array(tens).fill(ART.pic('bunch', 'b10')).join('') + Array(ones).fill(ART.pic('banana')).join('') : Array(n).fill(ART.pic(it)).join('');
    UI.show({ scene: 'park', cls: 'feed', html: `<div class="who"><div class="actor mk">${ART.pic('monkey')}</div><div class="bub want"><b class="n">${n}</b><span class="mini" ${show ? '' : 'hidden'}>${mini}</span></div></div>
      <div class="tree ${big ? 'two' : ''}">${big ? `<button class="tile add" data-k="10" aria-label="ten bananas">${ART.pic('bunch')}<em>10</em></button><button class="tile add" data-k="1" aria-label="one banana">${ART.pic('banana')}<em>1</em></button>` : Array(Math.min(10, n + 3)).fill(0).map(() => `<button class="fruit" aria-label="${en}">${ART.pic(it)}</button>`).join('')}</div>
      <div class="tray">${UI.frames(cap)}</div><button class="big done" aria-label="Done">${ART.pic('thumb')}</button>` });
    UI.dots(i, UI.total); const tree = $('.tree'), tray = $('.tray'), done = $('.done'), cells = $$('i', tray), mk = $('.mk'); UI.fit(tree, 1, big ? 260 : 190); UI.fit(tray, 2.5);
    const nxt = () => c >= n ? done : big ? $(n - c >= 10 ? '[data-k="10"]' : '[data-k="1"]', tree) : $('.fruit:not(.gone)', tree);
    const put = k => { for (let j = 0; j < k; j++) { const q = cells[c + j]; q.innerHTML = ART.pic(it); q.style.setProperty('--d', j * .03 + 's'); q.className = 'on'; } c += k; X.pop(c); UI.count(c); if (c === n && help) { UI.last = [`That is ${word(n)}! Tap the thumb.`, `${hword(n)} हो गए! अंगूठे पर टैप करो।`]; UI.zap(done, 'glow'); } else UI.last = goal; UI.hint(nxt()); };
    const goal = [`The monkey wants ${word(n)} ${en}${n > 1 ? 's' : ''}.${big && show ? ` ${Cap(word(tens))} bunch${tens > 1 ? 'es' : ''} of ten${ones ? `, and ${word(ones)} more` : ''}.` : ''}${how ? ' Then tap the thumb.' : ''}`, `बंदर को ${hword(n)} ${n > 1 ? hi : org ? 'संतरा' : 'केला'} चाहिए।${big && show ? ` दस के ${hword(tens)} गुच्छे${ones ? `, और ${hword(ones)}` : ''}।` : ''}${how ? ' फिर अंगूठा दबाओ।' : ''}`];
    tree.onclick = e => { const b = e.target.closest('button'); if (!b || busy || b.classList.contains('gone')) return; if (big) { const k = +b.dataset.k; if (c + k > cap || (help && k === 1 && c >= n + 3)) { X.hmm(); UI.zap(b, 'wig'); if (help) { UI.hint(done); UI.point(done); } return; } UI.zap(b, 'press'); put(k); } else { b.classList.add('gone'); put(1); } };
    tray.onclick = e => { const q = e.target.closest('i.on'); if (q && !busy) { UI.zap(q, 'hop'); X.pop(+q.dataset.n); UI.count(+q.dataset.n); } }; // touch and count
    done.onclick = async () => {
      if (busy) return; if (c === n) { UI.lock(); UI.last = null; UI.hint(null); mk.classList.add('munch'); X.good(); cells.forEach((q, j) => { q.style.setProperty('--d', j * (big ? .02 : .09) + 's'); if (j < n) q.classList.add('eaten'); }); L.grade('monkey', first, 6); const y = UI.yes(); await UI.tell(`Yum yum! ${Cap(word(n))} ${en}${n > 1 ? 's' : ''}! ${y[0]}`, y[1], true); await UI.wait(400); return res(); }
      first = false; X.hmm(); if (help) $('.mini').hidden = false;
      if (!help) { // no hints: he hears what he gave and what was asked, thinks, and counts again
        UI.last = goal; if (c < n) { UI.think(UI.tell(c ? `You gave ${word(c)}. The monkey wants ${word(n)}. Think again.` : 'The monkey is hungry! Tap the fruit first.', c ? `तुमने ${hword(c)} दिए। बंदर को ${hword(n)} चाहिए। फिर से सोचो।` : 'बंदर भूखा है! पहले फल पर टैप करो।'), nxt()); return; }
        busy = true; const keepTens = big && c >= tens * 10 ? tens * 10 : 0, was = c; const t = UI.tell(`You gave ${word(was)}. The monkey wants ${word(n)}. Let’s count again.`, `तुमने ${hword(was)} दिए। बंदर को ${hword(n)} चाहिए। चलो फिर से गिनें।`);
        for (let j = c - 1; j >= keepTens; j--) { await UI.wait(c - keepTens > 6 ? 45 : 150); cells[j].className = ''; cells[j].innerHTML = ''; if (!big) { const g = $$('.fruit.gone', tree); if (g.length) g[g.length - 1].classList.remove('gone'); } } X.back(); c = keepTens; busy = false; UI.think(t, nxt()); return;
      }
      if (c < n) { UI.tell(c ? `You gave ${word(c)}. The monkey wants ${word(n)}. ${Cap(word(n - c))} more!` : 'The monkey is hungry! Tap the fruit first.', c ? `तुमने ${hword(c)} दिए। बंदर को ${hword(n)} चाहिए। ${hword(n - c)} और!` : 'बंदर भूखा है! पहले फल पर टैप करो।'); UI.hint(nxt()); UI.point(nxt()); return; }
      busy = true; const x = c - n; UI.tell(`That is ${word(c)}. ${Cap(word(x))} too many. They hop back!`, `ये ${hword(c)} हैं। ${hword(x)} ज़्यादा हैं। वे वापस कूद रहे हैं!`);
      for (let j = c - 1; j >= n; j--) { await UI.wait(x > 4 ? 90 : 260); cells[j].className = ''; cells[j].innerHTML = ''; X.back(); if (!big) { const g = $$('.fruit.gone', tree); if (g.length) g[g.length - 1].classList.remove('gone'); } } c = n; busy = false; UI.last = [`Now it is ${word(n)}! Tap the thumb.`, `अब ${hword(n)} हो गए! अंगूठे पर टैप करो।`]; UI.zap(done, 'glow'); UI.hint(done); UI.point(done);
    };
    UI.ask(goal[0], goal[1], nxt(), !S().seen.monkey); S().seen.monkey = (+S().seen.monkey || 0) + 1;
  });
  /* the monkey eats some: how many are left? The same picture tells the sum */
  const left = (n, i) => new Promise(async res => {
    const it = pick(['banana', 'orange', 'mango']), k = rnd(1, Math.min(4, n - 1)), ans = n - k; UI.show({ scene: 'park', cls: 'ask leftg', html: `<div class="tile card top"><div class="lrow">${Array(n).fill(0).map(() => `<i>${ART.pic(it)}</i>`).join('')}</div><span class="mky">${ART.pic('monkey')}</span></div><div class="ctl"></div>` }); UI.dots(i, UI.total); const f = $$('.lrow i'), nm = DATA.en(it), hn = { banana: 'केले', orange: 'संतरे', mango: 'आम' }[it]; UI.fit($('.lrow'), 1, 110, .6);
    UI.lock(); await UI.tell(`Here are ${word(n)} ${nm}${nm === 'mango' ? 'e' : ''}s.`, `ये ${hword(n)} ${hn} हैं।`, true); UI.zap($('.mky'), 'hop'); for (let j = n - 1; j >= ans; j--) { f[j].classList.add('eaten2'); X.pop(j + 3); await UI.wait(330); } UI.free(); const q = [`The monkey ate ${word(k)}. How many are left?`, `बंदर ने ${hword(k)} खा लिए। अब कितने बचे?`];
    const ok = await UI.quiz($('.ctl'), near(ans, 0, 10).map((v, j) => ({ ...num(v, j), ok: v === ans })), { max: 200, ready: el => UI.ask(q[0], q[1], el), wrong: () => UI.tell('Count the ones that are left.', 'जो बचे हैं, उन्हें गिनो।') });
    L.grade('monkey', ok, 6); UI.last = null; const y = UI.yes(); for (let j = 0; j < ans; j++) { UI.zap(f[j], 'hop'); X.pop(j + 1); await UI.count(j + 1); } await UI.tell(`${Cap(word(ans))} left! ${y[0]}`, `${hword(ans)} बचे! ${y[1]}`, true); await UI.wait(300); res();
  });
  GAMES.monkey = { zone: 'num', pic: 'monkey', bg: '#8fdc85', en: 'Feed the monkey', hi: 'बंदर को खिलाओ', async run() { let prev = 0; UI.total = L.lv('monkey') > 3 ? 3 : 4; for (let i = 0; i < UI.total; i++) { const [a, b] = R[L.lv('monkey')]; let n; do n = rnd(a, b); while (n === prev); prev = n; if (i % 2 && (b > 5 || i === 3) && b <= 20) await left(rnd(3, 5 + Math.min(4, L.lv('monkey') * 2)), i); else await feed(n, i); } App.win('monkey'); } };

  /* ---------- Cricket with Papa: add the runs. The score is kept from day to day, up to fifty. ---------- */
  const RUN = [[1, 1, 2], [1, 2, 3], [1, 2, 3, 4], [1, 2, 3, 4, 6]];
  GAMES.cricket = { zone: 'num', pic: 'cball', bg: '#7cc7ff', en: 'Cricket with {papaFull}', hi: '{papaFull} के साथ क्रिकेट', async run() {
    const s = S(), N = 5;
    UI.show({ scene: 'ground', cls: 'cricket', html: `<div class="pitch"><div class="bowl">${ART.bowler()}</div><div class="stm">${ART.pic('stumps')}</div><div class="bt">${ART.hero(s.hero, 'stand')}<div class="bat">${ART.pic('bat')}</div></div><div class="ballx">${ART.pic('cball')}</div><div class="shot" aria-hidden="true"></div></div><div class="board"><div class="sum"></div><div class="balls"></div></div><div class="ctl"></div>` });
    const pitch = $('.pitch'), sum = $('.sum'), balls = $('.balls'), ctl = $('.ctl'), shot = $('.shot');
    const paint = (sc, add) => { const cap = Math.max(10, Math.ceil((sc + add) / 10) * 10); balls.innerHTML = UI.frames(cap); UI.fit(balls, 2.5, 420); $$('i', balls).forEach((q, j) => { if (j < sc + add) { q.className = j < sc ? 'on' : 'on new'; q.innerHTML = ART.pic('cball'); } }); };
    balls.onclick = e => { const q = e.target.closest('i.on'); if (q) { UI.zap(q, 'hop'); X.pop(+q.dataset.n); UI.count(+q.dataset.n); } };
    for (let b = 0; b < N; b++) {
      const lv = L.lv('cricket'), sc = s.score, left = (Math.floor(sc / 10) + 1) * 10 - sc, runs = Math.min(pick(RUN[lv]), lv > 2 ? 50 - sc : left), tot = sc + runs;
      UI.dots(b, N); stageFree(); sum.innerHTML = `<b>${sc}</b><small>runs</small>`; paint(sc, 0); shot.className = 'shot'; pitch.className = 'pitch';
      ctl.innerHTML = `<button class="big hit" aria-label="Hit the ball">${ART.pic('bat')}</button>`; ctl.className = 'ctl one'; ctl.style = '';
      UI.act(b ? 'Next ball! Tap the bat.' : '{papa} is bowling. Tap the bat!', b ? 'अगली गेंद! बल्ले पर टैप करो।' : '{papa} गेंद डाल रहे हैं। बल्ले पर टैप करो!', $('.hit'), !s.seen.cricket); s.seen.cricket = 1;
      await new Promise(r => { $('.hit').onclick = r; }); UI.lock(); UI.last = null; UI.hint(null); V.stop(); pitch.classList.add('go'); X.whoosh(); await UI.wait(820); X.bat(); pitch.classList.add('smash'); shot.innerHTML = `<b>${runs}</b>`; UI.zap(shot, 'pop'); if (runs > 3) X.cheer();
      await UI.tell(runs === 6 ? 'Six! Out of the ground!' : runs === 4 ? 'Four! What a shot!' : `${Cap(word(runs))} run${runs > 1 ? 's' : ''}!`, runs === 6 ? 'छक्का! मैदान के बाहर!' : runs === 4 ? 'चौका! क्या शॉट है!' : `${hword(runs)} रन!`, true);
      sum.innerHTML = `<b>${sc}</b><i>+</i><b class="nw">${runs}</b><i>=</i><b class="q">?</b>`; paint(sc, runs); UI.free();
      const q = sc ? [`${Cap(word(sc))}, and ${word(runs)} more. How many now?`, `${hword(sc)} थे, ${hword(runs)} और आए। अब कितने हैं?`] : ['Count the balls. How many runs?', 'गेंदें गिनो। कितने रन हुए?'];
      let k = 0, live = true; const on = async () => { if (!live) return; const my = ++k; UI.last = q; for (let j = sc + 1; j <= tot; j++) { await UI.wait(j === sc + 1 ? 100 : 760); if (my !== k) return; const c = $(`i[data-n="${j}"]`, balls); if (!c) return; UI.zap(c, 'hop'); X.pop(j); UI.count(j); } };
      ctl.className = 'ctl'; const p = UI.quiz(ctl, near(tot, 1, 50).map((n, i) => ({ ...num(n, i), ok: n === tot })), { max: 200, ready: el => { UI.ask(q[0], q[1], el); }, wrong: async () => { UI.last = q; if (!RULE.hand()) return UI.tell('Not that one. Count the balls again.', 'यह नहीं। गेंदें फिर से गिनो।'); await UI.tell(sc ? `Let’s count on from ${word(sc)}.` : 'Let’s count together.', sc ? `चलो ${hword(sc)} से आगे गिनें।` : 'चलो साथ में गिनें।'); on(); } });
      const ok = await p; k++; live = false; L.grade('cricket', ok, 3, 5); s.score = tot; save(); sum.innerHTML = `<b>${sc}</b><i>+</i><b class="nw">${runs}</b><i>=</i><b class="ok">${tot}</b>`; if (!ok && !RULE.hand()) { UI.last = null; await UI.tell(sc ? `Look. ${Cap(word(sc))}, then...` : 'Look. Let’s count.', sc ? `देखो। ${hword(sc)}, फिर...` : 'देखो। चलो गिनें।', true); for (let j = sc + 1; j <= tot; j++) { const c = $(`i[data-n="${j}"]`, balls); UI.zap(c, 'hop'); X.pop(j); await UI.count(j); await UI.wait(120); } } /* the how comes after his answer, not before it */
      if (tot >= 50) { s.fifty++; s.score = 0; save(); UI.party(); X.cheer(); await UI.tell('Fifty! A half-century! Raise your bat, champion!', 'पचास! अर्धशतक! बल्ला उठाओ, चैंपियन!', true); await UI.wait(900); }
      else if (tot % 10 === 0 || Math.floor(tot / 10) > Math.floor(sc / 10)) { shot.innerHTML = ART.pic('trophy'); UI.zap(shot, 'pop'); X.party(); await UI.tell(`${Cap(word(tot))} runs! The crowd is cheering!`, `${hword(tot)} रन! सब तालियाँ बजा रहे हैं!`, true); await UI.wait(300); }
      else { const y = UI.yes(); await UI.tell(`${Cap(word(tot))}! ${y[0]}`, y[1], true); await UI.wait(200); }
    }
    App.win('cricket');
  } };
  const stageFree = () => UI.free();

  /* ---------- Rocket countdown: numbers backwards ---------- */
  const TOP = [5, 10, 20, 30, 40, 50], down = (a, b) => { const r = []; for (let i = a; i >= b; i--) r.push(i); return r; };
  const legs = t => { if (t <= 10) return [down(t, 1)]; if (t === 20) return [down(20, 11), down(10, 1)]; const j = []; for (let k = t - 10; k >= 10; k -= 10) j.push(k); return [down(t, t - 9), j, down(9, 1)]; };
  GAMES.rocket = { zone: 'num', pic: 'rocket', bg: '#8f7bff', en: 'Rocket countdown', hi: 'रॉकेट की उल्टी गिनती', async run() {
    const s = S(), lv = L.lv('rocket'), N = [3, 2, 1, 1, 1, 1][lv];
    for (let i = 0; i < N; i++) {
      const plan = legs(TOP[lv]), all = plan.flat(); let done = 0, miss = 0;
      UI.show({ scene: 'space', cls: 'rocketg', html: `<div class="pad"><div class="seq"></div><div class="ship">${ART.pic('rocket')}</div><div class="tank"><i></i></div></div><div class="nums"></div>` }); UI.dots(i, N);
      const box = $('.nums'), seq = $('.seq'), ship = $('.ship'), tank = $('.tank i');
      const strip = () => { const a = all.slice(Math.max(0, done - 3), done); seq.innerHTML = a.map(n => `<b>${n}</b>`).join('') + '<b class="q">?</b>'; };
      for (let g = 0; g < plan.length; g++) {
        const leg = plan[g]; box.innerHTML = shuffle(leg).map((n, j) => `<button class="tile ball c${n % 6}" data-n="${n}" aria-label="${n}"><b>${n}</b></button>`).join(''); UI.fit(box, 1, 190); strip();
        const at = () => $(`[data-n="${all[done]}"]`, box), jump = plan.length === 3 && g === 1;
        const line = () => !RULE.hand() ? done ? [`${Cap(word(all[done - 1]))}. What is ${jump ? 'ten' : 'one'} less?`, `${hword(all[done - 1])}। इससे ${jump ? 'दस' : 'एक'} कम क्या है?`] : [`Count down from ${word(all[0])}! Tap the numbers.`, `${hword(all[0])} से उल्टी गिनती! नंबरों पर टैप करो।`] : jump ? [`Big jumps! Count back in tens. Tap ${word(all[done])}.`, `बड़ी छलाँग! दस-दस घटाओ। ${hword(all[done])} पर टैप करो।`] : done ? [`After ${word(all[done - 1])} comes ${word(all[done])}. Tap ${word(all[done])}.`, `${hword(all[done - 1])} के बाद ${hword(all[done])}। ${hword(all[done])} पर टैप करो।`] : [`Count down from ${word(all[0])}! Tap ${word(all[0])}.`, `${hword(all[0])} से उल्टी गिनती! ${hword(all[0])} पर टैप करो।`];
        const l0 = line(); UI.ask(l0[0], l0[1], at(), !s.seen.rocket); s.seen.rocket = 1;
        await new Promise(r => { box.onclick = async e => {
          const b = e.target.closest('.tile'); if (!b || b.classList.contains('off')) return; const n = +b.dataset.n;
          if (n !== all[done]) { miss++; X.hmm(); UI.zap(b, 'wig'); if (!RULE.hand()) { UI.think(UI.tell(done ? `That is ${word(n)}. What is ${jump ? 'ten' : 'one'} less than ${word(all[done - 1])}?` : `That is ${word(n)}. We start from ${word(all[0])}.`, done ? `यह ${hword(n)} है। ${hword(all[done - 1])} से ${jump ? 'दस' : 'एक'} कम क्या है?` : `यह ${hword(n)} है। हम ${hword(all[0])} से शुरू करते हैं।`), at()); return; } UI.tell(`That is ${word(n)}. ${done ? `What comes after ${word(all[done - 1])}? ` : ''}Find ${word(all[done])}.`, `यह ${hword(n)} है। ${hword(all[done])} ढूँढो।`); if (miss % 2 === 0) UI.point(at()); return; }
          b.classList.add('off'); done++; X.pop(24 - done); UI.zap(ship, 'shake'); tank.style.height = done / all.length * 100 + '%'; strip();
          if (done === all.length || !leg.includes(all[done])) { box.onclick = null; await UI.count(n); if (b.isConnected) r(); return; }
          const l = line(); UI.last = l; UI.cap(l[0], l[1]); UI.hint(at()); UI.count(n).then(v => { if (v && lv < 1 && RULE.hand() && b.isConnected) V.speak(word(all[done]) + '?', 'en', 1.1); });
        }; });
      }
      seq.innerHTML = '<b class="q">0</b>'; box.className = 'nums one'; box.style = ''; box.innerHTML = `<button class="big red" aria-label="Blast off">${ART.pic('rocket')}</button>`;
      UI.act('Zero! Press the red button!', 'शून्य! लाल बटन दबाओ!', $('.red'), true); await new Promise(r => { $('.red').onclick = r; });
      UI.lock(); UI.last = null; UI.hint(null); X.rocket(); $('.pad').classList.add('fly'); L.grade('rocket', miss < 3, 5, lv ? 2 : 3); UI.cap('Blast off!', 'उड़ चला!'); V.say('Blast off!', 'उड़ चला!'); await UI.wait(2700);
    }
    App.win('rocket');
  } };

  /* ---------- Metro numbers: which coach number is missing ---------- */
  const MR = [[1, 5], [1, 10], [11, 20], [21, 30], [31, 40], [41, 50], [10, 50]];
  GAMES.metro = { zone: 'num', pic: 'metro', bg: '#ffd27a', en: 'Metro numbers', hi: 'मेट्रो के नंबर', async run() {
    const s = S(), N = 5; let prev = 0;
    UI.show({ scene: 'metro', cls: 'metrog', html: '<div class="track"><div class="train"></div></div><div class="ctl"></div>' }); const tr = $('.train'), ctl = $('.ctl');
    for (let i = 0; i < N; i++) {
      const lv = L.lv('metro'), t10 = lv === 6 && i % 2 === 0, [a, b] = t10 ? [10, 50] : lv === 6 ? [1, 50] : MR[lv], st = t10 ? 10 : 1; let from; do from = t10 ? pick([10, 20]) : rnd(a, b - 3); while (from === prev && !t10 && lv); prev = from;
      const n = [0, 1, 2, 3].map(k => from + k * st), gap = lv ? rnd(i ? 0 : 1, 3) : rnd(2, 3), ans = n[gap]; UI.dots(i, N); UI.free(); ctl.innerHTML = '';
      tr.className = 'train'; tr.innerHTML = `<div class="eng">${ART.pic('engine')}</div>` + n.map((k, j) => UI.coach(j === gap ? '?' : k, j === gap ? 'gap' : '', `data-n="${k}" aria-label="${j === gap ? 'missing number' : k}"`, 'button')).join(''); X.whoosh(); UI.zap(tr, 'come');
      tr.onclick = e => { const c = e.target.closest('.coach'); if (!c) return; UI.zap(c, 'hop'); if (c.classList.contains('gap')) { X.tap(); return; } X.pop(+c.dataset.n); UI.count(+c.dataset.n); };
      const list = n.map((k, j) => j === gap ? '♪' : word(k)).join(', '), q = [`${Cap(list)}. Which number is missing?`, 'कौन सा नंबर गायब है?'];
      const ok = await UI.quiz(ctl, near(ans, 1, 50, st, n.filter(k => k !== ans)).map((k, j) => ({ ...num(k, j), ok: k === ans })), { max: 200, ready: el => UI.ask(i ? q[0] : `${s.seen.metro ? '' : 'The metro is here! '}${q[0]}`, q[1], el, !s.seen.metro), wrong: t => UI.tell(gap ? `That is ${word(t.n)}. What comes after ${word(ans - st)}?` : `That is ${word(t.n)}. What comes before ${word(ans + st)}?`, gap ? `यह ${hword(t.n)} है। ${hword(ans - st)} के बाद क्या आता है?` : `यह ${hword(t.n)} है। ${hword(ans + st)} से पहले क्या आता है?`) });
      s.seen.metro = 1; L.grade('metro', ok, 6, 5); const g = $('.gap', tr); g.classList.remove('gap'); g.classList.add('full'); $('b', g).textContent = ans; UI.last = null;
      await UI.tell(n.map(word).join(', ') + '!', '', true); X.horn(); UI.tell(i === N - 1 ? 'Well done, metro driver!' : 'Doors are closing. Stand behind the yellow line!', i === N - 1 ? 'शाबाश, मेट्रो ड्राइवर!' : 'दरवाज़े बंद हो रहे हैं। पीली लाइन के पीछे रहो!', true); await UI.wait(500); tr.classList.add('leave'); await UI.wait(1500);
    }
    App.win('metro');
  } };
})();

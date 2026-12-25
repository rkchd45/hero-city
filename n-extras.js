/* Picking a hero, Mithu's picture stories, stickers, bedtime, and everything for Papa behind the lock */
(function () {
  'use strict';
  const { $, $$, rnd, pick, shuffle, Cap, F, FAM, HERO, R, V, X, UI, L, save, today, clean, nap, EAR, hiName, toHindi } = H, S = H.S, D = DATA, home = () => App.home(), LINK = (window.FAMILY || {}).link || '', WEB = LINK ? `<a class="play lk" href="https://${LINK}/" target="_blank" rel="noopener">Open the web version</a>` : '';

  /* ---------- Pick a hero: one tap, and off he goes ---------- */
  App.hero = () => {
    const h = S().hero, k = UI.run + 1; UI.back = home; let done = false;
    UI.show({ scene: 'city', cls: 'pick', html: HERO.map((n, i) => `<button class="tile hc ${h.made && h.k === i ? 'mine' : ''}" data-i="${i}" aria-label="${n[0]}">${ART.hero({ k: i }, 'stand')}<b>${n[0]}</b></button>`).join('') }); UI.fit(UI.stage, .74, 380, .8); const cards = $$('.hc');
    UI.stage.onclick = async e => {
      const b = e.target.closest('.hc'); if (!b || done) return; done = true; const i = +b.dataset.i, n = HERO[i]; h.k = i; h.made = 1; save(); UI.lock(); UI.last = null; UI.hint(null); V.stop(); UI.stage.classList.add('chosen'); b.classList.add('me'); X.party(); UI.party();
      await UI.tell(`${clean(S().name) ? '{name}, you' : 'You'} are ${n[0]}! ${n[2]}!`, `${clean(S().name) ? '{name}, तुम' : 'तुम'} हो ${n[1]}! ${n[3]}!`, true); await UI.wait(400); App.home();
    };
    /* he cannot read yet, so every hero says his own name until one is picked */
    UI.act('Pick your hero! One tap.', 'अपना हीरो चुनो! बस एक टैप।', cards[h.k] || cards[0]).then(async v => { if (!v) return; const t = V.tok; for (let i = 0; i < 6 && !done && k === UI.run && t === V.tok; i++) { UI.zap(cards[i], 'hop'); if (!await V.speak(HERO[i][0], 'en', 1.05)) return; await nap(120); } });
  };

  /* ---------- Mithu: hear the question, watch the answer in three pictures, then one small question back ---------- */
  const TNG = () => `<div class="tng" role="group" aria-label="Language">${[['hi', 'हिंदी'], ['both', 'हिं + En'], ['en', 'English']].map(([k, t]) => `<button data-l="${k}" class="${S().tongue === k ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  /* Hindi first so he follows it, then the same thing in easy English */
  const tell = async (en, hi, who = 'bird') => { V.stop(); const t = V.tok, g = S().tongue, bird = $('.bird'); en = F(en); hi = F(hi || '', 1); if (bird) bird.classList.add('talking'); let ok = true; if (g !== 'en' && hi) ok = await V.speak(hi, 'hi', 1, who); if (ok && g === 'both') { await nap(380); ok = t === V.tok; } if (ok && (g !== 'hi' || !hi)) ok = await V.speak(en, 'en', 1, who); if (bird && t === V.tok) bird.classList.remove('talking'); return ok && t === V.tok; };
  const words = (en, hi, cls = '') => { const g = S().tongue; return `<div class="wds ${cls}">${g !== 'en' ? `<b lang="hi">${F(hi, 1)}</b>` : ''}${g === 'en' ? `<b>${F(en)}</b>` : g === 'both' ? `<span>${F(en)}</span>` : ''}</div>`; };
  const say2 = (en, hi) => { en = F(en); hi = F(hi, 1); UI.last = [en, hi]; UI.cap(en, hi, S().tongue !== 'en'); };

  App.mithu = () => {
    const s = S(); UI.back = home; s.tongue = s.tongue || (s.lang === 'en' ? 'en' : 'both');
    UI.show({ scene: 'park', who: 'bird', cls: 'mithu', html: `<div class="bird">${ART.pic('parrot')}${TNG()}</div><div class="asks">${MITHU.map(t => `<button class="tile tp" data-k="${t.k}" aria-label="${t.en}">${ART.pic(t.pic)}<span>${s.tongue === 'en' ? t.en : t.hi}</span><i class="pips">${t.q.map(q => `<u class="${s.tales[q.id] ? 'on' : ''}"></u>`).join('')}</i></button>`).join('')}</div>` }); UI.fit($('.asks'), .92, 330, .8);
    $('.tng').onclick = e => { const b = e.target.closest('button'); if (!b) return; X.tap(); s.tongue = b.dataset.l; save(); App.mithu(); }; $('.bird > .pic').onclick = () => { X.tap(); UI.zap($('.bird'), 'hop'); hello(); };
    $('.asks').onclick = e => { const b = e.target.closest('.tp'); if (!b) return; X.good(); const t = MITHU.find(x => x.k === b.dataset.k); ask(t, next(t, -1)); };
    const hello = () => { say2('{Name}, what do you want to know? Tap a picture!', '{name}, क्या जानना है? तस्वीर पर टैप करो!'); UI.hint($('.tp')); tell('{Name}, what do you want to know? Tap a picture!', '{name}, क्या जानना है? तस्वीर पर टैप करो!'); }; hello();
  };
  /* the next question of a topic he has not heard yet */
  const next = (t, i) => { const n = t.q.length, s = S(); for (let j = 1; j <= n; j++) if (!s.tales[t.q[(i + j + n) % n].id]) return (i + j + n) % n; return (i + 1) % n; };

  /* one question at a time, spoken aloud, so he knows exactly what he is asking */
  const ask = (t, i) => {
    const s = S(), q = t.q[i], n = t.q.length; UI.back = App.mithu;
    UI.show({ scene: 'park', who: 'bird', cls: 'askq', html: `<div class="picbox"><button class="tile qpic" aria-label="${F(q.q[0])}">${ART.tale(q.pic)}</button></div>${words(q.q[0], q.q[1])}<div class="row"><button class="rb" id="qprev" aria-label="Another question">${ART.pic('prev')}</button><button class="big go" id="qask" aria-label="Ask Mithu">${ART.pic('parrot')}${ART.pic('q')}</button><button class="rb" id="qnext" aria-label="Another question">${ART.pic('next')}</button></div>` }); UI.fit($('.picbox'), 1.6); UI.dots(i, n); say2(q.q[0], q.q[1]);
    const go = () => { X.good(); story(t, i); }; $('.qpic').onclick = go; $('#qask').onclick = go; $('#qprev').onclick = () => { X.tap(); ask(t, (i + n - 1) % n); }; $('#qnext').onclick = () => { X.tap(); ask(t, (i + 1) % n); }; UI.hint($('#qask'));
    tell(q.q[0], q.q[1], 'kid').then(ok => { if (ok && (s.seen.mq = (s.seen.mq || 0) + 1) < 4) tell('Tap the parrot to ask. Tap the arrow for another question.', 'पूछने के लिए तोते पर टैप करो। दूसरे सवाल के लिए तीर पर।'); });
  };

  const story = async (t, i) => {
    const q = t.q[i], k = UI.run + 1; UI.back = () => ask(t, i); UI.show({ scene: 'park', who: 'bird', cls: 'story', html: `<div class="picbox"><button class="tile spic" aria-label="Hear it again"></button></div><div class="tellrow"><div class="bird">${ART.pic('parrot')}</div><div class="bub"></div></div>` }); UI.fit($('.picbox'), 1.6); const live = () => k === UI.run, pic = $('.spic'), bub = $('.bub');
    for (let j = 0; j < q.s.length; j++) {
      const [en, hi, sp] = q.s[j]; UI.dots(j, q.s.length); pic.innerHTML = ART.tale(sp); UI.zap(pic, 'turnpage'); bub.innerHTML = words(en, hi); say2(en, hi); let again = false; pic.onclick = () => { X.tap(); again = true; V.stop(); };
      do { again = false; await tell(en, hi); if (!live()) return; while (V.busy() && live()) await nap(250); if (!live()) return; } while (again); /* the ear button may speak in between: wait for it */
      await UI.wait(650);
    }
    check(t, i);
  };

  /* a small question back, so he (and Papa) can tell that he understood */
  const check = async (t, i) => {
    const s = S(), q = t.q[i], [en, hi, ...o] = q.c, its = shuffle(o).map(a => ({ html: ART.pic(a[0]) + `<span class="ln">${s.tongue === 'en' ? F(a[1]) : F(a[2], 1)}</span>`, lab: F(a[1]), cls: 'sayit', ok: !!a[3], a })); UI.back = () => ask(t, i);
    UI.show({ scene: 'park', who: 'bird', cls: 'mcheck', html: `<div class="tellrow"><div class="bird">${ART.pic('parrot')}</div><div class="bub">${words(en, hi)}</div></div><div class="ctl"></div>` }); say2(en, hi); const k = UI.run;
    await UI.quiz($('.ctl'), its, { max: 330, ready: (el, b) => UI.think((async () => { if (!await tell(en, hi)) return; for (let j = 0; j < its.length; j++) { if (k !== UI.run) return; UI.zap(b[j], 'hop'); if (!await tell(its[j].a[1], its[j].a[2])) return; } })(), el), wrong: () => tell('Hmm, not that one. Think again.', 'हम्म, यह नहीं। फिर से सोचो।') });
    s.tales[q.id] = (s.tales[q.id] || 0) + 1; s.stars += 1; save(); X.star(); UI.last = null; say2('Now you know! Tell {papa} too.', 'अब तुम जान गए! {papa} को भी बताना।'); UI.last = null; await tell('Yes! Now you know. Tell {papa} too!', 'हाँ! अब तुम जान गए। {papa} को भी बताना!'); if (k !== UI.run) return; await UI.wait(500); const left = t.q.some(x => !s.tales[x.id]); left ? ask(t, next(t, i)) : App.mithu();
  };

  /* ---------- stickers ---------- */
  App.album = nw => {
    const s = S(); UI.back = home; UI.show({ scene: 'room', cls: 'album', html: `<div class="book">${D.stickers.map(k => `<button class="stk ${s.stick.includes(k) ? 'got' : ''} ${k === nw ? 'new' : ''}" data-k="${k}" aria-label="${s.stick.includes(k) ? D.en(k) : 'not yet'}">${ART.pic(k)}</button>`).join('')}</div>` }); UI.fit($('.book'), 1, 150, .7);
    $('.book').onclick = e => { const b = e.target.closest('.stk'); if (!b) return; UI.zap(b, 'hop'); if (b.classList.contains('got')) { X.star(); V.say(Cap(D.en(b.dataset.k)) + '!', D.hi(b.dataset.k) + '!'); } else { X.back(); V.say('Not yet. Finish the path to win it!', 'अभी नहीं। रास्ता पूरा करो और जीतो!'); } };
    const n = s.stick.length; UI.tell(nw ? 'Your new sticker is here!' : n ? `You have ${H.word(n)} sticker${n > 1 ? 's' : ''}!` : 'Finish the path to win your first sticker!', nw ? 'तुम्हारा नया स्टिकर यहाँ है!' : n ? `तुम्हारे पास ${H.hword(n)} स्टिकर हैं!` : 'पहला स्टिकर जीतने के लिए रास्ता पूरा करो!', true);
  };
  App.gift = async () => {
    const s = S(), left = D.stickers.filter(k => !s.stick.includes(k)), k = pick(left.length ? left : D.stickers); UI.back = home; today().gift = 1; if (!s.stick.includes(k)) s.stick.push(k); s.stars += 5; save();
    UI.show({ scene: 'night', cls: 'giftg', html: `<button class="box" aria-label="Open the gift">${ART.pic('gift')}</button>` }); const b = $('.box'); let c = 0; UI.act('{Name}, you finished the whole path! Tap the gift three times.', '{name}, तुमने पूरा रास्ता पूरा किया! तोहफ़े पर तीन बार टैप करो।', b, true);
    await new Promise(r => { b.onclick = () => { c++; UI.zap(b, 'shake'); X.pop(c * 6); if (c === 3) { b.onclick = null; r(); } }; }); UI.last = null; UI.hint(null); b.classList.add('open'); b.innerHTML = ART.pic(k); UI.party(); await UI.tell(`You got a ${D.en(k)} sticker!`.replace(/a (?=[aeioAEIO])/, 'an '), `तुम्हें ${D.hi(k)} का स्टिकर मिला!`, true); await UI.wait(700); App.album(k);
  };

  /* ---------- play time is over for today ---------- */
  App.over = () => { const s = S(); return s.mins > 0 && today().sec >= (s.mins + (today().more || 0)) * 60; };
  App.sleep = () => {
    const m = D.bye[(new Date().getDate()) % D.bye.length]; UI.show({ scene: 'night', cls: 'bye', bar: false, html: `<div class="zz">${ART.pic('parrot')}${ART.pic('sleep')}</div><div class="card2"><p class="line">${F(m[0])}</p><p class="line2" lang="hi">${F(m[1], 1)}</p></div><div class="row"><button class="rb" id="bsay" aria-label="Say it again">${ART.pic('ear')}</button><button class="rb" id="bpapa" aria-label="For ${FAM().papa}">${ART.pic('lock')}</button></div>` });
    const say = () => V.help(F(`Mithu is sleepy. We played so well today! Now, a mission for you. ${m[0]} See you tomorrow!`), F(`मिट्ठू को नींद आ रही है। आज हम बहुत अच्छा खेले! अब तुम्हारा काम। ${m[1]} कल मिलते हैं!`, 1)); say(); $('#bsay').onclick = say; $('#bpapa').onclick = () => App.gate(App.papa, App.sleep);
  };

  /* ---------- a lock only a grown-up can open ---------- */
  App.gate = (ok, no) => {
    const a = rnd(6, 9), b = rnd(12, 19); let t = ''; V.stop(); UI.back = no || home; UI.show({ scene: 'room', cls: 'gate', html: `<div class="sheet"><h2>For ${FAM().papa} and ${FAM().mummy}</h2><p class="sum">${a} × ${b} = <b id="ans">?</b></p><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, 'OK'].map(k => `<button class="key" data-k="${k}">${k}</button>`).join('')}</div></div>` }); UI.cap('Grown-ups only', 'सिर्फ़ बड़ों के लिए', true);
    $('.keys').onclick = e => { const k = e.target.dataset.k; if (!k) return; X.tap(); if (k === '⌫') t = t.slice(0, -1); else if (k === 'OK') { if (+t === a * b) return ok(); t = ''; X.hmm(); } else if (t.length < 3) t += k; $('#ans').textContent = t || '?'; if (+t === a * b) ok(); };
  };

  /* the same lock, but laid over a game, so the game is still there afterwards. Resolves 'ok', 'free' or ''. */
  App.askPapa = line => new Promise(res => {
    const o = $('#over'), a = rnd(6, 9), b = rnd(12, 19); let t = ''; const out = v => { o.hidden = true; o.innerHTML = ''; o.onclick = null; res(v); }; o.hidden = false;
    o.innerHTML = `<div class="sheet"><h2>For ${FAM().papa} or ${FAM().mummy}</h2><p>The line is: “${line}”</p><p class="sum">${a} × ${b} = <b id="oans">?</b></p><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, 'OK'].map(k => `<button class="key" data-k="${k}">${k}</button>`).join('')}</div><button class="link" data-v="">Go back</button></div>`;
    const open = () => { $('.sheet', o).innerHTML = `<h2>Did he say it well?</h2><p>“${line}”</p><p class="note">Phones often mishear small children. You decide.</p><button class="play wide" data-v="ok">Yes, he said it. Go on.</button><button class="play wide alt" data-v="">Not yet. Try again.</button><button class="link" data-v="free">Switch to Free play: no waiting, no voice check</button>`; };
    o.onclick = e => { if (e.target.dataset.v !== undefined) { X.tap(); return out(e.target.dataset.v); } const k = e.target.dataset.k; if (!k) return; X.tap(); if (k === '⌫') t = t.slice(0, -1); else if (k === 'OK') { if (+t !== a * b) { t = ''; X.hmm(); } } else if (t.length < 3) t += k; $('#oans').textContent = t || '?'; if (+t === a * b) open(); };
  });

  /* ---------- first time on a device: a grown-up types his name and switches the microphone on ---------- */
  const MICNOTE = 'To check his words, the game uses this device’s own voice typing. For those few seconds the sound can go to Google (Android) or Apple (iPhone, iPad). The game keeps only the words and a score, on this device.';
  App.setup = done => {
    const s = S(); UI.back = App.start; UI.show({ scene: 'room', cls: 'papac', bar: false, html: `<div class="sheet first"><h2>For a grown-up, one time</h2><label>Your child’s name<input id="sname" value="${clean(s.name)}" placeholder="Type the name" maxlength="18" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done"></label><p class="note">The game calls him by this name. It stays on this device.</p>
      ${R.nomic ? `<p class="note">In here he says each line and taps the thumb. No microphone and no sign-in. To let the phone check his words, open <b>${LINK}</b> in Chrome or Safari. That needs no sign-in either.</p>` : `<label class="col">Let the game hear him speak<button class="play" id="smic">Turn on the microphone</button></label><p class="micout" id="sout" hidden></p><p class="note">${MICNOTE}</p>`}<button class="big go" id="sok" aria-label="Start">${ART.pic('play')}</button><button class="link" id="slater">Do this later</button></div>` });
    const go = () => { const n = clean($('#sname').value); if (n !== s.name) { s.name = n; s.nameHi = ''; } s.seen.setup = 1; save(); X.good(); done(); }; $('#sname').oninput = e => { s.name = clean(e.target.value); s.nameHi = ''; save(); }; /* kept at once: allowing the microphone can reload the page */ if ($('#smic')) $('#smic').onclick = e => EAR.test($('#sout'), e.currentTarget); $('#sok').onclick = go; $('#sname').onkeydown = e => { if (e.key === 'Enter') { e.target.blur(); } }; $('#slater').onclick = () => { s.seen.later = (s.seen.later || 0) + 1; save(); X.tap(); done(); };
  };

  /* ---------- Papa's corner ---------- */
  App.papa = () => {
    const s = S(), f = FAM(), g = s.set, T = [5, 10, 15, 20, 30, 40, 50], esc = clean; UI.back = home;
    const ab = LET.ORDER.slice().sort(), kn = ab.filter(LET.known).length, wk = Object.entries(s.days).filter(([k]) => Date.now() - new Date(k + 'T12:00') < 7 * 864e5), mins = Math.round(wk.reduce((a, [, d]) => a + d.sec, 0) / 60), eggs = wk.filter(([, d]) => d.egg).length, wd = DATA.words.flat().filter(w => s.word[w]).length, ln = Object.keys(s.line).length, clear = Object.values(s.say).filter(o => o.p).length, mn = Object.keys(s.mann).length, tl = Object.keys(s.tales).length, all = MITHU.reduce((a, t) => a + t.q.length, 0);
    const LV = { monkey: T.map(n => 'up to ' + n), cricket: ['1 to 2 runs a ball', '1 to 3 runs', '1 to 4 runs', 'fours and sixes'], rocket: [5, 10, 20, 30, 40, 50].map(n => 'from ' + n), metro: ['1 to 5', '1 to 10', '11 to 20', '21 to 30', '31 to 40', '41 to 50', '1 to 50 and tens'], words: ['words with a', 'and with e, i', 'and with o, u', 'all 20 words'], pairs: ['3 pairs', '4 pairs', '6 pairs', '8 pairs'], next: ['two pictures', 'two or three', 'longer', 'hardest'], odd: ['one is different', 'by kind', 'more pictures'], shade: ['easy shapes', 'shapes alike', 'four to pick from'], route: ['short way', 'something in the way', 'longer way', 'pick up a friend', 'big map'], beats: ['2 to 4 beats', '3 to 5 beats', '4 to 6 beats'], order: ['3 pictures', '4 pictures'] };
    const stat = (n, t) => `<div class="st"><b>${n}</b><span>${t}</span></div>`, sel = (id, list, v) => `<select id="${id}">${list.map((t, i) => `<option value="${i}" ${i === v ? 'selected' : ''}>${t}</option>`).join('')}</select>`, inp = (id, l, v, ph) => `<label>${l}<input id="${id}" value="${esc(v)}" placeholder="${ph}" maxlength="18" autocomplete="off" autocapitalize="words" spellcheck="false"></label>`;
    const seg = (key, title, list) => `<p>${title}</p><div class="seg" data-set="${key}">${list.map(([v, t]) => `<button data-v="${v}" class="${String(g[key]) === String(v) ? 'on' : ''}">${t}</button>`).join('')}</div>`;
    /* the lines that need a little practice with Papa: tried more than once, or not yet passed */
    const hard = Object.entries(s.say).filter(([, o]) => !o.p || o.n - o.p > 1).sort((a, b) => a[1].b - b[1].b || b[1].n - a[1].n).slice(0, 6), plain = t => String(t).replace(/[<>&"]/g, ' ');
    UI.show({ scene: 'room', cls: 'papac', html: `<div class="sheet">
      <h2>Sound</h2>${seg('sound', 'All sound in the app', [['on', 'Sound on'], ['voice', 'Voice only'], ['off', 'Mute']])}
      <h2>Look</h2><p>Theme</p><div class="seg" id="thm">${App.themes.map((t, i) => `<button data-i="${i}" class="${i === s.theme % App.themes.length ? 'on' : ''}">${t[1]}</button>`).join('')}</div>${App.installed() ? '' : '<button class="play" id="pfull">Full screen</button>'}
      <h2>How he learns</h2><div class="seg two" data-set="mode">${[['learn', 'Learn mode'], ['free', 'Free play']].map(([v, t]) => `<button data-v="${v}" class="${g.mode === v ? 'on' : ''}">${t}</button>`).join('')}</div><p class="note" id="mnote"></p>
      <div id="learnset">${seg('gap', 'Thinking time before he can tap', [[0, 'None'], [3, '3 seconds'], [5, '5 seconds'], [8, '8 seconds'], [10, '10 seconds']])}${seg('think', 'While he waits', [['voice', 'Voice says “Think for some time”'], ['words', 'Only small words on the screen']])}${seg('hand', 'Hints', [[0, 'No hints'], [1, 'Hand points at the answer']])}${R.nomic ? `<p>Who checks his speaking?</p><p class="note">Inside Claude he says each line and taps the thumb, so nobody has to sign in. The phone can check his words in the web version, ${LINK}. No sign-in there.</p>${WEB}` : seg('ear', 'Who checks his speaking?', [['phone', 'The phone'], ['papa', `${f.papa} or ${f.mummy}`], ['thumb', 'Nobody']])}
        <div id="earset">${seg('pass', 'How much of the line must be right?', [[60, '60%'], [70, '70%'], [80, '80%']])}${seg('stuck', 'If he can’t pass a line', [['stay', 'Stay until he passes'], ['papa', 'After 3 tries, a grown-up opens it'], ['next', 'After 3 tries, say it together and move on']])}<p class="note">After 3 tries a small lock appears beside the mic. If the phone hears him wrong, tap it and let him go on.</p><button class="play" id="mic">Test the microphone</button><p class="micout" id="mout" hidden></p><p class="note">${MICNOTE}</p></div></div>
      <h2>Letters in today’s path</h2>${seg('letters', 'Which letters should his daily path teach?', [['turn', 'One day English, next day Hindi'], ['en', 'Only English'], ['hi', 'Only Hindi']])}
      <h2>Lines to practise with him</h2>${hard.length ? `<ul class="hard">${hard.map(([l, o]) => `<li><b>${plain(l)}</b><span>Best ${o.b}% in ${o.n} ${o.n > 1 ? 'tries' : 'try'}.${o.m && o.m.length ? ` Missed: ${o.m.map(plain).join(', ')}.` : ''}${o.h ? ` The phone heard: “${plain(o.h)}”` : ''}</span></li>`).join('')}</ul>` : '<p class="note">Nothing yet. Lines he finds hard will show up here.</p>'}
      <h2>How he is doing</h2><div class="sts">${stat(kn + '/26', 'English letters he knows')}${stat(HIN.ALL.filter(HIN.known).length + '/' + HIN.ALL.length, 'Hindi letters he knows')}${stat(T[L.lv('monkey')], 'counting up to')}${stat(s.score + (s.fifty ? ` (+${s.fifty} × 50)` : ''), 'cricket runs')}${stat(wd + '/20', 'words read')}${stat(clear, 'lines the phone understood')}${stat(ln, 'lines he has practised')}${stat(Math.min(mn, D.manners.length) + '/' + D.manners.length, 'good manners')}${stat(tl + '/' + all, 'of Mithu’s answers')}${stat(eggs + '/7', 'real eggs this week')}${stat(mins, 'minutes this week')}</div>
      <div class="az">${ab.map(c => `<i class="${LET.known(c) ? 'k' : s.box[c] ? 'l' : ''}">${c.toUpperCase()}</i>`).join('')}</div><div class="az">${HIN.ALL.map(c => `<i class="${HIN.known(c) ? 'k' : s.hin[c] ? 'l' : ''}">${c}</i>`).join('')}</div><p class="note">Green: knows it. Yellow: learning. White: not met yet.</p>
      <h2>Names in the game</h2><p class="note">Saved only on this device.</p><div class="names">${inp('nme', 'His name', s.name, 'Type his name')}${inp('nhi', 'His name in Hindi', hiName(), 'नाम')}${inp('npa', 'He calls you', f.papa, 'Papa')}${inp('nma', 'He calls his mother', f.mummy, 'Mummy')}${inp('npf', 'Papa’s full label', f.papaFull, 'Papa')}${inp('nmf', 'Mummy’s full label', f.mummyFull, 'Mummy')}${f.friends.map((n, i) => inp('nf' + i, 'Friend ' + (i + 1), n, 'Friend')).join('')}</div><button class="play" id="nsay">Hear his name</button><label class="code">Or paste a setup code to fill them all<input id="ncode" placeholder="Paste here" autocomplete="off" autocapitalize="off" spellcheck="false"></label><p class="note" id="nnote"></p>
      <h2>Play time each day</h2><div class="seg" id="mins">${[10, 15, 20, 30, 0].map(m => `<button data-m="${m}" class="${s.mins === m ? 'on' : ''}">${m || 'No limit'}${m ? ' min' : ''}</button>`).join('')}</div><button class="link" id="more">Give 10 more minutes today</button>
      <h2>Language</h2><div class="seg" id="lang">${[['mix', 'English, Hindi if stuck'], ['hi', 'Hindi, then English'], ['en', 'English only']].map(([k, t]) => `<button data-l="${k}" class="${s.lang === k ? 'on' : ''}">${t}</button>`).join('')}</div>
      <h2>Voice</h2>${window.VOICE ? `<p>Whose voice?</p><div class="seg" id="rec">${[[1, 'Clear recorded voice'], [0, 'This phone’s own voice']].map(([v, t]) => `<button data-r="${v}" class="${(s.rec ? 1 : 0) === v ? 'on' : ''}">${t}</button>`).join('')}</div>` : ''}<p>How fast should it speak?</p><div class="seg" id="pace">${['Very slow', 'Slow', 'Normal'].map((t, i) => `<button data-p="${i}" class="${s.pace === i ? 'on' : ''}">${t}</button>`).join('')}</div>
      <div id="own" ${s.rec && window.VOICE ? 'hidden' : ''}><p>Pick the clearest voice. Tap Play to hear it.</p><div class="vsel"><label>English<select id="ven"></select></label><button class="play" data-v="en">Play</button><label>Hindi<select id="vhi"></select></label><button class="play" data-v="hi">Play</button></div><div id="vq" hidden><p>Did you hear Hindi?</p><div class="seg"><button id="vy">Yes</button><button id="vn">No</button></div></div><p class="note" id="vnote"></p></div><button class="play" id="rtry">Hear both languages</button>
      <h2>Levels</h2><p class="note">They go up by themselves. Change one only if it feels too easy or too hard.</p><div class="lvls">${Object.keys(LV).map(k => `<label><span>${k === 'words' ? 'Word metro, Read and find' : F(GAMES[k].en)}</span>${sel('lv-' + k, LV[k], L.lv(k))}</label>`).join('')}</div>
      <h2>Try any game</h2><div class="seg try">${Object.keys(GAMES).map(k => `<button data-g="${k}">${F(GAMES[k].en)}</button>`).join('')}</div>
      <h2>Game version</h2><p class="note">This is the new game. If you like the old one better, go back with one tap. His progress stays, and you can return here any time.</p><button class="play alt" id="old">Go back to the old game</button><p class="note" id="onote"></p>
      <h2>Good to know</h2><p>No login, no ads, and no names sent anywhere. ${R.nomic ? 'This copy never uses the microphone.' : 'The microphone is used only while the red mic is lit.'} Mithu’s ${all} answers are written in advance, so he can’t say anything you haven’t allowed.</p>${window.VOICE ? '<p class="note">Recorded voices: English by the SPICOR voice of IISc Bangalore (CC BY 4.0), Hindi by Priyamvada, made with Piper (CC BY-NC-SA 4.0, free as long as the game is not sold). Hindi letter shapes: Poppins (SIL Open Font License).</p>' : ''}
      <button class="link red2" id="rst">Clear his progress and start again</button></div>` }); UI.cap(`${f.papa}’s corner`, '', false);
    const on = (box, b) => { $$('button', box).forEach(x => x.classList.toggle('on', x === b)); };
    const rules = () => { const free = g.mode === 'free'; $('#mnote').textContent = free ? 'No waiting, a helping hand, and he taps the thumb after speaking.' : 'He thinks first, gets no hints, and says each line before the game goes on.'; $('#learnset').hidden = free; $('#earset').hidden = R.nomic || g.ear !== 'phone'; }; rules();
    $('.sheet').addEventListener('click', e => { const b = e.target.closest('button'), box = b && b.closest('[data-set]'); if (!box) return; const v = b.dataset.v; g[box.dataset.set] = /^\d+$/.test(v) ? +v : v; if (box.dataset.set === 'letters') s.path = null; save(); X.tap(); on(box, b); rules(); if (box.dataset.set === 'sound') { V.stop(); if (v !== 'off') V.speak('Hello! This is my voice.', 'en'); } });
    $('#thm').onclick = e => { const b = e.target.closest('button'); if (b) { App.theme(+b.dataset.i); on($('#thm'), b); } }; if ($('#pfull')) $('#pfull').onclick = () => App.goFull(); $('#old').onclick = () => { if (!App.version('2')) $('#onote').textContent = 'This browser does not let the game remember the choice, so it cannot switch here.'; };
    if ($('#rec')) $('#rec').onclick = e => { const b = e.target.closest('button'); if (!b) return; s.rec = +b.dataset.r; save(); on($('#rec'), b); $('#own').hidden = !!s.rec; both(); }; const both = async () => { V.stop(); const t = V.tok; if (await V.speak(SAY.en, 'en') && t === V.tok) V.speak(SAY.hi, 'hi'); }; $('#rtry').onclick = both; $('#mic').onclick = e => EAR.test($('#mout'), e.currentTarget);
    $('#mins').onclick = e => { const b = e.target.closest('button'); if (b) { s.mins = +b.dataset.m; save(); on($('#mins'), b); } }; $('#more').onclick = e => { today().more = (today().more || 0) + 10; save(); e.target.textContent = `${today().more} extra minutes today`; };
    $('#lang').onclick = e => { const b = e.target.closest('button'); if (b) { s.lang = b.dataset.l; s.tongue = s.lang === 'en' ? 'en' : 'both'; save(); on($('#lang'), b); } };
    $('#pace').onclick = e => { const b = e.target.closest('button'); if (!b) return; s.pace = +b.dataset.p; save(); on($('#pace'), b); play('en'); };
    const SAY = { en: 'Hello! The monkey wants three bananas. Well done!', hi: 'नमस्ते! बंदर को तीन केले चाहिए। शाबाश!' }, play = l => { V.stop(); if (l === 'hi') { const o = s.hi; s.hi = true; V.speak(SAY.hi, 'hi'); s.hi = o; $('#vq').hidden = false; } else V.speak(SAY.en, 'en'); };
    const tip = H.IOS ? 'iPhone and iPad let a game use only their basic built-in voices. Downloading better ones in Settings does not change the game.' : /Android/.test(navigator.userAgent) ? 'For clear Hindi on Android: Settings, Accessibility, Text-to-speech output, Install voice data, Hindi (India). Then open the game again.' : 'On a laptop, Microsoft Edge has the clearest Indian voices. Try the game there.';
    const vnote = () => { $('#vnote').textContent = (s.hi === false ? 'Fine. The game will read the Hindi lines in English letters. ' : '') + tip; };
    const fill = () => ['en', 'hi'].forEach(l => { const a = H.voices(l).filter((v, i, z) => z.findIndex(w => w.name === v.name) === i).slice(0, 8), q = $(l === 'en' ? '#ven' : '#vhi'); if (!q || q.options.length === a.length + 1) return; q.innerHTML = `<option value="">${a.length ? 'Best one on this device' : 'None found'}</option>` + a.map(v => `<option value="${plain(v.name)}" ${s.vox[l] === v.name ? 'selected' : ''}>${plain(v.name)}</option>`).join(''); });
    fill(); UI.after(800, fill); UI.after(3000, fill); vnote();
    $('.vsel').onchange = e => { const l = e.target.id === 'ven' ? 'en' : 'hi'; if (e.target.value) s.vox[l] = e.target.value; else delete s.vox[l]; save(); play(l); }; $('.vsel').onclick = e => { const l = e.target.dataset.v; if (l) play(l); };
    $('#vy').onclick = () => { s.hi = true; save(); vnote(); $('#vq').hidden = true; }; $('#vn').onclick = () => { s.hi = false; save(); vnote(); $('#vq').hidden = true; };
    $('.names').oninput = e => { const n = clean($('#nme').value); if (e.target.id === 'nme') { s.nameHi = ''; $('#nhi').value = toHindi(n); } else if (e.target.id === 'nhi') s.nameHi = clean(e.target.value); s.name = n; s.fam = { papa: clean($('#npa').value), mummy: clean($('#nma').value), papaFull: clean($('#npf').value), mummyFull: clean($('#nmf').value), friends: [0, 1, 2, 3, 4].map(i => clean($('#nf' + i).value)) }; save(); };
    $('#nsay').onclick = async () => { V.stop(); const t = V.tok; if (await V.speak(F('Hello, {name}! Well done, {name}!'), 'en') && t === V.tok) V.speak(F('शाबाश, {name}!', 1), 'hi'); };
    $('#ncode').oninput = e => { const v = e.target.value.trim(); if (!v) return; if (H.setup(v)) { App.papa(); $('#nnote').textContent = 'Names are in!'; $('#nnote').scrollIntoView({ block: 'center' }); } else $('#nnote').textContent = 'That code is not complete. Copy all of it and paste again.'; };
    $('.lvls').onchange = e => { const k = e.target.id.slice(3); s.num[k] = +e.target.value; s.run[k] = 0; s.miss[k] = 0; save(); };
    $('.try').onclick = e => { const g2 = e.target.dataset.g; if (g2) App.play(g2); };
    let sure = 0; $('#rst').onclick = e => { if (!sure++) { e.target.textContent = 'Sure? Tap again to clear everything he has done'; setTimeout(() => { sure = 0; if (e.target.isConnected) e.target.textContent = 'Clear his progress and start again'; }, 5000); return; } H.reset(); App.home(); };
  };
})();

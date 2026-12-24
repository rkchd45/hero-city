/* Superhero maker, Mithu the chat friend, stickers, bedtime and Papa's corner */
(function () {
  'use strict';
  const { $, $$, rnd, pick, Cap, F, FAM, HERO, V, X, UI, L, save, today, clean } = H, S = H.S, D = DATA, home = () => App.home();

  /* ---------- Make my superhero ---------- */
  App.hero = () => {
    const s = S(), h = s.hero; UI.back = home; let st = 0;
    const T = [['suit', 'Pick your suit!', 'अपना सूट चुनो!'], ['cape', 'Pick your cape!', 'अपना केप चुनो!'], ['mask', 'Pick your mask!', 'अपना मास्क चुनो!'], ['sign', 'Pick your power sign!', 'अपना निशान चुनो!'], ['name', 'Pick your hero name!', 'अपना हीरो नाम चुनो!']];
    UI.show({ scene: 'city', cls: 'maker', html: '<div class="prev"></div><div class="ctl"></div><button class="big next" aria-label="Next">' + ART.pic('play') + '</button>' });
    const pv = $('.prev'), c = $('.ctl'), nx = $('.next'), draw = () => { pv.innerHTML = ART.hero(h, 'stand') + `<span class="nm">${HERO[h.name % 6][0]}</span>`; };
    const step = () => {
      const [k, en, hi] = T[st]; UI.dots(st, 5); draw(); c.innerHTML = [0, 1, 2, 3, 4, 5].map(i => UI.tile(k === 'name' ? `<b class="hn">${HERO[i][0]}</b>` : ART.hero(Object.assign({}, h, { [k]: i }), 'stand'), h[k] === i ? 'yes' : '', k + ' ' + (i + 1), `data-i="${i}"`)).join(''); UI.fit(c, k === 'name' ? 2 : .82, k === 'name' ? 340 : 230);
      c.onclick = e => { const b = e.target.closest('.tile'); if (!b) return; h[k] = +b.dataset.i; save(); $$('.tile', c).forEach(t => t.classList.toggle('yes', t === b)); X.star(); draw(); UI.zap(pv, 'hop'); if (k === 'name') V.say(HERO[h.name][0] + '!', HERO[h.name][1] + '!'); UI.hint(nx); }; UI.ask(st ? en : 'Make your own superhero! ' + en, st ? hi : 'अपना सुपरहीरो बनाओ! ' + hi, $$('.tile', c)[(h[k] + 1) % 6], !h.made);
    };
    nx.onclick = async () => { X.tap(); if (++st < 5) return step(); h.made = 1; save(); UI.last = null; UI.hint(null); pv.innerHTML = ''; c.className = 'desk'; c.style = ''; c.onclick = null; nx.hidden = true; pv.innerHTML = ART.hero(h, 'fly') + `<span class="nm">${HERO[h.name][0]}</span>`; X.party(); await UI.turn('I am {hero}!', 'मैं हूँ {hero}!', c); UI.party(); await UI.tell('Fly, {hero}, fly!', 'उड़ो, {hero}, उड़ो!', true); await UI.wait(700); App.home(); }; step();
  };

  /* ---------- Mithu ---------- */
  App.mithu = () => {
    const s = S(); UI.back = home; s.tongue = s.tongue || 'both';
    UI.show({ scene: 'park', who: 'bird', cls: 'mithu', html: `<div class="bird">${ART.pic('parrot')}<div class="tng" role="group" aria-label="Language"><button data-l="en">English</button><button data-l="both">A अ</button><button data-l="hi" lang="hi">हिंदी</button></div></div><div class="chat" aria-live="polite"></div><div class="asks"></div>` });
    const bird = $('.bird'), chat = $('.chat'), asks = $('.asks'); let busy = 0;
    const tng = () => $$('.tng button').forEach(b => b.classList.toggle('on', b.dataset.l === s.tongue)); tng(); $('.tng').onclick = e => { const b = e.target.closest('button'); if (!b) return; X.tap(); s.tongue = b.dataset.l; save(); tng(); $$('.msg', chat).forEach(m => { m.dataset.l = s.tongue; }); };
    const talk = async (en, hi, who) => { V.stop(); const t = V.tok; if (!who) bird.classList.add('talking'); if (s.tongue !== 'hi') await V.speak(en, 'en', 1, who || 'bird'); if (t === V.tok && s.tongue === 'both') await new Promise(r => setTimeout(r, 500)); if (t === V.tok && s.tongue !== 'en' && hi) await V.speak(hi, 'hi', 1, who || 'bird'); if (t === V.tok) bird.classList.remove('talking'); return t === V.tok; };
    const msg = (who, en, hi, pic) => { en = F(en); hi = F(hi || '', 1); const m = document.createElement('button'); m.className = 'msg ' + who; m.dataset.l = s.tongue; m.innerHTML = `${pic ? ART.pic(pic) : ''}<span class="t"><span class="en"></span><span class="hi" lang="hi"></span></span>`; $('.en', m).textContent = en; $('.hi', m).textContent = hi; m.onclick = () => { X.tap(); talk(en, hi, who === 'me' ? 'w' : 0); }; chat.append(m); while (chat.children.length > 14) chat.firstChild.remove(); chat.scrollTop = chat.scrollHeight; return m; };
    const topics = () => { asks.removeAttribute('style'); asks.className = 'asks topics'; asks.innerHTML = MITHU.map(t => UI.tile(ART.pic(t.pic) + `<span>${s.tongue === 'hi' ? t.hi : t.en}</span>`, '', t.en, `data-k="${t.k}"`)).join(''); UI.fit(asks, 1, 150, .8); UI.last = ['What do you want to know? Tap a picture!', 'क्या जानना चाहते हो? तस्वीर पर टैप करो!']; UI.hint($('.tile', asks), !s.seen.mithu); };
    const ask = t => {
      const ord = t.q.map((q, i) => i).sort((a, b) => (s.asked[t.k + a] || 0) - (s.asked[t.k + b] || 0) || a - b), show = ord.slice(0, 4); asks.removeAttribute('style'); asks.className = 'asks qs'; asks.innerHTML = show.map(i => { const q = t.q[i]; return `<button class="tile q" data-i="${i}">${ART.pic(q[0])}<span>${s.tongue === 'hi' ? F(q[2], 1) : F(q[1])}${s.tongue === 'both' ? `<small lang="hi">${F(q[2], 1)}</small>` : ''}</span></button>`; }).join('') + `<button class="tile q back" aria-label="More topics">${ART.pic(t.pic)}<span>${s.tongue === 'hi' ? 'दूसरी बातें' : 'Other things'}</span>${ART.pic('again')}</button>`; UI.hint($('.q', asks)); UI.last = [`Ask me about ${t.en.toLowerCase()}!`, `${t.hi} के बारे में पूछो!`];
      asks.onclick = async e => { const b = e.target.closest('.q'); if (!b) return; X.tap(); if (b.classList.contains('back')) { asks.onclick = null; topics(); pickT(); return; } const my = ++busy, k = UI.run, q = t.q[+b.dataset.i]; asks.classList.add('wait'); s.asked[t.k + b.dataset.i] = (s.asked[t.k + b.dataset.i] || 0) + 1; save(); msg('me', q[1], q[2], q[0]); UI.last = null; UI.hint(null); await talk(F(q[1]), F(q[2], 1), 'w'); if (my !== busy || k !== UI.run) return; X.star(); msg('mi', q[3], q[4]); ask(t); UI.last = null; UI.hint(null); await talk(F(q[3]), F(q[4], 1)); if (my === busy && k === UI.run) { UI.last = ['Ask me one more!', 'एक और पूछो!']; UI.hint($('.q', asks)); } };
    };
    const pickT = () => { asks.onclick = e => { const b = e.target.closest('.tile'); if (!b) return; X.tap(); s.seen.mithu = 1; const t = MITHU.find(t => t.k === b.dataset.k); msg('mi', `${t.en}! What do you want to know?`, `${t.hi}! क्या जानना चाहते हो?`, t.pic); ask(t); talk(`${t.en}! What do you want to know?`, `${t.hi}! क्या जानना चाहते हो?`); }; };
    bird.firstElementChild.onclick = () => { X.tap(); UI.zap(bird, 'hop'); talk('Squawk! I am Mithu!', 'मैं हूँ मिट्ठू!'); };
    topics(); pickT(); const hi = ['Hi {hero}! I am Mithu. What do you want to know?', 'हाय {hero}! मैं मिट्ठू हूँ। क्या जानना चाहते हो?']; msg('mi', hi[0], hi[1]); UI.cap('Chat with Mithu', 'मिट्ठू से बात करो', true); talk(F(hi[0]), F(hi[1], 1));
  };

  /* ---------- stickers ---------- */
  App.album = nw => {
    const s = S(); UI.back = home; UI.show({ scene: 'room', cls: 'album', html: `<div class="book">${D.stickers.map(k => `<button class="stk ${s.stick.includes(k) ? 'got' : ''} ${k === nw ? 'new' : ''}" data-k="${k}" aria-label="${s.stick.includes(k) ? D.en(k) : 'not yet'}">${ART.pic(k)}</button>`).join('')}</div>` }); UI.fit($('.book'), 1, 150, .7);
    $('.book').onclick = e => { const b = e.target.closest('.stk'); if (!b) return; UI.zap(b, 'hop'); if (b.classList.contains('got')) { X.star(); V.say(Cap(D.en(b.dataset.k)) + '!', D.hi(b.dataset.k) + '!'); } else { X.back(); V.say('Not yet. Finish the path to win it!', 'अभी नहीं। रास्ता पूरा करो और जीतो!'); } };
    const n = s.stick.length; UI.tell(nw ? 'Your new sticker is here!' : n ? `You have ${H.word(n)} sticker${n > 1 ? 's' : ''}!` : 'Finish the path to win your first sticker!', nw ? 'तुम्हारा नया स्टिकर यहाँ है!' : n ? `तुम्हारे पास ${H.hword(n)} स्टिकर हैं!` : 'पहला स्टिकर जीतने के लिए रास्ता पूरा करो!', true);
  };
  App.gift = async () => {
    const s = S(), left = D.stickers.filter(k => !s.stick.includes(k)), k = pick(left.length ? left : D.stickers); UI.back = home; today().gift = 1; if (!s.stick.includes(k)) s.stick.push(k); s.stars += 5; save();
    UI.show({ scene: 'night', cls: 'giftg', html: `<button class="box" aria-label="Open the gift">${ART.pic('gift')}</button>` }); const b = $('.box'); let c = 0; UI.ask('You finished the whole path! Tap the gift three times.', 'तुमने पूरा रास्ता पूरा किया! तोहफ़े पर तीन बार टैप करो।', b, true);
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

  /* ---------- Papa's corner ---------- */
  App.papa = () => {
    const s = S(), f = FAM(), R = [5, 10, 15, 20, 30, 40, 50], esc = clean; UI.back = home;
    const ab = LET.ORDER.slice().sort(), kn = ab.filter(LET.known).length, wk = Object.entries(s.days).filter(([k]) => Date.now() - new Date(k + 'T12:00') < 7 * 864e5), mins = Math.round(wk.reduce((a, [, d]) => a + d.sec, 0) / 60), eggs = wk.filter(([, d]) => d.egg).length, wd = DATA.words.flat().filter(w => s.word[w]).length, ln = Object.keys(s.line).length, mn = Object.keys(s.mann).length;
    const LV = { monkey: R.map(n => 'up to ' + n), cricket: ['1 to 2 runs a ball', '1 to 3 runs', '1 to 4 runs', 'fours and sixes'], rocket: [5, 10, 20, 30, 40, 50].map(n => 'from ' + n), metro: ['1 to 5', '1 to 10', '11 to 20', '21 to 30', '31 to 40', '41 to 50', '1 to 50 and tens'], words: ['words with a', 'and with e, i', 'and with o, u', 'all 20 words'] };
    const stat = (n, t) => `<div class="st"><b>${n}</b><span>${t}</span></div>`, sel = (id, list, v) => `<select id="${id}">${list.map((t, i) => `<option value="${i}" ${i === v ? 'selected' : ''}>${t}</option>`).join('')}</select>`, inp = (id, l, v, ph) => `<label>${l}<input id="${id}" value="${esc(v)}" placeholder="${ph}" maxlength="18" autocomplete="off" autocapitalize="words" spellcheck="false"></label>`;
    UI.show({ scene: 'room', cls: 'papac', html: `<div class="sheet">
      <h2>How he is doing</h2><div class="sts">${stat(kn + '/26', 'letters he knows')}${stat(R[L.lv('monkey')], 'counting up to')}${stat(s.score + (s.fifty ? ` (+${s.fifty} × 50)` : ''), 'cricket runs')}${stat(wd + '/20', 'words read')}${stat(ln, 'lines he has said')}${stat(mn + '/16', 'good manners')}${stat(eggs + '/7', 'real eggs this week')}${stat(mins, 'minutes this week')}</div>
      <div class="az">${ab.map(c => `<i class="${LET.known(c) ? 'k' : s.box[c] ? 'l' : ''}">${c.toUpperCase()}</i>`).join('')}</div><p class="note">Green: knows it. Yellow: learning. White: not met yet.</p>
      <h2>Play time each day</h2><div class="seg" id="mins">${[10, 15, 20, 30, 0].map(m => `<button data-m="${m}" class="${s.mins === m ? 'on' : ''}">${m || 'No limit'}${m ? ' min' : ''}</button>`).join('')}</div><button class="link" id="more">Give 10 more minutes today</button>
      <h2>Language</h2><div class="seg" id="lang">${[['mix', 'English, Hindi if stuck'], ['hi', 'Hindi, then English'], ['en', 'English only']].map(([k, t]) => `<button data-l="${k}" class="${s.lang === k ? 'on' : ''}">${t}</button>`).join('')}</div>
      <h2>Voice</h2><p>How fast should it speak?</p><div class="seg" id="pace">${['Very slow', 'Slow', 'Normal'].map((t, i) => `<button data-p="${i}" class="${s.pace === i ? 'on' : ''}">${t}</button>`).join('')}</div>
      <p>Pick the clearest voice. Tap Play to hear it.</p><div class="vsel"><label>English<select id="ven"></select></label><button class="play" data-v="en">Play</button><label>Hindi<select id="vhi"></select></label><button class="play" data-v="hi">Play</button></div><div id="vq" hidden><p>Did you hear Hindi?</p><div class="seg"><button id="vy">Yes</button><button id="vn">No</button></div></div><p class="note" id="vnote"></p>
      <h2>Names in the game</h2><p class="note">Saved only on this phone or iPad.</p><div class="names">${inp('nme', 'His nickname', s.name, 'my friend')}${inp('npa', 'He calls you', f.papa, 'Papa')}${inp('nma', 'He calls his mother', f.mummy, 'Mummy')}${inp('npf', 'Papa’s full label', f.papaFull, 'Papa')}${inp('nmf', 'Mummy’s full label', f.mummyFull, 'Mummy')}${f.friends.map((n, i) => inp('nf' + i, 'Friend ' + (i + 1), n, 'Friend')).join('')}</div><label class="code">Or paste a setup code to fill them all<input id="ncode" placeholder="Paste here" autocomplete="off" autocapitalize="off" spellcheck="false"></label><p class="note" id="nnote"></p>
      <h2>Levels</h2><p class="note">They go up by themselves. Change one only if it feels too easy or too hard.</p><div class="lvls">${Object.keys(LV).map(k => `<label><span>${k === 'words' ? 'Word metro, Read and find' : F(GAMES[k].en)}</span>${sel('lv-' + k, LV[k], L.lv(k))}</label>`).join('')}</div>
      <h2>Try any game</h2><div class="seg try">${Object.keys(GAMES).map(k => `<button data-g="${k}">${F(GAMES[k].en)}</button>`).join('')}</div>
      <h2>Good to know</h2><p>Nothing leaves this phone: no login, no ads, no microphone, no names sent anywhere. Mithu’s 100 answers are written in advance, so he can’t say anything you haven’t allowed.</p>
      ${window.claude ? '<h2>Share</h2><p class="note">Only people you pick can open this private copy.</p><claude-share></claude-share>' : ''}
      <button class="link red2" id="rst">Clear his progress and start again</button></div>` }); UI.cap(`${f.papa}’s corner`, '', false);
    const on = (box, b) => { $$('button', box).forEach(x => x.classList.toggle('on', x === b)); };
    $('#mins').onclick = e => { const b = e.target.closest('button'); if (b) { s.mins = +b.dataset.m; save(); on($('#mins'), b); } }; $('#more').onclick = e => { today().more = (today().more || 0) + 10; save(); e.target.textContent = `${today().more} extra minutes today`; };
    $('#lang').onclick = e => { const b = e.target.closest('button'); if (b) { s.lang = b.dataset.l; save(); on($('#lang'), b); } };
    $('#pace').onclick = e => { const b = e.target.closest('button'); if (!b) return; s.pace = +b.dataset.p; save(); on($('#pace'), b); play('en'); };
    const SAY = { en: 'Hello! The monkey wants three bananas. Well done!', hi: 'नमस्ते! बंदर को तीन केले चाहिए। शाबाश!' }, play = l => { V.stop(); if (l === 'hi') { const o = s.hi; s.hi = true; V.speak(SAY.hi, 'hi'); s.hi = o; $('#vq').hidden = false; } else V.speak(SAY.en, 'en'); };
    const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), tip = ios ? 'iPhone and iPad let a game use only their basic built-in voices. Downloading better ones in Settings does not change the game.' : /Android/.test(ua) ? 'For clear Hindi on Android: Settings, Accessibility, Text-to-speech output, Install voice data, Hindi (India). Then open the game again.' : 'On a laptop, Microsoft Edge has the clearest Indian voices. Try the game there.';
    const vnote = () => { $('#vnote').textContent = (s.hi === false ? 'Fine. The game will read the Hindi lines in English letters. ' : '') + tip; }, plain = t => String(t).replace(/[<>&"]/g, ' ');
    const fill = () => ['en', 'hi'].forEach(l => { const a = H.voices(l).filter((v, i, z) => z.findIndex(w => w.name === v.name) === i).slice(0, 8), q = $(l === 'en' ? '#ven' : '#vhi'); if (!q || q.options.length === a.length + 1) return; q.innerHTML = `<option value="">${a.length ? 'Best one on this device' : 'None found'}</option>` + a.map(v => `<option value="${plain(v.name)}" ${s.vox[l] === v.name ? 'selected' : ''}>${plain(v.name)}</option>`).join(''); });
    fill(); UI.after(800, fill); UI.after(3000, fill); vnote();
    $('.vsel').onchange = e => { const l = e.target.id === 'ven' ? 'en' : 'hi'; if (e.target.value) s.vox[l] = e.target.value; else delete s.vox[l]; save(); play(l); }; $('.vsel').onclick = e => { const l = e.target.dataset.v; if (l) play(l); };
    $('#vy').onclick = () => { s.hi = true; save(); vnote(); $('#vq').hidden = true; }; $('#vn').onclick = () => { s.hi = false; save(); vnote(); $('#vq').hidden = true; };
    $('.names').oninput = () => { s.name = clean($('#nme').value); s.fam = { papa: clean($('#npa').value), mummy: clean($('#nma').value), papaFull: clean($('#npf').value), mummyFull: clean($('#nmf').value), friends: [0, 1, 2, 3, 4].map(i => clean($('#nf' + i).value)) }; save(); };
    $('#ncode').oninput = e => { const v = e.target.value.trim(); if (!v) return; if (H.setup(v)) { App.papa(); $('#nnote').textContent = 'Names are in!'; $('#nnote').scrollIntoView({ block: 'center' }); } else $('#nnote').textContent = 'That code is not complete. Copy all of it and paste again.'; };
    $('.lvls').onchange = e => { const k = e.target.id.slice(3); s.num[k] = +e.target.value; s.run[k] = 0; s.miss[k] = 0; save(); };
    $('.try').onclick = e => { const g = e.target.dataset.g; if (g) App.play(g); };
    let sure = 0; $('#rst').onclick = e => { if (!sure++) { e.target.textContent = 'Sure? Tap again to clear everything he has done'; setTimeout(() => { sure = 0; if (e.target.isConnected) e.target.textContent = 'Clear his progress and start again'; }, 5000); return; } H.reset(); App.home(); };
  };
})();

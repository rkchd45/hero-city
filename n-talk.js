/* Talking games. He hears a line, thinks, and says it. How his turn is checked is in speak.js. */
(function () {
  'use strict';
  const { $, $$, rnd, pick, shuffle, word, hword, Cap, F, R, V, X, UI, L, save, today, clean } = H, S = H.S, D = DATA;
  const pp = n => n === 'hero' ? ART.hero(S().hero, 'stand') : ART.pic(n);
  const WHO = { papa: 'm', bhaiya: 'm', mummy: 'w', f: 'kid' };
  const talk = (scene, cls, who, desk) => UI.show({ scene, who: WHO[who] || WHO[who[0]], cls: 'talk ' + cls, html: `<div class="cast"><div class="actor">${ART.pic(who)}</div><div class="bub"><p></p></div></div><div class="desk">${desk || ''}</div>` });
  const says = (t) => { const p = $('.bub p'); if (p) { p.textContent = F(t); UI.zap($('.bub'), 'hop'); UI.zap($('.actor'), 'nod'); } };
  /* n taps on one thing, counted out loud */
  const taps = (el, n, each, line) => new Promise(r => { let c = 0; el.onclick = () => { if (c >= n) return; c++; UI.zap(el, 'press'); each(c); UI.count(c); if (line) UI.last = line; UI.hint(el); if (c === n) { el.onclick = null; UI.last = null; UI.hint(null); setTimeout(r, 750); } }; });
  const least = (n, tally, len) => shuffle(Array.from({ length: len }, (_, i) => i)).sort((a, b) => (tally[a] || 0) - (tally[b] || 0)).slice(0, n);

  /* ---------- Egg with Papa: once a day ---------- */
  GAMES.egg = { zone: 'fam', pic: 'egg', bg: '#ffd98a', en: 'Egg with {papaFull}', hi: '{papaFull} के साथ अंडा', async run() {
    const s = S(), E = [['boiled', 'a boiled egg'], ['omelette', 'an omelette'], ['halffry', 'a half fry']];
    talk('kitchen', 'eggg', 'papa', '<div class="ctl"></div>'); UI.dots(0, 4); says('Egg time!'); const desk = $('.desk'); let mine;
    await new Promise(r => { const c = $('.ctl'); c.innerHTML = E.map((e, i) => UI.tile(ART.pic(e[0]), '', e[1], `data-i="${i}"`)).join(''); UI.fit(c, 1, 230); c.onclick = e => { const b = e.target.closest('.tile'); if (!b) return; mine = E[+b.dataset.i]; b.classList.add('yes'); X.good(); c.onclick = null; UI.lock(); r(); }; UI.ask('Good morning, {name}! Which egg do you want?', 'गुड मॉर्निंग, {name}! कौन सा अंडा खाओगे?', $('.tile', c), !s.seen.egg); }); s.seen.egg = 1; await UI.wait(500); UI.free(); UI.dots(1, 4);
    await UI.turn(`I want ${mine[1]}, please.`, 'मुझे अंडा चाहिए, प्लीज़।', desk); says('Coming up!'); UI.dots(2, 4);
    desk.innerHTML = `<button class="tile card eggy" aria-label="egg">${ART.pic('egg')}<span class="crk"></span></button>`; const eg = $('.eggy'), q = ['Tap the egg three times. Crack, crack, crack!', 'अंडे पर तीन बार टैप करो!']; UI.act(q[0], q[1], eg, true); await taps(eg, 3, c => { X.crack(); eg.dataset.c = c; }, q);
    desk.innerHTML = `<button class="tile card plate" aria-label="your egg">${ART.pic('dish', 'dish')}${ART.pic(mine[0], 'food')}</button>`; X.star(); const pl = $('.plate'), q2 = ['Yum! Eat it up. Four bites!', 'वाह! खा जाओ। चार बार!']; says('Eat well!'); UI.dots(3, 4); UI.act(q2[0], q2[1], pl); await taps(pl, 4, c => { X.pop(c * 4); pl.dataset.c = c; }, q2);
    await UI.turn('Thank you, {papa}!', 'थैंक यू, {papa}!', desk); says('You are welcome!');
    desk.innerHTML = `<div class="power">${ART.hero(s.hero, 'fly')}</div>`; X.party(); await UI.tell('Egg power! Now you are super strong!', 'अंडे की ताकत! अब तुम बहुत ताकतवर हो!', true);
    desk.innerHTML = `<div class="ctl">${UI.tile(ART.pic('thumb'), 'big2 y', 'Yes')}${UI.tile(ART.pic('papa'), 'big2 n', 'Not yet, call Papa')}</div>`; UI.fit($('.ctl'), 1, 230);
    const real = await new Promise(r => { $('.y').onclick = () => r(1); $('.n').onclick = () => r(0); UI.ask('Did you eat a real egg today? Thumb is yes. {papa} is not yet.', 'क्या आज असली अंडा खाया? अंगूठा मतलब हाँ। {papa} मतलब अभी नहीं।', $('.y')); }); UI.lock(); UI.last = null; UI.hint(null);
    if (real) { today().egg = 1; save(); X.star(); await UI.tell('Fantastic! Real egg, real power!', 'कमाल! असली अंडा, असली ताकत!', true); } else await UI.tell('Go and ask {papa}: May I have an egg, please?', '{papa} से कहो: क्या मुझे एक अंडा मिल सकता है?', true);
    App.win('egg');
  } };

  /* ---------- Kheer with Mummy: listen and do ---------- */
  GAMES.kheer = { zone: 'fam', pic: 'kheer', bg: '#ffc4d4', en: 'Kheer with {mummyFull}', hi: '{mummyFull} के साथ खीर', async run() {
    const s = S(), up = L.lv('kheer'), a = rnd(2, 3 + up), b = rnd(3, 5 + up * 2), c = rnd(3, 6 + up * 2), T = ['milk', 'rice', 'sugar', 'almond', 'raisin'];
    const st = [['milk', 1, 'Pour the milk into the pot.', 'पतीले में दूध डालो।'], ['rice', 1, 'Now add the rice.', 'अब चावल डालो।'], ['sugar', a, `Add ${word(a)} spoons of sugar.`, `${hword(a)} चम्मच चीनी डालो।`], ['pot', 3, 'Stir the pot three times. Round and round!', 'पतीले को तीन बार चलाओ। गोल-गोल!'], ['almond', b, `Put in ${word(b)} almonds.`, `${hword(b)} बादाम डालो।`], ['raisin', c, `Now ${word(c)} raisins.`, `अब ${hword(c)} किशमिश।`], ['pot', 3, 'It is hot! Blow on it. Tap the pot three times.', 'यह गरम है! फूँक मारो। पतीले पर तीन बार टैप करो।']];
    talk('kitchen', 'kheerg', 'mummy', `<button class="tile card cook" data-t="pot" aria-label="pot">${ART.pic('pan')}<span class="bits"></span></button><div class="ctl shelf">${T.map(t => UI.tile(ART.pic(t), '', t, `data-t="${t}"`)).join('')}</div>`); UI.fit($('.shelf'), 1, 170); says('Let’s make kheer!');
    const desk = $('.desk'), pot = $('.cook'), bits = $('.bits'); let miss = 0;
    for (let i = 0; i < st.length; i++) {
      const [t, n, en, hi] = st[i]; UI.dots(i, st.length); let k = 0; const el = $(`[data-t="${t}"]`, desk); $$('.shelf .tile').forEach(e => e.classList.remove('no')); UI.ask(en, hi, el, !s.seen.kheer);
      await new Promise(r => { desk.onclick = async e => { const b2 = e.target.closest('[data-t]'); if (!b2 || k >= n) return; const g = b2.dataset.t;
        if (g !== t) { miss++; X.hmm(); UI.zap(b2, 'wig'); UI.think(UI.tell(g === 'pot' ? 'That is the pot. ' + en : `That is ${g === 'almond' ? 'an almond' : g === 'raisin' ? 'a raisin' : g}. ${en}`, hi), el).then(() => { if (miss % 2 === 0) UI.point(el); }); return; }
        k++; UI.zap(b2, 'press'); if (t === 'pot') { UI.zap(pot, 'stir'); X.whoosh(); } else { t === 'milk' ? X.pour() : X.pop(k * 2); bits.insertAdjacentHTML('beforeend', `<i class="b-${t}" style="--x:${rnd(18, 78)}%;--y:${rnd(0, 60)}%">${t === 'milk' || t === 'rice' || t === 'sugar' ? '' : ART.pic(t)}</i>`); if (t === 'milk') pot.classList.add('milky'); } if (n > 1) UI.count(k); UI.hint(el); if (k === n) { desk.onclick = null; UI.last = null; UI.hint(null); await UI.wait(850); r(); } }; });
      s.seen.kheer = 1; if (i % 2) { const y = UI.yes(); await UI.tell(y[0], y[1], true); }
    }
    L.grade('kheer', miss < 3, 3, 2); desk.innerHTML = `<div class="tile card plate">${ART.pic('kheer')}</div>`; X.star(); says('Kheer is ready!'); await UI.tell('The kheer is ready!', 'खीर तैयार है!', true); await UI.turn('Yummy! Thank you, {mummy}!', 'मज़ा आ गया! थैंक यू, {mummy}!', desk); App.win('kheer');
  } };

  /* ---------- Sentence train ---------- */
  GAMES.train = { zone: 'talk', pic: 'metro', bg: '#a5e3b0', en: 'Sentence train', hi: 'वाक्यों की रेल', async run() {
    const s = S(), N = 3; for (let i = 0; i < N; i++) {
      UI.show({ scene: 'park', cls: 'sent', html: `<div class="track">${UI.train([0, 1, 2].map(() => UI.coach('', 'gap')), 't3 big3')}</div><div class="ctl"></div><div class="desk" hidden></div>` }); UI.dots(i, N);
      const co = $$('.coach'), ctl = $('.ctl'), said = []; UI.zap($('.train'), 'come'); X.whoosh(); let verb;
      const step = async (k, items, en, hi) => { ctl.innerHTML = items.map((t, j) => UI.tile(pp(t[0]), '', F(t[1]), `data-j="${j}"`)).join(''); UI.fit(ctl, 1, 210); UI.ask(en, hi, $('.tile', ctl), !s.seen.train && k === 0); const t = await new Promise(r => { ctl.onclick = e => { const b = e.target.closest('.tile'); if (b) { ctl.onclick = null; r(items[+b.dataset.j]); } }; }); said.push(F(t[1])); X.pop(k * 5 + 4); co[k].classList.remove('gap'); co[k].classList.add('full'); $('b', co[k]).innerHTML = pp(t[0]); $('span', co[k]).textContent = F(t[1]); UI.zap(co[k], 'hop'); UI.last = null; UI.hint(null); await UI.tell(said.join(' ') + (k < 2 ? '...' : '.'), '', true); return t; };
      await step(0, shuffle([...shuffle(D.who.filter(t => t[0] !== 'papa')).slice(0, 2), i === 1 ? ['hero', '{hero}'] : ['papa', '{papa}']]), 'Who is on the train? Pick one!', 'रेल में कौन है? एक चुनो!');
      verb = await step(1, shuffle(D.does).slice(0, 3).map(d => [d[0], d[1], d[2]]), `${said[0]}... does what?`, `${said[0]} क्या करता है?`); await step(2, shuffle(verb[2]).slice(0, 3), `${said[0]} ${said[1]}... what?`, 'क्या? एक चुनो!'); s.seen.train = 1;
      ctl.hidden = true; const desk = $('.desk'); desk.hidden = false; await UI.turn(`${Cap(said[0])} ${said[1]} ${said[2]}.`, '', desk); desk.hidden = true; X.horn(); $('.train').classList.add('leave'); await UI.wait(1300);
    } App.win('train');
  } };

  /* ---------- Say it with friends ---------- */
  GAMES.friends = { zone: 'talk', pic: 'f0', bg: '#ffd0a1', en: 'Say it with friends', hi: 'दोस्तों से बोलो', async run() {
    const s = S(), last = D.friends.length - 1, nm = clean(s.name), ids = least(4, s.talk || (s.talk = {}), nm ? last + 1 : last); if (nm && !s.talk[last]) { const i = ids.indexOf(last); if (i > 0) ids.splice(i, 1); if (i) ids.unshift(last); ids.length = 4; } /* his own name comes first */ else if (!Object.keys(s.talk).length) ids[0] = 0;
    for (let i = 0; i < ids.length; i++) { const [f, en, hi, re, rh, pic] = D.friends[ids[i]]; talk('park', 'fr', 'f' + f, ''); UI.dots(i, ids.length); $('.bub').innerHTML = ART.pic(pic) + '<p></p>'; await UI.tell(i ? `Now talk to {f${f}}.` : `{Name}, you are in the park. {f${f}} is here!`, i ? `अब {f${f}} से बात करो।` : `{name}, तुम पार्क में हो। {f${f}} आया है!`, true); await UI.turn(en, hi, $('.desk')); says(re); X.star(); await UI.tell(re, rh, true); s.talk[ids[i]] = (s.talk[ids[i]] || 0) + 1; save(); await UI.wait(300); } App.win('friends');
  } };

  /* ---------- Juice shop ---------- */
  GAMES.shop = { zone: 'talk', pic: 'juice', bg: '#ffb27a', en: 'Juice shop', hi: 'जूस की दुकान', async run() {
    const s = S(); for (let i = 0; i < 2; i++) {
      const lv = L.lv('shop'), price = rnd([2, 4, 6][lv], [4, 7, 10][lv]); talk('shop', 'shopg', 'bhaiya', '<div class="ctl"></div>'); UI.dots(i * 2, 4); says(i ? 'One more?' : 'Hello! What would you like?'); const desk = $('.desk'), c = $('.ctl'); let mine, first = true;
      await new Promise(r => { const it = shuffle(D.juices).slice(0, 3); c.innerHTML = it.map((t, j) => UI.tile(`${ART.pic(t[0])}<span class="mk">${ART.pic('juice')}</span>`, 'ju', t[1], `data-j="${j}"`)).join(''); UI.fit(c, 1, 230); c.onclick = e => { const b = e.target.closest('.tile'); if (!b) return; mine = it[+b.dataset.j]; c.onclick = null; b.classList.add('yes'); X.good(); UI.lock(); r(); }; UI.ask(i ? 'Now get one for {papa}. Which juice?' : 'Hello! What would you like?', i ? 'अब {papa} के लिए लो। कौन सा जूस?' : 'नमस्ते! क्या पियोगे?', $('.tile', c), !s.seen.shop); }); s.seen.shop = 1; await UI.wait(500); UI.free();
      await UI.turn(`May I have ${mine[1]}, please?`, 'क्या मुझे यह मिल सकता है, प्लीज़?', desk); says(`${price} rupees, please.`); UI.dots(i * 2 + 1, 4);
      desk.classList.add('paying'); desk.innerHTML = `<div class="pay"><div class="price">₹<b>${price}</b></div><div class="frame coins">${Array(10).fill('<i></i>').join('')}</div></div><div class="ctl two"><button class="tile coinb" aria-label="one coin">${ART.pic('coin')}</button><button class="tile done" aria-label="Done">${ART.pic('thumb')}</button></div>`; const cn = $('.coinb'), dn = $('.done'), cell = $$('.coins i'); UI.fit($('.ctl'), 1, 200); let k = 0; const q = [`${Cap(word(price))} rupees, please. Count the coins!`, `${hword(price)} रुपये दो। सिक्के गिनो!`]; UI.ask(q[0], q[1], cn);
      await new Promise(r => { cn.onclick = () => { if (k >= (R.hand() ? Math.min(10, price + 2) : 10)) { X.hmm(); UI.hint(dn); UI.point(dn); return; } cell[k].innerHTML = ART.pic('coin'); cell[k].className = 'on'; k++; X.coin(); UI.count(k); if (k === price && R.hand()) UI.zap(dn, 'glow'); UI.hint(k >= price ? dn : cn); };
        dn.onclick = async () => { if (k === price) { X.good(); UI.last = null; UI.hint(null); return r(); } first = false; X.hmm(); if (!R.hand()) { const was = k; UI.last = q; while (k > price || (was > price && k)) { k--; cell[k].innerHTML = ''; cell[k].className = ''; } if (was > price) X.back(); UI.think(UI.tell(was ? `You gave ${word(was)}. It costs ${word(price)}. ${was > price ? 'Let’s count again.' : 'Think again.'}` : 'Tap the coin to pay.', was ? `तुमने ${hword(was)} दिए। कीमत ${hword(price)} है। ${was > price ? 'चलो फिर से गिनें।' : 'फिर से सोचो।'}` : 'पैसे देने के लिए सिक्के पर टैप करो।'), cn); return; } if (k < price) { UI.tell(`You gave ${word(k)}. ${Cap(word(price - k))} more, please.`, `तुमने ${hword(k)} दिए। ${hword(price - k)} और दो।`); UI.hint(cn); return; } const x = k - price; while (k > price) { k--; cell[k].innerHTML = ''; cell[k].className = ''; } X.back(); UI.tell(`${Cap(word(x))} too many! Here, take ${x > 1 ? 'them' : 'it'} back.`, `${hword(x)} ज़्यादा है! यह वापस लो।`); UI.hint(dn); }; });
      L.grade('shop', first, 2, 3); UI.lock(); desk.classList.remove('paying'); desk.innerHTML = `<div class="tile card plate">${ART.pic(mine[0] === 'milk' ? 'milk' : 'juice')}</div>`; X.pour(); says('Here you go!'); await UI.tell(`Here is ${mine[1]}!`, 'यह लो!', true); UI.free(); await UI.turn('Thank you, bhaiya!', 'थैंक यू, भैया!', desk); says('You are welcome!'); await UI.tell('You are welcome! Come again.', 'आपका स्वागत है! फिर आना।', true);
    } App.win('shop');
  } };

  /* ---------- Mummy's corner: kind and safe habits ---------- */
  GAMES.mann = { zone: 'fam', pic: 'mummy', bg: '#e3c5ff', en: '{mummyFull}’s corner', hi: '{mummyFull} का कोना', async run() {
    const s = S(), ids = least(4, s.mann, D.manners.length);
    for (let i = 0; i < ids.length; i++) {
      const [pic, en, hi, good, bad, safe] = D.manners[ids[i]]; talk('room', 'mann', 'mummy', '<div class="ctl"></div>'); UI.dots(i, ids.length); $('.bub').innerHTML = ART.pic(pic) + '<p></p>'; const ctl = $('.ctl'), its = shuffle([{ t: good, ok: true }, { t: bad, ok: false }]).map(o => ({ html: ART.pic(o.t[2]) + `<span class="ln">${F(o.t[0])}</span>`, lab: F(o.t[0]), cls: 'sayit', ok: o.ok, t: o.t }));
      const p = UI.quiz(ctl, its, { ratio: 1, max: 300, wrong: t => { UI.last = [F(en), F(hi, 1)]; return safe === 'safe' ? UI.tell('Stop! Never go with a stranger. Come to {mummy}.', 'रुको! अजनबी के साथ कभी मत जाना। {mummy} के पास आओ।') : safe === 'road' ? UI.tell('Stop! Never run on the road. Think again.', 'रुको! सड़क पर कभी मत भागना। फिर से सोचो।') : safe === 'tell' ? UI.tell('No secrets like that. {mummy} and {papa} always want to know.', 'ऐसी बात कभी मत छुपाना। {mummy} और {papa} को हमेशा बताओ।') : UI.tell('Hmm. Let’s think again. What is the better way?', 'हम्म। फिर से सोचो। बेहतर तरीका क्या है?'); } }), b = $$('.tile', ctl); UI.last = [F(en), F(hi, 1)];
      UI.think((async () => { const t = V.tok; if (!await UI.tell(en, hi)) return; for (let j = 0; j < 2; j++) { if (V.tok !== t + 1) return; UI.zap(b[j], 'hop'); if (!await V.speak(F(its[j].t[0]), 'en') || V.tok !== t + 1) return; if (S().lang === 'hi') await V.speak(F(its[j].t[1], 1), 'hi'); } })(), b[its.findIndex(t => t.ok)]);
      await p; s.mann[ids[i]] = (s.mann[ids[i]] || 0) + 1; save(); UI.last = null; await UI.wait(350); X.star(); await UI.tell(safe ? 'Very smart! That keeps you safe.' : pick(['That is so kind!', 'What good manners!', 'I am proud of you!']), safe ? 'बहुत समझदार! इससे तुम सुरक्षित रहते हो।' : 'मुझे तुम पर गर्व है!', true); UI.free();
      const line = good[0].replace(/^I (wait\. Then I|shake hands and) say: /, ''); await UI.turn(line, good[1].replace(/^मैं .{4,24}कहता हूँ: /, ''), $('.desk'));
    } App.win('mann');
  } };
})();

/* Home, zones, the daily path and starting up */
(function () {
  'use strict';
  const { $, F, HERO, R, V, X, UI, save, today, day, clean } = H, S = H.S;
  const ZONE = [['num', 'Numbers', 'गिनती', 'nums'], ['abc', 'Letters', 'अक्षर', 'abc'], ['talk', 'Talking', 'बातचीत', 'mouth'], ['fam', 'Family', 'परिवार', 'fam'], ['mithu', 'Mithu', 'मिट्ठू', 'parrot'], ['album', 'Stickers', 'स्टिकर', 'album']];
  const inZone = z => Object.keys(GAMES).filter(k => GAMES[k].zone === z);
  const art = n => n === 'fam' ? `<span class="duo">${ART.pic('papa')}${ART.pic('mummy')}</span>` : ART.pic(n);

  /* today's five steps: egg, one number game, one letter game, one talking game, Mummy's corner */
  App.path = () => {
    const s = S(), k = day(); if (s.path && s.path.day === k) return s.path;
    const old = ids => ids.slice().sort((a, b) => (s.last[a] || 0) - (s.last[b] || 0))[0], ready = Object.values(s.box).filter(v => v > 1).length > 5;
    s.path = { day: k, at: 0, ids: ['egg', old(inZone('num')), ready ? old(['sound', 'words', 'sound', 'find']) : 'sound', old([...inZone('talk'), 'kheer']), 'mann'] }; save(); return s.path;
  };

  App.start = () => {
    UI.show({ scene: 'city', cls: 'start', bar: false, html: `<h1 class="logo">${clean(S().name) ? `<em>${clean(S().name)}’s</em>` : ''}<span>Hero</span><span>City</span></h1><div class="stars2">${ART.hero(S().hero, 'fly')}</div><button class="big go" aria-label="Play">${ART.pic('play')}</button><div class="mi">${ART.pic('parrot')}</div>${window.speechSynthesis ? '' : '<p class="novoice">No voice in this app. Please open the link in Chrome, or in Safari on iPhone and iPad.</p>'}` }); UI.hint($('.go'), true);
    const on = () => S().hero.made ? App.home() : App.hero();
    $('.go').onclick = () => { X.good(); const s = S(); V.stop(); if (!s.seen.setup && (s.seen.later || 0) < 3) { V.say('Namaste! I am Mithu. Please call a grown-up for this page.', 'नमस्ते! मैं मिट्ठू हूँ। इस पेज के लिए किसी बड़े को बुलाओ।'); return App.setup(on); } on(); };
  };

  App.home = () => {
    UI.back = App.home; if (App.over()) return App.sleep(); const s = S(), P = App.path(), fin = P.at >= 5;
    UI.show({ scene: 'city', cls: 'home', bar: false, html: `<div class="top"><span class="pill">${ART.pic('star')}<b>${s.stars}</b></span>${R.free() ? '<span class="pill mode">Free play</span>' : ''}<button class="rb gear" aria-label="For grown-ups">${ART.pic('gear')}</button></div>
      <button class="myhero" aria-label="Change my superhero">${ART.hero(s.hero, 'stand')}<span class="nm">${HERO[s.hero.k % 6][0]}</span></button>
      <button class="path ${fin ? 'fin' : ''}" aria-label="Play today’s path">${P.ids.map((id, i) => `<span class="stone ${i < P.at ? 'ok' : i === P.at ? 'cur' : ''}">${ART.pic(GAMES[id].pic)}${i < P.at ? `<em>${ART.pic('thumb')}</em>` : ''}</span>`).join('')}<span class="stone gf ${fin ? (today().gift ? 'ok' : 'cur') : ''}">${ART.pic('gift')}</span></button>
      <div class="zones">${ZONE.map(([k, en, hi, p]) => `<button class="zone z-${k}" data-z="${k}" aria-label="${en}">${art(p)}<span>${en}</span></button>`).join('')}</div>` }); UI.fit($('.zones'), UI.wide() ? 1.15 : 1.5, 300, .9);
    $('.gear').onclick = () => { X.tap(); App.gate(App.papa, App.home); }; $('.myhero').onclick = () => { X.tap(); App.hero(); };
    $('.path').onclick = () => { X.good(); fin ? (today().gift ? App.album() : App.gift()) : App.play(P.ids[P.at]); };
    $('.zones').onclick = e => { const b = e.target.closest('.zone'); if (!b) return; X.tap(); const z = b.dataset.z; z === 'mithu' ? App.mithu() : z === 'album' ? App.album() : App.zone(z); };
    const n = P.at; UI.act(fin ? 'Super, {name}! You finished today’s path. Play anything you like.' : n ? 'Welcome back, {name}! Tap the path to play the next game.' : 'Hello, {name}! Tap the path to play.', fin ? 'वाह, {name}! आज का रास्ता पूरा हुआ। अब जो चाहो खेलो।' : n ? '{name}, अगला गेम खेलने के लिए रास्ते पर टैप करो।' : 'नमस्ते, {name}! खेलने के लिए रास्ते पर टैप करो।', $('.stone.cur') || $('.zone'), true);
  };

  App.zone = z => {
    const [, en, hi] = ZONE.find(a => a[0] === z), P = App.path(); UI.back = App.home;
    UI.show({ scene: { num: 'park', abc: 'city', talk: 'park', fam: 'room' }[z], cls: 'list', html: inZone(z).map(id => `<button class="card3" style="--c:${GAMES[id].bg}" data-g="${id}" aria-label="${F(GAMES[id].en)}">${ART.pic(GAMES[id].pic)}<span>${F(GAMES[id].en)}</span>${P.ids[P.at] === id ? `<em>${ART.pic('star')}</em>` : ''}</button>`).join('') }); UI.fit(UI.stage, UI.wide() ? .95 : .84, 420, 1.2);
    UI.stage.onclick = e => { const b = e.target.closest('.card3'); if (b) { UI.stage.onclick = null; X.good(); App.play(b.dataset.g); } }; UI.act(en + '! Pick a game.', hi + '! एक गेम चुनो।', $('.card3'));
  };

  App.play = id => { UI.stage.onclick = null; H.L.up = 0; const z = GAMES[id].zone; UI.back = () => App.zone(z); GAMES[id].run(); };

  App.win = id => {
    const s = S(), P = App.path(), g = today().g; g[id] = (g[id] || 0) + 1; s.last[id] = ++s.n; s.stars += 3; const step = P.ids[P.at] === id; if (step) P.at++; save(); const gift = P.at >= 5 && !today().gift, up = H.L.up, y = up ? ['New level!', 'नया लेवल!'] : UI.yes(); H.L.up = 0;
    UI.back = App.home; UI.show({ scene: 'night', cls: 'win', bar: false, html: `<h2>${y[0]}</h2><div class="three">${ART.pic('star')}${ART.pic('star')}${ART.pic('star')}</div><div class="cheer">${ART.hero(s.hero, 'fly')}${ART.pic(id === 'mann' || id === 'kheer' ? 'mummy' : 'papa')}</div><div class="row"><button class="rb wh" id="wagain" aria-label="Play again">${ART.pic('again')}</button><button class="big go" id="wnext" aria-label="Next">${gift ? ART.pic('gift') : ART.pic('play')}</button><button class="rb wh" id="whome" aria-label="Home">${ART.pic('home')}</button></div>` }); UI.party();
    const next = () => { X.good(); if (gift) return App.gift(); if (App.over()) return App.sleep(); step && P.at < 5 ? App.play(P.ids[P.at]) : App.home(); };
    $('#wnext').onclick = next; $('#wagain').onclick = () => { X.tap(); App.over() ? App.sleep() : App.play(id); }; $('#whome').onclick = () => { X.tap(); App.home(); };
    UI.act(`${y[0]} You got three stars! ${gift ? 'Tap the gift!' : step ? 'Tap the arrow for the next game.' : ''}`, `${y[1]} तुम्हें तीन तारे मिले! ${gift ? 'तोहफ़े पर टैप करो!' : step ? 'अगले गेम के लिए तीर पर टैप करो।' : ''}`, $('#wnext'));
  };

  /* if something ever breaks inside a game, take him home instead of leaving him stuck */
  let falls = 0; const rescue = () => { if (falls++ < 5 && !UI.stage.classList.contains('home')) setTimeout(App.home, 50); };
  addEventListener('unhandledrejection', rescue); addEventListener('error', e => { if (e.error) rescue(); });

  /* pressing Back on the phone goes one screen back, not out of the game */
  try { history.pushState({ hc: 1 }, ''); addEventListener('popstate', () => { history.pushState({ hc: 1 }, ''); if (!UI.stage.classList.contains('start')) (UI.back || App.home)(); }); } catch (e) { /* ignore */ }
  document.addEventListener('contextmenu', e => { if (!/INPUT|TEXTAREA/.test(e.target.tagName)) e.preventDefault(); });
  document.addEventListener('gesturestart', e => e.preventDefault());
  App.start();
})();

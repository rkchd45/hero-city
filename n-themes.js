/* Themes: one tap changes the whole look. Every place in the game gets the theme's own background, except the four places that tell a story
   (kitchen, shop, cricket ground and the rocket pad). To add a theme: write one more picture here and one line in LIST. */
(function () {
  'use strict';
  const { c, e, r, p, l } = ART.k, base = ART.scene, N = ART.nested, S = H.S;
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join(''), at = (n, x, y, s, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s / 100})">${ART.inner(n)}</g>`;
  const sky = (id, ...a) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${a.map(([o, k]) => `<stop offset="${o}" stop-color="${k}"/>`).join('')}</linearGradient></defs>${r(0, 0, 800, 800, 0, `url(#${id})`)}`;
  const stars = (n, h) => many(n, i => c((i * 137 + 31) % 800, (i * 89 + 17) % h, 1.4 + i % 3, '#fff', `opacity="${.4 + (i % 5) / 9}"`));
  /* the metro needs a line to run on, whatever the theme */
  const rail = r(0, 560, 800, 26, 0, '#4d3f55') + r(0, 566, 800, 5, 0, '#cfd6e4') + r(0, 578, 800, 5, 0, '#cfd6e4');
  const burst = (x, y, q, k) => `<g class="fwk" style="--d:${(x % 7) * .4}s">${many(12, i => { const a = i * Math.PI / 6; return l(`M${(x + Math.cos(a) * q * .35).toFixed(1)} ${(y + Math.sin(a) * q * .35).toFixed(1)}L${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`, k, 5); })}${c(x, y, q * .16, '#fff3b0')}</g>`;
  const weed = (x, h, k) => l(`M${x} 720c-26-${h * .25} 26-${h * .4} 0-${h * .6}s22-${h * .3} 4-${h}`, k, 13);
  const frond = (x, y, t, k) => `<g transform="translate(${x} ${y}) rotate(${t})">${p('M0 0C60-70 170-90 260-40 170-46 90-20 0 0z', k) + l('M0 0C70-46 160-62 250-42', '#ffffff40', 4)}</g>`;

  const DRAW = {
    space: () => sky('t1', [0, '#0f0c33'], [.6, '#3c2a86'], [1, '#7a4fb8']) + stars(90, 640) + at('planet', 560, 70, 170) + at('earth', 60, 130, 120) + `<g class="drift">${at('rocket', 330, 210, 90, 38)}</g>` + l('M640 330l70-34M652 352l54-26', '#fff', 3, 'opacity=".6"') +
      p('M0 640c150-60 300-20 430-16s250-34 370 0v180H0z', '#8d86b8') + p('M0 700c190-40 460 0 800-18v120H0z', '#756da3') + e(150, 716, 62, 13, '#5f578c') + e(560, 744, 86, 16, '#5f578c') + e(390, 690, 34, 8, '#5f578c') + e(700, 690, 40, 9, '#5f578c'),
    jungle: () => sky('t2', [0, '#9be7ff'], [.5, '#e4fbd0'], [1, '#c9f0a8']) + many(5, i => p(`M${400 + i * 90 - 180} 0l${-60 + i * 34} 620h70l${20 - i * 4}-620z`, '#fff', 'opacity=".22"')) + many(9, i => e(i * 105, 470 + (i % 3) * 26, 92, 130, i % 2 ? '#5fb868' : '#74c776')) + many(7, i => e(40 + i * 130, 560 + (i % 2) * 24, 96, 96, i % 2 ? '#3f9c50' : '#4cab5b')) +
      l('M120 0c20 90-16 150 6 232M690 0c-16 80 22 130-4 200', '#2f7d40', 9) + many(6, i => e(i % 2 ? 690 - (i * 3) : 120 + i * 3, 40 + i * 34, 16, 8, '#46b563', `transform="rotate(${i % 2 ? -30 : 30} ${i % 2 ? 690 : 120} ${40 + i * 34})"`)) + at('monkey', 66, 224, 116) + at('parrot', 640, 190, 100) +
      p('M0 640c170-50 330-14 460-10s240-24 340 0v170H0z', '#3f9c50') + p('M0 716c200-34 480 10 800-16v100H0z', '#2f8542') + frond(-10, 690, -8, '#2f9e4f') + frond(-20, 760, -30, '#46b563') + `<g transform="translate(800 0) scale(-1 1)">${frond(-10, 700, -10, '#2f9e4f') + frond(-20, 770, -32, '#46b563')}</g>` + many(7, i => c(170 + i * 76, 726 + (i % 3) * 18, 8, ['#ff4f6d', '#ffc02e', '#fff', '#a56be0'][i % 4])),
    ocean: () => sky('t3', [0, '#5fd4ff'], [.45, '#2f9be8'], [1, '#1c5cb8']) + many(5, i => p(`M${120 + i * 150} 0l-50 560h80l30-560z`, '#fff', 'opacity=".12"')) + many(26, i => c((i * 97 + 40) % 800, (i * 61 + 60) % 620, 4 + i % 4 * 3, 'none', 'stroke="#fff" stroke-width="2.5" opacity=".55"')) +
      `<g class="drift">${at('fish', 90, 200, 110) + at('fish', 200, 330, 64)}</g>` + `<g transform="translate(760 130) scale(-1 1)">${at('fish', 0, 0, 90) + at('fish', 100, 210, 60)}</g>` + weed(70, 230, '#2fae6a') + weed(112, 170, '#46c768') + weed(700, 250, '#2fae6a') + weed(748, 180, '#46c768') + weed(400, 120, '#2fae6a') +
      p('M0 680c160-36 330-6 470-10s230-22 330 0v130H0z', '#ffe0a0') + p('M0 740c220-26 500 8 800-12v72H0z', '#f7cd82') + [[210, 700, '#ff7a92'], [600, 706, '#ff9d1f']].map(([x, y, k]) => l(`M${x} ${y}v-56M${x} ${y - 20}l-26-30M${x} ${y - 26}l28-34M${x - 14} ${y - 36}v-26M${x + 16} ${y - 40}v-28`, k, 13)).join('') + at('star', 470, 716, 54, 12),
    stadium: () => sky('t4', [0, '#241a5e'], [.5, '#7a4fb8'], [.72, '#ff9f7a']) + stars(30, 240) + [[110, 1], [690, 1]].map(([x]) => r(x - 6, 170, 12, 330, 3, '#b9b2cc') + r(x - 56, 104, 112, 74, 8, '#4d4680') + many(8, i => c(x - 40 + (i % 4) * 27, 124 + (i > 3 ? 32 : 0), 10, '#fff8d0')) + c(x, 140, 110, '#fff8d0', 'opacity=".16"')).join('') +
      p('M0 440c200-80 600-80 800 0v90H0z', '#4a3f8f') + many(96, i => c(12 + (i % 32) * 25.5, 446 + Math.floor(i / 32) * 22 - Math.sin((i % 32) / 31 * Math.PI) * 42, 8, ['#ffc02e', '#ff6a86', '#fff', '#46c768', '#8fdcff'][(i * 7 + (i / 32 | 0)) % 5])) + r(0, 514, 800, 18, 0, '#fff') + ['#ef3b4c', '#ffc02e', '#46b563', '#2f8fe8', '#ff9d1f'].map((k, i) => r(24 + i * 156, 517, 128, 12, 3, k)).join('') +
      p('M0 532h800v268H0z', '#4fb85e') + p('M0 532h800v36H0zM0 616h800v46H0zM0 716h800v84H0z', '#45a654') + p('M90 800l110-160h400l110 160z', '#e6c98e') + l('M214 668h372M140 764h520', '#fff', 5),
    diwali: () => sky('t5', [0, '#1a0f3d'], [.6, '#5b2a7a'], [1, '#c0508a']) + stars(50, 400) + burst(170, 200, 92, '#ffc02e') + burst(610, 160, 104, '#ff6a92') + burst(410, 300, 70, '#7fe0ff') + burst(720, 340, 56, '#9df0a5') + l('M0 40c130 80 270 80 400 0s270-80 400 0', '#8a5a2b', 4) + many(20, i => { const x = 12 + i * 41; return c(x, 40 + Math.sin(x / 400 * Math.PI) * 58 * (x < 400 ? 1 : -.98) + 6, 9, ['#ffd23e', '#ff6a2b', '#ff4f8b', '#7fe0ff'][i % 4]); }) +
      p('M0 600V470h90v-60h110v90h70v-120h130v140h70v-70h110v60h70V400h100v200z', '#2c1650') + many(16, i => r(24 + i * 49, 500 + (i % 3) * 26, 18, 22, 3, '#ffd23e')) + p('M0 600c200-24 600-24 800 0v200H0z', '#7a3f8f') + p('M0 690c200-24 600-24 800 0v110H0z', '#6a337f') +
      `<g transform="translate(400 716) scale(1 .42)">${many(12, i => `<g transform="rotate(${i * 30})">${e(0, -104, 22, 40, ['#ff4f8b', '#ffc02e', '#46b563'][i % 3])}</g>`) + many(8, i => `<g transform="rotate(${i * 45})">${e(0, -50, 15, 28, ['#7fe0ff', '#ff9d1f'][i % 2])}</g>`) + c(0, 0, 24, '#fff')}</g>` + [60, 170, 560, 670].map(x => at('diya', x, 640, 74)).join('')
  };
  const LIST = [['city', 'City', 'शहर', 'metro', '#5d64d8'], ['space', 'Space', 'अंतरिक्ष', 'planet', '#3c2a86'], ['jungle', 'Jungle', 'जंगल', 'tree', '#4cab5b'], ['ocean', 'Ocean', 'समुद्र', 'fish', '#2f9be8'], ['stadium', 'Stadium', 'स्टेडियम', 'trophy', '#5b3f9e'], ['diwali', 'Diwali', 'दिवाली', 'diya', '#5b2a7a']];
  const STORY = ['kitchen', 'shop', 'ground', 'space'], cur = () => LIST[S().theme % LIST.length] || LIST[0], cache = {};
  ART.scene = n => { const t = cur()[0]; if (t === 'city' || STORY.includes(n)) return base(n); const id = t + (n === 'metro' ? 'm' : ''); return cache[id] || (cache[id] = `<svg class="scene" viewBox="0 0 800 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${DRAW[t]()}${n === 'metro' ? rail : ''}</svg>`); };
  const paint = () => { const t = cur(); H.app.dataset.theme = t[0]; document.documentElement.style.background = document.body.style.background = t[4]; const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = t[4]; };
  /* one tap: the next theme, at once, on whatever screen he is */
  App.theme = i => { const s = S(); s.theme = i == null ? (s.theme + 1) % LIST.length : i; H.save(); paint(); H.redraw(); return cur(); };
  App.themes = LIST; App.themeNow = cur; paint();

  /* full screen: iPads, Android phones and laptops can do it from a button. iPhones only through "Add to Home Screen" */
  const el = document.documentElement, can = () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled) && !!(el.requestFullscreen || el.webkitRequestFullscreen), isOn = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  App.installed = () => navigator.standalone === true || ['fullscreen', 'standalone'].some(m => window.matchMedia && matchMedia(`(display-mode: ${m})`).matches && !isOn());
  App.isFull = isOn; App.canFull = can;
  App.full = async () => {
    try { if (isOn()) { await (document.exitFullscreen || document.webkitExitFullscreen).call(document); return 'off'; } if (!can()) return 'no'; const q = (el.requestFullscreen || el.webkitRequestFullscreen).call(el, { navigationUI: 'hide' }); if (q && q.then) await q; return 'on'; } catch (x) { return 'no'; }
  };
})();

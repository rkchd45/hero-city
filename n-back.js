/* Loaded only with the old game: puts one button in Papa's corner that returns to the new game. */
(function () {
  'use strict';
  const put = () => {
    const sheet = document.querySelector('#stage.papac .sheet:not(.first)'); if (sheet && !sheet.querySelector('#tonew')) { const d = document.createElement('div'); d.innerHTML = '<h2 style="margin-top:4px">Game version</h2><p class="note">This is the old game. His progress is the same in both.</p><button class="play" id="tonew">Use the new game</button>'; sheet.prepend(d); d.querySelector('#tonew').onclick = () => { try { localStorage.setItem('herocity1.ver', '3'); } catch (e) { /* ignore */ } location.reload(); }; }
    const st = document.querySelector('#stage.start'); if (st && !st.querySelector('.oldv')) { const t = document.createElement('p'); t.className = 'oldv'; t.textContent = 'Old version. Change it in the grown-ups’ corner.'; t.style.cssText = 'position:absolute;left:12px;top:10px;margin:0;font-size:14px;line-height:1.2;color:#fff;background:#0004;border-radius:10px;padding:5px 10px'; st.append(t); }
  };
  new MutationObserver(put).observe(document.querySelector('#stage'), { childList: true }); put();
})();

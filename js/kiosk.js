// Exhibition kiosk mode — only when the page is opened with ?kiosk (the "PSST 전시 시작" launcher does this).
// After IDLE ms with no mouse, wheel, key or touch input, the page glides back to the top for the next visitor.
(() => {
'use strict';
if (!new URLSearchParams(location.search).has('kiosk')) return;

const IDLE = 90 * 1000;
const BOOTH = ['', 'localhost', '127.0.0.1'].includes(location.hostname);   // the exhibition iMac; on the public site nothing resets or locks
// the page normally stops growing at 1512 px (--u capped at 1px); the iMac is 2560 wide, so fill the screen instead
document.documentElement.style.setProperty('--u', 'calc(100vw / 1512)');
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0, 0);

let timer = 0;
function reset() {
  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  if (scrollY > 0) scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
function poke() { clearTimeout(timer); if (BOOTH) timer = setTimeout(reset, IDLE); }
['pointermove', 'pointerdown', 'wheel', 'keydown', 'touchstart'].forEach(t => addEventListener(t, poke, { passive: true, capture: true }));
poke();

// inside exhibit.html (manual on the left, research notes on the right): tell the frame which section is being read,
// and let it scroll us to a section or count its clicks as activity
if (window.parent !== window) {
  const ids = ['hero', 'logo', 'type', 'tool-type', 'form', 'tool-ribbon', 'color', 'tool-bg', 'plugin', 'appear', 'variants', 'mock', 'photos'];
  const secs = ids.map(id => document.getElementById(id)).filter(Boolean);
  let last = '';
  const report = () => {
    const line = innerHeight * .42;
    let cur = secs[0];
    for (const s of secs) if (s.getBoundingClientRect().top <= line) cur = s;
    // at the very bottom the last short sections never reach the line
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = secs[secs.length - 1];
    if (cur && cur.id !== last) { last = cur.id; parent.postMessage({ passt: 'section', id: last }, '*'); }
  };
  addEventListener('scroll', report, { passive: true });
  addEventListener('load', report);
  setTimeout(report, 300);
  addEventListener('message', e => {
    const d = e.data || {};
    if (d.passt === 'poke') poke();
    if (d.passt === 'goto') { const el = document.getElementById(d.id); if (el) { poke(); scrollTo({ top: el.getBoundingClientRect().top + scrollY - 48, behavior: 'smooth' }); } }
  });
}

// keep the layout as designed: no right-click menu, no cmd/ctrl zoom
if (!BOOTH) return;
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && ['=', '+', '-', '0'].includes(e.key)) e.preventDefault();
});
})();

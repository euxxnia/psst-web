// Top bar for the web manual: shows once the hero is passed and marks the section in view.
(() => {
'use strict';
const nav = document.getElementById('nav'), hero = document.getElementById('hero');
if (!nav || !hero) return;
new IntersectionObserver(([e]) => nav.classList.toggle('show', !e.isIntersecting), { threshold: .05 }).observe(hero);

const links = [...nav.querySelectorAll('a.lk')];
const secs = links.map(a => document.querySelector(a.getAttribute('href')));
function mark() {
  const y = innerHeight * .35;
  let cur = -1;
  secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < y) cur = i; });
  links.forEach((a, i) => a.classList.toggle('on', i === cur));
}
let ticking = false;
addEventListener('scroll', () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { ticking = false; mark(); });
}, { passive: true });
mark();

// the films only play while they are on screen
document.querySelectorAll('#plugin video').forEach(v => {
  new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: .2 }).observe(v);
});
})();

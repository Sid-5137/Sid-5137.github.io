// The Projects menu closes like a Mac menu: click elsewhere, press Escape or tab out of it.
var menu = document.querySelector('.menu');
document.addEventListener('click', function (e) { if (menu.open && !menu.contains(e.target)) menu.open = false; });
menu.addEventListener('focusout', function (e) { if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false; });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
// One button stops every GIF, and the choice carries over to the other pages.
var button = document.getElementById('still'), wants = matchMedia('(prefers-reduced-motion: reduce)').matches;
var saved = null; try { saved = localStorage.getItem('calm'); } catch (e) {}
function set(calm) {
  document.querySelectorAll('source').forEach(function (s) { s.media = calm ? 'all' : 'not all'; });
  button.textContent = calm ? 'Play animations' : 'Stop animations';
}
if (!wants) {
  button.hidden = false; var calm = saved === '1'; set(calm);
  button.addEventListener('click', function () { calm = !calm; set(calm); try { localStorage.setItem('calm', calm ? '1' : '0'); } catch (e) {} });
}
// Windows: press one to bring it to the front, drag it by its title bar.
var desk = matchMedia('(min-width: 870px) and (min-height: 560px)'), wins = [].slice.call(document.querySelectorAll('.win'));
function front(w) { wins.forEach(function (o) { o.classList.toggle('back', o !== w); o.classList.toggle('front', o === w); }); }
wins.forEach(function (w) {
  var x = 0, y = 0, bar = w.querySelector('.title');
  w.addEventListener('pointerdown', function () { if (desk.matches) front(w); });
  w.addEventListener('focusin', function () { if (desk.matches) front(w); });
  bar.addEventListener('pointerdown', function (e) {
    if (!desk.matches || e.button || e.target.closest('a')) return;
    var r = bar.getBoundingClientRect(), sx = e.clientX - x, sy = e.clientY - y, ox = r.left - x, oy = r.top - y;
    bar.setPointerCapture(e.pointerId);
    function move(m) {
      x = Math.min(innerWidth - 80 - ox, Math.max(80 - r.width - ox, m.clientX - sx)); y = Math.min(innerHeight - 40 - oy, Math.max(40 - oy, m.clientY - sy));
      w.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    }
    function drop() { bar.removeEventListener('pointermove', move); }
    bar.addEventListener('pointermove', move); bar.addEventListener('pointerup', drop, {once: true}); bar.addEventListener('pointercancel', drop, {once: true});
  });
});
desk.addEventListener('change', function () { wins.forEach(function (w) { w.style.transform = ''; }); });
// With nothing chosen, the scrolling keys move the front window, since the desktop itself never scrolls.
document.addEventListener('keydown', function (e) {
  var by = {ArrowDown: 40, ArrowUp: -40, PageDown: 400, PageUp: -400, ' ': e.shiftKey ? -400 : 400, Home: -1e5, End: 1e5}[e.key];
  if (!by || !desk.matches || document.activeElement !== document.body || e.ctrlKey || e.metaKey || e.altKey) return;
  (document.querySelector('.win:not(.back) .body')).scrollBy(0, by); e.preventDefault();
});
// Balloon help says what a project does.
var tip = document.body.appendChild(document.createElement('div')), later; tip.id = 'balloon'; tip.hidden = true; tip.setAttribute('aria-hidden', 'true');
function hide() { clearTimeout(later); tip.hidden = true; }
document.querySelectorAll('[data-what]').forEach(function (a) {
  a.setAttribute('aria-description', a.dataset.what);
  function show() {
    if (!desk.matches) return;
    tip.textContent = a.dataset.what; tip.hidden = false;
    var r = a.querySelector('img').getBoundingClientRect(), mid = r.left + r.width / 2, left = Math.max(6, Math.min(innerWidth - tip.offsetWidth - 6, mid - tip.offsetWidth / 2));
    tip.style.left = left + 'px'; tip.style.top = r.top - tip.offsetHeight - 9 + 'px'; tip.style.setProperty('--tip', mid - left - 2 + 'px');
  }
  a.addEventListener('mouseenter', function () { clearTimeout(later); later = setTimeout(show, 350); }); a.addEventListener('mouseleave', hide);
  a.addEventListener('focus', function () { if (a.matches(':focus-visible')) show(); }); a.addEventListener('blur', hide);
});
document.addEventListener('scroll', hide, true); document.addEventListener('pointerdown', hide);

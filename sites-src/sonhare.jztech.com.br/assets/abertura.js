// Abertura da Sonhare (landing e bio): 1 vez por sessão (a mesma chave nas duas páginas).
// Tocar, rolar ou teclar pula na hora; nunca bloqueia clique (pointer-events: none no CSS).
(function () {
  var d = document, ab = d.querySelector('.abertura');
  if (!ab) return;
  var viu = false;
  try { viu = sessionStorage.getItem('sonhare-abertura') === '1'; sessionStorage.setItem('sonhare-abertura', '1'); } catch (e) {}
  if (viu || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { ab.classList.add('fim'); d.documentElement.classList.add('aberto'); return; }

  requestAnimationFrame(function () { ab.classList.add('vai'); });
  var eventos = ['pointerdown', 'keydown', 'wheel', 'touchstart'], foi = false, t;
  function abre() {
    if (foi) return;
    foi = true; clearTimeout(t);
    ab.classList.add('abre');
    d.documentElement.classList.add('chegando', 'aberto');
    setTimeout(fim, 950);
  }
  function fim() {
    ab.classList.add('fim');
    d.documentElement.classList.remove('chegando');
    eventos.forEach(function (e) { window.removeEventListener(e, abre); });
  }
  requestAnimationFrame(function () { t = setTimeout(abre, 1650); });
  eventos.forEach(function (e) { window.addEventListener(e, abre, { passive: true }); });
})();

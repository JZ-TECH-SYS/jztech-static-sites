// Grupo Sonhare — abertura (portas do guarda-roupa), topo, gaveta, revelar ao rolar, FAQ e botão de subir.
(function () {
  var d = document, raiz = d.documentElement;
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Abertura: só na 1ª visita da sessão; nunca bloqueia clique (pointer-events: none no CSS)
  var ab = d.querySelector('.abertura');
  if (ab) {
    var viu = false;
    try { viu = sessionStorage.getItem('sonhare-abertura') === '1'; sessionStorage.setItem('sonhare-abertura', '1'); } catch (e) {}
    if (viu || calmo) ab.classList.add('fim');
    else {
      setTimeout(function () { ab.classList.add('abre'); }, 1900);
      setTimeout(function () { ab.classList.add('fim'); }, 3200);
    }
  }

  // Topo fica sólido depois de rolar; botão de subir aparece
  var topo = d.querySelector('.topo'), subir = d.querySelector('.subir');
  function rolou() {
    var y = window.scrollY > 40;
    if (topo) topo.classList.toggle('solido', y);
    if (subir) subir.classList.toggle('on', window.scrollY > 700);
  }
  window.addEventListener('scroll', rolou, { passive: true }); rolou();
  if (subir) subir.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: calmo ? 'auto' : 'smooth' }); });

  // Gaveta do celular (pela direita)
  var hamb = d.querySelector('.hamb'), gav = d.getElementById('gaveta'), veu = d.querySelector('.veu');
  function gaveta(abrir) {
    if (!gav) return;
    gav.classList.toggle('aberta', abrir); veu.classList.toggle('on', abrir);
    hamb.setAttribute('aria-expanded', abrir ? 'true' : 'false');
    if (abrir) gav.querySelector('button').focus(); else hamb.focus();
  }
  if (hamb) {
    hamb.addEventListener('click', function () { gaveta(true); });
    gav.querySelector('button').addEventListener('click', function () { gaveta(false); });
    veu.addEventListener('click', function () { gaveta(false); });
    gav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { gaveta(false); }); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && gav.classList.contains('aberta')) gaveta(false); });
  }

  // Revelar ao rolar
  var itens = d.querySelectorAll('.revela');
  if ('IntersectionObserver' in window && !calmo) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    itens.forEach(function (el) { io.observe(el); });
  } else itens.forEach(function (el) { el.classList.add('on'); });

  // FAQ: uma aberta por vez
  var faqs = d.querySelectorAll('.faq details');
  faqs.forEach(function (x) {
    x.addEventListener('toggle', function () { if (x.open) faqs.forEach(function (o) { if (o !== x) o.open = false; }); });
  });
})();

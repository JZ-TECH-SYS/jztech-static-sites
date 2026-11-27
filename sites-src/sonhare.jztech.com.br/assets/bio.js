// Bio da Sonhare: vitrine 3D giratória (arrastar gira, tocar abre o produto) e o menu de atendimento que abre e fecha.
(function () {
  var d = document, calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- o que está abaixo da tela entra suave quando aparece ao rolar ----------
  if ('IntersectionObserver' in window && !calmo) {
    var ver = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('espera'); e.target.classList.add('chega'); ver.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    [].forEach.call(d.querySelectorAll('.entra'), function (el) {
      if (el.getBoundingClientRect().top > window.innerHeight) { el.classList.add('espera'); ver.observe(el); }
    });
  }

  // ---------- atendimento das lojas ----------
  var atend = d.querySelector('.atend'), botao = atend && atend.querySelector('.atend-bt'), painel = atend && atend.querySelector('.atend-painel');
  function abrir(sim) {
    atend.classList.toggle('aberta', sim);
    botao.setAttribute('aria-expanded', String(sim));
    if (sim) painel.removeAttribute('inert'); else painel.setAttribute('inert', '');
  }
  if (atend) {
    botao.addEventListener('click', function () { abrir(!atend.classList.contains('aberta')); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && atend.classList.contains('aberta')) { abrir(false); botao.focus(); } });
    d.addEventListener('click', function (e) { if (atend.classList.contains('aberta') && !atend.contains(e.target)) abrir(false); });
  }

  // ---------- vitrine: carrossel 3D ----------
  // O produto do centro fica grande e de frente; os outros ficam em fila para os lados, virados e afundando.
  // A fila desliza sozinha; arrastar passa/volta; mouse em cima espera o clique; tocar abre o produto.
  var fila = d.querySelector('.v3-anel');
  if (!fila) return;
  var cards = [].slice.call(fila.querySelectorAll('.v3-card')), n = cards.length;
  var atual = 0, ESPERA = 2600, timer = 0, visivel = true;

  function arruma() {
    cards.forEach(function (c, i) {
      var off = ((i - atual) % n + n + Math.floor(n / 2)) % n - Math.floor(n / 2);   // -4..3
      var abs = Math.abs(off), st = c.style;
      st.setProperty('--off', off); st.setProperty('--abs', abs);
      st.zIndex = String(10 - abs);
      c.classList.toggle('frente', off === 0);
      c.classList.toggle('longe', abs >= 3);
      c.tabIndex = off === 0 ? 0 : -1;
      c.setAttribute('aria-hidden', off === 0 ? 'false' : 'true');
    });
  }
  function passa(dir) { atual = (atual + dir + n) % n; arruma(); }
  function agenda() { clearTimeout(timer); if (!calmo) timer = setTimeout(function () { if (visivel && !d.hidden) passa(1); agenda(); }, ESPERA); }
  arruma(); fila.classList.add('pronto'); agenda();

  var palco = fila.parentNode, x0 = 0, andou = 0, segurando = false;
  palco.addEventListener('pointerdown', function (e) { segurando = true; x0 = e.clientX; andou = 0; clearTimeout(timer); });
  palco.addEventListener('pointermove', function (e) { if (segurando) andou = e.clientX - x0; });
  function solta() { if (!segurando) return; segurando = false; if (Math.abs(andou) > 40) passa(andou < 0 ? 1 : -1); agenda(); }
  palco.addEventListener('pointerup', solta);
  palco.addEventListener('pointercancel', solta);
  palco.addEventListener('pointerleave', solta);
  palco.addEventListener('click', function (e) {
    if (Math.abs(andou) > 6) { e.preventDefault(); e.stopPropagation(); return; }
    var c = e.target.closest('.v3-card');                               // tocou num do lado: traz para o centro
    if (c && !c.classList.contains('frente')) { e.preventDefault(); passa(+c.style.getPropertyValue('--off')); agenda(); }
  }, true);
  palco.addEventListener('mouseenter', function () { clearTimeout(timer); });
  palco.addEventListener('mouseleave', agenda);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visivel = es[0].isIntersecting; }).observe(palco);
})();

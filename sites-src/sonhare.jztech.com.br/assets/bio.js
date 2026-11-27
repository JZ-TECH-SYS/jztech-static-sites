// Bio da Sonhare: vitrine 3D giratória (arrastar gira, tocar abre o produto) e o menu de atendimento que abre e fecha.
(function () {
  var d = document, calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

  // ---------- vitrine 3D ----------
  var anel = d.querySelector('.v3-anel');
  if (!anel) return;
  var cards = [].slice.call(anel.querySelectorAll('.v3-card')), n = cards.length, passo = 360 / n;
  var ang = 0, vel = 0, arrastando = false, x0 = 0, andou = 0, ultimo = 0, parado = 0, visivel = true;
  var GIRO = calmo ? 0 : -9; // graus por segundo

  function desenha() {
    anel.style.setProperty('--ang', ang.toFixed(2) + 'deg');
    for (var i = 0; i < n; i++) {
      var a = ((i * passo + ang) % 360 + 360) % 360;              // 0 = de frente
      var frente = (Math.cos(a * Math.PI / 180) + 1) / 2;          // 1 na frente, 0 atrás
      cards[i].style.opacity = (0.28 + 0.72 * frente).toFixed(3);
      cards[i].style.filter = 'brightness(' + (0.45 + 0.55 * frente).toFixed(3) + ')';
      cards[i].classList.toggle('frente', frente > 0.96);
    }
  }
  function quadro(t) {
    var dt = ultimo ? Math.min(0.05, (t - ultimo) / 1000) : 0; ultimo = t;
    if (!arrastando && visivel) {
      if (Math.abs(vel) > 2) { ang += vel * dt; vel *= Math.pow(0.04, dt); parado = t; }
      else if (t - parado > 2200) ang += GIRO * dt;
    }
    desenha();
    requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);

  var palco = anel.parentNode;
  palco.addEventListener('pointerdown', function (e) {
    arrastando = true; x0 = e.clientX; andou = 0; vel = 0; palco.setPointerCapture(e.pointerId);
  });
  palco.addEventListener('pointermove', function (e) {
    if (!arrastando) return;
    var dx = e.clientX - x0; x0 = e.clientX; andou += Math.abs(dx);
    ang += dx * 0.35; vel = dx * 0.35 * 60;
  });
  function solta() { arrastando = false; parado = performance.now(); }
  palco.addEventListener('pointerup', solta);
  palco.addEventListener('pointercancel', solta);
  // arrastou = girou, não abre o produto
  palco.addEventListener('click', function (e) { if (andou > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
  // teclado: o produto focado vem para a frente
  cards.forEach(function (c, i) { c.addEventListener('focus', function () { ang = -i * passo; vel = 0; parado = performance.now(); }); });

  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visivel = es[0].isIntersecting; }).observe(palco);
  d.addEventListener('visibilitychange', function () { ultimo = 0; });
})();

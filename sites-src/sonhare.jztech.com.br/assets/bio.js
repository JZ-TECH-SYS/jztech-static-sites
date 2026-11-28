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
  if (!fila || fila.closest('.hero')) return;
  var cards = [].slice.call(fila.querySelectorAll('.v3-card')), n = cards.length;
  var vitrine = fila.parentNode.parentNode;
  var controles = vitrine.querySelector('.v3-controles');
  var anterior = controles.querySelector('.v3-anterior'), proximo = controles.querySelector('.v3-proximo');
  var botaoPausa = controles.querySelector('.v3-pausa');
  var atual = 0, ESPERA = 2600, timer = 0, visivel = true;
  var pausaManual = false, pausaMouse = false, pausaFoco = false;
  botaoPausa.hidden = calmo;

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
  function agenda() {
    clearTimeout(timer);
    if (!calmo && visivel && !d.hidden && !pausaManual && !pausaMouse && !pausaFoco) {
      timer = setTimeout(function () { passa(1); }, ESPERA);
    }
  }
  function passa(dir) { atual = (atual + dir + n) % n; arruma(); agenda(); }
  botaoPausa.addEventListener('click', function () {
    pausaManual = !pausaManual;
    if (!pausaManual) { pausaMouse = false; pausaFoco = false; }
    botaoPausa.textContent = pausaManual ? 'Retomar produtos' : 'Pausar produtos';
    botaoPausa.setAttribute('aria-label', pausaManual ? 'Retomar rotação automática dos produtos' : 'Pausar rotação automática dos produtos');
    agenda();
  });
  anterior.addEventListener('click', function () { passa(-1); });
  proximo.addEventListener('click', function () { passa(1); });
  arruma(); fila.classList.add('pronto'); vitrine.classList.add('carousel-ready');
  agenda();

  var palco = fila.parentNode, x0 = 0, y0 = 0, andou = 0, segurando = false;
  palco.addEventListener('pointerdown', function (e) {
    segurando = true; x0 = e.clientX; y0 = e.clientY; andou = 0; clearTimeout(timer);
  });
  palco.addEventListener('pointermove', function (e) {
    if (!segurando) return;
    var dx = e.clientX - x0, dy = e.clientY - y0;
    andou = Math.abs(dx) > Math.abs(dy) ? dx : 0;
    // prende o ponteiro só quando começa a arrastar: prender no aperto roubava o clique do link no PC
    if (Math.abs(andou) > 6 && palco.setPointerCapture && !palco.hasPointerCapture(e.pointerId)) palco.setPointerCapture(e.pointerId);
    if (Math.abs(andou) > 6) { palco.classList.add('arrastando'); rola(andou); }   // o carrossel inteiro rola junto com o mouse/dedo
  });
  function passo() { return (cards[0].offsetWidth || 200) * .62; }   // distância entre dois cartões (o CSS anda 62% da largura por posição)
  function rola(dx) {   // posição quebrada: cada cartão anda no próprio trilho, como uma roleta
    var f = -dx / passo();
    f = Math.max(-.45, Math.min(.45, f));   // só um pouquinho para cada lado (menos de meio cartão): o layout nunca quebra
    cards.forEach(function (c, i) {
      var off = ((i - atual) % n + n + Math.floor(n / 2)) % n - Math.floor(n / 2), o = off - f;
      if (o < -n / 2) o += n; else if (o >= n / 2) o -= n;   // carrossel infinito: o cartão da ponta dá a volta
      c.style.setProperty('--off', o.toFixed(3)); c.style.setProperty('--abs', Math.abs(o).toFixed(3)); c.style.zIndex = String(Math.round(10 - Math.abs(o) * 2));
    });
  }
  function solta() {
    if (!segurando) return; segurando = false; palco.classList.remove('arrastando');
    var anda = Math.abs(andou) > 40 ? (andou < 0 ? 1 : -1) : 0;   // soltou depois de puxar: vai para o produto daquele lado
    if (anda) passa(anda); else { arruma(); agenda(); }
  }
  palco.addEventListener('pointerup', solta);
  palco.addEventListener('pointercancel', solta);
  window.addEventListener('pointerup', solta);
  window.addEventListener('pointercancel', solta);
  palco.addEventListener('click', function (e) {
    if (e.detail !== 0 && Math.abs(andou) > 6) { e.preventDefault(); e.stopPropagation(); andou = 0; return; }
    // tocou num cartão (do meio ou do lado): o link abre o produto na loja, igual à vitrine da landing; arrastar só gira
  }, true);
  vitrine.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { pausaMouse = true; agenda(); } });
  vitrine.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { pausaMouse = false; agenda(); } });
  vitrine.addEventListener('focusin', function () { pausaFoco = true; agenda(); });
  vitrine.addEventListener('focusout', function (e) {
    if (!e.relatedTarget || !vitrine.contains(e.relatedTarget)) { pausaFoco = false; agenda(); }
  });
  d.addEventListener('visibilitychange', agenda);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
    visivel = es[0].isIntersecting;
    agenda();
  }).observe(palco);
})();

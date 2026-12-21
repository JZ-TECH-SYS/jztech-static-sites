(function () {
  'use strict';
  document.documentElement.classList.remove('sem-js');
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var capa = document.getElementById('capa');
  var caderno = document.getElementById('caderno');

  // tocar na abertura pula direto para a bio
  var observando = false;
  function mostra(b) {
    b.classList.add('mostra');
    b.querySelectorAll('.checklist li').forEach(function (li, k) {
      setTimeout(function () { li.classList.add('feito'); }, 350 + 140 * k);
    });
  }
  // cada bloco anima ao aparecer na tela: polaroides prendem, ficha encaixa, caixinhas se marcam
  function observa() {
    if (observando) return; observando = true;
    var blocos = document.querySelectorAll('.bloco');
    if (!('IntersectionObserver' in window)) { blocos.forEach(mostra); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { mostra(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.2 });
    blocos.forEach(function (b) { io.observe(b); });
  }
  var terminou = false;
  var fim = function () { if (terminou) return; terminou = true; if (caderno) caderno.classList.remove('intro'); observa(); };
  // a abertura só começa com a letra e as fotos prontas, para nada entrar depois dela (máx. 2,5 s de espera)
  var raiz = document.documentElement, solto = false;
  function solta() {
    if (solto) return; solto = true;
    raiz.classList.remove('espera');
    if (capa && caderno) {
      var pula = function () { caderno.classList.add('pulou'); capa.classList.add('pula'); document.removeEventListener('pointerdown', pula); fim(); };
      document.addEventListener('pointerdown', pula);
      // o conteúdo só entra quando a capa terminou de sair de verdade (aparelho lento atrasa a animação, não o relógio)
      var acabou = function () { document.removeEventListener('pointerdown', pula); fim(); };
      if (calmo) acabou();
      else {
        capa.addEventListener('animationend', function (e) { if (e.animationName === 'capa-sai') acabou(); });
        setTimeout(acabou, 6000);
      }
    } else fim();
  }
  var prontos = [document.fonts ? document.fonts.ready : null].concat([].map.call(document.querySelectorAll('.pola:not([aria-hidden]) img'), function (im) {
    im.loading = 'eager'; return im.decode ? im.decode().catch(function () {}) : null;
  }));
  // a foto da capa também precisa estar pronta antes de o caderno chegar
  var deitado = matchMedia('(min-width:1000px) and (min-height:640px)').matches;
  var fotoCapa = new Image(); fotoCapa.src = '/assets/img/capa-' + (deitado ? 'deitada' : 'pe') + '.webp';
  if (fotoCapa.decode) prontos.push(fotoCapa.decode().catch(function () {}));
  if (window.Promise) Promise.all(prontos).then(solta, solta); else solta();
  setTimeout(solta, 2500);

  // luz do mouse em cima da folha
  var folha = document.querySelector('.folha');
  if (folha && !calmo && matchMedia('(hover: hover)').matches) {
    var pedido = 0, px = 0, py = 0;
    folha.addEventListener('pointermove', function (e) {
      var r = folha.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top;
      if (!pedido) pedido = requestAnimationFrame(function () { pedido = 0; folha.style.setProperty('--mx', px + 'px'); folha.style.setProperty('--my', py + 'px'); });
    });
  }

  // indo para o site, o caderno fecha antes de sair
  document.querySelectorAll('a[href^="/"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (calmo || !capa || e.ctrlKey || e.metaKey || e.shiftKey || a.hasAttribute('download')) return;
      e.preventDefault();
      capa.classList.remove('pula');
      capa.classList.add('fecha');
      setTimeout(function () { location.href = a.href; }, 620);
    });
  });
  // voltando pelo botão "voltar" do celular, o caderno aparece aberto de novo
  addEventListener('pageshow', function (e) { if (e.persisted && capa) { capa.classList.remove('fecha'); capa.classList.add('pula'); caderno.classList.add('pulou'); } });

  // carrossel das polaroides: anda sozinho depois que o bloco apareceu; para com o mouse ou o foco em cima
  var polas = document.querySelector('.polas');
  if (polas && !calmo) {
    var cartas = [].slice.call(polas.querySelectorAll('.pola')), n = cartas.length, parado = false;
    var segura = function () { parado = true; }, solta2 = function () { parado = false; };
    polas.addEventListener('pointerenter', segura); polas.addEventListener('pointerleave', solta2);
    // no toque não existe "mouse em cima": um toque nas fotos pausa, outro toque solta
    polas.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') parado = !parado; });
    polas.addEventListener('focusin', segura); polas.addEventListener('focusout', solta2);
    setInterval(function () {
      if (parado || document.hidden || !polas.closest('.mostra')) return;
      cartas.forEach(function (c) {
        var p = (+c.dataset.pos + n - 1) % n;
        if (p === n - 1) {
          // a da esquerda sai voando e, já invisível, volta para o fim da fila sem atravessar a tela
          c.classList.add('sai');
          setTimeout(function () { c.classList.add('sem-anda'); c.classList.remove('sai'); c.dataset.pos = n - 1; void c.offsetWidth; c.classList.remove('sem-anda'); }, 760);
        } else c.dataset.pos = p;
        if (p > 2) c.setAttribute('aria-hidden', 'true'); else c.removeAttribute('aria-hidden');
      });
    }, 3400);
  }
  // carimbo: bate na folha ao clicar (o link abre em outra aba, então a página continua aqui)
  var pe = document.querySelector('.pe');
  if (pe && !calmo) pe.addEventListener('pointerdown', function () {
    pe.classList.remove('bate'); void pe.offsetWidth; pe.classList.add('bate');
    setTimeout(function () { pe.classList.remove('bate'); }, 600);
  });
})();

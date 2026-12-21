(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.remove('sem-js');
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fino = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var ZAP = 'https://wa.me/5544999214868?text=';
  // Endereço da loja online da AJ no ClickERP. Vazio = os botões "Loja online" ficam escondidos.
  // Quando a loja for ativada: 'https://clickerp.jztech.com.br/pedido/<endereço-da-loja>'
  var LOJA_ONLINE = '';
  if (LOJA_ONLINE) document.querySelectorAll('.loja-online').forEach(function (a) { a.href = LOJA_ONLINE; a.hidden = false; });

  // atraso em cascata para o que entra junto
  document.querySelectorAll('[data-d]').forEach(function (e) { e.style.setProperty('--d', (+e.dataset.d * 0.12) + 's'); });
  document.querySelectorAll('.indice li, .passos li, .trilho .card, .perguntas details').forEach(function (e, i, l) {
    var irmaos = Array.prototype.indexOf.call(e.parentNode.children, e);
    e.style.setProperty('--d', (irmaos * 0.07) + 's');
  });

  var vigia = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('visto'); vigia.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  var entrou = false;
  function entra() {
    if (entrou) return; entrou = true;
    try { sessionStorage.setItem('aj-caderno', '1'); } catch (e) {}
    document.querySelectorAll('.sobe, .revela').forEach(function (e) { vigia.observe(e); });
  }

  // abertura: a capa só começa com a letra e a imagem prontas; o conteúdo só entra depois que a capa saiu
  var capa = document.getElementById('capa');
  var jaAbriu = false;
  try { jaAbriu = sessionStorage.getItem('aj-caderno') === '1'; } catch (e) {}
  if (!capa || calmo || jaAbriu) { if (capa) capa.classList.add('pula'); doc.classList.remove('espera'); entra(); }
  else {
    var solto = false;
    var solta = function () {
      if (solto) return; solto = true;
      doc.classList.remove('espera');
      capa.addEventListener('animationend', function (e) { if (e.animationName === 'capa-fim') { capa.hidden = true; entra(); } });
      setTimeout(entra, 6000);
    };
    var pula = function () { capa.classList.add('pula'); doc.classList.remove('espera'); entra(); removeEventListener('pointerdown', pula); };
    addEventListener('pointerdown', pula);
    var capaImg = new Image();
    capaImg.src = '/assets/img/capa-' + (matchMedia('(max-width:600px)').matches ? 'pe' : 'deitada') + '.webp';
    Promise.all([document.fonts ? document.fonts.ready : null, capaImg.decode ? capaImg.decode().catch(function () {}) : null]).then(solta, solta);
    setTimeout(solta, 2500);
  }

  // topo: fundo ao rolar, some descendo e volta subindo
  var topo = document.getElementById('topo'), zapF = document.querySelector('.zap-flutua');
  var faixa = document.querySelector('.faixa-trilho'), heroi = document.querySelector('.heroi');
  var fotos = document.querySelectorAll('.leque .foto');
  var ultimo = 0, pedido = 0, temContato = false, vistos = new Set();
  // o botão flutuante sai onde a seção já tem os contatos, para não cobrir o horário
  var contato = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) vistos.add(x.target); else vistos.delete(x.target); });
    temContato = vistos.size > 0; quadro();
  });
  ['loja', 'form-lista'].forEach(function (id) { contato.observe(document.getElementById(id)); });
  contato.observe(document.querySelector('.rodape'));
  function quadro() {
    pedido = 0;
    var y = scrollY;
    topo.classList.toggle('rolou', y > 20);
    topo.classList.toggle('some', y > 500 && y > ultimo && !menu.classList.contains('aberto'));
    ultimo = y;
    zapF.classList.toggle('on', y > heroi.offsetHeight * 0.8 && !temContato);
    if (calmo) return;
    var r = faixa.parentNode.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) faixa.style.setProperty('--fx', (-(innerHeight - r.top) * 0.35) + 'px');
    if (y < innerHeight * 1.2) fotos.forEach(function (f, i) { f.style.setProperty('--p', (-y * [0.12, 0.05, 0.2][i]) + 'px'); });
  }
  addEventListener('scroll', function () { if (!pedido) pedido = requestAnimationFrame(quadro); }, { passive: true });

  // menu do celular
  var menu = document.getElementById('menu'), burger = document.querySelector('.burger');
  function fecha() { menu.classList.remove('aberto'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Abrir menu'); }
  burger.addEventListener('click', function () {
    var abre = !menu.classList.contains('aberto');
    menu.classList.toggle('aberto', abre);
    burger.setAttribute('aria-expanded', String(abre));
    burger.setAttribute('aria-label', abre ? 'Fechar menu' : 'Abrir menu');
    if (abre) menu.querySelector('a').focus();
  });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) fecha(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('aberto')) { fecha(); burger.focus(); } });
  quadro();

  // menu marca a seção onde a pessoa está
  var links = {};
  menu.querySelectorAll('a').forEach(function (a) { links[a.hash.slice(1)] = a; });
  var marca = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { Object.keys(links).forEach(function (k) { links[k].classList.toggle('ativo', k === x.target.id); }); } });
  }, { rootMargin: '-45% 0px -50% 0px' });
  Object.keys(links).forEach(function (k) { var s = document.getElementById(k); if (s) marca.observe(s); });

  // foto que acompanha o cursor no índice
  var espia = document.querySelector('.espia'), espiaImg = espia.querySelector('img');
  if (fino && !calmo) {
    document.querySelectorAll('.indice a').forEach(function (a) {
      a.addEventListener('mouseenter', function () { espiaImg.src = a.dataset.foto; espia.classList.add('on'); });
      a.addEventListener('mouseleave', function () { espia.classList.remove('on'); });
      a.addEventListener('mousemove', function (e) { espia.style.setProperty('--ex', (e.clientX + 28) + 'px'); espia.style.setProperty('--ey', (e.clientY - 140) + 'px'); });
    });
  }

  // galeria de presentes
  var trilho = document.getElementById('trilho'), setas = document.querySelectorAll('.seta-bt');
  function confereSetas() {
    setas[0].disabled = trilho.scrollLeft < 8;
    setas[1].disabled = trilho.scrollLeft + trilho.clientWidth > trilho.scrollWidth - 8;
  }
  setas.forEach(function (b) {
    b.addEventListener('click', function () {
      var passo = trilho.querySelector('.card').offsetWidth + 22;
      trilho.scrollBy({ left: +b.dataset.vai * passo, behavior: calmo ? 'auto' : 'smooth' });
    });
  });
  trilho.addEventListener('scroll', function () { requestAnimationFrame(confereSetas); }, { passive: true });
  confereSetas();

  // lista da escola vai pronta para o WhatsApp
  var form = document.getElementById('form-lista'), aviso = document.getElementById('itens-aviso');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var itens = form.itens.value.trim();
    if (itens.length < 3) { aviso.textContent = 'Escreva pelo menos um item da lista.'; form.itens.focus(); return; }
    aviso.textContent = '';
    var msg = 'Oi! Vim pelo site da AJ Papelaria. Quero orçar esta lista de material:';
    if (form.aluno.value.trim()) msg += '\nAluno: ' + form.aluno.value.trim();
    if (form.serie.value.trim()) msg += '\nSérie/escola: ' + form.serie.value.trim();
    msg += '\n\n' + itens;
    window.open(ZAP + encodeURIComponent(msg), '_blank', 'noopener');
  });
  form.itens.addEventListener('input', function () { if (aviso.textContent) aviso.textContent = ''; });
})();

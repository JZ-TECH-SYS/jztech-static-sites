(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.remove('sem-js');
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fino = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var ZAP = 'https://wa.me/5544999214868?text=';
  // Endereço da loja online da AJ no ClickERP. Vazio = os botões "Loja online" ficam escondidos.
  var LOJA_ONLINE = 'https://clickerp.jztech.com.br/pedido/aj-papelaria-livraria-e-presentes-ltda';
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
    doc.classList.remove('abrindo');
    if (typeof vendo !== 'undefined' && vendo && !rodando) { rodando = true; requestAnimationFrame(anda); }
    try { sessionStorage.setItem('aj-caderno', '1'); } catch (e) {}
    document.querySelectorAll('.sobe, .revela').forEach(function (e) { vigia.observe(e); });
  }

  // abertura: a capa só começa com a letra e a imagem prontas; o conteúdo só entra depois que a capa saiu
  var capa = document.getElementById('capa');
  var jaAbriu = false;
  try { jaAbriu = sessionStorage.getItem('aj-caderno') === '1'; } catch (e) {}
  if (!capa || calmo || jaAbriu) { if (capa) capa.classList.add('pula'); doc.classList.remove('espera'); entra(); }
  else {
    // enquanto a capa anima, a folha comprida fica do tamanho da tela: o navegador desenha só o começo
    doc.classList.add('abrindo');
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

  // topo: fixo, ganha sombra ao rolar
  var topo = document.getElementById('topo'), aoTopo = document.querySelector('.ao-topo');
  var faixa = document.querySelector('.faixa-trilho'), heroi = document.querySelector('.heroi');
  var fotos = document.querySelectorAll('.leque .foto');
  var pedido = 0;
  function quadro() {
    pedido = 0;
    var y = scrollY;
    topo.classList.toggle('rolou', y > 20);
    // WhatsApp e loja online sobem para o menu quando o início sai da tela
    var passou = y > heroi.offsetTop + heroi.offsetHeight - 120;
    topo.classList.toggle('cedo', !passou);
    aoTopo.classList.toggle('on', passou);
    if (calmo) return;
    var r = faixa.parentNode.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) faixa.style.setProperty('--fx', (-(innerHeight - r.top) * 0.35) + 'px');
    if (y < innerHeight * 1.2) fotos.forEach(function (f, i) { f.style.setProperty('--p', (-y * [0.12, 0.05, 0.2][i]) + 'px'); });
  }
  addEventListener('scroll', function () { if (!pedido) pedido = requestAnimationFrame(quadro); }, { passive: true });

  // menu do celular
  var menu = document.getElementById('menu'), burger = document.querySelector('.burger');
  var celular = matchMedia('(max-width: 1000px)');
  function trava() { menu.inert = celular.matches && !menu.classList.contains('aberto'); }
  celular.addEventListener ? celular.addEventListener('change', trava) : celular.addListener(trava);
  function fecha() { menu.classList.remove('aberto'); trava(); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Abrir menu'); }
  burger.addEventListener('click', function () {
    var abre = !menu.classList.contains('aberto');
    menu.classList.toggle('aberto', abre); trava();
    burger.setAttribute('aria-expanded', String(abre));
    burger.setAttribute('aria-label', abre ? 'Fechar menu' : 'Abrir menu');
    if (abre) menu.querySelector('a').focus();
  });
  trava();
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) fecha(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('aberto')) { fecha(); burger.focus(); } });
  // com o menu do celular aberto, o Tab dá a volta nele em vez de ir para trás, escondido
  addEventListener('keydown', function (e) {
    if (e.key !== 'Tab' || !burger.offsetWidth || burger.getAttribute('aria-expanded') !== 'true') return;
    var f = [burger].concat(Array.from(menu.querySelectorAll('a[href], button'))).filter(function (x) { return x.getClientRects().length; }), i = Math.max(f.indexOf(document.activeElement), 0);
    e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
  });
  quadro();

  // menu marca a seção onde a pessoa está
  var links = {};
  menu.querySelectorAll('a').forEach(function (a) { links[a.hash.slice(1)] = a; });
  var marca = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { Object.keys(links).forEach(function (k) { links[k].classList.toggle('ativo', k === x.target.id); }); } });
  }, { rootMargin: '-45% 0px -50% 0px' });
  Object.keys(links).forEach(function (k) { var s = document.getElementById(k); if (s) marca.observe(s); });

  // varal de presentes: passa sem parar; a cópia da fila é só enfeite para o laço fechar
  var trilho = document.getElementById('trilho');
  [].slice.call(trilho.children).forEach(function (li) { var c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.querySelector('img').alt = ''; trilho.appendChild(c); });
  // anda sozinho; para com o mouse ou o dedo em cima; dá para arrastar para os dois lados
  var vx = 0, metade = 0, segura = false, arrasto = null, ultX = 0, largouEm = 0;
  function medeV() { metade = trilho.scrollWidth / 2; }
  medeV(); addEventListener('resize', medeV);
  function poe() { if (vx <= -metade) vx += metade; if (vx > 0) vx -= metade; trilho.style.transform = 'translate3d(' + vx + 'px,0,0)'; }
  // só anda depois da abertura e com o varal na tela: parado não gasta o celular nem trava a capa
  var vendo = false, rodando = false;
  // anda pelo tempo, não por quadro: a mesma velocidade em tela de 60 ou 120 Hz
  var tAnt = 0, parado = false, vel = 0, moveu = 0;
  function anda(t) {
    var dt = tAnt ? Math.min(t - tAnt, 50) : 16; tAnt = t;
    if (!vendo || !entrou) { rodando = false; tAnt = 0; return; }
    if (!segura && !parado && arrasto === null && !document.hidden && Date.now() > largouEm) { vx -= dt * 0.03; poe(); }
    requestAnimationFrame(anda);
  }
  if (!calmo) new IntersectionObserver(function (es) { vendo = es[0].isIntersecting; if (vendo && !rodando) { rodando = true; requestAnimationFrame(anda); } }).observe(trilho.parentNode);
  var jan = trilho.parentNode;
  // o celular inventa mouseenter no toque: só o mouse de verdade segura
  jan.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') segura = true; });
  jan.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') segura = false; });
  jan.addEventListener('focusin', function () { segura = true; });
  jan.addEventListener('focusout', function () { segura = false; });
  jan.addEventListener('pointerdown', function (e) { arrasto = e.pointerId; ultX = e.clientX; vel = 0; moveu = 0; jan.setPointerCapture(e.pointerId); jan.classList.add('pega'); });
  jan.addEventListener('pointermove', function (e) { if (arrasto !== e.pointerId) return; vel = e.clientX - ultX; moveu += Math.abs(vel); vx += vel; ultX = e.clientX; poe(); });
  function larga(e) {
    if (arrasto !== e.pointerId) return; arrasto = null; jan.classList.remove('pega');
    // toque sem arrastar para ou solta o varal (dá para ler com calma no celular)
    if (moveu < 6 && e.pointerType !== 'mouse') { parado = !parado; return; }
    largouEm = Date.now() + 1500;
    (function embalo() { if (Math.abs(vel) < .2 || arrasto !== null) return; vx += vel; vel *= .94; poe(); requestAnimationFrame(embalo); })();
  }
  jan.addEventListener('pointerup', larga); jan.addEventListener('pointercancel', larga);
  jan.addEventListener('dragstart', function (e) { e.preventDefault(); });

  // fotos do início: a cada 1,5 s uma das laterais troca de foto
  var leque = document.querySelector('.leque');
  var filaH = [['joias', 'porta-joias'], ['biblias', 'livros'], ['xicaras', 'xícaras'], ['jogos', 'jogos'], ['segredo', 'diários'], ['cestos', 'cestos'], ['dona-mochilas', 'mochilas'], ['letras', 'caligrafia']]
    .map(function (x) { return { src: '/assets/img/' + x[0] + '-480.webp', leg: x[1] }; });
  var lado = 0, paradoH = false;
  leque.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') paradoH = true; });
  leque.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') paradoH = false; });
  // no celular, um toque nas fotos para a troca; outro toque volta
  leque.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') paradoH = !paradoH; });
  if (!calmo) setInterval(function () {
    if (!entrou || paradoH || document.hidden || scrollY > innerHeight) return;
    var f = leque.querySelectorAll('.f1, .f3')[lado]; lado = 1 - lado;
    var img = f.querySelector('img'), leg = f.querySelector('figcaption'), vem = filaH.shift();
    filaH.push({ src: img.getAttribute('src'), leg: leg.textContent });
    var nova = new Image(); nova.src = vem.src;
    (nova.decode ? nova.decode() : Promise.resolve()).then(function () {
      // a nova passa por cima da velha: nunca fica buraco branco
      var por = img.cloneNode(); por.src = vem.src; por.className = 'por-cima'; por.removeAttribute('srcset');
      img.parentNode.insertBefore(por, img.nextSibling);
      requestAnimationFrame(function () { por.classList.add('on'); leg.classList.add('troca-leg'); });
      setTimeout(function () { img.src = vem.src; leg.textContent = vem.leg; leg.classList.remove('troca-leg'); por.remove(); }, 650);
    }, function () {});
  }, 1500);

  // vídeo dos livros: toca sem som só enquanto está na tela; quem pede menos movimento toca quando quiser
  var vid = document.querySelector('.lf-video video');
  if (vid) {
    if (calmo) vid.controls = true;
    else new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { vid.preload = 'auto'; vid.play().catch(function () {}); } else vid.pause(); }); }, { threshold: 0.35 }).observe(vid);
  }

  // exemplo da lista se escreve sozinho, com cursor piscando: mostra que ali é para escrever
  var ta = document.getElementById('itens');
  if (ta && !calmo) {
    var ex = ta.getAttribute('placeholder'), pos = 0, pisca = 0, vendoT = false;
    new IntersectionObserver(function (es) { vendoT = es[0].isIntersecting; }).observe(ta);
    setInterval(function () {
      if (!vendoT || document.activeElement === ta || ta.value) { ta.setAttribute('placeholder', ex); return; }
      if (pos < ex.length) pos++; else if (++pisca > 40) { pos = 0; pisca = 0; }
      ta.setAttribute('placeholder', ex.slice(0, pos) + (pisca % 10 < 5 ? '|' : ' '));
    }, 70);
  }

  // perguntas: abrir uma fecha a outra (para navegador que não faz sozinho)
  var perg = document.querySelectorAll('.perguntas details');
  perg.forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) perg.forEach(function (o) { if (o !== d) o.open = false; }); }); });

  // lista da escola vai pronta para o WhatsApp
  var form = document.getElementById('form-lista'), aviso = document.getElementById('itens-aviso');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var itens = form.itens.value.trim().slice(0, 1500);
    if (itens.length < 3) { aviso.textContent = 'Escreva pelo menos um item da lista.'; form.itens.focus(); return; }
    aviso.textContent = '';
    var msg = 'Oi! Vim pelo site da AJ Papelaria. Quero orçar esta lista de material:';
    if (form.aluno.value.trim()) msg += '\nAluno: ' + form.aluno.value.trim().slice(0, 60);
    if (form.serie.value.trim()) msg += '\nSérie/escola: ' + form.serie.value.trim().slice(0, 60);
    msg += '\n\n' + itens;
    window.open(ZAP + encodeURIComponent(msg), '_blank', 'noopener');
  });
  form.itens.addEventListener('input', function () { if (aviso.textContent) aviso.textContent = ''; });
})();
// o Voltar do celular fecha o menu em vez de sair da página
(function () {
  var botao = document.querySelector('.burger'), fecha = botao;
  var aberto = function () { return botao.getAttribute('aria-expanded') === 'true'; };
  var noMenu = function () { return history.state && history.state.menuAberto; };
  new MutationObserver(function () {
    if (aberto()) { if (!noMenu()) history.pushState({ menuAberto: true }, ''); }
    else setTimeout(function () { if (!aberto() && noMenu()) history.back(); });
  }).observe(botao, { attributes: true, attributeFilter: ['aria-expanded'] });
  addEventListener('popstate', function () { if (aberto()) fecha.click(); });
})();

(function () {
  'use strict';
  window.__ss = 1;
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ZAP = 'https://wa.me/5544997657197?text=';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // ===== Drop: escolhe a peça e o WhatsApp já sai com o nome dela =====
  var PECAS = [
    ['MCD Dual Mask', 'drop-mcd-dual-mask', 'Dois lados, uma só atitude. Na frente, o logo MCD no peito. Nas costas, as máscaras de quem a rua moldou.'],
    ['Human Reimagine', 'drop-human-reimagine', 'Preto no corpo, cor nas costas. Cruzes coloridas e caligrafia gótica numa oversized bem feita.'],
    ['Clown Money Dive', 'drop-clown-money-dive', 'Na frente, o logo vermelho no peito. Nas costas, o palhaço mergulhando nos sacos de dinheiro.'],
    ['Amiri Cupid', 'drop-amiri-cupid', 'Anjo no peito, atitude nas costas. Uma das três da linha Amiri Angels.'],
    ['Berserk', 'drop-berserk', 'Detalhe grande, atitude maior. Estampa pesada nas costas e marca discreta na frente.'],
    ['Neymar 100% Jesus', 'drop-neymar-100-jesus', 'Futebol e streetwear no mesmo look. Da série Ídolos em preto.']
  ];
  var atual = 0;
  var abas = $$('.abas [role="tab"]');
  var img = $('#drop-img');
  function escolhe(i, foco) {
    var p = PECAS[i];
    atual = i;
    abas.forEach(function (a, k) { a.setAttribute('aria-selected', k === i ? 'true' : 'false'); a.tabIndex = k === i ? 0 : -1; });
    if (foco) abas[i].focus();
    img.classList.add('troca');
    setTimeout(function () {
      img.onload = function () { img.classList.remove('troca'); };
      img.src = 'assets/img/' + p[1] + '.webp';
      img.alt = 'Camiseta oversized ' + p[0] + ', frente e costas';
    }, calmo ? 0 : 200);
    $('#peca-nome').textContent = p[0];
    $('#peca-desc').textContent = p[2];
    $('#peca-zap').href = ZAP + encodeURIComponent('Olá Street Style! Quero a oversized ' + p[0] + '. Tem no meu tamanho?');
  }
  abas.forEach(function (a, i) {
    a.addEventListener('click', function () { escolhe(i); });
    a.addEventListener('keydown', function (e) {
      if (['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].indexOf(e.key) < 0) return;
      e.preventDefault();
      var frente = e.key === 'ArrowRight' || e.key === 'ArrowDown';
      escolhe((i + (frente ? 1 : abas.length - 1)) % abas.length, true);
    });
  });

  // ===== Ver de perto: a camiseta salta, o fundo escurece e ela inclina com o mouse ou o dedo =====
  var perto = $('#perto'), palco = $('.perto-palco'), pimg = $('#perto-img');
  var zoom = false, dica = $('#perto-dica');
  function mostraPerto(i) {
    var p = PECAS[i];
    pimg.src = 'assets/img/' + p[1] + '.webp';
    pimg.alt = 'Camiseta oversized ' + p[0] + ', frente e costas';
    $('#perto-nome').textContent = p[0];
    ampliar(false);
  }
  function ampliar(sim, e) {
    zoom = sim;
    palco.classList.toggle('zoom', sim);
    if (sim && e) mira(e);
    pimg.style.setProperty('--zoom', sim ? '2.3' : '1');
    pimg.style.setProperty('--rx', '0deg'); pimg.style.setProperty('--ry', '0deg');
    dica.textContent = sim ? 'Mexa para passear pela estampa · clique de novo para voltar' : 'Toque ou clique para ampliar a estampa';
  }
  function mira(e) {
    var r = pimg.getBoundingClientRect();
    pimg.style.transformOrigin = ((e.clientX - r.left) / r.width * 100).toFixed(1) + '% ' + ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%';
  }
  $('.ver-perto').addEventListener('click', function () { mostraPerto(atual); perto.showModal(); });
  pimg.addEventListener('click', function (e) { ampliar(!zoom, e); });
  function vizinha(passo) { escolhe((atual + passo + PECAS.length) % PECAS.length); mostraPerto(atual); }
  $('.perto-seta.ant').addEventListener('click', function () { vizinha(-1); });
  $('.perto-seta.prox').addEventListener('click', function () { vizinha(1); });
  perto.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') vizinha(-1); if (e.key === 'ArrowRight') vizinha(1); });
  $('.perto-fecha').addEventListener('click', function () { perto.close(); });
  perto.addEventListener('click', function (e) { if (e.target === perto) perto.close(); });
  function inclina(e) {
    if (zoom) return mira(e);
    if (calmo) return;
    var r = palco.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    pimg.style.setProperty('--ry', (x * 28).toFixed(1) + 'deg');
    pimg.style.setProperty('--rx', (-y * 22).toFixed(1) + 'deg');
    pimg.style.setProperty('--zoom', '1.04');
  }
  palco.addEventListener('pointermove', inclina);
  palco.addEventListener('pointerleave', function () { if (zoom) return; pimg.style.setProperty('--rx', '0deg'); pimg.style.setProperty('--ry', '0deg'); pimg.style.setProperty('--zoom', '1'); });

  // ===== Looks: carrossel infinito de fundo; para com o mouse em cima, arrasta com mouse ou dedo =====
  var car = $('.carrossel'), trilho = $('.trilho');
  $$('img', trilho).forEach(function (im) { var f = document.createElement('figure'); im.parentNode.insertBefore(f, im); f.appendChild(im); });
  $$('figure', trilho).forEach(function (f) { var c = f.cloneNode(true); $('img', c).alt = ''; c.setAttribute('aria-hidden', 'true'); trilho.appendChild(c); });
  var x = 0, parado = false, puxando = false, px = 0, x0 = 0, velo = 0, ultimoX = 0, visivel = false;
  var meio = function () { return trilho.scrollWidth / 2; };
  function laco() {
    if (visivel) {
      if (!puxando) { x -= parado ? 0 : (calmo ? 0 : .6); x += velo; velo *= .92; }
      var m = meio();
      if (x <= -m) x += m;
      if (x > 0) x -= m;
      trilho.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
    }
    requestAnimationFrame(laco);
  }
  requestAnimationFrame(laco);
  new IntersectionObserver(function (es) { visivel = es[0].isIntersecting; }).observe(car);
  car.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') parado = true; });
  car.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') parado = false; });
  car.addEventListener('pointerdown', function (e) {
    puxando = true; px = e.clientX; x0 = x; ultimoX = e.clientX; velo = 0;
    car.classList.add('arrastando');
    car.setPointerCapture(e.pointerId);
  });
  car.addEventListener('pointermove', function (e) {
    if (!puxando) return;
    x = x0 + (e.clientX - px);
    velo = (e.clientX - ultimoX) * .6; ultimoX = e.clientX;
  });
  function solta() { if (!puxando) return; puxando = false; car.classList.remove('arrastando'); }
  car.addEventListener('pointerup', solta);
  car.addEventListener('pointercancel', solta);
  car.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') velo = -18;
    if (e.key === 'ArrowLeft') velo = 18;
  });
  car.addEventListener('focus', function () { parado = true; });
  car.addEventListener('blur', function () { parado = false; });

  // ===== Vídeos: só tocam quando estão na tela =====
  var ov = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting && !calmo) { if (v.preload === 'none') v.preload = 'auto'; var t = v.play(); if (t) t.catch(function () {}); }
      else v.pause();
    });
  }, { threshold: .15 });
  $$('video').forEach(function (v) { if (calmo) v.removeAttribute('autoplay'); ov.observe(v); });

  var som = $('.som'), credV = $('.cred-video video');
  // encaixa o vídeo nos 4 cantos da tela do celular renderizado (homografia em matrix3d)
  var CANTOS = null, caixaCel = $('.cred-video'), telaCel = $('.cred-video .tela');
  function encaixa() {
    if (!CANTOS) return;
    var W = caixaCel.offsetWidth, H = caixaCel.offsetHeight, w = 900, h = 1600;
    var p = CANTOS.map(function (c) { return [c[0] / 100 * W, c[1] / 100 * H]; });
    // 1,5% maior a partir do centro: cobre o fio entre o vídeo e a borda da tela
    var cx = (p[0][0] + p[1][0] + p[2][0] + p[3][0]) / 4, cy = (p[0][1] + p[1][1] + p[2][1] + p[3][1]) / 4;
    p = p.map(function (q) { return [cx + (q[0] - cx) * 1.015, cy + (q[1] - cy) * 1.015]; });
    telaCel.style.transform = matriz(w, h, p);
  }
  function matriz(w, h, p) {
    // resolve a projeção que leva o retângulo w×h aos pontos p (sup-esq, sup-dir, inf-dir, inf-esq)
    var x0 = p[0][0], y0 = p[0][1], x1 = p[1][0], y1 = p[1][1], x2 = p[2][0], y2 = p[2][1], x3 = p[3][0], y3 = p[3][1];
    var dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
    var den = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / den, hh = (dx1 * sy - sx * dy1) / den;
    var a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3;
    var m = [a / w, d / w, 0, g / w, b / h, e / h, 0, hh / h, 0, 0, 1, 0, x0, y0, 0, 1];
    return 'matrix3d(' + m.map(function (v) { return +v.toFixed(8); }).join(',') + ')';
  }
  fetch('assets/img/celular.json?v=7').then(function (r) { return r.json(); }).then(function (c) { CANTOS = c; encaixa(); }).catch(function () {});
  addEventListener('resize', encaixa);

  // som do vídeo do crediário: começa mudo e a pessoa liga se quiser
  som.addEventListener('click', function () {
    credV.muted = !credV.muted;
    if (!credV.muted && credV.paused) { var t = credV.play(); if (t) t.catch(function () {}); }
    som.setAttribute('aria-pressed', credV.muted ? 'false' : 'true');
    $('span', som).textContent = credV.muted ? 'Ligar o som' : 'Desligar o som';
  });

  // ===== Topo fixo: escurece ao rolar; os botões do herói sobem para ele; menu do celular =====
  var topo = $('#topo'), zap = $('.zap-fixo'), rodape = $('.rodape'), hAcoes = $('#heroi-acoes');
  var burger = $('.burger'), menu = $('#menu');
  var topoLinks = $$('.topo-acoes .lk');
  function fechaMenu() { menu.classList.remove('aberto'); document.documentElement.classList.remove('menu-aberto'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Abrir menu'); }
  burger.addEventListener('click', function () {
    var abre = !menu.classList.contains('aberto');
    menu.classList.toggle('aberto', abre);
    document.documentElement.classList.toggle('menu-aberto', abre);
    topo.classList.toggle('solido', abre || window.scrollY > 20);
    burger.setAttribute('aria-expanded', abre ? 'true' : 'false');
    burger.setAttribute('aria-label', abre ? 'Fechar menu' : 'Abrir menu');
  });
  $$('#menu a').forEach(function (a) { a.addEventListener('click', fechaMenu); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('aberto')) { fechaMenu(); burger.focus(); } });
  // com o menu do celular aberto, o Tab dá a volta nele em vez de ir para trás, escondido
  addEventListener('keydown', function (e) {
    if (e.key !== 'Tab' || !burger.offsetWidth || burger.getAttribute('aria-expanded') !== 'true') return;
    var f = [burger].concat(Array.from(menu.querySelectorAll('a[href], button'))).filter(function (x) { return x.getClientRects().length; }), i = Math.max(f.indexOf(document.activeElement), 0);
    e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
  });

  var passos = $('.passos'), rastro = $('.rastro'), listaPassos = $$('.passo', passos);
  if (!calmo) passos.classList.add('liga');
  var tc = $('.topo-camisa');
  var fotoFrente = $('.camisa .f', tc);
  if (fotoFrente.complete && fotoFrente.naturalWidth) tc.classList.add('tem'); else fotoFrente.addEventListener('load', function () { tc.classList.add('tem'); });
  var pedido = false;
  function aoRolar() {
    pedido = false;
    var y = window.scrollY, h = window.innerHeight;
    topo.classList.toggle('solido', y > 20 || menu.classList.contains('aberto'));
    var cta = hAcoes.getBoundingClientRect().bottom < 0;
    topo.classList.toggle('cta', cta);
    topoLinks.forEach(function (a) { a.tabIndex = cta ? 0 : -1; });
    zap.classList.toggle('mostra', cta && rodape.getBoundingClientRect().top > h - 90);
    // o traço de spray dos passos se desenha conforme a rolagem
    if (rastro && !calmo) {
      var r = passos.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (h * .9 - r.top) / (h * .6)));
      rastro.style.setProperty('--p', p.toFixed(3));
    }
    // o passo da vez acende conforme a rolagem; subindo, volta
    if (!calmo) {
      var rp = passos.getBoundingClientRect();
      var k = Math.min(.999, Math.max(0, (h * .9 - rp.top) / (rp.height + h * .55)));
      var ativo = rp.top < h * .9 && rp.bottom > h * .15 ? Math.floor(k * listaPassos.length) : -1;
      listaPassos.forEach(function (el, i) { el.classList.toggle('aceso', i === ativo); el.classList.toggle('feito', ativo > -1 && i < ativo); });
    }
    tc.classList.toggle('on', y > h * .8);
    var max = document.documentElement.scrollHeight - h;
    tc.style.setProperty('--giro', Math.round((y / Math.max(1, max)) * 1080) + 'deg');
  }
  window.addEventListener('scroll', function () { if (!pedido) { pedido = true; requestAnimationFrame(aoRolar); } }, { passive: true });
  window.addEventListener('resize', aoRolar);
  aoRolar();

  // menu marca a seção em que a pessoa está
  var links = $$('#menu > a');
  var os = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      links.forEach(function (a) { a.classList.toggle('ativo', a.getAttribute('href') === '#' + e.target.id); });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(function (s) { os.observe(s); });

  // dúvidas: abre uma, a outra fecha (o atributo name já faz isso nos navegadores novos; aqui garante nos antigos)
  var faq = $$('.faq details');
  faq.forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) faq.forEach(function (o) { if (o !== d) o.open = false; }); }); });

  // ===== Digitação robótica, como na bio =====
  function digita(el, inicio, passo) {
    var letras = [], nos = [];
    (function anda(no) { no.childNodes.forEach(function (f) { if (f.nodeType === 3) nos.push(f); else anda(f); }); })(el);
    nos.forEach(function (t) {
      var frag = document.createDocumentFragment();
      Array.from(t.textContent).forEach(function (c) {
        var s = document.createElement('span');
        s.className = 'letra'; s.textContent = c;
        frag.appendChild(s);
        if (c.trim()) letras.push(s);
      });
      t.replaceWith(frag);
    });
    el.classList.add('digitando', 'pronto');
    letras.forEach(function (s, i) { setTimeout(function () { s.classList.add('acesa'); }, inicio + i * passo); });
    setTimeout(function () { el.classList.remove('digitando'); }, inicio + letras.length * passo + 400);
  }
  function solta2(el) { el.classList.add('pronto'); }

  // ===== Entradas ao rolar: pichação, pancada, subida, cortina, digitação =====
  var oe = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      oe.unobserve(el);
      if (el.hasAttribute('data-escreve')) {
        if (calmo) return solta2(el);
        // texto longo é digitado mais rápido, para nunca passar de 1,4 s
        var n = el.textContent.length;
        return digita(el, 250, Math.max(6, Math.min(22, 1400 / n)));
      }
      var sec = el.closest('section, footer') || document.body;
      if (el.classList.contains('sobe') || el.classList.contains('bate')) {
        var grupo = $$('.sobe, .bate', sec).filter(function (x) { return !x.classList.contains('vis'); });
        el.style.transitionDelay = Math.min(grupo.indexOf(el), 6) * 80 + 'ms';
      }
      if (el.classList.contains('pinta')) el.style.animationDelay = $$('.pinta', el.parentNode).indexOf(el) * 450 + 'ms';
      if (el.classList.contains('mosaico')) $$('.revela', el).forEach(function (f, i) { f.style.transitionDelay = i * 150 + 'ms'; f.classList.add('vis'); });
      el.classList.add('vis');
    });
  }, { threshold: .15, rootMargin: '0px 0px -6% 0px' });

  // logo do topo pichada com spray, igual à abertura: o bico anda em passadas verticais da esquerda para a direita
  function pichaLogo() {
    var caixa = $('.picho'), cv = $('canvas', caixa), fonte = $('img', caixa);
    if (calmo || !cv.getContext) return caixa.classList.add('pintada');
    var vai = function () {
      var dpr = Math.min(devicePixelRatio || 1, 2), L = caixa.offsetWidth;
      if (!L) return caixa.classList.add('pintada');
      cv.width = cv.height = L * dpr;
      var ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
      var tinta = ctx.createPattern(fonte, 'no-repeat');
      tinta.setTransform(new DOMMatrix().scaleSelf(L / fonte.naturalWidth, L / fonte.naturalHeight));
      // dura o mesmo que a digitação do nome, para os dois andarem juntos
      var DURA = 1500, ini = performance.now(), passadas = 6;
      (function quadro(agora) {
        var p = Math.min((agora - ini) / DURA, 1);
        for (var k = 0; k < 3; k++) {
          var q = Math.min(p + k * .004, 1), col = Math.floor(q * passadas), dentro = (q * passadas) % 1;
          var bx = L * ((col + .5) / passadas), by = L * (col % 2 ? 1 - dentro : dentro);
          for (var j = 0; j < 110; j++) {
            var a = Math.random() * 6.283, r = Math.pow(Math.random(), .6) * L * .17;
            ctx.fillStyle = tinta; ctx.beginPath(); ctx.arc(bx + Math.cos(a) * r, by + Math.sin(a) * r, 1 + Math.random() * 3.4, 0, 6.283); ctx.fill();
          }
          for (var n = 0; n < 5; n++) {
            var a2 = Math.random() * 6.283, r2 = L * (.13 + Math.random() * .12);
            ctx.fillStyle = 'rgba(57,255,20,' + (.2 + Math.random() * .45) + ')';
            ctx.beginPath(); ctx.arc(bx + Math.cos(a2) * r2, by + Math.sin(a2) * r2, Math.random() * 1.6, 0, 6.283); ctx.fill();
          }
        }
        if (p < 1) return requestAnimationFrame(quadro);
        ctx.drawImage(fonte, 0, 0, L, L);
        setTimeout(function () { caixa.classList.add('pintada'); }, 120);
      })(ini);
    };
    if (fonte.complete && fonte.naturalWidth) vai(); else { fonte.onload = vai; fonte.onerror = function () { caixa.classList.add('pintada'); }; }
  }

  // a página só começa a se pintar depois que a logo termina de ser pichada
  (window.depoisDaAbertura || function (fn) { fn(); })(function () {
    var heroi = $('.heroi');
    heroi.classList.add('vis');
    pichaLogo();
    if (calmo) $$('[data-digita]').forEach(solta2);
    else $$('[data-digita]').forEach(function (el) { digita(el, +el.dataset.digita || 0, +el.dataset.passo || 30); });
    $$('.sobe, .bate, .pinta, .mosaico, .faixa-caixa, .rod-fecho, .rod-nome, .crediario, .rodape, [data-escreve]').forEach(function (el) { oe.observe(el); });
  });

  // ===== Selo do topo: segue o horário da loja (seg a sáb, 9h às 19h) pela hora de Brasília =====
  var selo = $('#loja-status');
  function confere() {
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var aberta = p.weekday !== 'Sun' && +p.hour >= 9 && +p.hour < 19;
    selo.textContent = aberta ? '· Aberto agora' : '· Fechado agora';
    selo.classList.toggle('fechado', !aberta);
  }
  if (selo) { confere(); setInterval(confere, 60000); }

  // ollie do skate com o nome: passa o mouse ou toca, e só depois que os dois chegaram
  var fecho = $('.rod-fecho');
  if (fecho && !calmo) {
    var pronto = false;
    $('.rod-skate', fecho).addEventListener('animationend', function (e) { if (e.animationName === 'pancada-skate') { pronto = true; fecho.classList.add('chegou'); } });
    var pula = function () {
      if (!pronto || fecho.classList.contains('pula')) return;
      fecho.classList.add('pula');
      setTimeout(function () { fecho.classList.remove('pula'); }, 820);
    };
    fecho.addEventListener('mouseenter', pula);
    fecho.addEventListener('click', pula);
  }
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

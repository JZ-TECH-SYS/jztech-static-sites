(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, raiz = document.documentElement;

  // ===== Lápis: acompanham o cartão que está na tela =====
  var abas = $$('.aba'), nav = $('.abas');
  function marca(id) {
    abas.forEach(function (a) {
      var on = a.hash === '#' + id;
      if (on === a.classList.contains('ativo')) return;
      a.classList.toggle('ativo', on);
      if (on) { a.setAttribute('aria-current', 'true'); if (nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2, behavior: calmo ? 'auto' : 'smooth' }); }
      else a.removeAttribute('aria-current');
    });
  }
  marca('escola');
  var oc = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) marca(e.target.id); }); }, { rootMargin: '-45% 0px -50% 0px' });
  $$('.cat').forEach(function (c) { oc.observe(c); });

  // ===== Lista: vale nesta visita e sai pronta no WhatsApp =====
  var lista = [], qtd = {}, ul = $('#escolhidos'), contas = $$('[data-conta]'), sac = $('.sacolinha'), zap = $('#enviar'), semLista = zap.href, MAX = 40, aviso = $('#aviso'), some = 0;
  try { lista = (JSON.parse(sessionStorage.getItem('aj-lista')) || []).filter(function (x) { return typeof x === 'string'; }).slice(0, MAX); qtd = JSON.parse(sessionStorage.getItem('aj-qtd')) || {}; } catch (e) {}
  function quantos(n) { var q = Math.floor(qtd[n]); return q > 1 && q < 100 ? q : 1; }
  function mensagem() { return lista.map(function (x) { return '• ' + (quantos(x) > 1 ? quantos(x) + 'x ' : '') + x; }).join('\n'); }
  function avisa(t) { aviso.textContent = t; aviso.classList.add('on'); clearTimeout(some); some = setTimeout(function () { aviso.classList.remove('on'); }, 2600); }
  function mostra() {
    var tem = {}, n = lista.length;
    $$('li', ul).forEach(function (li) { if (lista.indexOf(li.dataset.i) < 0) li.remove(); else tem[li.dataset.i] = 1; });
    lista.forEach(function (nome) {
      if (tem[nome]) return;
      var li = document.createElement('li'), t = document.createElement('span'), num = document.createElement('b');
      li.dataset.i = nome; t.textContent = nome; num.textContent = quantos(nome);
      var bt = function (sinal, rotulo, f) { var b = document.createElement('button'); b.type = 'button'; b.textContent = sinal; b.setAttribute('aria-label', rotulo + ' ' + nome); b.addEventListener('click', f); return b; };
      li.append(t, bt('−', 'Menos', function () {
        if (quantos(nome) > 1) { qtd[nome] = quantos(nome) - 1; num.textContent = quantos(nome); mostra(); avisa(nome + ': ' + quantos(nome)); return; }
        muda(nome); ($('button', ul) || $('#novo')).focus({ preventScroll: true });
      }), num, bt('+', 'Mais', function () { qtd[nome] = Math.min(99, quantos(nome) + 1); num.textContent = quantos(nome); mostra(); avisa(nome + ': ' + quantos(nome)); }));
      ul.appendChild(li);
    });
    $$('.item').forEach(function (b) { var on = lista.indexOf(b.dataset.item) > -1; b.setAttribute('aria-pressed', on); if (b.closest('.kit')) b.textContent = on ? 'Está na lista' : 'Pôr na lista'; });
    contas.forEach(function (c) { c.textContent = n; });
    sac.setAttribute('aria-label', 'Minha lista, ' + n + (n === 1 ? ' item' : ' itens'));
    $('#vazia').hidden = n > 0; $('#l-acoes').hidden = !n;
    $('span', zap).textContent = n ? 'Enviar lista no WhatsApp' : 'Chamar no WhatsApp';
    zap.href = n ? 'https://wa.me/5544999214868?text=' + encodeURIComponent('Oi! Montei esta lista no site da AJ Papelaria:\n\n' + mensagem() + '\n\nVocês têm? Quanto fica?') : semLista;
    try { sessionStorage.setItem('aj-lista', JSON.stringify(lista)); sessionStorage.setItem('aj-qtd', JSON.stringify(qtd)); } catch (e) {}
  }
  function muda(nome) {
    var i = lista.indexOf(nome), entrou = i < 0 && lista.length < MAX;
    if (i > -1) { lista.splice(i, 1); delete qtd[nome]; avisa(nome + ' saiu da lista'); }
    else if (entrou) { lista.push(nome); avisa(nome + ' entrou na lista'); }
    else avisa('A lista chegou a ' + MAX + ' itens. Envie esta e comece outra.');
    mostra(); return entrou;
  }
  function voa(b) {
    var alvo = contas.filter(function (c) { return c.offsetWidth; })[0];
    if (calmo || !b.animate || !alvo) return;
    var a = b.getBoundingClientRect(), z = alvo.getBoundingClientRect(), v = document.createElement('span'), x = z.left - 20, y = z.top;
    v.className = 'voa'; v.textContent = b.dataset.item; v.setAttribute('aria-hidden', 'true'); document.body.appendChild(v);
    var em = function (x, y, s, o) { return { transform: 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')', opacity: o }; };
    v.animate([em(a.left, a.top, 1, 1), em((a.left + x) / 2, (a.top + y) / 2 - 60, 0.8, 1), em(x, y, 0.2, 0.3)], { duration: 650, easing: 'cubic-bezier(.4,0,.3,1)' }).onfinish = function () { v.remove(); sac.classList.remove('pula'); void sac.offsetWidth; sac.classList.add('pula'); };
  }
  $$('.item').forEach(function (b) { b.addEventListener('click', function () { if (muda(b.dataset.item)) voa(b); }); });
  $('#outro').addEventListener('submit', function (e) {
    e.preventDefault(); var c = $('#novo'), n = c.value.trim().replace(/\s+/g, ' ');
    if (n && lista.indexOf(n) < 0) muda(n);
    c.value = ''; c.focus();
  });
  $('#limpar').addEventListener('click', function () { lista = []; qtd = {}; mostra(); avisa('Lista vazia'); $('#novo').focus({ preventScroll: true }); });
  $('#copiar').addEventListener('click', function () {
    (navigator.clipboard ? navigator.clipboard.writeText(mensagem()) : Promise.reject()).then(function () { avisa('Lista copiada'); }, function () { avisa('Não deu para copiar. Envie pelo WhatsApp.'); });
  });
  $('#basico').addEventListener('click', function () {
    var novos = ['Mochila', 'Estojo', 'Caderno', 'Canetas', 'Lápis de cor', 'Cola'].filter(function (x) { return lista.indexOf(x) < 0; }).slice(0, MAX - lista.length);
    lista = lista.concat(novos); mostra();
    avisa(novos.length ? novos.length + (novos.length === 1 ? ' item entrou' : ' itens entraram') + ' na lista' : 'O básico já está na lista');
  });
  mostra();

  // ===== Presente: a ideia troca no lugar, sem mudar a altura =====
  var qs = $$('.quem button');
  function escolhe(i, foco) {
    qs.forEach(function (q, k) { var on = k === i; q.setAttribute('aria-selected', on); q.tabIndex = on ? 0 : -1; document.getElementById(q.getAttribute('aria-controls')).classList.toggle('on', on); });
    if (foco) qs[i].focus({ preventScroll: true });
  }
  qs.forEach(function (q, i) {
    q.addEventListener('click', function () { escolhe(i); });
    q.addEventListener('keydown', function (e) {
      var n = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: qs.length - 1 }[e.key];
      if (n !== undefined) { e.preventDefault(); escolhe((n + qs.length) % qs.length, true); }
    });
  });
  escolhe(0);

  // ===== Menu do celular em tela cheia =====
  var topo = $('#topo'), menu = $('#menu'), bur = $('.burger');
  function menuVai(on) { menu.classList.toggle('aberto', on); raiz.classList.toggle('menu-aberto', on); bur.setAttribute('aria-expanded', on); bur.setAttribute('aria-label', on ? 'Fechar menu' : 'Abrir menu'); }
  bur.addEventListener('click', function () { menuVai(!menu.classList.contains('aberto')); });
  $$('#menu a, .sacolinha, .marca').forEach(function (a) { a.addEventListener('click', function () { menuVai(false); }); });
  addEventListener('keydown', function (e) {
    if (!menu.classList.contains('aberto')) return;
    if (e.key === 'Escape') { menuVai(false); bur.focus(); }
    if (e.key !== 'Tab') return;
    var f = $$('a, button', topo).filter(function (x) { return x.offsetWidth; }), u = f[f.length - 1], at = document.activeElement;
    if (e.shiftKey && at === f[0]) { e.preventDefault(); u.focus(); } else if (!e.shiftKey && at === u) { e.preventDefault(); f[0].focus(); }
  });
  matchMedia('(min-width:1021px)').addEventListener('change', function () { menuVai(false); });

  // ===== Rolagem: traço do topo, atalhos, frase que acende, fachada que desliza =====
  var frase = $('.acende'), foto = $('.lj-foto img'), subir = $('.subir'), barra = $('.barra'), risco = $('.risco i'), rod = $('.rodape'), pede = false, txt = frase.textContent;
  frase.setAttribute('aria-label', txt); frase.textContent = '';
  var pal = txt.split(' ').map(function (w, i) {
    var e = document.createElement('span'); e.setAttribute('aria-hidden', 'true'); e.textContent = w;
    if (i) frase.appendChild(document.createTextNode(' '));
    frase.appendChild(e); return e;
  });
  function rola() {
    pede = false; var h = innerHeight, fim = rod.getBoundingClientRect().top < h * 0.75;
    topo.classList.toggle('solido', scrollY > 20); subir.classList.toggle('mostra', scrollY > h * 0.9);
    barra.classList.toggle('mostra', scrollY > h * 0.7 && !fim);
    risco.style.transform = 'scaleX(' + Math.min(1, scrollY / Math.max(1, raiz.scrollHeight - h)).toFixed(4) + ')';
    if (calmo) return;
    var r = frase.getBoundingClientRect(), k = (h * 0.85 - r.top) / (h * 0.45) * pal.length;
    if (r.bottom > 0 && r.top < h) pal.forEach(function (e, i) { e.style.setProperty('--o', Math.max(0.5, Math.min(1, k - i)).toFixed(2)); });
    var q = foto.parentNode.getBoundingClientRect();
    if (q.bottom > 0 && q.top < h) foto.style.transform = 'translateY(' + (-10 * Math.max(0, Math.min(1, (h - q.top) / (h + q.height)))).toFixed(2) + '%)';
  }
  addEventListener('scroll', function () { if (!pede) { pede = true; requestAnimationFrame(rola); } }, { passive: true });
  addEventListener('resize', rola); rola();
  var os = new IntersectionObserver(function (es) { es.forEach(function (e) { var a = $('#menu a[href="#' + e.target.id + '"]'); if (a) a.classList.toggle('ativo', e.isIntersecting); }); }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(function (x) { os.observe(x); });

  // ===== Lápis do estojo: sobem conforme o mouse chega perto =====
  var estojo = $('.estojo ul'), lapis = $$('.lapis');
  if (!calmo && matchMedia('(hover:hover)').matches) {
    estojo.addEventListener('pointermove', function (e) { lapis.forEach(function (l) { var r = l.getBoundingClientRect(); l.style.setProperty('--sobe', Math.max(0, 1 - Math.abs(e.clientX - r.left - r.width / 2) / (r.width * 2.2)).toFixed(2)); }); });
    estojo.addEventListener('pointerleave', function () { lapis.forEach(function (l) { l.style.setProperty('--sobe', 0); }); });
  }

  // ===== Fita sem fim: anda sozinha, para com o mouse ou no botão, puxa com o dedo; tocar amplia =====
  var fita = $('.fita'), tr = $('ul', fita), botao = $('#pausa'), x = 0, vel = 0, sobre = false, parado = calmo, puxa = false, andou = 0, px = 0, ve = false, ult = 0, zoom = $('#zoom');
  $$('li', tr).forEach(function (l) { var c = l.cloneNode(true); c.setAttribute('aria-hidden', 'true'); $('button', c).tabIndex = -1; tr.appendChild(c); });
  function rotulo() { botao.textContent = parado ? 'Passar fotos' : 'Pausar fotos'; botao.setAttribute('aria-pressed', parado); }
  botao.addEventListener('click', function () { parado = !parado; rotulo(); }); rotulo();
  function anda(t) {
    if (!ve) { ult = 0; return; }
    var dt = ult ? Math.min(40, t - ult) : 16, m = tr.scrollWidth / 2; ult = t;
    if (!puxa) { x += vel - (sobre || parado ? 0 : 0.04 * dt); vel *= 0.93; }
    if (m) { if (x <= -m) x += m; if (x > 0) x -= m; }
    tr.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)'; requestAnimationFrame(anda);
  }
  new IntersectionObserver(function (es) { var v = es[es.length - 1].isIntersecting; if (v && !ve) { ve = true; requestAnimationFrame(anda); } ve = v; }).observe(fita);
  fita.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') sobre = true; });
  fita.addEventListener('pointerleave', function () { sobre = false; });
  fita.addEventListener('pointerdown', function (e) { puxa = true; andou = vel = 0; px = e.clientX; });
  fita.addEventListener('pointermove', function (e) {
    if (!puxa) return;
    vel = e.clientX - px; andou += Math.abs(vel); x += vel; px = e.clientX;
    // só prende o ponteiro quando arrasta de verdade: prender no aperto roubaria o toque da foto
    if (andou > 8 && !fita.hasPointerCapture(e.pointerId)) { fita.setPointerCapture(e.pointerId); fita.classList.add('puxa'); }
  });
  function solta() { puxa = false; fita.classList.remove('puxa'); }
  addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
  fita.addEventListener('focusin', function (e) {
    if (!e.target.matches(':focus-visible')) return;
    sobre = true; fita.scrollLeft = 0; x = Math.min(0, 40 - e.target.parentNode.offsetLeft);
  });
  fita.addEventListener('focusout', function () { sobre = false; });
  fita.addEventListener('click', function (e) {
    var b = e.target.closest('.ver'); if (!b || andou > 8 || !zoom.showModal) return;
    var i = $('img', b), g = $('img', zoom); g.src = i.src; g.width = i.width; g.height = i.height; g.setAttribute('width', i.getAttribute('width')); g.setAttribute('height', i.getAttribute('height')); g.alt = $('span', b).textContent; $('p', zoom).textContent = g.alt; zoom.showModal();
  });
  zoom.addEventListener('click', function (e) { if (e.target === zoom || e.target.closest('button')) zoom.close(); });

  // ===== Entradas =====
  var sobe = $$('.kits li, .l-texto h2, .sacola, .quem, .ideias, .telas p, .telas .bt, .fita, .lj-foto, .lj-texto, .faq, .r-corpo');
  sobe.forEach(function (e) { e.classList.add('sobe'); });
  (window.depoisDaAbertura || function (f) { f(); })(function () {
    $('.heroi').classList.add('pronta');
    var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('vis'); o.unobserve(e.target); } }); }, { rootMargin: '100000px 0px -8% 0px' });
    sobe.concat($$('.marca-t, .r-lapis, .passos')).forEach(function (e) { o.observe(e); });
    // quem abre a cortina é a moldura: uma foto toda recortada não conta como visível para o navegador
    var of = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting || e.boundingClientRect.top < 0) { $$('img', e.target).forEach(function (i) { i.classList.add('vis'); }); of.unobserve(e.target); } }); }, { rootMargin: '100000px 0px -15% 0px' });
    $$('.cat-f, .t-foto, .kit, .lj-fotos').forEach(function (e) { of.observe(e); });
  });
})();

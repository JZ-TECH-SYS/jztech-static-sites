(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, raiz = document.documentElement;

  // ===== Lápis: abas do caderno =====
  var abas = $$('.aba');
  function abre(i, foco) {
    abas.forEach(function (a, k) {
      var on = k === i, p = document.getElementById(a.getAttribute('aria-controls'));
      a.setAttribute('aria-selected', on); a.tabIndex = on ? 0 : -1; p.hidden = !on; p.classList.toggle('entra', on);
    });
    var c = abas[i].parentNode;
    c.scrollTo({ left: abas[i].offsetLeft - (c.clientWidth - abas[i].offsetWidth) / 2, behavior: calmo ? 'auto' : 'smooth' });
    if (foco) abas[i].focus({ preventScroll: true });
  }
  abas.forEach(function (a, i) {
    a.addEventListener('click', function () { abre(i); });
    a.addEventListener('keydown', function (e) {
      var n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (n) { e.preventDefault(); abre((i + n + abas.length) % abas.length, true); }
      if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); abre(e.key === 'Home' ? 0 : abas.length - 1, true); }
    });
  });
  $$('.lapis').forEach(function (l, i) { l.addEventListener('click', function () { abre(i); }); });

  // ===== Lista: vale nesta visita e sai pronta no WhatsApp =====
  var lista = [], ul = $('#escolhidos'), conta = $('[data-conta]'), sac = $('.sacolinha'), zap = $('#enviar'), semLista = zap.href, MAX = 40;
  try { lista = (JSON.parse(sessionStorage.getItem('aj-lista')) || []).filter(function (x) { return typeof x === 'string'; }).slice(0, MAX); } catch (e) {}
  function mostra() {
    var tem = {}, n = lista.length;
    $$('li', ul).forEach(function (li) { if (lista.indexOf(li.dataset.i) < 0) li.remove(); else tem[li.dataset.i] = 1; });
    lista.forEach(function (nome) {
      if (tem[nome]) return;
      var li = document.createElement('li'), b = document.createElement('button');
      li.dataset.i = nome; li.textContent = nome;
      b.type = 'button'; b.textContent = '×'; b.setAttribute('aria-label', 'Tirar ' + nome);
      b.addEventListener('click', function () { muda(nome); var f = $('button', ul) || $('#novo'); f.focus({ preventScroll: true }); });
      li.appendChild(b); ul.appendChild(li);
    });
    $$('.item').forEach(function (b) { b.setAttribute('aria-pressed', lista.indexOf(b.dataset.item) > -1); });
    conta.textContent = n; sac.setAttribute('aria-label', 'Minha lista, ' + n + (n === 1 ? ' item' : ' itens'));
    $('#vazia').hidden = n > 0; $('#limpar').hidden = !n;
    zap.textContent = n ? 'Enviar lista no WhatsApp' : 'Chamar no WhatsApp';
    zap.href = n ? 'https://wa.me/5544999214868?text=' + encodeURIComponent('Oi! Montei esta lista no site da AJ Papelaria:\n\n' + lista.map(function (x) { return '• ' + x; }).join('\n') + '\n\nVocês têm? Quanto fica?') : semLista;
    try { sessionStorage.setItem('aj-lista', JSON.stringify(lista)); } catch (e) {}
  }
  function muda(nome) { var i = lista.indexOf(nome), entrou = i < 0 && lista.length < MAX; if (i > -1) lista.splice(i, 1); else if (entrou) lista.push(nome); mostra(); return entrou; }
  function voa(b) {
    if (calmo || !b.animate) return;
    var a = b.getBoundingClientRect(), z = conta.getBoundingClientRect(), v = document.createElement('span'), x = z.left - 20, y = z.top;
    v.className = 'voa'; v.textContent = b.textContent; v.setAttribute('aria-hidden', 'true'); document.body.appendChild(v);
    var em = function (x, y, s, o) { return { transform: 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')', opacity: o }; };
    v.animate([em(a.left, a.top, 1, 1), em((a.left + x) / 2, (a.top + y) / 2 - 60, 0.8, 1), em(x, y, 0.2, 0.3)], { duration: 650, easing: 'cubic-bezier(.4,0,.3,1)' }).onfinish = function () { v.remove(); sac.classList.remove('pula'); void sac.offsetWidth; sac.classList.add('pula'); };
  }
  $$('.item').forEach(function (b) { b.addEventListener('click', function () { if (muda(b.dataset.item)) voa(b); }); });
  $('#outro').addEventListener('submit', function (e) {
    e.preventDefault(); var c = $('#novo'), n = c.value.trim().replace(/\s+/g, ' ');
    if (n && lista.indexOf(n) < 0) muda(n);
    c.value = ''; c.focus();
  });
  $('#limpar').addEventListener('click', function () { lista = []; mostra(); $('#novo').focus({ preventScroll: true }); });
  mostra();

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

  // ===== Rolagem: topo, botão de subir, frase que acende, fachada que desliza =====
  var frase = $('.acende'), foto = $('.lj-foto img'), subir = $('.subir'), pede = false, txt = frase.textContent;
  frase.setAttribute('aria-label', txt); frase.textContent = '';
  var pal = txt.split(' ').map(function (w, i) {
    var e = document.createElement('span'); e.setAttribute('aria-hidden', 'true'); e.textContent = w;
    if (i) frase.appendChild(document.createTextNode(' '));
    frase.appendChild(e); return e;
  });
  function rola() {
    pede = false; var h = innerHeight; topo.classList.toggle('solido', scrollY > 20); subir.classList.toggle('mostra', scrollY > h * 0.9);
    if (calmo) return;
    var r = frase.getBoundingClientRect(), k = (h * 0.85 - r.top) / (h * 0.45) * pal.length;
    pal.forEach(function (e, i) { e.style.setProperty('--o', Math.max(0.45, Math.min(1, k - i)).toFixed(2)); });
    var q = foto.parentNode.getBoundingClientRect();
    foto.style.transform = 'translateY(' + (-10 * Math.max(0, Math.min(1, (h - q.top) / (h + q.height)))).toFixed(2) + '%)';
  }
  addEventListener('scroll', function () { if (!pede) { pede = true; requestAnimationFrame(rola); } }, { passive: true });
  addEventListener('resize', rola); rola();
  var os = new IntersectionObserver(function (es) { es.forEach(function (e) { var a = $('#menu a[href="#' + e.target.id + '"]'); if (a) a.classList.toggle('ativo', e.isIntersecting); }); }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(function (x) { os.observe(x); });

  // ===== Fita sem fim: anda sozinha, para com o mouse, puxa com o dedo =====
  var fita = $('.fita'), tr = $('ul', fita), x = 0, vel = 0, para = false, puxa = false, px = 0, ve = false, ult = 0;
  $$('li', tr).forEach(function (l) { var c = l.cloneNode(true); c.setAttribute('aria-hidden', 'true'); tr.appendChild(c); });
  function anda(t) {
    if (!ve) { ult = 0; return; }
    var dt = ult ? Math.min(40, t - ult) : 16, m = tr.scrollWidth / 2; ult = t;
    if (!puxa) { x += vel - (para || calmo ? 0 : 0.04 * dt); vel *= 0.93; }
    if (m) { if (x <= -m) x += m; if (x > 0) x -= m; }
    tr.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)'; requestAnimationFrame(anda);
  }
  new IntersectionObserver(function (es) { var v = es[es.length - 1].isIntersecting; if (v && !ve) { ve = true; requestAnimationFrame(anda); } ve = v; }).observe(fita);
  fita.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') para = true; });
  fita.addEventListener('pointerleave', function () { para = false; });
  fita.addEventListener('pointerdown', function (e) { puxa = true; vel = 0; px = e.clientX; fita.setPointerCapture(e.pointerId); fita.classList.add('puxa'); });
  fita.addEventListener('pointermove', function (e) { if (!puxa) return; vel = e.clientX - px; x += vel; px = e.clientX; });
  ['pointerup', 'pointercancel'].forEach(function (n) { fita.addEventListener(n, function () { puxa = false; fita.classList.remove('puxa'); }); });
  fita.addEventListener('focus', function () { para = true; }); fita.addEventListener('blur', function () { para = false; });
  fita.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') vel = -16; if (e.key === 'ArrowLeft') vel = 16; });

  // ===== Entradas =====
  var sobe = $$('.tem h2, .mesa, .l-texto, .sacola, .sabia h2, .fita, .telas p, .telas .bt, .t-foto, .lj-foto, .lj-texto, .duvidas h2, .faq');
  sobe.forEach(function (e) { e.classList.add('sobe'); });
  (window.depoisDaAbertura || function (f) { f(); })(function () {
    $('.heroi').classList.add('pronta');
    var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('vis'); o.unobserve(e.target); } }); }, { rootMargin: '100000px 0px -8% 0px' });
    sobe.concat($$('.marca-t, .r-lapis')).forEach(function (e) { o.observe(e); });
  });
})();

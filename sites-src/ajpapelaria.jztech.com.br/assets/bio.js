// Página de links: baralho de fotos que troca sozinho (pausa, dedo e teclado) e gavetas de endereço e presente.
(function () {
  'use strict';
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ===== Gavetas: sem JavaScript, o link abre o mapa ou o WhatsApp direto =====
  document.querySelectorAll('[data-abre]').forEach(function (a) {
    var d = document.getElementById(a.dataset.abre);
    if (!d.showModal) return;
    a.setAttribute('aria-haspopup', 'dialog');
    a.addEventListener('click', function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); d.showModal(); });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
  });

  // ===== Baralho =====
  var deck = document.querySelector('.deck'), ordem = [].slice.call(deck.children), botao = document.getElementById('pausa');
  var parado = calmo, sobre = false, visivel = true, relogio = 0, trocando = false, x0 = null, puxou = false;
  function arruma() {
    ordem.forEach(function (li, i) {
      li.style.setProperty('--n', Math.min(i, 3)); li.style.zIndex = 10 - i; li.classList.toggle('fim', i > 2);
      li.firstChild.tabIndex = i ? -1 : 0; li.toggleAttribute('inert', i > 0);
    });
  }
  function agenda() { clearTimeout(relogio); if (!parado && !sobre && visivel && !document.hidden) relogio = setTimeout(passa, 3400); }
  function passa() {
    if (trocando) return;
    trocando = true; clearTimeout(relogio);
    var li = ordem.shift(), foco = li.contains(document.activeElement);
    ordem.push(li); li.classList.add('sai');
    // as de trás já avançam enquanto a da frente sai
    ordem.forEach(function (o, i) { if (o !== li) { o.style.setProperty('--n', Math.min(i, 3)); o.classList.toggle('fim', i > 2); } });
    setTimeout(function () { li.classList.add('fim'); li.classList.remove('sai'); arruma(); trocando = false; if (foco) ordem[0].firstChild.focus({ preventScroll: true }); agenda(); }, calmo ? 0 : 560);
  }
  function rotulo() { botao.textContent = parado ? 'Passar fotos' : 'Pausar fotos'; botao.setAttribute('aria-pressed', parado); }
  botao.addEventListener('click', function () { parado = !parado; rotulo(); if (parado) clearTimeout(relogio); else passa(); });
  deck.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { sobre = true; agenda(); } });
  deck.addEventListener('pointerleave', function () { sobre = false; x0 = null; agenda(); });
  deck.addEventListener('focusin', function () { sobre = true; agenda(); });
  deck.addEventListener('focusout', function () { sobre = false; agenda(); });
  deck.addEventListener('pointerdown', function (e) { x0 = e.clientX; puxou = false; });
  deck.addEventListener('pointermove', function (e) { if (x0 !== null && Math.abs(e.clientX - x0) > 34) { x0 = null; puxou = true; passa(); } });
  addEventListener('pointerup', function () { x0 = null; });
  deck.addEventListener('dragstart', function (e) { e.preventDefault(); });
  deck.addEventListener('click', function (e) { if (puxou) { e.preventDefault(); puxou = false; } }, true);
  document.addEventListener('visibilitychange', agenda);
  new IntersectionObserver(function (es) { visivel = es[es.length - 1].isIntersecting; agenda(); }).observe(deck);
  arruma(); rotulo(); agenda();
})();

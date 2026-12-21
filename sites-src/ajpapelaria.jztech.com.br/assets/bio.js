(function () {
  'use strict';
  document.documentElement.classList.remove('sem-js');
  // tocar na capa pula a abertura
  var capa = document.querySelector('.capa');
  if (capa) {
    capa.style.pointerEvents = 'auto';
    capa.addEventListener('click', function () { capa.classList.add('pula'); });
    capa.addEventListener('animationend', function (e) { if (e.target === capa) capa.remove(); });
  }
  // a polaroide tocada vem para a frente
  var polas = document.querySelectorAll('.pola');
  polas.forEach(function (p) {
    p.addEventListener('click', function () {
      var ja = p.classList.contains('frente');
      polas.forEach(function (o) { o.classList.remove('frente'); });
      if (!ja) p.classList.add('frente');
    });
  });
  // a caixinha marca quando o item aparece na tela, uma de cada vez
  var itens = document.querySelectorAll('.checklist li'), fila = 0;
  var olho = new IntersectionObserver(function (es) {
    es.forEach(function (x) {
      if (!x.isIntersecting) return;
      olho.unobserve(x.target);
      setTimeout(function () { x.target.classList.add('feito'); }, Math.max(0, 1700 - performance.now()) + 160 * fila++);
    });
  }, { threshold: 0.9 });
  itens.forEach(function (li) { olho.observe(li); });
})();

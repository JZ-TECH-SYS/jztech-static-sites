// roda antes da primeira pintura: a capa já nasce na tela (sem o conteúdo piscar antes) ou já nasce fora, na visita repetida
(function (d) {
  d.classList.remove('sem-js');
  try {
    // celular fraco ou internet lenta pula a abertura: o conteúdo aparece logo
    var c = navigator.connection || {}, fraco = c.saveData || /2g|3g/.test(c.effectiveType || '') || (navigator.deviceMemory && navigator.deviceMemory <= 2);
    if (fraco || sessionStorage.getItem('aj-caderno') === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches) d.classList.add('ja-abriu');
  } catch (e) {}
})(document.documentElement);

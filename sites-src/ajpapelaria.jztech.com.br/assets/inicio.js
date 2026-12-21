// roda antes da primeira pintura: a capa já nasce na tela (sem o conteúdo piscar antes) ou já nasce fora, na visita repetida
(function (d) {
  d.classList.remove('sem-js');
  try {
    if (sessionStorage.getItem('aj-caderno') === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches) d.classList.add('ja-abriu');
  } catch (e) {}
})(document.documentElement);

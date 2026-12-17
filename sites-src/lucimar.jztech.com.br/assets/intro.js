// Marca antes da primeira pintura se a abertura vai rodar, para a página não piscar por baixo.
document.documentElement.classList.add('js');
try {
  if (sessionStorage.getItem('lc-intro') !== '1' && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('intro');
} catch (e) {}

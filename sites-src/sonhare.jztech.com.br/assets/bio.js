// Bio: mesma abertura da landing; aparece 1 vez por sessão (a mesma chave: quem viu na landing não vê de novo).
(function () {
  var ab = document.querySelector('.abertura');
  if (!ab) return;
  var viu = false;
  try { viu = sessionStorage.getItem('sonhare-abertura') === '1'; sessionStorage.setItem('sonhare-abertura', '1'); } catch (e) {}
  if (viu || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { ab.classList.add('fim'); return; }
  setTimeout(function () { ab.classList.add('abre'); }, 1900);
  setTimeout(function () { ab.classList.add('fim'); }, 3200);
})();

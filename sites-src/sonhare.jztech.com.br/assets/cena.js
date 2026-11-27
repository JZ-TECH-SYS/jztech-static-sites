// Cena da bio: parallax leve com o mouse (só onde há mouse e sem "reduzir movimento").
(function () {
  var cena = document.querySelector('.cena');
  if (!cena || !window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var pedido = 0, x = 0, y = 0;
  window.addEventListener('mousemove', function (e) {
    x = (e.clientX / window.innerWidth) * 2 - 1;
    y = (e.clientY / window.innerHeight) * 2 - 1;
    if (!pedido) pedido = requestAnimationFrame(function () {
      pedido = 0;
      cena.style.setProperty('--mx', x.toFixed(3));
      cena.style.setProperty('--my', y.toFixed(3));
    });
  }, { passive: true });
})();

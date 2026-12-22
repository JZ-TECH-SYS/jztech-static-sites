// Roda antes da tela aparecer: decide se a abertura com vídeo toca.
// Toca em toda visita. Pula só com pouco movimento pedido, economia de dados, rede lenta ou celular com pouca memória.
(function () {
  var r = document.documentElement, c = navigator.connection || {}, pula = false;
  r.classList.remove("sem-js"); r.classList.add("js");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || c.saveData || /(^|-)2g|3g/.test(c.effectiveType || "") || (navigator.deviceMemory && navigator.deviceMemory <= 2)) pula = true;
  if (pula) r.classList.add("parado");
})();

// Capa de entrada (site e bio): o canavial abre e as duas placas descem.
// Roda antes da primeira pintura. Uma vez por visita; pula com toque, rolagem ou tecla; não toca em rede lenta, celular fraco ou com pouco movimento.
(function () {
  var r = document.documentElement, c = navigator.connection || {}, vista = false;
  try { vista = sessionStorage.getItem("rancho-capa") === "1"; } catch (e) {}
  if (vista || location.hash || matchMedia("(prefers-reduced-motion: reduce)").matches || c.saveData || /(^|-)2g|3g/.test(c.effectiveType || "") || (navigator.deviceMemory && navigator.deviceMemory <= 2)) return;
  r.classList.add("com-capa");
  var acabou = false, gestos = ["pointerdown", "wheel", "touchmove", "keydown"];
  function fim() {
    if (acabou) return;
    acabou = true;
    try { sessionStorage.setItem("rancho-capa", "1"); } catch (e) {}
    gestos.forEach(function (g) { removeEventListener(g, fim); });
    r.classList.add("capa-sai");
    setTimeout(function () { r.classList.add("capa-abriu"); }, 480); // a placa já passou: entram o nome, a frase e os botões
    setTimeout(function () { r.classList.remove("com-capa", "capa-pronta", "capa-vai", "capa-sai"); }, 950);
  }
  gestos.forEach(function (g) { addEventListener(g, fim, { passive: true }); });
  setTimeout(fim, 6000); // garantia: nunca prende a página
  // só começa com as três imagens prontas; se demorarem mais de 2,5 s, entra direto (o verde some e a página aparece)
  var prontas = ["capa-cana", "capa-rancho", "capa-frutas"].map(function (n) {
    var i = new Image(); i.src = "/assets/img/" + n + (n === "capa-cana" ? ".webp?v=2" : ".webp"); return i.decode();
  });
  var espera = setTimeout(fim, 2500);
  Promise.all(prontas).then(function () {
    clearTimeout(espera);
    if (acabou) return;
    r.classList.add("capa-pronta"); // antes disso nada é pintado: imagem pela metade nunca aparece
    // espera o canavial fechado estar mesmo na tela e o navegador folgar: a primeira folha já sai lisa
    var antes = 0, lisos = 0, limite = performance.now() + 900;
    requestAnimationFrame(function mede(t) {
      if (acabou) return;
      lisos = antes && t - antes < 25 ? lisos + 1 : 0; antes = t;
      if (lisos < 6 && t < limite) return requestAnimationFrame(mede);
      r.classList.add("capa-vai"); setTimeout(fim, 1850);
    });
  }, fim);
})();

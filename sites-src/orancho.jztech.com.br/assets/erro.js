// 404 dentro da bio volta para os links, não para o site
(function () {
  if (location.pathname.indexOf("/bio") !== 0) return;
  var a = document.querySelector("[data-volta]");
  if (!a) return;
  a.href = "/bio/";
  var nome = a.querySelector(".nome");
  nome.firstChild.data = "Voltar para os links";
  nome.querySelector("small").textContent = "WhatsApp, cardápio e endereço";
})();

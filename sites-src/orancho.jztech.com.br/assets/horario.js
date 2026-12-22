// "Aberto agora" e o dia de hoje no horário, pela hora de Brasília (seg a sáb, 9h às 18h30). Usado no site e na bio.
(function () {
  "use strict";
  var DIAS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var NOMES = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  function atualizar() {
  var v = {};
  new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date()).forEach(function (x) { v[x.type] = x.value; });
  var dia = DIAS.indexOf(v.weekday), min = (parseInt(v.hour, 10) % 24) * 60 + parseInt(v.minute, 10);
  var abre = 540, fecha = 1110, texto;
  if (dia !== 0 && min >= abre && min < fecha) texto = fecha - min <= 60 ? "Aberto, fecha em " + (fecha - min) + " min" : "Aberto agora, até 18h30";
  else if (dia !== 0 && min < abre) texto = "Abre hoje às 9h";
  else { var prox = dia === 6 || dia === 0 ? 1 : dia + 1; texto = "Abre " + (prox === dia + 1 && dia !== 0 ? "amanhã" : NOMES[prox]) + " às 9h"; }
  if (dia === 0) texto = "Abre amanhã às 9h";
  document.querySelectorAll("[data-aberto]").forEach(function (el) { el.textContent = texto; });
  var hoje = document.querySelector('.horario tr[data-dias="' + dia + '"]');
  document.querySelectorAll(".horario .hoje").forEach(function (el) { if (el !== hoje) el.classList.remove("hoje"); });
  if (hoje) hoje.classList.add("hoje");
  }
  atualizar();
  setInterval(atualizar, 60000); // página deixada aberta não fica com o aviso vencido
  document.querySelectorAll("[data-ano]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

})();

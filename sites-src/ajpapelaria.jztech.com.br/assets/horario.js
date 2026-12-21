(function () {
  'use strict';
  // horário publicado no WhatsApp da loja, em minutos, pela hora de Brasília
  var H = { Mon: [480, 1080], Tue: [510, 1080], Wed: [480, 1080], Thu: [480, 1080], Fri: [480, 1080], Sat: [480, 720] };
  var DIAS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], NOMES = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  var hora = function (m) { return Math.floor(m / 60) + 'h' + (m % 60 || ''); };
  function confere() {
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', year: 'numeric', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var d = DIAS.indexOf(p.weekday), m = +p.hour * 60 + +p.minute, h = H[p.weekday], aberta = h && m >= h[0] && m < h[1], txt;
    if (aberta) txt = h[1] - m <= 60 ? 'Aberta, fecha em ' + (h[1] - m) + ' min' : 'Aberta agora, até as ' + hora(h[1]);
    else if (h && m < h[0]) txt = 'Abre hoje às ' + hora(h[0]);
    else { var k = 1; while (!H[DIAS[(d + k) % 7]]) k++; txt = 'Abre ' + (k === 1 ? 'amanhã' : NOMES[(d + k) % 7]) + ' às ' + hora(H[DIAS[(d + k) % 7]][0]); }
    document.querySelectorAll('[data-aberta]').forEach(function (e) { e.textContent = txt; e.classList.toggle('fechada', !aberta); });
    document.querySelectorAll('[data-ano]').forEach(function (e) { e.textContent = p.year || e.textContent; });
    document.querySelectorAll('[data-dia]').forEach(function (e) { e.classList.toggle('hoje', +e.dataset.dia === d); });
  }
  confere(); setInterval(confere, 60000);
})();

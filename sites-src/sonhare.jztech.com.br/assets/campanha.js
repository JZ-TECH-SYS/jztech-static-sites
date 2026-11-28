// Campanha com data marcada (bio e landing). Fora do período: não faz NADA e a página fica normal.
// Próxima campanha: troque só o bloco CAMPANHA (nome, textos, link e as duas datas, com o fuso -03:00).
(function () {
  var CAMPANHA = {
    classe: 'campanha-bf',
    inicio: '2026-11-20T00:00:00-03:00',
    fim: '2026-11-30T23:59:59-03:00',
    selo: 'Black Friday',
    faixa: 'Black Friday Sonhare',
    chamada: 'Ver ofertas',
    link: 'https://clickerp.jztech.com.br/pedido/lojas-sonhare'
  };

  var agora = Date.now(), ini = Date.parse(CAMPANHA.inicio), fim = Date.parse(CAMPANHA.fim);
  if (!(agora >= ini && agora <= fim)) return;

  var d = document;
  d.documentElement.classList.add(CAMPANHA.classe);

  // faixa no topo com contagem regressiva
  var faixa = d.createElement('a');
  faixa.className = 'faixa-campanha';
  faixa.href = CAMPANHA.link; faixa.target = '_blank'; faixa.rel = 'noopener';
  faixa.innerHTML = '<svg class="fc-fogo" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1.7 3.6 5.2 5.4 5.2 10.1a5.2 5.2 0 1 1-10.4 0c0-2.7 1.4-4.8 2.8-6.2.2 2 1.2 3.3 2.2 3.8.8-2.3.8-4.6.2-7.7Z"/></svg><b>' + CAMPANHA.faixa + '</b>' +
    '<span class="fc-conta" aria-live="off"></span><span class="fc-cta">' + CAMPANHA.chamada + ' →</span>';
  d.body.insertBefore(faixa, d.body.firstChild);
  var conta = faixa.querySelector('.fc-conta');
  var relogio = {};   // relógio grande do bloco Black Friday da landing (data-bf="d|h|m|s"); a bio não tem
  [].forEach.call(d.querySelectorAll('[data-bf]'), function (el) { relogio[el.getAttribute('data-bf')] = el; });
  var temRelogio = !!relogio.s;
  function poe(el, v) { v = String(v); if (el.textContent === v) return; el.textContent = v; el.classList.remove('vira'); void el.offsetWidth; el.classList.add('vira'); }   // o número vira ao trocar
  function dois(n) { return (n < 10 ? '0' : '') + n; }
  function tica() {
    var s = Math.max(0, Math.floor((fim - Date.now()) / 1000));
    if (!s) {
      d.documentElement.classList.remove(CAMPANHA.classe);
      faixa.remove();
      [].forEach.call(d.querySelectorAll('.selo-campanha'), function (selo) { selo.remove(); });
      return;
    }
    var dd = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
    conta.textContent = 'termina em ' + (dd ? dd + 'd ' : '') + dois(h) + 'h ' + dois(m) + 'min';
    if (temRelogio) { poe(relogio.d, dd); poe(relogio.h, dois(h)); poe(relogio.m, dois(m)); poe(relogio.s, dois(s % 60)); }
    setTimeout(tica, temRelogio ? 1000 : 30000);
  }
  tica();

  // selo nos cartões de produto
  [].forEach.call(d.querySelectorAll('.v3-card'), function (c) {
    var s = d.createElement('i'); s.className = 'selo-campanha'; s.textContent = CAMPANHA.selo; c.appendChild(s);
  });
})();

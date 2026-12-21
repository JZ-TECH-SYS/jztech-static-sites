// Abertura: o zíper corre, o estojo abre e a página aparece por dentro. Uma vez por visita; toque ou tecla pula.
(function () {
  'use strict';
  var raiz = document.documentElement, fila = [], pronta = false;
  raiz.classList.add('js');
  function libera() { if (pronta) return; pronta = true; raiz.classList.remove('abrindo'); fila.forEach(function (f) { f(); }); }
  window.depoisDaAbertura = function (f) { if (pronta) f(); else fila.push(f); };
  var pula = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // quem veio da página de links já viu o zíper abrir
  if (document.referrer.indexOf(location.origin + '/') === 0) pula = true;
  try { if (sessionStorage.getItem('aj-abriu')) pula = true; sessionStorage.setItem('aj-abriu', '1'); } catch (e) {}
  if (pula) return libera();
  raiz.classList.add('abrindo');
  var tela = document.createElement('div'), cv = document.createElement('canvas'), c = cv.getContext('2d');
  tela.className = 'abertura'; tela.setAttribute('aria-hidden', 'true'); tela.appendChild(cv); document.body.prepend(tela);
  var d = Math.min(devicePixelRatio || 1, 2), W, H, pano = '#12489f', acabou = false, ini = 0;
  function mede() { W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; }
  mede(); addEventListener('resize', mede);
  var img = new Image(); img.onload = function () { pano = c.createPattern(img, 'repeat'); }; img.src = '/assets/img/tecido.webp';
  var logo = new Image(); logo.src = '/assets/img/logo-aj.svg';
  var lim = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var suave = function (x) { x = lim(x); return x * x * (3 - 2 * x); };
  var sai = function (x) { return 1 - Math.pow(1 - lim(x), 3); };
  // lado -1 = pano de cima, que some para cima; lado 1 = pano de baixo, que pousa no bolso do estojo
  function borda(x, px, lado, p2, alvo) {
    var y = H / 2 + lado * suave((px - x) / (W * 0.55 + 160)) * H * 0.15;
    return lado < 0 ? y - p2 * H * 0.62 : y + (alvo - y) * p2;
  }
  function linha(px, lado, p2, alvo, desce) { for (var x = -40; x <= W + 52; x += 12) c.lineTo(x, borda(x, px, lado, p2, alvo) + desce); }
  function metade(px, lado, p2, alvo) {
    var fora = lado < 0 ? -80 : H + 80, x, y;
    c.save(); c.shadowColor = 'rgba(6,19,54,.5)'; c.shadowBlur = 24 * d; c.fillStyle = pano;
    c.beginPath(); c.moveTo(-40, fora); linha(px, lado, p2, alvo, 0); c.lineTo(W + 52, fora); c.fill(); c.restore();
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; c.setLineDash([9, 7]); c.beginPath(); linha(px, lado, p2, alvo, lado * 28); c.stroke(); c.setLineDash([]);
    for (x = lado < 0 ? 0 : 7.5; x < W + 15; x += 15) {
      y = borda(x, px, lado, p2, alvo);
      c.save(); c.translate(x, y); c.rotate(Math.atan2(borda(x + 6, px, lado, p2, alvo) - y, 6));
      c.fillStyle = '#c08d10'; c.fillRect(-4, -7, 9, 14); c.fillStyle = '#f7e3a0'; c.fillRect(-4, -7, 7, 14); c.restore();
    }
  }
  function cursor(px) {
    c.save(); c.translate(px, H / 2); c.shadowColor = 'rgba(6,19,54,.6)'; c.shadowBlur = 14 * d; c.shadowOffsetY = 5 * d;
    c.fillStyle = '#ffc914'; c.strokeStyle = '#b98500'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-26, -17); c.lineTo(18, -23); c.quadraticCurveTo(30, 0, 18, 23); c.lineTo(-26, 17); c.quadraticCurveTo(-16, 0, -26, -17); c.fill();
    c.shadowColor = 'transparent'; c.stroke();
    c.rotate(0.12 + Math.sin(px / 60) * 0.1); c.fillStyle = '#fff3c4'; c.beginPath(); c.roundRect(4, -8, 26, 16, 8); c.fill(); c.stroke();
    c.fillStyle = '#ffc914'; c.beginPath(); c.roundRect(24, -30, 112, 60, 16); c.fill(); c.stroke();
    if (logo.complete && logo.naturalWidth) c.drawImage(logo, 40, -20, 82, 39);
    c.restore();
  }
  function fim() { if (acabou) return; acabou = true; removeEventListener('resize', mede); removeEventListener('keydown', fim); tela.remove(); libera(); }
  function quadro(t) {
    if (acabou) return;
    if (!ini) ini = t;
    t -= ini;
    var bolso = document.querySelector('.bolso'), alvo = bolso ? bolso.getBoundingClientRect().top : H * 0.84;
    var p1 = suave((t - 180) / 1050), p2 = sai((t - 1050) / 620), px = -150 + p1 * (W * 1.25 + 380);
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
    metade(px, -1, p2, alvo); metade(px, 1, p2, alvo); if (px < W + 150) cursor(px);
    if (p2 > 0.2) libera();
    if (p2 >= 1) return fim();
    requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);
  tela.addEventListener('pointerdown', fim); addEventListener('keydown', fim); setTimeout(fim, 4000);
})();

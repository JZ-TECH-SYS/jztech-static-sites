// "Aberta agora" pelo relógio de São Paulo: seg a sex 8h30–18h, sáb 8h–12h; confere a cada minuto para virar na hora certa.
(function () {
  var el = document.querySelector('[data-aberta]');
  if (!el) return;
  function confere() {
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var m = +p.hour * 60 + +p.minute, d = p.weekday;
    var aberta = d === 'Sat' ? m >= 480 && m < 720 : d !== 'Sun' && m >= 510 && m < 1080;
    el.classList.toggle('on', aberta);
    el.textContent = aberta ? 'Aberta agora' : 'Fechada agora · seg a sex 8h30–18h, sáb 8h–12h';
  }
  confere(); setInterval(confere, 60000);
})();

// Poeira de ouro: pontinhos que sobem devagar e cintilam no fundo.
(function () {
  var c = document.querySelector('.poeira');
  if (!c || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var g = c.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2), W, H, pts = [];
  function mede() { W = c.width = innerWidth * dpr; H = c.height = innerHeight * dpr; }
  mede(); addEventListener('resize', mede);
  var qtd = (navigator.hardwareConcurrency || 4) <= 4 ? 35 : 70;
  for (var k = 0; k < qtd; k++) pts.push({ x: Math.random(), y: Math.random(), r: Math.random() * 1.4 + .3, v: Math.random() * .00025 + .00008, f: Math.random() * 6.28 });
  (function quadro(t) {
    if (document.hidden) return setTimeout(function () { requestAnimationFrame(quadro); }, 500);
    g.clearRect(0, 0, W, H);
    pts.forEach(function (p) {
      p.y -= p.v; if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
      var a = .25 + .75 * Math.abs(Math.sin(t / 900 + p.f));
      g.fillStyle = 'rgba(240,206,130,' + (a * .8).toFixed(2) + ')';
      g.beginPath(); g.arc(p.x * W, p.y * H, p.r * dpr, 0, 6.29); g.fill();
    });
    requestAnimationFrame(quadro);
  })(0);
})();

// Toque numa joia da órbita: ela abre grande, com o pedido pronto no WhatsApp.
(function () {
  var d = document.querySelector('.zoom');
  if (!d || !d.showModal) return;
  var img = d.querySelector('img'), h = d.querySelector('h2'), a = d.querySelector('.zap');
  document.querySelectorAll('.fotos button').forEach(function (b) {
    b.addEventListener('click', function () {
      var n = b.dataset.nome;
      img.src = b.dataset.foto; img.alt = b.querySelector('img').alt; h.textContent = n;
      a.href = 'https://wa.me/5544991830072?text=' + encodeURIComponent((location.pathname.indexOf('/bio') === 0 ? 'Oi Lucimar! Vi na sua bio e quero saber mais sobre: ' : 'Oi Lucimar! Vi no seu site e quero saber mais sobre: ') + n);
      b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta');
      var de = b.getBoundingClientRect();
      setTimeout(function () {
        d.showModal();
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !d.animate) return;
        var para = d.getBoundingClientRect();
        var esc = de.width / para.width;
        d.animate([
          { transform: 'translate(' + (de.left + de.width / 2 - para.left - para.width / 2) + 'px,' + (de.top + de.height / 2 - para.top - para.height / 2) + 'px) scale(' + esc + ')', borderRadius: '50%', opacity: .4 },
          { transform: 'none', borderRadius: '28px', opacity: 1 }
        ], { duration: 650, easing: 'cubic-bezier(.16,1,.3,1)' });
      }, 260);
    });
  });
  d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
})();

// Abertura: o anel (filme do Blender) gira 1,5 s e abre a página. Um toque pula; se o vídeo falhar, abre na hora.
(function () {
  var html = document.documentElement;
  if (!html.classList.contains('intro')) return;
  try { sessionStorage.setItem('lc-intro', '1'); } catch (e) {}
  var a = document.createElement('div');
  a.className = 'abertura'; a.setAttribute('aria-hidden', 'true');
  var v = document.createElement('video');
  v.src = '/assets/img/abertura.mp4?v=2'; v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
  var lg = document.createElement('img'); lg.src = '/assets/img/logo-lc.webp'; lg.alt = '';
  a.appendChild(v); a.appendChild(lg); document.body.appendChild(a);
  var feito = false;
  function abre() {
    if (feito) return; feito = true;
    a.classList.add('sai');
    html.classList.remove('intro');
    setTimeout(function () { a.remove(); }, 700);
  }
  v.addEventListener('ended', function () { setTimeout(abre, 350); });
  v.addEventListener('error', abre);
  var p = v.play(); if (p && p.catch) p.catch(abre);
  setTimeout(abre, 3000);
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (e) { addEventListener(e, abre, { once: true, passive: true }); });
})();

// Blocos de baixo aparecem ao rolar; depoimentos trocam sozinhos.
(function () {
  var rs = document.querySelectorAll('.rev');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } }); }, { threshold: .15 });
    rs.forEach(function (r) { io.observe(r); });
  } else rs.forEach(function (r) { r.classList.add('vis'); });
  var ds = document.querySelectorAll('.dito'), ps = document.querySelectorAll('.d-pontos i'), k = 0;
  if (ds.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  setInterval(function () {
    ds[k].classList.remove('on'); ps[k].classList.remove('on');
    k = (k + 1) % ds.length;
    ds[k].classList.add('on'); ps[k].classList.add('on');
  }, 5500);
})();

// Landing da Sonhare (3ª versão). Abertura em atos amarrados à rolagem com amortecimento (técnica da Faci Lar),
// passos que trocam sozinhos (Celularis), cômodos andando de lado, contadores, anel do "subir" e o nome do rodapé enchendo.
// Só transform/opacity escritos direto; com movimento reduzido a página fica inteira e parada (html sem .anima).
(function () {
  var d = document, raiz = d.documentElement, w = window;
  var calmo = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!calmo) raiz.classList.add('anima');
  var lim = function (v) { return Math.min(1, Math.max(0, v)); };
  var trecho = function (p, a, b) { return lim((p - a) / (b - a)); };
  var suave = function (t) { return t * t * (3 - 2 * t); };

  // ---------- topo, gaveta, subir ----------
  var topo = d.querySelector('.topo'), subir = d.querySelector('.subir');
  function rolou() {
    var y = w.scrollY, total = raiz.scrollHeight - innerHeight;
    topo.classList.toggle('solido', y > 40);
    subir.classList.toggle('on', y > innerHeight * 1.2);
    subir.style.setProperty('--rolou', total > 0 ? (y / total).toFixed(4) : 0);
  }
  w.addEventListener('scroll', rolou, { passive: true }); rolou();
  subir.addEventListener('click', function () { w.scrollTo({ top: 0, behavior: calmo ? 'auto' : 'smooth' }); });

  var hamb = d.querySelector('.hamb'), gav = d.getElementById('gaveta'), veu = d.querySelector('.veu');
  function gaveta(abrir) {
    gav.classList.toggle('aberta', abrir); veu.classList.toggle('on', abrir);
    hamb.setAttribute('aria-expanded', String(abrir));
    if (abrir) gav.querySelector('button').focus(); else hamb.focus();
  }
  hamb.addEventListener('click', function () { gaveta(true); });
  gav.querySelector('button').addEventListener('click', function () { gaveta(false); });
  veu.addEventListener('click', function () { gaveta(false); });
  [].forEach.call(gav.querySelectorAll('a'), function (a) { a.addEventListener('click', function () { gaveta(false); }); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && gav.classList.contains('aberta')) gaveta(false); });

  // ---------- entrada ao rolar ----------
  var itens = d.querySelectorAll('.revela');
  if ('IntersectionObserver' in w && !calmo) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    [].forEach.call(itens, function (el) { io.observe(el); });
  } else [].forEach.call(itens, function (el) { el.classList.add('on'); });

  // ---------- números contando (uma vez, quando o título aparece) ----------
  function contar() {
    if (calmo) return;
    [].forEach.call(d.querySelectorAll('[data-conta]'), function (el) {
      var alvo = +el.getAttribute('data-conta'), antes = el.getAttribute('data-antes') || '', depois = el.textContent.replace(/[+\d]/g, ''), t0 = performance.now();
      (function passo(t) {
        var k = Math.min(1, (t - t0) / 1400), v = Math.round(alvo * (1 - Math.pow(1 - k, 3)));
        el.textContent = antes + v + depois;
        if (k < 1) requestAnimationFrame(passo);
      })(t0);
    });
  }

  // ---------- abertura: SONHO + LAR → Lojas Sonhare ----------
  var hero = d.querySelector('.hero'), palavra = hero.querySelector('.palavra'),
      sonho = palavra.querySelector('.pa-sonho'), mais = palavra.querySelector('.pa-mais'), lar = palavra.querySelector('.pa-lar'),
      vit = hero.querySelector('.vitrine'), atos = hero.querySelectorAll('.ato'), final = hero.querySelector('.final');
  var ato = -2, contou = false;
  function mostraAto(n) {
    if (n === ato) return;
    ato = n;
    [].forEach.call(atos, function (a, i) { a.classList.toggle('on', i === n); a.classList.toggle('saiu', n > i || n === -1); });
    final.classList.toggle('on', n === -1);
    raiz.setAttribute('data-ato', n === -1 ? 'final' : n);
    if (n === -1 && !contou) { contou = true; contar(); }
  }
  if (calmo) { final.classList.add('on'); raiz.setAttribute('data-ato', 'final'); }
  else {
    var celular = function () { return innerWidth < 860; };
    var desenha = function (p) {
      var aparece = suave(trecho(p, .1, .32)), some = suave(trecho(p, .58, .82)), fim = suave(trecho(p, .55, .85));
      // no começo só SONHO, no centro; o LAR chega da direita e empurra o SONHO para o lado
      var k = (lar.offsetWidth + mais.offsetWidth) / 2 + 20;
      sonho.style.transform = 'translateX(' + (k * (1 - aparece)).toFixed(1) + 'px)';
      lar.style.transform = 'translateX(' + (80 * (1 - aparece)).toFixed(1) + 'px)';
      lar.style.opacity = mais.style.opacity = aparece;
      palavra.style.opacity = 1 - some;
      palavra.style.transform = 'translateY(-50%) scale(' + (1 + p * .25).toFixed(4) + ')';
      var s = .8 + .2 * suave(trecho(p, 0, .3)) - (celular() ? .1 : .22) * fim;
      vit.style.transform = 'translateY(calc(-50% - ' + ((celular() ? 17 : 15) * fim).toFixed(2) + 'svh)) scale(' + s.toFixed(4) + ')';
      mostraAto(p < .3 ? 0 : p < .55 ? 1 : -1);
    };
    var alvo = 0, atual = 0, quadro = 0, ini = 0, fimH = 0;
    var geometria = function () { ini = hero.offsetTop; fimH = ini + hero.offsetHeight - innerHeight; };
    var medir = function () { alvo = lim((w.scrollY - ini) / Math.max(1, fimH - ini)); };
    var passo = function () {
      atual += (alvo - atual) * .1;                                  // amortecimento: desliza até o ponto da rolagem
      if (Math.abs(alvo - atual) < .0005) atual = alvo;
      desenha(atual);
      quadro = atual === alvo ? 0 : requestAnimationFrame(passo);
    };
    var aoRolar = function () { medir(); if (!quadro) quadro = requestAnimationFrame(passo); };
    geometria(); medir(); atual = alvo;
    requestAnimationFrame(function () { desenha(atual); });
    w.addEventListener('scroll', aoRolar, { passive: true });
    w.addEventListener('resize', function () { geometria(); aoRolar(); });
  }

  // ---------- como comprar: passos que trocam sozinhos ----------
  var como = d.querySelector('.como'), passos = como.querySelectorAll('.passo'), cenas = como.querySelectorAll('.cena');
  var atualP = 0, TEMPO = 5000, timer = 0, visto = false, pausa = false;
  como.style.setProperty('--tempo', TEMPO + 'ms');
  function agenda() {
    clearTimeout(timer);
    if (!calmo && visto && !pausa) timer = setTimeout(function () { escolhe((atualP + 1) % passos.length); }, TEMPO);
  }
  function escolhe(n) {
    atualP = n;
    [].forEach.call(passos, function (b, i) {
      b.classList.remove('on'); void b.offsetWidth;                  // reinicia a barra
      b.classList.toggle('on', i === n); b.setAttribute('aria-selected', String(i === n));
    });
    [].forEach.call(cenas, function (c, i) { c.classList.toggle('on', i === n); });
    agenda();
  }
  [].forEach.call(passos, function (b, i) { b.addEventListener('click', function () { escolhe(i); }); });
  como.addEventListener('mouseenter', function () { pausa = true; como.classList.add('pausa'); clearTimeout(timer); });
  como.addEventListener('mouseleave', function () { pausa = false; como.classList.remove('pausa'); escolhe(atualP); });
  if ('IntersectionObserver' in w) new IntersectionObserver(function (es) {
    visto = es[0].isIntersecting;
    if (visto) escolhe(atualP); else clearTimeout(timer);
  }, { threshold: .35 }).observe(como);

  // ---------- cômodos andando de lado + foto da loja + nome do rodapé ----------
  var comodos = d.querySelector('.comodos'), trilho = comodos.querySelector('.trilho'),
      fotoLoja = d.querySelector('.loja-foto img'), nome = d.querySelector('.nome');
  var alvoT = 0, atualT = 0, qT = 0;
  function andaTrilho() {
    atualT += (alvoT - atualT) * .12;
    if (Math.abs(alvoT - atualT) < .5) atualT = alvoT;
    trilho.style.transform = 'translateX(' + (-atualT).toFixed(1) + 'px)';
    qT = atualT === alvoT ? 0 : requestAnimationFrame(andaTrilho);
  }
  function rolagem() {
    if (calmo) return;
    var h = innerHeight;
    if (innerWidth >= 860) {
      var r = comodos.getBoundingClientRect(), p = lim(-r.top / (r.height - h));
      alvoT = p * Math.max(0, trilho.scrollWidth - innerWidth + 48);
      if (!qT) qT = requestAnimationFrame(andaTrilho);
    }
    var rl = fotoLoja.getBoundingClientRect(), pl = lim((h - rl.top) / (h + rl.height));
    fotoLoja.style.transform = 'scale(1.12) translateY(' + ((pl - .5) * -8).toFixed(2) + '%)';
    var rn = nome.getBoundingClientRect();
    nome.style.setProperty('--enche', (lim((h - rn.top) / (h * .6)) * 100).toFixed(1) + '%');
  }
  w.addEventListener('scroll', rolagem, { passive: true });
  w.addEventListener('resize', rolagem);
  rolagem();

  // ---------- dúvidas: uma aberta por vez ----------
  var faqs = d.querySelectorAll('.faq details');
  [].forEach.call(faqs, function (x) {
    x.addEventListener('toggle', function () { if (x.open) [].forEach.call(faqs, function (o) { if (o !== x) o.open = false; }); });
  });
})();

// Landing da Sonhare: fotos em tela cheia, passos que trocam sozinhos, cômodos em movimento,
// anel do "subir" e o nome do rodapé enchendo.
(function () {
  var d = document, raiz = d.documentElement, w = window;
  var calmo = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lim = function (v) { return Math.min(1, Math.max(0, v)); };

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

  // ---------- navegação acompanha a seção visível ----------
  var linksSecao = [].slice.call(d.querySelectorAll('.topo a[href^="#"], .gaveta a[href^="#"]'));
  var secoesMenu = [];
  linksSecao.forEach(function (link) {
    var href = link.getAttribute('href');
    var secao = href && d.getElementById(href.slice(1));
    if (secao && secoesMenu.indexOf(secao) === -1) secoesMenu.push(secao);
  });
  function destacaSecao(id) {
    linksSecao.forEach(function (link) {
      if (link.getAttribute('href') === '#' + id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  var quadroMenu = 0;
  function agendaMenu() {
    if (quadroMenu) return;
    quadroMenu = requestAnimationFrame(function () {
      quadroMenu = 0;
      var offset = w.scrollY + (raiz.classList.contains('campanha-bf') ? 140 : 102);
      var atual = secoesMenu[0];
      secoesMenu.forEach(function (secao) {
        if (secao.getBoundingClientRect().top + w.scrollY <= offset) atual = secao;
      });
      if (atual) destacaSecao(atual.id);
    });
  }
  w.addEventListener('scroll', agendaMenu, { passive: true });
  w.addEventListener('resize', agendaMenu);
  agendaMenu();

  var hamb = d.querySelector('.hamb'), gav = d.getElementById('gaveta'), veu = d.querySelector('.veu');
  var focoAnterior = null;
  function gaveta(abrir) {
    if (abrir === gav.classList.contains('aberta')) return;
    gav.classList.toggle('aberta', abrir); veu.classList.toggle('on', abrir);
    hamb.setAttribute('aria-expanded', String(abrir));
    gav.setAttribute('aria-hidden', String(!abrir));
    if (abrir) {
      focoAnterior = d.activeElement;
      gav.removeAttribute('inert');
      d.body.classList.add('menu-aberto');
      gav.querySelector('button').focus();
    } else {
      gav.setAttribute('inert', '');
      d.body.classList.remove('menu-aberto');
      var destino = focoAnterior && focoAnterior.getClientRects().length ? focoAnterior : d.querySelector('.marca');
      destino.focus();
    }
  }
  hamb.addEventListener('click', function () { gaveta(true); });
  gav.querySelector('button').addEventListener('click', function () { gaveta(false); });
  veu.addEventListener('click', function () { gaveta(false); });
  [].forEach.call(gav.querySelectorAll('a'), function (a) { a.addEventListener('click', function () { gaveta(false); }); });
  d.addEventListener('keydown', function (e) {
    if (!gav.classList.contains('aberta')) return;
    if (e.key === 'Escape') { gaveta(false); hamb.focus(); return; }
    if (e.key !== 'Tab') return;
    var focaveis = [].filter.call(gav.querySelectorAll('a[href], button:not([disabled])'), function (el) {
      return el.getClientRects().length > 0;
    });
    if (!focaveis.length) return;
    var primeiro = focaveis[0], ultimo = focaveis[focaveis.length - 1];
    if (!gav.contains(d.activeElement)) { e.preventDefault(); primeiro.focus(); }
    else if (e.shiftKey && d.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && d.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
  });
  w.addEventListener('resize', function () {
    if (innerWidth > 1020 && gav.classList.contains('aberta')) gaveta(false);
  });

  // ---------- entrada ao rolar ----------
  var itens = d.querySelectorAll('.revela');
  if ('IntersectionObserver' in w && !calmo) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    [].forEach.call(itens, function (el) { io.observe(el); });
  } else [].forEach.call(itens, function (el) { el.classList.add('on'); });

  // ---------- fotos em tela cheia ----------
  var hero = d.querySelector('.hero'), vit = hero && hero.querySelector('.vitrine'),
      fotos = vit ? [].slice.call(vit.querySelectorAll('.v3-card')) : [],
      pausaFotos = vit && vit.querySelector('.hero-pausa');
  var indiceFoto = 0, timerFoto = 0, heroVisivel = true,
      pausaFocoFotos = false, pausaManualFotos = false;
  function atualizaPausaFotos() {
    if (!pausaFotos) return;
    var pausado = pausaFocoFotos || pausaManualFotos;
    pausaFotos.textContent = pausado ? 'Retomar fotos' : 'Pausar fotos';
    pausaFotos.setAttribute('aria-label', pausado ? 'Retomar troca automática das fotos' : 'Pausar troca automática das fotos');
  }
  function agendaFotos() {
    clearTimeout(timerFoto);
    if (!calmo && heroVisivel && !d.hidden && !pausaFocoFotos && !pausaManualFotos) {
      timerFoto = setTimeout(function () { mostraFoto(indiceFoto + 1); }, 7000);
    }
  }
  function mostraFoto(n) {
    if (!fotos.length) return;
    indiceFoto = (n + fotos.length) % fotos.length;
    fotos.forEach(function (foto, i) {
      var ativa = i === indiceFoto;
      foto.classList.toggle('slide-atual', ativa);
      foto.setAttribute('aria-hidden', String(!ativa));
      foto.tabIndex = ativa ? 0 : -1;
    });
    agendaFotos();
  }
  if (fotos.length && pausaFotos) {
    pausaFotos.hidden = calmo;
    mostraFoto(0);
    pausaFotos.addEventListener('click', function () {
      var pausado = pausaFocoFotos || pausaManualFotos;
      pausaManualFotos = !pausado;
      pausaFocoFotos = false;
      atualizaPausaFotos();
      agendaFotos();
    });
    hero.addEventListener('focusin', function () {
      pausaFocoFotos = true; atualizaPausaFotos(); agendaFotos();
    });
    hero.addEventListener('focusout', function (e) {
      if (!e.relatedTarget || !hero.contains(e.relatedTarget)) {
        pausaFocoFotos = false; atualizaPausaFotos(); agendaFotos();
      }
    });
    d.addEventListener('visibilitychange', agendaFotos);
    if ('IntersectionObserver' in w) new IntersectionObserver(function (es) {
      heroVisivel = es[0].isIntersecting;
      agendaFotos();
    }, { threshold: .1 }).observe(hero);
    atualizaPausaFotos();
  }

  // ---------- como comprar: passos que trocam sozinhos ----------
  var como = d.querySelector('.como'), passos = como.querySelectorAll('.passo'), cenas = como.querySelectorAll('.cena');
  var atualP = 0, TEMPO = 5000, timer = 0, visto = false, pausaMouse = false, pausaFoco = false, pausaManual = false;
  var pausaPassos = como.querySelector('.passos-pausa');
  pausaPassos.hidden = calmo;
  como.style.setProperty('--tempo', TEMPO + 'ms');
  function atualizaPausaPassos() {
    var pausado = pausaMouse || pausaFoco || pausaManual;
    como.classList.toggle('pausa', pausado);
    pausaPassos.textContent = pausaManual ? 'Retomar etapas' : 'Pausar etapas';
    pausaPassos.setAttribute('aria-label', pausaManual ? 'Retomar troca automática das etapas' : 'Pausar troca automática das etapas');
  }
  function agenda() {
    clearTimeout(timer);
    if (!calmo && visto && !pausaMouse && !pausaFoco && !pausaManual) {
      timer = setTimeout(function () { escolhe((atualP + 1) % passos.length); }, TEMPO);
    }
  }
  function escolhe(n) {
    atualP = (n + passos.length) % passos.length;
    [].forEach.call(passos, function (b, i) {
      b.classList.remove('on'); void b.offsetWidth;                  // reinicia a barra
      b.classList.toggle('on', i === atualP);
      b.setAttribute('aria-selected', String(i === atualP));
      b.tabIndex = i === atualP ? 0 : -1;
    });
    [].forEach.call(cenas, function (c, i) { c.classList.toggle('on', i === atualP); });
    d.getElementById('tela-como').setAttribute('aria-labelledby', passos[atualP].id);
    agenda();
  }
  [].forEach.call(passos, function (b, i) {
    b.tabIndex = i === atualP ? 0 : -1;
    b.addEventListener('click', function () { escolhe(i); });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); escolhe(i + 1); passos[atualP].focus(); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); escolhe(i - 1); passos[atualP].focus(); }
      else if (e.key === 'Home') { e.preventDefault(); escolhe(0); passos[0].focus(); }
      else if (e.key === 'End') { e.preventDefault(); escolhe(passos.length - 1); passos[atualP].focus(); }
    });
  });
  pausaPassos.addEventListener('click', function () {
    pausaManual = !pausaManual;
    if (!pausaManual) { pausaMouse = false; pausaFoco = false; }
    atualizaPausaPassos();
    agenda();
  });
  como.addEventListener('mouseenter', function () { pausaMouse = true; atualizaPausaPassos(); agenda(); });
  como.addEventListener('mouseleave', function () { pausaMouse = false; atualizaPausaPassos(); agenda(); });
  como.addEventListener('focusin', function () { pausaFoco = true; atualizaPausaPassos(); agenda(); });
  como.addEventListener('focusout', function (e) {
    if (!e.relatedTarget || !como.contains(e.relatedTarget)) {
      pausaFoco = false; atualizaPausaPassos(); agenda();
    }
  });
  atualizaPausaPassos();
  if ('IntersectionObserver' in w) new IntersectionObserver(function (es) {
    visto = es[0].isIntersecting;
    agenda();
  }, { threshold: .35 }).observe(como);
  else { visto = true; agenda(); }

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

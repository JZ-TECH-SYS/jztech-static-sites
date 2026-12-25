(function () {
  var html = document.documentElement, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  // "Aberta/Fechada agora" pelo relógio de Douradina, não pelo do aparelho; confere a cada minuto para virar na hora certa.
  var ab = $('.aberta');
  if (ab) {
    var confere = function () {
      var t = {};
      new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
        .formatToParts(new Date()).forEach(function (p) { t[p.type] = p.value; });
      var m = +t.hour * 60 + +t.minute, d = t.weekday;
      var aberta = d === 'Sat' ? m >= 480 && m < 720 : d !== 'Sun' && m >= 510 && m < 1080;
      ab.textContent = aberta ? 'Aberta agora' : 'Fechada agora · seg a sex 8h30–18h, sáb 8h–12h';
      ab.classList.toggle('fechada', !aberta);
      ab.hidden = false;
    };
    confere(); setInterval(confere, 60000);
  }

  // Abertura do anel, só na 1ª visita da sessão; qualquer toque pula, falha abre na hora.
  if (html.classList.contains('intro')) {
    try { sessionStorage.setItem('lc-intro', '1'); } catch (e) {}
    var a = document.createElement('div'); a.className = 'abertura'; a.setAttribute('aria-hidden', 'true');
    var v = document.createElement('video');
    v.src = '/assets/img/abertura.mp4?v=2'; v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
    var lg = document.createElement('img'); lg.src = '/assets/img/logo-lc.webp'; lg.alt = '';
    a.append(v, lg); document.body.appendChild(a);
    var feito = false;
    var abre = function () {
      if (feito) return; feito = true;
      a.classList.add('sai'); html.classList.remove('intro');
      setTimeout(function () { a.remove(); }, 800);
    };
    v.addEventListener('ended', function () { setTimeout(abre, 350); });
    v.addEventListener('error', abre);
    var p = v.play(); if (p && p.catch) p.catch(abre);
    setTimeout(abre, 3000);
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (e) { addEventListener(e, abre, { once: true, passive: true }); });
  }

  // Esteiras: andam sozinhas e sem fim; o mouse em cima pausa; segurar e arrastar move; o clique continua valendo.
  $$('[data-esteira]').forEach(function (es) {
    var fila = $('.esteira-fila', es), orig = $$(':scope > li', fila);
    orig.forEach(function (li) {
      var c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true');
      $$('a', c).forEach(function (x) { x.tabIndex = -1; });
      $$('img', c).forEach(function (x) { x.alt = ''; });
      fila.appendChild(c);
    });
    var volta = es.classList.contains('volta'), x = 0, vel = volta ? 0.45 : -0.45, largura = 0, parado = false, pega = null, moveu = 0, ult = 0, ant = performance.now();
    var poe = function () {
      if (largura) x = ((x % largura) + largura) % largura - largura;
      fila.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
    };
    var mede = function () { largura = fila.scrollWidth / 2; poe(); };
    mede(); addEventListener('resize', mede);
    $$('img', fila).forEach(function (im) { if (!im.complete) im.addEventListener('load', mede, { once: true }); });
    var anda = function (agora) {
      var dt = Math.min(48, agora - ant); ant = agora;
      if (!parado && pega === null && !calmo && !document.hidden) { x += vel * dt / 16; poe(); }
      requestAnimationFrame(anda);
    };
    requestAnimationFrame(anda);
    es.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') parado = true; });
    es.addEventListener('pointerleave', function () { parado = false; });
    es.addEventListener('focusin', function () { parado = true; });
    es.addEventListener('focusout', function () { parado = false; });
    es.addEventListener('pointerdown', function (e) { if (e.button === 0) { pega = e.pointerId; ult = e.clientX; moveu = 0; } });
    addEventListener('pointermove', function (e) {
      if (pega !== e.pointerId) return;
      var dx = e.clientX - ult; ult = e.clientX; moveu += Math.abs(dx);
      if (moveu > 6 && !es.classList.contains('pega')) { es.classList.add('pega'); try { es.setPointerCapture(e.pointerId); } catch (er) {} }
      x += dx; poe();
    });
    var solta = function (e) { if (pega !== e.pointerId) return; pega = null; es.classList.remove('pega'); };
    addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
    // depois de arrastar, o clique que vem junto não abre o link
    es.addEventListener('click', function (e) { if (moveu > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
  });

  // Nome do rodapé vira letras; a cascata conta a partir de zero em cada bloco.
  var rn = $('.rod-nome');
  if (rn) {
    rn.innerHTML = rn.textContent.split('').map(function (l) { return l === ' ' ? ' ' : '<span class="l">' + l + '</span>'; }).join('');
    $$('.l', rn).forEach(function (l, i) { l.style.setProperty('--i', i); });
  }
  $$('.ct').forEach(function (c) { $$('.sobe', c).forEach(function (el, i) { el.style.setProperty('--i', Math.min(i, 8)); }); });
  $$('.gaveta-links a').forEach(function (a, i) { a.style.setProperty('--i', i); });

  var alvos = $$('.sobe,.titulo,.rod-nome,.rod-lema,.vitrine');
  if ('IntersectionObserver' in window && !calmo) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } });
    }, { threshold: .15, rootMargin: '0px 0px -5% 0px' });
    alvos.forEach(function (el) { io.observe(el); });
  } else alvos.forEach(function (el) { el.classList.add('vis'); });

  // Menu do celular: abre em círculo a partir do botão; Esc ou um link fecha.
  var hamb = $('.hamb'), gav = $('#gaveta');
  var menu = function (abrir) {
    gav.classList.toggle('on', abrir); hamb.setAttribute('aria-expanded', abrir);
    hamb.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
    document.body.classList.toggle('trava', abrir);
    gav.inert = !abrir;
  };
  if (hamb && gav) {
    gav.inert = true;
    hamb.addEventListener('click', function () { menu(!gav.classList.contains('on')); });
    $$('a', gav).forEach(function (a) {
      a.addEventListener('click', function (e) {
        var alvo = /^#/.test(a.getAttribute('href')) && $(a.getAttribute('href'));
        if (!alvo) { menu(false); return; }
        // o toque aparece antes de a gaveta fechar; depois desliza até a seção
        e.preventDefault(); a.classList.add('tocou');
        setTimeout(function () {
          menu(false); a.classList.remove('tocou');
          alvo.scrollIntoView({ behavior: calmo ? 'auto' : 'smooth' }); history.replaceState(null, '', a.getAttribute('href'));
        }, calmo ? 0 : 220);
      });
    });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && gav.classList.contains('on')) { menu(false); hamb.focus(); } });
    // com o menu do celular aberto, o Tab dá a volta nele em vez de ir para trás, escondido
    addEventListener('keydown', function (e) {
      if (e.key !== 'Tab' || !hamb.offsetWidth || hamb.getAttribute('aria-expanded') !== 'true') return;
      var f = [hamb].concat(Array.from(gav.querySelectorAll('a[href], button'))).filter(function (x) { return x.getClientRects().length; }), i = Math.max(f.indexOf(document.activeElement), 0);
      e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
    });
    matchMedia('(min-width: 1181px)').addEventListener('change', function (q) { if (q.matches) menu(false); });
  }

  // Rolagem suave própria para os links internos.
  var rola = function (y) {
    if (calmo) { scrollTo({ top: y, behavior: 'instant' }); return; }
    var de = scrollY, dist = y - de, t0 = performance.now(), dur = Math.min(1400, 500 + Math.abs(dist) * .2);
    (function passo(t) { var k = Math.min(1, (t - t0) / dur); scrollTo({ top: de + dist * (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2), behavior: 'instant' }); if (k < 1) requestAnimationFrame(passo); })(t0);
  };
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var h = a.getAttribute('href'), alvo = h === '#inicio' ? document.body : $(h);
      if (!alvo) return;
      e.preventDefault();
      rola(alvo === document.body ? 0 : alvo.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(html).scrollPaddingTop) || 0));
      history.replaceState(null, '', h);
      if (alvo !== document.body) { alvo.setAttribute('tabindex', '-1'); alvo.focus({ preventScroll: true }); }
    });
  });

  // Lupa: mostra a pedra ampliada onde o dedo ou o mouse está, na foto que estiver aparecendo.
  $$('.lupa').forEach(function (f) {
    var le = $('.lente', f), Z = 2.6;
    var mira = function (e) {
      var im = $('img.on', f) || $('img', f);
      var r = f.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, w = le.offsetWidth;
      f.style.setProperty('--lx', x + 'px'); f.style.setProperty('--ly', y + 'px');
      le.style.backgroundImage = 'url(' + (im.currentSrc || im.src) + ')';
      le.style.backgroundSize = (r.width * Z) + 'px ' + (r.height * Z) + 'px';
      le.style.backgroundPosition = (w / 2 - x * Z) + 'px ' + (w / 2 - y * Z) + 'px';
    };
    f.addEventListener('pointerenter', function (e) { f.classList.add('mira'); mira(e); });
    f.addEventListener('pointermove', mira);
    f.addEventListener('pointerleave', function () { f.classList.remove('mira'); });
  });

  var naTela = function (el) { var r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };

  // Moissanite: as fotos passam devagar; com a lupa em uso, a passagem espera.
  var mf = $('.m-foto');
  if (mf && !calmo) {
    var mi = $$('img', mf), mk = 0;
    setInterval(function () {
      if (document.hidden || mf.classList.contains('mira') || !naTela(mf)) return;
      var prox = mi[(mk + 1) % mi.length];
      var troca = function () { mi[mk].classList.remove('on'); mk = (mk + 1) % mi.length; prox.classList.add('on'); };
      if (prox.decode) prox.decode().then(troca, troca); else troca();
    }, 3800);
  }

  // Vitrine da abertura: um arco por vez troca de peça. A nova só entra depois de carregada,
  // e a antiga só sai quando a nova já cobriu tudo, para não piscar.
  var arcos = $$('.arco'), vez = 0;
  if (arcos.length === 3 && !calmo) setTimeout(function () {
    setInterval(function () {
      if (document.hidden || scrollY > innerHeight) return;
      var ar = arcos[[1, 0, 2][vez++ % 3]], ims = $$('img', ar), velha = $('img.on', ar), nova = ims[0] === velha ? ims[1] : ims[0];
      if (!velha || !nova || $('img.entra', ar)) return;
      var entra = function () {
        nova.classList.add('entra');
        nova.addEventListener('animationend', function fim() {
          nova.removeEventListener('animationend', fim);
          nova.classList.add('on'); nova.classList.remove('entra'); velha.classList.remove('on');
        });
      };
      if (nova.decode) nova.decode().then(entra, entra); else entra();
    }, 3200);
  }, 3500);

  // Do jeito da Lucimar: a seção fica presa e cada trecho rolado troca a foto e o texto.
  var jt = $('#jeito'), jf = $$('.j-foto'), jx = $$('.j-txt'), itens = $$('.jeito-lista li'), barra = $('.jeito-barra'), atual = -1;
  var jeito = function (n) {
    if (n === atual) return;
    jf.forEach(function (c, i) { c.classList.toggle('on', i === n); });
    jx.forEach(function (c, i) { c.classList.toggle('on', i === n); });
    itens.forEach(function (li, i) { li.classList.toggle('on', i === n); });
    atual = n;
  };
  $$('.jeito-lista button').forEach(function (b) {
    b.addEventListener('click', function () {
      var r = jt.getBoundingClientRect(), passo = (r.height - innerHeight) / jf.length;
      rola(r.top + scrollY + passo * (+b.dataset.ir + .5));
    });
  });

  // Voltar ao topo: a joia gira conforme a página rola (36 quadros numa tira); sem a tira, fica só a seta.
  var tj = $('.topo-joia');
  if (tj) {
    // a tira só baixa quando a pessoa começa a rolar: quem não rola não gasta os 115 KB
    var pedeTira = function () {
      removeEventListener('scroll', pedeTira);
      var tira = new Image();
      tira.onload = function () { tj.classList.add('tem'); };
      tira.src = '/assets/img/joia-giro.webp';
    };
    addEventListener('scroll', pedeTira, { passive: true });
  }

  // Um laço por quadro: barra de leitura, topo, botões no topo, joia, seção atual e o "jeito".
  var raiz = html.style, topo = $('.topo'), hAcoes = $('.heroi .acoes'), pedido = false;
  var secoes = $$('.menu a, .gaveta-links a').map(function (a) { return [a, $(a.getAttribute('href'))]; });
  var quadro = function () {
    pedido = false;
    var y = scrollY, H = innerHeight, tot = html.scrollHeight - H;
    raiz.setProperty('--lido', tot > 0 ? (y / tot).toFixed(4) : 0);
    if (topo) {
      topo.classList.toggle('fundo', y > 30);
      if (hAcoes) topo.classList.toggle('cta', hAcoes.getBoundingClientRect().bottom < 0);
    }
    if (tj) { tj.classList.toggle('on', y > H * .8); tj.style.setProperty('--q', Math.round(y / 60) % 36); }
    // rede de segurança: rolagem rápida pode pular o observador
    alvos.forEach(function (el) { if (!el.classList.contains('vis') && el.getBoundingClientRect().top < H * .95) el.classList.add('vis'); });
    secoes.forEach(function (s) {
      if (!s[1]) return; var r = s[1].getBoundingClientRect(), on = r.top < H * .4 && r.bottom > H * .4;
      s[0].classList.toggle('atual', on);
      if (on) s[0].setAttribute('aria-current', 'location'); else s[0].removeAttribute('aria-current');
    });
    if (jt && jf.length) {
      var r = jt.getBoundingClientRect(), k = Math.min(.9999, Math.max(0, -r.top / Math.max(1, r.height - H)));
      jeito(Math.floor(k * jf.length));
      if (barra) barra.style.setProperty('--prog', k.toFixed(4));
    }
  };
  var pede = function () { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } };
  addEventListener('scroll', pede, { passive: true });
  addEventListener('resize', pede);
  quadro();
})();
// o Voltar do celular fecha o menu em vez de sair da página
(function () {
  var botao = document.querySelector('.hamb'), fecha = botao;
  var aberto = function () { return botao.getAttribute('aria-expanded') === 'true'; };
  var noMenu = function () { return history.state && history.state.menuAberto; };
  new MutationObserver(function () {
    if (aberto()) { if (!noMenu()) history.pushState({ menuAberto: true }, ''); }
    else setTimeout(function () { if (!aberto() && noMenu()) history.back(); });
  }).observe(botao, { attributes: true, attributeFilter: ['aria-expanded'] });
  addEventListener('popstate', function () { if (aberto()) fecha.click(); });
})();

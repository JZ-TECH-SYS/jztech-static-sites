// Bio da Sonhare: vitrine 3D giratória (arrastar gira, tocar abre o produto) e o menu de atendimento que abre e fecha.
(function () {
  var d = document, calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- o que está abaixo da tela entra suave quando aparece ao rolar ----------
  if ('IntersectionObserver' in window && !calmo) {
    var ver = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('espera'); e.target.classList.add('chega'); ver.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    [].forEach.call(d.querySelectorAll('.entra'), function (el) {
      if (el.getBoundingClientRect().top > window.innerHeight) { el.classList.add('espera'); ver.observe(el); }
    });
  }

  // ---------- atendimento das lojas ----------
  var atend = d.querySelector('.atend'), botao = atend && atend.querySelector('.atend-bt'), painel = atend && atend.querySelector('.atend-painel');
  function abrir(sim) {
    atend.classList.toggle('aberta', sim);
    botao.setAttribute('aria-expanded', String(sim));
    if (sim) painel.removeAttribute('inert'); else painel.setAttribute('inert', '');
  }
  if (atend) {
    botao.addEventListener('click', function () { abrir(!atend.classList.contains('aberta')); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && atend.classList.contains('aberta')) { abrir(false); botao.focus(); } });
    d.addEventListener('click', function (e) { if (atend.classList.contains('aberta') && !atend.contains(e.target)) abrir(false); });
  }

  // ---------- vitrine em pilha: um cartão por vez ----------
  // O da frente sobe em destaque, depois sai (some de lado) e vai para o fim da fila; o próximo avança.
  // Arrastar para o lado passa (esquerda) ou volta (direita). Tocar abre o produto.
  var pilha = d.querySelector('.v3-anel');
  if (!pilha) return;
  var cards = [].slice.call(pilha.querySelectorAll('.v3-card')), n = cards.length;
  var ordem = cards.map(function (_, i) { return i; }), ESPERA = 2800, timer = 0, ocupado = false, visivel = true;

  function arruma() {
    ordem.forEach(function (idx, pos) {
      var c = cards[idx], st = c.style;
      st.zIndex = String(n - pos);
      st.setProperty('--pos', pos);
      c.classList.toggle('frente', pos === 0);
      c.tabIndex = pos === 0 ? 0 : -1;
      c.setAttribute('aria-hidden', pos === 0 ? 'false' : 'true');
    });
  }
  function passa(dir) {                    // dir 1 = próximo, -1 = anterior
    if (ocupado) return; ocupado = true;
    if (dir === 1) {
      var sai = cards[ordem[0]]; sai.classList.add('sai');
      setTimeout(function () {
        sai.classList.add('sem-transicao'); sai.classList.remove('sai');
        ordem.push(ordem.shift()); arruma();
        void sai.offsetWidth; sai.classList.remove('sem-transicao'); ocupado = false;
      }, 650);
    } else {
      var volta = cards[ordem[n - 1]];
      volta.classList.add('sem-transicao', 'sai'); ordem.unshift(ordem.pop()); arruma();
      void volta.offsetWidth; volta.classList.remove('sem-transicao', 'sai');
      setTimeout(function () { ocupado = false; }, 650);
    }
  }
  function agenda() { clearTimeout(timer); if (!calmo) timer = setTimeout(function () { if (visivel && !d.hidden) passa(1); agenda(); }, ESPERA); }
  arruma(); pilha.classList.add('pronto'); agenda();

  var palco = pilha.parentNode, x0 = 0, andou = 0, segurando = false;
  palco.addEventListener('pointerdown', function (e) { segurando = true; x0 = e.clientX; andou = 0; clearTimeout(timer); });
  palco.addEventListener('pointermove', function (e) { if (segurando) andou = e.clientX - x0; });
  function solta() {
    if (!segurando) return; segurando = false;
    if (Math.abs(andou) > 40) passa(andou < 0 ? 1 : -1);
    agenda();
  }
  palco.addEventListener('pointerup', solta);
  palco.addEventListener('pointercancel', solta);
  palco.addEventListener('pointerleave', solta);
  palco.addEventListener('click', function (e) { if (Math.abs(andou) > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
  palco.addEventListener('mouseenter', function () { clearTimeout(timer); });   // mouse em cima: espera o clique
  palco.addEventListener('mouseleave', agenda);

  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visivel = es[0].isIntersecting; }).observe(palco);
})();

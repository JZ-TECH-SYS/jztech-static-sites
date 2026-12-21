(function () {
  'use strict';
  document.documentElement.classList.remove('sem-js');
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var capa = document.getElementById('capa');
  var caderno = document.getElementById('caderno');

  // tocar na abertura pula direto para a bio
  if (capa && caderno) {
    var pula = function () { caderno.classList.add('pulou'); capa.classList.add('pula'); document.removeEventListener('pointerdown', pula); };
    document.addEventListener('pointerdown', pula);
    setTimeout(function () { document.removeEventListener('pointerdown', pula); }, 2600);
  }

  // páginas do caderno: abas, dobrinha do canto e arrastar para o lado
  var abas = [].slice.call(document.querySelectorAll('.aba'));
  var folhas = [].slice.call(document.querySelectorAll('.folha[role="tabpanel"]'));
  var atual = 0, virando = false;

  function marca(i) {
    abas.forEach(function (a, k) { a.setAttribute('aria-selected', String(k === i)); a.tabIndex = k === i ? 0 : -1; });
  }
  function mostra(f) {
    f.classList.remove('mostra'); void f.offsetWidth; f.classList.add('mostra');
    f.querySelectorAll('.checklist li').forEach(function (li, k) {
      li.classList.remove('feito');
      setTimeout(function () { li.classList.add('feito'); }, 350 + 140 * k);
    });
  }
  function vai(i, foco) {
    if (i === atual || i < 0 || i >= folhas.length || virando) return;
    caderno.classList.add('aberto');
    var de = folhas[atual], para = folhas[i], frente = i > atual;
    marca(i);
    para.hidden = false;
    if (calmo || !de.animate) {
      de.hidden = true; atual = i; mostra(para); if (foco) para.focus(); return;
    }
    virando = true;
    // indo para a frente, a folha de cima sobe por cima da espiral; voltando, a folha desce de volta
    var folhaQueVira = frente ? de : para;
    folhaQueVira.style.zIndex = 9;
    var quadros = [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(-178deg)' }];
    var anim = folhaQueVira.animate(frente ? quadros : quadros.slice().reverse(), { duration: 750, easing: 'cubic-bezier(.6,.02,.3,1)' });
    if (!frente) mostra(para);
    anim.onfinish = function () {
      de.hidden = true; folhaQueVira.style.zIndex = '';
      atual = i; virando = false;
      if (frente) mostra(para);
      if (foco) para.focus();
    };
  }
  abas.forEach(function (a, k) {
    a.addEventListener('click', function () { vai(k); });
    a.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      var n = (k + d + abas.length) % abas.length;
      abas[n].focus(); vai(n);
    });
  });
  folhas.forEach(function (f, k) {
    f.tabIndex = -1;
    var d = f.querySelector('.dobra');
    if (d) d.addEventListener('click', function () { vai(k + 1, true); });
  });
  var x0 = null, y0 = 0;
  var area = document.querySelector('.folhas');
  if (area) {
    area.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    area.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) vai(atual + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  // indo para o site, o caderno fecha antes de sair
  document.querySelectorAll('a[href^="/"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (calmo || !capa || e.ctrlKey || e.metaKey || e.shiftKey || a.hasAttribute('download')) return;
      e.preventDefault();
      capa.classList.remove('pula');
      capa.classList.add('fecha');
      setTimeout(function () { location.href = a.href; }, 620);
    });
  });
  // voltando pelo botão "voltar" do celular, o caderno aparece aberto de novo
  addEventListener('pageshow', function (e) { if (e.persisted && capa) { capa.classList.remove('fecha'); capa.classList.add('pula'); caderno.classList.add('pulou'); } });

  // a polaroide tocada vem para a frente
  var polas = document.querySelectorAll('.pola');
  polas.forEach(function (p) {
    p.addEventListener('click', function () {
      var ja = p.classList.contains('frente');
      polas.forEach(function (o) { o.classList.remove('frente'); });
      if (!ja) p.classList.add('frente');
    });
  });
})();

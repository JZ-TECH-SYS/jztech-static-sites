// Fundo de espaço (landing e bio): nebulosa pintada uma vez fora da tela + 3 camadas de estrelas com brilho
// e profundidade + estrela cadente. Na landing usa o <canvas id="estrelas">; na bio cria um dentro da .fundo.
// Pausa nas seções claras da landing (body.claro) e com a aba escondida. Sem este arquivo, fica o fundo de CSS.
(() => {
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cv = document.getElementById('estrelas');
  if (!cv) { const f = document.querySelector('.fundo'); if (!f) return; cv = document.createElement('canvas'); cv.className = 'espaco'; cv.setAttribute('aria-hidden', 'true'); f.append(cv); document.documentElement.classList.add('tem-espaco') }
  const cx = cv.getContext('2d'); let W, H, D, neb, CAM = [], cadente = null, tq = 0;
  function nebulosa() {
    const c = document.createElement('canvas'); c.width = W * D; c.height = H * 1.6 * D; const g = c.getContext('2d'); g.scale(D, D);
    const nuvem = (x, y, r, cor, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${cor},${a})`); gr.addColorStop(.45, `rgba(${cor},${a * .35})`); gr.addColorStop(1, `rgba(${cor},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2) };
    // faixa da via láctea na diagonal, feita de muitas nuvens pequenas (menos no celular)
    const n = W < 700 ? 35 : 70;
    for (let i = 0; i < n; i++) { const t = i / n, x = t * W * 1.2 - W * .1, y = H * 1.25 - t * H * 1.05 + (Math.random() - .5) * H * .22; nuvem(x, y, 60 + Math.random() * 160, Math.random() < .5 ? '90,120,255' : '150,110,255', .05 + Math.random() * .05) }
    nuvem(W * .78, H * .3, H * .75, '47,107,255', .2); nuvem(W * .15, H * .9, H * .7, '122,60,255', .14); nuvem(W * .6, H * 1.25, H * .6, '232,170,80', .1); nuvem(W * .3, H * .15, H * .45, '30,160,220', .08);
    for (let i = 0; i < W * H / 900; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .25})`; g.fillRect(Math.random() * W, Math.random() * H * 1.6, .6, .6) }   // poeira fina
    return c;
  }
  function tam() {
    D = 1; W = innerWidth; H = innerHeight;   // resolução 1×: o fundo é desfocado e escuro, 2× só dobrava o custo de cada quadro
    cv.width = W * D; cv.height = H * D; cv.style.width = W + 'px'; cv.style.height = H + 'px'; cx.setTransform(D, 0, 0, D, 0, 0);
    neb = nebulosa();
    const n = Math.min(240, W * H / 5200);
    CAM = [.02, .06, .14].map((vel, k) => Array.from({ length: n / (k + 1.5) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: (k * .55 + .35) * (Math.random() * .6 + .7), f: Math.random() * 6.3, v: Math.random() * .02 + .006, cor: Math.random() < .12 ? '180,200,255' : Math.random() < .1 ? '255,220,160' : '255,255,255', vel })));
  }
  let impar = false;
  function quadro() {
    // 30 quadros por segundo bastam para o brilho das estrelas (metade do custo; ninguém vê a diferença)
    impar = !impar; if (impar && !calmo) { requestAnimationFrame(quadro); return }
    if (!document.body.classList.contains('claro') && !document.hidden && neb && neb.width && neb.height) {   // sem neb (aba escondida no carregar) o desenho para, mas o laço segue
      tq++; cx.clearRect(0, 0, W, H);
      const ys = scrollY;
      cx.drawImage(neb, 0, -(ys * .04 % (H * .6)) * D, neb.width, neb.height, 0, 0, W, H * (neb.height / D / H));
      for (const cam of CAM) for (const p of cam) {
        const y = ((p.y - ys * p.vel) % H + H) % H, a = .45 + .55 * Math.sin(p.f + tq * p.v);
        cx.globalAlpha = a; cx.fillStyle = `rgb(${p.cor})`; cx.beginPath(); cx.arc(p.x, y, p.r, 0, 6.29); cx.fill();
        if (p.r > 1.1 && a > .9) { cx.globalAlpha = (a - .9) * 4; cx.fillRect(p.x - p.r * 4, y - .3, p.r * 8, .6); cx.fillRect(p.x - .3, y - p.r * 4, .6, p.r * 8) }   // cruz de brilho nas maiores
      }
      cx.globalAlpha = 1;
      if (!cadente && Math.random() < .004) cadente = { x: Math.random() * W * .7 + W * .3, y: Math.random() * H * .4, t: 0 };
      if (cadente) { const c = cadente, L = 140, px = c.x - c.t * 9, py = c.y + c.t * 4.5, gr = cx.createLinearGradient(px, py, px + L, py - L / 2);
        gr.addColorStop(0, 'rgba(255,246,214,.9)'); gr.addColorStop(1, 'rgba(255,246,214,0)'); cx.strokeStyle = gr; cx.lineWidth = 1.4; cx.beginPath(); cx.moveTo(px, py); cx.lineTo(px + L, py - L / 2); cx.stroke();
        if (++c.t > 60) cadente = null }
    }
    if (!calmo) requestAnimationFrame(quadro);
  }
  tam(); quadro(); addEventListener('resize', tam);
})();

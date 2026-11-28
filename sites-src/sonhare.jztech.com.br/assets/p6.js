// Camada extra: sem este arquivo a página continua inteira e clicável.
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const toque = matchMedia('(hover: none)').matches;
const lim = v => Math.min(1, Math.max(0, v));
const brl = (v, c = 0) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: c, maximumFractionDigits: c });

// título: cada letra sobe por trás da linha, em cascata
$$('.cascata span').forEach((linha, li) => {
  const t = linha.textContent; linha.textContent = ''; linha.setAttribute('aria-label', t);
  let k = 0;
  t.split(' ').forEach((pal, wi) => { const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
    [...pal].forEach(ch => { const s = document.createElement('i'); s.className = 'l'; s.style.fontStyle = 'inherit'; s.textContent = ch; s.style.transitionDelay = (li * 160 + k++ * 28) + 'ms'; w.append(s) });
    if (wi) linha.append(' '); linha.append(w) });
});

// capa: as 4 empresas orbitam o selo (param com o mouse em cima)
const cena = $('.capa-cena'), orbs = $$('.orb'); let ang = 0, pausa = false;
cena.addEventListener('pointerenter', () => pausa = true); cena.addEventListener('pointerleave', () => pausa = false);
(function gira() { const R = cena.clientWidth * .38, Ry = cena.clientHeight * .4;
  orbs.forEach((o, i) => { const a = ang + i * Math.PI / 2, z = Math.sin(a); o.style.transform = `translate(-50%,-50%) translate(${Math.cos(a) * R}px,${z * Ry}px) scale(${.88 + (z + 1) * .08})`; o.style.zIndex = z > 0 ? 3 : 1 });
  if (!pausa && !calmo) ang += .003; requestAnimationFrame(gira) })();
setTimeout(() => $$('.cascata').forEach(c => c.classList.add('on')), calmo ? 0 : 1300);

// manifesto: palavras que acendem com a rolagem
const ac = $('.acende');
ac.innerHTML = ac.textContent.trim().split(/\s+/).map(w => `<span class="p">${w}</span>`).join(' ');
const pals = $$('.p', ac);

// entradas ao aparecer + contadores
$$('.cab, .simula, .vantagens li, .passos li, .cartao, .calc, .depo, .nums div, .ticket, .fotos-loja, .faq details, .gigante')
  .forEach(e => { e.classList.add('rev'); e.style.setProperty('--i', [...e.parentNode.children].indexOf(e) % 4) });
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; e.target.classList.add('on'); io.unobserve(e.target);
  $$('[data-ate]', e.target).forEach(b => {
    const fim = +b.dataset.ate, t0 = performance.now();
    (function c(t) { const p = lim((t - t0) / 1600), v = Math.round(fim * (1 - Math.pow(1 - p, 3))); b.textContent = (b.dataset.pre || '') + v + (b.dataset.suf || ''); if (p < 1) requestAnimationFrame(c) })(t0);
  });
}), { threshold: .18 });
$$('.rev').forEach(e => io.observe(e));

// fundo que muda de cor por seção (técnica La Movê); seção clara troca o tom do texto
const tinta = $('#tinta');
const ehClaro = c => { const n = parseInt(c.slice(1), 16); return ((n >> 16) + (n >> 8 & 255) + (n & 255)) / 3 > 140 };
const cor = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; const c = e.target.dataset.c;
  tinta.style.backgroundColor = c; document.body.classList.toggle('claro', ehClaro(c));
}), { rootMargin: '-48% 0px -48% 0px' });
$$('[data-c]').forEach(s => cor.observe(s));

// estrelas que fogem do mouse e se ligam por linhas (só no escuro e com a aba visível)
const cv = $('#estrelas'), cx = cv.getContext('2d'); let W, H, P = [], mx = -999, my = -999;
function tam() { const d = Math.min(2, devicePixelRatio); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cv.style.width = W + 'px'; cv.style.height = H + 'px'; cx.setTransform(d, 0, 0, d, 0, 0); P = Array.from({ length: Math.min(120, W / 11) }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, r: Math.random() * 1.6 + .3 })) }
function estrelas() {
  if (!document.body.classList.contains('claro')) {
    cx.clearRect(0, 0, W, H);
    for (const p of P) { const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy); if (d < 150) { p.x += dx / d * 1.6; p.y += dy / d * 1.6 } p.x = (p.x + p.vx + W) % W; p.y = (p.y + p.vy + H) % H; cx.fillStyle = 'rgba(240,226,186,.85)'; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill() }
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const d = Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y); if (d < 110) { cx.strokeStyle = `rgba(120,150,255,${.18 * (1 - d / 110)})`; cx.beginPath(); cx.moveTo(P[i].x, P[i].y); cx.lineTo(P[j].x, P[j].y); cx.stroke() } }
  }
  if (!calmo) requestAnimationFrame(estrelas);
}
tam(); estrelas(); addEventListener('resize', tam);

// mouse: luz que segue + inclinação 3D nos cartões
const luz = $('.luz');
addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; luz.style.left = mx + 'px'; luz.style.top = my + 'px' }, { passive: true });
if (!toque && !calmo) $$('.cartao-tilt').forEach(c => {
  c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = `perspective(900px) rotateX(${-y * 7}deg) rotateY(${x * 9}deg) translateY(-4px)` });
  c.addEventListener('pointerleave', () => c.style.transform = '');
});

// Bank: o cartão 3D segue o mouse (inclina e o brilho anda) e muda com o serviço escolhido
const c3 = $('#cartao3d'), palco = $('.palco-cartao');
if (!toque && !calmo) {
  palco.addEventListener('pointermove', e => { const r = palco.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    c3.style.transform = `rotateY(${(x - .5) * 28}deg) rotateX(${(.5 - y) * 22}deg)`; c3.style.setProperty('--bx', x * 100 + '%'); c3.style.setProperty('--by', y * 100 + '%') });
  palco.addEventListener('pointerleave', () => c3.style.transform = '');
}
const srv = $$('.servicos button');
srv.forEach(b => b.addEventListener('click', () => {
  srv.forEach(o => o.setAttribute('aria-selected', o === b));
  const [g1, g2] = b.dataset.g.split(','); c3.style.setProperty('--g1', g1); c3.style.setProperty('--g2', g2);
  $('#cServico').textContent = b.dataset.s; $('#cSelo').textContent = b.dataset.t;
  if (!calmo) c3.animate([{ transform: 'translateY(0) rotateX(0) scale(1)' }, { transform: 'translateY(-26px) rotateX(18deg) scale(1.04)', offset: .4 }, { transform: 'translateY(0) rotateX(0) scale(1)' }], { duration: 750, easing: 'cubic-bezier(.2,.8,.2,1)' });
}));

// faixas que correm sozinhas, arrastáveis com mouse ou dedo, param com o mouse em cima
function faixa(caixa, vel) {
  const trilho = caixa.firstElementChild; trilho.append(...[...trilho.children].map(n => { const c = n.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.querySelectorAll('a').forEach(a => a.tabIndex = -1); return c }));
  let x = 0, arrasta = false, sx = 0, sx0 = 0, parado = false, moveu = 0;
  caixa.addEventListener('pointerenter', () => parado = true); caixa.addEventListener('pointerleave', () => { parado = false; arrasta = false });
  caixa.addEventListener('pointerdown', e => { arrasta = true; sx = e.clientX; sx0 = x; moveu = 0 });
  addEventListener('pointerup', () => arrasta = false);
  caixa.addEventListener('pointermove', e => { if (arrasta) { moveu = Math.abs(e.clientX - sx); x = sx0 + e.clientX - sx } });
  caixa.addEventListener('click', e => { if (moveu > 6) e.preventDefault() }, true);
  (function q() { const meio = trilho.scrollWidth / 2; if (!parado && !arrasta && !calmo) x -= vel; if (x <= -meio) x += meio; if (x > 0) x -= meio; trilho.style.transform = `translateX(${x}px)`; requestAnimationFrame(q) })();
}
faixa($('.vitrine'), .6); faixa($('.mural'), .45);

// simulador de parcela
const vl = $('#vl'), grp = $('.parcelas'); let nx = 18;
[3, 6, 10, 12, 18].forEach(n => { const b = document.createElement('button'); b.type = 'button'; b.role = 'radio'; b.textContent = n + 'x'; b.setAttribute('aria-checked', n === nx); b.onclick = () => { nx = n; $$('button', grp).forEach(o => o.setAttribute('aria-checked', o === b)); parcela() }; grp.append(b) });
function parcela() { $('#vlt').textContent = brl(+vl.value); $('#nx').textContent = nx + 'x'; $('#pc').textContent = brl(+vl.value / nx, 2) }
vl.oninput = parcela; parcela();

// solar: o sol sobe conforme a conta
const lz = $('#lz'), sol = $('#sol');
function solar() { const v = +lz.value, p = (v - lz.min) / (lz.max - lz.min); $('#lzt').textContent = brl(v, 2); $('#mes').textContent = '− ' + brl(v * .2, 2); $('#paga').textContent = brl(v * .8, 2); $('#ano').textContent = brl(v * .2 * 12); sol.style.top = (70 - p * 60) + '%'; sol.style.transform = `scale(${.8 + p * .5})` }
lz.oninput = solar; solar();
const carimbo = $('#carimbo'); lz.addEventListener('change', () => { carimbo.classList.remove('bate'); void carimbo.offsetWidth; carimbo.classList.add('bate') });

// fotos da loja trocando sozinhas
const fl = $$('.fotos-loja img'); let fi = 0;
if (!calmo) setInterval(() => { fl[fi].classList.remove('on'); fi = (fi + 1) % fl.length; fl[fi].classList.add('on') }, 3500);

// loja aberta ou fechada agora (horário de Brasília)
(() => { const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' })), dia = d.getDay(), h = d.getHours() + d.getMinutes() / 60;
  const ab = (dia >= 1 && dia <= 5 && h >= 8 && h < 18) || (dia === 6 && h >= 8 && h < 12), s = $('#status');
  s.classList.toggle('aberta', ab); s.lastElementChild.textContent = ab ? 'Aberta agora' : 'Fechada agora · respondemos assim que abrir' })();

// rolagem: um só laço por quadro, amortecido
const topo = $('.topo'), barra = $('.barra'), subir = $('.subir'), links = $$('.menu a:not(.btn)');

// faixa: uma segunda cópia idêntica para emendar sem pulo
const fg = $('.fita-grupo'); fg.after(fg.cloneNode(true));

// menu do celular: gaveta pela direita
const hamb = $('.hamb'), menu = $('#menu');
const gaveta = abre => { hamb.setAttribute('aria-expanded', abre); hamb.setAttribute('aria-label', abre ? 'Fechar menu' : 'Abrir menu'); menu.classList.toggle('aberto', abre) };
hamb.addEventListener('click', () => gaveta(hamb.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', e => { if (e.target.closest('a')) gaveta(false) });
addEventListener('keydown', e => { if (e.key === 'Escape') gaveta(false) });
const sonhos = $('.sonhos'), itens = $$('.sonhos-lista li'), cards = $$('.sonho'), prog = $('.sonhos-prog i');
const valores = $('.valores'), palavras = $$('.palavras span');
const man = $('.manifesto'), trilha = $('.trilha'), caminho = $('#caminho'), cam = $('.caminhao'), passos = $$('.passos li');
const nome = $('.nome-rodape'), par = $$('[data-par]');
let ultimoY = 0, suave = scrollY, sonhoAtual = -1;
const progresso = el => { const r = el.getBoundingClientRect(); return lim(-r.top / (r.height - innerHeight)) };
function quadro() {
  const y = scrollY; suave += (y - suave) * (calmo ? 1 : .12);
  const total = document.documentElement.scrollHeight - innerHeight;
  barra.style.transform = `scaleX(${y / total})`;
  subir.classList.toggle('on', y > innerHeight); subir.style.setProperty('--resta', 1 - y / total);
  topo.classList.toggle('rolou', y > 10);
  par.forEach(i => i.style.transform = `translateY(${suave * +i.dataset.par}px)`);

  // manifesto
  const rm = man.getBoundingClientRect(), pm = lim((innerHeight * .8 - rm.top) / (rm.height * .9));
  pals.forEach((p, i) => p.classList.toggle('on', i < pm * pals.length));

  // quatro sonhos
  const ps = progresso(sonhos), n = Math.min(3, Math.floor(ps * 4));
  prog.style.width = ps * 100 + '%';
  if (n !== sonhoAtual) { sonhoAtual = n; itens.forEach((l, i) => l.classList.toggle('on', i === n)); cards.forEach((c, i) => { c.classList.toggle('on', i === n); c.classList.toggle('foi', i < n) }) }

  // valores
  const pv = progresso(valores); palavras.forEach((w, i) => w.classList.toggle('on', pv > .05 && i <= Math.floor(pv * 4.2)));

  // entrega: a trilha se desenha e o caminhão anda nela
  const rt = trilha.getBoundingClientRect(), pt = lim((innerHeight * .85 - rt.top) / (innerHeight * .7));
  caminho.style.strokeDashoffset = 1 - pt;
  const svg = caminho.ownerSVGElement, len = caminho.getTotalLength(), pto = caminho.getPointAtLength(len * pt), esc = svg.clientWidth / 1000;
  cam.style.left = pto.x * esc + 'px'; cam.style.top = pto.y * (svg.clientHeight / 120) + 'px';
  passos.forEach((p, i) => p.classList.toggle('ativo', pt >= [.05, .5, .95][i]));

  // nome do rodapé enchendo de ouro
  const rn = nome.getBoundingClientRect(); nome.style.setProperty('--enche', lim((innerHeight - rn.top) / (rn.height + 200)) * 100 + '%');

  // menu: seção ativa
  let at = ''; links.forEach(a => { const s = $(a.hash); if (s && s.getBoundingClientRect().top < innerHeight * .45) at = a.hash }); links.forEach(a => a.classList.toggle('on', a.hash === at));
  requestAnimationFrame(quadro);
}
requestAnimationFrame(quadro);
})();

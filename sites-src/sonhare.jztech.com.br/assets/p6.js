// Landing Sonhare: rolagem presa com atos, réguas que não pulam, cartão 3D, luzes que seguem a página.
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const toque = matchMedia('(hover: none)').matches;
const lim = v => Math.min(1, Math.max(0, v));
const brl = (v, c = 0) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: c, maximumFractionDigits: c });

// título: cada letra sobe por trás da linha, em cascata
$$('.cascata span').forEach((linha, li) => {
  const t = linha.textContent; linha.textContent = ''; 
  let k = 0;
  t.split(' ').forEach((pal, wi) => { const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
    [...pal].forEach(ch => { const s = document.createElement('i'); s.className = 'l'; s.textContent = ch; s.style.setProperty('--atraso', (li * 160 + k++ * 28) + 'ms'); w.append(s) });
    if (wi) linha.append(' '); linha.append(w) });
});

// capa: as 4 empresas orbitam o selo (param com o mouse em cima)
const cena = $('.capa-cena'), orbs = $$('.orb'); let ang = 0, pausa = false;
cena.addEventListener('pointerenter', () => pausa = true); cena.addEventListener('pointerleave', () => pausa = false);
let capaVisivel = true; new IntersectionObserver(es => es.forEach(e => { capaVisivel = e.isIntersecting })).observe(cena);
(function gira() { if (!capaVisivel) return requestAnimationFrame(gira); const R = cena.clientWidth * .46, Ry = R * Math.cos(68 * Math.PI / 180) * 1.9;
  orbs.forEach((o, i) => { const a = ang + i * Math.PI / 2, z = Math.sin(a), pl = o.firstElementChild;
    o.style.transform = `translate(-${pl.offsetWidth / 2}px,-50%) translate(${Math.cos(a) * R}px,${z * Ry}px) scale(${.78 + (z + 1) * .14})`;
    o.style.zIndex = z > -.15 ? 3 : 1; o.classList.toggle('atras', z < -.15) });
  if (!pausa && !calmo) ang += .0028; requestAnimationFrame(gira) })();
setTimeout(() => $$('.cascata').forEach(c => c.classList.add('on')), calmo ? 0 : 1300);

// entradas ao aparecer + contadores
$$('.cab, .simula, .vantagens li, .passos li, .calc, .depo, .info li, .faq details, .visite-foto, .ticket, .mural, .sec h2, .sec .sub, .sec .lead, .sec .btn, .sec .acoes, .sec figure, .sec .horas, .sec .solar-lista, .rodape .rod-col, .rodape .rod-marca, .pilares li, .ato')
  .forEach(e => { e.classList.add('rev'); e.style.setProperty('--i', [...e.parentNode.children].indexOf(e) % 4) });
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; e.target.classList.add('on'); io.unobserve(e.target);
}), { threshold: .18 });
$$('.rev').forEach(e => io.observe(e));

// faixas que correm sozinhas, arrastáveis com mouse ou dedo, param com o mouse em cima
function faixa(caixa, vel) {
  const trilho = caixa.firstElementChild;
  [...trilho.children].forEach(n => n.classList.remove('rev', 'on'));   // a entrada é da faixa inteira: foto escondida à espera de "aparecer" virava buraco no carrossel
  trilho.append(...[...trilho.children].map(n => { const c = n.cloneNode(true); c.setAttribute('aria-hidden', 'true'); if (c.tagName === 'A') c.tabIndex = -1; c.querySelectorAll('a').forEach(a => a.tabIndex = -1); return c }));
  let x = 0, arrasta = false, sx = 0, sx0 = 0, parado = false, moveu = 0;
  caixa.addEventListener('pointerenter', () => parado = true); caixa.addEventListener('pointerleave', () => { parado = false; arrasta = false });
  caixa.addEventListener('pointerdown', e => { arrasta = true; sx = e.clientX; sx0 = x; moveu = 0 });
  addEventListener('pointerup', () => arrasta = false);
  caixa.addEventListener('pointermove', e => { if (arrasta) { moveu = Math.abs(e.clientX - sx); x = sx0 + e.clientX - sx } });
  caixa.addEventListener('click', e => { if (moveu > 6) e.preventDefault() }, true);
  let vis = true, meio = trilho.scrollWidth / 2; const mede = () => { meio = trilho.scrollWidth / 2 }; addEventListener('resize', mede); addEventListener('load', mede);
  new IntersectionObserver(es => es.forEach(e => { vis = e.isIntersecting })).observe(caixa);
  (function q() { if (!vis) return requestAnimationFrame(q); meio = trilho.scrollWidth / 2;   // mede a cada quadro VISÍVEL: foto que carrega depois muda a largura e a emenda não pode errar
    if (!parado && !arrasta && !calmo) x -= vel; if (x <= -meio) x += meio; if (x > 0) x -= meio; trilho.style.transform = `translateX(${x}px)`; requestAnimationFrame(q) })();
}
faixa($('.vitrine'), .6); faixa($('.mural'), .45);
// a fita também: duplica o grupo para emendar sem pulo
const fg = $('.fita-grupo'); fg.after(fg.cloneNode(true));

// réguas: o balão e o preenchimento seguem o valor; a conta só muda o texto, nunca a altura
function regua(input, bolha) {
  const f = (input.value - input.min) / (input.max - input.min);
  input.parentNode.style.setProperty('--f', f); input.parentNode.style.setProperty('--p', (f * 100).toFixed(2) + '%');
  bolha.textContent = brl(+input.value);
}

// simulador de parcela: 18 barrinhas fixas, parcelas em grade de largura fixa
const vl = $('#vl'), grp = $('.parcelas'), bol = $('#bolinhas'), bolha = $('#bolha'); let nx = 18;
for (let i = 0; i < 18; i++) bol.append(document.createElement('i'));
[3, 6, 10, 12, 18].forEach(n => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.textContent = n + 'x'; b.setAttribute('aria-checked', n === nx); b.onclick = () => { nx = n; $$('button', grp).forEach(o => o.setAttribute('aria-checked', o === b)); parcela() }; grp.append(b) });
$$('.atalhos button').forEach(b => b.onclick = () => { vl.value = b.dataset.v; parcela() });
function parcela() {
  $('#vlt').textContent = brl(+vl.value); $('#nx').textContent = nx + 'x'; $('#pc').textContent = brl(+vl.value / nx, 2);
  regua(vl, bolha);
  $$('.atalhos button').forEach(b => b.classList.toggle('on', b.dataset.v === vl.value));
  $$('i', bol).forEach((c, i) => c.classList.toggle('on', i < nx));
}
vl.oninput = parcela; parcela();

// solar: a conta pinta a régua, o sol sobe e a fatura mostra o desconto
const lz = $('#lz'), sol = $('#sol'), carimbo = $('#carimbo');
function solar() { const v = +lz.value, p = (v - lz.min) / (lz.max - lz.min);
  regua(lz, $('#bolha2'));
  $('#lzv').textContent = brl(v); $('#lzt').textContent = brl(v, 2); $('#mes').textContent = '− ' + brl(v * .2, 2);
  $('#ba').textContent = brl(v, 2); $('#paga').textContent = brl(v * .8, 2); $('#paga2').textContent = brl(v * .8, 2); $('#ano').textContent = brl(v * .2 * 12);
  sol.style.setProperty('--sobe', p.toFixed(3)) }
lz.oninput = solar; solar();
lz.addEventListener('change', () => { carimbo.classList.remove('bate'); void carimbo.offsetWidth; carimbo.classList.add('bate') });

// Bank: o cartão inclina com o mouse, o brilho anda e muda com o serviço escolhido
const c3 = $('#cartao3d'), palco = $('.palco-cartao');
if (!toque && !calmo) {
  palco.addEventListener('pointermove', e => { const r = palco.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    c3.style.transform = `rotateY(${(x - .5) * 28}deg) rotateX(${(.5 - y) * 22}deg)`; c3.style.setProperty('--bx', x * 100 + '%'); c3.style.setProperty('--by', y * 100 + '%') });
  palco.addEventListener('pointerleave', () => c3.style.transform = '');
}
// serviços: o cartão troca sozinho a cada 3 s, sem parar; clicar em um serviço mostra ele e reinicia a contagem
const srv = $$('.servicos button'); let servAtual = 0, servTimer = 0;
function mostra(i) {
  const b = srv[i]; servAtual = i;
  srv.forEach((o, k) => o.setAttribute('aria-selected', k === i));
  const [g1, g2] = b.dataset.g.split(',');
  // texto e cor do cartão trocam juntos, no meio do movimento
  c3.classList.add('troca');
  clearTimeout(c3._t); c3._t = setTimeout(() => { c3.style.setProperty('--g1', g1); c3.style.setProperty('--g2', g2); $('#cServico').textContent = b.dataset.s; $('#cSelo').textContent = b.dataset.t; c3.classList.remove('troca') }, 170);
  if (!calmo) c3.animate([{ transform: 'translateY(0) rotateX(0) scale(1)' }, { transform: 'translateY(-26px) rotateX(18deg) scale(1.04)', offset: .4 }, { transform: 'translateY(0) rotateX(0) scale(1)' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
}
function passa() { clearInterval(servTimer); servTimer = setInterval(() => { if (!matchMedia('(max-width: 900px)').matches) mostra((servAtual + 1) % srv.length) }, 3000) }
srv.forEach((b, i) => b.addEventListener('click', () => { mostra(i); passa() }));
passa();

// dúvidas: abre uma e fecha a outra, com a altura animada (todas começam fechadas)
function abre(d) { const r = d.querySelector('.faq-r'); d.open = true; r.animate([{ height: 0, opacity: 0 }, { height: r.scrollHeight + 'px', opacity: 1 }], { duration: calmo ? 0 : 380, easing: 'cubic-bezier(.2,.8,.2,1)' }) }
function fecha(d) { const r = d.querySelector('.faq-r'); const a = r.animate([{ height: r.offsetHeight + 'px', opacity: 1 }, { height: 0, opacity: 0 }], { duration: calmo ? 0 : 300, easing: 'cubic-bezier(.2,.8,.2,1)' }); a.onfinish = () => d.open = false }
$$('.faq details').forEach(d => d.querySelector('summary').addEventListener('click', e => {
  e.preventDefault(); const abrir = !d.open;
  $$('.faq details[open]').forEach(o => { if (o !== d) fecha(o) });
  abrir ? abre(d) : fecha(d);
}));

// loja aberta ou fechada agora (horário de Brasília), sem piscar
(() => { const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' })), dia = d.getDay(), h = d.getHours() + d.getMinutes() / 60;
  const ab = (dia >= 1 && dia <= 5 && h >= 8 && h < 18) || (dia === 6 && h >= 8 && h < 12), s = $('#status');
  const volta = (dia === 6 && h >= 12) || dia === 0 ? 'segunda às 8h' : h < 8 ? 'hoje às 8h' : dia === 5 ? 'sábado às 8h' : 'amanhã às 8h';
  s.classList.toggle('aberta', ab); s.textContent = ab ? 'Aberta agora · até ' + (dia === 6 ? '12h' : '18h') : 'Fechada agora · abrimos ' + volta })();

// luzes do fundo: seguem o mouse e a altura da página
const luzes = $('.luzes');
addEventListener('pointermove', e => { if (toque) return; luzes.style.setProperty('--x', (e.clientX / innerWidth * 100).toFixed(1) + '%'); luzes.style.setProperty('--y', (e.clientY / innerHeight * 100).toFixed(1) + '%') }, { passive: true });

// ecossistema
const topo = $('.topo'), barra = $('.barra'), subir = $('.subir'), links = $$('.menu a:not(.btn)');
const hamb = $('.hamb'), menu = $('#menu');
const gaveta = abre => { hamb.setAttribute('aria-expanded', abre); hamb.setAttribute('aria-label', abre ? 'Fechar menu' : 'Abrir menu'); menu.classList.toggle('aberto', abre) };
hamb.addEventListener('click', () => gaveta(hamb.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', e => { if (e.target.closest('a')) gaveta(false) });
addEventListener('keydown', e => { if (e.key === 'Escape' && hamb.getAttribute('aria-expanded') === 'true') { gaveta(false); hamb.focus() } });
// com o menu do celular aberto, o Tab dá a volta nele em vez de ir para trás, escondido
addEventListener('keydown', e => {
  if (e.key !== 'Tab' || !hamb.offsetWidth || hamb.getAttribute('aria-expanded') !== 'true') return;
  const f = [hamb].concat(Array.from(menu.querySelectorAll('a[href], button'))).filter(x => x.getClientRects().length), i = Math.max(f.indexOf(document.activeElement), 0);
  e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
});
const sonhos = $('.sonhos'), itens = $$('.sonhos-lista li'), cards = $$('.sonho'), prog = $('.sonhos-prog i');
const valores = $('.valores'), palavras = $$('.palavras span');
const quem = $('.quem'), atos = $$('.ato'), fotosQuem = $$('.quem-fotos img'), progQuem = $('.quem-prog i');
const entrega = $('.entrega'), passos = $$('.passos li'), fotosLog = $$('.entrega-fotos img'), fundos = $$('.sonhos-fundos img');
$$('.sonhos-lista button').forEach(b => b.onclick = () => { const r = sonhos.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (+b.dataset.i + .5) / 4 * (r.height - innerHeight), behavior: 'smooth' }) });
const nome = $('.nome-rodape');
new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) nome.classList.add('on') }), { threshold: .3 }).observe(nome);
const progresso = el => { const r = el.getBoundingClientRect(); return lim(-r.top / (r.height - innerHeight)) };
let sonhoAtual = -1, atoAtual = -1, logAtual = -1;
let qY = -1, qW = 0;
function quadro() {
  const y = scrollY;
  // nada mudou desde o último quadro: não recalcula (antes rodava tudo 60 vezes por segundo com a página parada)
  if (y === qY && innerWidth === qW) { requestAnimationFrame(quadro); return }
  qY = y; qW = innerWidth;
  const total = document.documentElement.scrollHeight - innerHeight;
  barra.style.transform = `scaleX(${y / total})`;
  subir.classList.toggle('on', y > innerHeight); subir.style.setProperty('--resta', 1 - y / total);
  topo.classList.toggle('rolou', y > 10);
  luzes.style.setProperty('--y', (30 + y / total * 40).toFixed(1) + '%');

  // quatro empresas
  const ps = progresso(sonhos), n = Math.min(3, Math.floor(ps * 4));
  prog.style.width = ps * 100 + '%';
  if (n !== sonhoAtual) { sonhoAtual = n; itens.forEach((l, i) => l.classList.toggle('on', i === n)); cards.forEach((c, i) => { c.classList.toggle('on', i === n); c.classList.toggle('foi', i < n) }); fundos.forEach((f, i) => f.classList.toggle('on', i === n)) }

  // log: cada passo acende e troca a foto
  const pe = progresso(entrega), ne = Math.min(2, Math.floor(pe * 3));
  if (ne !== logAtual) { logAtual = ne; passos.forEach((p, k) => p.classList.toggle('ativo', k === ne)); fotosLog.forEach((f, k) => f.classList.toggle('on', k === ne)) }

  // quem somos: três atos, uma foto para cada
  const pq = progresso(quem), na = Math.min(2, Math.floor(pq * 3));
  progQuem.style.width = pq * 100 + '%';
  if (na !== atoAtual) { atoAtual = na; atos.forEach((a, i) => a.classList.toggle('on', i <= na)); fotosQuem.forEach((f, i) => f.classList.toggle('on', i === na)) }

  // valores: uma palavra por vez; a última fica dourada
  const pv = progresso(valores), atv = pv > .04 ? Math.min(3, Math.floor(pv * 4.2)) : -1;
  palavras.forEach((w, i) => { w.classList.toggle('on', i === atv); w.classList.toggle('foi', i < atv) });

  // nome do rodapé enchendo de ouro
  const rn = nome.getBoundingClientRect(); nome.style.setProperty('--enche', lim((innerHeight - rn.top) / (rn.height + 200)) * 100 + '%');

  // menu: seção ativa
  let at = ''; links.forEach(a => { const s = $(a.hash); if (s && s.getBoundingClientRect().top < innerHeight * .45) at = a.hash }); links.forEach(a => a.classList.toggle('on', a.hash === at));
  requestAnimationFrame(quadro);
}
requestAnimationFrame(quadro);
})();

// celular: cards do ecossistema e serviços do Bank passam sozinhos (um por vez), com pontinhos e arrastar com o dedo
(() => {
  const phone = matchMedia('(max-width: 900px)');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function carrossel(box, itens, ms, aoMudar) {
    if (!box || !itens.length) return;
    if (phone.matches && !box.querySelector('a,button')) box.tabIndex = 0; // dá para rolar pelo teclado
    const pontos = document.createElement('div'); pontos.className = 'dots'; pontos.setAttribute('aria-hidden', 'true');
    itens.forEach(() => pontos.append(document.createElement('i')));
    box.after(pontos);
    let i = 0, timer = 0, tocando = false;
    const ir = k => { i = (k + itens.length) % itens.length; itens[i].parentNode.scrollTo({ left: itens[i].offsetLeft - itens[i].parentNode.offsetLeft - (itens[i].parentNode.clientWidth - itens[i].offsetWidth) / 2, behavior: 'smooth' }); if (aoMudar) aoMudar(i); marca() };
    const marca = () => $$i(pontos).forEach((p, k) => p.classList.toggle('on', k === i));
    const $$i = el => [...el.children];
    const passa = () => { clearInterval(timer); if (!calmo && phone.matches) timer = setInterval(() => { if (!tocando) ir(i + 1) }, ms) };
    box.addEventListener('scroll', () => { const c = [...box.children]; let best = 0, dist = 1e9; c.forEach((el, k) => { const d = Math.abs(el.offsetLeft - box.scrollLeft - (box.clientWidth - el.offsetWidth) / 2 - el.offsetLeft + el.offsetLeft); if (d < dist) { dist = d; best = k } }); if (best !== i) { i = best; marca(); if (aoMudar && !tocando) aoMudar(i) } }, { passive: true });
    box.addEventListener('pointerdown', () => tocando = true);
    box.addEventListener('pointerup', () => { tocando = false; passa() });
    box.addEventListener('pointercancel', () => { tocando = false });
    pontos.addEventListener('click', e => { const k = $$i(pontos).indexOf(e.target); if (k >= 0) { ir(k); passa() } });
    marca(); passa();
  }
  carrossel(document.querySelector('.sonhos-dir'), [...document.querySelectorAll('.sonho')], 3600);
  carrossel(document.querySelector('.servicos'), [...document.querySelectorAll('.servicos button')], 3000, k => document.querySelectorAll('.servicos button')[k].click());
})();

// animações em loop do CSS param quando a seção sai da tela (no celular elas pesavam rodando escondidas)
const ioPara = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('parado', !e.isIntersecting)), { rootMargin: '100px' });
document.querySelectorAll('main > section, main > header, .rodape, .fita').forEach(s => ioPara.observe(s));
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

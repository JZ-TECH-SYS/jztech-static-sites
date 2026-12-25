(function () {
  "use strict";
  var raiz = document.documentElement;
  var parado = raiz.classList.contains("parado");
  var poucoMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Menu de tela cheia no celular: trava a página atrás e prende o teclado no menu */
  var topo = document.getElementById("topo");
  var menu = document.getElementById("menu");
  var burger = document.querySelector(".burger");
  var logoGrande = document.querySelector("#h1 img");
  var atras = document.querySelectorAll("main, .rodape, .subir");
  function abrirMenu(abrir) {
    topo.classList.toggle("menu-aberto", abrir);
    raiz.classList.toggle("travado", abrir);
    atras.forEach(function (el) { el.inert = abrir; });
    burger.setAttribute("aria-expanded", abrir ? "true" : "false");
    burger.setAttribute("aria-label", abrir ? "Fechar menu" : "Abrir menu");
  }
  function menuAberto() { return topo.classList.contains("menu-aberto"); }
  burger.addEventListener("click", function () { abrirMenu(!menuAberto()); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menuAberto()) { abrirMenu(false); burger.focus(); } });
  matchMedia("(min-width: 75em)").addEventListener("change", function (m) { if (m.matches) abrirMenu(false); });

  /* Ir para outra parte da página: sempre deslizando; rolar, tocar ou usar o teclado interrompe */
  var pararDeslize = function () {};
  function irPara(alvoEl, id) {
    var destino = function () { return Math.min(document.documentElement.scrollHeight - innerHeight, Math.max(0, alvoEl.getBoundingClientRect().top + scrollY - (id === "inicio" ? 0 : 72))); };
    var foco = function () { alvoEl.setAttribute("tabindex", "-1"); alvoEl.focus({ preventScroll: true }); };
    pararDeslize();
    if (poucoMovimento) { scrollTo(0, destino()); foco(); return; }
    var de = scrollY, dura = Math.min(2800, 900 + Math.abs(destino() - de) / innerHeight * 130), gasto = 0, ultimo = 0, parou = false;
    var SINAIS = ["wheel", "touchstart", "pointerdown", "keydown"];
    var parar = pararDeslize = function () { parou = true; SINAIS.forEach(function (n) { removeEventListener(n, parar); }); };
    SINAIS.forEach(function (n) { addEventListener(n, parar, { passive: true }); });
    requestAnimationFrame(function passo(agora) {
      if (parou) return;
      gasto += ultimo ? Math.min(34, agora - ultimo) : 0; ultimo = agora; // quadro lento não vira salto
      var t = Math.min(1, gasto / dura), curva = t < .5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2;
      scrollTo({ top: de + (destino() - de) * curva, behavior: "instant" });
      if (t < 1) requestAnimationFrame(passo); else { parar(); foco(); }
    });
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var id = a.getAttribute("href").slice(1), el = document.getElementById(id);
    if (!el || a.classList.contains("pular")) return;
    e.preventDefault();
    history.replaceState(null, "", id === "inicio" ? location.pathname : "#" + id);
    if (!menuAberto()) { irPara(el, id); return; }
    // a placa amarela corre para o item tocado antes de o menu sair
    links.forEach(function (l) { l.classList.toggle("atual", l === a); });
    setTimeout(function () { abrirMenu(false); irPara(el, id); }, poucoMovimento ? 0 : 260);
  });

  /* Abertura: o vídeo anda junto com a rolagem */
  var abertura = document.getElementById("inicio");
  var video = abertura.querySelector(".filme");
  var atos = abertura.querySelectorAll(".atos li");
  var final = abertura.querySelector(".final");
  var tela = abertura.querySelector(".tela");
  var portal = document.querySelector(".portal");
  var barra = abertura.querySelector(".barra i");
  var alvo = 0, atual = 0, rodando = false, antes = 0;

  if (!parado) {
    // tela deitada (computador, tablet deitado) usa o vídeo largo; em pé, o vertical
    var largo = innerWidth > innerHeight;
    video.poster = largo ? "/assets/img/abertura-poster-larga.webp" : "/assets/img/abertura-poster.webp";
    video.src = largo ? "/assets/video/abertura-larga.mp4" : "/assets/video/abertura.mp4";
    video.preload = "auto";
    video.load();
    // iOS só deixa trocar o quadro depois que o vídeo "tocou" uma vez por gesto
    var destravar = function () {
      var p = video.play();
      if (p && p.then) p.then(function () { video.pause(); }).catch(function () {});
      removeEventListener("touchstart", destravar);
    };
    addEventListener("touchstart", destravar, { passive: true });
  } else {
    // sem o filme, a capa é o último quadro: o pastel
    video.poster = innerWidth > innerHeight ? "/assets/img/pastel-doce.webp" : "/assets/img/pastel-doce-alta.webp";
    final.classList.add("ve");
  }

  function progresso() {
    var total = abertura.offsetHeight - innerHeight;
    return total > 0 ? Math.min(1, Math.max(0, -abertura.getBoundingClientRect().top / total)) : 1;
  }
  function quadro(agora) {
    // suaviza pelo tempo passado, não por quadro: celular lento não fica para trás
    var dt = antes ? Math.min(agora - antes, 500) : 16;
    antes = agora;
    atual += (alvo - atual) * (1 - Math.exp(-dt / 90));
    if (Math.abs(alvo - atual) < 0.0005) atual = alvo;
    var longe = false;
    if (video.duration && video.readyState >= 1) {
      var t = atual * 0.92 * video.duration; // para antes do fim: o último quadro fica embaixo do título
      longe = Math.abs(video.currentTime - t) > 0.04;
      // nova troca de quadro só depois que a anterior terminou, senão o vídeo fica para trás
      if (longe && !video.seeking) video.currentTime = t;
    }
    // o texto e o enquadramento seguem o quadro que está na tela, não o dedo: nada chega antes da imagem
    for (var i = 0; i < atos.length; i++) {
      atos[i].classList.toggle("ve", atual >= parseFloat(atos[i].dataset.de) && atual <= parseFloat(atos[i].dataset.ate));
    }
    final.classList.toggle("ve", atual > 0.88);
    topo.classList.toggle("logo-grande", atual > 0.88 && logoGrande.getBoundingClientRect().bottom >= topo.offsetHeight);
    var fim = Math.min(1, Math.max(0, (atual - 0.74) / 0.18)); fim = fim * fim * (3 - 2 * fim);
    var perto = Math.min(1, Math.max(0, (atual - 0.66) / 0.34));
    video.style.transform = innerWidth >= 960 ? "translate3d(" + (fim * 13) + "%,0,0) scale(" + (1 + perto * 0.07) + ")" : "scale(" + (1 + perto * 0.12) + ")";
    tela.style.setProperty("--fim", fim);
    rodando = atual !== alvo || longe;
    if (rodando) requestAnimationFrame(quadro); else antes = 0;
  }

  /* Menu marca a parte da página em que a pessoa está */
  var links = [].slice.call(menu.querySelectorAll('a[href^="#"]'));
  var partes = links.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  var subir = document.querySelector(".subir");
  subir.addEventListener("click", function () { irPara(abertura, "inicio"); });

  var visite = document.getElementById("visite"), yAntes = scrollY, subindo = false;

  function aoRolar() {
    // barra: transparente no filme, creme de dia, verde quando anoitece
    // a barra fecha quando a logo grande encosta nela, e a logo pequena só volta quando a grande some: nunca duas na tela
    var logo = logoGrande.getBoundingClientRect(), sumiu = logo.bottom < topo.offsetHeight;
    var cheio = logo.top < topo.offsetHeight && (parado || progresso() > 0.95);
    topo.classList.toggle("cheio", cheio);
    if (cheio || parado) topo.classList.toggle("logo-grande", !sumiu);
    topo.classList.toggle("noite", visite.getBoundingClientRect().top < 72);
    var passou = abertura.getBoundingClientRect().bottom < innerHeight * 0.4;
    // no celular o botão só aparece ao rolar para cima (ou no fim da página): lendo para baixo ele cobriria o texto
    if (Math.abs(scrollY - yAntes) > 6) { subindo = scrollY < yAntes; yAntes = scrollY; }
    var noFim = innerHeight + scrollY > document.documentElement.scrollHeight - 60;
    subir.classList.toggle("ve", passou && (innerWidth >= 960 || subindo || noFim));
    var atualParte = -1;
    partes.forEach(function (p, i) { if (p && p.getBoundingClientRect().top < innerHeight * 0.4) atualParte = i; });
    if (!menuAberto()) links.forEach(function (a, i) { a.classList.toggle("atual", i === atualParte); });
    if (portal.getBoundingClientRect().top + portal.offsetHeight / 2 < innerHeight * 0.72) portal.classList.add("acesa");
    if (parado) return;
    var p = progresso();
    barra.style.transform = "scaleX(" + p + ")";
    alvo = p;
    if (!rodando) { rodando = true; requestAnimationFrame(quadro); }
  }
  addEventListener("scroll", aoRolar, { passive: true });
  addEventListener("resize", aoRolar);
  video.addEventListener("loadedmetadata", aoRolar);
  aoRolar();

  /* Cenas presas: a tela fica parada e a rolagem conduz. Tela baixa ou pouco movimento: a mesma seção, sem prender */
  var cenas = [];
  function suave(t) { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }
  function cena(sec, voltas, desenhar) {
    var c = { sec: sec, voltas: voltas, desenhar: desenhar, v: 0, quer: 0, roda: false, antes: 0 };
    cenas.push(c);
    return c;
  }
  function medirCenas() {
    var pode = !parado && !poucoMovimento && innerHeight >= 500;
    cenas.forEach(function (c) { c.sec.classList.toggle("rola", pode); c.pode = pode; c.desenhar(pode ? c.v : -1); });
    rolarCenas();
  }
  function rolarCenas() {
    cenas.forEach(function (c) {
      if (!c.pode) return;
      var r = c.sec.getBoundingClientRect(), total = r.height - innerHeight;
      c.quer = Math.min(1, Math.max(0, -r.top / total)) * c.voltas;
      // longe da tela não anima: já fica no lugar certo
      if (r.top > innerHeight * 1.2 || r.bottom < -innerHeight * 0.2) { if (c.v !== c.quer) { c.v = c.quer; c.desenhar(c.v); } return; }
      if (!c.roda && c.v !== c.quer) { c.roda = true; c.antes = 0; requestAnimationFrame(function passo(agora) {
        var dt = c.antes ? Math.min(agora - c.antes, 100) : 16; c.antes = agora;
        c.v += (c.quer - c.v) * (1 - Math.exp(-dt / 110));
        if (Math.abs(c.quer - c.v) < 0.002) c.v = c.quer;
        c.desenhar(c.v);
        if (c.v !== c.quer) requestAnimationFrame(passo); else c.roda = false;
      }); }
    });
  }

  /* Pastel: cada foto cai na mesa por cima da outra */
  var secPastel = document.querySelector(".pastel");
  var cartas = [].slice.call(secPastel.querySelectorAll(".carta")), passos = [].slice.call(secPastel.querySelectorAll(".p-passos li"));
  var GIRO = [-2.2, 2.6, -3.2, 1.6];
  cena(secPastel, cartas.length - 1, function (v) {
    cartas.forEach(function (c, i) {
      if (v < 0) { c.style.transform = ""; return; }
      var t = i ? suave((v - (i - 1)) / 0.8) : 1, fundo = Math.max(0, Math.min(3, v - i));
      c.style.transform = "translate3d(" + ((1 - t) * 38 - fundo * 2.6) + "%," + ((1 - t) * 105) + "vh,0) translateY(" + -fundo * 4.2 + "%) rotate(" + (GIRO[i] + (1 - t) * 26 - fundo * 1.2) + "deg) scale(" + (1 + (1 - t) * 0.16 - fundo * 0.045) + ")";
    });
    var on = v < 0 ? -1 : Math.min(cartas.length - 1, Math.floor(v + 0.45));
    passos.forEach(function (p, i) { p.classList.toggle("on", i === on); });
  });

  /* Caldo: a tela enche como um copo; a cada volta o caldo muda e a fruta cai */
  var secCaldo = document.querySelector(".quatro"), copao = secCaldo.querySelector(".copao");
  var jeitos = [].slice.call(secCaldo.querySelectorAll(".jeitos li")).map(function (li) { return { li: li, caldo: li.querySelector(".caldo"), cai: [].slice.call(li.querySelectorAll(".cai")) }; });
  var folhas = secCaldo.querySelector(".folhas"), marcas = [].slice.call(secCaldo.querySelectorAll(".marcas button"));
  cena(secCaldo, jeitos.length, function (v) {
    if (v < 0) { jeitos.forEach(function (j) { j.li.classList.remove("on"); j.caldo.style.transform = ""; j.cai.forEach(function (c) { c.style.transform = ""; }); }); return; }
    var on = Math.min(jeitos.length - 1, Math.max(0, Math.floor(v - 0.18)));
    var estreito = innerWidth < 960; // no celular a fruta entra pelo lado: por cima ela cobriria o título
    jeitos.forEach(function (j, i) {
      var sobe = suave((v - i + 0.12) / 0.62);
      j.caldo.style.transform = "translate3d(0," + (1 - sobe) * 114 + "%,0)";
      j.caldo.style.visibility = sobe > 0 ? "visible" : "hidden";
      j.li.classList.toggle("on", i === on);
      j.cai.forEach(function (c, k) {
        var chega = suave((v - i - k * 0.07) / 0.6), sai = i === jeitos.length - 1 ? 0 : suave((v - i - 0.95 - k * 0.04) / 0.5), r = c.dataset.r.split(",");
        c.style.visibility = chega > 0 && sai < 1 ? "visible" : "hidden";
        c.style.transform = "translate(-50%,-50%) translate3d(" + (estreito ? (1 - chega) * (k === 1 ? 60 : -60) : 0) + "vw," + ((estreito ? 0 : (chega - 1) * 115) + sai * 120 + Math.sin(v * 5 + k * 2) * 0.8) + "vh,0) rotate(" + (+r[0] * (1 - chega) + +r[1] + sai * 70) + "deg)";
      });
    });
    copao.style.transform = "translate3d(-50%," + (1 - suave((v + 0.15) / 0.5)) * 24 + "vh,0) rotate(" + Math.sin(v * 3.1) * 1.6 + "deg)";
    folhas.style.transform = "translate3d(" + suave((v - 0.75) / 0.6) * 110 + "%,0,0) scaleX(-1)";
    marcas.forEach(function (b, i) { if (i === on) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
  });
  marcas.forEach(function (b, i) { b.addEventListener("click", function () {
    var total = secCaldo.offsetHeight - innerHeight;
    scrollTo({ top: secCaldo.getBoundingClientRect().top + scrollY + total * (i + 0.72) / jeitos.length, behavior: "smooth" });
  }); });
  // as fotos da cena descem todas antes de ela começar: nenhuma cai em branco
  if ("IntersectionObserver" in window) cenas.forEach(function (c) {
    var o = new IntersectionObserver(function (v) { if (!v[0].isIntersecting) return; o.disconnect(); c.sec.querySelectorAll("img").forEach(function (i) { i.loading = "eager"; if (i.decode) i.decode().catch(function () {}); }); }, { rootMargin: "180% 0px" });
    o.observe(c.sec);
  });
  // a onda do caldo só mexe com a seção por perto: fora da tela gastava bateria à toa
  if ("IntersectionObserver" in window) new IntersectionObserver(function (v) { secCaldo.classList.toggle("longe", !v[0].isIntersecting); }, { rootMargin: "200px 0px" }).observe(secCaldo);
  medirCenas();
  addEventListener("scroll", rolarCenas, { passive: true });
  addEventListener("resize", medirCenas);

  /* Partes entram suaves ao aparecer; as que estão lado a lado entram em fila */
  var faltam = poucoMovimento ? [] : [].slice.call(document.querySelectorAll(".entra"));
  faltam.forEach(function (el) { el.classList.add("revela"); });
  var mesaChegou = false;
  function revelarVisiveis() {
    var ordem = 0;
    faltam = faltam.filter(function (el) {
      // o que entra por recorte ou deslocado é medido pelo lugar dele, não pela posição animada
      if (el.getBoundingClientRect().top >= innerHeight * 0.88) return true;
      el.style.setProperty("--ordem", Math.min(ordem++, 5));
      el.classList.add("dentro");
      return false;
    });
    if (!mesaChegou && !poucoMovimento && mesa.getBoundingClientRect().top < innerHeight * 0.45) {
      mesaChegou = true;
      copos.forEach(function (c, i) { setTimeout(function () { pular(c, 0.09); }, i * 90); });
    }
  }
  addEventListener("scroll", function () { revelarVisiveis(); }, { passive: true });

  /* O vídeo do abacaxi só baixa quando está chegando e só roda enquanto aparece */
  var fatia = document.querySelector(".f-video video");
  if (!parado && "IntersectionObserver" in window) new IntersectionObserver(function (v) {
    if (v[0].isIntersecting) { if (!fatia.src) fatia.src = fatia.dataset.src; var p = fatia.play(); if (p) p.catch(function () {}); }
    else if (fatia.src) fatia.pause();
  }, { rootMargin: "300px 0px" }).observe(fatia);

  /* Dúvidas: uma aberta por vez, abrindo e fechando suave */
  var duvidas = [].slice.call(document.querySelectorAll(".duvidas details"));
  duvidas.forEach(function (d) {
    var resp = document.createElement("div"), dentro = document.createElement("div");
    resp.className = "resp"; resp.appendChild(dentro);
    while (d.children.length > 1) dentro.appendChild(d.children[1]);
    d.appendChild(resp);
    d.classList.toggle("aberta", d.open);
    d.querySelector("summary").addEventListener("click", function (e) {
      e.preventDefault();
      var abrir = !d.classList.contains("aberta");
      duvidas.forEach(function (o) {
        var vai = o === d && abrir;
        clearTimeout(o.espera);
        if (vai) { o.open = true; o.offsetHeight; }
        else if (o.open) o.espera = setTimeout(function () { o.open = false; }, poucoMovimento ? 0 : 400);
        o.classList.toggle("aberta", vai);
      });
    });
  });

  /* Cardápio: os sabores vêm da loja online; se falhar, da cópia guardada no site. Sem preço: quem mostra preço é a loja */
  var abas = document.querySelector(".abas");
  var lista = document.querySelector(".listas");
  var vitrine = document.querySelector(".vitrine");
  var CURTO = { "Pastéis Salgados": "Salgados", "Pastéis Doces": "Doces" };
  // só entra aqui sabor com foto dele mesmo; os outros vão para a linha "Também tem"
  var FOTO = { "carne": "carne", "carne com queijo": "carne-queijo", "carne, queijo e ovo": "carne-ovo", "frango": "frango-puro", "frango com catupiry": "frango", "pizza": "pizza", "palmito cremoso": "palmito", "3 queijos": "queijos", "mini pastéis": "mini", "nutella": "nutella", "ouro branco": "ouro-branco", "banoffee": "banoffee", "sonho de valsa": "sonho", "caldo de cana": "caldo", "suco de laranja": "laranja", "suco de abacaxi": "abacaxi", "suco de maracujá": "maracuja", "coca-cola": "coca" };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }

  // "Carne" e "Carne médio" viram uma linha; "Suco 500ml", "Suco 1Litro"... também, com os tamanhos embaixo
  function agrupar(produtos) {
    var mapa = {}, ordem = [];
    produtos.filter(function (p) { return p.status === 1; }).forEach(function (p) {
      var nome = String(p.nome || "").trim().replace(/\s+m[eé]dio$/i, "").replace(/^banoffe$/i, "Banoffee").replace(/^coca cola/i, "Coca-Cola"), tam = "";
      var m = nome.match(/^(.*?)\s+(?:(?:mini|ks|lata zero|lata|long neck)\s*)?(\d[\d,]*)\s*(ml|l|litros?)$/i);
      if (m) { nome = m[1]; tam = m[2] + (/^ml$/i.test(m[3]) ? " ml" : " L"); }
      nome = nome.replace(/\s+long neck$/i, "");
      var k = nome.toLowerCase();
      if (!mapa[k]) { mapa[k] = { nome: nome, desc: "", tams: [] }; ordem.push(k); }
      if (tam && mapa[k].tams.indexOf(tam) < 0) mapa[k].tams.push(tam);
      if (p.descricao && !mapa[k].desc && p.descricao.toLowerCase() !== "pastel de " + k) mapa[k].desc = p.descricao;
    });
    return ordem.map(function (k) { return mapa[k]; });
  }
  // a loja escreve alguns nomes sem acento ou sem maiúscula: aqui só muda o que aparece no site
  function acerto(t) {
    return t.replace(/oregano/g, "orégano").replace(/ouro branco/gi, "Ouro Branco").replace(/sonho de valsa/gi, "Sonho de Valsa").replace(/c\/ /g, "com ").replace(/unidades, Sabores: Carne, Frango/, "unidades. Sabores: carne, frango").replace(/ou Queijo/, "ou queijo").replace(/^Opcional: Morango/, "Com morango, se quiser");
  }
  function descricao(it) {
    if (it.desc) return acerto(it.desc).replace(/\.$/, "");
    return !/^(caldo|suco)/i.test(it.nome) ? "" : it.tams.length > 1 ? it.tams.slice(0, -1).join(", ") + " e " + it.tams[it.tams.length - 1] : it.tams[0] || "";
  }
  function painel(itens, i) {
    var com = itens.filter(function (it) { return FOTO[it.nome.toLowerCase()]; }), sem = itens.filter(function (it) { return !FOTO[it.nome.toLowerCase()]; });
    return '<div class="lista-card" role="tabpanel" id="lista-' + i + '" aria-labelledby="aba-' + i + '"><div class="itens">' + com.map(function (it) {
      var f = FOTO[it.nome.toLowerCase()];
      return '<button class="item" type="button" aria-pressed="false" data-foto="' + f + '" data-desc="' + esc(descricao(it)) + '"><img src="/assets/img/c-' + f + '-120.webp?v=6" alt="" width="120" height="120" loading="lazy"><b>' + esc(it.nome) + "</b></button>";
    }).join("") + "</div>" + (sem.length ? '<p class="tambem"><b>Também tem</b> ' + sem.map(function (it) {
      var d = descricao(it); return esc(it.nome) + (d ? " (" + esc(d.charAt(0).toLowerCase() + d.slice(1)) + ")" : "");
    }).join(", ") + ".</p>" : "") + "</div>";
  }
  function mostrarFoto(b) {
    b.parentNode.querySelectorAll(".item").forEach(function (o) { o.setAttribute("aria-pressed", o === b); });
    var src = "/assets/img/c-" + b.dataset.foto + "-700.webp?v=6", nome = b.querySelector("b").textContent, leg = vitrine.querySelector("figcaption span");
    var velha = vitrine.querySelector("img:last-of-type");
    if (vitrine.dataset.quer === src) return;
    vitrine.dataset.quer = src;
    function legenda() { leg.querySelector("b").textContent = nome; leg.querySelector("small").textContent = b.dataset.desc; }
    if (velha.getAttribute("src") === src) { legenda(); return; }
    var nova = new Image(); nova.alt = "";
    nova.sizes = "(min-width:960px) 640px, 92vw";
    nova.srcset = src + " 700w, " + src.replace("-700", "-1400") + " 1400w"; nova.src = src;
    // só troca com a foto pronta: sem piscar e sem foto velha com nome novo
    nova.decode().then(function () {
      if (vitrine.dataset.quer !== src) return;
      velha.after(nova); legenda();
      if (!poucoMovimento) {
        nova.animate([{ clipPath: "inset(0 0 0 100%)", scale: 1.08 }, { clipPath: "inset(0 0 0 0)", scale: 1 }], { duration: 620, easing: "cubic-bezier(.23,1,.32,1)" });
        leg.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(.23,1,.32,1)" });
      }
      setTimeout(function () { velha.remove(); }, 640);
    }).catch(function () {});
  }
  lista.addEventListener("click", function (e) { var b = e.target.closest(".item"); if (b) mostrarFoto(b); });
  function mostrarCardapio(menus) {
    menus = menus.filter(function (m) { return m && Array.isArray(m.produtos) && m.descricao !== "Docinhos" && m.produtos.some(function (p) { return p.status === 1; }); })
      .sort(function (a, b) { return (a.ordem || 0) - (b.ordem || 0); });
    if (!menus.length) throw new Error("vazio");
    abas.innerHTML = menus.map(function (m, i) {
      return '<button class="aba opcao" type="button" role="tab" id="aba-' + i + '" aria-controls="lista-' + i + '" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '"><span>' + esc(CURTO[m.descricao] || m.descricao) + "</span></button>";
    }).join("");
    var escolhida = -1;
    function escolher(i, foco) {
      if (i === escolhida) return;
      escolhida = i;
      abas.querySelectorAll(".aba").forEach(function (b, j) {
        b.setAttribute("aria-selected", j === i); b.tabIndex = j === i ? 0 : -1;
        if (j === i && foco) b.focus();
      });
      // as três listas moram no mesmo lugar: o quadro tem sempre a altura da maior e nada pula
      [].forEach.call(lista.children, function (p, j) { p.classList.toggle("on", j === i); });
      var b = lista.children[i].querySelector('[data-foto="frango-puro"]') || lista.children[i].querySelector(".item"); if (b) mostrarFoto(b);
    }
    abas.addEventListener("click", function (e) { var b = e.target.closest(".aba"); if (b) escolher(+b.id.slice(4), false); });
    abas.addEventListener("keydown", function (e) {
      var b = e.target.closest(".aba"); if (!b) return;
      var i = +b.id.slice(4), n = menus.length;
      if (e.key === "ArrowRight") escolher((i + 1) % n, true);
      else if (e.key === "ArrowLeft") escolher((i - 1 + n) % n, true);
      else return;
      e.preventDefault();
    });
    lista.innerHTML = menus.map(function (m, i) { return painel(agrupar(m.produtos), i); }).join("");
    escolher(0, false);
  }

  /* Copos: o tocado pula para a frente da mesa e, tocado de novo, volta para o lugar */
  var beber = document.querySelector(".beber"), mesa = beber.querySelector(".mesa");
  var copos = [].slice.call(mesa.querySelectorAll(".copo"));
  var botoes = [].slice.call(beber.querySelectorAll(".sabores button"));
  // agacha, sobe, cai e assenta; a sombra encolhe enquanto o copo está no ar
  function pular(c, alto) {
    if (poucoMovimento) return;
    var v = c.querySelector(".vidro"), de = getComputedStyle(v).transform, ate = c.classList.contains("frente") ? "scale(1.32)" : "scale(1)";
    if (de === "none") de = "scale(1)";
    v.getAnimations().concat(c.querySelector(".sombra").getAnimations()).forEach(function (a) { if (a.id === "pulo") a.cancel(); });
    var h = v.offsetHeight * alto;
    v.animate([
      { transform: "translateY(0px) " + de + " scale(1, 1)", easing: "ease-out" },
      { transform: "translateY(0px) " + de + " scale(1.03, .96)", offset: .14, easing: "cubic-bezier(.2,.7,.4,1)" },
      { transform: "translateY(" + -h + "px) " + ate + " rotate(-2.5deg) scale(.985, 1.02)", offset: .48, easing: "cubic-bezier(.6,0,.85,.5)" },
      { transform: "translateY(0px) " + ate + " rotate(0deg) scale(1.035, .965)", offset: .76, easing: "ease-out" },
      { transform: "translateY(" + -h * .07 + "px) " + ate + " rotate(.8deg) scale(1, 1)", offset: .88, easing: "ease-in" },
      { transform: "translateY(0px) " + ate + " rotate(0deg) scale(1, 1)" }
    ], { duration: 640 + alto * 500, id: "pulo" });
    c.querySelector(".sombra").animate([{ opacity: 1 }, { opacity: 1, offset: .14 }, { opacity: .35, offset: .48 }, { opacity: 1, offset: .76 }, { opacity: 1 }], { duration: 640 + alto * 500, id: "pulo" });
  }
  copos.forEach(function (c) {
    c.addEventListener("click", function () {
      var vai = !c.classList.contains("frente");
      copos.forEach(function (o) {
        var era = o.classList.contains("frente"), fica = o === c && vai;
        o.classList.toggle("frente", fica);
        o.setAttribute("aria-pressed", fica);
        if (era !== fica) pular(o, fica ? .24 : .14);
      });
      mesa.classList.toggle("tem-frente", vai);
    });
  });
  // sabor: cada copo dá um pulinho e volta cheio da bebida nova, um depois do outro
  function beberEscolher(k) {
    if (beber.dataset.bebida === k) return;
    beber.dataset.bebida = k;
    botoes.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.b === k); });
    var src = "/assets/img/copo-" + k + ".webp", im = new Image();
    im.src = src;
    im.decode().catch(function () {}).then(function () {
      if (beber.dataset.bebida !== k) return;
      copos.forEach(function (c, i) {
        setTimeout(function () {
          pular(c, .1);
          setTimeout(function () { if (beber.dataset.bebida === k) c.querySelectorAll("img").forEach(function (g) { g.src = src; }); }, poucoMovimento ? 0 : 300);
        }, poucoMovimento ? 0 : i * 80);
      });
    });
  }
  botoes.forEach(function (b) { b.addEventListener("click", function () { beberEscolher(b.dataset.b); }); });
  revelarVisiveis();

  function buscar(url) {
    var c = new AbortController(), prazo = setTimeout(function () { c.abort(); }, 8000); // loja que não responde não prende a tela
    return fetch(url, { headers: { Accept: "application/json" }, signal: c.signal }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (d) {
      var m = d && d.result && d.result.produtos_menu;
      if (!Array.isArray(m)) throw new Error("formato");
      mostrarCardapio(m);
    }).finally(function () { clearTimeout(prazo); });
  }
  buscar("/api/cardapio").catch(function () { return buscar("/assets/cardapio.json"); })
    .catch(function () {
      lista.innerHTML = '<p class="card-carregando">Não deu para abrir o cardápio aqui. Veja na <a class="elo" href="https://clickexpress.jztech.com.br/pedido/Rancho">loja online</a>.</p>';
    });
})();
// o Voltar do celular fecha o menu em vez de sair da página
(function () {
  var botao = document.querySelector('.burger'), fecha = botao;
  var aberto = function () { return botao.getAttribute('aria-expanded') === 'true'; };
  var noMenu = function () { return history.state && history.state.menuAberto; };
  new MutationObserver(function () {
    if (aberto()) { if (!noMenu()) history.pushState({ menuAberto: true }, ''); }
    else setTimeout(function () { if (!aberto() && noMenu()) history.back(); });
  }).observe(botao, { attributes: true, attributeFilter: ['aria-expanded'] });
  addEventListener('popstate', function () { if (aberto()) fecha.click(); });
})();

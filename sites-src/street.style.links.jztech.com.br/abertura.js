// Abertura: a logo da Street pichada com spray, depois some e revela a página.
// Uma vez por visita, pula com toque/tecla, e não roda para quem pede menos movimento.
(function () {
    'use strict';
    var raiz = document.documentElement;
    var chave = 'street-abertura-vista';
    var pular = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    try { if (sessionStorage.getItem(chave)) pular = true; } catch (e) {}

    var esperando = [];
    var pronta = pular;
    window.depoisDaAbertura = function (fn) { if (pronta) fn(); else esperando.push(fn); };
    if (pular) return;

    raiz.classList.add('abrindo');
    var LOGO = document.currentScript.dataset.logo;
    var VERDE = '#39FF14';

    var tela = document.createElement('div');
    tela.className = 'abertura';
    tela.setAttribute('aria-hidden', 'true');
    var cv = document.createElement('canvas');
    tela.appendChild(cv);
    document.body.prepend(tela);

    var ctx = cv.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W, H, lado, x0, y0;
    function mede() {
        W = window.innerWidth; H = window.innerHeight;
        cv.width = W * dpr; cv.height = H * dpr;
        cv.style.width = W + 'px'; cv.style.height = H + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        lado = Math.min(W * 0.62, H * 0.42, 340);
        x0 = (W - lado) / 2; y0 = (H - lado) / 2;
    }
    mede();

    var acabou = false;
    function fim() {
        if (acabou) return;
        acabou = true;
        try { sessionStorage.setItem(chave, '1'); } catch (e) {}
        tela.classList.add('sai');
        raiz.classList.remove('abrindo');
        pronta = true;
        esperando.forEach(function (fn) { fn(); });
        setTimeout(function () { tela.remove(); }, 650);
    }
    tela.addEventListener('pointerdown', fim);
    window.addEventListener('keydown', fim, { once: true });
    setTimeout(fim, 4000); // garantia: nunca prende a página

    var img = new Image();
    img.onload = comeca;
    img.onerror = fim;
    img.src = LOGO;

    function comeca() {
        // a logo vira "tinta": cada borrifo pinta um pedaço dela
        var tinta = ctx.createPattern(img, 'no-repeat');
        var m = new DOMMatrix().translateSelf(x0, y0).scaleSelf(lado / img.width, lado / img.height);
        tinta.setTransform(m);

        var PINTA = 1100, inicio = performance.now();
        var escorridas = [];
        for (var i = 0; i < 7; i++) {
            escorridas.push({ x: x0 + lado * (0.15 + Math.random() * 0.7), y: y0 + lado * (0.55 + Math.random() * 0.3), len: 14 + Math.random() * 46, t: 0.45 + Math.random() * 0.4 });
        }

        function quadro(agora) {
            if (acabou) return;
            var p = Math.min((agora - inicio) / PINTA, 1);
            // o bico do spray anda em zigue-zague, de cima para baixo
            var passadas = 7;
            for (var k = 0; k < 3; k++) {
                var q = Math.min(p + k * 0.004, 1);
                var linha = Math.floor(q * passadas);
                var dentro = (q * passadas) % 1;
                var bx = x0 + lado * (linha % 2 ? 1 - dentro : dentro);
                var by = y0 + lado * ((linha + 0.5) / passadas);
                for (var j = 0; j < 90; j++) {
                    var a = Math.random() * 6.283, r = Math.pow(Math.random(), 0.6) * lado * 0.2;
                    var px = bx + Math.cos(a) * r, py = by + Math.sin(a) * r;
                    ctx.fillStyle = tinta;
                    ctx.beginPath(); ctx.arc(px, py, 1 + Math.random() * 3.2, 0, 6.283); ctx.fill();
                }
                // respingo verde que passa da borda, como spray de verdade
                for (var n = 0; n < 6; n++) {
                    var a2 = Math.random() * 6.283, r2 = lado * (0.16 + Math.random() * 0.14);
                    ctx.fillStyle = 'rgba(57,255,20,' + (0.25 + Math.random() * 0.5) + ')';
                    ctx.beginPath(); ctx.arc(bx + Math.cos(a2) * r2, by + Math.sin(a2) * r2, Math.random() * 1.6, 0, 6.283); ctx.fill();
                }
            }
            // escorridas de tinta descendo
            escorridas.forEach(function (e) {
                if (p < e.t) return;
                var cres = Math.min((p - e.t) / (1 - e.t + 0.3), 1);
                ctx.fillStyle = VERDE;
                ctx.globalAlpha = 0.85;
                ctx.fillRect(e.x, e.y, 2.2, e.len * cres);
                ctx.beginPath(); ctx.arc(e.x + 1.1, e.y + e.len * cres, 2.2, 0, 6.283); ctx.fill();
                ctx.globalAlpha = 1;
            });
            if (p < 1) { requestAnimationFrame(quadro); return; }
            // acabamento: completa a logo; 'lighten' não pinta o fundo preto por cima dos respingos
            ctx.globalCompositeOperation = 'lighten';
            ctx.drawImage(img, x0, y0, lado, lado);
            ctx.globalCompositeOperation = 'source-over';
            tela.classList.add('pronta');
            setTimeout(fim, 350);
        }
        requestAnimationFrame(quadro);
    }
})();

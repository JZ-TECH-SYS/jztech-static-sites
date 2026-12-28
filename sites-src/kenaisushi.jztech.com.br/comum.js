// Peças comuns às seis propostas: horário ao vivo, entrada ao rolar e a tela de WebGL.
(() => {
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const K = (window.K = { calmo });

  // Domingo a quinta, 18h às 23h, sempre no fuso do Paraná.
  K.agora = (d = new Date()) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', hourCycle: 'h23' }).formatToParts(d).map((x) => [x.type, x.value]));
    const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), h = +p.hour;
    const abre = dia <= 4;
    const texto = abre && h < 23 ? 'Hoje, das 18h às 23h' : dia < 4 || dia === 6 ? 'Abre amanhã às 18h' : 'Abre domingo às 18h';
    return { dia, aberto: abre && h >= 18 && h < 23, texto };
  };
  const a = K.agora();
  document.querySelectorAll('[data-agora]').forEach((e) => { e.textContent = a.texto; e.classList.toggle('aberto', a.aberto); });
  document.querySelectorAll('[data-dia]').forEach((e) => { if (+e.dataset.dia === a.dia) e.classList.add('hoje'); });

  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('viu'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('.v').forEach((e) => io.observe(e));

  // Ruído e carne de salmão, usados pelos temas 1, 4 e 6.
  K.glsl = `precision highp float;uniform vec2 R;uniform float T;uniform vec2 M;uniform float S;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
// c = coordenada que atravessa os veios; p = posição (fibras e umidade)
vec3 carne(float c,vec2 p){
  float w=.10+.09*n2(p*1.3+7.),f=abs(fract(c)-.5);
  float veio=smoothstep(.5-w*1.5,.5-w*.10,f);
  float lado=smoothstep(0.,1.,fract(c));
  float fibra=fb(vec2(c*22.,dot(p,vec2(2.,1.6))));
  vec3 a=mix(vec3(.86,.20,.05),vec3(1.,.42,.17),lado*.65+fibra*.35);
  a=mix(a,vec3(.98,.33,.12),n2(p*2.4)*.45);
  a*=.93+.14*fibra;
  a=mix(a,vec3(1.,.80,.68),veio*(.62+.30*fibra));
  float m=n2(p*vec2(58.,40.)+fibra*2.)*n2(p*13.+3.);a+=vec3(1.,.88,.8)*pow(m,5.)*.55;
  return a;}
`;
  // Uma tela de WebGL que só trabalha quando aparece. frag usa R, T, M (ponteiro, em px do canvas) e S (rolagem 0..1).
  K.tela = (cv, frag, { escala = 1, extra } = {}) => {
    const parado = () => { cv.hidden = true; cv.parentElement.classList.add('parado'); };
    // aparelho sem placa de vídeo desenharia pelo processador e travaria a página: recebe a foto parada
    // transparente: até o 1º desenho ficar pronto aparece o laranja de trás; opaca, ela nasce preta
    const gl = cv.getContext('webgl', { antialias: false, alpha: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
    if (!gl) { parado(); return null; }
    const par = gl.getExtension('KHR_parallel_shader_compile'); // antes de compilar: depois, a própria pergunta espera
    const mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, mk(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));
    gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, K.glsl + frag));
    gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr);
    const u = (n) => gl.getUniformLocation(pr, n);
    const o = { gl, pr, u, cv, m: [-1e4, -1e4], alvo: [-1e4, -1e4], s: 0, k: 1 };
    let uR, uT, uM, uS, pronto = false;
    cv.style.opacity = 0; cv.style.transition = 'opacity .5s';
    // a placa leva até 1,5 s para preparar o desenho na 1ª visita: perguntar antes da hora congela a página
    o.pronto = new Promise((ok) => {
      const espera = () => {
        if (par && !gl.getProgramParameter(pr, par.COMPLETION_STATUS_KHR)) return setTimeout(espera, 30);
        if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { parado(); return ok(); }
        gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        [uR, uT, uM, uS] = ['R', 'T', 'M', 'S'].map(u); pronto = true; mede(); liga(); cv.style.opacity = 1; ok();
      };
      setTimeout(espera);
    });
    let vis = false, t0 = performance.now(), raf = 0;
    const mede = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.5) * escala; o.k = d; cv.width = Math.max(2, r.width * d); cv.height = Math.max(2, r.height * d); gl.viewport(0, 0, cv.width, cv.height); pinta(t0 + 4000); };
    const pinta = (t) => {
      if (!pronto) return;
      if (o.alvo[0] < -9e3) o.m = [...o.alvo]; else if (o.m[0] < -9e3) o.m = [...o.alvo]; else o.m = o.m.map((v, i) => v + (o.alvo[i] - v) * .12);
      gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, (t - t0) / 1000); gl.uniform2f(uM, o.m[0] * o.k, cv.height - o.m[1] * o.k); gl.uniform1f(uS, o.s);
      if (extra) extra(o); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const laco = (t) => { raf = 0; if (!vis || document.hidden) return; pinta(t); raf = requestAnimationFrame(laco); };
    const liga = () => { if (!raf && vis && pronto && !calmo) raf = requestAnimationFrame(laco); };
    o.pinta = () => pinta(performance.now());
    new ResizeObserver(mede).observe(cv);
    new IntersectionObserver((e) => { vis = e[0].isIntersecting; liga(); }).observe(cv);
    document.addEventListener('visibilitychange', liga);
    const dono = cv.parentElement;
    dono.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); o.alvo = [e.clientX - r.left, e.clientY - r.top]; }, { passive: true });
    dono.addEventListener('pointerleave', () => { o.alvo = [-1e4, -1e4]; });
    return o;
  };
})();

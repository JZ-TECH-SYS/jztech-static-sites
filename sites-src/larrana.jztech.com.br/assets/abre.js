// Abertura das duas páginas: a luz acha o veludo, o monograma se desenha em ouro, a borla é puxada e a cortina abre.
// Só uma linha do tempo que põe classes no <html>; quem anima é o CSS (abre.css) e a cortina.
window.Abertura=function(op){var r=document.documentElement,t=[],indo=false,abriu=false,po=null,cv=document.querySelector('.po');
  function em(ms,f){t.push(setTimeout(f,ms))}
  function limpa(){t.forEach(clearTimeout);t=[]}
  function cortina(ms){if(abriu)return;abriu=true;r.classList.add('i3');if(op.c)op.c.vai(op.alvo,ms);if(op.abriu)op.abriu()}
  function fim(){limpa();indo=false;r.classList.remove('abrindo','i1','i2','i3');r.classList.add('aberta');r.dataset.abriu=Math.round(performance.now());if(op.fim)op.fim()}
  var gr=null;function carimbo(){if(gr)return gr;gr=document.createElement('canvas');gr.width=gr.height=16;var c=gr.getContext('2d'),b=c.createRadialGradient(8,8,0,8,8,8);b.addColorStop(0,'#fff4cf');b.addColorStop(.3,'rgba(240,200,110,.8)');b.addColorStop(1,'rgba(220,160,60,0)');c.fillStyle=b;c.fillRect(0,0,16,16);return gr}
  // pó de ouro: some sozinho; um quadrinho pronto carimbado, nada de sombra nem filtro
  function poeira(){if(!cv||r.classList.contains('leve'))return;var x=cv.getContext('2d'),W=cv.width,H=cv.height,g=carimbo(),q=[],n=W<700?46:80,u=0,vida=0;
    var w=Math.min(W*.42,350);for(var i=0;i<n;i++){var a=Math.random()*6.283;q.push({x:W/2+(Math.random()*2-1)*w,y:H/2+(Math.random()-.5)*H*.16,a:Math.cos(a)*22,b:-14-Math.random()*46,s:2+Math.random()*7,f:Math.random()*6,d:Math.random()*.8,l:1.6+Math.random()*1.8})}
    cancelAnimationFrame(po);(function passo(ts){var dt=u?Math.min(.05,(ts-u)/1000):0;if(ts)u=ts;vida+=dt;x.clearRect(0,0,W,H);var vivo=false;q.forEach(function(p){var k=vida-p.d;if(k>p.l)return;vivo=true;if(k<0)return;p.x+=(p.a+Math.sin(vida*2+p.f)*14)*dt;p.y+=p.b*dt;p.b+=16*dt;x.globalAlpha=Math.sin(Math.PI*k/p.l)*(.55+.45*Math.sin(vida*9+p.f));x.drawImage(g,p.x-p.s,p.y-p.s,p.s*2,p.s*2)});if(vivo)po=requestAnimationFrame(passo)})(0)}
  var br=document.getElementById('br');
  function brilho(){if(!br)return;var i=0;requestAnimationFrame(function g(t){i=i||t;var k=Math.min(1,(t-i)/1150);br.setAttribute('gradientTransform','translate('+Math.round(860*(k<.5?2*k*k:1-Math.pow(2-2*k,2)/2))+' 0)');if(k<1)requestAnimationFrame(g)})}
  // PC sem placa de vídeo: se a maioria dos quadros demora, corta o que é só enfeite de tela inteira
  function sente(){var q=[],u=0;requestAnimationFrame(function g(t){if(u)q.push(t-u);u=t;if(q.length<14)return requestAnimationFrame(g);q.sort(function(a,b){return a-b});if(q[7]>28)r.classList.add('leve')})}
  // desenha tudo da abertura uma vez, quase invisível, e só segue quando a tela passa 6 quadros sem engasgar
  function prova(f){r.classList.add('prova');if(br)br.setAttribute('gradientTransform','translate(400 0)');if(cv){cv.width=innerWidth;cv.height=innerHeight;var x=cv.getContext('2d'),n=0;(function pinga(){x.clearRect(0,0,cv.width,cv.height);if(++n>8)return;for(var i=0;i<60;i++){x.globalAlpha=.004+i%7*.002;x.drawImage(carimbo(),i*20.3,40.7+n,4+i%14,4+i%14)}requestAnimationFrame(pinga)})()}
    var u=0,b=0,t0=performance.now();requestAnimationFrame(function g(t){b=u&&t-u<26?b+1:0;u=t;if((b<=3||t-t0<300)&&t-t0<1200)return requestAnimationFrame(g);r.classList.remove('prova');requestAnimationFrame(function(){requestAnimationFrame(f)})})}
  var api={prova:prova,toca:function(){limpa();indo=true;abriu=false;if(op.c)op.c.ja(0);r.classList.remove('aberta','i1','i2','i3','espera');r.classList.add('abrindo');if(br)br.setAttribute('gradientTransform','translate(0 0)');void r.offsetWidth;
      em(60,function(){r.classList.add('i1');sente()});em(1250,poeira);em(1580,brilho);em(2050,function(){r.classList.add('i2')});em(2620,function(){cortina(2100)});em(4900,fim)},
    // quem mexe na página não espera o resto
    pula:function(){if(!indo||r.classList.contains('i3'))return;limpa();r.classList.add('i1','i2');cortina(700);em(800,fim)},
    direto:function(){if(op.c)op.c.ja(op.alvo);if(op.abriu)op.abriu();fim()},indo:function(){return indo}};
  ['wheel','touchmove','keydown'].forEach(function(n){addEventListener(n,function(e){if(n!=='keydown'||e.key!=='Tab')api.pula()},{passive:true})});
  return api};

(function(){'use strict';
var d=document,r=d.documentElement,$=function(s){return d.querySelector(s)},$$=function(s){return[].slice.call(d.querySelectorAll(s))},calmo=matchMedia('(prefers-reduced-motion: reduce)').matches,cv=$('.pano'),c=null,feita,placa=new Promise(function(f){feita=f});
var hj=window.Hoje&&Hoje(),ag=$('.agora');if(hj&&ag){$('.agora span').textContent=hj.t;ag.classList.toggle('sim',hj.aberta)}
var fl=$$('.flor'),fo=$$('.folha'),v=$$('.volta').filter(function(x){return x.offsetWidth})[0];
function flor(f,n){if(/coral|marfim|amarela/.test(f.className))f.style.backgroundPositionX=(n/13*100)+'%';f.style.setProperty('--v',.7+.3*n/13)}
if(calmo){r.classList.remove('cru','espera');r.classList.add('aberta');fl.forEach(function(f){flor(f,13)});fo.forEach(function(f){f.classList.add('viu')});return}
setTimeout(function(){feita(false)},5000);
// aberta de vez, a cortina sai da tela: o cenário ocupa tudo
c=Cortina(cv,{min:.002,ini:0,ok:feita});
var A=window.Abertura({c:c,alvo:1,abriu:function(){roda();
  fo.forEach(function(f,i){setTimeout(function(){f.classList.add('viu')},700+i*90)});
  fl.forEach(function(f,i){var n=0;setTimeout(function(){var t=setInterval(function(){flor(f,++n);if(n>=13)clearInterval(t)},75)},800+i*110)})},
  fim:function(){cv.style.visibility='hidden'}});

// a vitrine gira sem parar; só descansa quando a página não está na tela
function roda(){if(v)v.play().catch(function(){})}
if(v){v.preload='auto';v.src=v.dataset.src;v.load()}
d.addEventListener('visibilitychange',function(){if(d.hidden){if(v)v.pause()}else{roda();reabre()}});
var tr;addEventListener('resize',function(){clearTimeout(tr);tr=setTimeout(function(){var n=$$('.volta').filter(function(x){return x.offsetWidth})[0];if(n===v)return;if(v)v.pause();v=n;if(!v.src)v.src=v.dataset.src;roda()},150)});

// para outra página da casa a cortina fecha aqui e a próxima começa fechada; para fora ela fecha e reabre na volta
var passa=window.Passagem?Passagem():null,saiu=false,volta=0;
function fecha(){cv.style.visibility='';c.vai(0,620)}
function reabre(){clearTimeout(volta);if(!saiu)return;saiu=false;setTimeout(function(){c.vai(1,1100);setTimeout(function(){if(!saiu)cv.style.visibility='hidden'},1250);$$('.indo').forEach(function(a){a.classList.remove('indo')})},220)}
d.addEventListener('click',function(e){var a=e.target.closest('a[href]');if(!a||a.hasAttribute('download')||e.ctrlKey||e.metaKey||e.shiftKey)return;
  if(a.target==='_blank'){a.classList.add('indo');saiu=true;fecha();clearTimeout(volta);volta=setTimeout(function(){if(!d.hidden)reabre()},1500)}
  else if(passa){e.preventDefault();passa.vai(function(){location.href=a.href},true)}});
addEventListener('pageshow',function(e){if(e.persisted){saiu=true;roda();reabre()}});

// computador: o cenário acompanha o mouse de leve e a porta inclina para o lado dele
if(matchMedia('(hover:hover) and (pointer:fine)').matches){var mx=0,my=0,ax=0,ay=0,pend=false,cena=$('.cena');
  function anda(){ax+=(mx-ax)*.07;ay+=(my-ay)*.07;cena.style.setProperty('--mx',ax.toFixed(3));cena.style.setProperty('--my',ay.toFixed(3));if(Math.abs(mx-ax)+Math.abs(my-ay)>.004)requestAnimationFrame(anda);else pend=false}
  addEventListener('pointermove',function(e){mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1;if(!pend&&r.classList.contains('aberta')){pend=true;requestAnimationFrame(anda)}},{passive:true});
  $$('.portas a').forEach(function(a){var b;a.addEventListener('pointerenter',function(){b=a.getBoundingClientRect()});a.addEventListener('pointermove',function(e){if(!b)return;a.style.setProperty('--ry',((e.clientX-b.left)/b.width-.5)*6+'deg');a.style.setProperty('--rx',(.5-(e.clientY-b.top)/b.height)*6+'deg')});a.addEventListener('pointerleave',function(){a.style.removeProperty('--rx');a.style.removeProperty('--ry')})})}

// tudo é desenhado uma vez atrás da cortina fechada; só então a abertura começa
fl.forEach(function(f){flor(f,13)});
requestAnimationFrame(function(){requestAnimationFrame(function(){setTimeout(function(){r.classList.add('ensaio');r.classList.remove('cru')},30)})});
var teto=function(p,ms){return Promise.race([p,new Promise(function(f){setTimeout(f,ms)})])};
Promise.all([placa,teto(Promise.all([].map.call(d.images,function(m){return m.decode().catch(function(){})})),1200),teto(new Promise(function(f){if(!v)return f();v.addEventListener('playing',function(){setTimeout(f,60)},{once:true});v.play().catch(f)}),1600)]).then(function(){
  A.prova(function(){fl.forEach(function(f){flor(f,0)});r.classList.remove('ensaio');A.toca()})});
})();

(function(){
'use strict';
var d=document,$=function(s,e){return(e||d).querySelector(s)},$$=function(s,e){return[].slice.call((e||d).querySelectorAll(s))};
var calmo=matchMedia('(prefers-reduced-motion: reduce)').matches,lim=function(v){return v<0?0:v>1?1:v},faixa=function(v,a,b){return lim((v-a)/(b-a))},suave=function(t){return t*t*(3-2*t)};
$$('[data-ano]').forEach(function(e){e.textContent=new Date().getFullYear()});

// cortinas
var palco=$('.palco'),fundo=$('.fundo img'),nome=$('.nome'),entra=$('.entra'),topo=$('.topo'),pe=$('footer');
var pronto,placa=new Promise(function(r){pronto=r;setTimeout(r,3000)});
var c1=Cortina($('.palco .pano'),{min:innerWidth>innerHeight?.13:.1,ini:0,ok:pronto}),c2=Cortina($('footer .pano'),{min:.2,ini:.8});
var AB=window.Abertura({c:c1,alvo:.82,fim:function(){pede();setTimeout(ensaia,350)}});

// a vitrine gira sozinha em vídeo; aqui só a troca das frases
var giro=$('.giro'),vira=$$('.vira'),pas=$$('.passos i'),gira=$$('.giro .volta');
var falas=$$('.fala'),fa=0,tg=0,qc=-1,cx=$('.sobe .cx');

// medidas guardadas: a rolagem só faz conta, não consulta o desenho da página
var sobe=$('.sobe'),estreita=matchMedia('(max-width:1080px)');
var raiz=d.documentElement,M={},secs=[],aqui='',yAnt=0,flores=[],vh=innerHeight,y=scrollY,pend=false;
function topoDe(e){return e.getBoundingClientRect().top+scrollY}
function mede(){vh=$('.palco .preso').offsetHeight;[['palco',palco],['giro',giro],['pe',pe]].forEach(function(a){M[a[0]]={t:topoDe(a[1]),h:a[1].offsetHeight}});
  M.tot=raiz.scrollHeight-vh;secs=$$('main>section[id]').map(function(e){return{id:e.id,t:topoDe(e)}});
  flores=$$('.flor').map(function(f){return{e:f,t:topoDe(f),h:f.offsetHeight,s:/coral|marfim|amarela/.test(f.className),u:-1}});pede()}
function pede(){if(!pend){pend=true;requestAnimationFrame(quadro)}}
var ho=-1;
function quadro(){pend=false;y=scrollY;
  var p=lim((y-M.palco.t)/Math.max(1,M.palco.h-vh));
  if(p!==ho&&y<M.palco.t+M.palco.h+50){ho=p;var a=suave(faixa(p,.04,.74));
    if(raiz.classList.contains('aberta'))c1.abre(.82+.18*a);
    var n=faixa(p,.06,.4);nome.style.opacity=1-n;nome.style.transform='translate3d(0,'+(-n*9)+'vh,0)';nome.style.visibility=n===1?'hidden':'visible';
    if(!calmo)fundo.style.transform='scale('+(1+.16*suave(p))+')';
    entra.classList.toggle('on',p>.45)}
  topo.classList.toggle('on',raiz.classList.contains('aberta'));
  // vitrine
  var ini=M.giro.t-y,fim=ini+M.giro.h;
  if(ini<vh&&fim>0){var g=lim(-ini/Math.max(1,M.giro.h-vh)),i=Math.min(falas.length-1,Math.floor(g*falas.length*.999));
    if(i!==fa){fa=i;falas.forEach(function(f,k){f.classList.toggle('on',k===i);f.classList.toggle('foi',k<i)});vira.forEach(function(v,k){v.classList.toggle('on',k<i)});pas.forEach(function(p,k){p.classList.toggle('on',k===i)});
      clearTimeout(tg);tg=setTimeout(function(){gira.forEach(function(v){if(!v.offsetWidth||!v.src)return;if(fa)v.pause();else v.play().catch(function(){})})},fa?1300:0)}
  }
  // a caixinha do botão de voltar ao topo abre junto com a descida
  var nq=Math.round(23*lim(y/Math.max(1,M.tot)));if(nq!==qc){qc=nq;cx.style.backgroundPositionX=nq/23*100+'%'}
  // onde a pessoa está: marca no menu; a borla de voltar ao topo aparece depois da vitrine
  var s0='';secs.forEach(function(s){if(s.t<=y+vh*.45)s0=s.id});
  if(s0!==aqui){aqui=s0;$$('.topo nav a,#menu nav a').forEach(function(a){if(a.hash==='#'+s0)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}
  if(Math.abs(y-yAnt)>6){sobe.classList.toggle('on',y>M.giro.t+M.giro.h*.6&&(estreita.matches?y<yAnt||y>M.tot-vh*1.5:true)&&y+vh<M.pe.t+M.pe.h*.8);yAnt=y}
  // flores que abrem com a rolagem
  flores.forEach(function(f){var r=f.t-y;if(r>vh*1.1||r<-f.h*1.5)return;var v=calmo?1:faixa(r,vh*.96,vh*.42),s=f.s?Math.round(v*13):Math.round(v*40);if(s===f.u)return;f.u=s;
    if(f.s)f.e.style.backgroundPositionX=(s/13*100)+'%';f.e.style.setProperty('--v',f.s?.72+.28*v:suave(v))});
  // rodapé: a cortina fecha
  if(M.pe.t-y<vh){var z=faixa(y+vh,M.pe.t,M.pe.t+M.pe.h*.9);c2.abre(.75*(1-suave(z)))}
}
var rolou=0;addEventListener('scroll',function(){rolou=performance.now();pede()},{passive:true});
var tq;addEventListener('resize',function(){clearTimeout(tq);tq=setTimeout(mede,120)});
addEventListener('load',mede);if(d.fonts)d.fonts.ready.then(mede);
if(window.ResizeObserver)new ResizeObserver(function(){clearTimeout(tq);tq=setTimeout(mede,80)}).observe($('main'));

// entradas
var vista=new IntersectionObserver(function(l){l.forEach(function(e){if(e.isIntersecting){e.target.classList.add('viu');vista.unobserve(e.target)}})},{threshold:.18});
function olha(){$$('.barrado,.folha,.letreiro,.painel,.bandeja,.conta,.trato,.dupla,.placa,.nota,.ditos blockquote').forEach(function(e){vista.observe(e)})}
// o que não para de se mexer só trabalha enquanto está na tela
$$('.ocas,.casa').forEach(function(e){new IntersectionObserver(function(l){e.classList.toggle('viva',l[0].isIntersecting)},{rootMargin:'12% 0px'}).observe(e)});
// vídeos sem fim: o arquivo já volta ao começo esmaecido; carregam antes de chegar e descansam fora da tela
var miudo=innerWidth<=800;
$$('.volta,.laco').forEach(function(v){if(calmo)return;new IntersectionObserver(function(e){if(e[0].isIntersecting&&v.offsetWidth){if(!v.src){v.src=miudo&&v.dataset.m||v.dataset.src;v.load()}if(!(fa&&gira.indexOf(v)>-1))v.play().catch(function(){})}else v.pause()},{rootMargin:'70% 0px'}).observe(v)});
// a visita: a etapa acende junto com a imagem, e tocar nela leva o passeio até lá
var fv=$('.filme-v video'),et=$$('.etapas li'),ini=[0,5.25,9.1],ea=0,anda=0;
// a linha é entregue inteira à placa de vídeo: continua lisa mesmo com a página ocupada carregando foto
var fio=null,p0=0;
function estica(){var t=fv.currentTime,f=(ini[ea+1]||fv.duration)-ini[ea],r=Math.min(1,Math.max(0,(t-ini[ea])/f)),p=r,x=fio?p0+(1-p0)*(fio.effect.getComputedTiming().progress||0):0;if(Math.abs(x-p)<.35)p=x;if(fio)fio.cancel();p0=p;fio=$('i',et[ea]).animate([{transform:'scaleX('+p+')'},{transform:'none'}],{duration:Math.max(1,(1-r)*f*1000),fill:'forwards'});if(fv.paused)fio.pause()}
function linha(){var t=fv.currentTime,n=t<ini[1]?0:t<ini[2]?1:2;if(n!==ea){ea=n;var v=fio;fio=null;if(v)setTimeout(function(){v.cancel()},600);et.forEach(function(l,k){l.classList.toggle('on',k===n)});estica()}anda=fv.paused?0:requestAnimationFrame(linha)}
fv.addEventListener('playing',function(){estica();if(!anda)anda=requestAnimationFrame(linha)});
fv.addEventListener('seeked',function(){if(fv.currentTime>.3)estica()});
['pause','waiting'].forEach(function(n){fv.addEventListener(n,function(){if(fio)fio.pause()})});
et.forEach(function(l){var b=$('button',l);b.addEventListener('click',function(){if(!fv.src){fv.src=miudo&&fv.dataset.m||fv.dataset.src}fv.currentTime=+b.dataset.t})});

// 1ª visita: a placa de vídeo engasga ao desenhar cada coisa pela primeira vez. Os efeitos da abertura são desenhados
// quase transparentes antes dela; o resto da página, atrás da foto da loja, logo depois. Quem rola não é interrompido:
// o preparo só anda quando a rolagem para, e acaba quando a foto da abertura sai de cena.
function abre(){if(calmo||scrollY>5||location.hash){AB.direto();raiz.classList.remove('espera');return}
  placa.then(function(){AB.prova(function(){if(scrollY>5)AB.direto();else AB.toca()})})}
var ensaiou=false;
function ensaia(){if(ensaiou)return;ensaiou=true;if(calmo||scrollY>5||location.hash){olha();return}
  var H=innerHeight,l=[],i=0,at=null,solta=false,ev=['touchstart','keydown','click'],ate=M.palco.h-H*1.15;
  $$('main>section:not(.palco),footer').forEach(function(s){var t=topoDe(s),h=Math.min(s.offsetHeight,H*2.4);for(var k=0;k<h-60;k+=H*.85)l.push([s,t+k])});
  function guarda(){if(at){at.style.transform='';at=null}raiz.classList.remove('ensaio')}
  function fim(){if(solta)return;solta=true;guarda();raiz.dataset.ensaio=i+'/'+l.length+' em '+Math.round(performance.now());ev.forEach(function(n){removeEventListener(n,fim)});removeEventListener('scroll',rola);removeEventListener('wheel',rola);requestAnimationFrame(function(){mede();requestAnimationFrame(olha)})}
  function rola(){rolou=performance.now();if(scrollY>ate)fim();else if(at)guarda()}
  ev.forEach(function(n){addEventListener(n,fim,{passive:true})});addEventListener('scroll',rola,{passive:true});addEventListener('wheel',rola,{passive:true});
  function passo(){if(solta)return;if(i>=l.length){fim();return}
    if(rolou&&performance.now()-rolou<140){setTimeout(passo,60);return}
    if(at)at.style.transform='';raiz.classList.add('ensaio');
    var a=l[i],im=$$('img',a[0]).filter(function(m){m.loading='eager';return !m.complete});at=a[0];at.style.transform='translate3d(0,'+(scrollY-a[1])+'px,0)';
    function seg(){requestAnimationFrame(function(){requestAnimationFrame(function(){setTimeout(function(){if(at===a[0])i++;passo()},30)})})}
    if(im.length)Promise.race([Promise.all(im.map(function(m){return m.decode().catch(function(){})})),new Promise(function(r){setTimeout(r,250)})]).then(seg);else seg()}
  passo();setTimeout(fim,12000)}
requestAnimationFrame(function(){requestAnimationFrame(function(){setTimeout(function(){raiz.classList.remove('cru');var foi=false,ja=function(){if(!foi){foi=true;abre()}};if(d.readyState==='complete')ja();else{addEventListener('load',ja);setTimeout(ja,3500);addEventListener('scroll',ja,{once:true,passive:true})}},calmo?0:30)})});

setTimeout(function(){raiz.classList.remove('espera')},6000);

// porta-joias: a gaveta troca a bandeja, a peça tocada vai para a lupa
function escolha(l,b){l.forEach(function(x){x.setAttribute('aria-pressed',x===b)})}
function troca(bts,cxs,depois){bts.forEach(function(b,k){b.addEventListener('click',function(){if(b.getAttribute('aria-pressed')==='true')return;escolha(bts,b);cxs.forEach(function(c,n){c.hidden=n!==k});if(depois)depois(cxs[k])})})}
var ped=$('.pedestal'),qp=$('.quadro-p',ped),lb=$('b',ped),la=$('a',ped),atual='p09';
function mostra(b){var n=$('img',b).alt,i=b.dataset.i,im;if(i===atual)return;atual=i;im=new Image();im.src='/assets/img/'+i+'.webp';im.alt=n;
  lb.textContent=n;la.href='https://wa.me/5542998200442?text='+encodeURIComponent('Oi, Larrana! Vi no site a peça "'+n+'". Ainda tem?');
  function poe(){if(atual!==i)return;var v=$$('img',qp);qp.appendChild(im);function tira(){v.forEach(function(x){x.remove()})}if(calmo||!im.animate)tira();else im.animate([{opacity:0,transform:'scale(1.12)'},{opacity:1,transform:'none'}],{duration:620,easing:'cubic-bezier(.23,1,.32,1)'}).onfinish=tira}
  im.decode().then(poe,poe)}
$$('.bandeja').forEach(function(g){var bt=$$('button',g);bt.forEach(function(b){b.addEventListener('click',function(){escolha(bt,b);mostra(b)})})});
troca($$('.comoda button'),$$('.bandeja'),function(g){g.classList.add('viu');mostra($('[aria-pressed=true]',g));
  // no celular a gaveta nova tem outra altura: a foto grande desliza até o lugar em vez de saltar
  var s=antes-ped.getBoundingClientRect().top;if(!calmo&&Math.abs(s)>4&&ped.animate)ped.animate([{transform:'translateY('+s+'px)'},{transform:'none'}],{duration:480,easing:'cubic-bezier(.23,1,.32,1)'})});
var antes=0;$('.comoda').addEventListener('click',function(){antes=ped.getBoundingClientRect().top},true);
// a ocasião já chega com a gaveta e a peça certas
$$('.painel a').forEach(function(a){a.addEventListener('click',function(e){if(e.ctrlKey||e.metaKey||e.shiftKey)return;$$('.comoda button')[+a.dataset.gav].click();$('[data-i="'+a.dataset.peca+'"]').click()})});
troca($$('.quais button'),$$('.trato'),function(t){t.classList.add('viu')});
// troca sozinha a cada 2,5 s enquanto está na tela; quem toca na seção ou anda nela pelo teclado ganha tempo para ler
if(!calmo){var qb=$$('.quais button'),cui=$('.cuidados'),na=false,solto=0;
  new IntersectionObserver(function(l){na=l[0].isIntersecting;solto=Math.max(solto,performance.now()+2400)},{rootMargin:'-30% 0px'}).observe(cui);
  cui.addEventListener('click',function(e){if(e.isTrusted){solto=performance.now()+10000;$('.pilha').setAttribute('aria-live','polite')}});
  setInterval(function(){if(!na||d.hidden||performance.now()<solto||$(':focus-visible',cui))return;solto=performance.now()+2480;$('.pilha').removeAttribute('aria-live');
    var a=qb.findIndex(function(b){return b.getAttribute('aria-pressed')==='true'});qb[(a+1)%qb.length].click()},50)}

// ir a um lugar da página: perto desliza, longe a cortina fecha, troca e abre
var passa=!calmo&&window.Passagem?Passagem():null;
function vaiPara(id,dentroDoMenu){var e=d.getElementById(id);if(!e)return;
  history[dentroDoMenu?'replaceState':'pushState'](null,'',id==='inicio'?location.pathname:'#'+id);
  function chega(){var h=$('h1,h2',e);scrollTo({top:topoDe(e),behavior:'instant'});if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
  if(calmo)chega();else if(!passa||Math.abs(topoDe(e)-scrollY)<innerHeight*1.3)scrollTo({top:topoDe(e),behavior:'smooth'});else passa.vai(chega)}
function deNovo(){history.pushState(null,'',location.pathname);if(calmo){scrollTo(0,0);return}if(scrollY<5||!passa){scrollTo({top:0,behavior:'instant'});c1.vai(0,650);setTimeout(AB.toca,680)}else passa.vai(function(){scrollTo({top:0,behavior:'instant'});ho=-1;AB.toca()},false,true)}
d.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(!a||a.classList.contains('pula')||e.ctrlKey||e.metaKey||e.shiftKey)return;
  e.preventDefault();var no=menu.open;if(no){levou=true;menu.close()}if(a.hash==='#inicio')deNovo();else vaiPara(a.hash.slice(1),no)});

// menu do celular: o botão Voltar do aparelho fecha o menu, não a página
var menu=$('#menu'),ab=$('.abre'),levou=false,voltou=false;
ab.addEventListener('click',function(){levou=voltou=false;menu.showModal();ab.setAttribute('aria-expanded','true');history.pushState({menu:1},'')});
$('.fecha').addEventListener('click',function(){menu.close()});
menu.addEventListener('close',function(){ab.setAttribute('aria-expanded','false');if(!levou&&!voltou)history.back()});
addEventListener('popstate',function(){if(menu.open){voltou=true;menu.close()}});
matchMedia('(min-width:1081px)').addEventListener('change',function(e){if(e.matches&&menu.open)menu.close()});

// horário de hoje
var hj=window.Hoje&&Hoje();if(hj){$$('.casa dl div').forEach(function(e){e.classList.toggle('hoje',e.dataset.d.split(' ').indexOf(''+hj.dia)>-1)});var ag=$('.agora');ag.textContent=hj.t;ag.hidden=false}
mede();
})();

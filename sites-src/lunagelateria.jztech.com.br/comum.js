// pecas que as duas paginas usam: rolagem, filme, entrada, menu, horario, cardapio, duvidas
const R=document.documentElement,q=(s,e=document)=>e.querySelector(s),qa=(s,e=document)=>[...e.querySelectorAll(s)];
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,deitado=matchMedia('(min-aspect-ratio:1/1)');
const lim=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),faixa=(p,a,b)=>lim((p-a)/(b-a)),macio=u=>u*u*(3-2*u),SAI='cubic-bezier(.23,1,.32,1)';

/* Um laco so para tudo que depende da rolagem. As posicoes ficam guardadas e so sao medidas quando a pagina muda de tamanho */
const PARTES=[];let vh=innerHeight,y=scrollY,rodando=0,antes=0;
const pode=()=>!calmo&&innerHeight>=480;
// preso: a tela para e a rolagem conduz, p vai de 0 a 1. passa: p vai de 0 (entrou por baixo) a 1 (saiu por cima)
function parte(el,tipo,f,op={}){const o={el,tipo,f,v:-1,q:0,t:op.t||95,...op};PARTES.push(o);return o}
function mede(){vh=innerHeight;y=scrollY;R.classList.toggle('sem-preso',!pode());
  for(const o of PARTES){const r=o.el.getBoundingClientRect();o.a=r.top+y;o.h=r.height}
  for(const s of SEC){const r=s.el.getBoundingClientRect();s.a=r.top+y;s.h=r.height}
  topoCor();acorda()}
function alvo(o){return o.tipo==='preso'?lim((y-o.a)/Math.max(1,o.h-vh)):lim((y+vh-o.a)/(o.h+vh))}
function laco(t){const dt=antes?Math.min(t-antes,120):16;antes=t;let mexe=false;
  for(const o of PARTES){o.q=alvo(o);const longe=y+vh*1.3<o.a||y-vh*.3>o.a+o.h;
    if(o.v<0||longe){if(o.v!==o.q){o.v=o.q;o.f(o.v,o)}continue}
    if(o.v===o.q&&!o.falta)continue;
    o.v+=(o.q-o.v)*(1-Math.exp(-dt/o.t));if(Math.abs(o.q-o.v)<.0004)o.v=o.q;o.f(o.v,o);mexe=true}
  if(mexe)rodando=requestAnimationFrame(laco);else{rodando=0;antes=0}}
const acorda=()=>{rodando||=requestAnimationFrame(laco)};
addEventListener('scroll',()=>{y=scrollY;acorda();topoCor()},{passive:true});
addEventListener('resize',mede);

/* Filme: a rolagem escolhe o quadro; um novo pedido so sai quando o anterior ja apareceu */
const rede=navigator.connection||{};let fraco=!!(rede.saveData||/(^|-)[23]g/.test(rede.effectiveType||'')||navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4);
function filme(v,arq){let fonte='',pediu=0,lentos=0,vistos=0;
  const liga=()=>{const n=arq();if(n===fonte)return;fonte=n;v.poster=n.replace('.mp4',calmo?'-fim.webp':'.webp');if(calmo)return;v.preload='auto';v.src=fraco?n.replace('.mp4','-leve.mp4'):n;v.load()};
  // o aparelho demora para mostrar os quadros? passa para a versao leve, uma vez so
  v.addEventListener('seeked',()=>{if(fraco||!pediu)return;vistos++;if(performance.now()-pediu>90)lentos++;if(vistos>=30){if(lentos>18){fraco=true;const n=fonte;fonte='';v.poster='';liga();fonte=n}vistos=lentos=0}});
  deitado.addEventListener('change',()=>{if(fonte)liga()});
  const solta=()=>{v.play()?.then(()=>v.pause()).catch(()=>{});removeEventListener('touchstart',solta)};addEventListener('touchstart',solta,{passive:true});
  v.addEventListener('loadeddata',()=>{if(!pode())PARTES.forEach(o=>o.v=-1);acorda()});
  return{liga,vai(p,o){if(aquecendo){o.falta=true;return}if(!v.duration||v.readyState<1)return;const t=lim(p,0,.9985)*v.duration;const l=Math.abs(v.currentTime-t)>.012;o.falta=l;if(l&&!v.seeking){pediu=performance.now();v.currentTime=t}}}}

/* Topo: cor conforme a parte que esta embaixo dele, e marcador de onde a pessoa esta */
const topo=q('.topo'),SEC=qa('[data-topo]').map(el=>({el,cor:el.dataset.topo})),elos=qa('#menu a[href^="#"]').map(a=>({a,el:q(a.getAttribute('href'))}));let corT='',onde='',yAnt=0,subindo=false;
function topoCor(){if(!SEC.length||SEC[0].a===undefined)return;let c=SEC[0];for(const s of SEC)if(s.a<=y+44)c=s;
  let k=c.cor;if(c===SEC[0]&&y>c.a+c.h-vh*.97)k='cheio '+(SEC[1]?.cor||'');
  R.classList.toggle('na-abre',pode()&&y<c.a+(c.h-vh)*.82&&c===SEC[0]);
  if(k!==corT){corT&&topo.classList.remove(...corT.split(' ').filter(Boolean));topo.classList.add(...k.split(' ').filter(Boolean));corT=k}
  let id='';for(const s of SEC)if(s.a<=y+vh*.4&&s.el.id)id=s.el.id;
  if(id!==onde){onde=id;elos.forEach(e=>{const on=e.el===document.getElementById(id);e.a.classList.toggle('atual',on);on?e.a.setAttribute('aria-current','true'):e.a.removeAttribute('aria-current')})}
  /* no celular o botao so aparece quando a pessoa rola para cima, ou no fim, para nao tampar nada */
  if(Math.abs(y-yAnt)>6){subindo=y<yAnt;yAnt=y}q('.subir')?.classList.toggle('ve',y>SEC[0].h+vh*.5&&(innerWidth>820||subindo||y+vh>R.scrollHeight-vh*.4))}

/* Ir ate outra parte: desliza; rolar, tocar ou teclar interrompe */
let paraDeslize=()=>{};
function vaiPara(el){const fim=()=>Math.min(R.scrollHeight-innerHeight,Math.max(0,el.getBoundingClientRect().top+scrollY-(el.id==='inicio'?0:+el.dataset.folga||0)));const foco=()=>{el.setAttribute('tabindex','-1');el.focus({preventScroll:true})};
  paraDeslize();if(calmo){scrollTo(0,fim());foco();return}
  const de=scrollY,dura=Math.min(2600,850+Math.abs(fim()-de)/innerHeight*110);let gasto=0,ult=0,parou=false;const S=['wheel','touchstart','pointerdown','keydown'];
  const para=paraDeslize=()=>{parou=true;S.forEach(n=>removeEventListener(n,para))};S.forEach(n=>addEventListener(n,para,{passive:true}));
  requestAnimationFrame(function anda(t){if(parou)return;gasto+=ult?Math.min(34,t-ult):0;ult=t;const u=Math.min(1,gasto/dura),c=u<.5?4*u*u*u:1-Math.pow(2-2*u,3)/2;scrollTo({top:de+(fim()-de)*c,behavior:'instant'});if(u<1)requestAnimationFrame(anda);else{para();foco()}})}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||a.classList.contains('pula'))return;const id=a.getAttribute('href').slice(1),el=document.getElementById(id);if(!el)return;e.preventDefault();history.replaceState(null,'',id==='inicio'?location.pathname:'#'+id);
  if(R.classList.contains('menu-on')){menu(false);setTimeout(()=>vaiPara(el),calmo?0:220)}else vaiPara(el)});

/* Menu do celular: tela cheia, trava a pagina atras */
const bm=q('.abre-menu'),me=q('#menu');
function menu(on,volta){R.classList.toggle('menu-on',on);qa('main,.rodape,.subir').forEach(e=>e.inert=on);bm.setAttribute('aria-expanded',on);bm.setAttribute('aria-label',on?'Fechar menu':'Abrir menu');if(on)q('a',me).focus({preventScroll:true});else if(volta)bm.focus();
  // o Voltar do celular fecha o menu em vez de sair do site
  if(on)history.pushState({menu:1},'');else if(history.state?.menu)history.back()}
addEventListener('popstate',()=>{if(R.classList.contains('menu-on')&&!history.state?.menu)menu(false,true)});
if(bm){bm.addEventListener('click',()=>menu(!R.classList.contains('menu-on')));addEventListener('keydown',e=>{if(e.key==='Escape'&&R.classList.contains('menu-on'))menu(false,true)});matchMedia('(min-width:1180px)').addEventListener('change',()=>menu(false))}

/* Cada bloco entra uma vez */
let aquecendo=false;const olho=new IntersectionObserver(es=>{if(aquecendo)return;let n=0;es.forEach(e=>{if(e.isIntersecting){e.target.style.setProperty('--n',Math.min(n++,5));e.target.classList.add('ja');olho.unobserve(e.target)}})},{rootMargin:'0px 0px -11% 0px'});qa('.surge').forEach(e=>olho.observe(e));
/* Imagens abrem bem antes de aparecer, para nao travar a rolagem na hora */
const cedo=new IntersectionObserver(es=>es.forEach(({target:i,isIntersecting:s})=>{if(s){cedo.unobserve(i);i.loading='eager';i.decode?.().catch(()=>{})}}),{rootMargin:'190% 0px'});qa('main img[loading=lazy],.rodape img').forEach(i=>cedo.observe(i));
/* Video real: baixa antes, e so um toca de cada vez */
const VI=qa('video[data-src]'),aparece=new Map();VI.forEach(v=>v.muted=true);
{const baixa=new IntersectionObserver(es=>es.forEach(({target:v,isIntersecting:s})=>{if(s&&!aquecendo){baixa.unobserve(v);v.preload='auto';v.src=v.dataset.src}}),{rootMargin:'160% 0px'});
const toca=new IntersectionObserver(es=>{es.forEach(e=>aparece.set(e.target,e.intersectionRatio));escolheVideo()},{threshold:[0,.25,.5,.75,1]});if(!calmo)VI.forEach(v=>{baixa.observe(v);toca.observe(v);v.addEventListener('reve',()=>{baixa.unobserve(v);baixa.observe(v)})})}
let tocando=null;function escolheVideo(){if(calmo)return;let m=null,r=.3;VI.forEach(v=>{const k=v.dataset.fora?0:aparece.get(v)||0;if(k>r){r=k;m=v}});if(m===tocando)return;tocando?.pause();tocando=m;m?.play().catch(()=>{})}

/* Duvidas: uma aberta por vez */
const duv=qa('.duvidas details');duv.forEach(d=>{const s=q('summary',d),c=document.createElement('div'),m=document.createElement('div');c.className='resp';c.append(m);while(s.nextSibling)m.append(s.nextSibling);d.append(c);
  s.addEventListener('click',e=>{e.preventDefault();const abre=!d.classList.contains('on');duv.forEach(o=>{const v=o===d&&abre;clearTimeout(o.esp);if(v){o.open=true;o.offsetHeight}else if(o.open)o.esp=setTimeout(()=>o.open=false,calmo?0:380);o.classList.toggle('on',v)})})});

/* Passo a cada segundo e meio enquanto a parte esta na tela. Clicar nao para: so recomeca a contagem. Quem navega por teclado segura */
function ritmo(el,passo){if(calmo)return()=>{};let ve=false,perto=false,cron=0;const arma=()=>{clearTimeout(cron);cron=setTimeout(()=>{if(ve&&!perto&&!document.hidden&&!aquecendo&&!R.classList.contains('menu-on'))passo();arma()},1500)};
  new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!ve)arma();ve=v},{threshold:.3}).observe(el);
  el.addEventListener('focusin',e=>perto=e.target.matches(':focus-visible'));el.addEventListener('focusout',()=>perto=false);return arma}
/* Mural: anda sozinho e nunca acaba; o mouse em cima ou o dedo segurando para, e da para arrastar e soltar com embalo */
function mural(pa){const pu=q('ul',pa);if(calmo)pa.classList.add('solta');else{
  const base=[...pu.children],copia=()=>base.forEach(e=>{const c=e.cloneNode(true);c.setAttribute('aria-hidden','true');pu.append(c)});let W=0,X=0,v=0,resto=0,ve=false,sobre=false,teclado=false,mao=null,ult=0,quadro=0;copia();
  const medeW=()=>{W=pu.children[base.length].offsetLeft-base[0].offsetLeft;while(W&&pu.children.length*W/base.length<W+innerWidth+80)copia()};medeW();addEventListener('resize',medeW);document.fonts.ready.then(medeW);
  const anda=t=>{const dt=Math.min(50,t-(ult||t));ult=t;if(!mao){const quer=sobre||teclado?0:-.045;v+=(quer-v)*(1-Math.exp(-dt/320));X+=v*dt;const d=resto*(1-Math.exp(-dt/110));X+=d;resto-=d}
    if(W){X%=W;if(X>0)X-=W}pu.style.transform=`translate3d(${X.toFixed(2)}px,0,0)`;quadro=ve?requestAnimationFrame(anda):0};
  new IntersectionObserver(e=>{ve=e[0].isIntersecting;if(ve&&!quadro){ult=0;quadro=requestAnimationFrame(anda)}},{rootMargin:'10% 0px'}).observe(pa);
  // as fotos abrem antes de a parte chegar, para nenhuma entrar em branco
  new IntersectionObserver((e,o)=>{if(e[0].isIntersecting&&!aquecendo){o.disconnect();qa('img',pu).forEach(i=>{i.loading='eager';i.decode?.().catch(()=>{})})}},{rootMargin:'170% 0px'}).observe(pa);
  pa.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')sobre=true});pa.addEventListener('pointerleave',()=>sobre=false);
  pa.addEventListener('pointerdown',e=>{if(e.button||mao)return;mao={id:e.pointerId,x:e.clientX,t:e.timeStamp};v=resto=0;pa.setPointerCapture(e.pointerId);pa.classList.add('mao')});
  pa.addEventListener('pointermove',e=>{if(!mao||e.pointerId!==mao.id)return;const d=e.clientX-mao.x,dt=Math.max(1,e.timeStamp-mao.t);X+=d;v=v*.6+lim(d/dt,-3,3)*.4;mao.x=e.clientX;mao.t=e.timeStamp});
  const solta=e=>{if(!mao||e.pointerId!==mao.id)return;if(e.timeStamp-mao.t>90)v=0;mao=null;pa.classList.remove('mao')};['pointerup','pointercancel','lostpointercapture'].forEach(n=>pa.addEventListener(n,solta));
  pa.addEventListener('focus',()=>teclado=pa.matches(':focus-visible'));pa.addEventListener('blur',()=>teclado=false);
  pa.addEventListener('keydown',e=>{const s={ArrowRight:-1,ArrowLeft:1}[e.key];if(s){e.preventDefault();teclado=true;resto+=s*W/base.length}})}}
/* O que so se mexe enquanto aparece */
new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('vive',e.isIntersecting)),{threshold:.12}).observe(q('.rodape'));
/* Fotos e pecas inclinam na direcao do mouse */
if(!calmo&&matchMedia('(hover:hover)').matches)qa('[data-incl]').forEach(e=>{const f=e.firstElementChild,g=+e.dataset.incl||8;let r=null;e.addEventListener('pointerenter',()=>r=e.getBoundingClientRect());e.addEventListener('pointermove',v=>{r||=e.getBoundingClientRect();f.style.transform=`perspective(900px) rotateY(${(((v.clientX-r.left)/r.width-.5)*2*g).toFixed(2)}deg) rotateX(${(((v.clientY-r.top)/r.height-.5)*-2*g).toFixed(2)}deg) scale(1.03)`});e.addEventListener('pointerleave',()=>{f.style.transform='';r=null})});

/* Cardapio: abas e a foto grande que troca so quando a nova ja esta pronta */
function cardapio(){const c=q('.cardapio');if(!c)return;const abas=qa('.abas [role=tab]',c),pan=qa('.painel',c),vi=q('.vitrine',c);let quer='';
  const foto=(b,mudo)=>{qa('.item',c).forEach(o=>o.setAttribute('aria-pressed',o===b));qa('.conta',c).forEach(o=>o.classList.remove('conta'));if(!mudo&&!calmo){b.offsetWidth;b.classList.add('conta')}const n=b.dataset.f;if(quer===n)return;quer=n;const g=`img/c-${n}.webp`,m=`img/c-${n}-m.webp`,im=new Image(1000,1250);im.alt='';im.sizes='(min-width:820px) max(50vw,80vh),92vw';im.srcset=`${m} 560w,${g} 1000w`;im.src=m;
    im.decode().catch(()=>{}).then(()=>{if(quer!==n)return;const velha=qa('img',vi);im.alt=q('b',b).textContent;vi.append(im);
      if(!mudo&&!calmo){im.animate([{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:560,easing:'cubic-bezier(.77,0,.175,1)'});im.animate([{transform:'scale(1.09)'},{transform:'none'}],{duration:900,easing:SAI})}
      setTimeout(()=>velha.forEach(v=>v.remove()),mudo||calmo?0:580)})};
  const aba=(i,foco,mudo)=>{abas.forEach((b,j)=>{b.setAttribute('aria-selected',i===j);b.tabIndex=i===j?0:-1;if(i===j&&foco)b.focus()});pan.forEach((p,j)=>p.classList.toggle('on',i===j));foto(q('.item',pan[i]),mudo)};
  let na=0;const vaiAba=(i,foco)=>{na=i;aba(i,foco)};
  const conta=ritmo(q('.card',c),()=>{const it=qa('.item',pan[na]),k=it.findIndex(e=>e.getAttribute('aria-pressed')==='true')+1;k<it.length?foto(it[k]):vaiAba((na+1)%abas.length)});
  // as fotos da vez e das seguintes abrem antes, para a troca sair sem espera
  new IntersectionObserver((e,o)=>{if(e[0].isIntersecting&&!aquecendo){o.disconnect();let t=0;qa('.item',c).forEach(b=>setTimeout(()=>{const i=new Image();i.sizes='(min-width:820px) max(50vw,80vh),92vw';i.srcset=`img/c-${b.dataset.f}-m.webp 560w,img/c-${b.dataset.f}.webp 1000w`;i.src=`img/c-${b.dataset.f}-m.webp`},t+=140))}},{rootMargin:'60% 0px'}).observe(c);
  abas.forEach((b,i)=>{b.addEventListener('click',()=>{conta();vaiAba(i)});b.addEventListener('keydown',e=>{const v={ArrowRight:1,ArrowLeft:-1}[e.key];if(v){e.preventDefault();vaiAba((i+v+abas.length)%abas.length,true)}})});
  c.addEventListener('click',e=>{const b=e.target.closest('.item');if(b){conta();foto(b)}});aba(0,false,true)}

/* Horario de Brasilia; 1440 = meia-noite */
const DIA=['domingo','segunda','terça','quarta','quinta','sexta','sábado'],hh=m=>m===1440?'meia-noite':(m/60|0)+'h'+(m%60?String(m%60).padStart(2,'0'):'');
function agora(d=new Date()){const p={};new Intl.DateTimeFormat('en-US',{timeZone:'America/Sao_Paulo',weekday:'short',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(d).forEach(x=>p[x.type]=x.value);return [['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),+p.hour*60+ +p.minute]}
function estado(H,d,m){const h=H[d];if(h&&m>=h[0]&&m<h[1])return ['Aberto agora','até '+(h[1]===1440?'a meia-noite':'as '+hh(h[1])),true];if(h&&m<h[0])return ['Abre hoje','às '+hh(h[0]),false];let n=1;while(!H[(d+n)%7])n++;return [h?'Fechado agora':'Fechado hoje','abre '+(n===1?'amanhã':DIA[(d+n)%7])+' às '+hh(H[(d+n)%7][0]),false]}
function relogio(H){const f=()=>{const [d,m]=agora(),[t,s,on]=estado(H,d,m);qa('[data-aberto]').forEach(e=>{const x=t+(t==='Abre hoje'?' ':', ')+s;if(e.textContent!==x)e.textContent=x;e.classList.toggle('on',on)});qa('[data-dia]').forEach(e=>{e.classList.toggle('hoje',+e.dataset.dia===d);+e.dataset.dia===d?e.setAttribute('aria-current','date'):e.removeAttribute('aria-current')})};f();setInterval(f,30000)}

/* A placa de video monta cada efeito na primeira vez que ele aparece, e isso engasga a rolagem. Aqui a pagina passa inteira por tras da cortina fechada, antes de alguem ver */
let jaVeio=false;try{jaVeio=!!localStorage.veio;localStorage.veio=1}catch{}
async function aquece(en,parou){if(calmo||fraco||scrollY>4)return;const luz=qa('.carga i',en),cedo_=performance.now(),lim_=cedo_+(cedo_>5000?1200:jaVeio?2400:4800)/* quem ja esperou a internet nao espera o preparo inteiro */,H=R.scrollHeight-innerHeight,P=[];/* primeiro uma parada em cada parte, no ponto em que tudo dela aparece; o que sobrar de tempo vai para os meios */const poe=k=>P.push(Math.max(0,Math.min(H,Math.round(k))));[...qa('main>section'),q('.rodape')].forEach(e=>{const r=e.getBoundingClientRect(),a=r.top+scrollY,s=r.height-innerHeight;poe(a+s*(s>innerHeight?.72:.5))});poe(H);[...qa('main>section')].forEach(e=>{const r=e.getBoundingClientRect(),a=r.top+scrollY;poe(a-innerHeight*.3);poe(a+(r.height-innerHeight)*.35)});
  aquecendo=true;R.classList.add('aquece');const quadro=()=>new Promise(requestAnimationFrame);let n=0;
  for(const k of P){if(parou()||performance.now()>lim_)break;scrollTo({top:k,behavior:'instant'});y=scrollY;PARTES.forEach(o=>{o.q=o.v=alvo(o);o.f(o.v,o)});await quadro();await quadro();n++;luz.forEach((e,i)=>e.classList.toggle('on',n/P.length>i/luz.length))}
  luz.forEach(e=>e.classList.add('on'));scrollTo({top:0,behavior:'instant'});y=0;PARTES.forEach(o=>o.v=-1);acorda();await quadro();await quadro();aquecendo=false;R.classList.remove('aquece');
  qa('.surge:not(.ja)').forEach(e=>{olho.unobserve(e);olho.observe(e)});VI.forEach(v=>{if(!v.src){v.dispatchEvent(new Event('reve'))}})}
/* Entrada: a placa da marca desce na frente da cortina e para; so com ela parada a pagina se prepara atras; ai a cortina abre. Nada se move enquanto a maquina trabalha */
const foto=u=>{const i=new Image();i.src=u;return i.decode().catch(()=>{})},espera=ms=>new Promise(k=>setTimeout(k,ms));
function entrada(pronto){const en=q('.entrada'),G=['pointerdown','wheel','touchmove','keydown'];let foi=false;
  const fim=e=>{if(e&&(e.type==='wheel'||e.type==='touchmove')&&e.cancelable)e.preventDefault();if(foi)return;foi=true;G.forEach(g=>removeEventListener(g,fim));R.classList.add('desce','abre-ja');setTimeout(()=>{R.classList.remove('com-abre','desce','abre-ja','prepara');en?.remove();mede()},1350)};
  if(!R.classList.contains('com-abre')){en?.remove();return}
  G.forEach(g=>addEventListener(g,fim,{passive:false}));
  const liso=()=>new Promise(k=>{const t0=performance.now();let t=t0,n=0;const v=()=>{const g=performance.now();n=g-t<40?n+1:0;t=g;n>=6||g-t0>900?k():requestAnimationFrame(v)};requestAnimationFrame(v)});
  (async()=>{await Promise.race([Promise.all([foto('img/cortina.webp'),foto('img/placa.webp'),document.fonts.ready]),espera(3000)]);await liso();if(foi)return;
    R.classList.add('desce');await espera(1450);R.classList.add('prepara');/* rede lenta: preparar agora so poria todas as fotos na frente do filme */const veio=await Promise.race([pronto.then(()=>true),espera(2500)]);if(!foi&&veio)await aquece(en,()=>foi);if(!foi){await liso();fim()}})()}
const pintou=v=>new Promise(k=>{if(v.readyState>=2)k();else{v.addEventListener('loadeddata',k,{once:true});v.addEventListener('error',k,{once:true})}});
// depois que a pagina montou as cenas, mede tudo; e de novo se algo mudar de altura
addEventListener('DOMContentLoaded',()=>{cardapio();mede();new ResizeObserver(()=>{if(Math.abs((mede.h||0)-document.body.offsetHeight)>1){mede.h=document.body.offsetHeight;mede()}}).observe(document.body);document.fonts.ready.then(mede)});
q('.subir')?.addEventListener('click',()=>vaiPara(q('#inicio')));

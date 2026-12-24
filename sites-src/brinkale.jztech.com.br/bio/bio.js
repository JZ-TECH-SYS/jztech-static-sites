const r=document.documentElement,q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
const a=q('.abre'),logo=q('.logo'),calmo=matchMedia('(prefers-reduced-motion:reduce)'),deitado=matchMedia('(min-aspect-ratio:1/1)');
let abrindo=r.classList.contains('com-abre');const nome=()=>deitado.matches?'pc':'cel';
qa('.vem').forEach((e,i)=>e.style.setProperty('--n',i>1?i+2:i));qa('.br').forEach((e,i)=>e.style.setProperty('--n',1+i*.65));qa('.par .bt').forEach((e,i)=>e.style.setProperty('--n',5+i));
// papel picado curto, saindo de um ponto
const cores=['#ffce00','#0a5fe0','#e3150f','#3fae1c','#fff'];
function festa(el,n){if(calmo.matches)return;const m=q('.palco'),b=el.getBoundingClientRect();for(let i=0;i<n;i++){const e=document.createElement('i');e.className='papel';e.style.cssText=`left:${b.left+b.width/2}px;top:${b.top+b.height/2}px;background:${cores[i%5]}`;m.append(e);const x=(Math.random()-.5)*b.width*2.2,y=-b.height*(.4+Math.random()*.9),g=Math.random()*900-450;
  e.animate([{transform:'none',opacity:1},{transform:`translate(${x*.75}px,${y}px) rotate(${g*.5}deg)`,opacity:1,offset:.4,easing:'cubic-bezier(.4,0,.8,.6)'},{transform:`translate(${x}px,${y+b.height*1.7}px) rotate(${g}deg)`,opacity:0}],{duration:1100+Math.random()*600,easing:'cubic-bezier(.15,.8,.4,1)'}).onfinish=()=>e.remove()}}
// montar a festa: tocar escolhe, e o unico botao do WhatsApp leva a lista pronta; sem escolha ele so abre a conversa
const br=qa('.br'),pede=q('.zap'),tit=pede.querySelector('b'),sub=pede.querySelector('small'),oi=pede.href;
function conta(){const l=br.filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.nome),n=l.length;tit.textContent=n?'Pedir orçamento':'Falar no WhatsApp';sub.textContent=n?(n===1?'1 brinquedo escolhido':n+' brinquedos escolhidos'):'(44) 98826-8434';
  pede.href=!n?oi:'https://wa.me/5544988268434?text='+encodeURIComponent('Oi, Brinkale! Quero um orçamento para a minha festa.\nBrinquedos: '+l.join(', ')+'.\nData da festa: \nCidade: ')}
// cena viva: cada brinquedo mexe do seu jeito quando o mouse passa ou o dedo encosta/arrasta
const ce=Object.fromEntries('hegf'.split('').concat('castelo').map(n=>[n,q('.b-'+n)]));
const pulo=(h,g)=>[{transform:'none'},{transform:'scale(1.07,.86)',offset:.13},{transform:`translateY(-${h}%) rotate(${g}deg) scale(.96,1.06)`,offset:.38,easing:'cubic-bezier(.5,0,.8,.5)'},{transform:'scale(1.08,.87)',offset:.6},{transform:`translateY(-${h*.22}%) rotate(${-g*.4}deg)`,offset:.76},{transform:'scale(1.02,.97)',offset:.9},{transform:'none'}];
const bamba=k=>[{transform:'none'},{transform:`skewX(${-k}deg) scale(1.015,.97)`,offset:.16},{transform:`skewX(${k*.8}deg) scale(.99,1.02)`,offset:.36},{transform:`skewX(${-k*.5}deg) scale(1.006,.99)`,offset:.56},{transform:`skewX(${k*.25}deg)`,offset:.78},{transform:'none'}];
const jeito={e:[pulo(26,-3),850],f:[bamba(7),1000],g:[pulo(16,3),850],h:[pulo(30,4),850],castelo:[bamba(2.2),1300]};
function mexe(n){const e=ce[n];if(calmo.matches||r.classList.contains('com-abre')||e.getAnimations().length)return;e.animate(jeito[n][0],{duration:jeito[n][1],easing:'ease-out'})}
let em='';const passa=e=>{const p=q('.parede').getBoundingClientRect(),x=e.clientX,y=e.clientY;let n='';if(!(x>=p.left&&x<=p.right&&y>=p.top+(deitado.matches?0:10)))n=Object.keys(ce).find(k=>{const b=ce[k].getBoundingClientRect();return x>b.left&&x<b.right&&y>b.top&&y<b.bottom})||'';if(n&&(n!==em||e.type==='pointerdown'))mexe(n);em=n};
addEventListener('pointermove',passa,{passive:true});addEventListener('pointerdown',passa,{passive:true});
// quando o dedo vira rolagem o navegador para de mandar pointermove; o touchmove continua chegando
addEventListener('touchmove',e=>passa({clientX:e.touches[0].clientX,clientY:e.touches[0].clientY,type:'move'}),{passive:true});
const pula=b=>{b.classList.remove('pula');void b.offsetWidth;b.classList.add('pula');mexe(['castelo','e','f','g','h'][br.indexOf(b)])};
br.forEach(b=>{b.addEventListener('click',()=>{const s=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',s);conta();mexeu=true;pula(b);if(s)festa(b,10);if(!calmo.matches)pede.animate([{scale:'1'},{scale:'1.03',offset:.4},{scale:'1'}],{duration:360,easing:'ease-out'})});b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')pula(b)})});conta();
// uma coisa mexe de cada vez, na ordem em que se le: brinquedos (ate alguem escolher), telefone, plaquinha
let mexeu=false,vez=0;const selo=q('.selo');
const balanca=k=>{if(!calmo.matches)selo.animate([0,7,-5.5,4,-2.5,1.2,0].map(g=>({transform:`rotate(${g*k}deg)`})),{duration:1700,easing:'ease-in-out'})};
const chama=e=>{e.classList.add('vez');setTimeout(()=>e.classList.remove('vez'),1300)};
const fila=[...br.map(b=>()=>mexeu||pula(b)),()=>chama(pede),()=>balanca(.7)];
setInterval(()=>{if(!calmo.matches&&!document.hidden&&!r.classList.contains('com-abre'))fila[vez++%fila.length]()},1900);
selo.addEventListener('pointerenter',()=>balanca(1));
// abertura: bolinhas com a logo, castelo enche, painel entra; toque, rolagem ou tecla pulam; demorou ou falhou, a pagina aparece direto
const gestos=['pointerdown','wheel','touchmove','keydown'];let espera,vale=false;
let boia;function entra(){if(r.classList.contains('entra'))return;if(boia){const i=logo.firstElementChild,t=getComputedStyle(i).transform;boia.cancel();i.animate([{transform:t},{transform:'none'}],{duration:600,easing:'ease-out'})}r.classList.remove('aquece');r.classList.add('entra');setTimeout(()=>br.forEach((b,i)=>setTimeout(()=>pula(b),i*110)),900);setTimeout(()=>balanca(1),1500)}
// primeira visita: a entrada inteira passa uma vez, acelerada, atras de uma cortina igual ao primeiro quadro. A placa de video prepara tudo ali, e nao na frente da pessoa
let capa;function descobre(){if(!capa)return;const c=capa;capa=null;r.classList.remove('corta');c.style.opacity=0;setTimeout(()=>c.remove(),300)}
async function ensaia(){try{if(localStorage.brinkaleBio==='1')return}catch{}
  const espera=(ms,n=1)=>new Promise(k=>{const t0=performance.now(),g=t=>--n<1&&t-t0>=ms?k():requestAnimationFrame(g);requestAnimationFrame(g)}),i=logo.firstElementChild;await Promise.all(i.getAnimations().filter(x=>x!==boia).map(x=>x.finished.catch(()=>{})));if(!abrindo)return;capa=document.createElement('div');capa.className='capa';const m=q('.quadro').getBoundingClientRect();capa.style.backgroundSize=`${m.width}px ${m.height}px`;capa.style.backgroundPosition=`${m.left}px ${m.top}px`;capa.append(i.cloneNode());capa.setAttribute('aria-hidden','true');document.body.append(capa);
  const corre=()=>document.getAnimations().forEach(x=>{if(x!==boia)x.playbackRate=3.5});
  r.classList.add('ja','entra');await espera(60);corre();await espera(620,22);if(!abrindo)return;br.forEach(pula);balanca(1);corre();await espera(300,10);if(!abrindo)return;
  document.getAnimations().forEach(x=>{if(x!==boia&&!(x instanceof CSSTransition)&&!(x instanceof CSSAnimation))x.cancel()});br.forEach(b=>b.classList.remove('pula'));r.classList.add('corta');r.classList.remove('entra');void document.body.offsetWidth;await new Promise(k=>requestAnimationFrame(()=>requestAnimationFrame(k)));void document.body.offsetWidth;r.classList.remove('corta');try{localStorage.brinkaleBio='1'}catch{}}
function fim(){if(!abrindo)return;if(capa){r.classList.remove('entra');descobre()}abrindo=false;clearTimeout(espera);gestos.forEach(g=>removeEventListener(g,fim));entra();r.classList.add('fecha');setTimeout(()=>{r.classList.remove('com-abre');a.removeAttribute('src');a.remove()},1000)}
if(abrindo){
  history.scrollRestoration='manual';scrollTo(0,0);
  // a logo comeca grande no meio da tela
  const b=logo.getBoundingClientRect(),m=deitado.matches,W=innerWidth,H=innerHeight,L=m?Math.min(W*.4,H*.72):W*.84;
  logo.style.setProperty('--lx',W/2-(b.left+b.width/2)+'px');logo.style.setProperty('--ly',H*(m?.44:.4)-(b.top+b.height/2)+'px');logo.style.setProperty('--ls',L/b.width);r.classList.add('pos');boia=logo.firstElementChild.animate([{transform:'none'},{transform:'translateY(-2.2%) rotate(-.8deg)'},{transform:'none'},{transform:'translateY(-2.2%) rotate(.8deg)'},{transform:'none'}],{duration:4200,delay:800,iterations:Infinity,easing:'ease-in-out'});
  gestos.forEach(g=>addEventListener(g,fim,{passive:true}));
  // internet lenta: aos 4,5 s sem o filme pronto, a pagina abre direto
  espera=setTimeout(fim,Math.max(1500,4500-performance.now()));a.addEventListener('ended',fim);a.addEventListener('error',fim);
  a.addEventListener('timeupdate',()=>{if(vale&&a.currentTime>(deitado.matches?2.2:2.7))entra()});a.src='abre-'+nome()+'.mp4';
  // o relogio do video corre mesmo com a tela engasgada: so aparece quando o quadro PINTADO e do comeco e veio liso; senao volta ao zero escondido
  const mostra=()=>{if(!abrindo||vale)return;vale=true;descobre();clearTimeout(espera);espera=setTimeout(fim,9500);a.classList.add('vale')};
  const toca=()=>{if(!abrindo)return;if(!a.requestVideoFrameCallback)return a.play().then(mostra,fim);let bons=0,ant=0,voltas=0;
    const ve=(h,m)=>{if(!abrindo||vale)return;bons=m.mediaTime<.34&&h-ant<60?bons+1:0;ant=h;if(bons>3||voltas>5)return mostra();if(m.mediaTime>=.34){voltas++;bons=0;a.currentTime=0}a.requestVideoFrameCallback(ve)};
    a.requestVideoFrameCallback(ve);a.play().catch(fim)};
  const imgs=['abre-'+nome()+'.webp','fundo-'+nome()+'.webp',...['castelo','e','f','g','h'].map(n=>nome()+'-'+n+'.webp'),'painel-'+nome()+'.webp'].map(f=>{const i=new Image();i.src=f;return i.decode().catch(()=>{})});
  Promise.race([Promise.all([...imgs,document.fonts.ready]),new Promise(k=>setTimeout(k,2000))]).then(async()=>{if(!abrindo)return;r.classList.remove('aquece');await ensaia();if(!abrindo)return;
    const pronto=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>window.requestIdleCallback?requestIdleCallback(toca,{timeout:400}):setTimeout(toca,120)));a.readyState>3?pronto():a.addEventListener('canplaythrough',pronto,{once:true})})
}else a.remove();
deitado.addEventListener('change',fim);

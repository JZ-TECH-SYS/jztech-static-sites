relogio([[1140,1440],[1140,1440],null,[1140,1440],[1140,1440],[1140,1440],[1140,1440]]);
const poeAto=(e,v,s)=>{e.style.opacity=v;e.style.transform=`translateY(${s}px)`;e.style.visibility=v<.02?'hidden':'visible'};
// abertura: rua, cortina e o hot que se abre, num filme so
const rua=q('.rua'),RUA=+rua.dataset.rua,CORT=+rua.dataset.cort,f1=filme(q('#filme'),()=>`img/filme-${deitado.matches?'pc':'cel'}.mp4`),[a1,a2,af]=qa('.rua .ato'),pt=qa('.partes li');f1.liga();
const TR=[[0,0],[.36,RUA],[.54,CORT],[.86,1],[1,1]],tempo=p=>{let i=1;while(i<4&&p>TR[i][0])i++;const [a,x]=TR[i-1],[b,z]=TR[i];return x+(z-x)*lim((p-a)/(b-a))};
if(calmo)pt.forEach(e=>e.classList.add('on'));
// em tela larga ou curta demais o quadro encolhe depois da cortina, para o hot aberto caber inteiro
const vf=q('#filme'),enc=q('.encaixe');let kk=1;const medeK=()=>{kk=Math.min(1,innerHeight/Math.max(innerHeight,innerWidth/(deitado.matches?16/9:864/1760)))};medeK();addEventListener('resize',medeK);
parte(rua,'preso',(p,o)=>{if(!pode()){f1.vai(1,o);return}f1.vai(tempo(p),o);const e=1-(1-kk)*macio(faixa(p,.55,.7));vf.style.transform=enc.style.transform=`translate(-50%,-50%) scale(${e.toFixed(4)})`;const bei=p>.6?1:0;if(bei!==enc.bei){enc.bei=bei;enc.style.setProperty('--bei',bei)}
  const s=macio(faixa(p,.05,.16));poeAto(a1,1-s,-70*s);const m=macio(faixa(p,.19,.24))*(1-macio(faixa(p,.29,.33)));poeAto(a2,m,40*(1-2*faixa(p,.19,.33)));
  pt.forEach((e,i)=>e.classList.toggle('on',p>.8+i*.012));const g=p>.83;af.classList.toggle('on',g);af.style.opacity=1;af.style.visibility=p>.78?'visible':'hidden'},{t:110});
entrada(calmo?0:pintou(q('#filme')));
// panos descem um depois do outro quando a parte entra; as lanternas acendem na passagem
qa('.tiras').forEach(t=>{const P=[...t.children];parte(t.parentNode,'passa',(p,o)=>{const k=p*(o.h+vh)/(vh*.95);P.forEach((e,i)=>{const d=Math.abs(i-(P.length-1)/2)/P.length;e.style.transform=`translate3d(0,${((macio(lim(k*1.5-d*.8))-1)*72).toFixed(2)}%,0)`})},{t:130})});
qa('.trave').forEach(t=>{const L=qa('b',t);parte(t,'passa',p=>L.forEach((e,i)=>{e.firstChild.style.opacity=lim((p-.16-i*.05)*9);e.style.transform=`rotate(${(Math.sin(p*9+i)*(1-p)*5).toFixed(2)}deg)`}),{t:170})});
// cozinha: cada passo entra como porta de correr
const coz=q('.cozinha'),po=qa('.porta'),pc=qa('.passos-c button');let passo=-1;
const fio=q('.fio'),somb=q('.sombra-b');parte(coz,'preso',p=>{if(!pode())return;fio.style.transform=innerWidth>820?`scaleY(${p.toFixed(4)})`:`scaleX(${p.toFixed(4)})`;somb.style.transform=`translate3d(${(p*26-13).toFixed(2)}%,0,0)`;po.forEach((e,i)=>{if(i)e.style.transform=`translate3d(${((1-macio(faixa(p,i*.36-.13,i*.36+.09)))*106).toFixed(2)}%,0,0)`});
  const n=p<.335?0:p<.695?1:2;if(n!==passo){passo=n;pc.forEach((b,i)=>{b.parentNode.classList.toggle('on',i===n);i===n?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current')});po.forEach((e,i)=>{const v=e.firstChild;if(i===n)delete v.dataset.fora;else v.dataset.fora=1});escolheVideo()}},{t:110});
const ate=(s,p)=>{const r=s.getBoundingClientRect();scrollTo({top:r.top+scrollY+p*(r.height-innerHeight),behavior:calmo?'auto':'smooth'})};
pc.forEach((b,i)=>b.addEventListener('click',()=>ate(coz,[.08,.5,.92][i])));
// coberturas: a cor corre de lado, o hot troca e o ingrediente cai
const cob=q('.cob'),coT=q('h2',cob),coM=q('.marcas',cob),co=qa('.cores i'),ho=qa('.hot'),ma=qa('.marcas button');let qual=-1;
function troca(n){if(n===qual)return;qual=n;ho.forEach((e,i)=>{e.classList.toggle('on',i===n);e.classList.toggle('foi',i<n)});ma.forEach((b,i)=>b.setAttribute('aria-pressed',i===n));cob.style.color=ho[n].dataset.t}
parte(cob,'preso',p=>{const u=p*4.6;co.forEach((e,i)=>{if(i)e.style.transform=`translate3d(${((1-macio(lim((u-i+.42)/.62)))*100.5).toFixed(2)}%,0,0)`});if(pode()){const em=d=>Math.max(0,Math.min(4,Math.floor(u+d))),lado=innerWidth>=1024&&deitado.matches;troca(em(.12));
  // o texto troca de cor quando a faixa nova chega nele: a lista (direita) antes, o titulo (esquerda) depois
  coT.style.color=lado?ho[em(-.03)].dataset.t:'';coM.style.color=lado?ho[em(.25)].dataset.t:''}},{t:110});if(qual<0)troca(0);
ma.forEach((b,i)=>b.addEventListener('click',()=>pode()?ate(cob,Math.min(.99,(i+.28)/4.6)):troca(i)));
// bandeja: cada peca tem o seu lugar; ela voa da estante para a bandeja e de volta. Nada muda de altura, entao a tela nao se mexe
const lug=qa('.lugares li'),lista=q('#lista'),PC=qa('.pecas button').map((b,i)=>({b,i,li:lug[i],n:q('span',b).textContent,im:q('img',b),posta:false}));
function voa(de,ate,im,fim){if(calmo)return fim();const c=q('.monta'),o=c.getBoundingClientRect(),em=e=>{const r=e.getBoundingClientRect();return{left:r.left-o.left,top:r.top-o.top,width:r.width,height:r.height}},a=em(de),z=em(ate),v=im.cloneNode();v.loading='eager';v.className='voa';v.style.width=v.style.height=a.width+'px';c.append(v);const k=z.width/a.width,alto=Math.min(a.top,z.top)-a.width*.45,mx=(a.left+z.left)/2;
  v.animate([{transform:`translate(${a.left}px,${a.top}px)`,easing:'cubic-bezier(.3,.6,.6,1)'},{transform:`translate(${mx}px,${alto}px) rotate(${z.left>a.left?9:-9}deg) scale(${(1+k)/2*1.06})`,offset:.48,easing:'cubic-bezier(.5,0,.8,.5)'},{transform:`translate(${z.left+(z.width-a.width)/2}px,${z.top+(z.height-a.height)/2}px) scale(${k})`}],{duration:560,fill:'forwards'}).finished.then(()=>{fim();v.remove()},()=>{fim();v.remove()})}
const contaP=q('.conta-p b');function diz(t){contaP.textContent=PC.filter(p=>p.posta).length;if(!calmo)contaP.animate([{transform:'scale(1.5)'},{transform:'none'}],{duration:380,easing:SAI});lista.textContent=t+'. '+PC.filter(p=>p.posta).length+' de 10 na bandeja.'}
function poe(p){if(p.posta||p.vai)return;p.posta=p.vai=true;p.b.setAttribute('aria-pressed','true');diz(p.n+' na bandeja');
  voa(p.im,p.li,p.im,()=>{const b=document.createElement('button'),im=p.im.cloneNode();b.type='button';b.setAttribute('aria-label','Tirar '+p.n);im.loading='eager';im.style.transform='';b.append(im);b.addEventListener('click',e=>{tira(p);if(!e.detail)p.b.focus({preventScroll:true})});p.li.append(b);p.vai=false;if(!calmo)b.animate([{transform:'translateY(0)'},{transform:'translateY(-5%)',easing:'ease-in'},{transform:'translateY(0)'}],{duration:200})})}
function tira(p){if(!p.posta||p.vai)return;p.posta=false;p.vai=true;const b=p.li.firstChild;b.style.visibility='hidden';diz(p.n+' fora');voa(p.li,p.im,p.im,()=>{b.remove();p.b.setAttribute('aria-pressed','false');p.vai=false})}
PC.forEach(p=>p.b.addEventListener('click',()=>p.posta?tira(p):poe(p)));
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting&&!aquecendo){o.disconnect();[0,3,5].forEach((k,i)=>setTimeout(()=>poe(PC[k]),calmo?0:1150+i*260))}},{threshold:.5}).observe(q('.mesa'));
// o hot das perguntas muda de cobertura a cada pergunta aberta
const pecas=qa('.peca img');duv.forEach((d,i)=>q('summary',d).addEventListener('click',()=>pecas.forEach((e,k)=>e.classList.toggle('on',k===(d.classList.contains('on')?i%5:0)))));
mural(q('.varal'));

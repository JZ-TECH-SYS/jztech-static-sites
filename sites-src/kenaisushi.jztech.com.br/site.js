const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],lim=v=>Math.min(1,Math.max(0,v)),mola='cubic-bezier(.2,.8,.2,1)';
$('[data-ano]').textContent=new Date().getFullYear();
// beira d'água das duas faixas de rio: a mesma onda em cima e embaixo
{const on=(f,a,k)=>Array.from({length:41},(_,i)=>`${i*2.5}% calc(${f?100:0}% ${f?'-':'+'} var(--h)*${(.5+.42*Math.sin(i/40*6.28*k+a)).toFixed(3)})`);
$('.faixa').style.setProperty('--margem',`polygon(${on(0,0,1.5)},${on(1,2,1.2).reverse()})`);
$('.mar').style.setProperty('--margem',`polygon(${on(0,1,1)},${on(1,.63,1.3).reverse()})`)}
// o rio de salmão; S acelera a água quando um prato chega
const rio=`void main(){vec2 p=gl_FragCoord.xy/R.y*ZOOM;vec2 m=M/R.y*ZOOM;float t=T*.10+S;
vec2 q=p+vec2(t*.35,0.);float w=fb(q*1.15+vec2(0,t*.4));
vec2 d=p-m;float e=exp(-dot(d,d)*16.);
float c=(p.y*1.55+p.x*.34)*2.1+w*2.7+sin(p.x*2.1-t*3.)*.24-e*.75;
gl_FragColor=vec4(carne(c,q+w*.3),1.);}`,agua=(s,z,extra)=>{const c=$(s);try{return K.tela(c,`#define ZOOM ${z}\n`+rio,{extra})}catch{c.hidden=true}};
// a placa de vídeo só é chamada depois do primeiro quadro na tela
const rio1=new Promise(r=>requestAnimationFrame(()=>setTimeout(()=>r(agua('.agua1 canvas','1.')?.pronto))));
// os dois rios de baixo só são preparados depois da entrada, para ela não engasgar
let impulso=0;const rios=()=>setTimeout(()=>{agua('.faixa canvas','.62',o=>o.s+=(impulso-o.s)*.035);agua('.mar canvas','.45')},400);

// entrada
{const h=document.documentElement,i=$('.intro'),fim=()=>{h.classList.remove('entra','abre');i.remove();rios()},dorme=t=>new Promise(r=>setTimeout(r,t));
if(!h.classList.contains('entra')||scrollY>40||location.hash||performance.now()>1500)fim(); // chegou atrasada (internet ou aparelho fraco): sem entrada, o título aparece logo
else(async()=>{await Promise.race([Promise.all([document.fonts.load('750 1em Anybody'),document.fonts.load('600 1em Figtree')]),dorme(1500)]);
await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));i.classList.add('gira');await Promise.all([dorme(900),Promise.race([rio1,dorme(2200)])]);h.classList.add('abre');await dorme(820);fim()})()}

// uma só conta por quadro de rolagem: a cena da abertura, o menu e o botão de subir
{const N=40,[X0,Y0,XW,YH]=[0.03545, 0.16091, 0.95273, 0.67],cv=$('.rolo canvas'),cg=$('.rolo .grande'),x=cv.getContext('2d'),q=[],ce=$('.comeco'),ps=$('.palco1'),ag=$('.agua1'),tp=$('.topo'),ro=$('.rolo'),de=$('.dentro'),nt=$$('.nota'),me=$('.menu'),so=$('.sobe');
let at=-1,s=0,aq=null,ult=scrollY,G;const FX=.474,FY=.425,SL=[[0.4882,0.3295],[0.4778,0.3325],[0.4675,0.3358],[0.4572,0.3391],[0.4469,0.3423],[0.4365,0.3454],[0.4262,0.3486],[0.4164,0.3531],[0.4074,0.3590],[0.3984,0.3650],[0.3894,0.3710],[0.3806,0.3774],[0.3720,0.3839],[0.3635,0.3905],[0.3552,0.3975],[0.3476,0.4051],[0.3404,0.4132],[0.3339,0.4219],[0.3283,0.4311],[0.3237,0.4409],[0.3203,0.4511],[0.3182,0.4617],[0.3183,0.4725],[0.3270,0.4773],[0.3378,0.4777],[0.3485,0.4781],[0.3593,0.4784],[0.3700,0.4788],[0.3808,0.4792],[0.3915,0.4795],[0.4023,0.4799],[0.4130,0.4803],[0.4238,0.4806],[0.4345,0.4810],[0.4453,0.4814],[0.4560,0.4817],[0.4668,0.4821],[0.4776,0.4825],[0.4884,0.4829],[0.4992,0.4832],[0.5100,0.4836],[0.5209,0.4840],[0.5317,0.4843],[0.5424,0.4847],[0.5532,0.4851],[0.5640,0.4854],[0.5749,0.4858],[0.5857,0.4862],[0.5965,0.4865],[0.6073,0.4869],[0.6180,0.4873],[0.6285,0.4853],[0.6295,0.4749],[0.6275,0.4643],[0.6249,0.4538],[0.6208,0.4438],[0.6159,0.4341],[0.6107,0.4247],[0.6049,0.4156],[0.5984,0.4069],[0.5920,0.3982],[0.5853,0.3897],[0.5784,0.3814],[0.5713,0.3733],[0.5637,0.3655],[0.5560,0.3580],[0.5477,0.3511],[0.5389,0.3447],[0.5297,0.3392],[0.5198,0.3348],[0.5095,0.3314],[0.4990,0.3292]];
// lados do contorno do salmão, para saber quanto ampliar até ele cobrir a tela inteira
const LA=SL.map((a,i)=>{const b=SL[(i+1)%SL.length],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=(b[1]-a[1])/l,ny=(a[0]-b[0])/l,d=(a[0]-FX)*nx+(a[1]-FY)*ny;return[Math.abs(nx),Math.abs(ny),Math.abs(d)]});
ro.style.setProperty('--o',FX*100+'% '+FY*100+'%');let gr=0;Object.assign(cg.style,{left:X0*100+'%',top:Y0*100+'%',width:XW*100+'%',height:YH*100+'%',transformOrigin:`${(FX-X0)/XW*100}% ${(FY-Y0)/YH*100}%`});
// ao abrir uma dúvida a outra fecha: a rolagem acompanha para a pergunta clicada ficar parada
document.querySelectorAll('.duvidas summary').forEach(s=>s.addEventListener('click',()=>{const y=s.getBoundingClientRect().top,t=performance.now();
const segue=()=>{scrollBy({top:s.getBoundingClientRect().top-y,behavior:'instant'});performance.now()-t<450&&requestAnimationFrame(segue)};requestAnimationFrame(segue)}));
const se=['dentro','pratos','chama','cardapio','combos','entrega','duvidas'].map(i=>document.getElementById(i));
const mede=()=>{const W=ps.clientWidth,H=ps.clientHeight,D=ro.offsetWidth;G={W,H,D,x:ro.offsetLeft-D/2+FX*D,y:ro.offsetTop-D/2+FY*D,s0:Math.max(...LA.map(([x,y,d])=>(W*x+H*y)/2/(d*D)))*1.03,alt:ce.offsetHeight-H,ys:se.map(e=>e.getBoundingClientRect().top+scrollY)};f()};
function f(){s=0;const y=scrollY,p=lim(y/G.alt),H=innerHeight;
me.classList.toggle('on',y>H*.42);so.classList.toggle('on',y>H*1.5&&(y<ult-2||(so.classList.contains('on')&&y<=ult)));ult=y;
{let a='';se.forEach((e,i)=>{if(G.ys[i]<y+H*.45)a='#'+e.id});if(a!==aq){aq=a;$$('.menu .l,.gaveta .l').forEach(e=>e.getAttribute('href')===(a||'#topo')?e.setAttribute('aria-current','true'):e.removeAttribute('aria-current'))}}
if(y>ce.offsetHeight)return;
const z=lim((p-.05)/.33),k=z*z*(3-2*z),e=K.calmo?1:G.s0**(1-k),m=K.calmo?0:(e-1)/(G.s0-1),px=G.x+(G.W/2-G.x)*m,py=G.y+(G.H/2-G.y)*m;
cv.style.transform=cg.style.transform=`translate(${px-G.x}px,${py-G.y}px) scale(${e})`;cg.style.visibility=gr&&e>1.02?'':'hidden';
ag.style.display=z<1?'':'none';ag.style.opacity=1-lim((z-.86)/.14);
if(!K.calmo)ag.style.clipPath=z>0?`polygon(${SL.map(v=>`${(px+(v[0]-FX)*G.D*e).toFixed(1)}px ${(py+(v[1]-FY)*G.D*e).toFixed(1)}px`).join()})`:'';
const t=lim(p/.13);tp.style.opacity=1-t;tp.style.visibility=t<1?'':'hidden';tp.style.transform=`translateY(${-t*70}px)`;
de.classList.toggle('on',p>.36);nt.forEach((n,i)=>n.classList.toggle('on',p>.74+i*.03));
const i=Math.round(lim((p-.4)/.36)*(N-1));if(i!==at&&q[i]){x.clearRect(0,0,1100,1100);x.drawImage(q[i],X0*1100,Y0*1100,XW*1100,YH*1100);at=i}}
addEventListener('scroll',()=>{s||(s=requestAnimationFrame(f))},{passive:true});new ResizeObserver(mede).observe(document.body);addEventListener('resize',mede);mede();
so.onclick=()=>scrollTo({top:0});
const L=Math.round((innerWidth<900?640:1100)*XW);let k=0;const pega=async()=>{while(k<N){const i=k++;try{q[i]=await createImageBitmap(await(await fetch(`rolo/${String(i).padStart(2,'0')}.webp`)).blob(),{resizeWidth:L,resizeQuality:'high'});if(at<0||i===0)f()}catch{}}};
// os quadros do rolo só no primeiro gesto da pessoa ou 3 s depois
let foi=0;const resto=()=>{if(foi++)return;Promise.all([pega(),pega(),pega()]).then(f)};
['scroll','pointerdown','pointermove','keydown','touchstart'].forEach(e=>addEventListener(e,resto,{once:true,passive:true}));navigator.connection?.saveData||setTimeout(resto,3000);
// o quadro de perto, nítido para a hora em que o rolo enche a tela
fetch(`rolo/perto-${innerWidth<900?'m':'g'}.webp`).then(r=>r.blob()).then(createImageBitmap).then(b=>{cg.width=b.width;cg.height=b.height;cg.getContext('2d').drawImage(b,0,0);b.close();gr=1;f()}).catch(()=>{})}

// roda sozinho enquanto aparece; mouse em cima pausa e, ao sair, continua de onde parou; clique dá folga
const roda=(el,ms,vai)=>{if(K.calmo)return{};let vis=0,h=0;const t=el.animate([],{duration:ms});t.pause();el.style.setProperty('--ms',ms+'ms');el.classList.add('anda','para');
const marca=()=>{const a=vis&&!h&&!document.hidden;el.classList.toggle('para',!a);a?t.play():t.pause()};
const zera=(e=0)=>{el.style.setProperty('--esp',e+'ms');t.effect.updateTiming({delay:e});t.currentTime=0;marca()};
t.onfinish=()=>{vai();zera()};
new IntersectionObserver(e=>{vis=e[0].isIntersecting;marca()},{threshold:.45}).observe(el);document.addEventListener('visibilitychange',marca);
return{folga(){zera(4400)},zera,segura(e){const s=v=>{h=v;marca()};e.addEventListener('pointerenter',v=>v.pointerType==='mouse'&&s(1));e.addEventListener('pointerleave',v=>v.pointerType==='mouse'&&s(0));
e.addEventListener('touchstart',()=>s(1),{passive:true});['touchend','touchcancel','focusout'].forEach(k=>e.addEventListener(k,()=>s(0)));e.addEventListener('focusin',v=>v.target.matches(':focus-visible')&&s(1))}}};

// pratos na correnteza
{const el=$('.pratos'),bs=$$('.escolhe button'),ba=$('.bacia'),no=$('.nome');let vez=-1,n=0;
const ims=bs.map(b=>{const m=new Image;m.alt=b.textContent;m.decoding='async';ba.append(m);return m});
const carrega=()=>ims.forEach((m,i)=>m.src||(m.src=`pratos/${bs[i].dataset.f}-${innerWidth<700?'m':'g'}.webp`));
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();carrega()}},{rootMargin:'150% 0px'}).observe(el);
const vai=async i=>{if(i===vez)return;const v=vez,eu=++n;vez=i;bs.forEach((b,k)=>b.ariaPressed=k===i);carrega();await ims[i].decode().catch(()=>{});if(eu!==n)return;
const entra=ims[i],W=ba.clientWidth;ims.forEach((m,k)=>k!==i&&k!==v&&m.classList.remove('vez'));entra.classList.add('vez');no.firstElementChild.textContent=bs[i].textContent;no.lastElementChild.textContent=bs[i].dataset.d;impulso+=.9;
if(K.calmo){v>=0&&ims[v].classList.remove('vez');return}
if(v>=0)ims[v].animate([{transform:'none'},{transform:`translate(${-W}px,-26px) rotate(-9deg)`}],{duration:1050,easing:'cubic-bezier(.6,0,.8,.4)'}).finished.then(()=>ims[v]!==ims[vez]&&ims[v].classList.remove('vez'));
entra.animate([{transform:`translate(${W}px,30px) rotate(10deg)`},{transform:'translate(-14px,-6px) rotate(-1.5deg)',offset:.8},{transform:'none'}],{duration:1500,delay:v<0?0:380,easing:mola,fill:'backwards'});
[...no.children].forEach((e,k)=>e.animate([{opacity:0,transform:'translateY(26px)'},{opacity:1,transform:'none'}],{duration:600,delay:420+k*80,easing:mola,fill:'backwards'}))};
const r=roda(el,4600,()=>vai((vez+1)%bs.length));bs.forEach((b,i)=>b.onclick=()=>{if(i===vez)return;vai(i);r.folga?.()});r.segura?.($('.escolhe'));
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();vai(0)}},{threshold:.3}).observe(el)}

// a chama vai e volta sozinha até alguém chegar; aí segue o mouse ou o dedo
{const P=$('.palco'),r=P.querySelector('input'),bs=[...P.querySelectorAll('button')];let[cru,mac]=P.querySelectorAll('img'),x=50,al=50,livre=!K.calmo,vis=0,raf=0,t0=0;
const g=t=>{raf=0;if(!vis)return;t0||=t;if(livre)al=50+34*Math.sin((t-t0)/1500);x+=(al-x)*(livre?.05:.16);P.style.setProperty('--x',x+'%');raf=requestAnimationFrame(g)};
const liga=()=>{raf||=requestAnimationFrame(g)};
new IntersectionObserver(e=>{vis=e[0].isIntersecting;vis&&liga()},{threshold:.1}).observe(P);
r.onfocus=()=>{livre=false};r.oninput=()=>{livre=false;al=+r.value;liga()};
P.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||e.target.closest('.tipos'))return;livre=false;al=e.clientX/P.clientWidth*100});
P.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!K.calmo){livre=true;t0=performance.now()-1500*Math.asin(Math.max(-1,Math.min(1,(x-50)/34)))}});
bs.forEach(b=>b.onclick=async()=>{bs.forEach(o=>o.ariaPressed=o===b);const n=[b.dataset.p,b.dataset.p+"-macaricado"];const novas=await Promise.all(n.map(async(u,k)=>{const m=new Image;m.sizes=cru.sizes;m.srcset=`pratos/${u}-m.webp 640w,pratos/${u}-g.webp 1500w`;m.alt=b.textContent+(k?' maçaricado':' cru');await m.decode().catch(()=>{});return m}));if(b.ariaPressed!=='true')return;cru.replaceWith(novas[0]);mac.replaceWith(novas[1]);[cru,mac]=novas;K.calmo||novas.forEach(m=>m.animate([{transform:'translateX(-46px) rotate(-3deg) scale(.95)'},{transform:'none'}],{duration:620,easing:mola}))})}

// cardápio
{const el=$('.cardapio'),C=$('.cats'),pil=$('.pil'),ft=$('.vista .foto'),fa=$('.fala'),uls=$$('.itens ul'),bs=[...C.querySelectorAll('button')];let cat=0,item=0,vez=0;
const corre=()=>{const b=bs[cat];pil.style.width=b.offsetWidth+'px';pil.style.transform=`translate(${b.offsetLeft}px,${b.offsetTop}px)`};
// a barrinha embaixo dos cartões diz quanto falta para o lado
const it=$('.itens'),trilho=()=>{const u=uls[cat],f=u.scrollWidth-u.clientWidth;it.classList.toggle('cabe',f<2);it.style.setProperty('--w',u.clientWidth/u.scrollWidth*100+'%');it.style.setProperty('--p',(f>0?Math.min(1,u.scrollLeft/f)*100:0)+'%')};it.addEventListener('scroll',trilho,{passive:true,capture:true});
const mostra=async(b,dir)=>{const n=++vez,im=new Image;$$('.itens [aria-pressed=true]').forEach(e=>e.ariaPressed=false);b.ariaPressed=true;
const u=b.closest('ul');if(u.scrollWidth>u.clientWidth){const l=[...u.children],k=l.indexOf(b.parentElement),v=+getComputedStyle(u).getPropertyValue('--n')||1;u.scrollTo({left:l[k-k%v].offsetLeft-l[0].offsetLeft,behavior:K.calmo?'auto':'smooth'})}
im.sizes='(max-width:900px) 100vw,52vw';im.srcset=`cardapio/${b.dataset.f}-m.webp 900w,cardapio/${b.dataset.f}-g.webp 1800w`;im.alt=b.querySelector('b').textContent;await im.decode().catch(()=>{});if(n!==vez)return;
const q=u.dataset.q,d=b.querySelector('.so').textContent;fa.firstElementChild.textContent=im.alt;fa.lastElementChild.textContent=q&&!/^\d/.test(d)?`${q}. ${d}`:d;
while(ft.children.length>1)ft.firstElementChild.remove();const v=ft.lastElementChild;ft.append(im);if(K.calmo)return v.remove();
v.animate([{transform:'none'},{transform:`translateX(${-dir*22}%)`}],{duration:800,easing:mola,fill:'forwards'});
im.animate([{clipPath:dir>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)',transform:`translateX(${dir*12}%)`},{clipPath:'inset(0)',transform:'none'}],{duration:800,easing:mola}).finished.then(()=>v.remove()).catch(()=>{});
[...fa.children].forEach((e,k)=>e.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:500,delay:k*60,easing:mola,fill:'backwards'}))};
const abre=k=>{const dir=k<cat?-1:1;cat=k;item=0;bs.forEach((b,i)=>b.ariaPressed=i===k);corre();uls.forEach((u,i)=>u.hidden=i!==k);uls[k].scrollLeft=0;trilho();
K.calmo||[...uls[k].children].forEach((l,i)=>l.animate([{opacity:0,transform:`translateX(${dir*40}px)`},{opacity:1,transform:'none'}],{duration:450,delay:i*32,easing:mola,fill:'backwards'}));
mostra(uls[k].querySelector('button'),dir)},pega=(i,d)=>{item=i;mostra(uls[cat].querySelectorAll('button')[i],d)};
const r=roda(el,3400,()=>item+1<uls[cat].children.length?pega(item+1,1):abre((cat+1)%bs.length));r.segura?.($('.lista'));
bs.forEach((b,k)=>b.onclick=()=>{if(k===cat)return;abre(k);r.folga?.()});
uls.forEach(u=>[...u.querySelectorAll('button')].forEach((b,i)=>b.onclick=()=>{if(i===item)return;pega(i,i<item?-1:1);r.folga?.()}));
const ajusta=()=>{corre();trilho()};document.fonts.ready.then(ajusta);addEventListener('resize',ajusta);ajusta()}

// combos
{const el=$('.combos'),bs=$$('.combo');let i=0;const vai=k=>{i=k;bs.forEach((b,j)=>b.ariaPressed=j===k)};
const r=roda(el,4200,()=>vai((i+1)%bs.length));bs.forEach((b,k)=>{b.onclick=()=>{if(k===i)return;vai(k);r.folga?.()};b.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse'||k===i)return;vai(k);r.zera?.()})});r.segura?.($('.fila'))}

// ensaio: na 1a vez a placa de vídeo para ~300 ms em canto arredondado e onda; desenha uma amostra de cada atrás do rio e tira
// a cópia já nasce com a foto pequena: clonar o elemento baixaria a grande na hora
{const d=document.createElement('div');d.className='ensaio itens dias passos';d.ariaHidden='true';d.inert=true;['.itens button','.dias .hoje','.passos li','.combo','.menu'].forEach(q=>{d.insertAdjacentHTML('beforeend',($(q)?.outerHTML||'').replace(/ (srcset|sizes|loading)="[^"]*"/g,'').replace(/ src="[^"]*"/g,' src="chama.webp"'))});
$('.palco1').prepend(d);const sai=()=>d.remove();setTimeout(sai,4000);if(scrollY>40||location.hash)sai();addEventListener('scroll',sai,{once:true})}

{const h=$('#entrega .hoje>span');if(h)h.textContent='Hoje'}
// gaveta: fecha no X, fora dela, no Esc, ao escolher e no Voltar do celular (que sem o passo no histórico sairia do site)
{const g=$('.gaveta');let vai='';$('.abre-menu').onclick=()=>{vai='';g.showModal();history.pushState({menu:1},'')};
g.onclick=e=>{const a=e.target.closest('a');if(a?.hash){e.preventDefault();vai=a.hash}if(e.target===g||e.target.closest('.fecha')||a?.hash)g.close()};
g.onclose=()=>{if(vai)location.replace(vai);else if(history.state?.menu)history.back()};
addEventListener('popstate',()=>{if(g.open)g.close()})}

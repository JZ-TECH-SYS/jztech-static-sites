relogio([[660,1380],[660,1320],[660,1320],[660,1320],[660,1320],[660,1320],[660,1320]]);
const tela=()=>deitado.matches?'pc':'cel',poeAto=(e,v,s)=>{e.style.opacity=v;e.style.transform=`translateY(${s}px)`;e.style.visibility=v<.02?'hidden':'visible'};
// abertura: do giro do sorvete ate a lua da marca
const f1=filme(q('#filme'),()=>`img/filme-${tela()}.mp4`),[a1,a2,a3,af1]=qa('.abre .ato'),abre=q('.abre');f1.liga();
parte(abre,'preso',(p,o)=>{if(!pode()){f1.vai(1,o);return}f1.vai(p/.93,o);
  const s=macio(faixa(p,.05,.17));poeAto(a1,1-s,-80*s);
  const m=macio(faixa(p,.24,.32))*(1-macio(faixa(p,.42,.49)));poeAto(a2,m,50*(1-2*faixa(p,.24,.49)));
  const n=macio(faixa(p,.53,.6))*(1-macio(faixa(p,.68,.75)));poeAto(a3,n,50*(1-2*faixa(p,.53,.75)));
  const g=p>.84;af1.classList.toggle('on',g);af1.style.opacity=1;af1.style.visibility=p>.8?'visible':'hidden';topo.classList.toggle('logo-grande',g);q('.veu').style.opacity=faixa(p,.86,1)},{t:110});
entrada(calmo?0:pintou(q('#filme')));
// caldas escorrem conforme a parte entra; os morros andam mais devagar que a pagina
qa('.calda').forEach(c=>parte(c.parentNode,'passa',(p,o)=>{c.style.transform=`scaleY(${(.3+.7*macio(lim(p*(o.h+vh)/(vh*.85)))).toFixed(4)})`},{t:140}));
const m1=q('.mundo .morros');parte(q('.mundo'),'passa',p=>{m1.style.transform=`translate3d(0,${((p-.5)*-9).toFixed(2)}%,0)`});
const volta=(v,n)=>((v%n)+n+n/2|0)%n-(n/2|0);
// misto: as duas rodas de sabor descem juntas e cada lado enche de cor
const mi=q('.misto'),cone=q('.gira'),LADO={};let bal=1;
for(const l of'ab'){const u=q('.roda-'+l),it=qa('li',u);LADO[l]={u,it,b:it.map(e=>e.firstChild),i:it.findIndex(e=>e.firstChild.dataset.k===u.dataset.ini),cam:q('.cam-'+l),me:q('.meio-'+l)}}
function poeRoda(o){const n=o.it.length;o.it.forEach((e,k)=>{const d=volta(k-o.i,n),a=Math.abs(d);e.style.setProperty('--d',d);e.className=a<3?'v'+a:'';o.b[k].setAttribute('aria-pressed',!a);o.b[k].tabIndex=a<3?0:-1})}
function sabor(l,i,anima){const o=LADO[l];o.i=(i+o.it.length)%o.it.length;poeRoda(o);const {k,c,t}=o.b[o.i].dataset,v=o.quer=k,im=new Image(760,1160);im.src=`img/misto-${k}.webp`;im.alt='';
  im.decode().catch(()=>{}).then(()=>{if(o.quer!==v)return;const velhas=[...o.cam.children];o.cam.append(im);const tira=()=>velhas.forEach(x=>x.remove());setTimeout(()=>o.u.style.color=t,anima?240:0);if(!anima){o.me.style.backgroundColor=c;return tira()}
    im.animate([{opacity:0},{opacity:1}],{duration:520,easing:'ease-out'}).finished.then(tira,()=>{});const f=document.createElement('i');f.style.background=c;o.me.append(f);
    f.animate([{transform:'translateY(-101%)'},{transform:'none'}],{duration:950,easing:'cubic-bezier(.77,0,.175,1)'}).finished.then(()=>{if(o.quer===v)o.me.style.backgroundColor=c;f.remove()},()=>{})})}
function balanca(){if(calmo)return;bal=-bal;cone.animate([{transform:'rotate(0)'},{transform:`rotate(${2.6*bal}deg)`,offset:.4},{transform:'rotate(0)'}],{duration:1100,easing:'cubic-bezier(.45,0,.55,1)'})}
poeRoda(LADO.a);poeRoda(LADO.b);new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();sabor('a',LADO.a.i);sabor('b',LADO.b.i);LADO.a.b.forEach(b=>foto(`img/misto-${b.dataset.k}.webp`))}},{rootMargin:'150% 0px'}).observe(mi);
const seguraM=ritmo(mi,()=>{sabor('a',LADO.a.i-1,1);sabor('b',LADO.b.i-1,1);balanca()});
for(const l of'ab')LADO[l].b.forEach((b,i)=>b.addEventListener('click',()=>{seguraM();if(i!==LADO[l].i){sabor(l,i,!calmo);balanca()}}));
// freezer passa de lado
// deitado, a camera vai pela fila de cima, desce e volta pela de baixo; em pe, so anda de lado
const fz=q('.freezer');let corre=0,desceFz=0;parte(q('.massa'),'preso',p=>{const d=deitado.matches,x=d?macio(faixa(p,.02,.42))-macio(faixa(p,.56,.96)):p,yy=d?macio(faixa(p,.4,.58)):0;fz.style.transform=pode()?`translate3d(${(-x*corre).toFixed(1)}px,${(-yy*desceFz).toFixed(1)}px,0)`:''},{t:120});
const medeFz=()=>{corre=Math.max(0,fz.offsetWidth-innerWidth);desceFz=Math.max(0,fz.offsetTop+fz.offsetHeight-innerHeight)};addEventListener('resize',medeFz);q('img',fz).addEventListener('load',medeFz);medeFz();
// no toque, a cuba salta tambem
qa('li',fz).forEach(e=>e.addEventListener('click',()=>{if(matchMedia('(hover:hover)').matches)return;const on=e.classList.contains('toque');qa('.toque',fz).forEach(x=>x.classList.remove('toque'));e.classList.toggle('toque',!on)}));
// frutas caem atras dos picoles
const CAI=qa('.cai').map(e=>({e,r:e.dataset.r.split(',').map(Number)})),sp=q('.picoles');
parte(sp,'passa',(p,o)=>{const L=innerWidth;CAI.forEach(({e,r},i)=>{e.style.transform=`translate3d(${(r[0]*L/100-(r[0]>50?90:30)).toFixed(1)}px,${(o.h*(.26+p*(.56+.12*(i%3)))+r[1]).toFixed(1)}px,0) rotate(${(p*r[2]+r[3]).toFixed(1)}deg)`})},{t:150});
// picoles: roda sem fim com uma posicao so. Todos seguem ela, entao trocar depressa nunca deixa um buraco
const perde=(d,n)=>d-Math.round(d/n)*n;
const tr=q('.trilho'),ps=[...tr.children],bp=ps.map(e=>e.firstChild),nome=q('.pic-nome'),abas=qa('.pic-abas button'),N=ps.length;let meio=-1,pos=1,alvoP=1,vel=0,cadencia=0,tAnt=0,cabe=4,pega=null,ultP=0;
const medeP=()=>{cabe=Math.min(N/2-1,innerWidth/2/Math.max(1,ps[0].offsetWidth*1.02)+.7);poeP()};
function poeP(){ps.forEach((e,k)=>{const d=perde(k-pos,N),a=Math.abs(d),ve=a<cabe;if(ve||e.ve!==false){e.classList.toggle('ve',ve);e.ve=ve}if(ve){e.style.transform=`translate3d(${(d*102).toFixed(2)}%,0,0)`;const c=macio(lim(1-a));bp[k].style.transform=`translateY(${((1-c)*9).toFixed(2)}%) scale(${(.72+.28*c).toFixed(4)}) rotate(${((1-c)*lim(d,-3,3)*2.2).toFixed(2)}deg)`}})}
function marcaP(i,anima){const n=((i%N)+N)%N;if(n===meio)return;meio=n;ps.forEach((e,k)=>{e.classList.toggle('meio-p',k===n);bp[k].tabIndex=Math.abs(perde(k-n,N))<3?0:-1});
  const d=ps[n].dataset;sp.style.setProperty('--cor',d.c);abas.forEach(b=>b.setAttribute('aria-pressed',b.dataset.g===d.g));const v=[...nome.children],s=document.createElement('span');s.textContent=d.n;nome.append(s);
  const ag=performance.now(),veloz=ag-ultP<420;ultP=ag;if(!anima||calmo||veloz){v.forEach(x=>x.remove());return}v.slice(0,-1).forEach(x=>x.remove());v.slice(-1).forEach(x=>x.animate([{opacity:getComputedStyle(x).opacity},{opacity:0,transform:'translateX(-5%)'}],{duration:200,fill:'forwards',easing:'ease-out'}).finished.then(()=>x.remove(),()=>x.remove()));s.animate([{opacity:0,transform:'translateX(6%)'},{opacity:1,transform:'none'}],{duration:480,delay:120,fill:'backwards',easing:SAI})}
function andaP(t){let dt=Math.min(.05,(t-(tAnt||t-16))/1000);tAnt=t;if(!pega){for(;dt>0;dt-=.008){const h=Math.min(dt,.008);vel+=(49*(alvoP-pos)-14*vel)*h;pos+=vel*h}if(Math.abs(alvoP-pos)<.001&&Math.abs(vel)<.01){pos=alvoP=((alvoP%N)+N)%N;vel=0;poeP();cadencia=tAnt=0;return}}poeP();cadencia=requestAnimationFrame(andaP)}
const rodaP=()=>{cadencia||=requestAnimationFrame(andaP)};
function picole(i,anima){alvoP=i;marcaP(i,anima);if(!anima||calmo){pos=i;vel=0;poeP()}else rodaP()}
const perto=i=>alvoP+perde(i-alvoP,N),seguraP=ritmo(sp,()=>{if(!pega)picole(alvoP+1,1)});
medeP();addEventListener('resize',medeP);picole(1);
bp.forEach((b,i)=>b.addEventListener('click',()=>{seguraP();if(i!==meio)picole(perto(i),1)}));abas.forEach(b=>b.addEventListener('click',()=>{seguraP();picole(perto(ps.findIndex(e=>e.dataset.g===b.dataset.g)),1)}));
tr.addEventListener('pointerdown',e=>{if(!e.button&&!pega)pega={id:e.pointerId,x:e.clientX,x0:e.clientX,t:e.timeStamp,v:0,foi:false,larg:ps[0].offsetWidth*1.02}});
addEventListener('pointermove',e=>{if(!pega||e.pointerId!==pega.id)return;if(!pega.foi){if(Math.abs(e.clientX-pega.x0)<7)return;pega.foi=true;tr.setPointerCapture(e.pointerId);vel=0;pega.x=e.clientX;return}const d=(e.clientX-pega.x)/pega.larg;pega.v=pega.v*.5-d/Math.max(.004,(e.timeStamp-pega.t)/1000)*.5;pega.x=e.clientX;pega.t=e.timeStamp;pos-=d;alvoP=Math.round(pos);marcaP(alvoP,1);rodaP()});
const largaP=e=>{if(!pega||e.pointerId!==pega.id)return;const p=pega;pega=null;if(!p.foi)return;seguraP();vel=e.timeStamp-p.t>90?0:lim(p.v,-14,14);picole(Math.round(pos+vel*.16),1);tr.addEventListener('click',x=>{x.stopPropagation();x.preventDefault()},{capture:true,once:true});setTimeout(()=>tr.dispatchEvent(new Event('click')),0)};['pointerup','pointercancel'].forEach(n=>addEventListener(n,largaP));
tr.addEventListener('dragstart',e=>e.preventDefault());tr.addEventListener('keydown',e=>{const v={ArrowRight:1,ArrowLeft:-1}[e.key];if(v){e.preventDefault();seguraP();picole(alvoP+v,1);ps[meio].firstChild.focus({preventScroll:true})}});
// acai: cada camada chega com a rolagem
const f2=filme(q('#copo'),()=>`img/acai-${tela()}.mp4`),cs=qa('.camadas li'),EN=[0,.09,.23,.60,.71,.82],af=q('.acai-fim');
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();f2.liga()}},{rootMargin:'250% 0px'}).observe(q('.acai'));
parte(q('.acai'),'preso',(p,o)=>{const u=lim(p/.9),tudo=!pode();f2.vai(tudo?1:u,o);let at=-1;cs.forEach((e,i)=>{const k=tudo||u>=EN[i]+.03;e.classList.toggle('on',k);if(k)at=i});cs.forEach((e,i)=>e.classList.toggle('vez',i===at));af.classList.toggle('on',tudo||p>.86)},{t:110});
// anoitece: a luz muda na mesma paisagem e a lua sobe atras dos morros
const no=q('.noite-s'),cn=q('.ceu-n'),es=q('.estrelas'),l3=q('.lua3d'),mn=q('.m-n',no),ch=q('.chega'),vt=q('.visite-tx'),br=q('.breu');
parte(no,'preso',p=>{if(!pode())return;const k=macio(faixa(p,.22,.66));cn.style.opacity=mn.style.opacity=k;es.style.opacity=macio(faixa(p,.45,.7));l3.style.transform=`translate3d(0,${((1-macio(faixa(p,.1,.72)))*62).toFixed(2)}vh,0)`;
  const s=macio(faixa(p,.26,.4));poeAto(ch,1-s,-50*s);const g=macio(faixa(p,.56,.7));poeAto(vt,g,36*(1-g));br.style.opacity=faixa(p,.7,1)},{t:130});
mural(q('.parede'));
qa('[data-dias]').forEach(e=>{const f=()=>e.classList.toggle('hoje',e.dataset.dias.split(',').includes(String(agora()[0])));f();setInterval(f,30000)});
// leque: o picole da pergunta aberta sai na frente
const lq=qa('.leque i');duv.forEach((d,i)=>q('summary',d).addEventListener('click',()=>lq.forEach((e,k)=>e.classList.toggle('on',k===i%6&&d.classList.contains('on')))));new IntersectionObserver(e=>e[0].isIntersecting&&!aquecendo&&q('.leque').classList.add('aberta'),{threshold:.4}).observe(q('.leque'));

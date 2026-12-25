const MARCA={horas:[[660,1380],[660,1320],[660,1320],[660,1320],[660,1320],[660,1320],[660,1320]]};
const r=document.documentElement,q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
const a=q('.abre'),calmo=matchMedia('(prefers-reduced-motion:reduce)'),deitado=matchMedia('(min-aspect-ratio:1/1)');
const parado=calmo.matches;let abrindo=r.classList.contains('com-abre');
const nome=()=>deitado.matches?'pc':'cel';
qa('.placa').forEach((e,i)=>e.style.setProperty('--n',i));
qa('.miolo').forEach(e=>{const l=document.createElement('i');l.className='luz';e.prepend(l)});
// as pecas entram em cena depois da abertura, ja baixadas e abertas, em cima da foto igual
const foto=u=>{const i=new Image();i.src=u;return i.decode().catch(()=>{})};
function aquece(){if(parado)return;const us=[...new Set(qa('.pecas i').map(i=>getComputedStyle(i).backgroundImage.slice(5,-2)))];const n=nome();Promise.all(us.map(foto)).then(()=>{if(n===nome())r.classList.add('tem-pecas')})}
const peca=p=>q('.peca[data-p='+p+']');
qa('.pl').forEach(l=>{const c=peca(l.dataset.p).classList,sobe=()=>c.add('sobe'),desce=()=>c.remove('sobe');
  l.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')sobe()});l.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')desce()});
  l.addEventListener('focus',()=>{if(l.matches(':focus-visible'))sobe()});l.addEventListener('blur',desce);
  l.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){sobe();setTimeout(desce,420)}})});
// a casquinha ginga e solta uns confeitos
const cone=q('.cone');if(cone){const pc=peca('k');pc.addEventListener('animationend',()=>pc.classList.remove('gira'));
  const ginga=()=>{if(parado||abrindo||pc.classList.contains('gira'))return;pc.classList.add('gira');
    for(let i=0;i<9;i++){const e=new Image(),s=(k,v)=>e.style.setProperty(k,v);e.src='conf-'+(i%4+1)+'.webp';e.alt='';e.className='solto';s('left',30+i*17%42+'%');s('top',8+i*13%34+'%');s('--x','calc(var(--u)*'+((i%2?1:-1)*(22+i*11%34))+')');s('--y','calc(var(--u)*'+(16+i*7%26)+')');s('--g',(i%2?1:-1)*(180+i*40)+'deg');s('animation-delay',i*35+'ms');cone.append(e);e.addEventListener('animationend',()=>e.remove())}};
  cone.addEventListener('pointerenter',ginga);cone.addEventListener('pointerdown',ginga)}
// entrada: a placa da marca na frente da cortina, a cortina abre e o video monta a cena; toque, rolagem ou tecla pulam; se falhar, a pagina aparece direto
const gestos=['pointerdown','wheel','touchmove','keydown'];let espera;
// segundo do video em que a placa de cada texto assenta
const HORA={logo:.7,sub:1,sem:1.25,hora:1.9,quadrinho:1.6,pa:2.4,pb:2.6,pc:2.77,pd:2.93,pm:3.13,ps:3.3,pz:3.43};
const fila=qa('.vem').map(e=>[e,HORA[Object.keys(HORA).find(k=>e.classList.contains(k))]??3.4]);
// o video roda 1,2 vez mais rapido que os 30 quadros da cena
function compasso(){if(!abrindo)return;fila.forEach(([e,t])=>{if(a.currentTime*1.2>=t)e.classList.add('ja')});requestAnimationFrame(compasso)}
// so comeca quando a tela ja pinta sem engasgar (5 quadros seguidos rapidos), ou depois de 1,5 s
function liso(f){let t0=performance.now(),t=t0,n=0;const v=()=>{const g=performance.now();n=g-t<45?n+1:0;t=g;n>=5||g-t0>1500?f():requestAnimationFrame(v)};requestAnimationFrame(v)}
function desce(){if(!abrindo)return;r.classList.add('desce');
  q('.marca').addEventListener('animationend',()=>{if(!abrindo)return;r.classList.add('abre-ja');clearTimeout(espera);espera=setTimeout(fim,7000);setTimeout(()=>{if(abrindo){a.play().catch(fim);compasso()}},200)},{once:true})}
function fim(){if(!abrindo)return;abrindo=false;clearTimeout(espera);gestos.forEach(g=>removeEventListener(g,fim));r.classList.remove('aquece');r.classList.add('abre-ja');
  fila.filter(([e])=>!e.classList.contains('ja')).forEach(([e],i)=>setTimeout(()=>e.classList.add('ja'),i*60));a.style.opacity=0;
  setTimeout(()=>{r.classList.remove('com-abre','desce','abre-ja');a.removeAttribute('src');a.remove();q('.entrada').remove()},1700);setTimeout(aquece,600)}
if(abrindo){gestos.forEach(g=>addEventListener(g,fim,{passive:true}));espera=setTimeout(fim,7000);
  a.addEventListener('ended',fim);a.addEventListener('error',fim);
  a.poster='abre-'+nome()+'.webp';a.src='abre-'+nome()+'.mp4';
  foto(nome()+'.webp');
  Promise.race([Promise.all([foto('cortina.webp'),foto('placa.webp'),document.fonts.ready]),new Promise(k=>setTimeout(k,2500))]).then(()=>{if(!abrindo)return;r.classList.remove('aquece');liso(desce)})}else{a.remove();q('.entrada').remove();setTimeout(aquece,900)}
deitado.addEventListener('change',()=>{fim();r.classList.remove('tem-pecas');aquece()});
qa('.cai img').forEach((e,i)=>{const s=(k,x)=>e.style.setProperty(k,x);s('--x',(i%2?80+i*7%17:1+i*5%16)+'%');s('--t',12+i%3*4+'px');s('--d',9+i*1.7%6+'s');s('--e',-i*2.3+'s');s('--v',(i%2?-1:1)*(20+i*9%50)+'px');s('--g',(i%2?-1:1)*(300+i*70)+'deg')});
// aberto agora, pela hora de Brasilia
const H=MARCA.horas,D=['domingo','segunda','terça','quarta','quinta','sexta','sábado'],hh=m=>m===1440?'meia-noite':(m/60|0)+'h'+(m%60?String(m%60).padStart(2,'0'):'');
function aberto(agora=new Date()){const p={};new Intl.DateTimeFormat('en-US',{timeZone:'America/Sao_Paulo',weekday:'short',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(agora).forEach(x=>p[x.type]=x.value);
  const d=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),m=+p.hour*60+ +p.minute,h=H[d];let t,e;const v=()=>{let n=1;while(!H[(d+n)%7])n++;return (n===1?'amanhã':D[(d+n)%7])+' às '+hh(H[(d+n)%7][0])};
  if(h&&m>=h[0]&&m<h[1]){t='Aberto agora';e='até '+hh(h[1])}else if(h&&m<h[0]){t='Abre hoje às '+hh(h[0]);e='até '+hh(h[1])}else{t=h?'Fechado agora':'Fechado hoje';e='abre '+v()}
  q('[data-aberto]').textContent=t;q('[data-ate]').textContent=e;r.classList.toggle('fechado',t!=='Aberto agora');return t+' '+e}
aberto();setInterval(aberto,60000,undefined);

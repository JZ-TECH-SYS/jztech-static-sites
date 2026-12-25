window.ligou=true; const R=document.documentElement,q=(s,e=document)=>e.querySelector(s),qa=(s,e=document)=>[...e.querySelectorAll(s)];
const calmo=R.classList.contains('calmo'),deitado=matchMedia('(min-aspect-ratio:1/1)'),lado=()=>deitado.matches?'pc':'cel';
const meio=(a,b,c)=>Math.min(Math.max(a,b),c);

// ---------- a lista da festa: um lugar so guarda o que foi escolhido; todos os botoes leem daqui
const tem=new Set(),extra=new Set();let festa='aniversario';
const TIPO={aniversario:'Aniversário',casamento:'Casamento',confra:'Confraternização'};
const lista=()=>[...qa('.br').filter(b=>tem.has(b.dataset.q)).map(b=>b.dataset.nome),...extra];
function recado(){const f=q('.pede'),l=lista(),d=f.data.value,c=f.cidade.value.trim(),t=['Oi, Brinkale! Vim pelo site e quero um orçamento.'];
  if(festa)t.push('Festa: '+TIPO[festa]);if(l.length)t.push('Brinquedos: '+l.join(', '));if(d)t.push('Dia: '+d.split('-').reverse().join('/'));if(c)t.push('Cidade: '+c);
  return 'https://wa.me/5544988268434?text='+encodeURIComponent(t.join('\n'))}
function mostra(){
  qa('[data-q]').forEach(b=>b.setAttribute('aria-pressed',tem.has(b.dataset.q)));
  qa('.m.b').forEach(m=>{const s=tem.has(m.dataset.m),era=m.classList.contains('on');if(s&&!era){m.classList.remove('sai');m.classList.add('on')}else if(!s&&era){m.classList.remove('on');m.classList.add('sai')}q(`.m-${m.dataset.m}s`).classList.toggle('on',s)});
  const l=lista(),n=l.length,c=q('.conta');c.hidden=!n;c.textContent=n;
  qa('.quero').forEach(b=>{const t=tem.has(b.dataset.q)?'Está na festa':'Quero na festa';q('span',b).textContent=t;b.setAttribute('aria-label',t+': '+q('h3',b.parentNode).textContent)});
  const r=q('.resumo'),f=document.createElement('b');f.textContent=n?(n>1?n+' brinquedos na sua festa':'1 brinquedo na sua festa'):'O quintal está esperando';r.replaceChildren(f,n?l.join(', '):'Toque em um brinquedo e ele cai no gramado.');
  qa('[data-zap]').forEach(a=>a.href=recado());
}
qa('[data-q]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.q,poe=!tem.has(k);poe?tem.add(k):tem.delete(k);if(poe&&b.classList.contains('quero'))voa(k,b);mostra()}));
// o brinquedo escolhido voa da vitrine para o botao do topo
function voa(k,de){if(calmo)return;const alvo=q('.tmonte'),a=de.getBoundingClientRect(),b=alvo.getBoundingClientRect(),i=new Image(),t=110;i.src=q(`.br[data-q=${k}] img`).src;i.alt='';i.className='voa';i.style.cssText=`width:${t}px;height:${t}px;left:${a.left+a.width/2-t/2}px;top:${a.top-t*.7}px`;document.body.append(i);
  const x=b.left+b.width/2-a.left-a.width/2,y=b.top+b.height/2-a.top+t*.2;
  i.animate([{transform:'scale(.6)',opacity:0},{transform:'translateY(-34px) scale(1.15)',opacity:1,offset:.28,easing:'cubic-bezier(.6,0,.3,1)'},{transform:`translate(${x}px,${y}px) scale(.25)`,opacity:1}],{duration:850,easing:'ease-out'}).onfinish=()=>{i.remove();alvo.animate([{scale:'1'},{scale:'1.12 .9',offset:.25},{scale:'.97 1.08',offset:.55},{scale:'1'}],{duration:520,easing:'ease-out'})}}
qa('.ex').forEach(b=>b.addEventListener('click',()=>{const n=b.dataset.nome,s=!extra.has(n);s?extra.add(n):extra.delete(n);b.setAttribute('aria-pressed',s);mostra()}));
const marcaTipo=()=>{const b=q('[data-f][aria-pressed=true]'),i=q('.tipos>i');i.style.width=b.offsetWidth+'px';i.style.translate=b.offsetLeft+'px '+(b.offsetTop+b.offsetHeight-5)+'px'};
qa('[data-f]').forEach(b=>b.addEventListener('click',()=>{festa=b.dataset.f;q('.monte').dataset.festa=festa;qa('[data-f]').forEach(x=>x.setAttribute('aria-pressed',x===b));marcaTipo();mostra()}));
marcaTipo();addEventListener('resize',marcaTipo);document.fonts.ready.then(marcaTipo);
q('.pede').addEventListener('input',mostra);q('.pede').addEventListener('submit',e=>{e.preventDefault();window.open(recado(),'_blank','noopener');const t=q('[type=submit] span',e.target);t.textContent='Abrindo o WhatsApp';setTimeout(()=>{t.textContent='Pedir orçamento'},2600)});
// ---------- calendario da casa: abre para baixo, dias passados nao servem, setas do teclado andam nos dias
{const campo=q('.dia'),nat=q('input',campo),dois=n=>String(n).padStart(2,'0'),iso=d=>`${d.getFullYear()}-${dois(d.getMonth()+1)}-${dois(d.getDate())}`,hoje=new Date();hoje.setHours(12,0,0,0);
const div=document.createElement('div');div.className='campo dia';div.innerHTML='<span id="rot-dia">Dia da festa</span><button type="button" class="abre-dia vago" id="abre-dia" aria-labelledby="rot-dia abre-dia" aria-haspopup="dialog" aria-expanded="false">Escolha o dia</button><input type="hidden" name="data"><div class="agenda" role="dialog" aria-label="Escolha o dia da festa"><div class="mes"><button type="button" aria-label="Mês anterior"><svg aria-hidden="true"><use href="#desce"/></svg></button><strong aria-live="polite"></strong><button type="button" aria-label="Próximo mês"><svg aria-hidden="true"><use href="#desce"/></svg></button></div><table><thead><tr>'+[['D','domingo'],['S','segunda'],['T','terça'],['Q','quarta'],['Q','quinta'],['S','sexta'],['S','sábado']].map(([a,b])=>`<th scope="col" abbr="${b}">${a}</th>`).join('')+'</tr></thead><tbody></tbody></table></div>';
campo.replaceWith(div);const ab=q('.abre-dia',div),ag=q('.agenda',div),val=q('input',div),[ant,prox]=qa('.mes button',div),corpo=q('tbody',div);let foco=new Date(hoje);
const pinta=()=>{const y=foco.getFullYear(),m=foco.getMonth(),ini=new Date(y,m,1).getDay(),n=new Date(y,m+1,0).getDate();const nome=foco.toLocaleDateString('pt-BR',{month:'long'});q('strong',div).textContent=nome[0].toUpperCase()+nome.slice(1)+' '+y;
  ant.disabled=y===hoje.getFullYear()&&m===hoje.getMonth();corpo.replaceChildren();let tr;for(let c=0;c<ini+n;c++){if(c%7===0)corpo.append(tr=document.createElement('tr'));const td=document.createElement('td');tr.append(td);if(c<ini)continue;
    const d=new Date(y,m,c-ini+1,12),b=document.createElement('button');b.type='button';b.textContent=d.getDate();b.dataset.d=iso(d);b.disabled=d<hoje;b.tabIndex=iso(d)===iso(foco)?0:-1;b.setAttribute('aria-label',d.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}));b.setAttribute('aria-pressed',b.dataset.d===val.value);if(iso(d)===iso(hoje))b.className='hoje';td.append(b)}};
const abre=(s,volta)=>{ab.setAttribute('aria-expanded',s);ag.classList.toggle('aberta',s);if(s){foco=val.value?new Date(val.value+'T12:00'):new Date(hoje);pinta();setTimeout(()=>{q('[tabindex="0"]',corpo)?.focus({preventScroll:true});ag.scrollIntoView({block:'nearest',behavior:calmo?'auto':'smooth'})},60)}else if(volta)ab.focus()};
const mes=k=>{foco=new Date(foco.getFullYear(),foco.getMonth()+k,1,12);if(foco<hoje)foco=new Date(hoje);pinta()};
ab.addEventListener('click',()=>abre(ab.getAttribute('aria-expanded')!=='true'));ant.addEventListener('click',()=>mes(-1));prox.addEventListener('click',()=>mes(1));
corpo.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;val.value=b.dataset.d;ab.classList.remove('vago');ab.textContent=new Date(b.dataset.d+'T12:00').toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric'});abre(false,true);mostra()});
ag.addEventListener('keydown',e=>{if(e.key==='Escape')return abre(false,true);const k={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];if(!k||!e.target.dataset.d)return;e.preventDefault();const d=new Date(foco);d.setDate(d.getDate()+k);if(d<hoje)return;foco=d;pinta();q('[tabindex="0"]',corpo).focus()});
document.addEventListener('pointerdown',e=>{if(!div.contains(e.target)&&ag.classList.contains('aberta'))abre(false)});div.addEventListener('focusout',e=>{if(e.relatedTarget&&!div.contains(e.relatedTarget))abre(false)})}
mostra();

// ---------- filme preso a rolagem: para a frente ele toca de verdade, na velocidade da rolagem; para tras procura o quadro
const segue=(v,alvo)=>{if(v.readyState<2)return;const t=v.currentTime,d=alvo-t;
  if(d>.03){v.playbackRate=meio(.25,d*6,8);if(v.paused)v.play().catch(()=>{})}
  else{if(!v.paused)v.pause();if(d<-.03&&!v.seeking)v.currentTime=Math.max(alvo,t+d*.45)}};
// cobre=1: a parte seguinte sobe por cima; coberta por inteiro, a cena para de ser desenhada (travava a rolagem no celular)
// chama passo(p) a cada quadro enquanto a parte esta na tela. p: 0 quando ela gruda no alto, 1 quando solta (negativo = ainda chegando)
const presa=(s,passo,sai,cobre=0)=>{let vivo=false;const roda=()=>{if(!vivo)return;const b=s.getBoundingClientRect();if(cobre)s.firstElementChild.style.visibility=b.bottom<innerHeight-60?'hidden':'';passo(-b.top/(b.height-innerHeight*(1+cobre)),b);requestAnimationFrame(roda)};
  new IntersectionObserver(l=>{const v=l.at(-1).isIntersecting;if(v&&!vivo){vivo=true;requestAnimationFrame(roda)}else if(!v){vivo=false;sai()}},{rootMargin:'15% 0px'}).observe(s)};

// ---------- abertura: a parede de bolinhas da bio estoura, a festa enche sozinha (0 a T0) e o resto desce com a rolagem
const hero=q('.hero'),filme=q('.filme'),T0=86/30,T1=264.5/30;let abrindo=R.classList.contains('abrindo'),guarda,ensaio=false;
function abriu(){if(!abrindo)return;abrindo=false;filme.style.rotate='';hero.classList.remove('canto');clearTimeout(guarda);R.classList.remove('abrindo','corta','espera');q('.forno')?.remove();if(!q('.capa.abre'))q('.capa')?.remove()}
if(!calmo){
  let intro=abrindo;filme.src=`hero-${lado()}.mp4`;
  // o quadro 0 e a parede de bolinhas: o filme so aparece quando o quadro da festa foi pintado; ate la fica a foto igual a ele
  const naFesta=()=>{filme.style.opacity=0;const olha=(_,m)=>{if(m.mediaTime>T0-.1)filme.style.opacity='';else filme.requestVideoFrameCallback(olha)},vaiLa=()=>{filme.currentTime=T0};
    if(filme.requestVideoFrameCallback)filme.requestVideoFrameCallback(olha);else filme.addEventListener('seeked',()=>{filme.style.opacity=''},{once:true});
    filme.readyState?vaiLa():filme.addEventListener('loadedmetadata',vaiLa,{once:true})};
  if(abrindo){
    history.scrollRestoration='manual';scrollTo(0,0);guarda=setTimeout(()=>{if(!R.classList.contains('espera'))return abriu();ensaio=false;filme.style.rotate='';hero.classList.remove('canto');filme.currentTime=0;R.classList.add('abrindo');vai();guarda=setTimeout(abriu,6000)},9000);filme.addEventListener('error',abriu);
    const forno=document.createElement('div');let bons=0,ant=0,t0=0,fase=0;forno.className='forno';forno.setAttribute('aria-hidden','true');forno.inert=true;
    const capa=q('.capa');
    const marca=q(':scope>img',capa),flutua=marca.animate([{transform:'translateY(-7px) rotate(-1.2deg)'},{transform:'translateY(7px) rotate(1.2deg)'}],{duration:900,delay:-450,iterations:Infinity,direction:'alternate',easing:'ease-in-out'});
    let veio=false;try{veio=localStorage.brinkale==='3'}catch{}
    R.classList.add('espera');if(!veio)capa.append(forno);
    // amostras: cada tamanho de sombra e um quadrado de cor lisa torto, que so apareceriam pela primeira vez no meio da rolagem
    const amostra=document.createElement('div');amostra.className='amostra';amostra.innerHTML='<i></i>'+'<img src="logo.webp" alt="">'.repeat(7);qa('img',amostra).forEach((m,i)=>m.style.filter=`drop-shadow(0 6px ${[4,6,7,8,9,12,16][i]}px #0005)`);forno.append(amostra);
    // copia de cada parte da pagina (sem comando nenhum) passa atras da cortina, uma por vez: a placa de video se prepara aqui e nao no meio da rolagem
    const partes=['.vitrine .fixa','.fute','.passos .fixa','.monte','.quem','.duvidas','.noite'].map(s=>{const c=q(s).cloneNode(true),d=document.createElement('div');d.className='parte';qa('video:not(.donos)',c).forEach(v=>v.remove());qa('[id]',c).forEach(x=>x.removeAttribute('id'));qa('img',c).forEach(i=>i.loading='eager');c.removeAttribute('id');d.append(c);return d});let np=0,qp=0;
    // a logo pula da parede para o canto da pagina
    const vai=()=>{if(!abrindo)return;performance.mark('abriu');try{localStorage.brinkale='3'}catch{}R.classList.remove('espera','corta');filme.playbackRate=1;
      filme.play().then(()=>{capa.classList.add('abre');flutua.cancel();const a=marca.getBoundingClientRect(),b=q('.marca img').getBoundingClientRect(),k=b.width/a.width,x=b.left+b.width/2-a.left-a.width/2,y=b.top+b.height/2-a.top-a.height/2;
        marca.animate([{transform:'none',easing:'ease-out'},{transform:'scale(1.07,.9)',offset:.12,easing:'ease-out'},{transform:'translateY(-6%) scale(1.05)',offset:.34,easing:'cubic-bezier(.6,0,.2,1)'},{transform:`translate(${x}px,${y}px) scale(${k})`}],{duration:1500,fill:'forwards'}).onfinish=()=>{R.classList.add('pousou');capa.remove()}}).catch(()=>{intro=false;abriu();capa.remove()})};
    // internet lenta: aos 4,5 s sem o filme pronto, a pagina abre direto na foto da festa
    const foto=new Image();let temFoto=false;const desiste=()=>{intro=false;filme.pause();naFesta();capa.classList.add('abre');marca.animate([{opacity:1},{opacity:0}],{duration:160,fill:'forwards'});R.classList.add('pousou');abriu();setTimeout(()=>capa.remove(),260)};
    const lisa=t=>{if(!abrindo)return;if(filme.readyState<4&&fase<2&&t>1300){if(!foto.src){foto.fetchPriority='high';foto.src=`hero-${lado()}-74.webp`;foto.decode().finally(()=>{temFoto=true})}if(t>4500&&(temFoto||t>7000))return desiste()}
      if(filme.readyState<4&&!t0){ant=t;return requestAnimationFrame(lisa)}t0=t0||t;bons=t-ant<30?bons+1:0;ant=t;const passou=t-t0;
      if(veio){if(filme.readyState>3&&bons>4&&passou>500||passou>2500)return vai();return requestAnimationFrame(lisa)}
      if(fase<1&&np<=partes.length){if(qp++%6===0){if(np)partes[np-1].remove();if(np<partes.length)forno.append(partes[np]);np++}else if(qp%6===2&&partes[np-1]){const d=partes[np-1],i=qa('[data-v]',d);qa('.sobe,.cena',d).forEach(e=>e.classList.add('viu'));if(i[1]){i[0].removeAttribute('aria-current');i[1].setAttribute('aria-current','true')}}else if(qp%6===4&&partes[np-1]){const c=partes[np-1].firstElementChild,s=c.offsetHeight-innerHeight;if(s>60)c.style.translate=`0 ${-s}px`}}
      else if(fase<1&&filme.readyState>3&&(bons>3||passou>2600)){fase=1;bons=0;hero.classList.add('canto');filme.playbackRate=4;filme.play().catch(()=>{})}
      else if(fase===1&&(filme.currentTime>1.4||passou>3200)){fase=2;bons=0;R.classList.remove('abrindo')}
      else if(fase===2&&(bons>14||passou>4000)){fase=2.5;qp=0;ensaio=true;filme.style.rotate='.3deg'}
      else if(fase===2.5&&++qp===5){hero.classList.remove('canto')}   // inclinado com e sem canto redondo: sao dois desenhos diferentes para a placa
      else if(fase===2.5&&qp>10){fase=3;bons=0;ensaio=false;filme.style.rotate='';hero.classList.remove('canto');forno.remove();R.classList.add('abrindo','corta');filme.pause();filme.currentTime=0}
      else if(fase===3&&(!filme.seeking&&bons>5||passou>5400))return vai();
      requestAnimationFrame(lisa)};requestAnimationFrame(()=>requestAnimationFrame(lisa));
  }else{
    naFesta()}
  const atos=qa('.atos li').map(e=>[e,+e.dataset.de,+e.dataset.ate]);
  presa(hero,p0=>{
    const p=meio(0,p0,1),alvo=T0+meio(0,(p-.012)/.96,1)*(T1-T0),t=filme.currentTime,y=scrollY,espera=R.classList.contains('espera');
    hero.classList.toggle('saiu',ensaio||p>.04);for(const[e,a,b]of atos)e.classList.toggle('ve',ensaio||p>a&&p<b);
    if(intro&&y>20&&!espera)intro=false;                          // rolou antes de acabar: segue a rolagem
    if(abrindo&&!espera&&(t>1.9||y>20))abriu();
    if(intro){if(!espera&&t>=T0-.02){filme.pause();intro=false}}else segue(filme,alvo)
  },()=>{if(!filme.paused&&!R.classList.contains('espera'))filme.pause()},1);
}

// ---------- vitrine: cinco brinquedos num filme so; cada um enche, gira e da lugar ao outro
{const s=q('.vitrine'),v=q('.gira'),nomes=qa('.v',s),ind=qa('[data-v]',s);let atual=0;
const poe=k=>{if(k===atual)return;atual=k;nomes.forEach((e,i)=>e.classList.toggle('on',i===k));ind.forEach((e,i)=>i===k?e.setAttribute('aria-current','true'):e.removeAttribute('aria-current'))};
// dentro de cada brinquedo a rolagem gasta 80% do caminho girando e so o resto trocando: parar no meio quase nunca pega a troca
const tempo=x=>{const k=Math.min(Math.floor(x),4),u=x-k;return k*2+(u<.1?.15+u*4:u<.88?.55+(u-.1)/.78*1.18:1.73+(u-.88)/.12*.42)};
ind.forEach((b,i)=>b.addEventListener('click',()=>{if(calmo)return poe(i);const h=s.offsetHeight-innerHeight;scrollTo({top:s.offsetTop+(h-innerHeight)*(i+.45)/5,behavior:'smooth'})}));
if(calmo){v.src=`vitrine-${lado()}.mp4`;v.addEventListener('loadedmetadata',()=>{v.currentTime=1},{once:true});ind.forEach((b,i)=>b.addEventListener('click',()=>{v.currentTime=i*2+1}))}
else{new IntersectionObserver((l,o)=>{if(l.at(-1).isIntersecting){o.disconnect();v.src=`vitrine-${lado()}.mp4`}},{rootMargin:'250% 0px'}).observe(s);
// coberta pela parte seguinte: o video some antes de ser cortado pela borda da tela (cortado, a placa precisa de um desenho novo e engasga)
presa(s,(p,b)=>{v.style.visibility=b.bottom<innerHeight-1?'hidden':'';const x=meio(0,p*5,4.87);const k=Math.min(Math.floor(x),4);poe(k);ind[k].style.setProperty('--u',meio(0,x-k,1).toFixed(3));segue(v,p<0?meio(0,(p+.22)*2.5,.15):tempo(x))},()=>v.pause(),1)}}

// ---------- o castelo enche nos tres passos
{const s=q('.passos'),v=q('.enche'),li=qa('li',s);if(calmo){li.forEach(e=>e.classList.add('on'));q('ol',s).style.setProperty('--u',1)}
else{new IntersectionObserver((l,o)=>{if(l.at(-1).isIntersecting){o.disconnect();v.src=`cast-${lado()}.mp4`}},{rootMargin:'250% 0px'}).observe(s);
// castelo cheio e a cena indo embora: a foto igual ao ultimo quadro toma o lugar do video (video cortado pela borda da tela travava o celular)
const fim=new Image();fim.src=`cast-${lado()}-80.webp`;let foto=false;fim.decode().then(()=>{fim.className='enche';fim.alt='';fim.style.visibility='hidden';v.after(fim);foto=true}).catch(()=>{});
presa(s,(p,b)=>{if(foto){const f=b.bottom<innerHeight-1;fim.style.visibility=f?'':'hidden';v.style.visibility=f?'hidden':''}const k=meio(0,Math.floor((p+.02)*3),2);li.forEach((e,i)=>{e.classList.toggle('on',i<=k);e.classList.toggle('agora',i===k)});q('ol',s).style.setProperty('--u',meio(0,p*1.5,1).toFixed(3));segue(v,meio(0,(p+.12)/.95,1)*79/30)},()=>v.pause())}}

// ---------- piscina: bolinhas de verdade, com peso e batida
{
const pool=q('.ceu'),cv=q('canvas',pool),cx=cv.getContext('2d'),fig=[0,1,2,3,4].map(i=>{const m=new Image();m.src=`bolinha-${i}.webp`;return m});
let tom=fig;let B=[],G0=.62,W=0,H=0,r,dpr,viva=false,solta=false,ant=0,parado=0,mx=-1e4,my=0,vx=0,vy=0;
const pinta=()=>{cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);for(const b of B)cx.drawImage(tom[b.c],b.x-b.r*1.03,b.y-b.r*1.03,b.r*2.06,b.r*2.06)};
const mede=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(w===W&&Math.abs(h-H)<120)return;
  W=w;H=h;dpr=Math.min(devicePixelRatio||1,2);cv.width=W*dpr;cv.height=H*dpr;r=W<700?25:meio(34,W/42,48);
  const n=Math.round(W/r*(W<700?.95:.8));B=[];
  for(let i=0;i<n;i++)B.push({x:r+Math.random()*(W-2*r),y:solta?H-Math.random()*H*.2:-r-Math.random()*H*.9,u:0,v:0,c:i%5,r:r*(.94+Math.random()*.1)});pinta()};
function conta(){
  const a=r*2.6;
  for(const b of B){b.v+=G0;b.x+=b.u;b.y+=b.v;b.u*=.988;b.v*=.992;const dx=b.x-mx,dy=b.y-my,d=dx*dx+dy*dy;if(d<a*a){const l=Math.sqrt(d)||1,f=1-l/a;b.u+=dx/l*f*5+vx*f*.35;b.v+=dy/l*f*5+vy*f*.35}}
  const z=r*2.2;
  for(let k=0;k<4;k++){
    const g=new Map();for(const b of B){const c=(b.x/z|0)+(b.y/z|0)*1000;if(!g.has(c))g.set(c,[]);g.get(c).push(b)}
    for(const b of B){
      const gx=b.x/z|0,gy=b.y/z|0;
      for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const o of g.get(gx+i+(gy+j)*1000)||[]){
        if(o===b||o.x<b.x||(o.x===b.x&&o.y<=b.y))continue;
        const dx=o.x-b.x,dy=o.y-b.y,m=b.r+o.r,d=dx*dx+dy*dy;if(d>=m*m||!d)continue;
        const l=Math.sqrt(d),nx=dx/l,ny=dy/l,s=(m-l)*.46;b.x-=nx*s;b.y-=ny*s;o.x+=nx*s;o.y+=ny*s;
        const v=(o.u-b.u)*nx+(o.v-b.v)*ny;if(v<0){const e=v*.56;b.u+=e*nx;b.v+=e*ny;o.u-=e*nx;o.v-=e*ny}}
      if(b.x<b.r){b.x=b.r;b.u*=-.4}else if(b.x>W-b.r){b.x=W-b.r;b.u*=-.4}
      if(G0>0&&b.y>H-b.r){b.y=H-b.r;b.v*=-.3;b.u*=.95}}}}
const roda=t=>{if(!viva)return;const n=meio(1,Math.round((t-ant)/16.7),3);ant=t;
  if(solta){for(let i=0;i<n;i++)conta();let e=0;for(const b of B)e+=Math.abs(b.u)+Math.abs(b.v);vx*=.7;vy*=.7;parado=e/B.length<.9&&mx<-9e3?parado+1:0;pinta()}
  if(parado<50)requestAnimationFrame(roda);else viva=false};
const acorda=()=>{parado=0;if(solta&&!viva&&!calmo){viva=true;ant=performance.now();requestAnimationFrame(roda)}};
const mexe=(x,y)=>{const b=cv.getBoundingClientRect(),X=x-b.left,Y=y-b.top;if(Y<0||Y>H)return;if(mx>-9e3){vx=meio(-30,X-mx,30);vy=meio(-30,Y-my,30)}mx=X;my=Y;acorda()},larga=()=>{mx=-1e4;acorda()};
pool.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')mexe(e.clientX,e.clientY)});pool.addEventListener('pointerleave',larga);pool.addEventListener('pointerdown',e=>mexe(e.clientX,e.clientY));pool.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')larga()});
pool.addEventListener('touchmove',e=>mexe(e.touches[0].clientX,e.touches[0].clientY),{passive:true});pool.addEventListener('touchend',larga);
Promise.all(fig.map(m=>m.decode())).then(()=>{
  // de noite a bolinha fica na luz da noite
  tom=fig.map(m=>{const c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=160;x.drawImage(m,0,0,160,160);x.globalCompositeOperation='source-atop';const g=x.createLinearGradient(0,0,0,160);g.addColorStop(0,'#04102c40');g.addColorStop(1,'#04102cb0');x.fillStyle=g;x.fillRect(0,0,160,160);return c});
  if(calmo){solta=true;mede();for(let i=0;i<260;i++)conta();pinta();return}
  mede();addEventListener('resize',()=>{mede();acorda()});
  new IntersectionObserver(l=>{const e=l.at(-1);if(!e.isIntersecting){viva=false;return}if(!solta){solta=true;for(const b of B){b.y=-b.r-Math.random()*H*1.6;b.u=b.v=0}}acorda()},{rootMargin:'0px 0px -18% 0px'}).observe(cv)}).catch(()=>{});
}

// ---------- penalti
const novo=(tela,nome)=>{const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.tabIndex=-1;v.src=`${nome}-${lado()}.mp4`;
  v.addEventListener('playing',()=>v.requestVideoFrameCallback?v.requestVideoFrameCallback(()=>v.classList.add('on')):v.classList.add('on'));tela.append(v);return v};
const gol=s=>{
    const t=q('.tela',s),V={E:novo(t,'futeE')},p=q('.placar',s);let gols=0,vez=0;
    const poe=l=>V[l]=V[l]||novo(t,'fute'+l);setTimeout(poe,700,'M');setTimeout(poe,1400,'D');  // um video por vez: os tres juntos engasgam celular fraco
    const chuta=l=>{if(s.classList.contains('chutou'))return;s.classList.add('chutou');const v=poe(l);v.currentTime=0;v.classList.remove('on');v.style.zIndex=++vez;v.play().catch(()=>{});
      setTimeout(()=>{gols++;p.textContent=gols>1?`Gol! Já são ${gols}`:'Gol!';p.animate([{scale:'1'},{scale:'1.5'},{scale:'1'}],{duration:600,easing:'ease-out'})},740);
      setTimeout(()=>s.classList.remove('chutou'),1900)};
    qa('[data-chute]',s).forEach(b=>b.addEventListener('click',()=>chuta(b.dataset.chute)));
    t.addEventListener('click',e=>{const f=e.clientX/innerWidth;chuta(f<.44?'E':f>.56?'D':'M')})};
// alvos do futebol: acompanham o gol em qualquer recorte da tela (pontos medidos no quadro do 3D, em %)
const ALVO={pc:{w:1920,h:1080,E:[43,59],M:[49.7,72],D:[56.8,59]},cel:{w:900,h:1800,E:[38,58.500],M:[49.6,64.5],D:[61.500,58.500]}};
function mira(){const a=ALVO[lado()],s=q('.fute'),W=s.clientWidth,H=s.clientHeight,k=Math.max(W/a.w,H/a.h);qa('[data-chute]').forEach(b=>{const[x,y]=a[b.dataset.chute];b.style.left=(W-a.w*k)*.5+a.w*k*x/100+'px';b.style.top=(H-a.h*k)*.88+a.h*k*y/100+'px'})}
mira();addEventListener('resize',mira);
if(calmo){q('.mira').remove();q('.fute h2').textContent='Futebol de sabão';q('.placar').textContent='Bola no pé e espuma no chão'}
else new IntersectionObserver((l,o)=>{if(l.at(-1).isIntersecting){o.disconnect();gol(q('.fute'))}},{rootMargin:'180% 0px'}).observe(q('.fute'));

// ---------- video dos donos
{const v=q('.donos'),t=q('.tv'),b=q('.play'),troca=()=>v.paused?v.play().catch(()=>{}):v.pause();b.addEventListener('click',troca);v.addEventListener('click',troca);
v.addEventListener('play',()=>{t.classList.add('tocando');b.setAttribute('aria-label','Pausar o vídeo')});
const para=()=>{t.classList.remove('tocando');b.setAttribute('aria-label','Assistir ao vídeo de Cleiton e Maiara')};v.addEventListener('pause',para);v.addEventListener('ended',()=>{para();v.load()});
new IntersectionObserver(l=>{if(!l.at(-1).isIntersecting&&!v.paused)v.pause()}).observe(v)}

// ---------- topo: a bolinha pula para a parte da vez, o balao enche
const topo=q('.topo'),volta=q('.volta'),menu=q('.menu'),burger=q('.burger'),elos=qa('a[href^="#"]',menu),pula=q('.pula'),partes=elos.map(a=>q(a.getAttribute('href'))),vit=q('.vitrine');let vez=-1,antes=0,subindo=false;
const anda=()=>{const y=scrollY,p=meio(0,y/(R.scrollHeight-innerHeight),1);volta.style.setProperty('--cheio',(.72+.28*p).toFixed(3));if(Math.abs(y-antes)>6){subindo=y<antes;antes=y}
  // tela estreita: o balao cobriria texto e botoes, entao so aparece subindo ou no fim da pagina
  const vb=vit.getBoundingClientRect();R.classList.toggle('longe',y>innerHeight*1.2&&(innerWidth>899||(subindo||y+innerHeight>R.scrollHeight-80)&&!(vb.top<innerHeight*.5&&vb.bottom>innerHeight)));
  let k=-1;partes.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.45)k=i});if(q('.monte').getBoundingClientRect().top<innerHeight*.45&&k===1)k=-1;if(k===vez)return;vez=k;elos.forEach((a,i)=>{i===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')});pula.style.opacity=k<0?0:1;if(k>=0){pula.style.translate=elos[k].offsetLeft+elos[k].offsetWidth/2-5+'px'}};
let pede=false;addEventListener('scroll',()=>{if(!pede){pede=true;requestAnimationFrame(()=>{pede=false;anda()})}},{passive:true});addEventListener('resize',()=>{vez=-2;anda()});anda();
const abreMenu=(s,volta)=>{if(s===menu.classList.contains('aberto'))return;menu.classList.toggle('aberto',s);R.style.overflow=s?'hidden':'';burger.setAttribute('aria-expanded',s);burger.setAttribute('aria-label',s?'Fechar o menu':'Abrir o menu');
  // o Voltar do celular fecha o menu em vez de sair do site
  if(s)history.pushState({menu:1},'');else if(!volta&&history.state?.menu)history.replaceState(null,'')};
addEventListener('popstate',()=>abreMenu(false,true));
burger.addEventListener('click',()=>abreMenu(!menu.classList.contains('aberto')));matchMedia('(min-width:1260px)').addEventListener('change',()=>abreMenu(false));topo.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('aberto')){abreMenu(false);burger.focus()}});

// ---------- ir para uma parte: perto, a pagina desliza; longe, a parede de bolinhas sobe, troca a cena e sai por cima
const cortina=document.createElement('div');cortina.className='cortina';cortina.setAttribute('aria-hidden','true');document.body.append(cortina);let saltando=false;
const espera=ms=>new Promise(r=>setTimeout(r,ms));
async function salta(s,balao){if(saltando)return;abreMenu(false);const y=s===hero?0:s.getBoundingClientRect().top+scrollY,ir=b=>scrollTo({top:y,behavior:b}),chega=()=>{s.tabIndex=-1;s.focus({preventScroll:true})};
  if(calmo){ir('instant');return chega()}if(Math.abs(y-scrollY)<innerHeight*1.3&&!balao){ir('smooth');return chega()}
  saltando=true;if(balao){R.classList.add('voou');await espera(260)}cortina.style.visibility='visible';
  await cortina.animate([{translate:'0 101%'},{translate:'0 0'}],{duration:520,easing:'cubic-bezier(.77,0,.18,1)',fill:'forwards'}).finished;
  ir('instant');anda();const v=q('video:not(.donos)',s),t0=performance.now();while(v&&(v.readyState<2||v.seeking)&&performance.now()-t0<1200)await espera(40);await espera(140);
  await cortina.animate([{translate:'0 0'},{translate:'0 -101%'}],{duration:620,easing:'cubic-bezier(.77,0,.18,1)',fill:'forwards'}).finished;
  cortina.style.visibility='hidden';R.classList.remove('voou');saltando=false;chega()}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||a.classList.contains('pular'))return;const s=q(a.getAttribute('href'));if(!s)return;e.preventDefault();salta(s,a===volta)});
const ve=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){e.target.classList.add('viu');ve.unobserve(e.target)}}),{rootMargin:'0px 0px -10% 0px'});qa('.sobe,.cena').forEach(e=>ve.observe(e));
// os botoes dos brinquedos pulam em fila quando a pessoa chega: e ali que se toca
new IntersectionObserver((l,o)=>{if(l.at(-1).isIntersecting){o.disconnect();if(!calmo)qa('.br img').forEach((b,i)=>b.animate([{transform:'none'},{transform:'scale(1.1,.86)',offset:.15},{transform:'translateY(-26%) scale(.95,1.06)',offset:.45},{transform:'scale(1.07,.92)',offset:.75},{transform:'none'}],{duration:620,delay:250+i*110,easing:'ease-out'}))}},{threshold:.6}).observe(q('.brs'));
// plaquinha balanca ao aparecer e ao passar o mouse
{const s=q('.selo');let a;const b=()=>{if(!calmo&&a?.playState!=='running')a=s.animate([0,9,-7,5,-3,1.5,0].map(g=>({transform:`rotate(${g}deg)`})),{duration:1700,easing:'ease-in-out'})};s.addEventListener('pointerenter',b);
// quem avisa e a faixa parada: a propria placa balancando avisava de novo a cada quadro e nunca saia do lugar
new IntersectionObserver(l=>{if(l.at(-1).isIntersecting)b()},{threshold:.9}).observe(q('.base'))}
// a noite cai e as luzes acendem quando a pessoa chega no fim
new IntersectionObserver((l,o)=>{if(l.at(-1).isIntersecting){o.disconnect();q('.noite').classList.add('acesa')}},{threshold:.3}).observe(q('.noite>.ceu'));

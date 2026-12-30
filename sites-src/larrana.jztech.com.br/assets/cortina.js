// Cortina de veludo em dois lados de foto: o navegador só estica e inclina a imagem, então corre lisa até sem placa de vídeo.
// 0 = fechada, 1 = aberta. vai(v,ms) anima sozinha; abre(v) acompanha a rolagem; ja(v) muda na hora.
window.LADOS='<div class="banda"><i></i><i></i></div><div class="banda d"><i></i><i></i></div>';
window.Cortina=function(el,op){
  var L=[].slice.call(el.querySelectorAll('.banda')),F=L.map(function(l){return l.lastElementChild}),min=op.min,o=op.ini||0,alvo=o,an=[],raf=0,W=1,H=1;
  function mede(){W=el.offsetWidth||innerWidth;H=el.offsetHeight||innerHeight}
  // a barra do tecido atrasa: enquanto corre, o lado inclina
  function T(v,k){var a=Math.atan(.1*Math.sin(Math.PI*v)*(1.02-min)*W/2/H);return'skewX('+(k?-a:a).toFixed(4)+'rad) scaleX('+(1.02-(1.02-min)*v).toFixed(4)+')'}
  function B(v){v=Math.min(1,v*1.35);return(v*v*(3-2*v)).toFixed(3)}
  function para(){an.forEach(function(a){a.cancel()});an=[];cancelAnimationFrame(raf);raf=0}
  function poe(v){o=v;L.forEach(function(l,k){l.style.transform=T(v,k);F[k].style.opacity=B(v)})}
  function segue(){raf=0;var d=alvo-o;if(Math.abs(d)<.002)return poe(alvo);poe(o+d*.22);raf=requestAnimationFrame(segue)}
  mede();addEventListener('resize',function(){mede();if(!an.length)poe(o)});
  if(op.ini)poe(o);
  Promise.all(L.concat(F).slice(0,1).map(function(){return Promise.all(['a','b'].map(function(k){var m=new Image();m.src='/assets/img/veludo'+(innerWidth>innerHeight?'':'-m')+'-'+k+'.webp';return m.decode().catch(function(){})}))})).then(function(){if(op.ok)op.ok(true)});
  return{ok:true,
    vai:function(v,ms){var de=o,q=[],f=[],i,k;if(an.length){var m=new DOMMatrix(getComputedStyle(L[0]).transform);de=(1.02-m.a)/(1.02-min)}para();mede();
      for(i=0;i<=24;i++){k=i/24;k=k<.5?4*k*k*k:1-Math.pow(2-2*k,3)/2;q.push(de+(v-de)*k)}
      poe(alvo=v);L.forEach(function(l,k){an.push(l.animate(q.map(function(x){return{transform:T(x,k)}}),ms),F[k].animate(q.map(function(x){return{opacity:B(x)}}),ms))});
      an[0].onfinish=function(){an=[]}},
    abre:function(v){alvo=v;if(!an.length&&!raf)raf=requestAnimationFrame(segue)},
    ja:function(v){para();mede();poe(alvo=v)}}};
// cortina que cobre a tela inteira para trocar de lugar: fecha, faz a troca atrás dela e abre
window.Passagem=function(){
  var v=document.createElement('div'),ocupada=false;v.className='pano veu';v.hidden=true;v.setAttribute('aria-hidden','true');v.innerHTML=LADOS;document.body.appendChild(v);
  var c=Cortina(v,{min:.002,ini:1});function some(){v.hidden=true;ocupada=false}
  addEventListener('pageshow',function(e){if(e.persisted)some()});
  return{vai:function(troca,fica,corta){if(ocupada)return;ocupada=true;v.hidden=false;c.ja(1);c.vai(0,480);
    setTimeout(function(){troca();if(fica)return;if(corta){setTimeout(some,90);return}setTimeout(function(){c.vai(1,760);setTimeout(some,780)},140)},500)}}};

/* horário de hoje, sempre pelo relógio de Ponta Grossa; mudou o horário da loja, muda só aqui */
window.Hoje=function(){try{
  var f=new Intl.DateTimeFormat('en-US',{timeZone:'America/Sao_Paulo',weekday:'short',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(new Date()),o={};f.forEach(function(x){o[x.type]=x.value});
  var dia=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(o.weekday),h=+o.hour+o.minute/60,fe=dia===0?0:dia===6?13:18,ab=!!fe&&h>=9&&h<fe;
  return{dia:dia,aberta:ab,t:fe&&h<9?'Hoje abre às 9h.':ab?'Hoje, das 9h às '+fe+'h.':dia===6||dia===0?'Abre segunda, às 9h.':'Abre amanhã, às 9h.'}
}catch(e){return null}};

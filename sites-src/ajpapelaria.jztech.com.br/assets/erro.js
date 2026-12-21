// endereço errado dentro da bio volta para a bio, não para a landing
(function () {
  if (!/^\/bio(\/|$)/.test(location.pathname)) return;
  var a = document.querySelector('.divi-sol');
  if (!a) return;
  a.href = '/bio/';
  a.querySelector('b').textContent = 'Voltar para os links';
  a.querySelector('small').textContent = 'Os links da AJ Papelaria';
})();

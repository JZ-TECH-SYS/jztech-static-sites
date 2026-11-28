// 404: só a entrada do rodapé (o p6.js é da landing e quebra sem as seções dela)
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target) } }), { threshold: .18 });
document.querySelectorAll('.rodape .rod-col, .rodape .rod-marca').forEach((e, i) => { e.classList.add('rev'); e.style.setProperty('--i', i % 4); io.observe(e) });
const nome = document.querySelector('.nome-rodape'); if (nome) io.observe(nome);

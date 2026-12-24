// antes da primeira pintura: liga a entrada, menos para quem pediu menos movimento, voltou pelo navegador ou abriu direto numa secao
(function(){var r=document.documentElement,n=performance.getEntriesByType('navigation')[0]||{};r.classList.add('js');
if(matchMedia('(prefers-reduced-motion:reduce)').matches||n.type==='back_forward'||location.hash)return;if('scrollRestoration' in history)history.scrollRestoration='manual';r.classList.add('com-abre')})();

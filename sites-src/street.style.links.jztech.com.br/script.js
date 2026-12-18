
// ===== CONFIGURAÇÃO DOS LINKS =====
const LINKS = {
    
    BOLETO_URL: "https://plataforma.paymel.com.br/solicitar/d6M8pHHcvN9bzCi5",
    WHATSAPP_URL: "https://wa.me/5544997657197?text=Olá%20Street%20Style!%20Vim%20através%20do%20link%20in%20bio.",
    GRUPO_VIP_URL: "https://chat.whatsapp.com/FynZ1aK2K0S2qAicxbYPuD?mode=ems_wa_t",
    SITE_URL: "https://streetstyle.com.br/",
    INSTAGRAM_URL: "https://www.instagram.com/lojastreetstyle044/"
};

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', function() {
    initializeLinks();
    initializeInteractions();
    (window.depoisDaAbertura || function (fn) { fn(); })(digitarTextos);
});

// ===== CONFIGURAR LINKS DOS BOTÕES =====
function initializeLinks() {
    const boletoBtn = document.getElementById('boleto-btn');
    const whatsappBtn = document.getElementById('whatsapp-btn');
    const vipBtn = document.getElementById('vip-btn');
    const siteBtn = document.getElementById('site-btn');
    const instagramBtn = document.getElementById('instagram-btn');

    if (boletoBtn) {
        boletoBtn.href = LINKS.BOLETO_URL;
        boletoBtn.addEventListener('click', function(e) {
            trackClick('boleto');
        });
    }

    if (whatsappBtn) {
        whatsappBtn.href = LINKS.WHATSAPP_URL;
        whatsappBtn.addEventListener('click', function(e) {
            trackClick('whatsapp');
        });
    }

    if (vipBtn) {
        vipBtn.href = LINKS.GRUPO_VIP_URL;
        vipBtn.addEventListener('click', function(e) {
            trackClick('grupo_vip');
        });
    }

    if (siteBtn) {
        siteBtn.href = LINKS.SITE_URL;
        siteBtn.addEventListener('click', function(e) {
            trackClick('site');
        });
    }

    if (instagramBtn) {
        instagramBtn.href = LINKS.INSTAGRAM_URL;
        instagramBtn.addEventListener('click', function(e) {
            trackClick('instagram');
        });
    }
}

// ===== ANIMAÇÕES E INTERAÇÕES =====
function initializeInteractions() {
    // Efeito de ripple nos botões
    const buttons = document.querySelectorAll('.cta-button');
    
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            createRippleEffect(e, this);
        });

    });

    // Efeito de glow no logo
    const logo = document.querySelector('.logo-img');
    if (logo) {
        logo.addEventListener('mouseenter', function() {
            this.style.filter = 'drop-shadow(0 0 30px rgba(57, 255, 20, 0.8))';
        });

        logo.addEventListener('mouseleave', function() {
            this.style.filter = 'drop-shadow(0 0 10px rgba(57, 255, 20, 0.3))';
        });
    }
}

// ===== EFEITO RIPPLE =====
function createRippleEffect(event, element) {
    const ripple = document.createElement('span');
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;

    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    ripple.classList.add('ripple');

    // Adicionar CSS para o ripple se não existir
    if (!document.querySelector('#ripple-styles')) {
        const style = document.createElement('style');
        style.id = 'ripple-styles';
        style.textContent = `
            .ripple {
                position: absolute;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.3);
                transform: scale(0);
                animation: ripple-animation 0.6s linear;
                pointer-events: none;
            }
            
            @keyframes ripple-animation {
                to {
                    transform: scale(4);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }

    element.appendChild(ripple);

    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// ===== TRACKING DE CLIQUES =====
function trackClick(buttonType) {
    // Analytics simples - pode ser expandido com Google Analytics, etc.
    console.log(`Clique no botão: ${buttonType}`);
    
    // Feedback visual
    showClickFeedback(buttonType);
}

function showClickFeedback(buttonType) {
    const messages = {
        'boleto': 'Abrindo a simulação...',
        'whatsapp': 'Redirecionando para WhatsApp...',
        'grupo_vip': 'Abrindo Grupo VIP...',
        'site': 'Acessando o site...',
        'instagram': 'Abrindo Instagram...'
    };

    const message = messages[buttonType] || 'Redirecionando...';
    
    // Criar notificação temporária
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #39FF14, #2ECC40);
        color: #000;
        padding: 12px 20px;
        border-radius: 8px;
        font-weight: 600;
        z-index: 1000;
        transform: translateX(100%);
        transition: transform 0.3s ease-out;
        box-shadow: 0 4px 15px rgba(57, 255, 20, 0.3);
    `;

    document.body.appendChild(notification);

    // Animar entrada
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);

    // Remover após 3 segundos
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// ===== UTILITÁRIOS =====
// Smooth scroll para links internos (se houver)
function initializeSmoothScroll() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Detectar dispositivo móvel
function isMobile() {
    return window.innerWidth <= 768;
}

// Otimizações para performance
function optimizeForPerformance() {
    // Lazy loading para imagens (se necessário)
    const images = document.querySelectorAll('img[data-src]');
    
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });

        images.forEach(img => imageObserver.observe(img));
    }
}

// ===== INICIALIZAÇÃO ADICIONAL =====
window.addEventListener('load', function() {
    optimizeForPerformance();
    initializeSmoothScroll();
    
    // Remover loading se houver
    const loader = document.querySelector('.loader');
    if (loader) {
        loader.style.opacity = '0';
        setTimeout(() => loader.remove(), 300);
    }
});

// ===== EXPORT PARA TESTES =====
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        LINKS,
        trackClick,
        createRippleEffect
    };
}


// ===== DIGITAÇÃO ROBÓTICA =====
// Cada letra já ocupa o seu lugar (invisível) e acende em sequência: nada pula na tela.
function digitarTextos() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.querySelectorAll('[data-digita]').forEach(function (el) {
        const inicio = parseInt(el.dataset.digita, 10) || 0;
        const passo = parseInt(el.dataset.passo, 10) || 28;
        const letras = [];
        const nos = [];
        const andar = function (no) {
            no.childNodes.forEach(function (filho) {
                if (filho.nodeType === 3) nos.push(filho); else andar(filho);
            });
        };
        andar(el);
        nos.forEach(function (texto) {
            const frag = document.createDocumentFragment();
            for (const c of texto.textContent) {
                const s = document.createElement('span');
                s.className = 'letra';
                s.textContent = c;
                frag.appendChild(s);
                if (c.trim()) letras.push(s);
            }
            texto.replaceWith(frag);
        });
        el.setAttribute('aria-label', el.textContent);
        el.classList.add('digitando');
        letras.forEach(function (s, i) {
            setTimeout(function () { s.classList.add('acesa'); }, inicio + i * passo);
        });
        setTimeout(function () { el.classList.remove('digitando'); }, inicio + letras.length * passo + 400);
    });
}

// Selo da foto: segue o horário da loja (seg a sáb, 9h às 19h) pela hora de Brasília, qualquer que seja o fuso de quem abre.
(function () {
    var selo = document.getElementById('loja-status');
    if (!selo) return;
    function confere() {
        var p = {};
        new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', hourCycle: 'h23' })
            .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
        var aberta = p.weekday !== 'Sun' && +p.hour >= 9 && +p.hour < 19;
        selo.textContent = aberta ? 'ABERTO' : 'FECHADO';
        selo.classList.toggle('fechado', !aberta);
    }
    confere();
    setInterval(confere, 60000);
})();

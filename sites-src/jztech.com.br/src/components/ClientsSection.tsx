import { useEffect, useRef } from "react";
const IG = "https://www.instagram.com/";

// foto: arquivo em /img/clientes; sem foto real = iniciais. href: só endereço público conferido.
const CLIENTS: { name: string; img?: string; href?: string }[] = [
  { name: "Facilar", img: "faci-lar.webp", href: IG + "facilaraltamira/" },
  { name: "Magazine do Povo", img: "magazine-do-povo.webp", href: IG + "magazinedopovooficial/" },
  { name: "Celularis", img: "celularis.webp", href: IG + "lojacelularis/" },
  { name: "Street Style", img: "street-style.webp", href: IG + "lojastreetstyle044/" },
  { name: "Lojas Sonhare", img: "sonhare.webp", href: IG + "lojas_sonharemoveis/" },
  { name: "Lucimar Colombo Semijoias", img: "lucimar-colombo.webp", href: IG + "lucimarcolombosemijoias/" },
  { name: "Bambinos", img: "bambinos.webp", href: IG + "bambinosdv/" },
  { name: "Paraíso dos Móveis", img: "paraiso-dos-moveis.webp", href: IG + "paraisodosmoveis.s/" },
  { name: "Ponto Móveis", img: "ponto-moveis.webp", href: IG + "paraiso_dosmoveis/" },
  { name: "AJ Papelaria", img: "aj-papelaria.webp", href: IG + "ajpapelariadouradinapr/" },
  { name: "Amare Store", img: "amare-store.webp" },
  { name: "La Movê", img: "la-move.webp", href: IG + "lamove.oficial/" },
  { name: "Larrana Jerdlicka Semijoias", img: "larrana-jerdlicka.webp", href: IG + "larranajerdlickasemijoias/" },
  { name: "Eletrolar Móveis", img: "eletrolar-moveis.svg" },
  { name: "INRJ Advocacia", img: "inrj-advocacia.webp" },
  { name: "Orla 44", img: "orla44.webp", href: IG + "orla.44douradina/" },
  { name: "Capucho Lanches", img: "capucho.webp", href: IG + "capucholanches/" },
  { name: "Tereré Station", img: "terere-station.webp", href: IG + "_tererestation/" },
  { name: "Luna Gelateria", img: "luna.webp", href: IG + "luna.gelateria/" },
  { name: "Vaqueiro Pizzaria", img: "vaqueiro.webp", href: IG + "vaqueiropizza/" },
  { name: "O Rancho", img: "o-rancho.webp", href: IG + "oranchoivate/" },
  { name: "Taaki Seu Sushi", img: "taaki.webp", href: IG + "taaki.seu.sushi/" },
  { name: "Pizzaria Tempero do Chef", img: "tempero-do-chef.svg" },
  { name: "Canoas Burguer", img: "canoas-burguer.svg" },
  { name: "Frutas Lada Costa", img: "frutas-lada-costa.svg" },
  { name: "D'itali Pizzaria", img: "pizzaria-ditali.webp", href: IG + "pizza_ditali/" },
  { name: "Arena Ademar Beach Club", img: "arena-adema.webp", href: IG + "arenaademarbeachclub/" },
  { name: "Scooby Aquários", img: "scooby-aquarios.webp", href: IG + "paulo_scooby_aquarios/" },
  { name: "Hub Fazendas", img: "hub-fazendas.webp", href: IG + "hubfazendas/" },
  { name: "GTELog", img: "gtelog.webp", href: IG + "gte_log/" },
  { name: "Controller Contabilidade", img: "controller.webp", href: IG + "controller.mrv/" },
  { name: "Camila Lee — personal trainer", img: "camila-lee.webp", href: IG + "camilalee.torres/" },
  { name: "Prescila Carollo Psicóloga", img: "prescila.webp", href: IG + "premartinss/" },
  { name: "JG Eletricista", img: "jg-eletricista.svg", href: IG + "gabriel.jaum/" },
  { name: "Juninho MotoTáxi", img: "juninho-mototaxi.svg", href: IG + "juninho_moto_taxi_/" },
];

const initials = (n: string) => n.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

/* A faixa roda sozinha (a lista vem duas vezes; ao passar da metade, volta meia faixa
   sem a pessoa perceber) e dá para arrastar com o dedo ou com a rodinha: enquanto
   alguém mexe, ela espera, e depois continua de onde a pessoa deixou. */
function useFaixaQueRoda() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let espera = 0, raf = 0, ultimo = performance.now(), pos = el.scrollLeft, dentro = false;
    let arrasto: { x: number; s: number; moveu: boolean } | null = null;
    const parar = () => { espera = performance.now() + 2500; };
    // parada pelo mouse depende só de entrar/sair: evento perdido de mousemove não pode travar a faixa
    const entrar = () => { dentro = true; };
    const sair = () => { dentro = false; espera = Math.min(espera, performance.now() + 600); };
    const quadro = (agora: number) => {
      const dt = Math.min(64, agora - ultimo); ultimo = agora;
      const metade = el.scrollWidth / 2;
      if (!dentro && agora > espera && !reduz) { pos += dt * 0.045; el.scrollLeft = pos; } else pos = el.scrollLeft;
      if (metade > 0 && el.scrollLeft >= metade) { pos = el.scrollLeft - metade; el.scrollLeft = pos; }
      if (el.scrollLeft <= 0 && agora <= espera) { pos = metade; el.scrollLeft = pos; }
      raf = requestAnimationFrame(quadro);
    };
    raf = requestAnimationFrame(quadro);
    // segurar e arrastar com o mouse (no toque, a rolagem nativa já faz isso)
    const baixo = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      arrasto = { x: e.clientX, s: el.scrollLeft, moveu: false };
    };
    const mover = (e: PointerEvent) => {
      if (!arrasto) return;
      const d = e.clientX - arrasto.x;
      if (!arrasto.moveu && Math.abs(d) > 4) { arrasto.moveu = true; el.classList.add("arrastando"); }
      if (!arrasto.moveu) return;
      const metade = el.scrollWidth / 2;
      let alvo = arrasto.s - d;
      if (alvo >= metade) { alvo -= metade; arrasto.s -= metade; }
      if (alvo < 0) { alvo += metade; arrasto.s += metade; }
      el.scrollLeft = alvo; pos = alvo; parar();
      e.preventDefault();
    };
    const soltar = () => {
      if (!arrasto) return;
      const moveu = arrasto.moveu; arrasto = null; el.classList.remove("arrastando");
      // depois de arrastar, o clique que vem junto não pode abrir o link do cliente
      if (moveu) {
        const bloqueia = (ev: Event) => { ev.preventDefault(); ev.stopPropagation(); };
        el.addEventListener("click", bloqueia, { capture: true, once: true });
        setTimeout(() => el.removeEventListener("click", bloqueia, true), 0);
      }
    };
    el.addEventListener("pointerdown", baixo);
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
    ["pointerdown", "touchstart", "wheel"].forEach((e) => el.addEventListener(e, parar, { passive: true }));
    el.addEventListener("mouseenter", entrar);
    el.addEventListener("mouseleave", sair);
    return () => {
      cancelAnimationFrame(raf);
      ["pointerdown", "touchstart", "wheel"].forEach((e) => el.removeEventListener(e, parar));
      el.removeEventListener("mouseenter", entrar);
      el.removeEventListener("mouseleave", sair);
      el.removeEventListener("pointerdown", baixo);
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", soltar);
    };
  }, []);
  return ref;
}

export const ClientsSection = () => {
  const faixa = useFaixaQueRoda();
  return (
  <section id="clientes" className="py-16 border-y border-slate-200/70 bg-white/60">
    <div data-reveal className="text-center px-4">
      <p className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-950">
        Mais de <span className="text-brand-600">30 empresas</span> já usam os nossos sistemas
      </p>
      <p className="mt-2 text-[15px] sm:text-base text-slate-600">Restaurantes, lojas, joalherias, arenas, fazendas, transportadoras e escritórios.</p>
    </div>
    <div ref={faixa} className="marquee mt-8 cursor-grab select-none [&.arrastando]:cursor-grabbing">
      <ul className="marquee-track">
        {[...CLIENTS, ...CLIENTS].map((c, i) => {
          const copy = i >= CLIENTS.length;
          const body = (
            <>
              {c.img ? (
                <img src={`/img/clientes/${c.img}`} alt="" width={40} height={40} loading="lazy" draggable={false}
                  className="w-11 h-11 rounded-full object-cover border border-slate-200 bg-white shrink-0" />
              ) : (
                <span className="w-11 h-11 rounded-full bg-slate-200 text-slate-600 text-[13px] font-semibold grid place-items-center shrink-0">
                  {initials(c.name)}
                </span>
              )}
              <span className={c.href ? "nav-link" : undefined}>{c.name}</span>
            </>
          );
          const cls = "flex items-center gap-3 text-lg sm:text-xl font-semibold text-slate-700 whitespace-nowrap";
          return (
            <li key={i} aria-hidden={copy || undefined}>
              {c.href ? (
                <a href={c.href} target="_blank" rel="noopener noreferrer" tabIndex={copy ? -1 : undefined} draggable={false}
                  className={cls + " hover:text-slate-900 transition-colors"}>
                  {body}
                </a>
              ) : (
                <span className={cls}>{body}</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  </section>
  );
};

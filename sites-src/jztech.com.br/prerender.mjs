// Depois do vite build: põe o HTML da página dentro do <div id="root"> e o JSON-LD no <head>.
// O main.tsx continua com createRoot, que troca este HTML pelo app ao carregar (mesmo conteúdo).
import { readFileSync, writeFileSync, rmSync } from "node:fs";

const { render, SYSTEMS } = await import("./dist-ssr/entry-server.js");
const SITE = "https://jztech.com.br/";
const ld = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": SITE + "#org",
      name: "JZ Tech",
      url: SITE,
      logo: SITE + "img/logo-nova.png",
      description:
        "Sistemas de gestão, sites e automações com IA para lojas, restaurantes, arenas e equipes de RH. Quem atende o suporte é quem desenvolve.",
      address: { "@type": "PostalAddress", addressLocality: "Douradina", addressRegion: "PR", addressCountry: "BR" },
      areaServed: ["Paraná", "São Paulo"],
      contactPoint: { "@type": "ContactPoint", telephone: "+55-44-99763-3866", contactType: "sales", availableLanguage: "Portuguese" },
      sameAs: ["https://instagram.com/jz.tech.sys"],
    },
    { "@type": "WebSite", "@id": SITE + "#site", url: SITE, name: "JZ Tech", inLanguage: "pt-BR", publisher: { "@id": SITE + "#org" } },
    ...SYSTEMS.map((s) => ({
      "@type": "SoftwareApplication",
      name: s.name,
      url: s.url,
      description: s.text,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      publisher: { "@id": SITE + "#org" },
    })),
  ],
};

const arq = "dist/index.html";
let html = readFileSync(arq, "utf8");
if (!html.includes('<div id="root"></div>')) throw new Error("prerender: <div id=\"root\"></div> não achado em " + arq);
html = html
  .replace('<div id="root"></div>', `<div id="root">${render()}</div>`)
  .replace("</head>", `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>\n  </head>`);
writeFileSync(arq, html);
rmSync("dist-ssr", { recursive: true, force: true });
console.log("prerender ok:", html.length, "bytes em", arq);

# Site da JZ Tech (jztech.com.br) e página /ia

## SEO (Google e IA)
- `npm run build` = `vite build` + `vite build --ssr src/entry-server.tsx` + `node prerender.mjs`: o `dist/index.html` sai com o texto da página dentro do `<div id="root">` (robôs de IA não rodam JavaScript) e o JSON-LD (Organization, WebSite e um SoftwareApplication por sistema, lido de `SYSTEMS` em `SystemsSection.tsx`). O `main.tsx` usa `hydrateRoot`: o React assume o HTML que já está na tela, sem redesenhar a página (com `createRoot` a abertura era apagada e repintada depois do JavaScript).
- Título, descrição, canonical, og:* e twitter:card: `index.html`. Prévia do link: `public/img/previa-jztech.png` (1200x630, ícone oficial `public/img/logo-nova.png` no centro).
- `public/robots.txt`, `public/sitemap.xml` (/ e /ia/) e `public/llms.txt` são arquivos de verdade; sistema novo em `SYSTEMS` = acrescentar no `llms.txt`.
- `/ia/` é HTML estático (`public/ia/index.html`) com as próprias metas, JSON-LD (Service) e prévia `public/ia/imagens/previa-ia.png`.

## Peso e velocidade (celular)
- Fontes do próprio site: `public/fonts/geist.woff2` e `jetbrains-mono.woff2` (só o latim, licença OFL), declaradas em `src/index.css` e no `<style>` da `/ia/`; nada do Google Fonts.
- Imagens em WebP no tamanho em que aparecem: logos (`public/img/sistemas/*.webp`, `logo-jz.webp`, `clientes/*.webp`, `/ia/imagens/logo.webp`, 96 px), fotos da equipe (560 px), telas dos sistemas (800 px + `-400.webp`) e dos cases (1200 px + `-600.webp`) com `srcset`, para o celular baixar a menor; o que fica abaixo da primeira tela carrega só quando chega perto (`loading="lazy"`). Os JPG/PNG originais continuam na pasta (prévia de link e fonte para gerar de novo).
- As partículas da abertura (as duas páginas) param fora da tela pelo observador, sem medir a página a cada quadro. Na `/ia/`, passado o palco o laço dorme até ele voltar, o letreiro mede a largura só quando muda, e sem placa de vídeo (desenho por software) as partículas não desenham.
- Medido no celular simulado (CPU 4x, 4G lenta): `/` LCP 2,8 s → 1,9-2,2 s e primeira tela 727 → 184-328 KB; `/ia/` primeiro toque 400 → 232-248 ms.

## Abertura, menu e botões (pedido de Jean, 20/12/2026)
- Abertura (~2 s): partículas azuis formam o hexágono da marca e o logo acende. Só em `/`, uma vez por visita (`sessionStorage` `jz-abertura`), pula com toque ou tecla, não roda com "reduzir movimento". Mora em dois blocos inline do `index.html`: `ABERTURA:head` cobre a tela no primeiro desenho e `ABERTURA:corpo`, no COMEÇO do `<body>`, desenha a cena (no fim do `<body>` ela só começava depois dos 170 KB do HTML pronto e a primeira pintura atrasava ~1 s). Sai quando a cena acabou e o `main.tsx` avisou `landing-pronta` (teto 4 s).
- Menu do celular em tela cheia (foco no X, Tab preso, ESC fecha). WhatsApp flutuante só no tablet (no celular fica no menu e no rodapé). Voltar ao topo em hexágono. Sem "Role para ver". Aqui não vai o selo "Desenvolvido por JZ Tech": o site é da própria JZ Tech.
- Na `/ia/`: menu do celular também em tela cheia (Tab preso, ESC fecha), voltar ao topo em hexágono e sem "Role para ver".

## Entrega (nginx.conf do repositório)
- jztech.com.br e www têm `server` próprio no `nginx.conf`: cabeçalhos de segurança (HSTS, nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy, COOP e CSP só com frame-ancestors/object-src/base-uri), gzip, `/.well-known/security.txt` (`public/.well-known/security.txt`, vence em 20/12/2027: renovar antes) e 404 de verdade com `public/404.html`. Página nova = arquivo ou pasta com `index.html` em `public/`; endereço que não existe responde 404.

## Modelo original (React + TypeScript + Vite)

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default tseslint.config({
  extends: [
    // Remove ...tseslint.configs.recommended and replace with this
    ...tseslint.configs.recommendedTypeChecked,
    // Alternatively, use this for stricter rules
    ...tseslint.configs.strictTypeChecked,
    // Optionally, add this for stylistic rules
    ...tseslint.configs.stylisticTypeChecked,
  ],
  languageOptions: {
    // other options...
    parserOptions: {
      project: ['./tsconfig.node.json', './tsconfig.app.json'],
      tsconfigRootDir: import.meta.dirname,
    },
  },
})
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config({
  plugins: {
    // Add the react-x and react-dom plugins
    'react-x': reactX,
    'react-dom': reactDom,
  },
  rules: {
    // other rules...
    // Enable its recommended typescript rules
    ...reactX.configs['recommended-typescript'].rules,
    ...reactDom.configs.recommended.rules,
  },
})
```

# Site da JZ Tech (jztech.com.br) e página /ia

## SEO (Google e IA)
- `npm run build` = `vite build` + `vite build --ssr src/entry-server.tsx` + `node prerender.mjs`: o `dist/index.html` sai com o texto da página dentro do `<div id="root">` (robôs de IA não rodam JavaScript) e o JSON-LD (Organization, WebSite e um SoftwareApplication por sistema, lido de `SYSTEMS` em `SystemsSection.tsx`). O `main.tsx` continua com `createRoot`, que troca esse HTML pelo app ao carregar.
- Título, descrição, canonical, og:* e twitter:card: `index.html`. Prévia do link: `public/img/previa-jztech.png` (1200x630, ícone oficial `public/img/logo-nova.png` no centro).
- `public/robots.txt`, `public/sitemap.xml` (/ e /ia/) e `public/llms.txt` são arquivos de verdade; sistema novo em `SYSTEMS` = acrescentar no `llms.txt`.
- `/ia/` é HTML estático (`public/ia/index.html`) com as próprias metas, JSON-LD (Service) e prévia `public/ia/imagens/previa-ia.png`.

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

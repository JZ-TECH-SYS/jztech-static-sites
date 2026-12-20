import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// libera o estado inicial escondido do [data-reveal] (ver index.css):
// sem JS a classe nunca entra e o conteudo aparece normalmente
document.documentElement.classList.add('js')

// o HTML já vem desenhado (prerender.mjs): o React assume o que está na tela em vez de redesenhar tudo
// (redesenhar apagava e repintava a abertura depois do JavaScript, atrasando o maior desenho no celular)
const raiz = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)
if (raiz.firstElementChild) hydrateRoot(raiz, app)
else createRoot(raiz).render(app)

// avisa a abertura do index.html que a página já está montada (ela só sai depois disso)
requestAnimationFrame(() => {
  ;(window as { landingPronta?: boolean }).landingPronta = true
  window.dispatchEvent(new Event('landing-pronta'))
})

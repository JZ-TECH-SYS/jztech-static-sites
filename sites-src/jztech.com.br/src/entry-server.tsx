import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "./App.tsx";

export { SYSTEMS } from "./components/SystemsSection";

/* usado só no build (prerender.mjs): o HTML entregue já traz o texto da página para quem não roda JavaScript (robôs de IA) */
export function render() {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

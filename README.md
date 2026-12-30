# jztech-static-sites

**Fonte única** + deploy **unificado** dos sites **estáticos** da JZ Tech (páginas de apresentação + sites de
clientes): **1 nginx no GKE**, roteado por Host no **Gateway compartilhado** (IP `35.201.93.142`) — mais barato que
1 deploy/LB por site no GCP.

> O fonte de cada site fica em **`sites-src/<dominio>/`** (consolidado aqui = fonte da verdade). Os repositórios
> antigos de cada site foram esvaziados e apontam pra cá. `sites/` (o build) é gerado, não versionado.

## Sites (origem)
| Domínio | Origem original | Tipo |
|---|---|---|
| jztech.com.br (+ www) | JZ-TECH-SYS/landing-page (server próprio no nginx.conf: cabeçalhos de segurança, 404 de verdade e /.well-known/security.txt) | Vite |
| joaosn.jztech.com.br | joaosn/joaosn-portifolio | Vite |
| prescila.jztech.com.br | joaosn/land-page-prescila | Vite |
| scooby.aquarios.link.jztech.com.br | joaosn/scooby_aquario | Vite |
| jg-eletricista.jztech.com.br | joaosn/JG-eletricista | Vite |
| juninho-mototaxi.jztech.com.br | joaosn/junio-moto-taxi | Vite |
| leticia.jztech.com.br | joaosn/niverleticia | estático |
| street.style.links.jztech.com.br | joaosn/street-style-landing | estático |
| jean.jztech.com.br | JeanFelipe10/Portifolio (cliente) | estático |
| lamove.jztech.com.br | criado aqui (La Movê, página + /bio/) | estático |
| lucimar.jztech.com.br | criado aqui (Lucimar Colombo Semijoias, página + /bio/ + 404) | estático |
| ajpapelaria.jztech.com.br | criado aqui (AJ Papelaria, página + /bio/ + 404) | estático |
| orancho.jztech.com.br | criado aqui (O Rancho e Frutas Lada Costa, página + /bio/ + 404; `/api/cardapio` repassa o cardápio do ClickExpress) | estático |
| brinkale.jztech.com.br | criado aqui (locação de brinquedos, página + /bio/ + 404) | estático |
| sonhare.jztech.com.br | criado aqui (Grupo Sonhare, página + /bio/ + 404) | estático |
| lunagelateria.jztech.com.br | criado aqui (Luna Gelateria, página + /bio/ + 404) | estático |
| taakiseusushi.jztech.com.br | criado aqui (Taaki Seu Sushi, página + /bio/ + 404) | estático |
| kenaisushi.jztech.com.br | criado aqui (Kenai Sushi, página + /bio/ + 404) | estático |
| larrana.jztech.com.br | criado aqui (Larrana Jerdlicka Semi Joias, página + /bio/ + 404) | estático |
| clientecelularis.jztech.com.br | — | placeholder |

## Build / deploy
```bash
./build.sh          # builda do sites-src/ (Vite via docker node) e monta a imagem
./build.sh --push   # idem + push no Artifact Registry + rollout no GKE
```
- `nginx.conf` — `map $host -> /sites/<dominio>` (1 server roteia por Host) + bloqueio de dotfiles.
- `nginx.conf` — a La Movê, a Sonhare, a Lucimar, a AJ Papelaria e O Rancho têm `server` próprio, e a Luna Gelateria, a Taaki Seu Sushi, a Kenai Sushi e a Larrana dividem um (mesmo molde; CORP cross-origin só na imagem de prévia, ícones e favicon) (cabeçalhos de segurança, 404 de verdade, gzip com `gzip_proxied any` por causa do balanceador do Google).
- `Dockerfile` — nginx:1.30-alpine (estável; pega as correções 1.30.x a cada publicação) + COPY sites + `chmod -R a+rX /sites`.
- Publicação: a imagem é marcada com o commit (`static-sites:<sha>`), então a volta automática desfaz até imagem quebrada.
- `k8s.yaml` — ns `static-sites`, Deployment (2 réplicas), Service e duas HTTPRoute (o Gateway aceita no máximo 16 hosts em cada).
- O Deployment de `k8s.yaml` leva a anotação `cron-panel/repo` (URL deste repositório), reaplicada a cada deploy: o painel de operação da JZ Tech (crons.jztech.com.br/empresas) a lê para mostrar de qual repositório vem o sistema; sem ela, só aparece o nome do Kubernetes.

## Editar / adicionar site
1. Edite em `sites-src/<dominio>/` (ou crie a pasta nova).
2. (site novo) adicione no `MAP` do `build.sh` e do `.github/workflows/deploy.yml` + no `map` do `nginx.conf` + nos `hostnames` da HTTPRoute `static-sites-2` (`k8s.yaml`; máximo de 16 por rota)
   + cert no `jztech-infra/gateway.tf` (DNS-auth p/ subdomínio; LB-auth p/ apex) + A no DNS → `35.201.93.142`.
3. `./build.sh --push`.

## Pendências
- [#25](https://github.com/JZ-TECH-SYS/jztech-static-sites/issues/25) — ícone da aba (`vite.svg`) dá 404 em joaosn, jg-eletricista e juninho-mototaxi. Arrumar quando mexer em cada um.

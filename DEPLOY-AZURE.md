# Deploy no Azure Static Web Apps

Site estático (index.html + style.css + script.js), sem build.
App name sugerido: `brunodev` · Plano: Free

## No ar (05/12/2026)
- URL: https://mango-river-0c41d9c0f.4.azurestaticapps.net
- Recurso: `brunodev` · Grupo: `rg-brunodev` · Região: East US 2 · SKU Free
- Subscription: Azure for Students

## Primeira publicação (no seu terminal, fora do Muse)

```bash
cd ~/VIKINGS_PYTHON/site-negocio
npx -y @azure/static-web-apps-cli login
npx -y @azure/static-web-apps-cli deploy . --app-name brunodev --env production
```

Durante o deploy, quando perguntar:
- Subscription: escolha a sua
- Resource group: crie/selecione um (sugestão: `rg-brunodev`)
- App name: `brunodev` (se já existir, use `brunodev-site`)
- Region: a mais próxima da lista (ex.: East US 2)

Ao final o CLI mostra a URL, algo como:
`https://brunodev.<hash>.azurestaticapps.net` ou `https://<nome>.<regiao>.azurestaticapps.net`

## Publicar alterações depois

Repita só o segundo comando na pasta do projeto:

```bash
npx -y @azure/static-web-apps-cli deploy . --app-name brunodev --env production
```

## Arquivos de deploy neste projeto
- `swa-cli.config.json` — config da CLI (appLocation/outputLocation = raiz)
- `staticwebapp.config.json` — headers de segurança e fallback 404 -> index.html

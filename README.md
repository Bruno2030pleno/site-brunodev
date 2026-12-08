# 🌐 Site BrunoDev

> Sites profissionais + Meta Ads para pequenas e médias empresas, com WhatsApp como destino de conversão.

![HTML5](https://img.shields.io/badge/HTML5-E34F26) ![CSS3](https://img.shields.io/badge/CSS3-1572B6) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E) ![Azure](https://img.shields.io/badge/Azure-Static%20Web%20Apps-0078D4)

**Autor:** José Bruno Nobre — Desenvolvedor Backend Python · Fortaleza, Brasil  
**Site no ar:** https://mango-river-0c41d9c0f.4.azurestaticapps.net

Site institucional do BrunoDev: sites profissionais + Meta Ads para pequenas e médias empresas, com WhatsApp como destino de conversão.

## O que faz

- Landing page em português com proposta, benefícios, depoimentos e chamada para o WhatsApp.
- Layout responsivo, barra de progresso de leitura e animações de scroll.
- SEO básico (meta description, Open Graph, canonical) e headers de segurança.
- Pronto para Azure Static Web Apps, sem etapa de build.

## Tecnologias

- HTML + CSS + JS puros (sem framework, sem build)
- Azure Static Web Apps (hospedagem)
- `staticwebapp.config.json` (headers e fallback 404 → `index.html`)

## Como rodar

```bash
cd site-brunodev
python3 -m http.server 8080
```

Acesse `http://127.0.0.1:8080`.

## Site no ar

- URL: https://mango-river-0c41d9c0f.4.azurestaticapps.net
- Recurso: `brunodev` · Grupo: `rg-brunodev` · Região: East US 2 · Plano Free

## Deploy (referência)

O deploy atual é feito via SWA CLI a partir deste repositório. Detalhes em `DEPLOY-AZURE.md`:

```bash
npx -y @azure/static-web-apps-cli deploy . --app-name brunodev --env production
```

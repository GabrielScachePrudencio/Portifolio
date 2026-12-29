# Portfólio de Gabriel Scache

Site pessoal feito em React, em uma página só. O menu lateral leva direto para cada área:

- **Web Back e Front:** ADRA, 2D Assessoria, 2D Multiplayer e Marketplace
- **Dados:** lesões no futebol e evasão escolar, com gráficos interativos
- **IA:** bots que aprendem a sair de um labirinto, com a rede neural aberta para explorar

Os gráficos, o labirinto e a rede neural são feitos sem biblioteca de gráficos.

## Como rodar

```bash
npm install
npm start
```

Para gerar a versão de produção: `npm run build`.

## Onde mudar cada coisa

| O quê | Onde |
|---|---|
| Projetos web | `src/components/web/Web.jsx` |
| Números dos projetos de dados | `src/dados/lesoes.js` e `src/dados/evasao.js` |
| Mapas do labirinto | `src/dados/mapas.js` |
| Skills, trajetória e contato | `src/components/` |
| Cores e fontes | começo de `src/styles.css` |
| Currículo | `public/Dados/Gabriel_Scache_Curriculo.pdf` |
| Imagens | `public/imgs/portfolio/` |

## Contato

- E-mail: [bielscache@gmail.com](mailto:bielscache@gmail.com)
- LinkedIn: [gabriel-scache](https://www.linkedin.com/in/gabriel-scache-5678492b0/)

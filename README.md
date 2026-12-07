# BlackVis

Visualização interativa de designers negros e suas áreas de atuação, construída com D3.js.
O BlackVis é uma visualização interativa de designers negros, suas áreas de atuação, técnicas e conexões.

Para manutenção, atualização dos dados, acessos e publicação do site/API, consulte o [Manual do Projeto](docs/MANUAL_DO_PROJETO.md).

## Requisitos

- Node.js 22 ou superior, com o npm incluído no instalador oficial. No Windows, reabra o terminal após a instalação e confira com `node -v` e `npm -v`. [Download do Node.js](https://nodejs.org/en/download/)

## Instalação

O `package.json` declara a versão mínima do Node.js e lista as dependências do projeto. O `package-lock.json` registra as versões exatas das dependências. Em um computador novo, instale o Node.js primeiro. Depois, abra o terminal na pasta do projeto e execute `npm ci`.

```powershell
npm ci
```

## Executar localmente

Depois da instalação, `npm run dev` usa as dependências locais para iniciar o site, a API e o Sass. Execute `npm ci` de novo se o `package-lock.json` mudar.

```powershell
npm run dev
```

Se o PowerShell bloquear o `npm.ps1`, use `npm.cmd ci` e `npm.cmd run dev`.

## Organização do projeto

- `data/`: dados públicos de apoio, como as áreas e técnicas do design.
- `js/`: módulos de estado, grafo, interface e filtros. Veja [js/README.md](js/README.md) para a ordem de carregamento.
- `styles/main.scss`: entrada única do Sass; a ordem dos módulos mantém a cascata.
- `styles/base/`: tipografia, tokens e regras globais.
- `styles/layout/`: navegação, disposição da página e adaptação de tela.
- `styles/filters/`: filtros de nacionalidade, eixos, busca e ano.
- `styles/components/`: cards e botões; `styles/graph/`: estados do grafo.
- `styles/css/style.css`: arquivo gerado para o navegador. Edite apenas os arquivos SCSS.
- `assets/`: imagens, ícones e outros recursos visuais.

Para recompilar os estilos sem iniciar o servidor, execute `npm run sass`. O `npm run dev` acompanha as alterações em SCSS. Como o site é estático, o CSS compilado precisa acompanhar os arquivos publicados.

## Visualizações da página

As visualizações são acompanhadas de forma privada pelo Google Analytics 4. O contador não aparece no site e não precisa de armazenamento na API do Render.

1. No [Google Analytics](https://support.google.com/analytics/answer/14183469?hl=pt-BR), crie uma propriedade GA4 e um fluxo **Web** para cada conta que receberá os dados. Copie os IDs de medição que começam com `G-`.
2. Em `js/config.js`, mantenha os IDs em `window.BLACKVIS_GA_MEASUREMENT_IDS`. Não use chave de API nem senha.
3. Publique o site e consulte a métrica **Visualizações** em cada propriedade GA4. Cada carregamento da página publicada envia uma visualização para cada propriedade após o aceite dos cookies; cliques nos filtros não geram outra visualização.

O rastreamento fica desligado em `localhost` e `127.0.0.1`. Se a lista de IDs estiver vazia, nenhum script de estatísticas é carregado. Bloqueadores de conteúdo e falhas de rede podem impedir algumas contagens.

## Galeria de obras

O lançamento inicial não mostra obras nos cards das pessoas e a API não serve imagens dessa galeria. Os ícones das técnicas e dos adinkras continuam vindo da API do Google Drive.

Para reativar a galeria futuramente, mude `window.BLACKVIS_SHOW_WORKS` para `true` em `js/config.js` e configure `WORKS_ENABLED=true` no ambiente da API do Render (ou no `.env` local). Publique a interface e a API com essas duas configurações. O código da galeria permanece em `js/interface/works.js` e `server/works.cjs`.

# Arquivos locais do BlackVis

Coloque nesta pasta os arquivos recebidos da equipe responsável.

| Arquivo | Conteúdo |
| --- | --- |
| `designers.json` | Cadastro privado dos designers usado pela API local. |
| `blackvis-drive.json` | Chave JSON da conta de serviço com acesso às pastas de imagens no Google Drive. |

O `.env` da raiz deve apontar para esses caminhos, conforme `.env.example`. Os arquivos JSON e o `.env` são ignorados pelo Git. Confira se os JSONs contêm dados válidos antes de iniciar `npm run dev`.

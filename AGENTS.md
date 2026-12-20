# dsh-placas-preco

<!-- agents-index:begin -->
## Index

### `client.js`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `translate` | 33-33 | `key` | Tradutor ativo ligado pelo apply do cliente. |
| `t` | 287-289 | `key` | Atalho para o tradutor ativo. |
| `endpoint` | 292-294 | `path` | Monta o endereço das rotas do host a partir da base do documento. |
| `api` | 300-321 | `path, options = {}` | Chama as rotas do host e converte erro HTTP em exceção com a mensagem do servidor. |
| `formatBRL` | 324-327 | `cents` | Formata centavos como moeda brasileira para exibição. |
| `centsToInput` | 330-332 | `cents` | Formata centavos como texto editável no campo de alvo. |
| `inputToCents` | 339-347 | `value` | Converte o texto digitado em centavos. |
| `inputValue` | 353-356 | `event` | Extrai o texto de um evento de campo de entrada. |
| `openSettings` | 359-378 | `ctx` | Rota de configurações do pacote, sem lançar quando indisponível. |
| `openSettings.step` | 365-372 | none | Procura a raiz de configurações na página e rola até ela. |
| `PanelIcon` | 380-388 | none | Desenha o ícone da placa mãe usado na barra lateral. |
| `BoardCard` | 395-462 | `board, summary, actions` | Desenha o cartão de uma placa com preço, alvo e oferta. |
| `Panel` | 464-679 | `props` | Página principal do painel de preços. |
| `Field` | 681-687 | `label, hint, control` | Campo rotulado da página de configurações. |
| `BundleSettings` | 689-845 | `props` | Formulário de configurações do pacote. |

### `index.js`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `readVersion` | 24-30 | none | Lê a versão a cada montagem, para refletir o pacote em disco. |
| `loadCatalog` | 33-39 | none | Lê o catálogo de placas e lojas. |
| `apply` | 54-197 | `ctx, applied` | Monta as rotas do painel. |
| `apply.mlFail` | 68-76 | `error` | Traduz erro do Mercado Livre em erro HTTP com mensagem simples. |
| `apply.mlSaveCredentials` | 78-85 | `input` | Salva credenciais do aplicativo no cofre e devolve o estado. |
| `apply.mlExchange` | 87-93 | `code, redirectUri` | Troca o código de autorização por token e devolve a conexão. |
| `apply.mlCollect` | 98-101 | `board` | Busca a placa na API oficial com o token vigente. |
| `apply.effectiveSettings` | 107-122 | `saved` | Junta os padrões do manifesto com os ajustes salvos pelo painel. |
| `apply.getSettings` | 124-127 | none | Devolve configurações efetivas com a lista de lojas. |
| `apply.applySettings` | 129-136 | `patch` | Grava o ajuste do painel e devolve as configurações novas. |
| `apply.getState` | 138-141 | none | Devolve estado salvo junto com catálogo de placas e lojas. |
| `apply.applyTarget` | 143-149 | `boardId, centavos` | Grava ou limpa o preço alvo de uma placa. |
| `apply.refresh` | 151-175 | none | Roda a coleta completa e persiste ofertas e histórico. |
<!-- agents-index:end -->

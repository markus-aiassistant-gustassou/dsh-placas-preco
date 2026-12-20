# dsh-placas-preco

<!-- agents-index:begin -->
## Index

### `client.js`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `translate` | 33-33 | `key` | Tradutor ativo ligado pelo apply do cliente. |
| `t` | 223-225 | `key` | Atalho para o tradutor ativo. |
| `endpoint` | 228-230 | `path` | Monta o endereço das rotas do host a partir da base do documento. |
| `api` | 236-257 | `path, options = {}` | Chama as rotas do host e converte erro HTTP em exceção com a mensagem do servidor. |
| `formatBRL` | 260-263 | `cents` | Formata centavos como moeda brasileira para exibição. |
| `centsToInput` | 266-268 | `cents` | Formata centavos como texto editável no campo de alvo. |
| `inputToCents` | 275-283 | `value` | Converte o texto digitado em centavos. |
| `inputValue` | 289-292 | `event` | Extrai o texto de um evento de campo de entrada. |
| `openSettings` | 295-314 | `ctx` | Rota de configurações do pacote, sem lançar quando indisponível. |
| `openSettings.step` | 301-308 | none | Procura a raiz de configurações na página e rola até ela. |
| `PanelIcon` | 316-324 | none | Desenha o ícone da placa mãe usado na barra lateral. |
| `BoardCard` | 331-398 | `board, summary, actions` | Desenha o cartão de uma placa com preço, alvo e oferta. |
| `Panel` | 400-613 | `props` | Página principal do painel de preços. |
| `Field` | 615-621 | `label, hint, control` | Campo rotulado da página de configurações. |
| `BundleSettings` | 623-726 | `props` | Formulário de configurações do pacote. |

### `index.js`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `readVersion` | 23-29 | none | Lê a versão a cada montagem, para refletir o pacote em disco. |
| `loadCatalog` | 32-38 | none | Lê o catálogo de placas e lojas. |
| `apply` | 53-151 | `ctx, applied` | Monta as rotas do painel. |
| `apply.effectiveSettings` | 65-80 | `saved` | Junta os padrões do manifesto com os ajustes salvos pelo painel. |
| `apply.getSettings` | 82-85 | none | Devolve configurações efetivas com a lista de lojas. |
| `apply.applySettings` | 87-94 | `patch` | Grava o ajuste do painel e devolve as configurações novas. |
| `apply.getState` | 96-99 | none | Devolve estado salvo junto com catálogo de placas e lojas. |
| `apply.applyTarget` | 101-107 | `boardId, centavos` | Grava ou limpa o preço alvo de uma placa. |
| `apply.refresh` | 109-132 | none | Roda a coleta completa e persiste ofertas e histórico. |
<!-- agents-index:end -->

# lib

<!-- agents-index:begin -->
## Index

### `collect.js`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `searchUrlFor` | 23-28 | `store, board` | Monta a URL de busca da loja para a placa. |
| `productUrlFor` | 35-38 | `store, board` | Monta a URL do produto Kabum pelo código, quando existe. |
| `parseFor` | 47-57 | `store, board, html, url` | Escolhe o tradutor da loja para a página buscada. |
| `bestOffer` | 63-72 | `offers` | Escolhe a oferta de menor preço entre as encontradas. |
| `pool` | 79-89 | `items, concurrency, worker` | Executa tarefas com limite de concorrência. |
| `failureReason` | 96-107 | `error` | Classifica a falha de uma leitura em um rótulo curto para o painel. |
| `collectAll` | 121-266 | `options` | Roda a coleta completa e devolve ofertas, estado por loja e registros para o histórico. |
| `collectAll.note` | 140-144 | `storeId, status, reason` | Registra o estado parcial de uma loja durante a coleta. |
| `collectAll.recordOffer` | 164-184 | `combo, offer, via` | Grava oferta e registro de histórico de uma combinação. |

### `config.js`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `resolveConfig` | 50-62 | `applied` | Normaliza a configuração já validada. |
| `resolveConfig.bounded` | 52-53 | `value, fallback, min, max` | Limita número ao intervalo válido ou devolve o padrão. |

### `fetch-page.js`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `PageFetchError.constructor` | 27-31 | `message, status` | Guarda mensagem e status HTTP da loja. |
| `defaultChromiumCacheDir` | 35-37 | none | Devolve o cache padrão do Playwright na home do usuário. |
| `findChromium` | 46-73 | `options = {}` | Localiza o binário do Chromium. |
| `findChromium.versionsOf` | 56-63 | `prefix` | Lista versões instaladas do prefixo em ordem decrescente. |
| `fetchDirect` | 81-96 | `url, options = {}` | Leitura direta por HTTP. |
| `fetchBrowser` | 104-147 | `url, options = {}` | Leitura pelo Chromium em modo sem tela, com despejo do DOM final. |

### `modelo.js`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `brlToCentavos` | 21-32 | `value` | Converte um valor em reais para centavos inteiros. |
| `normalizeText` | 40-48 | `value` | Texto normalizado para comparação: sem acento, minúsculas e a grafia "wi-fi" junto como "wifi". |
| `tokensOf` | 55-57 | `value` | Tokens alfanuméricos do título, na ordem em que aparecem. |
| `hasSequence` | 63-76 | `tokens, sequence` | Verifica se a sequência aparece consecutiva nos tokens. |
| `titleMatchesBoard` | 85-94 | `title, board` | O título pertence à placa do catálogo? |

### `routes.js`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `RouteError.constructor` | 22-26 | `statusCode, code, message` | Guarda status, código e mensagem do erro de rota. |
| `isLoopbackAddress` | 30-37 | `address` | Verifica se o endereço é IPv4 de loopback ou IPv6 local. |
| `isLoopbackHostname` | 40-44 | `hostname` | Verifica se o Host é localhost ou loopback. |
| `trusted` | 51-76 | `req` | Se a requisição pode entrar em qualquer rota do painel. |
| `send` | 84-89 | `res, status, payload` | Responde JSON sem cache. |
| `fail` | 97-99 | `res, status, code, message` | Responde erro padronizado em JSON. |
| `requireMethod` | 108-113 | `req, res, method` | Confere o método e responde 405 quando não bate. |
| `readJson` | 121-136 | `req, limit = 65536` | Lê um corpo JSON com limite. |
| `failFromError` | 143-147 | `res, error, deps` | Traduz exceção conhecida em resposta HTTP ou erro 500 genérico. |
| `createRoutes` | 166-265 | `deps` | Monta o handler HTTP. |
| `createRoutes.handler` | 167-264 | `req, res` | Atende uma requisição do painel nas rotas do prefixo. |

### `state.js`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `emptyState` | 31-33 | none | Devolve o estado inicial vazio do painel. |
| `timeOfText` | 40-43 | `value` | Hora de um texto ISO, ou NaN quando ausente ou inválido. |
| `latestTextTime` | 50-62 | `values` | Maior horário válido entre os textos dados, ou null sem nenhum válido. |
| `isText` | 65-67 | `value` | Verifica string não vazia após aparar espaços. |
| `positiveCents` | 70-72 | `value` | Converte valor para centavos inteiros positivos ou null. |
| `nonNegativeCents` | 75-78 | `value` | Converte valor para centavos inteiros maiores ou iguais a zero ou null. |
| `normalizeSettings` | 85-102 | `raw` | Normaliza as configurações mutáveis vindas do painel. |
| `normalizeSettings.bounded` | 88-89 | `value, min, max` | Limita número ao intervalo válido ou devolve undefined. |
| `normalizeState` | 109-179 | `raw` | Normaliza qualquer documento para o formato conhecido. |
| `openStateStore` | 185-253 | `options` | Abre o store do estado. |
| `openStateStore.read` | 191-210 | none | Lê e normaliza o estado, degradando para vazio em erro. |
| `openStateStore.write` | 212-230 | `state` | Grava o estado normalizado por troca atômica com fsync. |
| `openStateStore.update` | 238-250 | `mutator` | Aplica uma mudança sobre uma cópia do estado atual e grava. |
<!-- agents-index:end -->

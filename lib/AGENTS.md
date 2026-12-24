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

### `discover.js`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `discoveryDue` | 31-35 | `lastDiscoveryAt, nowMs` | A descoberta está vencida? |
| `parseAllFor` | 44-48 | `store, html, url` | Escolhe o tradutor de leitura completa conforme o tipo da loja. |
| `evidenceRank` | 55-57 | `evidence` | Peso da evidência: provável vale menos que prova de 4 slots. |
| `effectivePrice` | 64-66 | `offer` | Preço efetivo para comparar ofertas, Pix com reserva no cartão. |
| `candidateFrom` | 75-99 | `classified, offer, storeId` | Monta a candidata agregada a partir do título classificado e da oferta. |
| `memorySpecWindows` | 108-115 | `text` | Recorta trechos da página ao redor de menções a slots ou DIMM, para a prova valer só para a ficha do produto, e não para kits de memória ou recomendações de outros produtos na mesma página. |
| `discoverBoards` | 129-225 | `options` | Busca placas novas nas lojas ativas. |
| `discoverBoards.recordOffers` | 145-151 | `combo, offers` | Classifica cada oferta e guarda as candidatas encontradas. |
| `mergeCandidates` | 239-315 | `previous, found, options = {}` | Mescla as candidatas encontradas com as pendentes do estado. |
| `mergeCandidates.isKnown` | 252-255 | `candidate` | Verdadeiro quando a candidata já é placa conhecida do catálogo ou aprovada. |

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
| `slotEvidence` | 115-121 | `text` | Prova de quantidade de slots num texto de título ou de página do produto. |
| `hasAcceptedChipset` | 128-130 | `title` | O título menciona algum chipset LGA 1700 aceito na descoberta? |
| `classifyDiscoveryTitle` | 153-216 | `title` | Classifica um título de anúncio como candidata a placa nova LGA 1700 DDR4. |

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
| `createRoutes` | 169-289 | `deps` | Monta o handler HTTP. |
| `createRoutes.handler` | 170-288 | `req, res` | Atende uma requisição do painel nas rotas do prefixo. |

### `state.js`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `emptyState` | 32-46 | none | Devolve o estado inicial vazio do painel. |
| `timeOfText` | 53-56 | `value` | Hora de um texto ISO, ou NaN quando ausente ou inválido. |
| `latestTextTime` | 63-75 | `values` | Maior horário válido entre os textos dados, ou null sem nenhum válido. |
| `isText` | 78-80 | `value` | Verifica string não vazia após aparar espaços. |
| `positiveCents` | 83-85 | `value` | Converte valor para centavos inteiros positivos ou null. |
| `nonNegativeCents` | 88-91 | `value` | Converte valor para centavos inteiros maiores ou iguais a zero ou null. |
| `normalizeSettings` | 98-116 | `raw` | Normaliza as configurações mutáveis vindas do painel. |
| `normalizeSettings.bounded` | 101-102 | `value, min, max` | Limita número ao intervalo válido ou devolve undefined. |
| `tokenList` | 128-135 | `value` | Lista de tokens de uma regra de título, em minúsculas e sem repetição vazia. |
| `normalizeDiscoveredBoard` | 142-162 | `raw` | Normaliza uma placa descoberta aprovada para o formato do catálogo. |
| `normalizeCandidate` | 169-195 | `raw` | Normaliza uma candidata pendente de descoberta. |
| `normalizeCandidate.seenAt` | 177-177 | `value` | Mantém o texto somente quando é data válida, senão vazio. |
| `normalizeState` | 202-308 | `raw` | Normaliza qualquer documento para o formato conhecido. |
| `openStateStore` | 314-382 | `options` | Abre o store do estado. |
| `openStateStore.read` | 320-339 | none | Lê e normaliza o estado, degradando para vazio em erro. |
| `openStateStore.write` | 341-359 | `state` | Grava o estado normalizado por troca atômica com fsync. |
| `openStateStore.update` | 367-379 | `mutator` | Aplica uma mudança sobre uma cópia do estado atual e grava. |
<!-- agents-index:end -->

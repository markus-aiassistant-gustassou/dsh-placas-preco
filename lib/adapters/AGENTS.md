# adapters

<!-- agents-index:begin -->
## Index

### `kabum.js`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `extractNextData` | 22-31 | `html` | Extrai e analisa o JSON embutido da página. |
| `toOffer` | 37-50 | `candidate` | Normaliza candidato da Kabum para o formato de oferta. |
| `collectCandidates` | 57-100 | `data` | Coleta os objetos de produto espalhados pelo JSON da página. |
| `collectCandidates.walk` | 60-97 | `value, parentName` | Percorre o JSON procurando objetos de produto com preço. |
| `byPrice` | 106-110 | `a, b` | Ordena ofertas pelo menor preço primeiro. |
| `parseKabumSearchHtml` | 118-126 | `html, board` | Ofertas da página de busca da KaBuM!. |
| `metaTitle` | 133-138 | `html` | Título vindo das meta tags, para o fallback por JSON-LD. |
| `parseKabumProductHtml` | 147-177 | `html, board` | Oferta da página de produto da KaBuM!. |

### `listing.js`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `decodeEntities` | 20-32 | `value` | Decodifica as entidades HTML mais comuns nos títulos e preços. |
| `htmlToText` | 39-45 | `html` | Remove scripts e estilos e transforma o HTML em texto corrido. |
| `parseCardPrices` | 52-80 | `text` | Classifica os preços de um cartão em Pix e cartão. |
| `truncateBeforeNextCard` | 87-92 | `text, from` | Corta o texto do cartão antes do título do cartão seguinte. |
| `parseListingHtml` | 101-149 | `html, board, baseUrl` | Extrai ofertas de uma página de busca renderizada. |

### `mercadolivre.js`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `blockedStatus` | 21-23 | `collectedAt` | Devolve o estado bloqueado do Mercado Livre com o motivo da versão 2. |
<!-- agents-index:end -->

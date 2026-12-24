# dsh-placas-preco

<!-- agents-index:begin -->
## Index

### `index.js`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `readVersion` | 26-32 | none | Lê a versão a cada montagem, para refletir o pacote em disco. |
| `loadCatalog` | 35-41 | none | Lê o catálogo de placas e lojas. |
| `apply` | 56-340 | `ctx, applied` | Monta as rotas do painel. |
| `apply.mlFail` | 70-78 | `error` | Traduz erro do Mercado Livre em erro HTTP com mensagem simples. |
| `apply.mlSaveCredentials` | 80-87 | `input` | Salva credenciais do aplicativo no cofre e devolve o estado. |
| `apply.mlExchange` | 89-95 | `code, redirectUri` | Troca o código de autorização por token e devolve a conexão. |
| `apply.mlCollect` | 100-103 | `board` | Busca a placa na API oficial com o token vigente. |
| `apply.effectiveSettings` | 109-125 | `saved` | Junta os padrões do manifesto com os ajustes salvos pelo painel. |
| `apply.getSettings` | 127-130 | none | Devolve configurações efetivas com a lista de lojas. |
| `apply.applySettings` | 132-139 | `patch` | Grava o ajuste do painel e devolve as configurações novas. |
| `apply.getState` | 141-144 | none | Devolve estado salvo junto com catálogo de placas e lojas. |
| `apply.combinedBoards` | 150-157 | `state` | Catálogo fixo mais placas descobertas já aprovadas, sem repetir id. |
| `apply.applyTarget` | 159-165 | `boardId, centavos` | Grava ou limpa o preço alvo de uma placa. |
| `apply.collectAndStore` | 177-260 | `targetBoards, replaceAll` | Roda a coleta das placas pedidas e grava o resultado. |
| `apply.refresh` | 262-265 | none | Roda a coleta completa e persiste ofertas e histórico. |
| `apply.refreshBoard` | 268-273 | `boardId` | Coleta uma placa só e grava o resultado sobre as ofertas dela. |
| `apply.addDiscovered` | 276-286 | `key` | Aprova uma candidata e passa a acompanhar a placa dela. |
| `apply.dismissDiscovered` | 289-297 | `key` | Ignora uma candidata para ela não voltar a aparecer. |
| `apply.removeDiscovered` | 300-314 | `boardId` | Remove uma placa descoberta já aprovada do acompanhamento. |
<!-- agents-index:end -->

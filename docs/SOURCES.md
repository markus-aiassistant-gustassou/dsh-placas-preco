# Sondagem de fontes e catálogo

Levantamento feito em 20 de dezembro de 2026, a partir deste ambiente, com leitura direta por HTTP e, quando necessário, com o Chromium instalado no cache do Playwright.

## Lojas

| Loja | Endereço de busca usado | Resultado |
|---|---|---|
| KaBuM! | Página do produto por código e busca `/busca/` | Leitura direta funciona. A página do produto traz Pix e cartão em `product.prices`. |
| Pichau | `/catalogsearch/result/?q=` | Direto devolve 403. Pelo Chromium abre com preços. |
| Terabyte | `/busca?str=` | Direto devolve 403. Pelo Chromium abre com preços. |
| Gigantec | `/catalogsearch/result/?q=` | Direto devolve 403. Pelo Chromium abre com preços. |
| Guerra Digital | `/search/?q=` | Pelo Chromium abre com o modelo e preços. O endereço foi descoberto no formulário da página inicial. |
| FGTEC | `/catalogsearch/result/?q=` | Leitura direta respondeu citando o modelo. |
| CIA PC | `/loja/busca.php?loja=ppqeeyus&palavra_busca=` | Página responde "produto não encontrado" para B760M-A D4. Sem oferta honesta até existir anúncio. |
| Alligator Shop | `/produtos?q=` | Pelo Chromium abre e lista modelos do catálogo, como a MSI PRO B760M-P DDR4. |
| ITX Gamer | `/busca?str=` | Abre, mas sem o modelo no texto nos primeiros segundos. Fica como sem oferta ou erro conforme a coleta. |
| Patoloco | `/busca/?buscar-por=` | A busca do modelo não retornou resultados no teste. |
| Mercado Livre | API oficial e listagem | API sem credencial devolveu 403 "forbidden". A listagem parou no login mesmo no Chromium. Bloqueado na versão 1, com entrada pela API oficial na versão 2. |

## Placas do catálogo inicial

Critério de inclusão: socket LGA 1700 e 4 slots de memória DDR4.

| Placa | Conferência de 4 slots | Código na KaBuM! |
|---|---|---|
| ASUS Prime B760M-A D4 | Página oficial ASUS Brasil, ficha técnica com 4 x DIMM | 404816 |
| ASUS TUF Gaming B760M-Plus D4 | Página oficial ASUS Brasil, ficha técnica com 4 x DIMM | sem código confirmado |
| Gigabyte B760M Gaming Plus WiFi DDR4 | Título do anúncio na KaBuM! declara 4 slots | 1055366 |
| Gigabyte B760M DS3H DDR4 | Anúncio localizado na KaBuM!. A página oficial da Gigabyte bloqueia robôs, então a ficha não pôde ser lida neste ambiente | 429940 |
| MSI PRO B760M-P DDR4 | Título do anúncio na KaBuM! declara 4x DDR4 | 1055300 |

## Fora do catálogo inicial

* ASUS Prime B760M-K D4 e Gigabyte B760M Gaming AC DDR4: 2 slots, fora do critério.
* ASRock B760M Pro RS/D4: nenhuma oferta brasileira confirmada na sondagem. Na KaBuM! só apareceu a variante DDR5. Pode entrar em versão futura se houver anúncio e confirmação de slots.
* "MSI B760M Gaming Plus WiFi DDR4": nome não localizado como produto MSI. Os equivalentes MSI com 4 slots DDR4 entram pelo modelo PRO B760M-P DDR4.

## Casos que o filtro de título precisa rejeitar

* ASUS PRIME B760M-A WIFI II e B760M-A II: DDR5, apesar do nome quase igual.
* ASUS B760M-AYW WiFi D4: 2 slots. O token seguinte a "b760m" é "ayw", não "a".
* Gigabyte B760M Gaming AC DDR4 WiFi: 2 slots, sem a sequência "gaming plus wifi".
* MSI PRO B760M-P DDR5: token "ddr5" exclui mesmo com a sequência do modelo certa.

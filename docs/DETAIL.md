# Preços de placas

Acompanha placas-mãe LGA 1700 com 4 slots DDR4 nas principais lojas brasileiras e mostra, em um painel na barra lateral do DSH, o menor preço de cada placa, a loja da oferta, a variação registrada e o menor preço já visto.

## Como usar

1. Abra o painel "Preços de placas" na barra lateral.
2. Aperte o botão atualizar, no topo do painel, para buscar os preços nas lojas.
3. Para ser avisado visualmente, defina um preço alvo em cada placa. Quando alguma oferta ficar abaixo do alvo, o cartão ganha o destaque "abaixo do alvo".
4. Toque no link "Ver oferta" para abrir a página do produto na loja.

A coleta roda somente quando você aperta atualizar. Abrir o painel mostra a última coleta salva.

## Placas novas encontradas pela coleta

Na coleta completa, no máximo uma vez por dia, o plugin também procura modelos LGA 1700 DDR4 fora do catálogo nas lojas ativas. Nada entra no painel sozinho: os candidatos aparecem na seção "Placas novas encontradas", com a melhor oferta vista e o nível de evidência dos 4 slots. Você toca em Adicionar ao painel para acompanhar a placa, ou em Ignorar para ela não voltar a aparecer.

A evidência pode vir do anúncio, quando ele declara 4 slots, da página do produto, quando a leitura direta confirma, ou ficar como provável pelo chipset, caso em que o aviso pede para conferir antes de adicionar. Chipsets aceitos são B660, B760, H670, Z690 e Z790 com DDR4 explícito. A linha H610 fica fora porque quase todos os modelos têm 2 slots. O Mercado Livre não participa da descoberta nesta versão, mas coleta normalmente as placas já aprovadas. Um interruptor nas configurações desliga a descoberta.

## Como o preço é buscado

Cada loja é lida primeiro de forma direta. Quando a leitura direta falha, por exemplo com o erro 403 das proteções de loja, a página é aberta no Chromium em modo sem tela e o preço é lido da página já renderizada. Loja que mesmo assim não entregar preço aparece como bloqueada ou sem oferta, nunca com valor inventado.

O título do anúncio precisa casar com o modelo por tokens inteiros. Variante DDR5, variante de 2 slots e acessório são rejeitados mesmo quando o nome é parecido.

## Limitações essenciais

* Mercado Livre entra pela API oficial quando o usuário conecta um aplicativo de desenvolvedor na seção Mercado Livre das configurações do plugin. Sem essa conexão, a fonte aparece bloqueada. A busca descarta anúncio usado e com envio internacional. A senha da conta do Mercado Livre nunca é pedida.
* Frete, cupom e parcelamento não entram na comparação. O painel mostra o preço no Pix quando a página deixa claro e o preço no cartão quando publicado.
* O plugin não faz login em loja nenhuma, não resolve tela de verificação e não guarda senha.
* O caminho pelo navegador depende de um Chromium instalado no ambiente onde o DSH roda. Sem ele, as lojas desse caminho aparecem bloqueadas com o motivo no log.

## Onde o estado fica

Preços alvo, última coleta e histórico ficam em `state.json` dentro da pasta do plugin nos dados do DSH, com gravação atômica. Remover o plugin pelo gerenciador de plugins não apaga esse arquivo por esta versão.

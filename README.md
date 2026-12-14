<p align="center">
  <a href="https://edy-closet.edy-scanurl-family-worker.workers.dev/"><img src="docs/media/capa.jpg" alt="EDY CLOSET — Código Sombrio II. Relíquia, Oni e Fenrir na arara" width="100%"></a>
</p>

<p align="center">
  <a href="https://edy-closet.edy-scanurl-family-worker.workers.dev/"><img alt="Demonstração no Cloudflare Workers" src="https://img.shields.io/badge/Demo-Cloudflare%20Workers-f38020?style=flat-square&logo=cloudflare&logoColor=white"></a>
  <img alt="HTML5" src="https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white">
  <img alt="CSS" src="https://img.shields.io/badge/CSS-663399?style=flat-square&logo=css&logoColor=white">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-181818?style=flat-square&logo=javascript&logoColor=F7DF1E">
  <img alt="SVG e WebP" src="https://img.shields.io/badge/SVG%20%2B%20WebP-a91a29?style=flat-square">
</p>

<p align="center">
  <a href="https://edy-closet.edy-scanurl-family-worker.workers.dev/"><strong>Abrir a loja →</strong></a> ·
  <a href="https://edy-closet.edy-scanurl-family-worker.workers.dev/colecao">Ver coleção</a> ·
  <a href="https://edy-gomes-portfolio-v2.edy-scanurl-family-worker.workers.dev/work/edy-closet">Comparar as cores do Oni no portfólio</a> ·
  <a href="#tecnologias">Tecnologias</a> ·
  <a href="#executar-localmente">Executar localmente</a> ·
  <a href="docs/README.md">Documentação</a>
</p>

---

# EDY CLOSET

Vitrine interativa de streetwear criada por [Edmilson Gomes](https://github.com/EDY075). Na coleção **Código Sombrio II**, cada peça traz o monograma EC no peito e uma ilustração nas costas com um trecho de código. A arara reúne **11 camisetas oversized, 12 moletons e 2 jaquetas**.

[![Arara da EDY CLOSET com o moletom Oni ao centro](docs/media/arara.jpg)](https://edy-closet.edy-scanurl-family-worker.workers.dev/)

## Experimente a coleção

1. Abra a [camiseta Relíquia](https://edy-closet.edy-scanurl-family-worker.workers.dev/#estampa=reliquia&face=back). Escolha uma cor e observe a transição que começa no centro da peça.
2. Use as setas ou deslize para comparar as outras estampas. A vitrine mantém a cor, o tamanho e o lado que você escolheu.
3. Toque na roupa para virar. A lupa aproxima a estampa das costas ou o monograma do peito.
4. Adicione uma combinação à sacola e compare com outra. Você pode ajustar a quantidade e remover itens.

![Camiseta Relíquia na tela de produto com opções de cor e tamanho](docs/media/reliquia.jpg)

### No celular

<p align="center">
  <img src="docs/media/arara-mobile.jpg" alt="Cabides na vitrine móvel" width="31%">
  <img src="docs/media/medusa.jpg" alt="Estampa Medusa em uma camiseta off-white" width="31%">
  <img src="docs/media/sacola.jpg" alt="Sacola com a camiseta selecionada" width="31%">
</p>

| Ação | Celular | Computador |
| --- | --- | --- |
| Explorar a arara | Deslize pelos cabides e toque para destacar | Arraste, use a roda do mouse ou as setas |
| Abrir a peça | Toque de novo na peça destacada | Clique na peça central ou em **Ver peça** |
| Trocar de produto | Deslize sobre a roupa ou toque nas setas | Use ← e →, clique nas setas ou arraste |
| Ver o outro lado | Toque na roupa | Clique na roupa ou pressione Enter com a peça em foco |
| Ampliar até 5× | Use dois dedos ou toque na lupa | Use a lupa, a roda do mouse ou as teclas + e − |
| Sair do zoom | Toque no X ou na porcentagem | Pressione Esc ou clique no X |

### Detalhe das estampas

A arara usa prévias leves. Ao ampliar as costas, o navegador carrega a ilustração de 1122 × 1402 pixels e desenha as letras em curvas SVG. Com o zoom aberto, arrastar move a imagem sem trocar a peça.

[![Detalhes da máscara e da tipografia da estampa Oni](docs/media/oni-zoom.jpg)](https://edy-closet.edy-scanurl-family-worker.workers.dev/#estampa=oni&face=back)

## Tecnologias

| Tecnologia | Uso na vitrine |
| --- | --- |
| HTML e CSS | Layout responsivo, máscaras, iluminação e textura |
| JavaScript e Pointer Events | Arraste, toque, pinça e navegação entre produtos |
| Web Animations API e `requestAnimationFrame` | Balanço dos cabides, virada e transição de cor |
| SVG e WebP | Letras vetoriais, símbolos, filtros de cor e fotos das roupas |
| History API e Web Storage | Links de produto, preferência de símbolo e sacola da sessão |
| Cloudflare Workers | Hospedagem dos arquivos estáticos de [public/](public/) |

A interface usa **Instrument Serif** e **Inter Tight**. As animações respeitam a preferência de redução de movimento do dispositivo.

## Executar localmente

Clone o repositório e abra [public/index.html](public/index.html) no navegador. O site funciona sem instalação de dependências.

```sh
git clone https://github.com/EDY075/edy-closet.git
cd edy-closet
```

Para testar com um servidor HTTP, use Python 3 na raiz do projeto.

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory public
```

Acesse [a arara local](http://127.0.0.1:8080/) ou [o catálogo](http://127.0.0.1:8080/colecao.html).

## Organização do projeto

| Arquivo | Responsabilidade |
| --- | --- |
| [catalog.js](public/catalog.js) | Nomes, modelos, preços demonstrativos e cores |
| [rail.js](public/rail.js) e [passagem.js](public/passagem.js) | Arara, posição do cabide e abertura do produto |
| [detail.js](public/detail.js), [produto.js](public/produto.js) e [zoom.js](public/zoom.js) | Seleção, comparação e ampliação |
| [prints.js](public/prints.js), [gravuras.js](public/gravuras.js) e [tecido.js](public/tecido.js) | Composição das estampas e acabamento |
| [colecao.js](public/colecao.js) | Busca e galeria de peças, artes e símbolos |
| [store.js](public/store.js) e [shop.js](public/shop.js) | Estado da sessão e sacola |
| [Documentação](docs/README.md) | Personalização, arquitetura e roteiro de testes |

## Créditos e limites da demonstração

Os preços, medidas, cores e gramaturas são ilustrativos. A sacola funciona no navegador, sem cobrança ou envio de pedidos. As simulações de estampa precisam de prova física antes da produção.

As fotos base das roupas e a referência de interação vêm da [demonstração Offday](https://offday-rail-demo.netlify.app/). As ilustrações da coleção foram geradas com auxílio de IA e compostas com tipografia vetorial. A [Berzerk](https://berzerk.com.br/collections/oversized) foi referência de estilo. Consulte os [avisos das fontes](public/assets/google_fonts/). Os materiais de terceiros permanecem sob os direitos dos respectivos titulares.

Projeto de [Edmilson Gomes](https://github.com/EDY075) · [LinkedIn](https://www.linkedin.com/in/edmilsongomes21/)

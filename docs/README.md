# Guia da EDY CLOSET

[Voltar à apresentação](../README.md) · [Abrir demonstração](https://edy-closet.edy-scanurl-family-worker.workers.dev/)

## Fluxo da loja

A arara e a tela de produto usam [index.html](../public/index.html). A coleção em grade usa [colecao.html](../public/colecao.html). As duas páginas consultam o mesmo catálogo e compartilham a sacola na aba do navegador.

```mermaid
flowchart LR
    A[Arara] --> B[Produto]
    A --> C[Catálogo]
    C --> B
    B --> D[Sacola]
    B -->|Anterior ou próxima| B
    B -->|Voltar| A
    D -->|Continuar comprando| B
```

O endereço de uma peça usa o identificador da estampa. Por exemplo, [Medusa em off-white, tamanho G](https://edy-closet.edy-scanurl-family-worker.workers.dev/#estampa=medusa&face=back&cor=off-white&tamanho=G). A troca de peça atualiza a entrada atual no histórico. Use **Arara** para retornar ao último cabide selecionado.

## Movimento e confirmação

Ao deslizar ou clicar em uma seta, o cabide anterior permanece visível até a próxima imagem estar pronta. Os dois cabides percorrem o varão em 480 ms. Com as setas do teclado a troca é imediata.

A sacola registra o item no instante da confirmação. Ao clicar ou tocar no botão, uma miniatura com o lado e a cor escolhidos acompanha o gesto até o ícone em 520 ms. O contador destaca a chegada. Com redução de movimento, a mensagem e a quantidade confirmam a compra sem deslocamento.

## Como personalizar

- Edite [catalog.js](../public/catalog.js) para mudar o nome, preço ou texto de um modelo. O campo `id` identifica a foto base e `art` identifica a estampa.
- As vistas de frente, costas e perfil ficam em [garments](../public/assets/garments/). Ao substituir uma foto, revise o eixo do gancho, a gola e os limites das mangas em [detail.js](../public/detail.js).
- Coloque a ilustração em [loja](../public/assets/loja/) e as duas prévias de tecido em [aplicacoes](../public/assets/aplicacoes/). O nome do arquivo segue o identificador da estampa, com os sufixos `-claro` e `-escuro` nas prévias.
- Em [prints.js](../public/prints.js), `plate` posiciona os elementos gráficos e `backFit` calcula o tamanho nas camisetas. Ao trocar o texto de uma estampa, atualize as curvas em [gravuras.js](../public/gravuras.js) e gere as duas prévias correspondentes.
- A frente usa um símbolo de [logos](../public/assets/logos/). O catálogo permite comparar cinco opções. A seleção usa o armazenamento local quando disponível.
- O arquivo [mascaras-locais.css](../public/assets/mascaras-locais.css) incorpora as bases para a textura ampliada no modo offline. Se trocar fotos, sincronize essas máscaras.

## Medidas da simulação

| Tamanho | Largura da camiseta | Largura estimada da arte |
| --- | --- | --- |
| P | 54 cm | 43 cm |
| M | 57 cm | 46 cm |
| G | 60 cm | 49 cm |
| GG | 63 cm | 52 cm |

O início da arte fica a aproximadamente 10 cm da gola no modelo digital. Os moletons e as jaquetas usam posicionamento próprio. A trama fina exibida no zoom é simulada. Valide escala, resolução e área útil com uma amostra antes de imprimir.

## Roteiro de verificação

1. Abra a arara em uma janela estreita e em uma larga. Confira o gancho durante o arraste e durante o retorno do produto.
2. Na camiseta Relíquia, veja as mangas e a barra dos dois lados. Compare Original e Cobalto.
3. Selecione GG e Tangerina, passe para outra peça e confira se tamanho, cor e lado foram mantidos.
4. Passe da última peça para a primeira. Abra a lupa e arraste a estampa. O produto deve continuar o mesmo.
5. Adicione duas combinações à sacola. Recarregue a página, confira as quantidades e remova um item. Com o armazenamento bloqueado, a sacola existe apenas em memória.
6. Ative a redução de movimento e repita o fluxo usando Tab, Enter, as setas e Esc.

## Hospedagem

A pasta [public/](../public/) contém o site estático completo. A demonstração usa Cloudflare Workers com o diretório de arquivos estáticos apontado para essa pasta. Os arquivos em [media/](media/) servem à documentação. A página [opcoes.html](../public/opcoes.html) registra cinco variações de interface com uma sacola de teste separada.

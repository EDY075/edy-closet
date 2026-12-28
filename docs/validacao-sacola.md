# Confirmação de remoção na sacola

O controle de remoção informa o produto, a cor, o tamanho, o símbolo alternativo quando houver e a quantidade atual. Cancelar preserva as linhas, o total e o foco. Confirmar remove a linha inteira, atualiza a sessão e move o foco para a próxima opção disponível. A última remoção leva ao botão de retorno à loja.

A sacola fica no armazenamento de sessão da aba. A vitrine não oferece limpeza manual em lote. O botão “Continuar comprando” apenas fecha a sacola.

## Verificação local

Com Chrome e playwright-core disponíveis no Node, execute `node testes/sacola.cjs` na raiz do projeto. O teste carrega o HTML, os estilos e os scripts locais, interrompe as requisições de mídia e usa duas linhas fictícias. Nenhum pedido é enviado.

Passaram o ajuste da quantidade antes de remover, o cancelamento, a confirmação pelo teclado, a persistência após recarregar, a transição ao estado vazio e a verificação do foco. O botão de remoção ficou acessível, com área mínima de 44 × 44 pixels CSS, nas 20 dimensões verificadas.

| Grupo | Viewports em pixels CSS |
| --- | --- |
| Celular | 320 × 568, 358 × 568, 360 × 800, 390 × 844, 430 × 932 |
| Paisagem | 509 × 479, 511 × 479, 511 × 481 |
| Tablet | 768 × 1024, 820 × 1180, 1024 × 768 |
| Notebook | 1024 × 600, 1280 × 720, 1280 × 800, 1366 × 768, 1440 × 900, 1536 × 864 |
| Desktop | 1920 × 1080, 2560 × 1440, 3840 × 2160 |

A matriz usou Chrome isolado, movimento reduzido e nome do produto em 23 e 46 pixels. Ficam pendentes o zoom do sistema, aparelhos físicos, leitor de tela, imagens reais e a inspeção visual do diálogo nativo. O teste verifica a mensagem e a resposta desse diálogo, sem registrar capturas de tela.

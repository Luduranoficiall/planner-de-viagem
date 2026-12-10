# Arquitetura do Planner de Viagem

## Decisão central

Eu construí HTML, CSS e JavaScript puros, sem framework, sem fonte externa e sem chamada de rede. O produto precisa abrir rápido, funcionar como arquivo estático e continuar fácil de auditar.

## Camadas

1. `assets/core.js` guarda o esquema das seções, as regras puras deste nicho, o resumo e o CSV. Ele funciona no navegador e no Node, o que permite testar a mesma lógica que a tela usa.
2. `assets/app.js` guarda estado, eventos, renderização e persistência.
3. `index.html` guarda estrutura semântica, rótulos, avisos e preço.
4. `assets/styles.css` guarda responsividade, foco visível e impressão.

## Modelo de dados

A viagem guarda destino, datas, orçamento e notas. O roteiro, o gasto e o item de mala guardam o identificador da viagem, o que permite várias viagens no mesmo aparelho sem misturar os registros.

## Regras

* O fim da viagem não fica antes do início.
* Noites são a diferença de datas em UTC, e bate e volta resulta em zero.
* Eu não converto moeda nem busco cotação, porque o produto não faz chamada de rede.
* Código de reserva é texto livre digitado pela pessoa e fica só no aparelho.
* Data digitada precisa existir no calendário.
* Valor em reais e quantidade não ficam abaixo de zero.

## Segurança

A página declara Content Security Policy restritiva em meta. Todo texto da pessoa passa por escape de HTML antes da renderização. O CSV usa aspas, dobra aspas internas e neutraliza campo iniciado por sinal de fórmula. Não há `eval`, script externo ou envio de dados.

A CSP em meta não substitui cabeçalhos do servidor em uma publicação futura. Eu registro esse limite para a etapa de publicação. O localStorage não é criptografado, e a página diz isso com todas as letras em vez de prometer proteção que eu não entrego.

## Acessibilidade e responsividade

Eu usei rótulo em cada campo, link para pular ao conteúdo, foco visível, mensagens com `aria-live`, contraste forte e uma coluna no celular. Os cartões quebram texto longo para evitar sobreposição.

## Persistência

A chave `luduran.planner-viagem.v1` guarda um objeto com as seções deste produto no localStorage. A leitura inválida volta para estado vazio sem quebrar a página. Não há sincronização entre aparelhos.

## Testes

`tests/test.js` usa apenas o módulo `assert` do Node. A suíte prova as regras próprias do nicho, o resumo, a validação, o escape e o CSV. A conferência visual e de teclado continua necessária antes de qualquer publicação.

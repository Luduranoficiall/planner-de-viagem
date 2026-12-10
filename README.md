# Planner de Viagem

Eu sou Lucas Duran, fundador da Luduranoficiall. Eu criei este planner para você organizar várias viagens, o roteiro dia a dia, o estimado contra o gasto real e a mala, com tudo salvo no seu próprio aparelho.

## Preço

* Português: a partir de R$ 67.
* Inglês: from US$ 14.
* Espanhol: desde 12 €.

## O que eu entrego

* Várias viagens com destino, início, fim e orçamento.
* Roteiro ligado à viagem, com data, hora, cidade, atividade, transporte e código de reserva anotado por você.
* Gastos por categoria com estimado, real e situação de pagamento.
* Diferença entre estimado e real no resumo.
* Lista de mala por viagem, com quantidade e item já colocado.
* Noites somadas a partir das datas digitadas.
* Edição, exclusão, CSV e impressão ou PDF pelo navegador.
* Página responsiva, navegável por teclado e sem biblioteca externa.

## Limite importante

Eu organizo o que você digita. Eu não vendo passagem, não confiro reserva, não garanto preço e não substituo companhia aérea, hotel, seguradora ou autoridade de fronteira. Confira documento, visto e horário sempre na fonte oficial.

## Privacidade honesta

Eu salvo os dados somente no localStorage do navegador usado, sem criptografia. Não há conta, servidor de dados, rastreador ou sincronização. Quem abrir o mesmo navegador no mesmo aparelho vê os registros, por isso eu peço para você não guardar senha nem documento aqui. Limpar os dados do navegador apaga os registros. O CSV serve como cópia manual.

## Como rodar

Abra `index.html` em um navegador moderno ou sirva a pasta com qualquer servidor estático. Não há etapa de instalação nem dependência de rede.

## Testes

Com Node instalado, rode:

```bash
node tests/test.js
```

A suíte cobre escape de HTML, datas, validações próprias deste nicho, resumo calculado e CSV seguro contra fórmula de planilha.

## Estrutura

* `index.html`: página e textos.
* `assets/styles.css`: visual responsivo e impressão.
* `assets/core.js`: regras puras e testáveis.
* `assets/app.js`: tela, eventos e localStorage.
* `tests/test.js`: testes em Node.
* `docs/arquitetura.md`: decisões e limites.

## Contato

Eu atendo por texto no WhatsApp: https://wa.me/5512996262600

Luduranoficiall. CNPJ MEI 65.222.435/0001-26.

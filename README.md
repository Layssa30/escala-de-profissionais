# Escala de profissionais

Calendário mensal que mostra quem atende em cada dia, com ausências, agenda cheia e recados. É um modelo editável: troque nome, logo e cores e use na sua empresa.

> 🤖 **Feito com ajuda de IA.** O código deste projeto foi escrito com o Claude, da Anthropic, a partir das minhas ideias e dos requisitos que defini.

**[Ver a demonstração](https://layssa30.github.io/escala-de-profissionais/)**

## O que tem

- Calendário do mês com filtro por profissional
- Situação por dia: atende, não vem ou agenda cheia
- Recado do dia
- Cadastro de profissionais com área, local, horário e dias da semana

## Como usar

1. Clique em **Use this template** ou baixe os arquivos.
2. Abra o `index.html` no navegador. Não precisa instalar nada.
3. Clique em **Personalizar** e escolha nome, cores e logo.
4. Clique em **Baixar config.js** e troque o `config.js` do projeto pelo arquivo baixado.

Se preferir, edite o `config.js` direto. Além da marca (`empresa`, `titulo`, `logo`, `corPrincipal`, `corDestaque`), ele guarda `profissionais` (nome, área, local, horário e dias da semana, em que 0 é domingo).

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `config.js` | Tudo que muda de uma empresa para outra |
| `index.html` | Estrutura da página |
| `app.js` e `estilo.css` | Funções e visual deste modelo |
| `base.js` e `base.css` | Marca, tela Personalizar e estilos comuns |

## Limites

- Todos os dados que vêm no modelo são fictícios.
- O que for alterado na página fica salvo **só naquele navegador**. Para várias pessoas verem os mesmos dados, é preciso ligar um banco de dados.

## Tecnologias

HTML, CSS e JavaScript, sem bibliotecas.

## Licença

[MIT](LICENSE): pode usar, mudar e distribuir, mantendo o aviso de autoria.

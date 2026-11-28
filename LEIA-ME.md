# Mito ou Verdade? — Lógica de Programação

Jogo para o stand da feira de tecnologia. Funciona **offline**, direto no navegador, sem instalar nada.

## Como abrir

1. Dê dois cliques em **`index.html`** (de preferência no Chrome).
2. Aperte **F** (ou o botão ⛶ no canto) para entrar em tela cheia.

> Sem internet, o jogo usa as fontes do sistema no lugar de Montserrat/Orbitron. O resto funciona igual.

## Como jogar

1. O visitante tira uma cartinha e vocês leem a afirmação em voz alta.
2. Clique no **número da carta** na grade.
3. Clique no que o visitante respondeu: **MITO** ou **VERDADE**.
4. A roleta gira e para sempre na resposta certa. Depois aparece **ACERTOU!** ou **ERROU!** e a explicação.
5. Clique em **Próxima carta**.

### Atalhos de teclado

| Tecla | O que faz |
|---|---|
| `M` / `V` | responde MITO / VERDADE (na tela da pergunta) |
| `Espaço` | pula a animação da roleta |
| `Enter` | próxima carta |
| `F` | tela cheia |
| `S` | liga/desliga o som (também tem o botão 🔊 no topo) |
| `Esc` | volta para a grade. Durante a roleta, cancela a rodada sem contar no placar (útil se clicou errado). |

### Área do operador (botão ⚙ no canto)

- **Liberar cartas**: tira a marcação de "usada" de todas as cartas.
- **Som ligado/desligado** e **Volume** (fica salvo). Se ainda estiver baixo, aumente `VOLUME_MAXIMO` no topo do `script.js` (até 3).
- **Exportar placar**: copia um resumo (data, visitantes, acertos, % e uso de cada carta) para colar no relatório.
- **Zerar placar**: pede confirmação antes de apagar.

O placar fica salvo no navegador, então não se perde se a página recarregar. Ele só vale para aquele navegador e computador.

## Como editar ou adicionar perguntas

Abra **`perguntas.js`** num editor de texto (Bloco de Notas, VS Code...). Cada carta é um bloco assim:

```js
{
  numero: 31,
  nivel: "Médio",            // "Médio", "Difícil" ou "Pegadinha"
  afirmacao: "Texto lido para o visitante.",
  resposta: "VERDADE",       // "MITO" ou "VERDADE"
  explicacao: "O 'Por quê?' que aparece no resultado.",
  exemplo: "linha 1\nlinha 2",   // opcional: código do "Na prática" (\n pula linha)
  curiosidade: "Fato divertido." // opcional
},
```

- Para **adicionar**, copie um bloco, cole antes do `];` e troque os textos. Não esqueça a vírgula entre os blocos.
- Se o texto tiver aspas duplas, escreva `\"`.
- Salve e recarregue a página (F5).

### Mudar a mensagem do brinde

No topo do **`script.js`**:

```js
const MENSAGEM_PREMIO = "Pode pegar seu docinho! 🍬";
```

Troque o texto, ou deixe `""` para não mostrar mensagem nenhuma.

## Como imprimir as cartinhas

1. Abra **`imprimir.html`** (também tem um link na área do operador).
2. Clique em **Imprimir**. No Chrome, use papel **A4**, margens **Nenhuma** e marque **Gráficos de plano de fundo**.
3. Saem 6 cartas por folha (5 folhas para 30 cartas), com linha tracejada para cortar. A resposta **não** é impressa.

As cartinhas são geradas a partir do `perguntas.js`, então se vocês editarem uma pergunta, é só imprimir de novo.

/*
 * ==========================================================
 *  PERGUNTAS DO JOGO "MITO OU VERDADE — LÓGICA DE PROGRAMAÇÃO"
 * ==========================================================
 *
 * Para editar: mude os textos entre aspas.
 * Para adicionar: copie um bloco { ... }, cole no final da lista
 * (antes do "];") e troque o número e os textos.
 *
 * Campos de cada carta:
 *   numero      -> número da cartinha física (1, 2, 3...)
 *   nivel       -> "Médio", "Difícil" ou "Pegadinha"
 *   afirmacao   -> o texto lido para o visitante
 *   resposta    -> "MITO" ou "VERDADE" (em maiúsculas)
 *   explicacao  -> o "Por quê?" mostrado no resultado
 *   exemplo     -> (opcional) código do "Na prática". Use \n para pular linha.
 *   curiosidade -> (opcional) o balãozinho com a lâmpada
 *
 * Dica: se o texto tiver aspas duplas ("), escreva \" no lugar.
 */

const PERGUNTAS = [
  // ---------------------------- MÉDIO ----------------------------
  {
    numero: 1,
    nivel: "Médio",
    afirmacao: "Em quase todas as linguagens de programação, a contagem das posições (índices) de uma lista ou array começa no número 1.",
    resposta: "MITO",
    explicacao: "Na grande maioria das linguagens (como Python, Java, C e JavaScript), a contagem começa no 0. O número representa o deslocamento a partir do início da memória, então o primeiro item tem deslocamento zero."
  },
  {
    numero: 2,
    nivel: "Médio",
    afirmacao: "Um algoritmo precisa necessariamente de um computador para existir ou ser executado.",
    resposta: "MITO",
    explicacao: "Um algoritmo é apenas uma sequência finita de passos lógicos para resolver um problema. Uma receita de bolo ou o passo a passo para trocar um pneu são algoritmos executados por humanos."
  },
  {
    numero: 3,
    nivel: "Médio",
    afirmacao: "Na lógica booleana, a operação OU (OR) só retorna falso quando todas as condições avaliadas forem falsas.",
    resposta: "VERDADE",
    explicacao: "Diferente do E (AND), onde tudo precisa ser verdadeiro, no OU basta que apenas uma das condições seja verdadeira para o resultado final ser positivo."
  },
  {
    numero: 4,
    nivel: "Médio",
    afirmacao: "Um laço de repetição while (enquanto) verifica a condição antes de executar o bloco de código pela primeira vez.",
    resposta: "VERDADE",
    explicacao: "Se a condição inicial já for falsa logo de cara, o código dentro do while não roda nenhuma vez (diferente do do-while, que executa pelo menos uma vez antes de testar)."
  },
  {
    numero: 5,
    nivel: "Médio",
    afirmacao: "O sinal de igual (=) na maioria das linguagens de programação serve para comparar se dois valores são idênticos.",
    resposta: "MITO",
    explicacao: "Um único = geralmente significa atribuição (guardar um valor dentro de uma variável). Para comparar igualdade, usamos dois ou três iguais (== ou ===)."
  },
  {
    numero: 6,
    nivel: "Médio",
    afirmacao: "Uma função que chama a si mesma para resolver um problema menor é chamada de função recursiva.",
    resposta: "VERDADE",
    explicacao: "Isso é a recursividade. Ela funciona como espelhos um de frente para o outro, mas precisa de uma condição de parada para não travar o programa num loop infinito."
  },
  {
    numero: 7,
    nivel: "Médio",
    afirmacao: "Variáveis do tipo Float ou Double são ideais para guardar números inteiros, como a quantidade de alunos em uma sala.",
    resposta: "MITO",
    explicacao: "Esses tipos servem para números decimais (com vírgula/ponto). Para contar pessoas ou itens inteiros, usa-se o tipo Int (inteiro), que economiza memória e evita erros de arredondamento."
  },
  {
    numero: 8,
    nivel: "Médio",
    afirmacao: "O comando else (senão) pode existir sozinho no código, sem um if (se) antes dele.",
    resposta: "MITO",
    explicacao: "O else depende diretamente de uma condição anterior falhar. Sem um if para fazer a pergunta inicial, o computador não sabe \"senão o quê\"."
  },
  {
    numero: 9,
    nivel: "Médio",
    afirmacao: "Comentários escritos no código deixam o programa final mais lento para o usuário executar.",
    resposta: "MITO",
    explicacao: "Comentários servem apenas para humanos lerem. O compilador ou interpretador ignora completamente essas linhas na hora de rodar o sistema."
  },
  {
    numero: 10,
    nivel: "Médio",
    afirmacao: "Uma variável declarada dentro de uma função específica geralmente não pode ser acessada fora dela.",
    resposta: "VERDADE",
    explicacao: "Isso se chama escopo local. A variável \"nasce\" quando a função começa e \"morre\" assim que a função termina sua execução."
  },

  // ---------------------------- DIFÍCIL ----------------------------
  {
    numero: 11,
    nivel: "Difícil",
    afirmacao: "Em computação, a operação 0.1 + 0.2 sempre resulta exatamente em 0.3.",
    resposta: "MITO",
    explicacao: "Como os computadores convertem números decimais para binário (zeros e uns), 0.1 + 0.2 gera uma dízima periódica na memória, resultando em algo como 0.30000000000000004 na maioria das linguagens."
  },
  {
    numero: 12,
    nivel: "Difícil",
    afirmacao: "Todo problema computacional que pode ser resolvido com recursividade também pode ser resolvido usando laços de repetição (for ou while).",
    resposta: "VERDADE",
    explicacao: "Recursão e iteração têm o mesmo poder lógico. Qualquer código recursivo pode ser reescrito usando laços e uma estrutura de pilha manual, embora às vezes fique mais complexo de ler."
  },
  {
    numero: 13,
    nivel: "Difícil",
    afirmacao: "É possível criar um programa que analise qualquer outro código e garanta com 100% de certeza se ele vai travar em um loop infinito ou não.",
    resposta: "MITO",
    explicacao: "Esse é o famoso Problema da Parada, provado por Alan Turing. Matematicamente, é impossível criar um algoritmo universal que preveja se qualquer outro programa vai parar ou rodar para sempre."
  },
  {
    numero: 14,
    nivel: "Difícil",
    afirmacao: "Uma tabela Hash (Dicionário/Map) permite encontrar um dado específico quase instantaneamente, independentemente de ela ter 10 ou 10 milhões de itens.",
    resposta: "VERDADE",
    explicacao: "Em vez de procurar item por item, ela usa uma fórmula matemática (função hash) que calcula o endereço exato na memória onde o dado está guardado (complexidade O(1))."
  },
  {
    numero: 15,
    nivel: "Difícil",
    afirmacao: "O erro de Stack Overflow (Estouro de Pilha) acontece exclusivamente quando a memória RAM inteira do computador fica cheia.",
    resposta: "MITO",
    explicacao: "Cada programa recebe uma fatia pequena e reservada de memória chamada Call Stack (Pilha de Chamadas). O erro ocorre quando funções chamam outras funções sem parar, estourando apenas esse espaço reservado, mesmo que sobre muita RAM no PC."
  },
  {
    numero: 16,
    nivel: "Difícil",
    afirmacao: "Em uma operação lógica E (AND), se a primeira condição já for falsa, muitos compiladores sequer avaliam a segunda condição.",
    resposta: "VERDADE",
    explicacao: "Essa técnica chama-se avaliação de curto-circuito. Como no E tudo precisa ser verdadeiro, se o primeiro já falhou, o resultado final já está garantido como falso, economizando processamento."
  },
  {
    numero: 17,
    nivel: "Difícil",
    afirmacao: "Códigos compilados sempre rodam mais rápido do que códigos interpretados em qualquer cenário possível.",
    resposta: "MITO",
    explicacao: "Embora compilados costumem ser mais rápidos, interpretadores modernos usam compilação Just-In-Time (JIT), que otimiza trechos do código enquanto ele roda, podendo empatar ou superar programas compilados em certas tarefas."
  },
  {
    numero: 18,
    nivel: "Difícil",
    afirmacao: "Em uma árvore binária de busca balanceada com 1 milhão de itens, são necessárias no máximo cerca de 20 comparações para achar qualquer elemento.",
    resposta: "VERDADE",
    explicacao: "A busca binária corta os dados pela metade a cada passo (2^20 é aproximadamente 1 milhão). Em 20 passos, você elimina todas as possibilidades até sobrar só o item desejado."
  },
  {
    numero: 19,
    nivel: "Difícil",
    afirmacao: "O operador XOR (OU Exclusivo) retorna verdadeiro quando duas condições comparadas são iguais.",
    resposta: "MITO",
    explicacao: "O XOR só retorna verdadeiro quando as entradas são diferentes (uma verdadeira e uma falsa). Se ambas forem verdadeiras ou ambas falsas, ele retorna falso."
  },
  {
    numero: 20,
    nivel: "Difícil",
    afirmacao: "Linguagens de tipagem dinâmica (como Python e JavaScript) não possuem tipos de dados definidos.",
    resposta: "MITO",
    explicacao: "Elas possuem tipos sim (texto, número, booleano). A diferença é que você não precisa escrever o tipo antes de criar a variável — o sistema descobre qual é o tipo automaticamente enquanto o código roda."
  },

  // ---------------------------- PEGADINHA ----------------------------
  {
    numero: 21,
    nivel: "Pegadinha",
    afirmacao: "Se um programador vai ao mercado com a instrução: \"Compre 1 litro de leite; se tiver ovos, traga 6\", e o mercado tem ovos, ele volta para casa com 6 litros de leite.",
    resposta: "VERDADE",
    explicacao: "Clássica piada de lógica! O computador interpreta exatamente o que foi escrito, sem contexto humano: a condição \"se tiver ovos\" alterou a quantidade do único item citado antes (leite), e não mandou comprar ovos."
  },
  {
    numero: 22,
    nivel: "Pegadinha",
    afirmacao: "O primeiro bug (inseto) da história da computação foi literalmente um inseto de verdade encontrado dentro de um computador.",
    resposta: "VERDADE",
    explicacao: "Em 1947, a equipe da cientista Grace Hopper encontrou uma mariposa presa nos relés do computador Harvard Mark II, causando mau funcionamento. Eles colaram o inseto no diário de bordo com a anotação \"primeiro caso real de bug encontrado\"."
  },
  {
    numero: 23,
    nivel: "Pegadinha",
    afirmacao: "Para um programador, a frase \"Não é um bug, é uma funcionalidade (feature)\" significa que o sistema falhou por falta de energia.",
    resposta: "MITO",
    explicacao: "É o meme clássico usado quando o código faz algo totalmente inesperado ou estranho, mas o desenvolvedor finge que aquilo foi planejado de propósito para não ter que reescrever tudo."
  },
  {
    numero: 24,
    nivel: "Pegadinha",
    afirmacao: "Na lógica de programação, se você perguntar \"Você quer café ou chá?\" para um programador e ele responder \"Sim\", a resposta dele está logicamente correta.",
    resposta: "VERDADE",
    explicacao: "Para o operador lógico OU, se pelo menos uma das opções for verdadeira (querer café, querer chá, ou querer os dois), o resultado da expressão inteira é Verdadeiro (\"Sim\")."
  },
  {
    numero: 25,
    nivel: "Pegadinha",
    afirmacao: "Se o código compilou de primeira sem nenhum erro na tela, significa que o programa está 100% livre de problemas e pronto para entregar ao cliente.",
    resposta: "MITO",
    explicacao: "Compilar sem erros significa apenas que você escreveu a gramática da linguagem corretamente (erros de sintaxe). O programa ainda pode ter erros de lógica, como calcular um desconto errado ou apagar o banco de dados inteiro."
  },
  {
    numero: 26,
    nivel: "Pegadinha",
    afirmacao: "A palavra \"Debugging\" (depuração) significa colocar mais códigos no sistema para esconder os erros antigos.",
    resposta: "MITO",
    explicacao: "Debugging é o processo de investigar, encontrar e remover a causa raiz dos erros do código — embora na prática muitos iniciantes tentem \"varrer o erro para baixo do tapete\" com gambiarras."
  },
  {
    numero: 27,
    nivel: "Pegadinha",
    afirmacao: "Todo código que está funcionando perfeitamente hoje continuará funcionando para sempre se ninguém mexer nele.",
    resposta: "MITO",
    explicacao: "Sistemas dependem de fatores externos: certificados de segurança expiram, APIs de terceiros mudam, bancos de dados lotam ou relógios mudam (como o famoso Bug do Milênio). O código envelhece mesmo parado."
  },
  {
    numero: 28,
    nivel: "Pegadinha",
    afirmacao: "Um programador experiente nunca precisa pesquisar coisas básicas na internet para escrever um código.",
    resposta: "MITO",
    explicacao: "Saber programar não é decorar comandos, é saber resolver problemas. Até programadores sêniors pesquisam diariamente como centralizar uma div ou a sintaxe exata de uma função."
  },
  {
    numero: 29,
    nivel: "Pegadinha",
    afirmacao: "Na contagem de tempo dos computadores (Unix Timestamp), o \"início dos tempos\" aconteceu exatamente no dia 1º de janeiro de 1970.",
    resposta: "VERDADE",
    explicacao: "Os sistemas baseados em Unix contam o tempo em segundos corridos desde a meia-noite de 01/01/1970 (UTC). Qualquer data antes disso é representada por números negativos."
  },
  {
    numero: 30,
    nivel: "Pegadinha",
    afirmacao: "A melhor forma de um programador resolver um problema complexo no código é explicar o código linha por linha para um pato de borracha na mesa.",
    resposta: "VERDADE",
    explicacao: "Isso é uma técnica real e famosa chamada Rubber Duck Debugging (Depuração do Pato de Borracha). Ao forçar o cérebro a explicar o código em voz alta de forma simples, o programador percebe sozinho onde errou na lógica antes mesmo de terminar a frase."
  }
];

// Ordem e cores dos níveis (usadas na grade e na impressão).
const NIVEIS = [
  { nome: "Médio",     cor: "#3f8cff" },
  { nome: "Difícil",   cor: "#ffc21f" },
  { nome: "Pegadinha", cor: "#c86bff" }
];

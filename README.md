# Sistema de Análise de E-commerce (Paradigma Funcional)

Este repositório contém a refatoração de um sistema de análise de relatórios de vendas, migrando de uma abordagem imperativa tradicional para o **Paradigma Funcional** em JavaScript. O objetivo é criar um código altamente testável, previsível e sem mutações de estado.

## 1. Análise de Domínio e Dados

### Estrutura dos Dados

O sistema processa um _dataset_ onde cada objeto de venda possui 6 propriedades:

- **`id` (Number):** Identificador único da transação.
- **`produto` (String):** Nome do item vendido.
- **`valor` (Number):** Preço de venda do produto.
- **`categoria` (String):** Segmento do produto (ex: "tech", "móveis").
- **`data` (String):** Data da ocorrência no formato ISO (YYYY-MM-DD).
- **`vendedor` (String):** Nome do funcionário que realizou a venda.

### Questões de Negócio

Com base nessa estrutura, o sistema pode responder a perguntas cruciais para a gestão:

1. Qual é o faturamento total agrupado por categoria de produto?
2. Qual vendedor gerou a maior receita total no período?
3. Quais são os produtos mais caros vendidos?
4. Qual o ticket médio (valor médio por venda) da loja?
5. Qual categoria tem o maior volume de itens vendidos?

---

## 2. O Problema do Paradigma Imperativo

Se fôssemos resolver a agregação de "Total por Categoria" de forma imperativa, o fluxo lógico seria algo como:

```text
INICIO
  CRIAR variavel global mutavel "resultado" = {}
  PARA CADA "venda" NA lista de "vendas":
    SE "resultado" NAO TIVER a propriedade venda.categoria:
      resultado[venda.categoria] = 0
    resultado[venda.categoria] += venda.valor
  RETORNAR resultado
FIM
```

**Por que essa abordagem é problemática?**

1. **Baixa Testabilidade:** Depende de estado externo (a variável global mutável). Para testar, é preciso garantir que o ambiente seja resetado a cada execução.
2. **Forte Acoplamento (Baixo Reaproveitamento):** A lógica de iteração (`for`) está soldada à regra de negócio (soma). Não podemos usar o mesmo loop para outra operação sem duplicar código.
3. **Carga Cognitiva:** O desenvolvedor precisa rastrear mentalmente o valor da variável mutável ao longo de todo o loop para entender o objetivo final do bloco.

---

## 3. Decisões de Design Funcional e Arquitetura

Para resolver os problemas acima, foi adotado funções puras e composição.

### Composição, Pipe e Compose

A composição de funções elimina a necessidade de variáveis intermediárias temporárias, passando o retorno de uma função diretamente como argumento da próxima.

- **Pipe:** Executa da esquerda para a direita (ou de cima para baixo). O dado flui na mesma direção da leitura natural.
- **Compose:** Executa da direita para a esquerda (de dentro para fora), herdando a notação matemática $f(g(x))$.
  _Decisão:_ Foi optado pela implementação do **Pipe** usando `reduce`, pois a leitura em cascata facilita a compreensão do pipeline de dados.

### Uso de Currying (Aplicação Parcial)

Para que as funções pudessem ser encadeadas perfeitamente dentro do `pipe` (onde cada estágio passa apenas um argumento de dados para o próximo), foi utilizado _Currying_.
_Exemplo:_ A função `filtrarPorCategoria('tech')` é pré-configurada e retorna uma nova função unária, que ficará aguardando apenas o recebimento da `lista` vinda do estágio anterior do pipeline.

---

## 4. Pipelines Implementados

Pipelines que resolvem dores reais do negócio através da composição de pequenos blocos (estágios) puros.

### Pipeline 1: Identificação de Vendedores de Alta Performance

**Problema resolvido:** Isolar talentos da equipe de vendas que conseguem fechar negócios de alto valor agregado.
**Estágios:**

1. `filtrarPorValorMinimo(1000)`: Restringe o dataset às vendas caras.
2. `extrairVendedoresUnicos`: Isola os nomes sem repetições.
3. `ordenarNomesAlfabetica`: Organiza a saída para relatórios visuais.

### Pipeline 2: Projeção Financeira de Impostos

**Problema resolvido:** Automatizar o cálculo de uma nova taxa de imposto para o setor de tecnologia, preparando os dados para o sistema contábil.
**Estágios:**

1. `filtrarPorCategoria('tech')`: Isola o segmento alvo.
2. `adicionarImposto(0.15)`: Mapeia um novo array inserindo o custo extra.
3. `ordenarPorValor`: Facilita a visualização do impacto financeiro.
4. `resumirFinanceiro`: Limpa os dados, enviando à contabilidade apenas o necessário.

---

## 5. Tratamento de Erros Sem Quebrar a Pureza (Pesquisa)

**O Desafio:** O que acontece quando um filtro como `filtrarPorCategoria('alimentos')` não encontra nada e passa um array vazio adiante no pipeline? Em um ambiente imperativo, encheríamos o código de `if/else` ou `try/catch`.

**O que foi pesquisado:** Como linguagens puramente funcionais lidam com falhas. Isso me levou aos conceitos de _Error Handling_ funcional e introdução aos **Monads** (especificamente o padrão _Maybe_).

**A Solução Adotada:** Foi criado um estágio chamado `comFallback(mensagem)`. Ao invés de interromper o fluxo com um erro, foi permitido que os arrays/objetos vazios fluam livremente por todos os cálculos intermediários de forma inofensiva. O `comFallback` é colocado exclusivamente no final do pipeline, agindo como um interceptador que verifica se o resultado final gerou dados válidos ou vazios, retornando a mensagem de erro formatada apenas no final do processo, mantendo o pipeline completamente limpo de lógicas de tratamento de exceção em seu meio.

---

_Nota: A lógica de negócio puramente funcional está isolada no arquivo analise.js, enquanto a interface de visualização encontra-se no arquivo index.html._

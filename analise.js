// 1. DATASET DE VENDAS
const vendas = [
  {
    id: 1,
    produto: "Notebook",
    valor: 3200,
    categoria: "tech",
    data: "2024-03-15",
    vendedor: "Ana",
  },
  {
    id: 2,
    produto: "Mesa de Escritório",
    valor: 850,
    categoria: "moveis",
    data: "2024-03-16",
    vendedor: "João",
  },
  {
    id: 3,
    produto: "Teclado Mecânico",
    valor: 450,
    categoria: "tech",
    data: "2024-03-16",
    vendedor: "Ana",
  },
  {
    id: 4,
    produto: "Cadeira Ergonômica",
    valor: 1200,
    categoria: "moveis",
    data: "2024-03-17",
    vendedor: "Carlos",
  },
  {
    id: 5,
    produto: "Monitor 27",
    valor: 1500,
    categoria: "tech",
    data: "2024-03-18",
    vendedor: "João",
  },
];

// 2. FUNÇÕES PURAS E CURRYING (Módulo 1)

// Filtros parametrizados (Currying)
const filtrarPorValorMinimo = (min) => (lista) =>
  lista.filter((item) => item.valor >= min);
const filtrarPorCategoria = (categoria) => (lista) =>
  lista.filter((item) => item.categoria === categoria);

// Transformações e Agregações (Imutáveis)
const resumir = (lista) =>
  lista.map(({ produto, valor, categoria }) => ({ produto, valor, categoria }));

const totalPorCategoria = (lista) =>
  lista.reduce(
    (acc, { categoria, valor }) => ({
      ...acc,
      [categoria]: (acc[categoria] || 0) + valor,
    }),
    {},
  );

const ordenarPorValor = (lista) => lista.toSorted((a, b) => a.valor - b.valor);

// 3. ESTÁGIOS NOVOS PARA OS PIPELINES
const extrairVendedoresUnicos = (lista) =>
  lista.reduce(
    (vendedores, venda) =>
      vendedores.includes(venda.vendedor)
        ? vendedores
        : [...vendedores, venda.vendedor],
    [],
  );

const ordenarNomesAlfabetica = (listaDeNomes) =>
  listaDeNomes.toSorted((a, b) => a.localeCompare(b));

const adicionarImposto = (taxa) => (lista) =>
  lista.map((venda) => ({
    ...venda,
    valorComImposto: venda.valor * (1 + taxa),
  }));

const resumirFinanceiro = (lista) =>
  lista.map(({ produto, valor, valorComImposto, categoria }) => ({
    produto,
    valor,
    valorComImposto,
    categoria,
  }));

// Fallback Funcional (Monad Maybe Pattern) para interceptar dados vazios
const comFallback = (mensagemPadrao) => (dados) => {
  const isArrayVazio = Array.isArray(dados) && dados.length === 0;
  const isObjetoVazio =
    typeof dados === "object" &&
    dados !== null &&
    Object.keys(dados).length === 0;
  return isArrayVazio || isObjetoVazio ? mensagemPadrao : dados;
};

// 4. FUNÇÃO DE COMPOSIÇÃO (Pipe)
const pipe =
  (...fns) =>
  (valorInicial) =>
    fns.reduce((acc, fn) => fn(acc), valorInicial);

// 5. MONTAGEM DOS PIPELINES DE NEGÓCIO
// Pipeline 1: Retorna nomes ordenados de vendedores que fizeram vendas acima de R$ 1000
const vendedoresComVendasDeAltoValor = pipe(
  filtrarPorValorMinimo(1000),
  extrairVendedoresUnicos,
  ordenarNomesAlfabetica,
);

// Pipeline 2: Calcula taxa de 15% sobre produtos tech e prepara resumo ordenado
const projecaoImpostosTech = pipe(
  filtrarPorCategoria("tech"),
  adicionarImposto(0.15),
  ordenarPorValor,
  resumirFinanceiro,
);

// Pipeline 3: Tenta somar categoria inexistente e retorna fallback ao invés de quebrar
const relatorioSeguroAlimentos = pipe(
  filtrarPorCategoria("alimentos"),
  totalPorCategoria,
  comFallback("Nenhuma venda encontrada para os critérios informados."),
);

// 5.5. TESTES EXIGIDOS (console.assert)
// Estes testes rodam silenciosamente no terminal/console do navegador
console.assert(
  resumir(vendas).length === 5,
  "Erro: resumir alterou tamanho da lista",
);
console.assert(
  totalPorCategoria(vendas).tech === 5150,
  "Erro: soma da categoria tech incorreta",
);
console.assert(
  ordenarPorValor(vendas)[0].valor === 450,
  "Erro: ordenação falhou",
);
console.assert(
  filtrarPorValorMinimo(1000)(vendas).length === 3,
  "Erro: filtro de valor mínimo falhou",
);
console.assert(
  filtrarPorCategoria("tech")(vendas).length === 3,
  "Erro: filtro de categoria falhou",
);

// Prova exigida no PDF (Aula 2 - Passo 2): pipe(f,g,h) === h(g(f))
const funcF = (x) => x + 1;
const funcG = (x) => x * 2;
const funcH = (x) => x - 3;
console.assert(
  pipe(funcF, funcG, funcH)(5) === funcH(funcG(funcF(5))),
  "Erro: A função pipe não está respeitando a ordem matemática!",
);

// 6. TESTES UNITÁRIOS E RENDERIZAÇÃO
// Avalia as condições puras
const registrarTeste = (nome, condicao) => {
  return { nome, passou: condicao === true };
};

const executarBateriaDeTestes = () => {
  const soma1 = (x) => x + 1;
  const multiplica2 = (x) => x * 2;
  const subtrai3 = (x) => x - 3;

  return [
    registrarTeste(
      "resumir() mantém o tamanho da lista original",
      resumir(vendas).length === 5,
    ),
    registrarTeste(
      "totalPorCategoria() soma corretamente a categoria 'tech' (5150)",
      totalPorCategoria(vendas).tech === 5150,
    ),
    registrarTeste(
      "ordenarPorValor() coloca o item mais barato (450) no índice 0",
      ordenarPorValor(vendas)[0].valor === 450,
    ),
    registrarTeste(
      "filtrarPorValorMinimo(1000) localiza 3 vendas corretas",
      filtrarPorValorMinimo(1000)(vendas).length === 3,
    ),
    registrarTeste(
      "filtrarPorCategoria('tech') localiza 3 vendas corretas",
      filtrarPorCategoria("tech")(vendas).length === 3,
    ),
    registrarTeste(
      "A função pipe() respeita estritamente a ordem matemática encadeada",
      pipe(soma1, multiplica2, subtrai3)(5) === 9,
    ),
    registrarTeste(
      "Pipeline 1: Isola vendedores de alto rendimento com sucesso",
      vendedoresComVendasDeAltoValor(vendas).includes("Ana"),
    ),
    registrarTeste(
      "Pipeline 2: Calcula projeção de impostos sem falhas",
      projecaoImpostosTech(vendas).length === 3,
    ),
    registrarTeste(
      "Pipeline 3: O tratamento de erro funcional intercepta chamadas vazias",
      typeof relatorioSeguroAlimentos(vendas) === "string",
    ),
  ];
};

// Renderização na Interface Gráfica
if (typeof document !== "undefined") {
  const renderizarTabela = () => {
    const dadosProcessados = projecaoImpostosTech(vendas);

    const linhasHTML = dadosProcessados
      .map(
        (item) => `
      <tr>
          <td>${item.produto}</td>
          <td>${item.categoria}</td>
          <td>R$ ${item.valor.toFixed(2)}</td>
          <td>R$ ${item.valorComImposto.toFixed(2)}</td>
      </tr>
    `,
      )
      .join("");

    document.getElementById("tabela-body").innerHTML = linhasHTML;

    const totaisComImposto = dadosProcessados.reduce(
      (acc, item) => acc + item.valorComImposto,
      0,
    );
    document.getElementById("resumo-total").innerText =
      `Custo Total Tech (Com Impostos): R$ ${totaisComImposto.toFixed(2)}`;
  };

  // Exposta para o botão do HTML
  window.rodarTestesUI = () => {
    const resultados = executarBateriaDeTestes();
    const listaHTML = resultados
      .map(
        (teste) => `
      <li class="${teste.passou ? "teste-passou" : "teste-falhou"}">
        ${teste.passou ? "✅" : "❌"} ${teste.nome}
      </li>
    `,
      )
      .join("");

    document.getElementById("lista-testes").innerHTML = listaHTML;
  };

  // Inicia a aplicação populando a tabela
  renderizarTabela();
}

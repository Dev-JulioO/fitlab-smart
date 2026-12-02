// Catálogo e regras de recomendação. TODOS os valores abaixo são DEMONSTRATIVOS:
// substitua por dados verificados da loja (rótulos, preços, fotos reais).
export const PRODUTOS = [
  { id: 1, nome: "Hype Tea Energy Extreme", categoria: "Hype Drink", preco: "R$ 45,90", demonstrativo: true,
    descricao: "Bebida de chás com cafeína e taurina, voltada ao uso antes do treino.",
    imagem: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=400&auto=format&fit=crop&q=80",
    especificacoes: [{ icone: "calorias", rotulo: "Calorias", valor: "15 kcal" }, { icone: "cafeina", rotulo: "Cafeína", valor: "200 mg" }, { icone: "taurina", rotulo: "Taurina", valor: "1.000 mg" }] },
  { id: 2, nome: "Whey Protein 100% Isolate FitLab", categoria: "Suplemento", preco: "R$ 149,90", demonstrativo: true,
    descricao: "Suplemento de proteína isolada do soro do leite, para complementar a ingestão diária.",
    imagem: "https://images.unsplash.com/photo-1579722820308-d74e5719000a?w=400&auto=format&fit=crop&q=80",
    especificacoes: [{ icone: "calorias", rotulo: "Calorias", valor: "110 kcal" }, { icone: "proteina", rotulo: "Proteína", valor: "25 g por dose" }] },
  { id: 3, nome: "Hype Shaker Proteico Tropical", categoria: "Hype Drink", preco: "R$ 38,50", demonstrativo: true,
    descricao: "Bebida cremosa com proteínas e fibras, pensada como opção prática para refeições.",
    imagem: "https://images.unsplash.com/photo-1556881286-fc6915169721?w=400&auto=format&fit=crop&q=80",
    especificacoes: [{ icone: "calorias", rotulo: "Calorias", valor: "180 kcal" }, { icone: "proteina", rotulo: "Proteína", valor: "15 g" }, { icone: "fibras", rotulo: "Fibras", valor: "5 g" }] },
  { id: 4, nome: "L-Carnitine Liquid FitLab", categoria: "Suplemento", preco: "R$ 89,90", demonstrativo: true,
    descricao: "Suplemento líquido de L-carnitina, usado em rotinas de treino e controle de peso. Sem efeito garantido.",
    imagem: "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=400&auto=format&fit=crop&q=80",
    especificacoes: [{ icone: "calorias", rotulo: "Calorias", valor: "5 kcal" }, { icone: "carnitina", rotulo: "L-carnitina", valor: "2.000 mg" }] },
];

// ajusteKcal: regra DEMONSTRATIVA aplicada sobre o gasto diário (não é prescrição).
export const OBJETIVOS = [
  { id: "energia", icone: "zap", titulo: "Energia & Pré-Treino", sub: "Disposição e foco", ajusteKcal: 0,
    recomendacoes: [{ produtoId: 1, motivo: "Bebida voltada ao momento anterior ao treino." }, { produtoId: 2, motivo: "Ajuda a completar a meta diária de proteína." }] },
  { id: "hipertrofia", icone: "dumbbell", titulo: "Hipertrofia & Ganho de Massa", sub: "Proteínas e calorias", ajusteKcal: 300,
    recomendacoes: [{ produtoId: 2, motivo: "Fonte de proteína para apoiar a meta estimada." }, { produtoId: 3, motivo: "Opção prática para somar calorias e proteínas." }, { produtoId: 1, motivo: "Pode ser usado antes dos treinos." }] },
  { id: "definicao", icone: "salad", titulo: "Definição & Perda de Gordura", sub: "Déficit e termogênicos", ajusteKcal: -400,
    recomendacoes: [{ produtoId: 4, motivo: "Suplemento usado em rotinas de definição, sem efeito garantido." }, { produtoId: 1, motivo: "Opção de baixa caloria para o pré-treino." }, { produtoId: 3, motivo: "Refeição líquida com porção controlada." }] },
  { id: "refeicao", icone: "copo", titulo: "Substituição de Refeição Saudável", sub: "Praticidade e saciedade", ajusteKcal: 0,
    recomendacoes: [{ produtoId: 3, motivo: "Bebida com proteínas e fibras para refeições práticas." }, { produtoId: 2, motivo: "Pode reforçar a proteína da refeição." }] },
];

// Resolve as recomendações: ignora ids inexistentes e duplicados.
export function obterRecomendados(objetivoId) {
  const obj = OBJETIVOS.find((o) => o.id === objetivoId);
  if (!obj) return [];
  const vistos = new Set();
  return obj.recomendacoes.flatMap(({ produtoId, motivo }) => {
    const produto = PRODUTOS.find((p) => p.id === produtoId);
    if (!produto || vistos.has(produtoId)) return [];
    vistos.add(produtoId);
    return [{ produto, motivo }];
  });
}

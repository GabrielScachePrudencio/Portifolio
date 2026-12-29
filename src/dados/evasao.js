// Números do relatório final da iniciação científica (tabelas 2, 3 e 4)

// Soma das linhas de sexo da Tabela 3 (39,1% + 18,8%), arredondada. No CSS, é o traço em .t::after
export const MEDIA_GERAL = 58;

export const REGRAS = [
  { nome: "1º período", grupo: "matrículas no 1º período", confianca: 77.5, suporte: 43.5, lift: 1.3 },
  { nome: "2º período", grupo: "matrículas no 2º período", confianca: 74.1, suporte: 8.6, lift: 1.3 },
  { nome: "Escola privada", grupo: "matrículas de quem veio de escola privada", confianca: 63.2, suporte: 11.5, lift: 1.1 },
  { nome: "Sexo feminino", grupo: "matrículas de mulheres", confianca: 59.9, suporte: 18.8, lift: 1 },
  { nome: "Escola pública", grupo: "matrículas de quem veio de escola pública", confianca: 59.5, suporte: 41.6, lift: 1 },
  { nome: "Sexo masculino", grupo: "matrículas de homens", confianca: 57, suporte: 39.1, lift: 1 },
];

export const METRICAS = [
  ["F1-micro", "F1-micro: acerto geral, contando todas as matrículas."],
  ["F1-macro", "F1-macro: média do acerto em cada classe, sem favorecer a maior."],
  ["Precisão", "Precisão: do que o modelo apontou em cada classe, quanto estava certo."],
  ["Recall", "Recall: do que existia em cada classe, quanto o modelo encontrou."],
];

export const BASES = [
  ["Dados do IFSP", "Dados históricos do SUAP, campus Araraquara."],
  ["Base de teste", "Base do artigo de Martins et al. (2021)."],
];

// Por modelo: [base do IFSP, base de teste], cada uma com [F1-micro, F1-macro, precisão, recall]
export const MODELOS = [
  ["Random Forest", [[0.99, 0.98, 0.99, 0.98], [0.77, 0.69, 0.72, 0.68]]],
  ["SVM linear", [[0.96, 0.95, 0.95, 0.95], [0.75, 0.66, 0.69, 0.65]]],
  ["KNN Manhattan", [[0.91, 0.88, 0.89, 0.87], [0.65, 0.56, 0.58, 0.56]]],
  ["KNN euclidiana", [[0.88, 0.85, 0.86, 0.84], [0.59, 0.51, 0.52, 0.51]]],
  ["SVM polinomial", [[0.86, 0.81, 0.82, 0.81], [0.49, 0.22, 0.16, 0.33]]],
  ["SVM RBF", [[0.84, 0.78, 0.79, 0.78], [0.49, 0.22, 0.16, 0.33]]],
  ["SVM sigmoide", [[0.3, 0.3, 0.31, 0.3], [0.49, 0.26, 0.3, 0.34]]],
];

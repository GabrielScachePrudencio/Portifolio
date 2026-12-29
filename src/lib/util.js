export const calmo =
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion:reduce)").matches;

// 1.5 -> "1,50"
export const fmt = (n, casas = 2) =>
  n.toFixed(casas).replace(".", ",").replace("-", "−");

// igual ao fmt, mas mostra o + dos positivos
export const comSinal = (n) => (n > 0 ? "+" : "") + fmt(n);

export const media = (lista) =>
  lista.reduce((soma, x) => soma + x, 0) / lista.length;

// Enter e Espaço funcionam como clique em elementos que não são <button>
export const aoTeclar = (acao) => (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    acao(e);
  }
};

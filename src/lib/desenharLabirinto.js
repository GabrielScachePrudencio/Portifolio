import { ATIVO, POPULACAO } from "./treino";

const PAREDE = "#4c5da8";
const CHAO = "#262a33";
const BOT = "#efbfae";
const PARADO = "#7a7d88";

export default function desenharLabirinto(canvas, treino) {
  const { desenho, linhas, colunas, saida, bots, seguido } = treino;
  const largura = canvas.parentElement.clientWidth * Math.min(window.devicePixelRatio || 1, 2);
  const t = Math.max(6, Math.floor(largura / colunas)); // tamanho de uma casa
  if (canvas.width !== t * colunas || canvas.height !== t * linhas) {
    canvas.width = t * colunas;
    canvas.height = t * linhas;
  }
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = PAREDE;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = CHAO;
  desenho.forEach((linha, l) =>
    [...linha].forEach((casa, c) => casa !== "#" && ctx.fillRect(c * t, l * t, t, t))
  );

  // Saída quadriculada
  const q = t / 4;
  for (let a = 0; a < 4; a++) {
    for (let b = 0; b < 4; b++) {
      ctx.fillStyle = (a + b) % 2 ? CHAO : "#fff";
      ctx.fillRect(saida[1] * t + a * q, saida[0] * t + b * q, q + 0.5, q + 0.5);
    }
  }

  // Um quadrado por casa ocupada: quanto mais bots, maior
  const casas = {};
  bots.forEach(({ linha, coluna, estado }) => {
    const k = `${linha},${coluna}`;
    casas[k] = casas[k] || { linha, coluna, total: 0, ativos: 0 };
    casas[k].total += 1;
    if (estado === ATIVO) casas[k].ativos += 1;
  });
  Object.values(casas).forEach(({ linha, coluna, total, ativos }) => {
    const lado = Math.round(t * (0.34 + 0.5 * Math.sqrt(total / POPULACAO)));
    const naSaida = linha === saida[0] && coluna === saida[1];
    ctx.fillStyle = ativos || naSaida ? BOT : PARADO;
    ctx.fillRect(
      Math.round(coluna * t + (t - lado) / 2),
      Math.round(linha * t + (t - lado) / 2),
      lado,
      lado
    );
  });

  // Borda branca no bot que a rede neural está mostrando
  const b = bots[seguido];
  const borda = Math.max(2, t * 0.09);
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = borda;
  ctx.strokeRect(b.coluna * t + borda / 2, b.linha * t + borda / 2, t - borda, t - borda);
}

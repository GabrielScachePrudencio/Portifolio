import { MAPAS } from "../dados/mapas";

// Neuroevolução com as mesmas regras do projeto LabirintoComIA (Java + Python).
// Rede: 10 entradas -> 8 neurônios -> 5 saídas, com tanh.

export const ENTRADAS = 10;
export const OCULTOS = 8;
export const SAIDAS = 5; // cima, baixo, esquerda, direita, "seguir corredor"
export const POPULACAO = 100;

export const ATIVO = 0;
export const CHEGOU = 1;
export const PRESO = 2;

const DIRECOES = [
  [-1, 0], // cima
  [1, 0], // baixo
  [0, -1], // esquerda
  [0, 1], // direita
];
const OPOSTA = [1, 0, 3, 2];
const PESOS = OCULTOS * (ENTRADAS + 1) + SAIDAS * (OCULTOS + 1);

const FORCA_INICIAL = 0.5;
const FORCA_MINIMA = 0.05;

const sorteio = () => Math.random() * 2 - 1;
const gauss = () =>
  Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

const novaRede = () => Float64Array.from({ length: PESOS }, sorteio);
const criarFilha = (mae, forca) =>
  mae.map((peso) => (Math.random() < 0.2 ? peso + gauss() * forca : peso));

// Onde fica, na lista de pesos, a ligação entre dois neurônios (o peso 0 de cada um é o bias)
export const pesoOculto = (entrada, oculto) => oculto * (ENTRADAS + 1) + 1 + entrada;
export const pesoSaida = (oculto, saida) =>
  OCULTOS * (ENTRADAS + 1) + saida * (OCULTOS + 1) + 1 + oculto;

export function calcularRede(pesos, entradas) {
  let k = 0;
  const camada = (valores, tamanho) =>
    Array.from({ length: tamanho }, () => {
      let soma = pesos[k++];
      for (let i = 0; i < valores.length; i++) soma += valores[i] * pesos[k++];
      return Math.tanh(soma);
    });
  const ocultos = camada(entradas, OCULTOS);
  const saidas = camada(ocultos, SAIDAS);
  const notas = saidas.slice(0, 4);
  return { ocultos, saidas, direcao: notas.indexOf(Math.max(...notas)), corredor: saidas[4] > 0 };
}

export default class Treino {
  constructor(mapa) {
    this.carregar(mapa);
  }

  carregar(indice) {
    const { desenho, maxPassos, ritmo } = MAPAS[indice];
    this.mapa = indice;
    this.desenho = desenho;
    this.maxPassos = maxPassos;
    this.ritmo = ritmo;
    this.linhas = desenho.length;
    this.colunas = desenho[0].length;
    this.calcularDistancias();

    this.geracao = 1;
    this.forca = FORCA_INICIAL;
    this.melhorNota = -Infinity;
    this.historico = []; // quantos chegaram em cada geração
    this.lotacao = {}; // casas onde muitos já falharam
    this.passosDaCampea = null;
    this.nascer(Array.from({ length: POPULACAO }, novaRede));
  }

  livre(linha, coluna) {
    const casa = this.desenho[linha]?.[coluna];
    return casa !== undefined && casa !== "#";
  }

  // Busca em largura a partir da saída
  calcularDistancias() {
    const linhaSaida = this.desenho.findIndex((l) => l.includes("S"));
    this.saida = [linhaSaida, this.desenho[linhaSaida].indexOf("S")];
    this.distancias = this.desenho.map((l) => Array(l.length).fill(-1));
    this.distancias[this.saida[0]][this.saida[1]] = 0;
    const fila = [this.saida];
    for (let i = 0; i < fila.length; i++) {
      const [l, c] = fila[i];
      for (const [dl, dc] of DIRECOES) {
        if (this.livre(l + dl, c + dc) && this.distancias[l + dl][c + dc] < 0) {
          this.distancias[l + dl][c + dc] = this.distancias[l][c] + 1;
          fila.push([l + dl, c + dc]);
        }
      }
    }
    this.menorCaminho = this.distancias[1][1];
  }

  casa(linha, coluna) {
    return linha * this.colunas + coluna;
  }

  nascer(redes) {
    this.seguido = 0; // o primeiro é sempre a campeã da geração anterior
    this.bots = redes.map((rede) => ({
      rede,
      linha: 1,
      coluna: 1,
      passos: 0,
      ultima: -1,
      corredor: -1,
      menorDistancia: this.menorCaminho,
      visitadas: new Set([this.casa(1, 1)]),
      situacoes: new Set(),
      estado: ATIVO,
    }));
  }

  sensores(bot) {
    const caminhos = DIRECOES.map(([l, c]) => (this.livre(bot.linha + l, bot.coluna + c) ? 1 : 0));
    const memoria = DIRECOES.map((_, i) => (bot.ultima === i ? 1 : 0));
    return [
      ...caminhos,
      (this.saida[0] - bot.linha) / this.linhas,
      (this.saida[1] - bot.coluna) / this.colunas,
      ...memoria,
    ];
  }

  naSaida(bot) {
    return bot.linha === this.saida[0] && bot.coluna === this.saida[1];
  }

  mover(bot, direcao) {
    const linha = bot.linha + DIRECOES[direcao][0];
    const coluna = bot.coluna + DIRECOES[direcao][1];
    const andou = this.livre(linha, coluna);
    if (andou) {
      bot.linha = linha;
      bot.coluna = coluna;
      bot.visitadas.add(this.casa(linha, coluna));
    }
    bot.passos += 1; // bater na parede também gasta um passo
    bot.ultima = direcao;
    bot.menorDistancia = Math.min(bot.menorDistancia, this.distancias[bot.linha][bot.coluna]);
    return andou;
  }

  // Habilidade: segue o corredor sozinho enquanto só houver um caminho para a frente
  seguirCorredor(bot) {
    const direcao = bot.corredor;
    const andou = this.mover(bot, direcao);
    bot.corredor = -1;
    if (!andou || this.naSaida(bot) || bot.passos >= this.maxPassos) return;
    const opcoes = [0, 1, 2, 3].filter(
      (i) =>
        i !== OPOSTA[direcao] && this.livre(bot.linha + DIRECOES[i][0], bot.coluna + DIRECOES[i][1])
    );
    if (opcoes.length === 1) [bot.corredor] = opcoes;
  }

  agir(bot) {
    if (bot.corredor >= 0) {
      this.seguirCorredor(bot);
    } else {
      const { direcao, corredor } = calcularRede(bot.rede, this.sensores(bot));
      if (corredor) {
        bot.corredor = direcao;
        this.seguirCorredor(bot);
      } else {
        this.mover(bot, direcao);
      }
    }

    if (this.naSaida(bot)) {
      bot.estado = CHEGOU;
    } else if (bot.passos >= this.maxPassos) {
      bot.estado = PRESO;
    } else if (bot.corredor < 0) {
      // Mesma casa com a mesma última direção: vai repetir o caminho para sempre
      const situacao = this.casa(bot.linha, bot.coluna) * 5 + bot.ultima;
      if (bot.situacoes.has(situacao)) bot.estado = PRESO;
      else bot.situacoes.add(situacao);
    }
  }

  passo() {
    const ativos = this.bots.filter((b) => b.estado === ATIVO);
    ativos.forEach((b) => this.agir(b));
    if (ativos.every((b) => b.estado !== ATIVO)) this.evoluir();
  }

  evoluir() {
    const falhas = {};
    this.bots.forEach((b) => {
      b.nota = -b.menorDistancia + 0.2 * b.visitadas.size;
      if (b.estado === CHEGOU) {
        b.nota += 100 + this.maxPassos - b.passos;
      } else {
        const casa = this.casa(b.linha, b.coluna);
        falhas[casa] = (falhas[casa] || 0) + 1 / POPULACAO;
      }
    });
    new Set([...Object.keys(this.lotacao), ...Object.keys(falhas)]).forEach((casa) => {
      this.lotacao[casa] = 0.8 * (this.lotacao[casa] || 0) + 0.2 * (falhas[casa] || 0);
    });

    // Na escolha dos pais, quem falha onde muitos já falharam perde pontos
    const notaDeSelecao = (b) =>
      b.estado === CHEGOU ? b.nota : b.nota - 5 * (this.lotacao[this.casa(b.linha, b.coluna)] || 0);

    const campea = this.bots.reduce((a, b) => (b.nota > a.nota ? b : a));
    const pais = [...this.bots].sort((a, b) => notaDeSelecao(b) - notaDeSelecao(a)).slice(0, 2);
    const chegaram = this.bots.filter((b) => b.estado === CHEGOU).length;

    if (campea.nota > this.melhorNota) {
      this.melhorNota = campea.nota;
      this.forca = FORCA_INICIAL;
    } else if (chegaram) {
      this.forca = Math.max(FORCA_MINIMA, this.forca * 0.95);
    }

    this.historico.push(chegaram);
    if (chegaram) this.passosDaCampea = Math.min(this.passosDaCampea || Infinity, campea.passos);

    const redes = [campea.rede]; // a campeã passa intacta
    while (redes.length < POPULACAO) {
      redes.push(criarFilha(pais[Math.floor(Math.random() * 2)].rede, this.forca));
    }
    if (!chegaram) redes[POPULACAO - 1] = novaRede(); // sangue novo enquanto ninguém chega

    this.geracao += 1;
    this.nascer(redes);
  }

  // Passa a seguir o bot mais perto do ponto clicado
  seguirPerto(linha, coluna) {
    let menor = Infinity;
    let escolhido = 0;
    this.bots.forEach((b, i) => {
      const d = Math.hypot(b.linha - linha, b.coluna - coluna) + (b.estado === ATIVO ? 0 : 0.3);
      if (d < menor) {
        menor = d;
        escolhido = i;
      }
    });
    if (menor >= 2.5) return false;
    this.seguido = escolhido;
    return true;
  }
}

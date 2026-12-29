import React, { useRef, useState } from "react";

import useLargura from "../../hooks/useLargura";
import { ATIVO, CHEGOU, ENTRADAS, OCULTOS, SAIDAS, calcularRede, pesoOculto, pesoSaida } from "../../lib/treino";
import { aoTeclar, fmt } from "../../lib/util";
import { Abas } from "../Projeto";

const NOMES_ENTRADA = [
  "Livre ↑", "Livre ↓", "Livre ←", "Livre →",
  "Saída ↕", "Saída ↔",
  "Andou ↑", "Andou ↓", "Andou ←", "Andou →",
];
const NOMES_SAIDA = ["↑ Cima", "↓ Baixo", "← Esq.", "→ Direita", "Corredor"];
const DIRECOES = ["Cima", "Baixo", "Esquerda", "Direita"];
const PARA = ["cima", "baixo", "a esquerda", "a direita"];
const SETAS = ["↑", "↓", "←", "→"];

const PRIMEIRO_OCULTO = ENTRADAS;
const PRIMEIRA_SAIDA = ENTRADAS + OCULTOS;
const CORREDOR = PRIMEIRA_SAIDA + 4;

const lista = (n) => Array.from({ length: n }, (_, i) => i);

// Todas as ligações: [de, para, posição do peso]
const LIGACOES = [
  ...lista(OCULTOS).flatMap((h) => lista(ENTRADAS).map((i) => [i, PRIMEIRO_OCULTO + h, pesoOculto(i, h)])),
  ...lista(SAIDAS).flatMap((s) =>
    lista(OCULTOS).map((h) => [PRIMEIRO_OCULTO + h, PRIMEIRA_SAIDA + s, pesoSaida(h, s)])
  ),
];

const escolher = (v, zero, positivo, negativo) => {
  if (Math.abs(v) < 0.05) return zero;
  return v > 0 ? positivo : negativo;
};

const calcularSinais = (rede, valores) => {
  const sinais = LIGACOES.map(([de, , peso]) => rede[peso] * valores[de]);
  const maior = (parte) => Math.max(0.01, ...parte.map(Math.abs));
  const meio = ENTRADAS * OCULTOS;
  const maiores = [maior(sinais.slice(0, meio)), maior(sinais.slice(meio))];
  // força de 0 a 1, comparada com a ligação mais forte da mesma camada
  return sinais.map((sinal, i) => ({ sinal, forca: Math.abs(sinal) / maiores[i < meio ? 0 : 1] }));
};

const montarNeuronios = (W) => {
  const pequeno = W < 460;
  const colunas = [pequeno ? 84 : 104, W * (pequeno ? 0.52 : 0.53), W - (pequeno ? 86 : 112)];
  return [
    ...NOMES_ENTRADA.map((nome, i) => ({
      x: colunas[0],
      y: 22 + i * 44 + (i > 3 ? 14 : 0) + (i > 5 ? 14 : 0),
      nome,
      rotulo: `Entrada: ${nome}`,
      lado: "end",
      recuo: -20,
    })),
    ...lista(OCULTOS).map((i) => ({ x: colunas[1], y: 54 + i * 56, rotulo: `Neurônio do meio ${i + 1}` })),
    ...NOMES_SAIDA.map((nome, i) => ({
      x: colunas[2],
      y: 98 + i * 70 + (i === 4 ? 24 : 0),
      nome,
      rotulo: `Saída: ${nome}`,
      lado: "start",
      recuo: 20,
    })),
  ];
};

function Diagrama({ valores, sinais, direcao, foco, setFoco }) {
  const svg = useRef(null);
  const largura = useLargura(svg);
  const neuronios = montarNeuronios(largura || 640);
  const venceu = (i) => i === PRIMEIRA_SAIDA + direcao || (i === CORREDOR && valores[i] > 0);

  return (
    <svg
      id="rede"
      ref={svg}
      viewBox={`0 0 ${largura || 640} 500`}
      role="group"
      aria-label="Rede neural com 10 entradas, 8 neurônios no meio e 5 saídas"
    >
      {LIGACOES.map(([de, para], i) => {
        const { sinal, forca } = sinais[i];
        const isolando = foco !== null;
        const doFoco = de === foco || para === foco;
        let opacidade = 0.06 + 0.8 * forca * forca;
        if (isolando) opacidade = doFoco ? 0.25 + 0.75 * forca : 0.03;
        const a = neuronios[de];
        const b = neuronios[para];
        return (
          <path
            key={`${de}-${para}`}
            d={`M${a.x} ${a.y}L${b.x} ${b.y}`}
            fill="none"
            stroke={sinal < 0 ? "#efbfae" : "#fff"}
            strokeWidth={(doFoco ? 1.2 : 0.6) + forca * 3.4}
            strokeOpacity={opacidade}
          />
        );
      })}
      {neuronios.map(({ x, y, nome, rotulo, lado, recuo }, i) => {
        const alternar = () => setFoco(foco === i ? null : i);
        const v = valores[i];
        return (
          <g
            key={rotulo}
            data-n={i}
            className={`${i === foco ? "sel" : ""} ${venceu(i) ? "vence" : ""}`}
            role="button"
            tabIndex={0}
            aria-label={rotulo}
            aria-pressed={i === foco}
            onClick={alternar}
            onKeyDown={aoTeclar(alternar)}
          >
            <circle cx={x} cy={y} r="21" fill="transparent" />
            <circle className="an" cx={x} cy={y} r="17" />
            <circle cx={x} cy={y} r="12" fill="#262a33" stroke="#b9bcc6" strokeWidth="1.5" />
            <circle cx={x} cy={y} r={Math.min(1, Math.abs(v)) * 12} fill={v < 0 ? "#efbfae" : "#fff"} />
            {nome && (
              <text x={x + recuo} y={y + 5} textAnchor={lado}>
                {nome}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

const explicar = (foco, valores, sinais, direcao) => {
  if (foco === null) return "Toque em um neurônio para isolar as ligações dele e ver o valor.";
  const v = valores[foco];

  if (foco < 4) {
    return `Sensor de caminho. Vale 1 quando dá para andar para ${PARA[foco]} e 0 quando há parede. Agora: ${v}.`;
  }
  if (foco === 4) {
    const onde = escolher(v, "na mesma linha", "mais abaixo", "mais acima");
    return `Diz para que lado está a saída, na vertical. Agora: ${fmt(v)}, ou seja, ${onde}.`;
  }
  if (foco === 5) {
    const onde = escolher(v, "na mesma coluna", "mais à direita", "mais à esquerda");
    return `Diz para que lado está a saída, na horizontal. Agora: ${fmt(v)}, ou seja, ${onde}.`;
  }
  if (foco < PRIMEIRO_OCULTO) {
    return `Memória curta: vale 1 se o último passo foi para ${PARA[foco - 6]}. Agora: ${v}.`;
  }
  if (foco < PRIMEIRA_SAIDA) {
    const maisForte = LIGACOES.reduce(
      (melhor, [, para], i) =>
        para === foco && (melhor < 0 || sinais[i].forca > sinais[melhor].forca) ? i : melhor,
      -1
    );
    return `Neurônio do meio ${foco - PRIMEIRO_OCULTO + 1}. Soma as 10 entradas com pesos diferentes e devolve um número entre −1 e 1. Agora: ${fmt(v)}. A entrada que mais pesa é "${NOMES_ENTRADA[LIGACOES[maisForte][0]]}".`;
  }
  if (foco < CORREDOR) {
    const minha = foco - PRIMEIRA_SAIDA;
    const resultado =
      minha === direcao
        ? "É a maior das quatro, então o bot vai por aqui."
        : `Perdeu para ${DIRECOES[direcao].toLowerCase()}, com ${fmt(valores[PRIMEIRA_SAIDA + direcao])}.`;
    return `Nota da direção ${DIRECOES[minha].toLowerCase()}: ${fmt(v)}. ${resultado}`;
  }
  return `Decide se o bot segue o corredor sozinho até o próximo cruzamento. Só liga acima de zero. Agora: ${fmt(v)}, ${v > 0 ? "ligado" : "desligado"}.`;
};

const oQueAcontece = (bot, corredor) => {
  if (bot?.estado === CHEGOU) return "mas ele já chegou à saída";
  if (bot && bot.estado !== ATIVO) return "mas ele ficou preso nesta geração";
  if (bot?.corredor >= 0) return "mas ainda está seguindo o corredor até o cruzamento";
  return corredor ? "e segue o corredor até o próximo cruzamento" : "e anda uma casa";
};

// Casas em volta do bot. No teste, cada uma abre ou fecha o caminho
function Vizinhanca({ entradas, direcao, aoClicar }) {
  const casa = (i, nome) => (
    <button
      className={`${entradas[i] ? "abre" : ""} ${i === direcao ? "vai" : ""}`}
      aria-label={`Caminho ${nome}`}
      aria-pressed={!!entradas[i]}
      disabled={!aoClicar}
      onClick={() => aoClicar(i)}
    >
      {i === direcao ? SETAS[i] : ""}
    </button>
  );
  return (
    <div className="viz" role="group" aria-label="Caminhos em volta do bot">
      <i />
      {casa(0, "acima")}
      <i />
      {casa(2, "à esquerda")}
      <i className="eu" />
      {casa(3, "à direita")}
      <i />
      {casa(1, "abaixo")}
      <i />
    </div>
  );
}

function Controles({ entradas, mudar }) {
  const onde = (v, ...nomes) => {
    const distancia = Math.abs(v) < 0.05 ? "" : ` (${Math.round(Math.abs(v) * 100)}% do mapa)`;
    return escolher(v, ...nomes) + distancia;
  };
  const ultimo = entradas.indexOf(1, 6);

  return (
    <div id="rctl">
      <p className="cap" style={{ margin: "0 0 12px" }}>
        Clique nas casas em volta do bot para abrir ou fechar o caminho.
      </p>
      <label>
        Saída: {onde(entradas[4], "na mesma linha", "abaixo", "acima")}
        <input type="range" min="-1" max="1" step="0.1" value={entradas[4]} onChange={(e) => mudar({ 4: Number(e.target.value) })} />
      </label>
      <label>
        Saída: {onde(entradas[5], "na mesma coluna", "à direita", "à esquerda")}
        <input type="range" min="-1" max="1" step="0.1" value={entradas[5]} onChange={(e) => mudar({ 5: Number(e.target.value) })} />
      </label>
      <label>
        Último movimento
        <select
          value={ultimo < 0 ? "" : ultimo}
          onChange={(e) => mudar({ 6: 0, 7: 0, 8: 0, 9: 0, ...(e.target.value && { [e.target.value]: 1 }) })}
        >
          <option value="">Nenhum</option>
          {PARA.map((p, i) => (
            <option key={p} value={6 + i}>
              Para {p}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

export default function RedeNeural({ treino, aoVivo, setAoVivo }) {
  const [foco, setFoco] = useState(null);
  const [teste, setTeste] = useState(null); // rede parada + entradas que a pessoa montou

  const bot = treino.bots[treino.seguido];
  const testando = !aoVivo && teste;
  const rede = testando ? teste.rede : bot.rede;
  const entradas = testando ? teste.entradas : treino.sensores(bot);
  const { ocultos, saidas, direcao, corredor } = calcularRede(rede, entradas);
  const valores = [...entradas, ...ocultos, ...saidas];
  const sinais = calcularSinais(rede, valores);

  const mudarModo = (i) => {
    if (i === 1 && aoVivo) {
      const copia = treino.sensores(bot).map((v) => Math.round(v * 10) / 10);
      setTeste({ rede: bot.rede, geracao: treino.geracao, entradas: copia });
    }
    setAoVivo(i === 0);
  };

  const mudar = (novas) => setTeste((t) => ({ ...t, entradas: t.entradas.map((v, i) => novas[i] ?? v) }));

  let quem = `Bot ${treino.seguido + 1} da geração ${treino.geracao}. É o que tem borda branca.`;
  if (testando) {
    quem = `Rede da geração ${teste.geracao}, parada para você testar.`;
  } else if (treino.seguido === 0 && treino.geracao > 1) {
    quem = `Campeã da geração anterior, agora na geração ${treino.geracao}. É o bot com borda branca.`;
  }

  return (
    <div className="rn">
      <div className="rnt">
        <h3>A rede neural por dentro</h3>
        <p>
          É assim que um bot decide o próximo passo. Toque em um neurônio para ver o que ele faz, clique em um bot no
          labirinto para trocar de rede, ou monte a sua própria situação.
        </p>
      </div>
      <div className="rng">
        <div>
          <Diagrama valores={valores} sinais={sinais} direcao={direcao} foco={foco} setFoco={setFoco} />
          <p className="cap">
            Linha branca empurra o sinal para cima, linha rosa empurra para baixo. Quanto mais forte a linha, mais ela
            pesa na decisão agora.
          </p>
        </div>
        <div>
          <Abas
            rotulo="Modo da rede"
            opcoes={["Ao vivo", "Testar eu mesmo"]}
            valor={aoVivo ? 0 : 1}
            aoMudar={mudarModo}
          />
          <p className="cap">{quem}</p>
          <div className="situ">
            <Vizinhanca
              entradas={entradas}
              direcao={direcao}
              aoClicar={testando ? (i) => mudar({ [i]: entradas[i] ? 0 : 1 }) : null}
            />
            <div>
              <span>A rede escolhe</span>
              <b>
                {DIRECOES[direcao]} {SETAS[direcao]}
              </b>
              <span>{oQueAcontece(testando ? null : bot, corredor)}</span>
            </div>
          </div>
          {testando && <Controles entradas={entradas} mudar={mudar} />}
          <p id="rinfo">{explicar(foco, valores, sinais, direcao)}</p>
        </div>
      </div>
    </div>
  );
}

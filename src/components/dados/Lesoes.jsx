import React, { useState } from "react";

import { FASES, LESOES, METRICAS, MODELOS, POSICOES, TIPOS } from "../../dados/lesoes";
import { aoTeclar, comSinal, media } from "../../lib/util";
import { Abas, LinkBotao, Numeros, Projeto } from "../Projeto";
import Barras from "./Barras";

const TODOS = "";
const impactoMedio = (lista) => media(lista.map((l) => l.impacto));

function Campo({ lesoes, posicao, aoEscolher }) {
  return (
    <svg id="campo" viewBox="0 0 300 410" role="group" aria-label="Campo com o impacto médio por posição">
      <g fill="none" stroke="#94a0d2" strokeWidth="1.5" style={{ cursor: "default" }}>
        <path d="M4 4h292v402H4zM4 205h292M88 4v52h124V4M88 406v-52h124v52" />
        <circle cx="150" cy="205" r="40" />
      </g>
      {POSICOES.map(({ nome, sigla, x, y }, i) => {
        const casos = lesoes.filter((l) => l.posicao === i);
        const m = casos.length ? impactoMedio(casos) : 0;
        const poucos = casos.length < 10;
        const cor = m < 0 ? "#efbfae" : "#fff";
        const marcado = posicao === i;
        const escolher = () => aoEscolher(marcado ? null : i);
        return (
          <g
            key={sigla}
            role="button"
            tabIndex={0}
            aria-pressed={marcado}
            aria-label={`${nome}: ${casos.length} casos${casos.length ? `, impacto médio ${comSinal(m)}` : ""}`}
            opacity={posicao === null || marcado ? 1 : 0.5}
            onClick={escolher}
            onKeyDown={aoTeclar(escolher)}
          >
            <circle className="ring" cx={x} cy={y - 6} r="25" fill="#4c5da8" />
            <circle
              cx={x}
              cy={y - 6}
              r="21"
              fill={poucos ? "#4c5da8" : cor}
              stroke={cor}
              strokeWidth="1.5"
              strokeDasharray={poucos ? "4 3" : undefined}
            />
            <text x={x} y={y - 2} style={{ fill: poucos ? "#fff" : "#24262c" }}>
              {casos.length ? comSinal(m) : "0"}
            </text>
            <text x={x} y={y + 30} style={{ paintOrder: "stroke", stroke: "#4c5da8", strokeWidth: 4 }}>
              {sigla} · {casos.length}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// Colunas de −5 a +8 gols
const COLUNAS = Array.from({ length: 14 }, (_, i) => i - 5);
const classeDaColuna = (gols) => {
  if (gols === 0) return "zero";
  return gols < 0 ? "neg" : "";
};
const rotuloDaColuna = (gols) => {
  if (gols === 0) return "0";
  return (gols > 0 ? "+" : "−") + Math.abs(gols);
};

function Histograma({ lesoes }) {
  const contagem = COLUNAS.map(() => 0);
  lesoes.forEach(({ impacto }) => {
    contagem[Math.sign(impacto) * Math.round(Math.abs(impacto)) + 5] += 1;
  });
  const maior = Math.max(1, ...contagem);

  return (
    <>
      <div className="hist">
        {COLUNAS.map((gols, i) => (
          <div key={gols} className={classeDaColuna(gols)} style={{ height: `${(contagem[i] / maior) * 86}%` }}>
            <b>{contagem[i] || ""}</b>
          </div>
        ))}
      </div>
      <div className="ax">
        {COLUNAS.map((gols) => (
          <span key={gols}>{rotuloDaColuna(gols)}</span>
        ))}
      </div>
    </>
  );
}

function Filtro({ nome, todos, opcoes, valor, aoMudar }) {
  return (
    <label>
      {nome}
      <select value={valor} onChange={(e) => aoMudar(e.target.value)}>
        <option value={TODOS}>{todos}</option>
        {opcoes.map((o, i) => (
          <option key={o} value={i}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

function Explorar() {
  const [tipo, setTipo] = useState(TODOS);
  const [fase, setFase] = useState(TODOS);
  const [posicao, setPosicao] = useState(null);

  const filtradas = LESOES.filter(
    (l) => (tipo === TODOS || l.tipo === Number(tipo)) && (fase === TODOS || l.fase === Number(fase))
  );
  const escolhidas = posicao === null ? filtradas : filtradas.filter((l) => l.posicao === posicao);
  const total = escolhidas.length;
  const pioraram = escolhidas.filter((l) => l.impacto < 0).length;

  const limpar = () => {
    setTipo(TODOS);
    setFase(TODOS);
    setPosicao(null);
  };

  return (
    <>
      <div className="filt">
        <Filtro nome="Tipo de lesão" todos="Todos" opcoes={TIPOS} valor={tipo} aoMudar={setTipo} />
        <Filtro nome="Fase da temporada" todos="Todas" opcoes={FASES} valor={fase} aoMudar={setFase} />
        <button className="btn" onClick={limpar}>
          Limpar
        </button>
      </div>
      <div className="play">
        <div>
          <Campo lesoes={filtradas} posicao={posicao} aoEscolher={setPosicao} />
          <p className="cap">
            Número no círculo: impacto médio no saldo de gols. Abaixo: posição e quantidade de casos. Contorno
            tracejado: menos de 10 casos.
          </p>
        </div>
        <div>
          <h3 aria-live="polite">{posicao === null ? "Todas as posições" : POSICOES[posicao].nome}</h3>
          <Numeros
            itens={[
              [total, total === 1 ? "lesão" : "lesões"],
              [total ? comSinal(impactoMedio(escolhidas)) : "–", "gol por jogo, em média"],
              [total ? `${Math.round((pioraram / total) * 100)}%` : "–", "dos casos com piora"],
            ]}
          />
          <Histograma lesoes={escolhidas} />
          <p className="cap">
            Quantas lesões tiveram cada variação no saldo médio de gols:{" "}
            <span className="piora">time piorou</span> à esquerda, <span className="melhora">time melhorou</span> à
            direita.
          </p>
        </div>
      </div>
    </>
  );
}

function Comparar() {
  const [metrica, setMetrica] = useState(0);
  const { faixa, texto } = METRICAS[metrica];

  return (
    <>
      <div className="mhead">
        <div>
          <h3>Oito modelos para prever o impacto</h3>
          <p>
            O Gradient Boosting ganhou, mas a regressão linear ficou logo atrás. Os modelos usam os resultados dos
            próprios jogos, então explicam o impacto depois do fato.
          </p>
        </div>
        <Abas rotulo="Métrica" opcoes={METRICAS.map((m) => m.nome)} valor={metrica} aoMudar={setMetrica} />
      </div>
      <Barras itens={MODELOS.map(([nome, valores]) => [nome, valores[metrica]])} faixa={faixa} casas={3} />
      <p className="cap">{texto}</p>
    </>
  );
}

export default function Lesoes() {
  const [aba, setAba] = useState(0);

  return (
    <Projeto id="lesoes" nome="Lesões no futebol" resumo="Mineração de dados">
      <div className="lead">
        <h3>Perder um jogador derruba o time?</h3>
        <p>
          Em 611 lesões da Premier League, o saldo de gols caiu só 0,10 por jogo em média. A posição e o tipo de
          lesão quase não explicam a diferença. Toque no campo e filtre para conferir.
        </p>
      </div>
      <Abas
        rotulo="Parte do projeto"
        opcoes={["Explorar os dados", "Comparar modelos"]}
        valor={aba}
        aoMudar={setAba}
        style={{ marginBottom: 30 }}
      />
      {aba === 0 ? <Explorar /> : <Comparar />}
      <div className="foot">
        <p>
          Mineração de Dados, IFSP. Feito com Wesley Martins e Jonas Gonçalves no Orange e em Python. Validação
          cruzada de 20 partições.
        </p>
        <LinkBotao href="https://github.com/GabrielScachePrudencio/Medindo-Impacto-Das-Lesoes-Futebol">
          Ver repositório
        </LinkBotao>
      </div>
    </Projeto>
  );
}

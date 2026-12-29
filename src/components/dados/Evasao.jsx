import React, { useState } from "react";

import { BASES, MEDIA_GERAL, METRICAS, MODELOS, REGRAS } from "../../dados/evasao";
import { fmt } from "../../lib/util";
import { Abas, Numeros, Projeto } from "../Projeto";
import Barras from "./Barras";

const CEM = Array.from({ length: 100 }, (_, i) => i);

const explicarLift = (lift) => {
  if (lift >= 1.2) return `a evasão aparece ${Math.round((lift - 1) * 100)}% mais do que na média.`;
  if (lift > 1) return "quase igual à média.";
  return "praticamente igual à média, então essa característica sozinha não diferencia.";
};

function Caracteristicas() {
  const [escolhida, setEscolhida] = useState(0);
  const regra = REGRAS[escolhida];
  const evadiram = Math.round(regra.confianca);

  return (
    <div className="reg">
      <div>
        <p className="cap" style={{ margin: "0 0 12px" }}>
          Escolha uma característica. A barra mostra quantas dessas matrículas terminaram em evasão, e o traço marca
          a média geral, {MEDIA_GERAL}%.
        </p>
        <div id="regras" role="group" aria-label="Características">
          {REGRAS.map((r, i) => (
            <button key={r.nome} aria-pressed={i === escolhida} onClick={() => setEscolhida(i)}>
              <span>{r.nome}</span>
              <span className="t">
                <i style={{ width: `${r.confianca}%` }} />
              </span>
              <b>{fmt(r.confianca, 1)}%</b>
            </button>
          ))}
        </div>
      </div>
      <div>
        <p id="cemt" aria-live="polite">
          De cada 100 {regra.grupo}, cerca de {evadiram} terminaram em evasão.
        </p>
        <div id="cem" aria-hidden="true">
          {CEM.map((i) => (
            <i key={i} className={i < evadiram ? "on" : ""} />
          ))}
        </div>
        <p className="cap">
          Lift {fmt(regra.lift, 1)}: {explicarLift(regra.lift)} Esse grupo com evasão soma {fmt(regra.suporte, 1)}%
          de toda a base.
        </p>
      </div>
    </div>
  );
}

function Comparar() {
  const [base, setBase] = useState(0);
  const [metrica, setMetrica] = useState(0);

  return (
    <div style={{ marginTop: 30 }}>
      <div className="mhead">
        <div>
          <h3>Sete modelos para identificar a evasão</h3>
          <p>
            A Random Forest foi a melhor nas duas bases. Antes de receber os dados do IFSP, testei o processo inteiro
            na base de um artigo já publicado.
          </p>
        </div>
      </div>
      <div className="ectl">
        <Abas rotulo="Base de dados" opcoes={BASES.map((b) => b[0])} valor={base} aoMudar={setBase} />
        <Abas rotulo="Métrica" opcoes={METRICAS.map((m) => m[0])} valor={metrica} aoMudar={setMetrica} />
      </div>
      <Barras itens={MODELOS.map(([nome, bases]) => [nome, bases[base][metrica]])} faixa={[0, 1]} />
      <p className="cap">
        {METRICAS[metrica][1]} Vai de 0 a 1, e maior é melhor. {BASES[base][1]} Média da validação cruzada.
      </p>
    </div>
  );
}

export default function Evasao() {
  const [aba, setAba] = useState(0);

  return (
    <Projeto id="evasao" nome="Evasão escolar" resumo="Iniciação científica no IFSP, 09/2024 a 08/2025">
      <div className="lead">
        <h3>O começo do curso é onde mais se desiste</h3>
        <p>
          Apliquei mineração de dados às matrículas do IFSP Araraquara para saber se o aprendizado de máquina ajuda a
          entender a evasão. Entre as que estavam no 1º período, 77,5% terminaram em evasão.
        </p>
      </div>
      <Numeros
        itens={[
          ["6.434", "matrículas analisadas, sem identificar ninguém"],
          ["39", "colunas mantidas depois da limpeza"],
          ["6,6 mi", "regras de associação geradas"],
        ]}
      />
      <Abas
        rotulo="Parte do projeto"
        opcoes={["O que aparece na evasão", "Comparar modelos"]}
        valor={aba}
        aoMudar={setAba}
      />
      {aba === 0 ? <Caracteristicas /> : <Comparar />}
      <div className="foot">
        <p>
          Bolsa PIBIC, com orientação da Profa. Dra. Roberta Akemi Sinoara e aprovação do Comitê de Ética em Pesquisa.
          Apresentada na 3ª Mostra de Trabalhos do campus, em 2024, e submetida em artigo ao 16º CONICT, em 2025.
          Python, Pandas, scikit-learn e Google Colab.
        </p>
      </div>
    </Projeto>
  );
}

import React, { useEffect, useRef, useState } from "react";

import { MAPAS } from "../dados/mapas";
import { calmo } from "../lib/util";

const TROCA = 7000;

const VisualWeb = () => (
  <>
    <img alt="" src="/imgs/portfolio/adra-calendario.webp" />
    <img alt="" src="/imgs/portfolio/2d-assessoria.webp" />
  </>
);

// Distribuição real do projeto de lesões, de −5 a +5
const LESOES = [4, 24, 23, 84, 116, 124, 135, 60, 23, 11, 6];
const corDaBarra = (i) => {
  if (i === 5) return "var(--mid)";
  return i < 5 ? "var(--coral)" : "#fff";
};
const VisualDados = () => (
  <svg viewBox="0 0 440 200" preserveAspectRatio="xMaxYMax meet">
    {LESOES.map((v, i) => (
      <rect key={i} x={i * 40} y={200 - v * 1.45} width="37" height={v * 1.45} fill={corDaBarra(i)} />
    ))}
  </svg>
);

const LABIRINTO = MAPAS[1].desenho;
const BOTS = [[1, 1], [1, 4], [1, 9], [3, 11], [9, 11], [7, 6], [5, 3]];
const VisualIA = () => (
  <svg
    viewBox={`0 0 ${LABIRINTO[0].length} ${LABIRINTO.length}`}
    preserveAspectRatio="xMaxYMid meet"
    shapeRendering="crispEdges"
  >
    {LABIRINTO.flatMap((linha, y) =>
      [...linha].map((c, x) =>
        c === " " ? null : (
          <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill={c === "S" ? "#fff" : "var(--blue)"} />
        )
      )
    )}
    {BOTS.map(([y, x]) => (
      <rect key={`${x}-${y}`} x={x + 0.2} y={y + 0.2} width=".6" height=".6" fill="var(--coral)" />
    ))}
  </svg>
);

const AREAS = [
  {
    id: "web",
    cor: "var(--green)",
    nome: "Web Back e Front",
    texto:
      "Sistemas completos com Spring Boot, .NET, React e Angular. Em destaque, o sistema da ADRA. Também 2D Assessoria, 2D Multiplayer e Marketplace.",
    botao: "Ver 4 projetos",
    Visual: VisualWeb,
  },
  {
    id: "dados",
    cor: "var(--blue)",
    nome: "Dados",
    texto:
      "Mineração de dados e modelos preditivos, com gráficos para explorar. Lesões no futebol e evasão escolar.",
    botao: "Ver 2 projetos",
    Visual: VisualDados,
  },
  {
    id: "ia",
    cor: "var(--night)",
    nome: "IA",
    texto: "Uma rede neural escrita do zero, que aprende a sair do labirinto enquanto você assiste.",
    botao: "Ver o treino ao vivo",
    Visual: VisualIA,
  },
];

export default function SlideAreas({ ativo }) {
  const [atual, setAtual] = useState(0);
  const [automatico, setAutomatico] = useState(!calmo);
  const [mouseEmCima, setMouseEmCima] = useState(false);
  const trilho = useRef(null);
  const atualRef = useRef(0);

  const ir = (i) => {
    const n = (i + AREAS.length) % AREAS.length;
    atualRef.current = n;
    setAtual(n);
    trilho.current.scrollTo({ left: n * trilho.current.clientWidth, behavior: calmo ? "auto" : "smooth" });
  };
  const parar = () => setAutomatico(false);
  const escolher = (i) => {
    parar();
    ir(i);
  };

  // Troca sozinho até a pessoa mexer
  useEffect(() => {
    if (!ativo || !automatico || mouseEmCima) return undefined;
    const t = setInterval(() => {
      if (!document.hidden) ir(atualRef.current + 1);
    }, TROCA);
    return () => clearInterval(t);
  }, [ativo, automatico, mouseEmCima]);

  // Ao mudar o tamanho da janela, continua no mesmo slide
  useEffect(() => {
    const el = trilho.current;
    const ro = new ResizeObserver(() => {
      el.scrollLeft = atualRef.current * el.clientWidth;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Arrastar com o dedo também atualiza os marcadores
  const aoRolar = () => {
    const el = trilho.current;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== atualRef.current && Math.abs(el.scrollLeft - i * el.clientWidth) < 4) {
      atualRef.current = i;
      setAtual(i);
    }
  };

  return (
    <div
      className="sl late"
      role="group"
      aria-roledescription="carrossel"
      aria-label="Áreas que eu domino"
      onPointerEnter={() => setMouseEmCima(true)}
      onPointerLeave={() => setMouseEmCima(false)}
    >
      <div className="cab">
        <p>Áreas que eu domino. Qual você quer ver?</p>
        <div className="pts">
          {AREAS.map((a, i) => (
            <button
              key={a.id}
              aria-label={a.nome}
              aria-current={i === atual ? "true" : undefined}
              onClick={() => escolher(i)}
            />
          ))}
        </div>
        <button className="btn" aria-label="Área anterior" onClick={() => escolher(atual - 1)}>
          &lt;
        </button>
        <button className="btn" aria-label="Próxima área" onClick={() => escolher(atual + 1)}>
          &gt;
        </button>
      </div>
      <div
        className="trilho"
        ref={trilho}
        onScroll={aoRolar}
        onPointerDown={parar}
        onFocus={parar}
        onWheel={parar}
      >
        {AREAS.map(({ id, cor, nome, texto, botao, Visual }) => (
          <a key={id} href={`#${id}`} style={{ "--c": cor }}>
            <span>
              <b>{nome}</b>
              <span className="q">{texto}</span>
              <span className="btn">{botao}</span>
            </span>
            <span className="vis" aria-hidden="true">
              <Visual />
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}

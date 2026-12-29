import React, { useRef, useState } from "react";

import useLargura from "../../hooks/useLargura";

const ALTURA = 170;
const ESQUERDA = 38;

// Quantos bots chegaram à saída em cada geração
export default function Curva({ historico }) {
  const svg = useRef(null);
  const largura = useLargura(svg) || 300;
  const [apontada, setApontada] = useState(null);

  const total = Math.max(10, historico.length);
  const passo = (largura - ESQUERDA - 6) / (total - 1);
  const x = (i) => ESQUERDA + passo * i;
  const y = (v) => ALTURA - 24 - (v / 100) * (ALTURA - 40);
  const ultima = historico.length - 1;

  const apontar = (e) => {
    if (!historico.length) return;
    const i = Math.round((e.clientX - svg.current.getBoundingClientRect().left - ESQUERDA) / passo);
    setApontada(Math.min(ultima, Math.max(0, i)));
  };

  return (
    <>
      <p className="cap" style={{ margin: "0 0 8px" }}>
        {apontada !== null && apontada <= ultima
          ? `Geração ${apontada + 1}: ${historico[apontada]} de 100 chegaram`
          : "Bots que chegaram, por geração"}
      </p>
      <svg
        id="curva"
        ref={svg}
        viewBox={`0 0 ${largura} ${ALTURA}`}
        role="img"
        aria-label="Gráfico de bots que chegaram à saída por geração"
        onPointerMove={apontar}
        onPointerLeave={() => setApontada(null)}
      >
        {[0, 50, 100].map((v) => (
          <g key={v}>
            <path d={`M${ESQUERDA} ${y(v)}H${largura}`} stroke="#454a57" />
            <text x="0" y={y(v) + 4}>
              {v}%
            </text>
          </g>
        ))}
        {historico.length > 0 && (
          <>
            <polyline
              points={historico.map((v, i) => `${x(i)},${y(v)}`).join(" ")}
              fill="none"
              stroke="#efbfae"
              strokeWidth="2.5"
            />
            <circle cx={x(ultima)} cy={y(historico[ultima])} r="4.5" fill="#efbfae" />
          </>
        )}
        <text x={ESQUERDA} y={ALTURA - 3}>
          1
        </text>
        <text x={largura - 4} y={ALTURA - 3} textAnchor="end">
          {total}
        </text>
      </svg>
    </>
  );
}

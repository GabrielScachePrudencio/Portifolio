import React from "react";

import { fmt } from "../../lib/util";

// Barras horizontais; valores negativos crescem para a esquerda do zero
export default function Barras({ itens, faixa: [min, max], casas = 2 }) {
  const pct = (v) => (v / (max - min)) * 100;
  const zero = pct(-min);

  return itens.map(([nome, valor], i) => {
    const largura = pct(Math.abs(valor));
    const esquerda = valor < 0 ? zero - largura : zero;
    return (
      <div key={nome} className={`mr ${i === 0 ? "top" : ""}`}>
        <span>{nome}</span>
        <div className="t">
          <i className={valor < 0 ? "neg" : ""} style={{ left: `${esquerda}%`, width: `${largura}%` }} />
        </div>
        <b>{fmt(valor, casas)}</b>
      </div>
    );
  });
}

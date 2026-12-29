import React, { useEffect, useRef } from "react";

import criarRetrato from "../lib/retrato";
import { aoTeclar } from "../lib/util";

export default function Retrato() {
  const tela = useRef(null);
  const retrato = useRef(null);

  // Começa quando a pessoa chega até ele
  useEffect(() => {
    const r = criarRetrato(tela.current, "/imgs/portfolio/gabriel.webp");
    retrato.current = r;
    const io = new IntersectionObserver(
      (v) => {
        if (!v[v.length - 1].isIntersecting) return;
        io.disconnect();
        r.comecar();
      },
      { threshold: 0.5 }
    );
    io.observe(tela.current);
    return () => {
      io.disconnect();
      r.destruir();
    };
  }, []);

  const alternar = () => retrato.current.alternar();

  return (
    <canvas
      ref={tela}
      className="retrato"
      role="button"
      tabIndex={0}
      aria-label="Foto de Gabriel Scache. Clique para alternar entre os pontos e a foto"
      onClick={alternar}
      onKeyDown={aoTeclar(alternar)}
    />
  );
}

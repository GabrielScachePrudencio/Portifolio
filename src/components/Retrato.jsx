import React, { useEffect, useRef } from "react";

import criarRetrato from "../lib/retrato";
import { aoTeclar } from "../lib/util";

// Com `soPontos`, fica sempre em pontos azuis. Sem, os pontos viram a foto
export default function Retrato({ ativo = true, soPontos = false }) {
  const tela = useRef(null);
  const retrato = useRef(null);

  useEffect(() => {
    retrato.current = criarRetrato(tela.current, soPontos ? "" : "/imgs/portfolio/gabriel.webp");
    return () => retrato.current.destruir();
  }, [soPontos]);

  // Começa quando está liberado e a pessoa chega até ele
  useEffect(() => {
    if (!ativo) return undefined;
    const io = new IntersectionObserver(
      (v) => {
        if (!v[v.length - 1].isIntersecting) return;
        io.disconnect();
        retrato.current.comecar();
      },
      { threshold: 0.3 }
    );
    io.observe(tela.current);
    return () => io.disconnect();
  }, [ativo, soPontos]);

  if (soPontos) {
    return (
      <canvas ref={tela} className="retrato late" role="img" aria-label="Retrato de Gabriel Scache em pontos azuis" />
    );
  }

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

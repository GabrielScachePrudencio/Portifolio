import React, { useEffect, useRef } from "react";

import criarRetrato from "../lib/retrato";
import { aoTeclar } from "../lib/util";

export default function Retrato({ ativo }) {
  const tela = useRef(null);
  const retrato = useRef(null);

  useEffect(() => {
    retrato.current = criarRetrato(tela.current, "/imgs/portfolio/gabriel.webp");
    return () => retrato.current.destruir();
  }, []);

  useEffect(() => {
    if (ativo) retrato.current.comecar();
  }, [ativo]);

  const alternar = () => retrato.current.alternar();

  return (
    <canvas
      ref={tela}
      className="retrato late"
      role="button"
      tabIndex={0}
      aria-label="Foto de Gabriel Scache. Clique para alternar entre os pontos e a foto"
      onClick={alternar}
      onKeyDown={aoTeclar(alternar)}
    />
  );
}

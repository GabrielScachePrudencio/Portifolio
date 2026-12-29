import React, { useEffect, useState } from "react";

import { LinkBotao } from "./Projeto";

const EMAIL = "bielscache@gmail.com";

export default function Contato() {
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    if (!aviso) return undefined;
    const t = setTimeout(() => setAviso(""), 2200);
    return () => clearTimeout(t);
  }, [aviso]);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setAviso("Copiado");
    } catch {
      setAviso("Selecione o e-mail acima");
    }
  };

  return (
    <section id="contato" className="view so">
      <div className="in">
        <h2>Tem um projeto ou uma vaga? Me escreve.</h2>
        <a className="mail" href={`mailto:${EMAIL}`}>
          {EMAIL}
        </a>
        <div className="ctl" style={{ margin: 0 }}>
          <button className="btn" onClick={copiar} aria-live="polite">
            {aviso || "Copiar e-mail"}
          </button>
          <LinkBotao href="https://www.linkedin.com/in/gabriel-scache-5678492b0/">LinkedIn</LinkBotao>
          <LinkBotao href="https://github.com/GabrielScachePrudencio">GitHub</LinkBotao>
        </div>
        <p className="fim">Gabriel Scache Prudencio, Araraquara, SP</p>
      </div>
    </section>
  );
}

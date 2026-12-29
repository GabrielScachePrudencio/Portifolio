import React, { useEffect, useState } from "react";

import { calmo } from "../lib/util";

// Faixa de um projeto, com a cor própria dele
export function Projeto({ id, nome, resumo, cor, texto, children }) {
  const estilo = cor && { "--b": cor, "--t": texto };
  return (
    <section id={id} className="proj" style={estilo}>
      <div className="in">
        <div className="ph">
          <h2>{nome}</h2>
          <p>{resumo}</p>
        </div>
        {children}
      </div>
    </section>
  );
}

export function LinkBotao({ href, children }) {
  return (
    <a className="btn" href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

// Grupo de botões em que só um fica marcado
export function Abas({ rotulo, opcoes, valor, aoMudar, style }) {
  return (
    <div className="tabs" role="group" aria-label={rotulo} style={style}>
      {opcoes.map((nome, i) => (
        <button key={nome} className="btn" aria-pressed={i === valor} onClick={() => aoMudar(i)}>
          {nome}
        </button>
      ))}
    </div>
  );
}

// Barra fixa no topo da área: mostra o projeto atual e pula para os outros
export function Indice({ rotulo, projetos }) {
  const [atual, setAtual] = useState(projetos[0].id);

  useEffect(() => {
    const io = new IntersectionObserver(
      (vistos) => vistos.forEach((v) => v.isIntersecting && setAtual(v.target.id)),
      { rootMargin: "-40% 0px -59% 0px" }
    );
    projetos.forEach((p) => io.observe(document.getElementById(p.id)));
    return () => io.disconnect();
  }, [projetos]);

  const pular = (id) =>
    document.getElementById(id).scrollIntoView({ behavior: calmo ? "auto" : "smooth" });

  return (
    <nav className="idx" aria-label={rotulo}>
      {projetos.map((p) => (
        <button key={p.id} aria-current={p.id === atual ? "true" : undefined} onClick={() => pular(p.id)}>
          <i style={{ background: p.cor }} />
          {p.nome}
        </button>
      ))}
    </nav>
  );
}

export function Numeros({ itens }) {
  return (
    <div className="nums">
      {itens.map(([valor, legenda]) => (
        <div key={legenda}>
          <b>{valor}</b>
          <span>{legenda}</span>
        </div>
      ))}
    </div>
  );
}

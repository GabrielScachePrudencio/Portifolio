import React, { useEffect, useState } from "react";

import useAreaAtual from "../hooks/useAreaAtual";

const ITENS = [
  ["inicio", "Início", <path d="M3 9l7-6 7 6v8H3z" />],
  ["web", "Web Back e Front", <path d="M7 5l-5 5 5 5M13 5l5 5-5 5" />],
  ["dados", "Dados", <path d="M3 17V9M8 17V3M13 17v-6M18 17V6" />],
  ["ia", "IA", <path d="M2 2h16v16H2zM2 7h9M11 7v6M6 18v-6M15 2v8" />],
  ["skills", "Skills", <path d="M3 3h5v5H3zM12 3h5v5h-5zM3 12h5v5H3zM12 12h5v5h-5z" />],
  [
    "trajeto",
    "Trajetória",
    <>
      <path d="M5 2v16M5 5h10M5 14h7" />
      <circle cx="5" cy="5" r="2" />
      <circle cx="5" cy="14" r="2" />
    </>,
  ],
  ["contato", "Contato", <path d="M2 4h16v12H2zM2 5l8 6 8-6" />],
];

const IDS = ITENS.map(([id]) => id);

const CURRICULO = "/Dados/Gabriel_Scache_Curriculo.pdf";

const Icone = ({ children }) => <svg viewBox="0 0 20 20" aria-hidden="true">{children}</svg>;

export default function Menu() {
  const area = useAreaAtual(IDS);
  const [aberto, setAberto] = useState(false); // só importa no celular
  const fechar = () => setAberto(false);

  useEffect(() => {
    const esc = (e) => e.key === "Escape" && setAberto(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);

  return (
    <div className={aberto ? "open" : ""}>
      {aberto && <div className="fundo" onClick={fechar} />}
      <button
        className="burger"
        aria-label={aberto ? "Fechar menu" : "Abrir menu"}
        aria-expanded={aberto}
        onClick={() => setAberto(!aberto)}
      >
        <Icone>
          <path d="M2 6h16M2 14h16" />
        </Icone>
      </button>

      <aside className="side">
        <a className="logo" href="#inicio" aria-label="Gabriel Scache, início" onClick={fechar}>
          GS
        </a>
        <nav aria-label="Principal">
          {ITENS.map(([id, nome, desenho]) => (
            <a key={id} href={`#${id}`} aria-current={area === id ? "true" : undefined} onClick={fechar}>
              <Icone>{desenho}</Icone>
              <span>{nome}</span>
            </a>
          ))}
        </nav>
        <a className="cv" href={CURRICULO} download aria-label="Baixar currículo em PDF" onClick={fechar}>
          <Icone>
            <path d="M10 2v11M5 9l5 5 5-5M3 18h14" />
          </Icone>
          <span>Currículo</span>
        </a>
      </aside>
    </div>
  );
}

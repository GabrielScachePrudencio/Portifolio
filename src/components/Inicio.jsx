import React, { useEffect, useLayoutEffect, useRef, useState } from "react";

import Retrato from "./Retrato";

const NOME = ["Gabriel", "Scache"];
const TOTAL = NOME.join("").length;

// Quanto esperar antes da próxima letra, com uma pausa entre nome e sobrenome
const espera = (n) => {
  if (n === 0) return 350;
  if (n === TOTAL) return 400;
  return n === NOME[0].length ? 280 : 150;
};

export default function Inicio({ comNomePronto, aoTerminar }) {
  const [letras, setLetras] = useState(0);
  const [pronto, setPronto] = useState(comNomePronto);
  const secao = useRef(null);
  const titulo = useRef(null);

  // Escreve uma letra por vez; se a aba estiver escondida, espera a pessoa voltar
  useEffect(() => {
    if (pronto) return undefined;
    let relogio;
    const proxima = () => {
      if (document.hidden) relogio = setTimeout(proxima, 200);
      else if (letras < TOTAL) setLetras(letras + 1);
      else setPronto(true);
    };
    relogio = setTimeout(proxima, espera(letras));
    return () => clearTimeout(relogio);
  }, [letras, pronto]);

  // Quem começa a rolar a página não precisa esperar o nome
  useEffect(() => {
    if (pronto) return undefined;
    const pular = () => setPronto(true);
    const eventos = ["wheel", "touchmove", "keydown"];
    eventos.forEach((e) => window.addEventListener(e, pular, { passive: true }));
    return () => eventos.forEach((e) => window.removeEventListener(e, pular));
  }, [pronto]);

  // Enquanto é escrito, o nome fica no meio da tela; no fim ele desliza até o canto
  useLayoutEffect(() => {
    const h = titulo.current;
    h.style.transform = "";
    if (pronto) return;
    const s = secao.current.getBoundingClientRect();
    const r = h.getBoundingClientRect();
    const fim = Math.max(...[...h.querySelectorAll("i")].map((l) => l.getBoundingClientRect().right));
    const x = s.left + (s.width - (fim - r.left)) / 2 - r.left;
    const y = s.top + (Math.min(window.innerHeight, s.height) - r.height) / 2 - r.top;
    h.style.transform = `translate(${x}px, ${y}px)`;
  }, [letras, pronto]);

  useEffect(() => {
    if (pronto) aoTerminar();
  }, [pronto, aoTerminar]);

  let posicao = 0;

  return (
    <section
      id="inicio"
      ref={secao}
      className={`view ${pronto ? "" : "escrevendo"}`}
      onClick={pronto ? undefined : () => setPronto(true)}
    >
      <div className="in">
        <div className="hi">
          <h1 ref={titulo} aria-label={NOME.join(" ")}>
            {NOME.map((palavra) => (
              <span key={palavra} aria-hidden="true">
                {[...palavra].map((letra) => {
                  posicao += 1;
                  const n = posicao;
                  const classe = `${pronto || n <= letras ? "on" : ""} ${!pronto && n === letras ? "cur" : ""}`;
                  return (
                    <i key={n} className={classe}>
                      {letra}
                    </i>
                  );
                })}
              </span>
            ))}
          </h1>
          <p className="role late">Desenvolvedor full stack</p>
          <div className="txt late">
            <p>
              Sou de Araraquara e estudo Sistemas para Internet no IFSP. Já passei por um estágio em
              desenvolvimento ASP.NET e por uma iniciação científica em aprendizado de máquina.
            </p>
            <p>
              Trabalho nos dois lados da aplicação: API, regras de negócio e banco de um lado, interface do
              outro. E gosto de abrir os dados para ver o que eles dizem.
            </p>
          </div>
          <a className="btn late" href="#areas">
            Escolher uma área ↓
          </a>
        </div>
        <Retrato ativo={pronto} soPontos />
      </div>
    </section>
  );
}

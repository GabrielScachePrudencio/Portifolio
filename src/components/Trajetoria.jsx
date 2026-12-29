import React from "react";

import Retrato from "./Retrato";

const EXPERIENCIA = [
  ["11/2025 a 07/2026", "Estágio em TI, Liffe Technology", "Desenvolvimento em ASP.NET e suporte técnico, em Araraquara."],
  ["09/2024 a 08/2025", "Iniciação científica, IFSP", "Análise da evasão escolar com aprendizado de máquina."],
  ["Projeto", "Sistema PDV para comércio", "Ponto de venda e gestão comercial com ASP.NET, WPF e MySQL."],
];

const FORMACAO = [
  ["2023 até hoje", "Sistemas para Internet, IFSP Araraquara", "Tecnólogo, 6º semestre."],
  ["Cursos", "Spring Boot Expert e Programação C#", "Udemy: JPA, REST, JWT, OAuth2, Docker, AWS e .NET."],
  ["Cursos", "AWS Academy, Cisco NetAcad e TipsCode", "Nuvem, redes, cibersegurança e full stack."],
];

const Lista = ({ titulo, itens }) => (
  <div>
    <h3>{titulo}</h3>
    {itens.map(([quando, nome, texto]) => (
      <article key={nome}>
        <time>{quando}</time>
        <strong>{nome}</strong>
        <p>{texto}</p>
      </article>
    ))}
  </div>
);

export default function Trajetoria() {
  return (
    <section id="trajeto" className="view so">
      <div className="in">
        <h2>Trajetória</h2>
        <div className="tj">
          <figure className="quem">
            <Retrato />
          </figure>
          <Lista titulo="Experiência" itens={EXPERIENCIA} />
          <Lista titulo="Formação" itens={FORMACAO} />
        </div>
      </div>
    </section>
  );
}

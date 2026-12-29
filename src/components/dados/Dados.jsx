import React from "react";

import { Indice } from "../Projeto";
import Lesoes from "./Lesoes";
import Evasao from "./Evasao";

const PROJETOS = [
  { id: "lesoes", nome: "Lesões no futebol", cor: "#4c5da8" },
  { id: "evasao", nome: "Evasão escolar", cor: "#ece0b4" },
];

export default function Dados() {
  return (
    <div id="dados" className="view">
      <Indice rotulo="Projetos de dados" projetos={PROJETOS} />
      <Lesoes />
      <Evasao />
    </div>
  );
}

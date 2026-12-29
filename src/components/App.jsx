import React, { useCallback, useEffect, useState } from "react";

import Menu from "./Menu";
import Inicio from "./Inicio";
import SlideAreas from "./SlideAreas";
import Web from "./web/Web";
import Dados from "./dados/Dados";
import IA from "./ia/IA";
import Skills from "./Skills";
import Trajetoria from "./Trajetoria";
import Contato from "./Contato";

// Quem abre um link como /#dados vai direto para a área, sem a apresentação do nome
const areaDoLink = () => {
  const id = window.location.hash.slice(1);
  return id === "inicio" ? "" : id;
};

export default function App() {
  const [destino] = useState(areaDoLink);
  // O menu só aparece depois que o nome termina de ser escrito
  const [apresentado, setApresentado] = useState(destino !== "");
  const aoTerminar = useCallback(() => setApresentado(true), []);

  useEffect(() => {
    if (!destino) return undefined;
    // Espera os gráficos ganharem tamanho antes de rolar até a área
    const t = setTimeout(() => {
      document.getElementById(destino)?.scrollIntoView({ behavior: "instant" });
    }, 150);
    return () => clearTimeout(t);
  }, [destino]);

  return (
    <div className={apresentado ? "" : "intro"}>
      <Menu />
      <main>
        <Inicio comNomePronto={destino !== ""} aoTerminar={aoTerminar} />
        <SlideAreas />
        <Web />
        <Dados />
        <IA />
        <Skills />
        <Trajetoria />
        <Contato />
      </main>
    </div>
  );
}

import React, { useCallback, useEffect, useReducer, useRef, useState } from "react";

import { MAPAS } from "../../dados/mapas";
import desenharLabirinto from "../../lib/desenharLabirinto";
import Treino from "../../lib/treino";
import { calmo } from "../../lib/util";
import { Abas, LinkBotao, Numeros, Projeto } from "../Projeto";
import Curva from "./Curva";
import RedeNeural from "./RedeNeural";

const REPOSITORIO = "https://github.com/GabrielScachePrudencio/LabirintoComIA";

// Teste de generalização do projeto original
const TESTES = [
  ["Pequenos", 96, "Sem treino: 6%"],
  ["Médios", 83, ""],
  ["Grandes", 38, "Sem treino: 0%"],
];

// Fica fora do componente para o treino continuar de onde parou ao trocar de tela
let treinoGuardado = null;
const pegarTreino = () => {
  if (!treinoGuardado) treinoGuardado = new Treino(1);
  return treinoGuardado;
};

export default function IA() {
  const [treino] = useState(pegarTreino);
  const [rodando, setRodando] = useState(!calmo);
  const [visivel, setVisivel] = useState(false);
  const [aoVivo, setAoVivo] = useState(true);
  const [, atualizar] = useReducer((n) => n + 1, 0);
  const area = useRef(null);
  const labirinto = useRef(null);

  const desenhar = useCallback(() => desenharLabirinto(labirinto.current, treino), [treino]);

  // Só treina enquanto a seção aparece na tela
  useEffect(() => {
    const io = new IntersectionObserver((v) => setVisivel(v[v.length - 1].isIntersecting));
    io.observe(area.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const ro = new ResizeObserver(desenhar);
    ro.observe(labirinto.current.parentElement);
    return () => ro.disconnect();
  }, [desenhar]);

  useEffect(() => {
    if (!rodando || !visivel) return undefined;
    let quadro;
    let conta = 0;
    let acumulado = 0;
    const laco = () => {
      acumulado += treino.ritmo;
      while (acumulado >= 1) {
        acumulado -= 1;
        treino.passo();
      }
      desenhar();
      conta += 1;
      if (conta % 5 === 0) atualizar(); // o React não precisa redesenhar 60 vezes por segundo
      quadro = requestAnimationFrame(laco);
    };
    quadro = requestAnimationFrame(laco);
    return () => cancelAnimationFrame(quadro);
  }, [rodando, visivel, treino, desenhar]);

  const carregar = (mapa) => {
    treino.carregar(mapa);
    desenhar();
    atualizar();
  };

  const escolherBot = (e) => {
    const caixa = labirinto.current.getBoundingClientRect();
    const coluna = ((e.clientX - caixa.left) / caixa.width) * treino.colunas - 0.5;
    const linha = ((e.clientY - caixa.top) / caixa.height) * treino.linhas - 0.5;
    if (treino.seguirPerto(linha, coluna)) {
      setAoVivo(true);
      desenhar();
      atualizar();
    }
  };

  const { historico } = treino;

  return (
    <div id="ia" className="view" ref={area}>
      <Projeto id="lab" nome="Labirinto com IA" resumo="Rede neural e algoritmo genético">
        <div className="lead">
          <h3>Bots que aprendem sozinhos a achar a saída</h3>
          <p>
            Cada quadrado é um bot com uma rede neural própria. Os melhores de cada geração passam os pesos adiante,
            com pequenas mutações. O treino abaixo acontece agora, no seu navegador.
          </p>
        </div>

        <div className="lab">
          <div>
            <canvas
              id="maze"
              ref={labirinto}
              role="img"
              aria-label="Labirinto com os bots em treinamento"
              style={{ cursor: "pointer" }}
              onClick={escolherBot}
            />
            <div className="ctl">
              <button className="btn" onClick={() => setRodando(!rodando)}>
                {rodando ? "Pausar" : "Treinar"}
              </button>
              <button className="btn" onClick={() => carregar(treino.mapa)}>
                Recomeçar
              </button>
              <Abas rotulo="Mapa" opcoes={MAPAS.map((m) => m.nome)} valor={treino.mapa} aoMudar={carregar} />
            </div>
          </div>
          <div>
            <Numeros
              itens={[
                [treino.geracao, "geração"],
                [historico.length ? `${historico[historico.length - 1]}%` : "–", "chegaram na última"],
                [treino.passosDaCampea || "–", "passos da campeã"],
                [treino.menorCaminho, "passos no melhor caminho"],
              ]}
            />
            <Curva historico={historico} />
          </div>
        </div>

        <RedeNeural treino={treino} aoVivo={aoVivo} setAoVivo={setAoVivo} />

        <div className="gen">
          <h3>A campeã em 300 labirintos que nunca viu, de cada tamanho</h3>
          {TESTES.map(([tamanho, acerto, semTreino]) => (
            <div key={tamanho}>
              <b>{acerto}%</b>
              <div className="bar">
                <i style={{ width: `${acerto}%` }} />
              </div>
              <span>
                {tamanho}
                <br />
                {semTreino}
              </span>
            </div>
          ))}
        </div>

        <div className="foot">
          <p>
            O projeto original tem o jogo em Java e a rede escrita do zero em Python, ligados por socket TCP. Esta é
            uma versão em JavaScript com a mesma rede de 10, 8 e 5 neurônios e os mesmos mapas.
          </p>
          <LinkBotao href={REPOSITORIO}>Ver repositório</LinkBotao>
        </div>
      </Projeto>
    </div>
  );
}

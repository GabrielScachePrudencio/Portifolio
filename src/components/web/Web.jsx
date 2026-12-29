import React, { useState } from "react";

import { Indice, LinkBotao, Projeto } from "../Projeto";

const GITHUB = "https://github.com/GabrielScachePrudencio";
const IMGS = "/imgs/portfolio";

const PROJETOS = [
  { id: "adra", nome: "ADRA", cor: "#457a6d" },
  { id: "assessoria", nome: "2D Assessoria", cor: "#d3dfb8" },
  { id: "multiplayer", nome: "2D Multiplayer", cor: "#7c5a60" },
  { id: "marketplace", nome: "Marketplace", cor: "#efbfae" },
];

function Descricao({ imagem, texto, tecnologias, links }) {
  return (
    <div className="duo">
      {imagem}
      <div>
        <p className="desc">{texto}</p>
        <p className="tec">{tecnologias}</p>
        <div className="lk">
          {links.map(([nome, href]) => (
            <LinkBotao key={href} href={href}>
              {nome}
            </LinkBotao>
          ))}
        </div>
      </div>
    </div>
  );
}

const TELAS_ADRA = [
  ["Calendário", `${IMGS}/adra-calendario.webp`, "Calendário de atividades do sistema da ADRA"],
  ["Atendidos", `${IMGS}/adra-atendidos.webp`, "Lista de atendidos do sistema da ADRA, com dados borrados"],
  ["Login", `${IMGS}/adra-login.webp`, "Tela de login do sistema da ADRA"],
];

function Galeria({ telas }) {
  const [atual, setAtual] = useState(0);
  const [, src, alt] = telas[atual];
  return (
    <div className="gal">
      <img src={src} alt={alt} width="1280" height="640" />
      <div className="mini3">
        {telas.map(([nome, mini], i) => (
          <button key={nome} aria-pressed={i === atual} onClick={() => setAtual(i)}>
            <img src={mini} alt="" />
            <span>{nome}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

const CAMINHO_DO_AVISO = [
  ["Painel", "O professor acompanha alunos e parcelas em React."],
  ["Spring Boot", "Grava a mensagem e confere a fila a cada 2 minutos."],
  ["Evolution API", "Recebe o pedido por REST e fala com o WhatsApp."],
  ["Aluno", "Recebe o aviso no próprio celular."],
];

const MapaDeEntrega = () => (
  <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Ilustração de um mapa de entrega">
    <path fill="#f8ebe4" d="M0 0h320v200H0z" />
    <path
      d="M-10 60h340M-10 140h340M70-10v220M170-10v220M260-10v220M-10 200L120-10"
      stroke="#fff"
      strokeWidth="11"
      fill="none"
    />
    <path d="M70 172v-32h100V60h90V34" stroke="#24262c" strokeWidth="5" fill="none" strokeDasharray="11 7" />
    <rect x="57" y="160" width="26" height="26" fill="#4c5da8" />
    <path d="M260 44c-24-24-15-40 0-40s24 16 0 40z" fill="#24262c" />
    <circle cx="260" cy="19" r="5" fill="#fff" />
  </svg>
);

export default function Web() {
  return (
    <div id="web" className="view">
      <Indice rotulo="Projetos Web Back e Front" projetos={PROJETOS} />

      <Projeto
        id="adra"
        nome="ADRA Araraquara"
        resumo={
          <>
            <strong>Projeto em destaque.</strong> Extensão do IFSP para uma ONG
          </>
        }
        cor="#457a6d"
        texto="#fff"
      >
        <Descricao
          imagem={<Galeria telas={TELAS_ADRA} />}
          texto="Sistema de gestão de ensino com matrículas, turmas, chamada, calendário e perfis de acesso. A API tem autorização própria e o banco é versionado com Flyway."
          tecnologias="Angular 21 / Spring Boot 4 / PostgreSQL / Supabase"
          links={[
            ["Front-end", `${GITHUB}/adra-web`],
            ["API", `${GITHUB}/adra-api`],
          ]}
        />
      </Projeto>

      <Projeto
        id="assessoria"
        nome="2D Assessoria"
        resumo="Plataforma web para uma assessoria esportiva"
        cor="#d3dfb8"
        texto="#24262c"
      >
        <Descricao
          imagem={
            <div className="pic">
              <img
                src={`${IMGS}/2d-assessoria.webp`}
                alt="Página inicial da 2D Assessoria, com dois corredores"
                style={{ objectPosition: "top" }}
              />
            </div>
          }
          texto="Área do aluno e painel administrativo com planos, parcelas, pagamento pelo Mercado Pago, importação de planilhas e avisos por WhatsApp."
          tecnologias="Spring Boot / React / MySQL / JWT / Go / Docker"
          links={[["Abrir site", "https://2dassessoria.com.br"]]}
        />
        <div className="evo">
          <h3>Integração com WhatsApp: Evolution API</h3>
          <p>
            Uma API em Go, em repositório próprio e privado, liga o sistema ao WhatsApp. O caminho de um aviso até o
            aluno:
          </p>
          <div className="flx">
            {CAMINHO_DO_AVISO.map(([nome, texto]) => (
              <div key={nome}>
                <b>{nome}</b>
                <span>{texto}</span>
              </div>
            ))}
          </div>
        </div>
      </Projeto>

      <Projeto
        id="multiplayer"
        nome="2D Multiplayer"
        resumo="Jogo online em tempo real, em desenvolvimento"
        cor="#7c5a60"
        texto="#f6f1da"
      >
        <Descricao
          imagem={
            <div className="pic">
              <img
                src={`${IMGS}/2d-multiplayer.webp`}
                alt="Partida do 2D Multiplayer com quatro personagens em um castelo"
              />
            </div>
          }
          texto="Salas de 2 a 8 jogadores, escolha de classe e partidas de um minuto. O servidor valida movimento e colisão e envia o estado do jogo por WebSocket."
          tecnologias="Java 21 / Spring WebSocket / React / Canvas"
          links={[["Ver código", `${GITHUB}/2DMultiplayer`]]}
        />
      </Projeto>

      <Projeto
        id="marketplace"
        nome="Marketplace"
        resumo="App Android, com Wesley Martins, Jonas Gonçalves e Gustavo Berzin"
        cor="#e6c6ba"
        texto="#24262c"
      >
        <Descricao
          imagem={
            <div className="pic">
              <MapaDeEntrega />
            </div>
          }
          texto="Compra, venda e entrega no mesmo app. O comprador acompanha o motorista no mapa, a entrega gera comprovante e o app sincroniza quando a conexão volta."
          tecnologias="Kotlin / Jetpack Compose / Room / Firebase"
          links={[["Ver código", `${GITHUB}/Marketplace_ifsp_wesley_jonas_gust_gabriel`]]}
        />
      </Projeto>
    </div>
  );
}

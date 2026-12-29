import { ALTURA, LARGURA, TONS } from "../dados/retratoPontos";
import { calmo } from "./util";

const AZUL = [76, 93, 168];
const ESPERA = 2600; // tempo em pontos azuis antes de virar foto
const DURACAO = 2200; // tempo da transformação

const entre = (v) => Math.min(1, Math.max(0, v));

const criarPontos = () => {
  const tons = Uint8Array.from(atob(TONS), (c) => c.charCodeAt(0));
  const pontos = [];
  tons.forEach((tom, i) => {
    if (tom === 255) return; // fundo
    const x = i % LARGURA;
    const y = Math.floor(i / LARGURA);
    pontos.push({
      x: x + 0.5,
      y: y + 0.5,
      raio: 0.1 + 0.48 * (1 - tom / 255) ** 1.15,
      dx: 0,
      dy: 0,
      atraso: Math.random() * 1900,
      vez: 0.62 * (y / ALTURA) + Math.random() * 0.13, // de cima para baixo
      cor: AZUL,
    });
  });
  return pontos;
};

// O retrato nasce em pontos azuis e vira a foto. Clicar alterna entre os dois.
// Sem endereço de foto, fica só nos pontos.
export default function criarRetrato(canvas, enderecoFoto) {
  const ctx = canvas.getContext("2d");
  const pontos = criarPontos();
  const mouse = { x: -1e3, y: -1e3 };
  const foto = new Image();

  let inicio = Infinity;
  let antes = 0;
  let quadro = 0;
  let humano = 0; // 0 = pontos, 1 = foto
  let alvo = 0;
  let decidido = !enderecoFoto;
  let fotoPronta = false;

  const pedir = () => {
    if (!quadro) quadro = requestAnimationFrame(desenhar);
  };

  function desenhar(agora) {
    quadro = 0;
    const passou = Math.min(50, agora - antes);
    antes = agora;

    const caixa = canvas.getBoundingClientRect();
    const q = Math.min(window.devicePixelRatio || 1, 2);
    const W = Math.round(caixa.width * q);
    const H = Math.round(caixa.height * q);
    if (!W) return;
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }

    const s = Math.min(W / LARGURA, H / ALTURA);
    const x0 = W - s * LARGURA;
    const y0 = H - s * ALTURA;
    let continua = false;

    if (!decidido && inicio < Infinity) {
      continua = true;
      if (fotoPronta && agora - inicio > ESPERA) {
        alvo = 1;
        decidido = true;
      }
    }
    if (humano !== alvo) {
      const passo = passou / DURACAO;
      humano = alvo > humano ? Math.min(alvo, humano + passo) : Math.max(alvo, humano - passo);
      continua = true;
    }

    ctx.clearRect(0, 0, W, H);
    const nitidez = Math.max(0, (humano - 0.78) / 0.22);

    if (nitidez < 1) {
      const soPontos = humano === 0;
      if (soPontos) {
        ctx.fillStyle = `rgb(${AZUL})`;
        ctx.beginPath();
      }

      pontos.forEach((p) => {
        const chegada = calmo ? 1 : entre((agora - inicio - p.atraso) / 700);
        if (chegada < 1) continua = true;
        const k = 1 - (1 - chegada) ** 3;

        // Nos pontos, o mouse empurra quem está perto
        const px = x0 + p.x * s;
        const py = y0 + p.y * s;
        const ax = px - mouse.x * q;
        const ay = py - mouse.y * q;
        const dist = Math.hypot(ax, ay);
        const alcance = 11 * s;
        let tx = 0;
        let ty = 0;
        if (soPontos && dist > 0 && dist < alcance) {
          const forca = (1 - dist / alcance) * 2.6 * s;
          tx = (ax / dist) * forca;
          ty = (ay / dist) * forca;
        }
        p.dx += (tx - p.dx) * 0.16;
        p.dy += (ty - p.dy) * 0.16;
        if (Math.abs(tx - p.dx) + Math.abs(ty - p.dy) > 0.15) continua = true;

        if (soPontos) {
          const r = p.raio * s * k;
          ctx.moveTo(px + p.dx + r, py + p.dy);
          ctx.arc(px + p.dx, py + p.dy, r, 0, 7);
          return;
        }

        // Na transformação, cada ponto cresce, dá um pulinho e ganha a cor da foto
        const t = entre((humano - p.vez * 0.9) / 0.22);
        const e = t * t * (3 - 2 * t);
        const pulo = Math.sin(e * Math.PI) * 0.35;
        const r = (p.raio + (0.6 - p.raio) * e + pulo) * s * k;
        const cor = AZUL.map((c, i) => Math.round(c + (p.cor[i] - c) * e));
        ctx.fillStyle = `rgb(${cor})`;
        ctx.beginPath();
        ctx.arc(px + p.dx, py + p.dy - pulo * s * 2, r, 0, 7);
        ctx.fill();
      });

      if (soPontos) ctx.fill();
    }

    if (nitidez > 0) {
      ctx.globalAlpha = nitidez;
      ctx.drawImage(foto, x0, y0, s * LARGURA, s * ALTURA);
      ctx.globalAlpha = 1;
    }

    if (continua) pedir();
  }

  // Lê da própria foto a cor de cada ponto
  foto.onload = () => {
    const mini = document.createElement("canvas");
    mini.width = LARGURA;
    mini.height = ALTURA;
    const c = mini.getContext("2d", { willReadFrequently: true });
    c.drawImage(foto, 0, 0, LARGURA, ALTURA);
    const { data } = c.getImageData(0, 0, LARGURA, ALTURA);
    pontos.forEach((p) => {
      const i = (Math.floor(p.y) * LARGURA + Math.floor(p.x)) * 4;
      if (data[i + 3] > 40) p.cor = [data[i], data[i + 1], data[i + 2]];
    });
    fotoPronta = true;
    pedir();
  };
  if (enderecoFoto) foto.src = enderecoFoto;

  const mexeu = (e) => {
    const caixa = canvas.getBoundingClientRect();
    mouse.x = e.clientX - caixa.left;
    mouse.y = e.clientY - caixa.top;
    pedir();
  };
  const saiu = () => {
    mouse.x = -1e3;
    mouse.y = -1e3;
    pedir();
  };
  if (!calmo) {
    canvas.addEventListener("pointermove", mexeu);
    canvas.addEventListener("pointerleave", saiu);
  }
  const ro = new ResizeObserver(pedir);
  ro.observe(canvas);

  return {
    comecar() {
      inicio = performance.now();
      pedir();
    },
    alternar() {
      if (!fotoPronta || inicio === Infinity) return;
      decidido = true;
      alvo = alvo ? 0 : 1;
      pedir();
    },
    destruir() {
      cancelAnimationFrame(quadro);
      quadro = -1; // impede novos quadros
      foto.onload = null;
      ro.disconnect();
      canvas.removeEventListener("pointermove", mexeu);
      canvas.removeEventListener("pointerleave", saiu);
    },
  };
}

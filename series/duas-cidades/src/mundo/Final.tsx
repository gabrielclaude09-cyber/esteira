// Lugares do episódio final (Parte 3): a prefeitura por dentro, o mirante com o bondinho, o mar de volta, o farol grande e o amanhecer.
// Mesmo sistema de coordenadas de Cidades.tsx (yaw positivo = esquerda; +z = o mar). Medidas em metros.
// PREFEITURA: centro do chão em PREF (a do Topo some com <Topo semPrefeitura />). Porta na frente (+z), 1,6 m de vão.
// MIRANTE: à direita do topo da escada, deque de x 2 a 13, z de Z_PORTAO−1 a Z_PORTAO+4,5; guarda-corpo na borda (+z).
// BONDINHO: cabo de CABO_A (mirante) a CABO_B (varanda do farol). A cabine anda por posCabine(s), s 0..1.
// FAROL: base em FAROL (o mesmo ponto da Parte 2), varanda em y = Y_VARANDA, sala da lente com raio R_SALA.
import React from "react";
import * as THREE from "three";
import { Bloco, Cracas, ESCADA_X, Flor, Lampiao, M, Placa, Plano, T, Y_TOPO, Z_PORTAO, Alga } from "./Cidades";
import { Bola, Caixa, Cil, GRAD, Quadro, rnd, useCanvas } from "./pecas";
import { Luz } from "./acabamento";

type V3 = [number, number, number];
const soma = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export const PREF: V3 = [ESCADA_X, Y_TOPO, Z_PORTAO - 13];
export const FAROL: V3 = [24, 0, 30];
export const Y_VARANDA = 17;
export const R_SALA = 2.3;
export const R_VARANDA = 3.4;
export const NIVEL_MAR = 1.3;
/** Plataforma do bondinho no farol, 2,4 m abaixo da varanda (sobe-se por uma escada de ferro). */
export const Y_PLATAFORMA = Y_VARANDA - 2.4;
export const CABO_A: V3 = [9, Y_TOPO + 3.4, Z_PORTAO + 4.8];
const dirFarol = (() => { const d = new THREE.Vector3(CABO_A[0] - FAROL[0], 0, CABO_A[2] - FAROL[2]).normalize(); return d; })();
export const CABO_B: V3 = [FAROL[0] + dirFarol.x * (R_VARANDA + 1.6), Y_PLATAFORMA + 3.4, FAROL[2] + dirFarol.z * (R_VARANDA + 1.6)]; // a frente da cabine para na ponta da plataforma, a 0,5 m da escada de ferro;
/** Ângulo (yaw) que aponta do farol para o mirante: a porta da sala, a plataforma do bondinho e a luneta ficam desse lado. */
export const A_MIRANTE = Math.atan2(dirFarol.x, dirFarol.z);
/** Centro do piso da cabine no ponto s (0 = mirante, 1 = varanda do farol); a cabine pende 3,4 m abaixo do cabo (piso no nível do deque e da varanda). */
export const posCabine = (s: number): V3 => {
  const p = new THREE.Vector3(...CABO_A).lerp(new THREE.Vector3(...CABO_B), s);
  return [p.x, p.y - 3.4, p.z];
};
/** Para onde a cabine anda (yaw da frente, que aponta para o farol). */
export const YAW_CABO = Math.atan2(CABO_B[0] - CABO_A[0], CABO_B[2] - CABO_A[2]);
/** Ponto ao redor do farol, a `r` m do centro, girado `a` rad a partir do lado do mirante, `y` m acima da varanda. */
export const noFarol = (r: number, y: number, a = 0): V3 => [FAROL[0] + Math.sin(A_MIRANTE + a) * r, Y_VARANDA + y, FAROL[2] + Math.cos(A_MIRANTE + a) * r];
/** Ponto dentro da cabine em s: `frente` m para o farol, `lado` m para a direita (de quem olha o farol), `y` acima do piso. */
export const naCabine = (s: number, frente: number, lado: number, y: number): V3 => {
  const fx = Math.sin(YAW_CABO), fz = Math.cos(YAW_CABO), c = posCabine(s);
  return [c[0] + fx * frente - fz * lado, c[1] + y, c[2] + fz * frente + fx * lado];
};

// ---------- quadros desenhados ----------
const Retrato = ({ p, r, ano, idade = 0 }: { p: V3; r?: V3; ano: string; idade?: number }) => {
  const tx = useCanvas(256, 340, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 340); g.addColorStop(0, "#5A2A24"); g.addColorStop(1, "#2A1412"); c.fillStyle = g; c.fillRect(0, 0, 256, 340);
    c.fillStyle = "#CDBB97"; c.beginPath(); c.moveTo(40, 340); c.quadraticCurveTo(50, 220, 128, 210); c.quadraticCurveTo(206, 220, 216, 340); c.fill(); // terno bege
    c.fillStyle = "#F4EEE2"; c.beginPath(); c.moveTo(108, 222); c.lineTo(128, 290); c.lineTo(148, 222); c.fill(); // camisa
    c.fillStyle = "#6B2E3A"; c.fillRect(122, 228, 12, 50); // gravata
    c.fillStyle = "#E8556B"; c.beginPath(); c.arc(178, 246, 10, 0, Math.PI * 2); c.fill(); // flor na lapela
    c.fillStyle = "#E2B48E"; c.beginPath(); c.ellipse(128, 140, 58, 72, 0, 0, Math.PI * 2); c.fill(); // rosto
    c.fillStyle = `rgb(${120 + idade * 40},${110 + idade * 40},${100 + idade * 40})`; c.beginPath(); c.ellipse(128, 86, 62, 30, 0, Math.PI, 0); c.fill(); // cabelo
    c.fillStyle = "#1E1612"; [100, 156].forEach((x) => { c.beginPath(); c.arc(x, 132, 7, 0, Math.PI * 2); c.fill(); }); // olhos bem abertos (nunca pisca)
    c.fillStyle = "#FFFFFF"; [102, 158].forEach((x) => { c.beginPath(); c.arc(x, 130, 2.5, 0, Math.PI * 2); c.fill(); });
    c.strokeStyle = "#5A2A24"; c.lineWidth = 6; c.beginPath(); c.arc(128, 160, 30, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); // o sorriso de sempre
    c.fillStyle = "#FFFFFF"; c.fillRect(108, 172, 40, 7);
    c.fillStyle = "rgba(0,0,0,0.25)"; for (let i = 0; i < 400; i++) c.fillRect(rnd(i) * 256, rnd(i + 9) * 340, 2, 2);
  }, "retrato-otavio-" + ano + "-" + idade);
  return <group position={p} rotation={r}>
    <Caixa p={[0, 0, -0.03]} s={[0.78, 1.0, 0.06]} cor="#8A6A2E" />
    <Quadro p={[0, 0, 0.002]} w={0.64} h={0.85} tx={tx} />
    <Placa p={[0, -0.62, 0]} texto={"PREFEITO OTÁVIO\n" + ano} w={0.6} h={0.2} fundo="#B08A3A" cor="#2A1A10" fonte={64} />
  </group>;
};

const Caderno = ({ p, ry = 0 }: { p: V3; ry?: number }) => {
  const tx = useCanvas(512, 360, (c) => {
    c.fillStyle = "#E9DFC6"; c.fillRect(0, 0, 512, 360);
    c.fillStyle = "#C9BC9C"; c.fillRect(252, 0, 8, 360); // lombada no meio
    c.strokeStyle = "rgba(90,110,150,0.35)"; c.lineWidth = 1; for (let y = 60; y < 360; y += 28) { c.beginPath(); c.moveTo(10, y); c.lineTo(502, y); c.stroke(); }
    c.fillStyle = "#2A2218"; c.font = "bold 22px serif"; c.fillText("REGISTRO DE", 40, 38); c.fillText("PAGAMENTOS", 300, 38);
    c.font = "italic 21px serif";
    const L: [string, string][] = [["1926 — FAMÍLIA ALVES ✓", "#2A2218"], ["1961 — FAMÍLIA REIS ✓", "#2A2218"], ["1996 — SÔNIA, 9 ANOS", "#8A1E1E"], ["FUGIU PELO TÚNEL ✗", "#8A1E1E"]];
    L.forEach(([t, cor], i) => { c.fillStyle = cor; c.fillText(t, 22, 84 + i * 56); });
    c.fillStyle = "#8A1E1E"; c.font = "bold italic 22px serif"; c.fillText("2026 — SÔNIA", 290, 112); c.fillText("E FILHOS", 290, 168); c.fillText("PAGAMENTO", 290, 224);
    c.fillStyle = "rgba(60,40,20,0.35)"; c.beginPath(); c.ellipse(420, 300, 40, 24, 0.3, 0, Math.PI * 2); c.fill(); // mancha de água
  }, "caderno-registros-v1");
  return <group position={p} rotation={[0, ry, 0]}>
    <Caixa p={[0, 0.012, 0]} s={[0.66, 0.024, 0.46]} cor="#4A2A1A" />
    <mesh position={[0, 0.026, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.62, 0.43]} /><meshToonMaterial gradientMap={GRAD} map={tx} /></mesh>
  </group>;
};

const Foto = ({ p, r, w, h, chave, desenho }: { p: V3; r?: V3; w: number; h: number; chave: string; desenho: (c: CanvasRenderingContext2D, W: number, H: number) => void }) => {
  const W = 384, H = Math.round((384 * h) / w);
  const tx = useCanvas(W, H, (c) => desenho(c, W, H), chave);
  return <group position={p} rotation={r}><Caixa p={[0, 0, -0.025]} s={[w + 0.1, h + 0.1, 0.04]} cor="#3A2A1A" /><Quadro p={[0, 0, 0.001]} w={w} h={h} tx={tx} /></group>;
};
const fotoBondinho = (c: CanvasRenderingContext2D, W: number, H: number) => {
  c.fillStyle = "#C8B08A"; c.fillRect(0, 0, W, H);
  c.fillStyle = "#6E5A3E"; c.beginPath(); c.moveTo(0, H); c.lineTo(0, H * 0.25); c.lineTo(W * 0.3, H * 0.3); c.lineTo(W * 0.38, H); c.fill(); // penhasco
  c.fillStyle = "#9C8A6A"; c.fillRect(0, H * 0.78, W, H * 0.22); // o mar
  c.fillStyle = "#4A3A26"; c.fillRect(W * 0.78, H * 0.38, W * 0.07, H * 0.42); c.fillRect(W * 0.76, H * 0.33, W * 0.11, H * 0.06); // o farol
  c.strokeStyle = "#2A2018"; c.lineWidth = 2; c.beginPath(); c.moveTo(W * 0.3, H * 0.28); c.lineTo(W * 0.8, H * 0.36); c.stroke(); // o cabo
  c.fillStyle = "#2A2018"; c.fillRect(W * 0.5, H * 0.33, W * 0.07, H * 0.08); // a cabine
  c.fillStyle = "#2A2018"; c.font = "bold 22px serif"; c.textAlign = "center"; c.fillText("BONDINHO DO FAROL — 1925", W / 2, H - 12);
  c.fillStyle = "rgba(0,0,0,0.2)"; for (let i = 0; i < 500; i++) c.fillRect(rnd(i + 5) * W, rnd(i + 6) * H, 2, 2);
};
const mapaCidades = (c: CanvasRenderingContext2D, W: number, H: number) => {
  c.fillStyle = "#E4D6B4"; c.fillRect(0, 0, W, H);
  c.fillStyle = "#B8A27A"; c.fillRect(0, 0, W, H * 0.42); // a cidade de cima
  c.fillStyle = "#6A8A8E"; c.fillRect(0, H * 0.42, W, H * 0.58); // embaixo, marcada como mar
  c.fillStyle = "#2A2018"; c.font = "bold 26px serif"; c.textAlign = "center"; c.fillText("AS DUAS CIDADES", W / 2, 32);
  c.font = "18px serif"; c.fillText("CIDADE DE CIMA", W / 2, H * 0.3); c.fillText("CIDADE DE BAIXO (MAR)", W / 2, H * 0.7);
  c.strokeStyle = "#8A1E1E"; c.lineWidth = 3; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(W * 0.3, H * 0.42); c.lineTo(W * 0.4, H * 0.62); c.stroke(); // a escada
  c.beginPath(); c.moveTo(W * 0.62, H * 0.4); c.lineTo(W * 0.85, H * 0.8); c.stroke(); // o bondinho
  c.setLineDash([]); c.fillStyle = "#8A1E1E"; c.beginPath(); c.arc(W * 0.85, H * 0.82, 7, 0, Math.PI * 2); c.fill();
};

// ---------- a prefeitura por dentro ----------
const PAREDE = "#E6D9BE";
export const Prefeitura = ({ vidroQuebrado = 0, semManivela = false }: { vidroQuebrado?: number; semManivela?: boolean }) => {
  const cal = T.cal();
  const papel = useCanvas(256, 256, (c) => {
    c.fillStyle = "#6E2E2A"; c.fillRect(0, 0, 256, 256);
    c.strokeStyle = "rgba(230,200,140,0.35)"; c.lineWidth = 3; for (let x = 0; x < 256; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 256); c.stroke(); }
    c.fillStyle = "rgba(230,200,140,0.3)"; for (let y = 16; y < 256; y += 48) for (let x = 16; x < 256; x += 32) { c.beginPath(); c.arc(x, y, 4, 0, Math.PI * 2); c.fill(); }
  }, "papel-parede-pref");
  papel.wrapS = papel.wrapT = THREE.RepeatWrapping; papel.repeat.set(4, 2);
  return (
    <group position={PREF}>
      {/* casca: frente com vão de porta, fundos, lados, piso, forro e o andar de cima maciço */}
      <Bloco p={[-2.4, 1.7, 1.9]} s={[3.2, 3.4, 0.2]} cor="#EDE6D6" map={cal} /><Bloco p={[2.4, 1.7, 1.9]} s={[3.2, 3.4, 0.2]} cor="#EDE6D6" map={cal} />
      <Bloco p={[0, 3.0, 1.9]} s={[1.6, 0.8, 0.2]} cor="#EDE6D6" map={cal} />
      <Bloco p={[0, 4.9, 0]} s={[8, 3.0, 4]} cor="#EDE6D6" map={cal} />
      <Bloco p={[0, 7.4, 0]} s={[2.4, 2.4, 2.4]} cor="#EDE6D6" map={cal} />
      <Cil p={[0, 7.5, 1.22]} r={[Math.PI / 2, 0, 0]} r1={0.7} h={0.05} cor="#F7F3EA" />
      <Caixa p={[0, 7.75, 1.26]} s={[0.05, 0.5, 0.02]} cor="#1E1E22" /><Caixa p={[0.18, 7.5, 1.26]} s={[0.36, 0.05, 0.02]} cor="#1E1E22" />
      <Placa p={[0, 5.6, 2.03]} texto="PREFEITURA" w={2.6} h={0.5} fundo="#A8553A" cor="#F7F3EA" fonte={90} />
      {[-3, -1.6, 1.6, 3].map((x) => <Caixa key={x} p={[x, 2.0, 2.01]} s={[0.7, 1.2, 0.04]} cor="#FFCF7A" emissivo={0.8} />)}
      {[-3, -1.5, 1.5, 3].map((x) => <Caixa key={"j" + x} p={[x, 4.4, 2.01]} s={[0.7, 0.9, 0.04]} cor="#FFCF7A" emissivo={0.7} />)}
      <Bloco p={[0, 1.7, -1.9]} s={[8, 3.4, 0.2]} cor={PAREDE} />
      <Bloco p={[-3.9, 1.7, 0]} s={[0.2, 3.4, 4]} cor={PAREDE} /><Bloco p={[3.9, 1.7, 0]} s={[0.2, 3.4, 4]} cor={PAREDE} />
      {/* papel de parede por dentro */}
      <Plano p={[0, 1.7, -1.79]} w={7.6} h={3.4} cor="#6E2E2A" map={papel} />
      <Plano p={[-3.79, 1.7, 0]} r={[0, Math.PI / 2, 0]} w={3.8} h={3.4} cor="#6E2E2A" map={papel} />
      <Plano p={[3.79, 1.7, 0]} r={[0, -Math.PI / 2, 0]} w={3.8} h={3.4} cor="#6E2E2A" map={papel} />
      {[-2.4, 2.4].map((x) => <Plano key={x} p={[x, 1.7, 1.79]} r={[0, Math.PI, 0]} w={3.2} h={3.4} cor="#6E2E2A" map={papel} />)}
      <Plano p={[0, 0.005, 0]} r={[-Math.PI / 2, 0, 0]} w={7.6} h={3.8} cor="#5A3A24" />
      <Plano p={[0, 3.39, 0]} r={[Math.PI / 2, 0, 0]} w={7.6} h={3.8} cor="#D8CDB4" />
      {/* rodapé */}
      <Caixa p={[0, 0.07, -1.77]} s={[7.6, 0.14, 0.03]} cor="#3A2418" /><Caixa p={[-3.77, 0.07, 0]} s={[0.03, 0.14, 3.8]} cor="#3A2418" /><Caixa p={[3.77, 0.07, 0]} s={[0.03, 0.14, 3.8]} cor="#3A2418" />
      {/* tapete vermelho da porta até a mesa */}
      <Caixa p={[0, 0.012, 0.3]} s={[1.4, 0.01, 3.0]} cor="#8A1E26" /><Caixa p={[0, 0.014, 0.3]} s={[1.2, 0.01, 2.8]} cor="#A8323A" />
      <Placa p={[0, 2.75, 1.78]} r={[0, Math.PI, 0]} texto="GABINETE DO PREFEITO" w={1.4} h={0.22} fundo="#B08A3A" cor="#2A1A10" fonte={54} />
      {/* os 4 retratos na parede da esquerda (de quem entra) */}
      {[["1926", 0], ["1961", 0], ["1996", 0], ["2026", 0]].map(([ano], i) => <Retrato key={ano as string} p={[-3.76, 1.85, 1.2 - i * 0.85]} r={[0, Math.PI / 2, 0]} ano={ano as string} />)}
      {/* a mesa do prefeito, no fundo, com o caderno aberto */}
      <group position={[0, 0, -0.9]}>
        <Caixa p={[0, 0.76, 0]} s={[1.8, 0.07, 0.85]} cor="#3E2416" />
        <Caixa p={[-0.7, 0.38, 0]} s={[0.36, 0.72, 0.8]} cor="#4A2C1A" /><Caixa p={[0.7, 0.38, 0]} s={[0.36, 0.72, 0.8]} cor="#4A2C1A" />
        {[0.2, 0.45].map((y) => [-0.7, 0.7].map((x) => <Caixa key={x + "" + y} p={[x, y, 0.405]} s={[0.3, 0.2, 0.01]} cor="#5A3A22" />))}
        <Caderno p={[0, 0.8, 0.12]} />
        <Cil p={[0.62, 0.84, 0.15]} r1={0.04} h={0.08} cor="#1A1A2A" /><Cil p={[0.64, 0.95, 0.13]} r={[0.3, 0, 0.3]} r1={0.006} h={0.22} cor="#F4EEE2" seg={5} />
        <group position={[-0.62, 0.8, 0.05]}><Caixa p={[0, 0.06, 0]} s={[0.36, 0.12, 0.28]} cor="#2A2A2E" /><Caixa p={[0, 0.16, -0.06]} s={[0.3, 0.12, 0.06]} cor="#2A2A2E" /><Caixa p={[0, 0.22, -0.06]} s={[0.24, 0.06, 0.005]} cor="#F4EEE2" /></group>
        <group position={[0.55, 0.8, -0.25]}><Caixa p={[0, 0.04, 0]} s={[0.2, 0.08, 0.16]} cor="#1E1E22" /><Cil p={[0, 0.12, 0]} r={[0, 0, Math.PI / 2]} r1={0.025} h={0.24} cor="#1E1E22" /></group>
        <group position={[0.25, 0.8, 0.25]}><Cil p={[0, 0.04, 0]} r1={0.03} h={0.08} cor="#4A2C1A" /><Caixa p={[0, 0.0, 0]} s={[0.07, 0.02, 0.05]} cor="#8A1E1E" /></group>
        {/* a cadeira de espaldar alto, atrás */}
        <group position={[0, 0, -0.7]}>
          <Caixa p={[0, 0.5, 0]} s={[0.6, 0.08, 0.55]} cor="#6B1E22" /><Caixa p={[0, 1.15, -0.25]} s={[0.6, 1.3, 0.08]} cor="#6B1E22" />
          <Caixa p={[0, 1.85, -0.25]} s={[0.66, 0.12, 0.1]} cor="#B08A3A" />
          {[[-0.25, -0.22], [0.25, -0.22], [-0.25, 0.22], [0.25, 0.22]].map(([x, z], i) => <Cil key={i} p={[x, 0.24, z]} r1={0.03} h={0.48} cor="#3E2416" seg={6} />)}
        </group>
      </group>
      {/* a caixa de vidro com a manivela, à direita da mesa */}
      <group position={[2.2, 0, -1.2]}>
        <Caixa p={[0, 0.45, 0]} s={[0.7, 0.9, 0.5]} cor="#3E2416" />
        {!semManivela && <group position={[0, 1.05, 0]} rotation={[0, 0, 0.1]}>
          <Cil p={[0, 0, 0]} r={[0, 0, Math.PI / 2]} r1={0.03} h={0.5} cor="#3A3A3E" seg={8} />
          <Caixa p={[0.25, 0.12, 0]} s={[0.05, 0.3, 0.05]} cor="#3A3A3E" />
          <Cil p={[0.25, 0.3, 0.06]} r={[Math.PI / 2, 0, 0]} r1={0.03} h={0.14} cor="#6B3A22" seg={8} />
          <Caixa p={[-0.27, 0, 0]} s={[0.07, 0.07, 0.07]} cor="#2A2A2E" />
        </group>}
        <mesh position={[0, 1.2, 0]}><boxGeometry args={[0.66, 0.56, 0.46]} /><meshBasicMaterial color="#BFE0E8" transparent opacity={0.16 * (1 - vidroQuebrado)} depthWrite={false} /></mesh>
        {[[-0.33, -0.23], [0.33, -0.23], [-0.33, 0.23], [0.33, 0.23]].map(([x, z], i) => <Caixa key={i} p={[x, 1.2, z]} s={[0.02, 0.56, 0.02]} cor="#B08A3A" />)}
        {vidroQuebrado > 0 && [...Array(9)].map((_, i) => <Caixa key={"c" + i} p={[-0.3 + rnd(i) * 0.6, 0.02, 0.35 + rnd(i + 3) * 0.3]} r={[0, rnd(i + 5) * 3, 0]} s={[0.06 + rnd(i + 7) * 0.06, 0.004, 0.05]} cor="#D8F0F4" />)}
        <Placa p={[0, 0.75, 0.26]} texto={"MANIVELA DO FAROL\n10 VOLTAS"} w={0.5} h={0.16} fundo="#B08A3A" cor="#2A1A10" fonte={58} />
      </group>
      {/* foto do bondinho e mapa na parede do fundo; janela do lado do mar tampada com tijolo */}
      <Foto p={[2.2, 2.1, -1.77]} w={0.9} h={0.6} chave="foto-bondinho" desenho={fotoBondinho} />
      <Foto p={[-1.5, 2.1, -1.77]} w={1.1} h={0.8} chave="mapa-duas-cidades" desenho={mapaCidades} />
      <Bloco p={[0, 2.2, -1.76]} s={[0.9, 1.1, 0.04]} cor="#8C4A34" map={T.tijolo()} />
      <Caixa p={[0, 2.2, -1.74]} s={[1.0, 1.2, 0.02]} cor="#3E2416" />
      {/* relógio de pêndulo, estante, arquivo, cofre, quadro de chaves, bandeira, busto, vasos, cabideiro, lustre */}
      <group position={[3.5, 0, 0.9]} rotation={[0, -Math.PI / 2, 0]}>
        <Caixa p={[0, 1.0, 0]} s={[0.5, 2.0, 0.3]} cor="#4A2C1A" /><Cil p={[0, 1.65, 0.16]} r={[Math.PI / 2, 0, 0]} r1={0.18} h={0.02} cor="#F4EEE2" />
        <Caixa p={[0, 0.9, 0.16]} s={[0.04, 0.5, 0.01]} cor="#B08A3A" /><Cil p={[0, 0.62, 0.17]} r={[Math.PI / 2, 0, 0]} r1={0.07} h={0.02} cor="#D4A83A" />
      </group>
      <group position={[3.6, 0, -0.4]} rotation={[0, -Math.PI / 2, 0]}>
        <Caixa p={[0, 1.0, 0]} s={[1.2, 2.0, 0.35]} cor="#3E2416" />
        {[0.35, 0.85, 1.35, 1.8].map((y) => [...Array(9)].map((_, i) => <Caixa key={y + "-" + i} p={[-0.5 + i * 0.12, y + 0.14, 0.05]} s={[0.08, 0.26 + rnd(i + y * 10) * 0.08, 0.22]} cor={["#6B1E22", "#2B3A67", "#3F6B3A", "#B08A3A", "#4A2C1A"][(i + Math.round(y * 3)) % 5]} />))}
      </group>
      <group position={[-3.4, 0, -1.4]}><Caixa p={[0, 0.65, 0]} s={[0.5, 1.3, 0.55]} cor="#5A5A52" />{[0.3, 0.7, 1.1].map((y) => <Caixa key={y} p={[0, y, 0.28]} s={[0.3, 0.06, 0.02]} cor="#B0A890" />)}</group>
      <group position={[1.2, 0, -1.5]}><Caixa p={[0, 0.35, 0]} s={[0.55, 0.7, 0.5]} cor="#2A2A2E" /><Cil p={[0.05, 0.4, 0.26]} r={[Math.PI / 2, 0, 0]} r1={0.08} h={0.03} cor="#B08A3A" /></group>
      <group position={[-0.9, 1.6, -1.76]}><Caixa p={[0, 0, 0]} s={[0.4, 0.5, 0.03]} cor="#4A2C1A" />{[...Array(6)].map((_, i) => <Bola key={i} p={[-0.12 + (i % 3) * 0.12, 0.1 - Math.floor(i / 3) * 0.2, 0.03]} r={0.02} cor="#D4A83A" />)}</group>
      <group position={[-3.2, 0, 1.4]}><Cil p={[0, 1.2, 0]} r1={0.025} h={2.4} cor="#B08A3A" seg={6} /><Bola p={[0, 2.42, 0]} r={0.05} cor="#D4A83A" />
        <mesh position={[0.4, 2.0, 0]} rotation={[0, 0, 0.05]}><planeGeometry args={[0.75, 0.5]} /><M cor="#E8556B" lado={THREE.DoubleSide} /></mesh>
        <Bola p={[0.4, 2.0, 0.01]} r={0.08} cor="#F2A541" /></group>
      <group position={[-1.1, 0, -1.5]}><Cil p={[0, 0.5, 0]} r1={0.16} r2={0.2} h={1.0} cor="#EDE6D6" /><Bola p={[0, 1.18, 0]} r={0.14} s={[1, 1.2, 1]} cor="#CDBB97" /><Caixa p={[0, 1.04, 0]} s={[0.3, 0.12, 0.18]} cor="#CDBB97" /></group>
      {[-0.8, 0.8].map((x) => <group key={x} position={[x * 1.8, 0, 1.4]}><Cil p={[0, 0.25, 0]} r1={0.16} r2={0.12} h={0.5} cor="#A8553A" />{[0, 1, 2, 3, 4].map((i) => <Flor key={i} p={[-0.12 + (i % 3) * 0.12, 0.58 + (i % 2) * 0.08, 0.03 * i - 0.06]} cor={i % 2 ? "#E8556B" : "#F2A541"} />)}</group>)}
      <group position={[3.3, 0, 1.5]}><Cil p={[0, 0.9, 0]} r1={0.025} h={1.8} cor="#3E2416" seg={6} /><Cil p={[0.05, 1.7, 0.05]} r1={0.16} r2={0.2} h={0.1} cor="#CDBB97" /><Cil p={[0.05, 1.79, 0.05]} r1={0.11} h={0.12} cor="#CDBB97" /></group>
      <group position={[0, 3.2, 0]}><Cil p={[0, 0.1, 0]} r1={0.015} h={0.2} cor="#B08A3A" seg={5} /><Cil p={[0, -0.05, 0]} r1={0.35} r2={0.1} h={0.15} cor="#D4A83A" />{[...Array(6)].map((_, i) => { const a = (i / 6) * Math.PI * 2; return <Bola key={i} p={[Math.sin(a) * 0.32, -0.1, Math.cos(a) * 0.32]} r={0.05} cor="#FFE2A0" emissivo={1.2} />; })}</group>
    </group>
  );
};
/** Luz do gabinete: o lustre (com sombra) e um preenchimento quente. */
export const LuzPrefeitura = () => (
  <>
    <hemisphereLight args={["#FFE2B8", "#3A2418", 0.35]} />
    <Luz pos={soma(PREF, [0, 3.1, 0.2])} alvo={soma(PREF, [0, 0, -0.6])} intensidade={2.2} cor="#FFD9A0" angulo={1.3} />
    <directionalLight position={soma(PREF, [3, 2.5, 4])} intensity={0.25} color="#9FB4C8" />
  </>
);

// ---------- o penhasco, o mirante e o bondinho ----------
/** A encosta do penhasco à direita da escada, do mirante até a praça afundada. */
export const Encosta = () => {
  const ang = Math.atan2(Y_TOPO + 1, -4 - (Z_PORTAO + 4.5)), comp = Math.hypot(Y_TOPO + 1, -4 - (Z_PORTAO + 4.5));
  return <mesh position={[15.5, (Y_TOPO - 1) / 2 - 0.6, (Z_PORTAO + 4.5 - 4) / 2]} rotation={[ang, 0, 0]}><boxGeometry args={[39, 1.2, comp]} /><M cor="#2E3633" map={T.rocha()} /></mesh>;
};
const Banco = ({ p, ry }: { p: V3; ry: number }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[0, 1, 2].map((i) => <Caixa key={i} p={[0, 0.45, -0.12 + i * 0.12]} s={[1.4, 0.04, 0.1]} cor="#6B4A2E" />)}
    {[0, 1].map((i) => <Caixa key={"e" + i} p={[0, 0.72 + i * 0.14, -0.2]} r={[0.15, 0, 0]} s={[1.4, 0.1, 0.03]} cor="#6B4A2E" />)}
    {[-0.6, 0.6].map((x) => <Caixa key={x} p={[x, 0.22, 0]} s={[0.06, 0.44, 0.4]} cor="#2A2A2E" />)}
  </group>
);
const Binoculo = ({ p, ry }: { p: V3; ry: number }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Cil p={[0, 0.6, 0]} r1={0.06} r2={0.09} h={1.2} cor="#5A6A5E" seg={8} />
    <Caixa p={[0, 1.3, 0]} s={[0.36, 0.22, 0.26]} cor="#4E6A5A" />
    {[-0.09, 0.09].map((x) => <Cil key={x} p={[x, 1.33, 0.2]} r={[Math.PI / 2, 0, 0]} r1={0.06} r2={0.07} h={0.2} cor="#3E4A42" seg={10} />)}
    <Caixa p={[0, 1.18, -0.14]} s={[0.12, 0.06, 0.02]} cor="#B08A3A" />
  </group>
);
/** O carro da família, parado no mirante desde a Parte 1, porta do motorista aberta. */
const CarroFamilia = ({ p, ry }: { p: V3; ry: number }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Caixa p={[0, 0.55, 0]} s={[1.75, 0.6, 4.1]} cor="#5E6E7A" />
    <Caixa p={[0, 1.08, -0.2]} s={[1.6, 0.5, 2.2]} cor="#5E6E7A" />
    {[-0.81, 0.81].map((x) => <Caixa key={x} p={[x, 1.08, -0.2]} s={[0.02, 0.38, 2.0]} cor="#1E2A32" />)}
    <Caixa p={[0, 1.08, 0.92]} r={[0.5, 0, 0]} s={[1.5, 0.4, 0.02]} cor="#1E2A32" />
    {[[-0.85, 1.3], [0.85, 1.3], [-0.85, -1.3], [0.85, -1.3]].map(([x, z], i) => <Cil key={i} p={[x, 0.32, z]} r={[0, 0, Math.PI / 2]} r1={0.32} h={0.22} cor="#151515" />)}
    {[-0.6, 0.6].map((x) => <Caixa key={"f" + x} p={[x, 0.62, 2.06]} s={[0.3, 0.14, 0.02]} cor="#FFF2C8" emissivo={0.6} />)}
    <group position={[-0.88, 0.8, 0.35]} rotation={[0, -0.9, 0]}><Caixa p={[0, 0, -0.5]} s={[0.05, 0.8, 1.0]} cor="#5E6E7A" /></group>
    <Caixa p={[0, 0.3, 2.08]} s={[0.5, 0.12, 0.02]} cor="#E8E4D8" />
  </group>
);
/** Cabine do bondinho: ferro enferrujado, 4 janelas de vidro rachado, banco, alavanca do freio, lampião apagado, algas no teto. */
export const Cabine = ({ p, ry, alavanca = 0 }: { p: V3; ry: number; alavanca?: number }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Caixa p={[0, 0.03, 0]} s={[1.9, 0.06, 1.9]} cor="#5A3A2A" />
    <Caixa p={[0, 2.15, 0]} s={[2.0, 0.1, 2.0]} cor="#6E3A2A" />
    {[[-0.95, -0.95], [0.95, -0.95], [-0.95, 0.95], [0.95, 0.95]].map(([x, z], i) => <Caixa key={i} p={[x, 1.1, z]} s={[0.1, 2.1, 0.1]} cor="#7A4A30" />)}
    {[[0, -0.95, 0], [0, 0.95, 0], [-0.95, 0, Math.PI / 2], [0.95, 0, Math.PI / 2]].map(([x, z, r], i) => <group key={"l" + i} position={[x, 0, z]} rotation={[0, r, 0]}>
      {i > 1 ? <Caixa p={[0, 0.5, 0]} s={[1.9, 0.9, 0.05]} cor="#8A4E32" /> : <>{[-0.75, 0.75].map((x) => <Caixa key={x} p={[x, 0.5, 0]} s={[0.4, 0.9, 0.05]} cor="#8A4E32" />)}</>}{/* frente e fundos: vão de porta no meio */}
      <mesh position={[0, 1.45, 0]}><planeGeometry args={[1.8, 0.95]} /><meshBasicMaterial color="#9FC4C8" transparent opacity={0.12} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      <Caixa p={[0, 1.94, 0]} s={[1.9, 0.06, 0.06]} cor="#7A4A30" /><Caixa p={[0, 0.96, 0]} s={[1.9, 0.06, 0.06]} cor="#7A4A30" />
      {/* rachaduras no vidro */}
      <Caixa p={[0.3, 1.5, 0.01]} r={[0, 0, 0.7]} s={[0.5, 0.008, 0.004]} cor="#E8F0F0" /><Caixa p={[0.45, 1.55, 0.01]} r={[0, 0, -0.5]} s={[0.3, 0.008, 0.004]} cor="#E8F0F0" />
    </group>)}
    <Caixa p={[-0.72, 0.45, 0]} s={[0.4, 0.06, 1.5]} cor="#6B4A2E" />
    <Placa p={[-0.92, 0.75, 0]} r={[0, Math.PI / 2, 0]} texto="LOTAÇÃO 6 PESSOAS" w={0.7} h={0.14} fundo="#E8E0C8" cor="#2A1A10" fonte={48} />
    <group position={[0.6, 0.06, 0.5]} rotation={[-0.6 + 1.0 * alavanca, 0, 0]}><Cil p={[0, 0.5, 0]} r1={0.03} h={1.0} cor="#2A2A2E" seg={6} /><Bola p={[0, 1.0, 0]} r={0.06} cor="#8A1E1E" /></group>
    <Caixa p={[0.6, 0.12, 0.5]} s={[0.2, 0.12, 0.3]} cor="#2A2A2E" />
    <group position={[-0.8, 1.7, 0.8]}><Caixa p={[0, 0, 0]} s={[0.14, 0.2, 0.14]} cor="#6A5A3A" /><Caixa p={[0, 0.12, 0]} s={[0.18, 0.04, 0.18]} cor="#2A2A2E" /></group>
    {[...Array(5)].map((_, i) => <Alga key={i} p={[i % 2 ? 0.85 : -0.85, 2.08, -0.7 + i * 0.35]} comp={0.15 + rnd(i + 8) * 0.2} />)}{/* nas laterais: não tapam a vista */}
    <mesh position={[0.2, 0.065, 0.1]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.5, 16]} /><meshToonMaterial gradientMap={GRAD} color="#1E2E2A" /></mesh>
    {/* a pinça do cabo e a roldana em cima */}
    <Caixa p={[0, 2.8, 0]} s={[0.08, 1.2, 0.08]} cor="#2A2A2E" /><Cil p={[0, 3.4, 0]} r={[0, 0, Math.PI / 2]} r1={0.15} h={0.08} cor="#3A3A3E" />
  </group>
);
export const Mirante = ({ cabineEmCasa = true }: { cabineEmCasa?: boolean }) => {
  const y = Y_TOPO, z0 = Z_PORTAO - 1, z1 = Z_PORTAO + 4.5;
  return (
    <group>
      {/* deque de pedra e o guarda-corpo de ferro na borda */}
      <Bloco p={[7.5, y - 0.3, (z0 + z1) / 2]} s={[11, 0.6, z1 - z0]} cor="#C9B99A" map={T.cal()} />
      {[[2, 7.9], [10.1, 13]].map(([a, b]) => <group key={a}><Caixa p={[(a + b) / 2, y + 1.05, z1]} s={[b - a, 0.06, 0.06]} cor="#2A2F2C" /><Caixa p={[(a + b) / 2, y + 0.55, z1]} s={[b - a, 0.04, 0.04]} cor="#2A2F2C" /></group>)}
      {[...Array(23)].map((_, i) => 2.1 + i * 0.5).filter((x) => x < 7.9 || x > 10.1).map((x) => <Cil key={x} p={[x, y + 0.53, z1]} r1={0.02} h={1.05} cor="#2A2F2C" seg={5} />)}
      {[...Array(6)].map((_, i) => <Flor key={"fl" + i} p={[2.6 + i * 1.8, y + 1.12, z1]} cor={i % 2 ? "#E8556B" : "#F2A541"} />)}
      <Placa p={[2.6, y + 1.9, z1 - 0.1]} r={[0, Math.PI, 0]} texto={"MIRANTE\nBEM-VINDOS À CIDADE DE CIMA"} w={1.9} h={0.5} fundo="#F7F3EA" cor="#A8553A" fonte={50} />
      {[1.8, 3.4].map((x) => <Cil key={x} p={[x, y + 0.8, z1 - 0.12]} r1={0.04} h={1.6} cor="#6B4A2E" seg={6} />)}
      <Binoculo p={[6.2, y, z1 - 0.5]} ry={Math.PI} />
      <Banco p={[3.6, y, z1 - 1.6]} ry={Math.PI} /><Banco p={[11.8, y, z1 - 1.6]} ry={Math.PI} />
      <Lampiao p={[2.4, y, z0 + 0.6]} /><Lampiao p={[12.6, y, z0 + 0.6]} />
      <group position={[5.4, y, z0 + 0.5]}><Cil p={[0, 0.4, 0]} r1={0.2} r2={0.17} h={0.8} cor="#3E4A42" /><Cil p={[0, 0.82, 0]} r1={0.22} h={0.04} cor="#2A2F2C" /></group>
      <group position={[7.6, y, z0 + 0.4]}><Caixa p={[0, 0.2, 0]} s={[1.8, 0.4, 0.6]} cor="#7A5A3A" /><Plano p={[0, 0.41, 0]} r={[-Math.PI / 2, 0, 0]} w={1.7} h={0.5} cor="#3F6B3A" map={T.canteiro()} /></group>
      <CarroFamilia p={[11.2, y, z0 + 1.6]} ry={Math.PI / 2 - 0.35} />
      {/* estação do bondinho: dois postes, a roda do cabo, a casinha do freio e a placa */}
      <group position={[CABO_A[0], y, CABO_A[2] - 0.6]}>
        {[-1.2, 1.2].map((x) => <Caixa key={x} p={[x, 2.0, 0]} s={[0.25, 4.0, 0.25]} cor="#3E2A22" />)}
        <Caixa p={[0, 4.0, 0]} s={[2.8, 0.25, 0.3]} cor="#3E2A22" />
        <mesh position={[0, 3.4, 0.6]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.5, 0.06, 6, 18]} /><M cor="#4A4A4E" /></mesh>
        <Cil p={[0, 3.4, 0.6]} r={[Math.PI / 2, 0, 0]} r1={0.08} h={0.2} cor="#4A4A4E" />
        <group position={[2.9, 0, -1.4]}><Caixa p={[0, 1.1, 0]} s={[1.4, 2.2, 1.4]} cor="#8A4E32" /><mesh position={[0, 2.45, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[1.15, 0.6, 4]} /><M cor="#5A2E22" /></mesh><Caixa p={[0, 1.0, 0.71]} s={[0.6, 1.6, 0.02]} cor="#2A1A10" /></group>
        <Placa p={[-1.5, 2.2, 0.15]} r={[0, Math.PI, 0]} texto={"BONDINHO DO FAROL\nDESATIVADO"} w={1.3} h={0.48} fundo="#8A1E1E" cor="#F7F3EA" fonte={58} />
      </group>
      {cabineEmCasa && <Cabine p={posCabine(0)} ry={YAW_CABO} />}
    </group>
  );
};
/** O cabo, do mirante à varanda do farol (fino, escuro, com um brilho de lua). */
export const Cabo = () => {
  const a = new THREE.Vector3(...CABO_A), b = new THREE.Vector3(...CABO_B), m = a.clone().add(b).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return <mesh position={m.toArray()} quaternion={q}><cylinderGeometry args={[0.03, 0.03, a.distanceTo(b), 6]} /><M cor="#1A1A1E" /></mesh>;
};

// ---------- o mar de volta e os Molhados na água ----------
/** O mar que voltou: cobre a Cidade de Baixo até `nivel`; brilho verde-água nas cristas. `t` em quadros. */
export const Mar = ({ nivel = NIVEL_MAR, t = 0 }: { nivel?: number; t?: number }) => {
  const tx = useCanvas(512, 512, (c) => {
    c.fillStyle = "#0B1A22"; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 220; i++) { c.fillStyle = `rgba(143,227,200,${0.05 + rnd(i) * 0.12})`; c.fillRect(rnd(i + 1) * 512, rnd(i + 2) * 512, 20 + rnd(i + 3) * 60, 2); }
  }, "mar-voltou-v1");
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(40, 40); tx.offset.set(0, (t / 24) * 0.02);
  return <mesh position={[10, nivel, 100]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[320, 220]} /><meshToonMaterial gradientMap={GRAD} map={tx} color="#ffffff" emissive="#123A44" emissiveIntensity={0.55} emissiveMap={tx} transparent opacity={0.96} /></mesh>;
};

// ---------- o farol grande ----------
const Lente = ({ acesa = 0 }: { acesa?: number }) => (
  <group>
    <Cil p={[0, 0.5, 0]} r1={0.45} r2={0.6} h={1.0} cor="#3A3A3E" seg={12} />
    {[...Array(9)].map((_, i) => <mesh key={i} position={[0, 1.15 + i * 0.13, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.55 - Math.abs(i - 4) * 0.05, 0.045, 6, 24]} />
      <meshToonMaterial gradientMap={GRAD} color={acesa > 0 ? "#FFF6D8" : "#9FC4C8"} emissive="#FFF6D8" emissiveIntensity={0.6 * acesa} transparent opacity={0.8} />
    </mesh>)}
    <Cil p={[0, 1.7, 0]} r1={0.35} h={1.2} cor={acesa > 0 ? "#FFE3A0" : "#6E8A8E"} emissivo={0.75 * acesa} />
    <Cil p={[0, 2.4, 0]} r1={0.5} r2={0.3} h={0.2} cor="#B08A3A" />
    {/* o encaixe da manivela, virado para a porta */}
    <group position={[0, 0.7, 0.6]}><Caixa p={[0, 0, 0]} s={[0.22, 0.22, 0.1]} cor="#B08A3A" /><Cil p={[0, 0, 0.06]} r={[Math.PI / 2, 0, 0]} r1={0.05} h={0.03} cor="#111111" /></group>
  </group>
);
/** Facho do farol aceso: cone de luz que gira (`giro` em radianos), com a ponta na lente. */
export const Facho = ({ giro, forca = 1 }: { giro: number; forca?: number }) => (
  <group position={soma(FAROL, [0, Y_VARANDA + 1.7, 0])} rotation={[0, giro, 0]}>
    <mesh position={[0, -1.6, 32]} rotation={[-Math.PI / 2 + 0.05, 0, 0]}>{/* o feixe começa a 4 m da lente: quem está na varanda nunca fica dentro dele */}
      <cylinderGeometry args={[0.5, 7, 56, 24, 1, true]} />
      <meshBasicMaterial color="#FFF4D0" transparent opacity={0.22 * forca} side={THREE.FrontSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} fog={false} />
    </mesh>
  </group>
);
/** Ângulo da luneta na varanda, a partir do lado do mirante. */
export const A_LUNETA = 0.55;
const GRADE = [...Array(29)].map((_, i) => A_MIRANTE + 0.32 + (i / 28) * (2 * Math.PI - 0.64)); // postes da grade, menos no vão da plataforma
export const FarolGrande = ({ acesa = 0, portaAberta = 1 }: { acesa?: number; portaAberta?: number }) => {
  const rocha = T.rocha(), sala = R_SALA, yv = Y_VARANDA;
  const listra = (i: number) => (i % 2 ? "#6E3A30" : "#B9B4A6");
  return (
    <group position={FAROL}>
      <Cil p={[0, 1.4, 0]} r1={3.4} r2={3.8} h={2.8} cor="#2E3633" seg={12} />
      {[...Array(6)].map((_, i) => <Cil key={i} p={[0, 2.8 + i * 2.37 + 1.18, 0]} r1={2.4 - (i + 1) * 0.12} r2={2.4 - i * 0.12} h={2.37} cor={listra(i)} seg={20} />)}
      <Cracas p={[0, 2.6, 3.0]} n={14} s={1.6} /><Cracas p={[2.5, 3.2, 1.2]} r={[0, 1.2, 0]} n={10} s={1.4} />
      {[...Array(8)].map((_, i) => <Alga key={i} p={[Math.sin(i * 0.8) * 2.3, 3 + rnd(i) * 9, Math.cos(i * 0.8) * 2.3]} comp={1 + rnd(i + 2) * 1.6} s={1.4} />)}
      {/* varanda com grade */}
      <Cil p={[0, yv - 0.1, 0]} r1={R_VARANDA} h={0.2} cor="#3E4743" seg={28} />
      {GRADE.map((a, i) => <Cil key={"g" + i} p={[Math.sin(a) * (R_VARANDA - 0.05), yv + 0.55, Math.cos(a) * (R_VARANDA - 0.05)]} r1={0.025} h={1.1} cor="#2A2F2C" seg={5} />)}
      {GRADE.slice(1).map((b, i) => { const a = GRADE[i], r = R_VARANDA - 0.05, c = Math.cos((b - a) / 2) * r, l = 2 * Math.sin((b - a) / 2) * r, m = (a + b) / 2;
        return [0.6, 1.1].map((h) => <Caixa key={i + "-" + h} p={[Math.sin(m) * c, yv + h, Math.cos(m) * c]} r={[0, m + Math.PI / 2, 0]} s={[0.05, 0.05, l]} cor="#2A2F2C" />); })}
      {/* plataforma do bondinho, no vão da grade */}
      <group rotation={[0, A_MIRANTE, 0]}>
        <Caixa p={[0, Y_PLATAFORMA - 0.1, 2.9]} s={[1.6, 0.2, 2.4]} cor="#3E4743" />
        {[-0.8, 0.8].map((x) => <group key={x}><Cil p={[x, Y_PLATAFORMA + 0.55, 3.0]} r1={0.03} h={1.1} cor="#2A2F2C" seg={5} /><Caixa p={[x, Y_PLATAFORMA + 1.1, 2.9]} s={[0.05, 0.05, 2.2]} cor="#2A2F2C" />
          {[2.0, 3.9].map((z) => <Caixa key={z} p={[x * 0.9, Y_PLATAFORMA - 0.9, z]} r={[0, 0, 0]} s={[0.08, 1.6, 0.08]} cor="#2A2F2C" />)}</group>)}
        {/* escada de ferro da plataforma até a varanda, no vão da grade */}
        {[-0.3, 0.3].map((x) => <Caixa key={"e" + x} p={[x, (Y_PLATAFORMA + yv) / 2 + 0.5, R_VARANDA + 0.12]} s={[0.05, 3.4, 0.05]} cor="#2A2F2C" />)}
        {[...Array(8)].map((_, i) => <Cil key={"d" + i} p={[0, Y_PLATAFORMA + 0.3 + i * 0.3, R_VARANDA + 0.12]} r={[0, 0, Math.PI / 2]} r1={0.02} h={0.6} cor="#3A3A3E" seg={5} />)}
      </group>
      {/* luneta na varanda, apontada para o mirante */}
      <group position={[Math.sin(A_MIRANTE + A_LUNETA) * 3.0, yv, Math.cos(A_MIRANTE + A_LUNETA) * 3.0]} rotation={[0, A_MIRANTE, 0]}>
        <Cil p={[0, 0.6, 0]} r1={0.05} r2={0.08} h={1.2} cor="#4E6A5A" seg={8} />
        <Cil p={[0, 1.35, 0.1]} r={[Math.PI / 2 - 0.25, 0, 0]} r1={0.07} r2={0.1} h={0.8} cor="#B08A3A" seg={12} />
      </group>
      {/* sala da lente: mureta, vidros em gomos, cúpula, cata-vento */}
      <mesh position={[0, yv + 0.45, 0]}><cylinderGeometry args={[sala, sala, 0.9, 16, 1, true]} /><M cor="#B9B4A6" lado={THREE.DoubleSide} /></mesh>
      {[...Array(16)].map((_, i) => { const a = (i / 16) * Math.PI * 2; return <Caixa key={"m" + i} p={[Math.sin(a) * sala, yv + 2.0, Math.cos(a) * sala]} r={[0, a, 0]} s={[0.07, 2.2, 0.07]} cor="#1E2422" />; })}
      <mesh position={[0, yv + 2.0, 0]}><cylinderGeometry args={[sala, sala, 2.2, 16, 1, true]} /><meshBasicMaterial color="#A8C8CC" transparent opacity={0.1} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      <mesh position={[0, yv + 3.1, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[sala, 0.06, 6, 32]} /><M cor="#1E2422" /></mesh>
      <mesh position={[0, yv + 3.7, 0]}><coneGeometry args={[sala + 0.25, 1.2, 16]} /><M cor="#1E2422" /></mesh>
      <Cil p={[0, yv + 4.6, 0]} r1={0.03} h={0.8} cor="#2A2A2E" seg={5} /><Caixa p={[0.15, yv + 4.9, 0]} s={[0.4, 0.12, 0.02]} cor="#2A2A2E" />
      <Plano p={[0, yv + 0.01, 0]} r={[-Math.PI / 2, 0, 0]} w={sala * 2} h={sala * 2} cor="#3A3530" />
      {/* porta da sala, virada para o mirante */}
      <group rotation={[0, Math.atan2(dirFarol.x, dirFarol.z), 0]}>
        <group position={[-0.45, yv, sala]} rotation={[0, -2.5 * portaAberta, 0]}><Caixa p={[0.45, 1.0, 0]} s={[0.9, 2.0, 0.06]} cor="#3E4743" /><Bola p={[0.8, 1.0, 0.05]} r={0.04} cor="#B08A3A" /></group>
        <group position={[0, yv, 0]}><Lente acesa={acesa} /></group>
        {/* coisas da varanda */}
        <group position={[1.6, yv, 2.7]}><Cil p={[0, 0.6, 0]} r1={0.03} h={1.2} cor="#2A2A2E" seg={5} /><mesh position={[0, 1.15, 0]}><cylinderGeometry args={[0.12, 0.25, 0.35, 12, 1, true]} /><M cor="#8A6A2E" lado={THREE.DoubleSide} /></mesh></group>
        <mesh position={[-1.9, yv + 0.8, 2.75]} rotation={[0, 0.5, 0]}><torusGeometry args={[0.32, 0.09, 8, 20]} /><M cor="#D8402E" /></mesh>
        <group position={[2.6, yv, 1.2]}><Cil p={[0, 0.25, 0]} r1={0.16} h={0.5} cor="#8A2E22" /><Cil p={[0, 0.52, 0]} r1={0.04} h={0.06} cor="#2A2A2E" /></group>
        <group position={[-2.6, yv, 1.0]}><Caixa p={[0, 0.15, 0]} s={[0.5, 0.3, 0.25]} cor="#2B3A67" /><Caixa p={[0, 0.33, 0]} s={[0.3, 0.04, 0.04]} cor="#1E1E22" /></group>
        <mesh position={[2.3, yv + 0.12, 2.0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.22, 0.08, 6, 16]} /><M cor="#A89A7A" /></mesh>
        <group position={[-1.2, yv, -2.7]}><Cil p={[0, 1.2, 0]} r1={0.025} h={2.4} cor="#2A2A2E" seg={5} /><mesh position={[0.32, 2.1, 0]}><planeGeometry args={[0.6, 0.35]} /><M cor="#8A1E1E" lado={THREE.DoubleSide} /></mesh></group>
        <group position={[1.2, yv, -0.9]}><Cil p={[0, 0.25, 0]} r1={0.15} h={0.5} cor="#4A3A2A" /></group>
        <group position={[-1.3, yv, -0.6]}><Caixa p={[0, 0.4, 0]} s={[0.5, 0.05, 0.4]} cor="#4A3A2A" />{[[-0.2, -0.15], [0.2, -0.15], [-0.2, 0.15], [0.2, 0.15]].map(([x, z], i) => <Cil key={i} p={[x, 0.2, z]} r1={0.02} h={0.4} cor="#2A241C" seg={5} />)}<Caixa p={[0, 0.45, 0]} s={[0.26, 0.04, 0.2]} cor="#6B1E22" /></group>
        <group position={[1.4, yv + 0.01, 0.9]}><Caixa p={[0, 0, 0]} s={[0.7, 0.02, 0.7]} cor="#2A2420" /><Caixa p={[0.3, 0.02, 0]} s={[0.04, 0.02, 0.6]} cor="#4A4A4E" /></group>
        <group position={[-0.9, yv + 1.6, -1.6]}><Caixa p={[0, 0, 0]} s={[0.14, 0.2, 0.14]} cor="#6A5A3A" /><Caixa p={[0, -0.12, 0]} s={[0.18, 0.04, 0.18]} cor="#2A2A2E" /></group>
      </group>
    </group>
  );
};
/** Luz no farol: lua fria por cima, a brasa quente da lente quando acende. */
export const LuzFarol = ({ acesa = 0, amanhecer = 0 }: { acesa?: number; amanhecer?: number }) => (
  <>
    <hemisphereLight args={[new THREE.Color("#3A4A58").lerp(new THREE.Color("#F2C8B8"), amanhecer).getStyle(), "#050807", 0.5 + 0.4 * amanhecer]} />
    <Luz pos={soma(FAROL, [6, Y_VARANDA + 8, 10])} alvo={soma(FAROL, [0, Y_VARANDA, 0])} intensidade={0.9 + 1.2 * amanhecer} cor={new THREE.Color("#8FA0B8").lerp(new THREE.Color("#FFD2B0"), amanhecer).getStyle()} angulo={0.5} />
    <pointLight position={soma(FAROL, [0, Y_VARANDA + 1.7, 0])} intensity={6 * acesa} color="#FFF0C8" distance={14} decay={1.5} />
  </>
);
/** Céu do amanhecer (só no fim): cinza-azulado em cima, rosa e laranja no horizonte do mar. */
export const CeuAmanhecer = ({ y = 0, k = 1 }: { y?: number; k?: number }) => {
  const tx = useCanvas(512, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#2A3348"); g.addColorStop(0.32, "#5A5A78"); g.addColorStop(0.44, "#D88A7A"); g.addColorStop(0.495, "#F2C08A"); g.addColorStop(0.505, "#3A4650"); g.addColorStop(1, "#0A1014");
    c.fillStyle = g; c.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(90,80,110,${0.25 + rnd(i) * 0.3})`; c.beginPath(); c.ellipse(rnd(i + 3) * 512, 60 + rnd(i + 4) * 50, 40 + rnd(i + 5) * 60, 8 + rnd(i + 6) * 8, 0, 0, Math.PI * 2); c.fill(); }
    const h = c.createRadialGradient(150, 126, 0, 150, 126, 60); h.addColorStop(0, "rgba(255,225,170,0.9)"); h.addColorStop(1, "rgba(255,200,150,0)"); c.fillStyle = h; c.fillRect(80, 60, 140, 140);
  }, "ceu-amanhecer-v1");
  return <mesh position={[0, y, 0]}><sphereGeometry args={[139, 32, 16]} /><meshBasicMaterial map={tx} side={THREE.BackSide} toneMapped={false} depthWrite={false} fog={false} transparent opacity={k} /></mesh>;
};
/** Névoa do mar subindo o penhasco e engolindo a Cidade de Cima (`k` 0..1). */
export const NevoaSubindo = ({ k }: { k: number }) => (
  <group>{[...Array(10)].map((_, i) => (
    <mesh key={i} position={[ESCADA_X + (rnd(i) - 0.5) * 30, lerp(5, Y_TOPO + 6, k) - i * 1.5, Z_PORTAO + 10 - i * 4]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[60, 20]} /><meshBasicMaterial color="#B8C8CC" transparent opacity={0.18 * Math.min(1, k * 2)} depthWrite={false} fog={false} />
    </mesh>
  ))}</group>
);
const lerp = (a: number, b: number, x: number) => a + (b - a) * x;


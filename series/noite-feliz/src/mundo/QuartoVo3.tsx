// Parte 3 (Noite Feliz): o quarto da vó cheio e a visão de DEBAIXO DA CAMA. Mesmo sistema de coordenadas de Casa.tsx.
// Use junto com <QuartoVo parte3 />: a cama baixa da Parte 2 sai e entra a CamaAlta (mesma pegada: x 0,46…2,3 · z −0,72…0,72),
// com o colchão mais alto (base em 0,44 m) para caber o Léo e a Nina deitados embaixo.
// Debaixo da cama: o Léo deitado de barriga, a cabeça perto da barra do lado da porta (−z). Olho em OLHO_CAMA, olhando para −z.
// A barra da colcha de crochê (com furinhos) vai de 0,685 m até 0,14 m: o vão de 14 cm mostra o chão do quarto até a porta.
import React from "react";
import * as THREE from "three";
import { Bola, Caixa, Cil, GRAD, Quadro, rnd, useCanvas } from "./pecas";
import { tex, pontilhado } from "./acabamento";
import { Brilho, M, Quadrinho, T } from "./Casa";

type V3 = [number, number, number];

export const OLHO_CAMA: V3 = [1.12, 0.125, -0.12];
const BASE = 0.44; // base do colchão
const TOPO = 0.685; // topo da colcha
const BARRA = 0.14; // barra da colcha (o vão embaixo)
const ALT_BARRA = TOPO - BARRA;
const XS: [number, number] = [0.45, 2.22]; // a barra lateral vai do pé (x 0,45) até a cabeceira
const ZS = 0.715; // lados da cama em z = ±ZS

// ---------- texturas ----------
const X = {
  /** Barra de crochê com furinhos (alfa): quadradinhos de cru, vinho e mostarda e a franja embaixo. */
  barra: () => tex("barra-croche-furos", (c, w) => {
    c.clearRect(0, 0, w, w);
    const q = w / 4, cores = ["#8E2A33", "#D9A441", "#EFE6D2"];
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const x = i * q, y = j * q * 0.86, cor = cores[Math.floor(rnd(i * 7 + j * 3) * 3)];
      c.strokeStyle = "#EFE6D2"; c.lineWidth = 10; c.strokeRect(x + 5, y + 5, q - 10, q * 0.86 - 10);
      // anel de "pontos altos" com buracos entre eles
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2, r = q * 0.3;
        c.fillStyle = cor; c.beginPath(); c.ellipse(x + q / 2 + Math.cos(a) * r, y + q * 0.43 + Math.sin(a) * r * 0.85, 7, 11, a + Math.PI / 2, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = "#EFE6D2"; c.beginPath(); c.arc(x + q / 2, y + q * 0.43, q * 0.13, 0, Math.PI * 2); c.fill();
      c.clearRect(x + q / 2 - 5, y + q * 0.43 - 5, 10, 10); // furinho do meio
      // pontes do canto até o anel
      c.strokeStyle = "#EFE6D2"; c.lineWidth = 5;
      for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { c.beginPath(); c.moveTo(x + 8 + a * (q - 16), y + 8 + b * (q * 0.86 - 16)); c.lineTo(x + q / 2 + (a ? 1 : -1) * q * 0.2, y + q * 0.43 + (b ? 1 : -1) * q * 0.17); c.stroke(); }
    }
    // barra de baixo: bicos (crochê de ponta) e franjas
    const y0 = 4 * q * 0.86;
    c.fillStyle = "#EFE6D2"; c.fillRect(0, y0, w, 12);
    for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(i * (w / 16), y0 + 10); c.lineTo(i * (w / 16) + w / 32, y0 + 30); c.lineTo((i + 1) * (w / 16), y0 + 10); c.fill(); }
    c.strokeStyle = "#E3D6BC"; c.lineWidth = 3;
    for (let i = 0; i < 16; i++) { const x = i * (w / 16) + w / 32; c.beginPath(); c.moveTo(x, y0 + 28); c.lineTo(x + Math.sin(i) * 3, w - 2); c.stroke(); }
    pontilhado(c, w, 300, "rgba(60,40,20,0.25)", 2);
  }, [1, 1], 512),
  colchao: () => tex("colchao-listrado", (c, w) => {
    c.fillStyle = "#8C8574"; c.fillRect(0, 0, w, w);
    for (let x = 0; x < w; x += 24) { c.fillStyle = "#3E4A60"; c.fillRect(x, 0, 6, w); c.fillStyle = "rgba(94,110,138,0.5)"; c.fillRect(x + 10, 0, 2, w); }
    for (let i = 0; i < 6; i++) { c.fillStyle = "rgba(110,80,40,0.25)"; c.beginPath(); c.ellipse(rnd(i) * w, rnd(i + 4) * w, 30 + rnd(i + 2) * 30, 20, rnd(i), 0, Math.PI * 2); c.fill(); } // manchas
    pontilhado(c, w, 800, "rgba(40,30,20,0.18)", 2);
  }, [3, 2]),
  teia: () => tex("teia", (c, w) => {
    c.clearRect(0, 0, w, w); c.strokeStyle = "rgba(235,240,250,0.75)"; c.lineWidth = 1.5;
    for (let k = 0; k < 9; k++) { const a = (k / 8) * (Math.PI / 2); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * w, Math.sin(a) * w); c.stroke(); }
    for (let r = 20; r < w; r += 22) { c.beginPath(); for (let k = 0; k <= 8; k++) { const a = (k / 8) * (Math.PI / 2), rr = r * (0.92 + 0.08 * Math.sin(k * 2 + r)); k ? c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.stroke(); }
  }),
  nevoa: () => tex("nevoa-rasteira", (c, w) => {
    c.clearRect(0, 0, w, w);
    for (let i = 0; i < 14; i++) { const x = rnd(i) * w, y = rnd(i + 9) * w, r = w * (0.15 + rnd(i + 3) * 0.2); const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(190,205,225,0.35)"); g.addColorStop(1, "rgba(190,205,225,0)"); c.fillStyle = g; c.fillRect(0, 0, w, w); }
  }),
  luar: () => tex("faixa-luar", (c, w) => {
    const g = c.createLinearGradient(0, 0, 0, w); g.addColorStop(0, "rgba(207,233,255,0.85)"); g.addColorStop(1, "rgba(207,233,255,0)");
    c.fillStyle = g; c.beginPath(); c.moveTo(w * 0.2, 0); c.lineTo(w * 0.8, 0); c.lineTo(w, w); c.lineTo(0, w); c.fill();
    c.globalCompositeOperation = "destination-out"; for (let x = 0; x < w; x += 32) { c.fillStyle = "rgba(0,0,0,0.5)"; c.fillRect(x, 0, 3, w); } // frestas do taco
  }),
  tapeteCroche: () => tex("tapete-croche-redondo", (c, w) => {
    c.clearRect(0, 0, w, w);
    for (let r = w / 2 - 4; r > 6; r -= 14) { c.strokeStyle = (r / 14) % 3 < 1 ? "#E9DDC4" : (r / 14) % 3 < 2 ? "#B65A4E" : "#D9A441"; c.lineWidth = 9; c.beginPath(); c.arc(w / 2, w / 2, r, 0, Math.PI * 2); c.stroke(); }
    c.globalCompositeOperation = "destination-out";
    for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; for (const r of [w * 0.2, w * 0.36]) { c.beginPath(); c.arc(w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r, 4, 0, Math.PI * 2); c.fill(); } }
  }),
  cortina: () => tex("cortina-florzinha", (c, w) => {
    c.fillStyle = "#D9C9A8"; c.fillRect(0, 0, w, w);
    for (let x = 0; x < w; x += 22) { c.fillStyle = "rgba(70,45,25,0.22)"; c.fillRect(x, 0, 8, w); }
    for (let i = 0; i < 60; i++) { c.fillStyle = i % 2 ? "#B65A4E" : "#6E8A9A"; c.beginPath(); c.arc(rnd(i) * w, rnd(i + 30) * w, 4, 0, Math.PI * 2); c.fill(); }
  }, [1, 2]),
};

// ---------- a lata de biscoito (1979) ----------
const tampaLata = (c: CanvasRenderingContext2D) => {
  const W = 512, R = W / 2;
  c.fillStyle = "#3E5F86"; c.fillRect(0, 0, W, W); // azul desbotado
  c.fillStyle = "#C9A14A"; c.beginPath(); c.arc(R, R, R - 6, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#4F7096"; c.beginPath(); c.arc(R, R, R - 26, 0, Math.PI * 2); c.fill();
  // desenho natalino: casinha com neve, pinheiro e trenó no céu
  c.fillStyle = "#E8E2D2"; c.beginPath(); c.ellipse(R, R + 120, 190, 70, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#8E3A30"; c.fillRect(R - 90, R + 10, 120, 90); c.fillStyle = "#E8E2D2"; c.beginPath(); c.moveTo(R - 105, R + 14); c.lineTo(R - 30, R - 50); c.lineTo(R + 45, R + 14); c.fill();
  c.fillStyle = "#F2C45A"; c.fillRect(R - 70, R + 35, 26, 26); c.fillRect(R - 10, R + 35, 26, 26);
  c.fillStyle = "#2E5A3E"; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(R + 110, R - 70 + i * 45); c.lineTo(R + 60, R + 10 + i * 45); c.lineTo(R + 160, R + 10 + i * 45); c.fill(); }
  c.fillStyle = "#F4EEDC"; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(R + (rnd(i) - 0.5) * 380, R + (rnd(i + 5) - 0.5) * 380, 3, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = "#2A2420"; c.beginPath(); c.moveTo(R - 150, R - 120); c.quadraticCurveTo(R - 90, R - 110, R - 40, R - 140); c.lineTo(R - 40, R - 132); c.quadraticCurveTo(R - 90, R - 100, R - 150, R - 112); c.fill();
  c.font = "italic 900 44px serif"; c.textAlign = "center"; c.fillStyle = "#F2D27A"; c.fillText("Boas Festas", R, R - 160);
  // desbotado: manchas claras e ferrugem na borda
  for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(230,225,210,${0.12 + rnd(i) * 0.2})`; c.beginPath(); c.arc(rnd(i + 2) * W, rnd(i + 8) * W, 20 + rnd(i + 4) * 50, 0, Math.PI * 2); c.fill(); }
  for (let i = 0; i < 40; i++) { const a = rnd(i) * Math.PI * 2; c.fillStyle = "rgba(120,60,20,0.6)"; c.beginPath(); c.arc(R + Math.cos(a) * (R - 14), R + Math.sin(a) * (R - 14), 4 + rnd(i + 1) * 8, 0, Math.PI * 2); c.fill(); }
  // "1979" a caneta
  c.save(); c.translate(R - 10, R - 75); c.rotate(-0.12); c.font = "900 92px 'Comic Sans MS', cursive"; c.fillStyle = "#121A3A"; c.fillText("1979", 0, 0); c.lineWidth = 4; c.strokeStyle = "#121A3A"; c.beginPath(); c.moveTo(-90, 18); c.lineTo(95, 10); c.stroke(); c.restore();
};
const lateralLata = (c: CanvasRenderingContext2D) => {
  c.fillStyle = "#3E5F86"; c.fillRect(0, 0, 1024, 128);
  for (let x = 0; x < 1024; x += 128) { c.fillStyle = "#C9A14A"; c.fillRect(x, 0, 128, 10); c.fillRect(x, 118, 128, 10); c.fillStyle = "#8E2A33"; c.beginPath(); c.arc(x + 64, 64, 22, 0, Math.PI * 2); c.fill(); c.fillStyle = "#E8E2D2"; c.fillRect(x + 54, 40, 20, 48); }
  for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(230,225,210,${0.15 + rnd(i) * 0.2})`; c.fillRect(rnd(i) * 1024, rnd(i + 3) * 128, 60, 20); }
};
/** Lata de biscoito redonda de metal. `aberta` 0..1: a tampa sai e encosta ao lado. `dentro`: a foto e o bilhete aparecem. */
export const Lata = ({ p, ry = 0, aberta = 0, dentro = true }: { p: V3; ry?: number; aberta?: number; dentro?: boolean }) => {
  const tampa = useCanvas(512, 512, tampaLata, "tampa-lata-1979"), lado = useCanvas(1024, 128, lateralLata, "lado-lata");
  const r = 0.11, h = 0.075;
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[r, r, h, 40, 1, true]} /><meshToonMaterial gradientMap={GRAD} map={lado} side={THREE.DoubleSide} /></mesh>
      <Cil p={[0, 0.002, 0]} r1={r} h={0.004} cor="#2E4766" />
      {/* tampa: fechada em cima ou encostada ao lado, de pé, virada para quem olha */}
      <group position={[aberta * 0.05, h + 0.006 - aberta * 0.0, aberta * -0.2]} rotation={[aberta * 1.25, 0, 0]}>
        <Cil p={[0, 0, 0]} r1={r + 0.004} h={0.014} cor="#2E4766" />
        <mesh position={[0, 0.0075, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[r + 0.002, 40]} /><meshToonMaterial gradientMap={GRAD} map={tampa} /></mesh>
      </group>
      {dentro && aberta > 0.5 && <ConteudoLata h={h} r={r} />}
    </group>
  );
};
/** Dentro da lata: material de costura velho, a foto de 1979 e o bilhete dobrado (letra da vó). */
const ConteudoLata = ({ h, r }: { h: number; r: number }) => {
  const bilhete = useCanvas(512, 360, desenhaBilhete, "bilhete-1979");
  return (
    <group position={[0, h * 0.75, 0]}>
      {[[-0.05, 0.04, "#8E2A33"], [0.06, 0.05, "#2E5A8A"], [-0.07, -0.05, "#E8E2D2"]].map(([x, z, cor], i) => (
        <group key={i} position={[x as number, 0.005, z as number]} rotation={[Math.PI / 2, 0, i]}>
          <Cil p={[0, 0, 0]} r1={0.013} h={0.03} cor={cor as string} /><Cil p={[0, 0.017, 0]} r1={0.017} h={0.004} cor="#C9B48A" /><Cil p={[0, -0.017, 0]} r1={0.017} h={0.004} cor="#C9B48A" />
        </group>
      ))}
      {[...Array(7)].map((_, i) => <Cil key={i} p={[(rnd(i) - 0.5) * r * 1.4, 0.008, (rnd(i + 4) - 0.5) * r * 1.4]} r1={0.008} h={0.003} cor={i % 3 ? "#141012" : "#C9A14A"} />)}
      <Quadro p={[0.01, 0.012, 0.0]} r={[-Math.PI / 2, 0, 0.3]} w={0.11} h={0.075} tx={bilhete} />
    </group>
  );
};
function desenhaBilhete(c: CanvasRenderingContext2D) {
  c.fillStyle = "#E6D9B4"; c.fillRect(0, 0, 512, 360);
  c.strokeStyle = "rgba(120,140,180,0.35)"; c.lineWidth = 2; for (let y = 60; y < 360; y += 42) { c.beginPath(); c.moveTo(0, y); c.lineTo(512, y); c.stroke(); }
  c.fillStyle = "rgba(120,90,40,0.25)"; c.fillRect(250, 0, 6, 360); // dobra
  c.fillStyle = "#1E2448"; c.font = "italic 34px 'Brush Script MT', 'URW Chancery L', cursive";
  ["Querido Papai Noel,", "pode levar o Beto.", "Mas devolve no", "ano que vem.", "        — Cida, 1979"].forEach((l, i) => c.fillText(l, 26, 50 + i * 42)); // texto do roteiro do ep03
  for (let i = 0; i < 12; i++) { c.fillStyle = `rgba(120,80,30,${0.1 + rnd(i) * 0.15})`; c.beginPath(); c.arc(rnd(i) * 512, rnd(i + 2) * 360, 10 + rnd(i + 5) * 30, 0, Math.PI * 2); c.fill(); }
}

/** A foto de família de 1979: a vó jovem, o Beto com 8 anos e, atrás, o MESMO Papai Noel de hoje (olhos gelados). */
export function desenhaFoto1979(c: CanvasRenderingContext2D) {
  const W = 768, H = 560, b = 30;
  c.fillStyle = "#EDE6D3"; c.fillRect(0, 0, W, H); // borda branca da foto
  const x0 = b, y0 = b, w = W - 2 * b, h = H - 2 * b - 40;
  // sala de 1979: parede com pisca-pisca, árvore, chão
  const g = c.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, "#8A6A48"); g.addColorStop(1, "#5A4430"); c.fillStyle = g; c.fillRect(x0, y0, w, h);
  c.fillStyle = "#6A4A30"; c.fillRect(x0, y0 + h * 0.8, w, h * 0.2);
  c.fillStyle = "#2E5A3E"; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x0 + 90, y0 + 40 + i * 70); c.lineTo(x0 + 20, y0 + 140 + i * 70); c.lineTo(x0 + 160, y0 + 140 + i * 70); c.fill(); }
  ["#E85A4A", "#F2C45A", "#5A8AE8", "#E87AC8"].forEach((cor, i) => { for (let k = 0; k < 6; k++) { c.fillStyle = cor; c.beginPath(); c.arc(x0 + 30 + ((k * 4 + i) * 23) % 130, y0 + 70 + ((k * 3 + i) * 37) % 190, 6, 0, Math.PI * 2); c.fill(); } });
  for (let x = x0 + 200; x < x0 + w; x += 36) { c.fillStyle = ["#E85A4A", "#F2C45A", "#5A8AE8"][(x / 36) % 3 | 0]; c.beginPath(); c.arc(x, y0 + 30 + Math.sin(x * 0.05) * 8, 6, 0, Math.PI * 2); c.fill(); }
  // O PAPAI NOEL atrás (grande, ao fundo, cortado pelo topo da foto): veludo vinho, barba enorme, bochechas, olhos gelados
  const nx = x0 + w * 0.6, ny = y0 + 120;
  c.fillStyle = "#7E1620"; c.beginPath(); c.ellipse(nx, ny + 260, 175, 240, 0, 0, Math.PI * 2); c.fill(); // corpo
  c.fillStyle = "#F4F1EA"; c.fillRect(nx - 22, ny + 100, 44, 320); // faixa de pelo
  c.fillStyle = "#F2C4A8"; c.beginPath(); c.arc(nx, ny, 74, 0, Math.PI * 2); c.fill(); // rosto
  c.fillStyle = "#7E1620"; c.beginPath(); c.moveTo(nx - 82, ny - 30); c.quadraticCurveTo(nx - 10, ny - 190, nx + 120, ny - 150); c.quadraticCurveTo(nx + 40, ny - 110, nx + 82, ny - 30); c.fill(); // gorro
  c.fillStyle = "#F4F1EA"; c.beginPath(); c.ellipse(nx, ny - 36, 90, 24, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(nx + 120, ny - 150, 20, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#F4F1EA"; c.beginPath(); c.moveTo(nx - 80, ny + 4); c.quadraticCurveTo(nx - 110, ny + 150, nx, ny + 230); c.quadraticCurveTo(nx + 110, ny + 150, nx + 80, ny + 4); c.quadraticCurveTo(nx, ny + 60, nx - 80, ny + 4); c.fill(); // barba
  c.beginPath(); c.ellipse(nx - 26, ny + 22, 30, 12, -0.3, 0, Math.PI * 2); c.ellipse(nx + 26, ny + 22, 30, 12, 0.3, 0, Math.PI * 2); c.fill(); // bigode
  c.fillStyle = "#E8505B"; c.beginPath(); c.arc(nx - 44, ny + 6, 15, 0, Math.PI * 2); c.arc(nx + 44, ny + 6, 15, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#E8899A"; c.beginPath(); c.arc(nx, ny + 4, 12, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#F4F1EA"; c.fillRect(nx - 50, ny - 26, 34, 9); c.fillRect(nx + 16, ny - 26, 34, 9); // sobrancelhas
  for (const l of [-1, 1]) { // os olhos: dois pontinhos gelados que brilham na foto
    const g2 = c.createRadialGradient(nx + l * 28, ny - 8, 0, nx + l * 28, ny - 8, 22); g2.addColorStop(0, "rgba(207,233,255,1)"); g2.addColorStop(0.35, "rgba(207,233,255,0.9)"); g2.addColorStop(1, "rgba(207,233,255,0)");
    c.fillStyle = g2; c.fillRect(nx + l * 28 - 24, ny - 32, 48, 48);
  }
  // luva branca no ombro da vó
  c.fillStyle = "#F7F5EF"; c.beginPath(); c.ellipse(x0 + w * 0.42, y0 + h * 0.55, 34, 24, -0.4, 0, Math.PI * 2); c.fill();
  // A VÓ JOVEM (cabelo preto em coque, vestido roxo, xale dourado) à esquerda
  const vx = x0 + w * 0.3, vy = y0 + h * 0.42;
  c.fillStyle = "#5E4B6B"; c.beginPath(); c.ellipse(vx, vy + 190, 95, 170, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#D9A441"; c.beginPath(); c.ellipse(vx, vy + 92, 102, 44, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#D9A47E"; c.beginPath(); c.arc(vx, vy, 58, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#2A1D15"; c.beginPath(); c.arc(vx, vy - 18, 62, Math.PI, 0); c.fill(); c.beginPath(); c.arc(vx, vy - 76, 26, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#2A1D15"; c.beginPath(); c.arc(vx - 20, vy + 2, 7, 0, Math.PI * 2); c.arc(vx + 20, vy + 2, 7, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "#8A3A3A"; c.lineWidth = 4; c.beginPath(); c.arc(vx, vy + 22, 16, 0.2, Math.PI - 0.2); c.stroke(); // sorriso
  // O BETO, 8 anos (camisa listrada azul, cabelo castanho), na frente da vó
  const bx = x0 + w * 0.47, by = y0 + h * 0.6;
  c.fillStyle = "#3A6FB0"; c.beginPath(); c.ellipse(bx, by + 120, 62, 100, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#F1E3C6"; for (let i = 0; i < 5; i++) c.fillRect(bx - 60, by + 60 + i * 26, 120, 8);
  c.fillStyle = "#C99272"; c.beginPath(); c.arc(bx, by, 48, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#4A2E1E"; c.beginPath(); c.arc(bx, by - 14, 50, Math.PI, 0); c.fill();
  c.fillStyle = "#2A1D15"; c.beginPath(); c.arc(bx - 16, by + 2, 6, 0, Math.PI * 2); c.arc(bx + 16, by + 2, 6, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "#8A3A3A"; c.lineWidth = 4; c.beginPath(); c.arc(bx, by + 18, 13, 0.2, Math.PI - 0.2); c.stroke();
  // cor de foto velha: amarelado, cantos queimados, vinco
  c.fillStyle = "rgba(200,150,70,0.22)"; c.fillRect(x0, y0, w, h);
  const v = c.createRadialGradient(W / 2, H / 2, h * 0.3, W / 2, H / 2, w * 0.7); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(60,30,10,0.55)"); c.fillStyle = v; c.fillRect(x0, y0, w, h);
  c.strokeStyle = "rgba(255,250,235,0.5)"; c.lineWidth = 3; c.beginPath(); c.moveTo(x0 + w * 0.15, y0); c.lineTo(x0 + w * 0.25, y0 + h); c.stroke();
  pontilhado(c, W, 1500, "rgba(60,40,20,0.12)", 2);
  // os olhos dele brilham por cima do amarelado
  for (const l of [-1, 1]) { c.fillStyle = "rgba(225,242,255,0.95)"; c.beginPath(); c.arc(nx + l * 28, ny - 8, 7, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = "#2A2A4A"; c.font = "italic 30px 'Comic Sans MS', cursive"; c.fillText("Natal 1979 — Cida e Betinho", x0 + 10, H - 22);
}
export const Foto1979 = ({ p, r, w = 0.15 }: { p: V3; r?: V3; w?: number }) => {
  const tx = useCanvas(768, 560, desenhaFoto1979, "foto-1979");
  return <Quadro p={p} r={r} w={w} h={(w * 560) / 768} tx={tx} />;
};

// ---------- a cama alta ----------
const Painel = ({ w, tx, depth }: { w: number; tx: THREE.Texture; depth: THREE.Material }) => (
  <mesh position={[0, -ALT_BARRA / 2, 0]} customDepthMaterial={depth}>
    <planeGeometry args={[w, ALT_BARRA]} />
    <meshToonMaterial gradientMap={GRAD} map={tx} alphaTest={0.5} side={THREE.DoubleSide} />
  </mesh>
);
/** Cama de casal alta da vó. `levanta`: [qual pedaço da barra do lado da porta (0 pé · 1 meio · 2 cabeceira), ângulo em rad] (alguém levantou a colcha). */
export const CamaAlta = ({ levanta }: { levanta?: [number, number] }) => {
  const barra = X.barra(), madeira = T.madeira();
  const depth = React.useMemo(() => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: barra, alphaTest: 0.5 }), [barra]);
  const seg = (XS[1] - XS[0]) / 3;
  return (
    <group>
      {/* cabeceira na parede x = 2,3 (até o chão) e pés torneados */}
      <Caixa p={[2.26, 0.75, 0]} s={[0.06, 1.5, 1.5]} cor="#4A2E1C" />
      <mesh position={[2.26, 1.5, 0]} rotation={[0, Math.PI / 2, 0]}><circleGeometry args={[0.75, 32, 0, Math.PI]} /><M cor="#4A2E1C" map={madeira} lado={THREE.DoubleSide} /></mesh>
      <Quadro p={[2.225, 1.05, 0]} r={[0, -Math.PI / 2, 0]} w={1.3} h={0.7} tx={madeira} />
      {[-0.74, 0.74].map((z) => <group key={"c" + z}><Cil p={[2.24, 0.78, z]} r1={0.045} h={1.56} cor="#3A2418" /><Bola p={[2.24, 1.6, z]} r={0.06} cor="#3A2418" /></group>)}
      {[-0.72, 0.72].map((z) => <group key={"p" + z}>
        <Cil p={[0.46, 0.4, z]} r1={0.04} r2={0.032} h={0.8} cor="#3A2418" />
        {[0.12, 0.3, 0.55].map((y) => <Bola key={y} p={[0.46, y, z]} r={0.05} s={[1, 0.6, 1]} cor="#4A2E1C" />)}
        <Bola p={[0.46, 0.84, z]} r={0.06} cor="#3A2418" />
      </group>)}
      {/* estrado: travessas, ripas e o fundo do colchão listrado com molas aparecendo */}
      {[-0.7, 0.7].map((z) => <Caixa key={"t" + z} p={[1.35, 0.4, z]} s={[1.8, 0.1, 0.04]} cor="#3A2418" />)}
      <Caixa p={[0.49, 0.4, 0]} s={[0.04, 0.1, 1.4]} cor="#3A2418" />
      {[...Array(10)].map((_, i) => <Caixa key={"r" + i} p={[0.6 + i * 0.17, BASE - 0.015, 0]} r={[0, 0, (rnd(i) - 0.5) * 0.04]} s={[0.075, 0.02, 1.38]} cor={i === 6 ? "#4A2E1C" : "#6A4A2C"} />)}
      <Quadro p={[1.35, BASE - 0.002, 0]} r={[Math.PI / 2, 0, 0]} w={1.8} h={1.38} tx={X.colchao()} />
      {[[0.93, 0.3], [1.28, -0.35], [1.6, 0.1], [1.94, -0.2]].map(([x, z], i) => <Mola key={i} p={[x, BASE - 0.002, z]} caida={i === 1 ? 0.09 : 0.03} />)}
      {/* teia no canto do pé com a travessa */}
      <mesh position={[0.52, BASE - 0.13, -0.67]} rotation={[0, 0, Math.PI]} userData={{ sem: true, sombra: true }}><planeGeometry args={[0.24, 0.24]} /><meshBasicMaterial map={X.teia()} transparent depthWrite={false} side={THREE.DoubleSide} /></mesh>
      <mesh position={[2.18, BASE - 0.12, 0.66]} rotation={[0, Math.PI / 2, Math.PI]} userData={{ sem: true, sombra: true }}><planeGeometry args={[0.2, 0.2]} /><meshBasicMaterial map={X.teia()} transparent depthWrite={false} side={THREE.DoubleSide} /></mesh>
      {/* colchão, colcha por cima, travesseiros */}
      <Caixa p={[1.36, BASE + 0.12, 0]} s={[1.8, 0.24, 1.36]} cor="#EFE6D2" />
      <Caixa p={[1.34, TOPO - 0.005, 0]} s={[1.82, 0.02, 1.43]} cor="#EFE6D2" />
      <Quadro p={[1.32, TOPO + 0.006, 0]} r={[-Math.PI / 2, 0, 0]} w={1.66} h={1.42} tx={T.colcha()} />
      {[-0.34, 0.34].map((z) => <Bola key={z} p={[2.0, TOPO + 0.1, z]} r={0.3} cor="#F4F1EA" s={[0.5, 0.3, 0.95]} />)}
      <Caixa p={[1.95, TOPO + 0.04, 0]} s={[0.12, 0.06, 1.4]} cor="#C9B48A" />
      {/* a barra de crochê com furinhos, pendurada nos três lados até 14 cm do chão */}
      {[0, 1, 2].map((i) => { const ang = levanta && levanta[0] === i ? levanta[1] : 0.02 * Math.sin(i * 3);
        return <group key={"bz" + i} position={[XS[0] + seg * (i + 0.5), TOPO, -ZS]} rotation={[ang, 0, 0]}><Painel w={seg} tx={barra} depth={depth} /></group>; })}
      {[0, 1, 2].map((i) => <group key={"bp" + i} position={[XS[0] + seg * (i + 0.5), TOPO, ZS]} rotation={[-0.02 * Math.sin(i), 0, 0]}><Painel w={seg} tx={barra} depth={depth} /></group>)}
      {[-1, 1].map((l) => <group key={"bf" + l} position={[XS[0] - 0.005, TOPO, l * ZS / 2]} rotation={[0, Math.PI / 2, 0]}><Painel w={ZS} tx={barra} depth={depth} /></group>)}
      {/* crucifixo na parede e terço pendurado no pé da cabeceira */}
      <group position={[2.28, 2.05, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <Caixa p={[0, 0, 0]} s={[0.05, 0.32, 0.02]} cor="#3A2418" /><Caixa p={[0, 0.06, 0]} s={[0.2, 0.05, 0.02]} cor="#3A2418" />
      </group>
      {[...Array(16)].map((_, i) => { const a = (i / 15) * Math.PI; return <Bola key={"t" + i} p={[2.18, 1.45 - Math.sin(a) * 0.2, -0.74 + Math.cos(a) * 0.1]} r={0.012} cor="#8E2A33" />; })}
      <Caixa p={[2.18, 1.2, -0.74]} s={[0.006, 0.05, 0.03]} cor="#C9A14A" />
    </group>
  );
};
/** Mola de colchão escapando pelo estrado (espiral de anéis). */
const Mola = ({ p, caida }: { p: V3; caida: number }) => (
  <group position={p}>
    {[...Array(6)].map((_, i) => <mesh key={i} position={[Math.sin(i) * 0.004, -i * (caida / 5), 0]} rotation={[Math.PI / 2 + 0.15, 0, 0]}><torusGeometry args={[0.028 - i * 0.002, 0.0025, 5, 16]} /><M cor="#8A8A8E" /></mesh>)}
  </group>
);

// ---------- o que mora debaixo da cama ----------
/** Mala, caixas de sapato, sacola de presentes, novelo, meia, penico, chinelo, sapato, bolas de poeira, névoa rasteira e a faixa de luar. */
export const DebaixoCama = ({ t = 0, lata = true }: { t?: number; lata?: boolean }) => {
  const nevoa = X.nevoa(), luar = X.luar();
  return (
    <group>
      {/* mala velha de couro com cinta e fecho, deitada do lado da janela */}
      <group position={[0.98, 0, 0.36]} rotation={[0, 1.35, 0]}>
        <Caixa p={[0, 0.08, 0]} s={[0.32, 0.16, 0.55]} cor="#6A3E22" />
        <Caixa p={[0, 0.162, 0]} s={[0.33, 0.006, 0.56]} cor="#4A2A18" />
        {[-0.15, 0.15].map((z) => <Caixa key={z} p={[0, 0.08, z]} s={[0.335, 0.165, 0.03]} cor="#3A2214" />)}
        <Caixa p={[-0.165, 0.1, 0]} s={[0.01, 0.03, 0.08]} cor="#C9A14A" />
        <Caixa p={[-0.17, 0.12, 0]} s={[0.02, 0.012, 0.12]} cor="#2A1A10" />
      </group>
      {/* caixas de sapato (uma com a tampa torta) */}
      <group position={[0.72, 0, -0.42]} rotation={[0, -0.3, 0]}>
        <Caixa p={[0, 0.055, 0]} s={[0.32, 0.11, 0.19]} cor="#C9B48A" />
        <Caixa p={[0.02, 0.118, 0.01]} r={[0, 0.12, 0.05]} s={[0.33, 0.02, 0.2]} cor="#B8322B" />
        <Caixa p={[-0.02, 0.17, 0]} r={[0, 0.2, 0]} s={[0.3, 0.09, 0.18]} cor="#E8E2D2" />
        <Caixa p={[-0.02, 0.218, 0]} r={[0, 0.2, 0]} s={[0.31, 0.012, 0.19]} cor="#3E5A86" />
      </group>
      {/* sacola de presentes vermelha com laço dourado e papel de seda */}
      <group position={[0.66, 0, 0.45]} rotation={[0, 0.5, 0.08]}>
        <Caixa p={[0, 0.11, 0]} s={[0.2, 0.22, 0.09]} cor="#C8302C" />
        {[-1, 1].map((l) => <mesh key={l} position={[l * 0.05, 0.24, 0]}><torusGeometry args={[0.035, 0.004, 6, 14, Math.PI]} /><M cor="#D8A531" /></mesh>)}
        <Bola p={[0, 0.235, 0]} r={0.06} s={[1.4, 0.6, 0.7]} cor="#F2E8CF" />
        <Caixa p={[0, 0.12, 0.047]} s={[0.022, 0.2, 0.004]} cor="#D8A531" />
      </group>
      {/* novelo de lã com o fio solto */}
      <Bola p={[1.3, 0.045, -0.62]} r={0.045} cor="#D9A441" />
      {[...Array(6)].map((_, i) => <mesh key={i} position={[1.3, 0.045, -0.62]} rotation={[i * 0.5, i * 1.1, 0]}><torusGeometry args={[0.046, 0.003, 4, 20]} /><M cor="#B8862E" /></mesh>)}
      <mesh position={[1.22, 0.003, -0.5]} rotation={[-Math.PI / 2, 0, 0.7]}><torusGeometry args={[0.09, 0.0025, 4, 20, 2.2]} /><M cor="#D9A441" /></mesh>
      {/* meia perdida (listrada) */}
      <group position={[1.05, 0.012, 0.05]} rotation={[0, 0.9, 0]}>
        <Caixa p={[0, 0, 0]} s={[0.05, 0.02, 0.16]} cor="#E8E2D2" />
        {[-0.05, 0, 0.05].map((z) => <Caixa key={z} p={[0, 0.001, z]} s={[0.052, 0.02, 0.015]} cor="#3E5A86" />)}
        <Caixa p={[0, 0, 0.09]} r={[0, 0.6, 0]} s={[0.05, 0.02, 0.07]} cor="#B8322B" />
      </group>
      {/* penico esmaltado branco com borda azul */}
      <group position={[0.62, 0, -0.05]}>
        <Cil p={[0, 0.07, 0]} r1={0.11} r2={0.09} h={0.14} cor="#EDEAE3" />
        <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.112, 0.01, 6, 24]} /><M cor="#2E4E8A" /></mesh>
        <mesh position={[0.12, 0.085, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.035, 0.008, 6, 14, Math.PI]} /><M cor="#EDEAE3" /></mesh>
        <Bola p={[-0.05, 0.11, 0.08]} r={0.012} cor="#3A3A3A" />
      </group>
      {/* chinelo virado e um pé de sapato social velho */}
      <group position={[1.4, 0.012, -0.1]} rotation={[0, -0.8, 0]}>
        <Caixa p={[0, 0, 0]} s={[0.1, 0.02, 0.25]} cor="#7A4E2D" />
        <mesh position={[0, 0.01, 0.04]}><torusGeometry args={[0.05, 0.012, 6, 14, Math.PI]} /><M cor="#5A3A24" /></mesh>
      </group>
      <group position={[1.35, 0, 0.3]} rotation={[0, 2.4, 0]}>
        <Bola p={[0, 0.04, 0.03]} r={0.05} s={[0.9, 0.8, 2.2]} cor="#2A1A14" />
        <Caixa p={[0, 0.008, 0.03]} s={[0.09, 0.016, 0.24]} cor="#141012" />
        <Caixa p={[0, 0.03, -0.09]} s={[0.07, 0.05, 0.04]} cor="#141012" />
      </group>
      {/* a lata de biscoito (fechada, entre as mãos do Léo) */}
      {lata && <Lata p={[0.97, 0, -0.45]} ry={0.4} />}
      {/* bolas de poeira e fiapos no taco */}
      {[...Array(14)].map((_, i) => <Bola key={"p" + i} p={[0.55 + rnd(i) * 1.6, 0.01, -0.68 + rnd(i + 20) * 1.3]} r={0.008 + rnd(i + 3) * 0.012} s={[1.3, 0.4, 1]} cor="#9A948A" />)}
      {/* faixa de luar gelado entrando pelo vão do lado da porta + névoa rasteira */}
      <mesh position={[1.05, 0.004, -0.42]} rotation={[-Math.PI / 2, 0, 0.12]} userData={{ sem: true, sombra: true }}><planeGeometry args={[0.55, 0.6]} /><meshBasicMaterial map={luar} transparent opacity={0.22} depthWrite={false} toneMapped={false} /></mesh>
      {[0, 1, 2].map((i) => <mesh key={"n" + i} position={[0.2 + i * 0.7, 0.025 + i * 0.012, -1.35 + Math.sin(t * 0.3 + i) * 0.05]} rotation={[-Math.PI / 2, 0, i]} userData={{ sem: true, sombra: true }}><planeGeometry args={[2.0, 1.1]} /><meshBasicMaterial map={nevoa} transparent opacity={0.3} depthWrite={false} /></mesh>)}
      {/* poeira no ar, acesa pelo luar */}
      {[...Array(30)].map((_, i) => <Brilho key={"a" + i} p={[0.7 + rnd(i + 40) * 0.9, 0.03 + ((rnd(i + 41) * 0.3 + t * 0.01 * (1 + rnd(i))) % 0.3), -0.95 + rnd(i + 42) * 0.45]} s={[0.0012, 0.0012, 0.0012]} cor="#DDEBFA" opac={0.6} />)}
    </group>
  );
};
export const LuzDebaixo = () => (<>
  {/* claridade fria que escapa pelo vão e um resto quente da vela pelos furinhos do crochê (nada verde) */}
  <pointLight position={[1.0, 0.06, -1.65]} intensity={0.5} color="#AFC8EA" decay={2} distance={2.4} />
  <pointLight position={[1.9, 0.25, -1.0]} intensity={0.2} color="#FFB060" decay={2} distance={1.6} />
</>);

// ---------- o quarto da vó cheio (Parte 3) ----------
const Santo = (c: CanvasRenderingContext2D) => {
  const g = c.createRadialGradient(128, 110, 10, 128, 110, 180); g.addColorStop(0, "#F2D9A0"); g.addColorStop(1, "#8A5A30"); c.fillStyle = g; c.fillRect(0, 0, 256, 342);
  c.fillStyle = "#F2D27A"; c.beginPath(); c.arc(128, 95, 52, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#2E4E8A"; c.beginPath(); c.moveTo(128, 120); c.lineTo(50, 342); c.lineTo(206, 342); c.fill();
  c.fillStyle = "#E8E2D2"; c.beginPath(); c.moveTo(128, 140); c.lineTo(95, 342); c.lineTo(161, 342); c.fill();
  c.fillStyle = "#D9A47E"; c.beginPath(); c.arc(128, 100, 30, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#4A2E1E"; c.beginPath(); c.arc(128, 92, 32, Math.PI, 0); c.fill();
  c.strokeStyle = "#C9A14A"; c.lineWidth = 8; c.strokeRect(4, 4, 248, 334);
};
const Calendario1979 = (c: CanvasRenderingContext2D) => {
  c.fillStyle = "#E3D9BE"; c.fillRect(0, 0, 256, 362);
  c.fillStyle = "#9A6A5A"; c.fillRect(0, 0, 256, 120); // gravura desbotada
  c.fillStyle = "#C9B48A"; c.beginPath(); c.moveTo(40, 110); c.lineTo(128, 30); c.lineTo(216, 110); c.fill();
  c.fillStyle = "#6A4A3A"; c.font = "bold 30px serif"; c.textAlign = "center"; c.fillText("DEZEMBRO 1979", 128, 152);
  c.font = "18px serif"; c.fillStyle = "#5A4A3A"; for (let i = 0; i < 31; i++) c.fillText(String(i + 1), 30 + (i % 7) * 33, 186 + Math.floor(i / 7) * 34);
  c.strokeStyle = "#7A2A2A"; c.lineWidth = 3; c.beginPath(); c.arc(30 + 2 * 33, 186 + 3 * 34 - 6, 15, 0, Math.PI * 2); c.stroke(); // o dia 24 circulado
  for (let i = 0; i < 20; i++) { c.fillStyle = `rgba(150,110,50,${0.08 + rnd(i) * 0.12})`; c.beginPath(); c.arc(rnd(i + 1) * 256, rnd(i + 7) * 362, 20 + rnd(i) * 40, 0, Math.PI * 2); c.fill(); }
};
const radioFrente = (c: CanvasRenderingContext2D) => {
  c.fillStyle = "#6A3E22"; c.fillRect(0, 0, 256, 160);
  c.fillStyle = "#C9B48A"; c.fillRect(14, 14, 130, 132); c.strokeStyle = "#6A3E22"; c.lineWidth = 4; for (let x = 22; x < 140; x += 12) { c.beginPath(); c.moveTo(x, 14); c.lineTo(x, 146); c.stroke(); }
  c.fillStyle = "#E8DCB0"; c.fillRect(156, 20, 88, 50); c.fillStyle = "#3A2418"; c.font = "11px sans-serif"; c.fillText("55  70  90  120  160", 158, 50); c.fillStyle = "#B8322B"; c.fillRect(196, 26, 3, 38);
};

export const ExtrasVo = ({ t = 0 }: { t?: number }) => {
  const radio = useCanvas(256, 160, radioFrente, "radio-frente");
  return (
    <group>
      {/* criado-mudo: terço, caixa de remédios com cartela e a bengala encostada */}
      <group position={[2.0, 0.64, -1.12]}>
        {[...Array(12)].map((_, i) => { const a = (i / 12) * Math.PI * 2; return <Bola key={i} p={[-0.12 + Math.cos(a) * 0.04, 0.008, 0.09 + Math.sin(a) * 0.03]} r={0.008} cor="#5A3A6A" />; })}
        <Caixa p={[-0.13, 0.025, 0.14]} r={[0, 0.4, 0]} s={[0.08, 0.05, 0.05]} cor="#F2F0EA" />
        <Caixa p={[-0.13, 0.03, 0.14]} r={[0, 0.4, 0]} s={[0.081, 0.012, 0.051]} cor="#2E6EB0" />
        <Caixa p={[0.12, 0.004, 0.15]} r={[0, -0.3, 0]} s={[0.07, 0.006, 0.04]} cor="#C9C9CF" />
      </group>
      <group position={[1.7, 0, -1.4]} rotation={[0.18, 0, -0.1]}>
        <Cil p={[0, 0.45, 0]} r1={0.012} h={0.9} cor="#3A2418" />
        <mesh position={[0.05, 0.9, 0]}><torusGeometry args={[0.05, 0.013, 6, 14, Math.PI]} /><M cor="#3A2418" /></mesh>
      </group>
      {/* quadro de santo em cima do criado-mudo */}
      <Quadrinho p={[2.29, 1.45, -1.12]} r={[0, -Math.PI / 2, 0]} w={0.26} h={0.35} chave="santo" desenho={Santo} />
      {/* cabideiro de pé com o casaco de lã e o lenço, entre a porta e o criado-mudo */}
      <group position={[1.05, 0, -1.5]}>
        <Cil p={[0, 0.85, 0]} r1={0.022} h={1.7} cor="#3A2418" />
        {[0, 2.1, 4.2].map((a) => <Caixa key={a} p={[Math.cos(a) * 0.14, 0.03, Math.sin(a) * 0.14]} r={[0, -a, 0]} s={[0.3, 0.025, 0.04]} cor="#3A2418" />)}
        {[0, 1.6, 3.2, 4.8].map((a) => <Caixa key={"g" + a} p={[Math.cos(a) * 0.07, 1.62, Math.sin(a) * 0.07]} r={[0, -a, 0.6]} s={[0.12, 0.02, 0.02]} cor="#3A2418" />)}
        <group position={[0.02, 1.3, 0.1]}>
          <Bola p={[0, 0, 0]} r={0.2} s={[0.9, 1.6, 0.45]} cor="#4A5A4A" />
          <Caixa p={[0, -0.2, 0.06]} s={[0.012, 0.35, 0.012]} cor="#2A3A2A" />
          {[0.05, -0.1, -0.25].map((y) => <Bola key={y} p={[0.02, y, 0.09]} r={0.012} cor="#C9B48A" />)}
        </group>
        <Caixa p={[-0.08, 1.42, 0.02]} r={[0, 0, 0.1]} s={[0.06, 0.5, 0.02]} cor="#8E2A33" />
      </group>
      {/* tapete redondo de crochê do lado da cama (pé) e os chinelos da vó */}
      <mesh position={[1.05, 0.008, 1.15]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[0.38, 40]} /><meshToonMaterial gradientMap={GRAD} map={X.tapeteCroche()} alphaTest={0.4} /></mesh>
      {[-1, 1].map((l) => <group key={l} position={[0.95 + l * 0.08, 0.012, 1.05]} rotation={[0, 0.2 * l + 2.9, 0]}>
        <Caixa p={[0, 0, 0]} s={[0.09, 0.02, 0.24]} cor="#7A4E2D" />
        <mesh position={[0, 0.01, 0.04]}><torusGeometry args={[0.045, 0.012, 6, 14, Math.PI]} /><M cor="#5A3A24" /></mesh>
      </group>)}
      {/* máquina de costura de pedal (mesa, pedal de ferro, cabeçote preto) no canto da janela */}
      <group position={[1.95, 0, 1.55]} rotation={[0, -Math.PI / 2, 0]}>
        <Caixa p={[0, 0.76, 0]} s={[0.9, 0.04, 0.45]} cor="#5A3A24" />
        <Caixa p={[0.3, 0.6, 0]} s={[0.25, 0.28, 0.42]} cor="#4A2E1C" />
        {[-1, 1].map((l) => <group key={l} position={[l * 0.38, 0, 0]}>
          <Caixa p={[0, 0.38, 0]} s={[0.04, 0.72, 0.38]} cor="#1E1E22" />
          {[0.15, 0.4].map((y) => <mesh key={y} position={[l * 0.021, y + 0.1, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.09, 0.012, 6, 16]} /><M cor="#2A2A2E" /></mesh>)}
        </group>)}
        <Caixa p={[0, 0.08, 0.02]} r={[0.2, 0, 0]} s={[0.55, 0.02, 0.26]} cor="#2A2A2E" />
        <mesh position={[-0.36, 0.3, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.2, 0.015, 6, 24]} /><M cor="#2A2A2E" /></mesh>
        <group position={[-0.05, 0.78, 0]}>
          <Caixa p={[0.12, 0.13, 0]} s={[0.1, 0.26, 0.12]} cor="#141012" />
          <Caixa p={[-0.06, 0.24, 0]} s={[0.42, 0.08, 0.11]} cor="#141012" />
          <Caixa p={[-0.24, 0.16, 0]} s={[0.07, 0.16, 0.1]} cor="#141012" />
          <Caixa p={[-0.06, 0.24, 0.056]} s={[0.3, 0.025, 0.004]} cor="#C9A14A" />
          <Cil p={[0.2, 0.2, 0]} r={[Math.PI / 2, 0, 0]} r1={0.06} h={0.03} cor="#2A2A2E" />
          <Cil p={[-0.02, 0.3, 0]} r1={0.016} h={0.04} cor="#E8E2D2" />
          <Caixa p={[-0.25, 0.03, 0.12]} r={[0, 0.3, 0]} s={[0.22, 0.004, 0.14]} cor="#B65A4E" />
        </group>
      </group>
      {/* cesto de vime com novelos e agulhas de tricô */}
      <group position={[1.25, 0, 1.95]}>
        <Cil p={[0, 0.13, 0]} r1={0.2} r2={0.16} h={0.26} cor="#B08A5A" />
        {[0.05, 0.12, 0.19].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.165 + y * 0.15, 0.008, 4, 24]} /><M cor="#8A6A44" /></mesh>)}
        {[[-0.07, 0.04, "#B65A4E"], [0.07, 0.02, "#D9A441"], [0, -0.08, "#5E7A9A"], [0.02, 0.09, "#EFE6D2"]].map(([x, z, cor], i) => <Bola key={i} p={[x as number, 0.27, z as number]} r={0.07} cor={cor as string} />)}
        {[-1, 1].map((l) => <Cil key={l} p={[l * 0.03, 0.38, 0]} r={[0, 0, l * 0.4]} r1={0.005} h={0.32} cor="#C9C9CF" />)}
      </group>
      {/* rádio antigo de madeira e santinhos numa prateleira em cima da máquina */}
      <Caixa p={[2.2, 1.45, 1.5]} s={[0.2, 0.03, 0.7]} cor="#4A2E1C" />
      <group position={[2.2, 1.465, 1.35]} rotation={[0, -Math.PI / 2, 0]}>
        <Caixa p={[0, 0.1, 0]} s={[0.32, 0.2, 0.13]} cor="#6A3E22" />
        <Quadro p={[0, 0.1, 0.066]} w={0.31} h={0.19} tx={radio} />
        {[-0.08, 0.1].map((x) => <Cil key={x} p={[x + 0.02, 0.04, 0.07]} r={[Math.PI / 2, 0, 0]} r1={0.018} h={0.02} cor="#C9A14A" />)}
        <Cil p={[0.12, 0.3, -0.02]} r={[0, 0, -0.5]} r1={0.003} h={0.25} cor="#9A9AA0" />
      </group>
      {[0, 1, 2].map((i) => <Caixa key={"s" + i} p={[2.26, 1.53, 1.62 + i * 0.08]} r={[0.1 * (i - 1), 0, 0]} s={[0.005, 0.11, 0.07]} cor={["#E8D9B0", "#C9D9E8", "#F2D0D0"][i]} />)}
      {/* calendário de dezembro de 1979, desbotado, na parede da máquina */}
      <Quadrinho p={[2.29, 1.85, 1.25]} r={[0, -Math.PI / 2, 0]} w={0.24} h={0.34} chave="calendario-1979" desenho={Calendario1979} />
      {/* santinhos presos na moldura do espelho da cômoda */}
      {[0, 1, 2].map((i) => <Caixa key={"e" + i} p={[-1.83, 1.25 + i * 0.22, -0.25 + (i - 1) * 0.3]} r={[0.15 * (i - 1), 0, 0]} s={[0.005, 0.1, 0.065]} cor={["#F2E2B0", "#D0E0F2", "#F2D0E0"][i]} />)}
      {/* ventilador de pé desligado, virado para a cama */}
      <group position={[-0.9, 0, 2.0]} rotation={[0, 2.6, 0]}>
        <Cil p={[0, 0.02, 0]} r1={0.16} h={0.04} cor="#D8D2C2" />
        <Cil p={[0, 0.6, 0]} r1={0.018} h={1.15} cor="#BDB7A8" />
        <group position={[0, 1.2, 0.05]} rotation={[-0.15, 0, 0]}>
          <Cil p={[0, 0, -0.08]} r={[Math.PI / 2, 0, 0]} r1={0.06} h={0.12} cor="#D8D2C2" />
          {[0, 2.1, 4.2].map((a) => <Bola key={a} p={[Math.cos(a + t) * 0.09, Math.sin(a + t) * 0.09, 0]} r={0.07} s={[1, 0.45, 0.12]} cor="#3E7AA0" />)}
          {[...Array(8)].map((_, i) => <mesh key={i} position={[0, 0, 0.02]} rotation={[0, (i / 8) * Math.PI, 0]}><torusGeometry args={[0.19, 0.003, 4, 30]} /><M cor="#BDB7A8" /></mesh>)}
          <mesh position={[0, 0, 0.02]}><torusGeometry args={[0.19, 0.006, 4, 30]} /><M cor="#BDB7A8" /></mesh>
        </group>
      </group>
      {/* cortina de florzinha, presa dos lados da janela */}
      {[-1, 1].map((l) => <group key={l} position={[0.3 + l * 0.68, 0, 2.25]}>
        <Quadro p={[0, 1.4, 0]} r={[0, Math.PI, 0]} w={0.32} h={1.6} tx={X.cortina()} />
        <Caixa p={[0, 1.2, -0.01]} s={[0.34, 0.04, 0.02]} cor="#B65A4E" />
      </group>)}
      <Cil p={[0.3, 2.22, 2.24]} r={[0, 0, Math.PI / 2]} r1={0.012} h={1.8} cor="#C9A14A" />
      {/* teia no canto do forro */}
      <mesh position={[2.2, 2.6, -1.65]} rotation={[0, -Math.PI / 4, Math.PI]} userData={{ sem: true, sombra: true }}><planeGeometry args={[0.35, 0.35]} /><meshBasicMaterial map={X.teia()} transparent depthWrite={false} side={THREE.DoubleSide} /></mesh>
    </group>
  );
};

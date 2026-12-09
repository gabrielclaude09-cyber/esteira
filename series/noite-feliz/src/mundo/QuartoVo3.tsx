// Parte 3 (Noite Feliz): o quarto da vó cheio e a visão de DEBAIXO DA CAMA. Mesmo sistema de coordenadas de Casa.tsx.
// Use junto com <QuartoVo parte3 />: a cama baixa da Parte 2 sai e entra a CamaAlta (mesma pegada: x 0,46…2,3 · z −0,72…0,72),
// com o colchão mais alto (base em 0,44 m) para caber o Léo e a Nina deitados embaixo.
// Debaixo da cama: o Léo deitado de barriga, perto da barra do lado da porta (−z), a ~0,4 m da lente. Olho em OLHO_CAMA, olhando para −z.
// Geografia (decupagem ep03): à esquerda do Léo, ao alcance da mão (~0,6 m), a tralha (caixas, lata, mala); à direita, a Nina deitada, rosto a ~1,0 m.
// A barra da colcha de crochê (com furinhos) vai de 0,685 m até 0,35 m: o vão de 35 cm mostra o quarto até a porta (decisão do produtor, 09/12:
// com 14 cm o estrado tomava o quadro e a ação virava uma faixa fina).
import React from "react";
import * as THREE from "three";
import { Bola, Caixa, Cil, GRAD, Quadro, rnd, useCanvas } from "./pecas";
import { tex, pontilhado } from "./acabamento";
import { Brilho, M, Quadrinho, T } from "./Casa";

type V3 = [number, number, number];

export const OLHO_CAMA: V3 = [1.12, 0.125, -0.3];
const BASE = 0.44; // base do colchão
const TOPO = 0.685; // topo da colcha
const BARRA = 0.35; // barra da colcha (o vão embaixo)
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
/** Dentro da lata: forro de papel, a foto de 1979 e o bilhete dobrado (letra da vó). */
const ConteudoLata = ({ h, r }: { h: number; r: number }) => {
  const bilhete = useCanvas(512, 360, desenhaBilhete, "bilhete-1979");
  return (
    <group position={[0, h * 0.75, 0]}>
      <Cil p={[0, 0.002, 0]} r1={r * 0.97} h={0.004} cor="#C9B48A" />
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
  // cor de foto velha: amarelado e cantos queimados
  c.fillStyle = "rgba(200,150,70,0.22)"; c.fillRect(x0, y0, w, h);
  const v = c.createRadialGradient(W / 2, H / 2, h * 0.3, W / 2, H / 2, w * 0.7); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(60,30,10,0.55)"); c.fillStyle = v; c.fillRect(x0, y0, w, h);
  pontilhado(c, W, 1500, "rgba(60,40,20,0.12)", 2);
  // os olhos dele brilham por cima do amarelado
  for (const l of [-1, 1]) { c.fillStyle = "rgba(225,242,255,0.95)"; c.beginPath(); c.arc(nx + l * 28, ny - 8, 7, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = "#EDE6D3"; c.fillRect(0, y0 + h, W, H - y0 - h); // a borda de baixo limpa, só a legenda
  c.fillStyle = "#2A2A4A"; c.font = "italic 30px 'Comic Sans MS', cursive"; c.fillText("Natal 1979 — Cida e Betinho", x0 + 10, H - 22);
}
/** O bilhete da vó em close (insert do Ato 7): letra grande e inclinada, de ler em 1 s. */
function desenhaBilheteGrande(c: CanvasRenderingContext2D) {
  const W = 1024, H = 720;
  c.fillStyle = "#EADFC0"; c.fillRect(0, 0, W, H);
  c.strokeStyle = "rgba(110,130,175,0.35)"; c.lineWidth = 3; for (let y = 150; y < H; y += 118) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  c.fillStyle = "rgba(120,90,40,0.18)"; c.fillRect(W / 2 - 4, 0, 8, H); // dobra
  for (let i = 0; i < 10; i++) { c.fillStyle = `rgba(150,105,45,${0.06 + rnd(i) * 0.08})`; c.beginPath(); c.arc(rnd(i + 3) * W, rnd(i + 9) * H, 30 + rnd(i + 5) * 60, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = "#16205A"; c.textBaseline = "alphabetic";
  const linhas: [string, number, number][] = [["Querido Papai Noel,", 50, 128], ["pode levar o Beto.", 90, 246], ["Mas devolve no", 50, 364], ["ano que vem.", 90, 482], ["— Cida, 1979", 470, 640]];
  linhas.forEach(([l, x, y], i) => { c.save(); c.translate(x, y); c.rotate(-0.025 + (i % 2) * 0.015); c.font = `italic bold ${i === 4 ? 78 : 92}px 'FreeSerif', 'DejaVu Serif', serif`; c.fillText(l, 0, 0); c.restore(); });
}
export const BilheteGrande = ({ p, r, w = 0.17 }: { p: V3; r?: V3; w?: number }) => {
  const tx = useCanvas(1024, 720, desenhaBilheteGrande, "bilhete-1979-grande");
  return <mesh position={p} rotation={r}><planeGeometry args={[w, (w * 720) / 1024]} /><meshBasicMaterial map={tx} color="#E8E2D6" toneMapped={false} side={THREE.DoubleSide} /></mesh>;
};
/** Faixa de luz gelada (#CFE9FF) no chão, entrando pelo vão da colcha. */
export const FaixaFria = ({ p, ry = 0, s = [0.6, 0.8], opac = 0.5 }: { p: V3; ry?: number; s?: [number, number]; opac?: number }) => (
  <mesh position={p} rotation={[-Math.PI / 2, 0, ry]} userData={{ sem: true, sombra: true }}><planeGeometry args={s} /><meshBasicMaterial map={X.luar()} transparent opacity={opac} depthWrite={false} toneMapped={false} /></mesh>
);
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
export const CamaAlta = ({ levanta, desce = 0 }: { levanta?: [number, number]; /** o estrado cede (m) quando alguém senta na cama */ desce?: number }) => {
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
      <group position={[0, -desce, 0]}>
      {/* estrado: travessas, ripas e o fundo do colchão listrado com molas aparecendo */}
      {[-0.7, 0.7].map((z) => <Caixa key={"t" + z} p={[1.35, 0.4, z]} s={[1.8, 0.1, 0.04]} cor="#3A2418" />)}
      <Caixa p={[0.49, 0.4, 0]} s={[0.04, 0.1, 1.4]} cor="#3A2418" />
      {[...Array(10)].map((_, i) => <Caixa key={"r" + i} p={[0.6 + i * 0.17, BASE - 0.015, 0]} r={[0, 0, (rnd(i) - 0.5) * 0.04]} s={[0.075, 0.02, 1.38]} cor={i === 6 ? "#4A2E1C" : "#6A4A2C"} />)}
      <Quadro p={[1.35, BASE - 0.002, 0]} r={[Math.PI / 2, 0, 0]} w={1.8} h={1.38} tx={X.colchao()} />
      {[[0.855, 0.3], [1.195, -0.35], [1.535, 0.1], [1.875, -0.2]].map(([x, z], i) => <Mola key={i} p={[x, BASE - 0.002, z]} caida={i === 1 ? 0.09 : 0.03} />)}
      {/* teia no canto do pé com a travessa */}
      <mesh position={[0.52, BASE - 0.13, -0.67]} rotation={[0, 0, Math.PI]} userData={{ sem: true, sombra: true }}><planeGeometry args={[0.24, 0.24]} /><meshBasicMaterial map={X.teia()} transparent depthWrite={false} side={THREE.DoubleSide} /></mesh>
      <mesh position={[2.18, BASE - 0.12, 0.66]} rotation={[0, Math.PI / 2, Math.PI]} userData={{ sem: true, sombra: true }}><planeGeometry args={[0.2, 0.2]} /><meshBasicMaterial map={X.teia()} transparent depthWrite={false} side={THREE.DoubleSide} /></mesh>
      </group>
      {/* colchão, colcha por cima, travesseiros */}
      <Caixa p={[1.36, BASE + 0.12, 0]} s={[1.8, 0.24, 1.36]} cor="#EFE6D2" />
      <Caixa p={[1.34, TOPO - 0.005, 0]} s={[1.82, 0.02, 1.43]} cor="#EFE6D2" />
      <Quadro p={[1.32, TOPO + 0.006, 0]} r={[-Math.PI / 2, 0, 0]} w={1.66} h={1.42} tx={T.colcha()} />
      {[-0.34, 0.34].map((z) => <Bola key={z} p={[2.0, TOPO + 0.1, z]} r={0.3} cor="#F4F1EA" s={[0.5, 0.3, 0.95]} />)}
      <Caixa p={[1.95, TOPO + 0.04, 0]} s={[0.12, 0.06, 1.4]} cor="#C9B48A" />
      {/* a barra de crochê com furinhos, pendurada nos três lados até 35 cm do chão */}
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
/** Mola de colchão escapando entre as ripas: espiral de arame escuro presa no fundo do colchão (placa de fixação em cima). */
const Mola = ({ p, caida }: { p: V3; caida: number }) => {
  const geo = React.useMemo(() => {
    const pts = [...Array(61)].map((_, i) => { const u = i / 60, a = u * Math.PI * 10, r = 0.026 - u * 0.007; return new THREE.Vector3(Math.cos(a) * r, -u * caida, Math.sin(a) * r); });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.0022, 5);
  }, [caida]);
  return (
    <group position={p}>
      <Caixa p={[0, -0.002, 0]} s={[0.06, 0.004, 0.06]} cor="#3A3A40" />
      <mesh geometry={geo}><M cor="#4E4E56" /></mesh>
    </group>
  );
};

// ---------- o que mora debaixo da cama ----------
/** Mala, caixas de sapato, sacola de presentes, novelo, meia, penico, chinelo, sapato, guarda-chuva, jornal, pião, bolas de poeira, névoa rasteira e a faixa de luar.
 *  A tralha fica à ESQUERDA do Léo, perto do pé da cama, ao alcance da mão: a mala (mais à frente), a lata e as caixas (mais atrás). */
export const DebaixoCama = ({ t = 0, lata = true }: { t?: number; lata?: boolean }) => {
  const nevoa = X.nevoa(), luar = X.luar();
  return (
    <group>
      {/* mala velha de couro com cinta e fecho, à esquerda do Léo, deitada ao comprido (paralela a ele), a mais perto da porta */}
      <group position={[0.64, 0, -0.33]} rotation={[0, 0.06, 0]}>
        <Caixa p={[0, 0.08, 0]} s={[0.32, 0.16, 0.55]} cor="#6A3E22" />
        <Caixa p={[0, 0.162, 0]} s={[0.33, 0.006, 0.56]} cor="#4A2A18" />
        {[-0.15, 0.15].map((z) => <Caixa key={z} p={[0, 0.08, z]} s={[0.335, 0.165, 0.03]} cor="#3A2214" />)}
        <Caixa p={[-0.165, 0.1, 0]} s={[0.01, 0.03, 0.08]} cor="#C9A14A" />
        <Caixa p={[-0.17, 0.12, 0]} s={[0.02, 0.012, 0.12]} cor="#2A1A10" />
      </group>
      {/* caixas de sapato (uma com a tampa torta), à esquerda do Léo, encostadas na barra da janela */}
      <group position={[0.58, 0, 0.2]} rotation={[0, 1.37, 0]}>
        <Caixa p={[0, 0.055, 0]} s={[0.32, 0.11, 0.19]} cor="#C9B48A" />
        <Caixa p={[0.02, 0.118, 0.01]} r={[0, 0.12, 0.05]} s={[0.33, 0.02, 0.2]} cor="#B8322B" />
        <Caixa p={[-0.02, 0.17, 0]} r={[0, 0.2, 0]} s={[0.3, 0.09, 0.18]} cor="#E8E2D2" />
        <Caixa p={[-0.02, 0.218, 0]} r={[0, 0.2, 0]} s={[0.31, 0.012, 0.19]} cor="#3E5A86" />
      </group>
      {/* sacola de presentes vermelha com laço dourado e papel de seda */}
      <group position={[1.98, 0, -0.6]} rotation={[0, 0.5, 0.08]}>
        <Caixa p={[0, 0.11, 0]} s={[0.2, 0.22, 0.09]} cor="#C8302C" />
        {[-1, 1].map((l) => <mesh key={l} position={[l * 0.05, 0.24, 0]}><torusGeometry args={[0.035, 0.004, 6, 14, Math.PI]} /><M cor="#D8A531" /></mesh>)}
        <Bola p={[0, 0.235, 0]} r={0.06} s={[1.4, 0.6, 0.7]} cor="#F2E8CF" />
        <Caixa p={[0, 0.12, 0.047]} s={[0.022, 0.2, 0.004]} cor="#D8A531" />
      </group>
      {/* novelo de lã com o fio solto */}
      <Bola p={[0.9, 0.045, -0.62]} r={0.045} cor="#D9A441" />
      {[...Array(6)].map((_, i) => <mesh key={i} position={[0.9, 0.045, -0.62]} rotation={[i * 0.5, i * 1.1, 0]}><torusGeometry args={[0.046, 0.003, 4, 20]} /><M cor="#B8862E" /></mesh>)}
      <mesh position={[0.84, 0.003, -0.48]} rotation={[-Math.PI / 2, 0, 0.7]}><torusGeometry args={[0.09, 0.0025, 4, 20, 2.2]} /><M cor="#D9A441" /></mesh>
      {/* meia perdida (listrada) */}
      <group position={[1.05, 0.012, 0.05]} rotation={[0, 0.9, 0]}>
        <Caixa p={[0, 0, 0]} s={[0.05, 0.02, 0.16]} cor="#E8E2D2" />
        {[-0.05, 0, 0.05].map((z) => <Caixa key={z} p={[0, 0.001, z]} s={[0.052, 0.02, 0.015]} cor="#3E5A86" />)}
        <Caixa p={[0, 0, 0.09]} r={[0, 0.6, 0]} s={[0.05, 0.02, 0.07]} cor="#B8322B" />
      </group>
      {/* penico esmaltado branco com borda azul */}
      <group position={[1.62, 0, -0.64]}>
        <Cil p={[0, 0.07, 0]} r1={0.11} r2={0.09} h={0.14} cor="#EDEAE3" />
        <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.112, 0.01, 6, 24]} /><M cor="#2E4E8A" /></mesh>
        <mesh position={[0.12, 0.085, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.035, 0.008, 6, 14, Math.PI]} /><M cor="#EDEAE3" /></mesh>
        <Bola p={[-0.05, 0.11, 0.08]} r={0.012} cor="#3A3A3A" />
      </group>
      {/* chinelo virado e um pé de sapato social velho */}
      <group position={[1.45, 0.012, 0.3]} rotation={[0, -0.8, 0]}>
        <Caixa p={[0, 0, 0]} s={[0.1, 0.02, 0.25]} cor="#7A4E2D" />
        <mesh position={[0, 0.01, 0.04]}><torusGeometry args={[0.05, 0.012, 6, 14, Math.PI]} /><M cor="#5A3A24" /></mesh>
      </group>
      <group position={[1.72, 0, 0.12]} rotation={[0, 2.4, 0]}>
        <Bola p={[0, 0.04, 0.03]} r={0.05} s={[0.9, 0.8, 2.2]} cor="#2A1A14" />
        <Caixa p={[0, 0.008, 0.03]} s={[0.09, 0.016, 0.24]} cor="#141012" />
        <Caixa p={[0, 0.03, -0.09]} s={[0.07, 0.05, 0.04]} cor="#141012" />
      </group>
      {/* guarda-chuva preto fechado, jornal velho dobrado e um pião de madeira */}
      <group position={[1.6, 0.02, 0.05]} rotation={[Math.PI / 2, 0, 0.12]}>
        <Cil p={[0, 0, 0]} r1={0.022} r2={0.008} h={0.7} cor="#16161C" />
        <Cil p={[0, 0.4, 0]} r1={0.006} h={0.1} cor="#9A9AA0" />
        <mesh position={[0.03, -0.37, 0]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.03, 0.008, 6, 14, Math.PI]} /><M cor="#4A2E1C" /></mesh>
      </group>
      <group position={[1.58, 0.003, -0.22]} rotation={[0, 0.35, 0]}>
        <Caixa p={[0, 0, 0]} s={[0.28, 0.005, 0.2]} cor="#D8CFB4" />
        {[-0.06, 0, 0.06].map((z) => <Caixa key={z} p={[0.02, 0.003, z]} s={[0.2, 0.002, 0.012]} cor="#5A5448" />)}
        <Caixa p={[-0.08, 0.003, -0.03]} s={[0.07, 0.002, 0.09]} cor="#7A7266" />
      </group>
      <group position={[1.42, 0.028, -0.18]} rotation={[0.2, 0, 1.25]}>
        <Cil p={[0, 0, 0]} r1={0.035} r2={0.004} h={0.055} cor="#B8322B" />
        <Cil p={[0, 0.034, 0]} r1={0.006} h={0.018} cor="#E8D9B0" />
        <mesh position={[0, 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.026, 0.004, 5, 16]} /><M cor="#D9A441" /></mesh>
      </group>
      {/* embaixo da cama, na frente: livros velhos, carrinho de lata, bola de Natal caída, caixa de Natal e um par de sapatos de adulto */}
      <group position={[0.82, 0, 0.3]} rotation={[0, 0.3, 0]}>
        {["#5A2E2A", "#2E4A6A", "#6A5A2A", "#3A2A4A"].map((c, i) => <Caixa key={i} p={[0, 0.018 + i * 0.033, 0]} r={[0, i * 0.15, 0]} s={[0.17, 0.03, 0.23]} cor={c} />)}
      </group>
      <group position={[1.6, 0, -0.66]} rotation={[0, -0.9, 0]}>
        <Caixa p={[0, 0.04, 0]} s={[0.16, 0.05, 0.08]} cor="#B8322B" /><Caixa p={[0.01, 0.075, 0]} s={[0.08, 0.03, 0.07]} cor="#C9D9E8" />
        {[-0.05, 0.05].map((x) => <Cil key={x} p={[x, 0.018, 0.045]} r={[Math.PI / 2, 0, 0]} r1={0.018} h={0.01} cor="#1A1A1E" />)}
        {[-0.05, 0.05].map((x) => <Cil key={"b" + x} p={[x, 0.018, -0.045]} r={[Math.PI / 2, 0, 0]} r1={0.018} h={0.01} cor="#1A1A1E" />)}
      </group>
      <Bola p={[0.84, 0.04, -0.66]} r={0.04} cor="#C8302C" />
      <Cil p={[0.84, 0.085, -0.66]} r1={0.008} h={0.014} cor="#C9A14A" />
      <group position={[0.66, 0, 0.55]} rotation={[0, 0.2, 0]}>
        <Caixa p={[0, 0.09, 0]} s={[0.3, 0.18, 0.3]} cor="#1F5E3B" />
        <Caixa p={[0, 0.09, 0]} s={[0.04, 0.185, 0.305]} cor="#D8A531" /><Caixa p={[0, 0.09, 0]} s={[0.305, 0.185, 0.04]} cor="#D8A531" />
      </group>
      {[-1, 1].map((l) => <group key={"sa" + l} position={[0.95 + l * 0.06, 0, 0.25]} rotation={[0, 0.3, 0]}>
        <Bola p={[0, 0.04, 0.02]} r={0.05} s={[0.85, 0.8, 2.1]} cor="#2A1A14" /><Caixa p={[0, 0.008, 0.02]} s={[0.09, 0.016, 0.24]} cor="#141012" />
      </group>)}
      {/* a lata de biscoito (fechada), em cima da mala, encostada nas caixas */}
      {lata && <Lata p={[0.66, 0.165, -0.38]} ry={0.4} />}
      {/* bolas de poeira e fiapos no taco (rente ao chão) */}
      {[...Array(14)].map((_, i) => <Bola key={"p" + i} p={[1.0 + rnd(i) * 1.1, 0.004, -0.66 + rnd(i + 20) * 0.3]} r={0.006 + rnd(i + 3) * 0.008} s={[1.3, 0.35, 1]} cor="#7A746A" />)}
      {/* faixa de luar gelado entrando pelo vão do lado da porta + névoa rasteira (só debaixo da cama) */}
      <mesh position={[1.05, 0.004, -0.42]} rotation={[-Math.PI / 2, 0, 0.12]} userData={{ sem: true, sombra: true }}><planeGeometry args={[0.55, 0.6]} /><meshBasicMaterial map={luar} transparent opacity={0.22} depthWrite={false} toneMapped={false} /></mesh>
      {[0, 1].map((i) => <mesh key={"n" + i} position={[1.0 + i * 0.7, 0.02 + i * 0.01, -0.2 + i * 0.3 + Math.sin(t * 0.3 + i) * 0.03]} rotation={[-Math.PI / 2, 0, i]} userData={{ sem: true, sombra: true }}><planeGeometry args={[0.9, 0.8]} /><meshBasicMaterial map={nevoa} transparent opacity={0.18} depthWrite={false} /></mesh>)}
      {/* poeira no ar, acesa pelo luar */}
      {[...Array(30)].map((_, i) => <Brilho key={"a" + i} p={[0.9 + rnd(i + 40) * 0.7, 0.03 + ((rnd(i + 41) * 0.3 + t * 0.01 * (1 + rnd(i))) % 0.3), -1.0 + rnd(i + 42) * 0.25]} s={[0.0012, 0.0012, 0.0012]} cor="#DDEBFA" opac={0.6} />)}
    </group>
  );
};
export const LuzDebaixo = () => (<>
  {/* claridade fria que escapa pelo vão e um resto quente da vela pelos furinhos do crochê (nada verde) */}
  <pointLight position={[1.0, 0.06, -1.65]} intensity={0.16} color="#CFE9FF" decay={2} distance={2.4} />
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

/** A fita vermelha caída no chão, perto da porta (grande, para ler no celular): laço e duas pontas compridas. */
const FitaChao = () => (
  <group position={[0.3, 0.006, -1.4]} rotation={[0, 0.5, 0]}>
    {[1, -1].map((l) => <mesh key={l} position={[l * 0.06, 0.01, 0]} rotation={[-Math.PI / 2, 0, l * 0.35]} scale={[1.5, 0.85, 1]}><torusGeometry args={[0.04, 0.011, 6, 18]} /><M cor="#C8302C" /></mesh>)}
    <Caixa p={[0, 0.012, 0]} s={[0.04, 0.02, 0.035]} cor="#B8202A" />
    {[[1, 0.42, 0.25], [-1, 0.34, -0.35]].map(([l, comp, giro]) => <group key={l} position={[0, 0.003, 0.01]} rotation={[0, giro, 0]}>
      <Caixa p={[l * 0.02, 0, comp / 2]} r={[0, l * 0.12, 0]} s={[0.045, 0.004, comp]} cor="#C8302C" />
      <Caixa p={[l * 0.06, 0, comp + 0.03]} r={[0, l * 0.5, 0]} s={[0.045, 0.004, 0.08]} cor="#B8202A" />
    </group>)}
  </group>
);
const SagradoCoracao = (c: CanvasRenderingContext2D) => {
  c.fillStyle = "#6A3A2A"; c.fillRect(0, 0, 256, 295); c.fillStyle = "#E8C98A"; c.fillRect(14, 14, 228, 267);
  const g = c.createRadialGradient(128, 150, 10, 128, 150, 130); g.addColorStop(0, "#F2E2B0"); g.addColorStop(1, "#B88A50"); c.fillStyle = g; c.fillRect(20, 20, 216, 255);
  c.fillStyle = "#8E2A33"; c.beginPath(); c.moveTo(128, 120); c.lineTo(60, 275); c.lineTo(196, 275); c.fill();
  c.fillStyle = "#D9A47E"; c.beginPath(); c.arc(128, 95, 34, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#4A2E1E"; c.beginPath(); c.arc(128, 86, 36, Math.PI, 0); c.fill(); c.fillRect(92, 86, 14, 50); c.fillRect(150, 86, 14, 50);
  c.strokeStyle = "#F2D27A"; c.lineWidth = 5; c.beginPath(); c.arc(128, 90, 50, 0, Math.PI * 2); c.stroke();
  c.fillStyle = "#D8202A"; c.beginPath(); c.arc(120, 190, 12, 0, Math.PI * 2); c.arc(136, 190, 12, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(108, 195); c.lineTo(128, 220); c.lineTo(148, 195); c.fill();
  c.fillStyle = "#F2C45A"; c.fillRect(124, 160, 8, 18);
};
const fotoAntiga = (c: CanvasRenderingContext2D) => {
  c.fillStyle = "#3A2418"; c.fillRect(0, 0, 256, 330); c.fillStyle = "#C9B896"; c.beginPath(); c.ellipse(128, 165, 108, 150, 0, 0, Math.PI * 2); c.fill();
  for (const [x, cor] of [[95, "#2A2A2A"], [160, "#4A3A3A"]] as const) { c.fillStyle = cor; c.beginPath(); c.ellipse(x, 250, 42, 80, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = "#B8A080"; c.beginPath(); c.arc(x, 145, 26, 0, Math.PI * 2); c.fill(); c.fillStyle = "#2A1D15"; c.beginPath(); c.arc(x, 135, 27, Math.PI, 0); c.fill(); c.fillStyle = cor; }
  c.fillStyle = "rgba(120,80,30,0.25)"; c.fillRect(0, 0, 256, 330);
};
const prato = (i: number) => (c: CanvasRenderingContext2D) => {
  c.fillStyle = "#F2EEE4"; c.fillRect(0, 0, 256, 256); c.strokeStyle = "#2E4E8A"; c.lineWidth = 14; c.beginPath(); c.arc(128, 128, 112, 0, Math.PI * 2); c.stroke();
  c.lineWidth = 4; c.beginPath(); c.arc(128, 128, 88, 0, Math.PI * 2); c.stroke();
  c.fillStyle = "#2E4E8A"; for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; c.beginPath(); c.ellipse(128 + Math.cos(a) * 45, 128 + Math.sin(a) * 45, 18, 9, a, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = i ? "#B8322B" : "#D9A441"; c.beginPath(); c.arc(128, 128, 22, 0, Math.PI * 2); c.fill();
};
const relogio = (c: CanvasRenderingContext2D) => {
  c.fillStyle = "#4A2E1C"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#EFE6D2"; c.beginPath(); c.arc(128, 128, 104, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#2A1D15"; c.font = "bold 26px serif"; c.textAlign = "center"; c.textBaseline = "middle";
  for (let h = 1; h <= 12; h++) { const a = (h / 12) * Math.PI * 2 - Math.PI / 2; c.fillText(String(h), 128 + Math.cos(a) * 82, 128 + Math.sin(a) * 82); }
  c.strokeStyle = "#141012"; c.lineCap = "round"; // parado em 11h20
  c.lineWidth = 8; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.cos((11.33 / 12) * Math.PI * 2 - Math.PI / 2) * 50, 128 + Math.sin((11.33 / 12) * Math.PI * 2 - Math.PI / 2) * 50); c.stroke();
  c.lineWidth = 5; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.cos((20 / 60) * Math.PI * 2 - Math.PI / 2) * 76, 128 + Math.sin((20 / 60) * Math.PI * 2 - Math.PI / 2) * 76); c.stroke();
};

export const ExtrasVo = ({ t = 0, fita = 0 }: { t?: number; fita?: number }) => {
  const radio = useCanvas(256, 160, radioFrente, "radio-frente");
  return (
    <group>
      {/* chão do quarto entre a cama e a porta, nos lados (o meio fica livre para os pés): livros, sapatos do vô, bola de Natal, caixa de costura, tomada com fio */}
      <group position={[0.35, 0, -1.0]} rotation={[0, 0.5, 0]}>
        {["#6A2E2A", "#2E4A6A", "#8A6A3A"].map((c, i) => <Caixa key={i} p={[0, 0.025 + i * 0.045, 0]} r={[0, i * 0.2, 0]} s={[0.2, 0.04, 0.27]} cor={c} />)}
      </group>
      {[-1, 1].map((l) => <group key={"sv" + l} position={[0.62 + l * 0.07, 0, -1.02]} rotation={[0, -0.25, 0]}>
        <Bola p={[0, 0.045, 0.02]} r={0.055} s={[0.9, 0.85, 2.2]} cor="#1E1612" /><Caixa p={[0, 0.01, 0.02]} s={[0.1, 0.02, 0.27]} cor="#0E0B0A" />
      </group>)}
      <Bola p={[0.88, 0.045, -0.92]} r={0.045} cor="#C9A14A" /><Cil p={[0.88, 0.095, -0.92]} r1={0.009} h={0.015} cor="#9A9AA0" />
      <group position={[1.62, 0, -0.95]} rotation={[0, -0.3, 0]}>
        <Caixa p={[0, 0.06, 0]} s={[0.26, 0.12, 0.18]} cor="#B65A4E" /><Caixa p={[0, 0.125, 0]} s={[0.27, 0.012, 0.19]} cor="#8E3A30" />
        {[[-0.07, "#D9A441"], [0.0, "#EFE6D2"], [0.07, "#5E7A9A"]].map(([x, c], i) => <Bola key={i} p={[x as number, 0.15, 0.02]} r={0.028} cor={c as string} />)}
      </group>
      <Caixa p={[1.4, 0.24, -1.735]} s={[0.08, 0.11, 0.01]} cor="#EDEAE3" />
      <Caixa p={[1.4, 0.13, -1.72]} s={[0.008, 0.2, 0.008]} cor="#1E1E22" />
      <Caixa p={[1.62, 0.006, -1.6]} r={[0, 0.6, 0]} s={[0.55, 0.008, 0.008]} cor="#1E1E22" />
      {/* rente à parede da porta (o que se vê pelo vão de 35 cm): cesto de roupa, presente, vaso de comigo-ninguém-pode, revistas, vassoura, moringa, pantufas, santinho e pano no prego */}
      <Cil p={[2.1, 0.16, -1.55]} r1={0.14} r2={0.12} h={0.32} cor="#A9845A" /><Bola p={[2.1, 0.31, -1.55]} r={0.12} s={[1, 0.35, 1]} cor="#E8DCC8" />
      <group position={[1.82, 0, -1.62]} rotation={[0, 0.3, 0]}>
        <Caixa p={[0, 0.065, 0]} s={[0.13, 0.13, 0.13]} cor="#B8322B" /><Caixa p={[0, 0.065, 0]} s={[0.025, 0.132, 0.132]} cor="#D8A531" /><Caixa p={[0, 0.065, 0]} s={[0.132, 0.132, 0.025]} cor="#D8A531" />
      </group>
      <group position={[0.98, 0, -1.6]}>
        <Cil p={[0, 0.09, 0]} r1={0.09} r2={0.07} h={0.18} cor="#A0522D" />
        {[...Array(6)].map((_, i) => { const a = (i / 6) * Math.PI * 2; return <group key={i} position={[Math.cos(a) * 0.06, 0.3 + rnd(i + 60) * 0.1, Math.sin(a) * 0.06]} rotation={[Math.sin(a) * 0.4, -a, -Math.cos(a) * 0.4]}><Bola p={[0, 0, 0]} r={0.05} s={[0.6, 2.4, 0.25]} cor={i % 2 ? "#3E6A3A" : "#5E8A4A"} /></group>; })}
      </group>
      <group position={[1.22, 0, -1.6]} rotation={[0, 0.2, 0]}>
        {["#C9B48A", "#5E7A9A", "#B65A4E"].map((c, i) => <Caixa key={i} p={[0.01 * i, 0.008 + i * 0.016, 0]} r={[0, i * 0.25, 0]} s={[0.2, 0.014, 0.27]} cor={c} />)}
      </group>
      <group position={[0.62, 0, -1.68]} rotation={[0.18, 0, -0.08]}>
        <Cil p={[0, 0.65, 0]} r1={0.012} h={1.1} cor="#8A6A3A" /><Caixa p={[0, 0.08, 0]} s={[0.22, 0.16, 0.05]} cor="#C9A46A" />
      </group>
      <Bola p={[2.12, 0.07, -0.82]} r={0.07} s={[1, 1.1, 1]} cor="#9A5A3A" /><Cil p={[2.12, 0.16, -0.82]} r1={0.025} h={0.06} cor="#8A4A2A" />
      {[-1, 1].map((l) => <Bola key={"pa" + l} p={[1.8 + l * 0.05, 0.022, -0.84]} r={0.05} s={[0.75, 0.45, 1.7]} cor="#C98A9A" />)}
      <Quadrinho p={[1.15, 0.62, -1.735]} w={0.16} h={0.21} chave="santo" desenho={Santo} />
      <Caixa p={[0.78, 0.52, -1.735]} s={[0.14, 0.2, 0.006]} cor="#EFE6D2" /><Caixa p={[0.78, 0.47, -1.731]} s={[0.14, 0.02, 0.004]} cor="#B8322B" />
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
      {/* quadro de santo no alto, em cima do criado-mudo */}
      <Quadrinho p={[2.29, 1.9, -1.15]} r={[0, -Math.PI / 2, 0]} w={0.32} h={0.43} chave="santo" desenho={Santo} />
      {/* parede alta da porta: Sagrado Coração em cima da porta, foto oval dos pais da vó, dois pratos de parede e o relógio parado */}
      <Quadrinho p={[0, 2.45, -1.74]} w={0.26} h={0.3} chave="sagrado-coracao" desenho={SagradoCoracao} />
      <Quadrinho p={[-1.5, 2.12, -1.74]} w={0.28} h={0.36} chave="pais-da-vo" desenho={fotoAntiga} oval />
      {[0.68, 1.3].map((x, i) => <Quadrinho key={"pr" + i} p={[x, 2.18, -1.74]} w={0.24} h={0.24} chave={"prato-" + i} desenho={prato(i)} oval />)}
      <Quadrinho p={[1.85, 1.98, -1.74]} w={0.26} h={0.26} chave="relogio" desenho={relogio} oval />
      {fita >= 1 && <FitaChao />}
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
      {/* máquina de costura de pedal (mesa, pedal de ferro, cabeçote preto) na parede da janela, entre o guarda-roupa e a janela */}
      <group position={[-0.85, 0, 2.03]} rotation={[0, Math.PI, 0]}>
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
      {/* cesto de vime com novelos e agulhas de tricô, embaixo da janela */}
      <group position={[-0.2, 0, 1.98]}>
        <Cil p={[0, 0.13, 0]} r1={0.2} r2={0.16} h={0.26} cor="#B08A5A" />
        {[0.05, 0.12, 0.19].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.165 + y * 0.15, 0.008, 4, 24]} /><M cor="#8A6A44" /></mesh>)}
        {[[-0.07, 0.04, "#B65A4E"], [0.07, 0.02, "#D9A441"], [0, -0.08, "#5E7A9A"], [0.02, 0.09, "#EFE6D2"]].map(([x, z, cor], i) => <Bola key={i} p={[x as number, 0.27, z as number]} r={0.07} cor={cor as string} />)}
        {[-1, 1].map((l) => <Cil key={l} p={[l * 0.03, 0.38, 0]} r={[0, 0, l * 0.4]} r1={0.005} h={0.32} cor="#C9C9CF" />)}
      </group>
      {/* rádio antigo de madeira e santinhos numa prateleira em cima da máquina */}
      <Caixa p={[-0.85, 1.45, 2.2]} s={[0.7, 0.03, 0.2]} cor="#4A2E1C" />
      <group position={[-1.0, 1.465, 2.2]} rotation={[0, Math.PI, 0]}>
        <Caixa p={[0, 0.1, 0]} s={[0.32, 0.2, 0.13]} cor="#6A3E22" />
        <Quadro p={[0, 0.1, 0.066]} w={0.31} h={0.19} tx={radio} />
        {[-0.08, 0.1].map((x) => <Cil key={x} p={[x + 0.02, 0.04, 0.07]} r={[Math.PI / 2, 0, 0]} r1={0.018} h={0.02} cor="#C9A14A" />)}
        <Cil p={[0.12, 0.3, -0.02]} r={[0, 0, -0.5]} r1={0.003} h={0.25} cor="#9A9AA0" />
      </group>
      {[0, 1, 2].map((i) => <Caixa key={"s" + i} p={[-0.72 + i * 0.08, 1.525, 2.26]} r={[0, 0, 0.1 * (i - 1)]} s={[0.07, 0.11, 0.005]} cor={["#E8D9B0", "#C9D9E8", "#F2D0D0"][i]} />)}
      {/* calendário de dezembro de 1979, desbotado, na parede da máquina */}
      <Quadrinho p={[-0.55, 1.9, 2.29]} r={[0, Math.PI, 0]} w={0.24} h={0.34} chave="calendario-1979" desenho={Calendario1979} />
      {/* santinhos presos na moldura do espelho da cômoda */}
      {[0, 1, 2].map((i) => <Caixa key={"e" + i} p={[-1.83, 1.25 + i * 0.22, -0.25 + (i - 1) * 0.3]} r={[0.15 * (i - 1), 0, 0]} s={[0.005, 0.1, 0.065]} cor={["#F2E2B0", "#D0E0F2", "#F2D0E0"][i]} />)}
      {/* ventilador de pé desligado, no canto da janela com a cabeceira, virado para a cama */}
      <group position={[1.9, 0, 1.9]} rotation={[0, -2.6, 0]}>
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
      {/* parede entre a janela e o ventilador: foto de casamento da vó, prateleira com vaso de flor de plástico e Menino Jesus; baú de madeira e chinelão no chão */}
      <Quadrinho p={[1.45, 1.75, 2.29]} r={[0, Math.PI, 0]} w={0.36} h={0.46} chave="casamento-vo" desenho={fotoAntiga} oval />
      <Caixa p={[1.45, 1.3, 2.2]} s={[0.55, 0.03, 0.18]} cor="#4A2E1C" />
      <Cil p={[1.28, 1.39, 2.2]} r1={0.05} r2={0.04} h={0.16} cor="#2E4E8A" />
      {[0, 1, 2].map((i) => <Bola key={"fl" + i} p={[1.26 + i * 0.03, 1.52 + (i % 2) * 0.04, 2.2]} r={0.035} cor={["#C8302C", "#F2D27A", "#E8A0B0"][i]} />)}
      <Caixa p={[1.62, 1.38, 2.21]} s={[0.12, 0.14, 0.04]} cor="#E8E2D2" />
      <Bola p={[1.62, 1.39, 2.18]} r={0.03} cor="#D9A47E" />
      <group position={[1.4, 0, 1.98]}>
        <Caixa p={[0, 0.2, 0]} s={[0.7, 0.4, 0.38]} cor="#6A3E22" />
        <Caixa p={[0, 0.41, 0]} s={[0.72, 0.03, 0.4]} cor="#4A2A18" />
        {[-0.25, 0.25].map((x) => <Caixa key={x} p={[x, 0.2, -0.195]} s={[0.05, 0.4, 0.01]} cor="#C9A14A" />)}
        <Caixa p={[0, 0.3, -0.195]} s={[0.06, 0.07, 0.01]} cor="#C9A14A" />
        <Caixa p={[-0.1, 0.44, 0]} r={[0, 0.3, 0]} s={[0.36, 0.05, 0.28]} cor="#E9DDC4" />
        <Bola p={[0.2, 0.47, 0.02]} r={0.06} cor="#B65A4E" />
      </group>
      {/* teia no canto do forro */}
      <mesh position={[2.2, 2.6, -1.65]} rotation={[0, -Math.PI / 4, Math.PI]} userData={{ sem: true, sombra: true }}><planeGeometry args={[0.35, 0.35]} /><meshBasicMaterial map={X.teia()} transparent depthWrite={false} side={THREE.DoubleSide} /></mesh>
    </group>
  );
};

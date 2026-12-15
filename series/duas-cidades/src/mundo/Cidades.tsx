// As duas cidades num só sistema de coordenadas. Medidas em metros. Chão da praça em y = 0.
// Convenção da câmera: yaw positivo = esquerda; yaw 0 = olhando para −z (o penhasco). +z = o horizonte, o mar recuado.
//
// PRAÇA AFUNDADA (Cidade de Baixo): centro (0, 0, 0). Coreto em (4, 0, 6). Igreja à esquerda, fachada virada para +x, em x = −10, z 0…6.
//   Fileiras de Molhados entre z = 4 e z = 10, viradas para +z. Casas de portas abertas dos dois lados.
// ESCADARIA: pé em (−6, 0, −4), sobe reta para −z. Degrau n: topo em y = 0,17·n, centro em z = zDegrau(n) (0,25 m de fundo, 3 m de largura).
//   Corrimão de ferro à esquerda de quem sobe (x = −7,55), parede de pedra do penhasco à direita (x = −4,45). Patamar de 2 m no degrau 200.
// TOPO: degrau 300 em y = 51; o portão de ferro 1 m adiante; a Cidade de Cima atrás (praça com canteiros, prefeitura, casas de cal).
import React from "react";
import * as THREE from "three";
import { Bola, Caixa, Cil, GRAD, Quadro, rnd, useCanvas } from "./pecas";
import { Luz, tex, pontilhado } from "./acabamento";

type V3 = [number, number, number];

export const ESCADA_X = -6;
export const DEGRAU = { h: 0.17, fundo: 0.25, largura: 3 };
const BORDA = DEGRAU.largura / 2 + 0.05; // corrimão em ESCADA_X − BORDA, parede em ESCADA_X + BORDA
/** z do centro do degrau n (o patamar do 200 empurra o resto 2 m para trás). */
export const zDegrau = (n: number) => -4 - DEGRAU.fundo * (n - 0.5) - (n > 200 ? 2 : 0);
export const yDegrau = (n: number) => DEGRAU.h * n;
/** Olho do Davi em pé no degrau n (1,60 m acima do degrau). */
export const olhoNoDegrau = (n: number, x = ESCADA_X + 0.1): V3 => [x, yDegrau(n) + 1.6, zDegrau(n)];
export const Y_TOPO = yDegrau(300);
export const Z_PORTAO = zDegrau(300) - 1.1;

/** Pontos com nome para a câmera (os alvos da decupagem). */
export const ALVOS: Record<string, V3> = {
  escada_pe: [ESCADA_X, 1.2, -4], placa_300: [ESCADA_X + 1.0, 1.0, -2.6], topo_longe: [ESCADA_X, 22, -48],
  escada_sobe: [ESCADA_X, 2.2, -9], coreto: [4, 2, 6], igreja: [-10, 4, 3],
};

export const M = ({ cor, map, lado, brilho }: { cor: string; map?: THREE.Texture; lado?: THREE.Side; brilho?: number }) =>
  <meshToonMaterial gradientMap={GRAD} color={map ? "#ffffff" : cor} map={map} side={lado} emissive={cor} emissiveIntensity={brilho ?? 0} />;
export const Plano = ({ p, r, w, h, cor, map }: { p: V3; r?: V3; w: number; h: number; cor: string; map?: THREE.Texture }) => (
  <mesh position={p} rotation={r} receiveShadow><planeGeometry args={[w, h]} /><M cor={cor} map={map} /></mesh>
);
export const Bloco = ({ p, s, cor, map, r }: { p: V3; s: V3; cor: string; map?: THREE.Texture; r?: V3 }) => (
  <mesh position={p} rotation={r}><boxGeometry args={s} /><M cor={cor} map={map} /></mesh>
);

// ---------- texturas ----------
export const T = {
  lodo: () => tex("lodo-praca", (c, w) => {
    c.fillStyle = "#2A3329"; c.fillRect(0, 0, w, w);
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(${40 + rnd(i) * 30},${55 + rnd(i + 1) * 25},${42 + rnd(i + 2) * 20},0.6)`; c.beginPath(); c.ellipse(rnd(i + 3) * w, rnd(i + 4) * w, 10 + rnd(i + 5) * 30, 6 + rnd(i + 6) * 16, rnd(i + 7) * 3, 0, Math.PI * 2); c.fill(); }
    for (let i = 0; i < 12; i++) { c.fillStyle = "rgba(10,18,16,0.7)"; c.beginPath(); c.ellipse(rnd(i + 70) * w, rnd(i + 71) * w, 14 + rnd(i) * 18, 7 + rnd(i + 1) * 8, 0, 0, Math.PI * 2); c.fill(); } // poças escuras
    pontilhado(c, w, 1500, "rgba(0,0,0,0.25)", 2);
  }, [10, 10]),
  pedraMolhada: () => tex("pedra-molhada", (c, w) => {
    c.fillStyle = "#4C5551"; c.fillRect(0, 0, w, w);
    for (let y = 0; y < w; y += 32) for (let x = 0; x < w; x += 64) {
      const o = (y / 32) % 2 ? 32 : 0, n = rnd(x + y * 3);
      c.fillStyle = `rgb(${62 + n * 20},${70 + n * 18},${66 + n * 16})`; c.fillRect(x + o + 2, y + 2, 60, 28);
    }
    for (let i = 0; i < 30; i++) { c.fillStyle = "rgba(59,70,56,0.6)"; c.fillRect(rnd(i) * w, rnd(i + 1) * w, 3, 20 + rnd(i + 2) * 40); } // escorridos de lodo
    pontilhado(c, w, 900, "rgba(0,0,0,0.25)", 2);
  }, [2, 2]),
  rocha: () => tex("rocha-penhasco", (c, w) => {
    c.fillStyle = "#2E3633"; c.fillRect(0, 0, w, w);
    for (let i = 0; i < 80; i++) { c.fillStyle = `rgba(${70 + rnd(i) * 30},${78 + rnd(i + 1) * 26},${72 + rnd(i + 2) * 20},0.35)`; c.beginPath(); c.moveTo(rnd(i + 3) * w, rnd(i + 4) * w); c.lineTo(rnd(i + 5) * w, rnd(i + 6) * w); c.lineTo(rnd(i + 7) * w, rnd(i + 8) * w); c.fill(); }
    for (let i = 0; i < 10; i++) { c.strokeStyle = "rgba(10,16,14,0.35)"; c.lineWidth = 1.5; const x = rnd(i + 40) * w; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + (rnd(i + 41) - 0.5) * 30, w); c.stroke(); }
    for (let i = 0; i < 25; i++) { c.fillStyle = "rgba(27,42,34,0.55)"; c.fillRect(rnd(i + 90) * w, rnd(i + 91) * w, 4, 18 + rnd(i + 92) * 40); } // lodo escorrendo
  }, [3, 6]),
  cal: () => tex("cal-cima", (c, w) => {
    c.fillStyle = "#EDE6D6"; c.fillRect(0, 0, w, w);
    pontilhado(c, w, 800, "rgba(120,100,70,0.12)", 3);
    for (let i = 0; i < 6; i++) { c.fillStyle = "rgba(200,180,150,0.18)"; c.fillRect(0, rnd(i) * w, w, 2); }
  }, [2, 2]),
  telha: () => tex("telha-cima", (c, w) => {
    for (let y = 0; y < w; y += 24) for (let x = 0; x < w; x += 32) { const n = rnd(x * 5 + y); c.fillStyle = `rgb(${150 + n * 30},${74 + n * 14},${50 + n * 10})`; c.beginPath(); c.arc(x + 16 + ((y / 24) % 2) * 16, y + 24, 16, Math.PI, 0); c.fill(); }
  }, [3, 3]),
  tijolo: () => tex("tijolo-tampado", (c, w) => {
    c.fillStyle = "#8C4A34"; c.fillRect(0, 0, w, w);
    for (let y = 0; y < w; y += 22) for (let x = 0; x < w; x += 48) { const o = (y / 22) % 2 ? 24 : 0, n = rnd(x + y * 9); c.fillStyle = `rgb(${150 + n * 25},${78 + n * 14},${56 + n * 10})`; c.fillRect(x + o + 2, y + 2, 44, 18); c.fillRect(x + o - w + 2, y + 2, 44, 18); }
  }, [1, 1]),
  madeiraPodre: () => tex("madeira-podre", (c, w) => { c.fillStyle = "#2E2A22"; c.fillRect(0, 0, w, w); for (let x = 0; x < w; x += 24) { c.fillStyle = "rgba(0,0,0,0.5)"; c.fillRect(x, 0, 2, w); } pontilhado(c, w, 600, "rgba(59,70,56,0.6)", 3); }),
  canteiro: () => tex("canteiro-flores", (c, w) => {
    c.fillStyle = "#3F6B3A"; c.fillRect(0, 0, w, w);
    for (let i = 0; i < 160; i++) { c.fillStyle = ["#E8556B", "#F2A541", "#F7F3EA", "#E8556B"][i % 4]; c.beginPath(); c.arc(rnd(i) * w, rnd(i + 9) * w, 4 + rnd(i + 3) * 4, 0, Math.PI * 2); c.fill(); }
  }, [2, 1]),
};

// ---------- peças ----------
/** Alga pendurada: fio escuro que desce de uma borda (porta, poste, janela, parede). */
export const Alga = ({ p, comp, s = 1 }: { p: V3; comp: number; s?: number }) => (
  <group position={p}>
    <mesh position={[0, -comp / 2, 0]}><cylinderGeometry args={[0.03 * s, 0.012 * s, comp, 6]} /><M cor={rnd(p[0] * 7 + p[2]) > 0.5 ? "#1B2A22" : "#2C3A2E"} /></mesh>
    <mesh position={[0, -comp, 0]} scale={[0.04 * s, 0.07 * s, 0.03 * s]}><sphereGeometry args={[1, 8, 6]} /><M cor="#1B2A22" /></mesh>
  </group>
);
const Cortina = ({ p, w, n, comp, r = 0 }: { p: V3; w: number; n: number; comp: number; r?: number }) => (
  <group position={p} rotation={[0, r, 0]}>{[...Array(n)].map((_, i) => <Alga key={i} p={[-w / 2 + (i + 0.5) * (w / n), 0, 0.02 * Math.sin(i)]} comp={comp * (0.6 + 0.5 * rnd(i + p[0]))} />)}</group>
);
/** Placa com texto enorme e curto, pintada em madeira ou pedra. */
export const Placa = ({ p, r, texto, w = 1.1, h = 0.42, fundo = "#3A3528", cor = "#E8E0C8", fonte = 80 }: { p: V3; r?: V3; texto: string; w?: number; h?: number; fundo?: string; cor?: string; fonte?: number }) => {
  const tx = useCanvas(512, Math.round((512 * h) / w), (c) => {
    const H = Math.round((512 * h) / w);
    c.fillStyle = fundo; c.fillRect(0, 0, 512, H);
    pontilhado(c, 512, 500, "rgba(0,0,0,0.3)", 3);
    c.strokeStyle = "rgba(0,0,0,0.5)"; c.lineWidth = 10; c.strokeRect(5, 5, 502, H - 10);
    c.fillStyle = cor; c.textAlign = "center"; c.textBaseline = "middle";
    const linhas = texto.split("\n");
    c.font = `900 ${fonte}px sans-serif`;
    linhas.forEach((l, i) => c.fillText(l, 256, H / 2 + (i - (linhas.length - 1) / 2) * fonte * 1.05));
    for (let i = 0; i < 14; i++) { c.fillStyle = "rgba(59,70,56,0.55)"; c.fillRect(rnd(i) * 512, H * 0.6 + rnd(i + 1) * H * 0.4, 6, H * 0.4); } // lodo escorrendo
  }, `placa-${texto}-${fundo}-${w}-${h}`);
  return <group position={p} rotation={r}><Bloco p={[0, 0, -0.03]} s={[w + 0.06, h + 0.06, 0.05]} cor="#1E201C" /><Quadro p={[0, 0, 0.001]} w={w} h={h} tx={tx} /></group>;
};

/** Céu da madrugada: nuvens pesadas com borda iluminada, a lua atrás delas (para o lado do mar, +z),
 *  estrelas nos buracos, um clarão de relâmpago longe sobre o penhasco (−z) e a linha prateada do mar recuado no horizonte. */
/** `y`: altura do centro do céu; passe a altura do chão onde a câmera está, para o horizonte ficar sempre no olho. */
export const Ceu = ({ y = 0 }: { y?: number }) => {
  const tx = useCanvas(1024, 512, (c) => {
    const W = 1024, H = 512, MX = 0.3 * W, MY = 0.33 * H; // lua: u = 0,3 (pouco à direita do +z), 30° acima do horizonte
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#080C18"); g.addColorStop(0.28, "#141C30"); g.addColorStop(0.44, "#2A3446"); g.addColorStop(0.495, "#4A5562");
    g.addColorStop(0.505, "#1A2224"); g.addColorStop(1, "#050807");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(215,228,255,${0.25 + rnd(i + 900) * 0.65})`; const t = rnd(i + 77) > 0.93 ? 2.5 : 1.4; c.fillRect(rnd(i) * W, rnd(i + 500) * H * 0.42, t, t); }
    const halo = (x: number, y: number, r: number, cor: string) => { const h = c.createRadialGradient(x, y, 0, x, y, r); h.addColorStop(0, cor); h.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = h; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
    const puf = (x: number, y: number, r: number, cor: string, a: number) => { for (const dx of [-W, 0, W]) { const h = c.createRadialGradient(x + dx, y, 0, x + dx, y, r); h.addColorStop(0, `rgba(${cor},${a})`); h.addColorStop(0.6, `rgba(${cor},${a * 0.7})`); h.addColorStop(1, `rgba(${cor},0)`); c.fillStyle = h; c.beginPath(); c.ellipse(x + dx, y, r, r * 0.55, 0, 0, Math.PI * 2); c.fill(); } };
    halo(0.76 * W, 0.38 * H, 150, "rgba(150,135,215,0.3)"); // relâmpago preso dentro das nuvens, sobre o penhasco
    // nuvens pesadas: cada uma é um monte de bolas macias; a borda de cima pega a luz da lua (ou do clarão)
    for (let k = 0; k < 110; k++) {
      const cx = rnd(k + 30) * W, cy = H * (0.16 + rnd(k + 31) * 0.31), tam = 22 + rnd(k + 32) * 50;
      const perto = Math.max(0, 1 - Math.hypot(cx - MX, cy - MY) / 300), clarao = Math.max(0, 1 - Math.hypot(cx - 0.76 * W, cy - 0.38 * H) / 240);
      for (let j = 0; j < 6; j++) {
        const ex = cx + (rnd(k * 7 + j) - 0.5) * tam * 3, ey = cy + (rnd(k * 7 + j + 3) - 0.5) * tam * 0.5, r = tam * (0.6 + rnd(k * 7 + j + 5) * 0.7);
        puf(ex, ey - r * 0.22, r, `${Math.round(95 + 110 * perto + 50 * clarao)},${Math.round(108 + 105 * perto + 40 * clarao)},${Math.round(135 + 85 * perto + 80 * clarao)}`, 0.35 + 0.4 * perto + 0.3 * clarao);
        puf(ex, ey + r * 0.05, r * 0.92, `${Math.round(20 + 16 * clarao)},${Math.round(26 + 12 * clarao)},${Math.round(40 + 26 * clarao)}`, 0.9);
      }
    }
    // a lua por cima, com um véu de nuvem fina passando na frente
    halo(MX, MY, 190, "rgba(175,200,220,0.42)");
    c.fillStyle = "#E4E8DC"; c.beginPath(); c.arc(MX, MY, 12, 0, Math.PI * 2); c.fill();
    c.fillStyle = "rgba(160,170,160,0.35)"; [[-3, -2, 3], [3, 3, 2], [4, -4, 1.5]].forEach(([x, y, r]) => { c.beginPath(); c.arc(MX + x, MY + y, r, 0, Math.PI * 2); c.fill(); });
    puf(MX - 30, MY + 14, 60, "40,48,64", 0.55); puf(MX + 50, MY - 6, 45, "40,48,64", 0.4);
    const hz = c.createLinearGradient(0, 0.42 * H, 0, 0.5 * H); hz.addColorStop(0, "rgba(90,105,120,0)"); hz.addColorStop(1, "rgba(110,128,140,0.55)"); c.fillStyle = hz; c.fillRect(0, 0.42 * H, W, 0.08 * H); // horizonte claro para as silhuetas
    c.fillStyle = "rgba(170,205,200,0.55)"; c.fillRect(0, 0.497 * H, W, 2); // o mar, recuado quilômetros, no horizonte
    halo(MX, 0.5 * H, 90, "rgba(190,220,215,0.35)"); // reflexo da lua no mar lá longe
  }, "ceu-nuvens-lua-v4");
  return <mesh position={[0, y, 0]} userData={{ sem: true }}><sphereGeometry args={[140, 48, 24]} /><meshBasicMaterial map={tx} side={THREE.BackSide} toneMapped={false} depthWrite={false} fog={false} /></mesh>;
};

/** Névoa da cena: densa e fria embaixo, leve e morna em cima. */
/** `k` 0 = embaixo, 1 = em cima (passa aos poucos na subida). */
export const Nevoa = ({ k = 0 }: { k?: number }) => <fogExp2 attach="fog" args={[new THREE.Color("#0F181B").lerp(new THREE.Color("#2E2A34"), k), 0.028 + (0.008 - 0.028) * k]} />;
/** Névoa rasteira: lençóis claros e transparentes perto do chão. */
export const Rasteira = ({ p, w }: { p: V3; w: number }) => {
  const tx = useCanvas(128, 128, (c) => { const h = c.createRadialGradient(64, 64, 0, 64, 64, 64); h.addColorStop(0, "rgba(255,255,255,1)"); h.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = h; c.fillRect(0, 0, 128, 128); }, "nevoa-rasteira");
  return <mesh position={p} rotation={[-Math.PI / 2, 0, rnd(p[0] + p[2]) * 3]} userData={{ sem: true }}><planeGeometry args={[w, w * 0.6]} /><meshBasicMaterial map={tx} color="#9DB2AE" transparent opacity={0.22} depthWrite={false} /></mesh>;
};

// ---------- o fundo do mar exposto ----------
/** Cracas: um punhado de cones claros grudados numa superfície (normal +z local). */
export const Cracas = ({ p, r = [0, 0, 0], n = 9, s = 1 }: { p: V3; r?: V3; n?: number; s?: number }) => (
  <group position={p} rotation={r}>{[...Array(n)].map((_, i) => <mesh key={i} position={[(rnd(i + p[0] * 3) - 0.5) * 0.4 * s, (rnd(i + 7 + p[1]) - 0.5) * 0.3 * s, 0]} rotation={[Math.PI / 2, 0, 0]}>
    <coneGeometry args={[0.035 * s * (0.6 + rnd(i + 3)), 0.05 * s, 6]} /><M cor={i % 3 ? "#A9A496" : "#8E8A7E"} /></mesh>)}</group>
);
const Peixe = ({ p, ry }: { p: V3; ry: number }) => (
  <group position={p} rotation={[0, ry, Math.PI / 2 - 0.15]}>
    <Bola p={[0, 0, 0]} r={0.16} s={[0.45, 1, 2]} cor="#7C8886" />
    <mesh position={[0, 0, -0.38]} rotation={[Math.PI / 2, 0, 0]} scale={[0.25, 1, 1]}><coneGeometry args={[0.13, 0.18, 4]} /><M cor="#5E6A68" /></mesh>
    {[1, -1].map((l) => <Bola key={l} p={[l * 0.065, 0.04, 0.2]} r={0.022} cor="#0A0E0C" />)}
  </group>
);
const Estrela = ({ p, ry }: { p: V3; ry: number }) => (
  <group position={p} rotation={[0, ry, 0]}>{[0, 1, 2, 3, 4].map((i) => <Caixa key={i} p={[Math.sin((i / 5) * Math.PI * 2) * 0.09, 0.02, Math.cos((i / 5) * Math.PI * 2) * 0.09]} r={[0, (i / 5) * Math.PI * 2, 0]} s={[0.06, 0.035, 0.2]} cor="#8E4C34" />)}<Bola p={[0, 0.03, 0]} r={0.05} s={[1, 0.6, 1]} cor="#9A5838" /></group>
);
const Concha = ({ p, ry }: { p: V3; ry: number }) => (
  <group position={p} rotation={[-0.2, ry, 0]}><mesh scale={[1, 0.45, 0.8]}><sphereGeometry args={[0.07, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2]} /><M cor="#C7BDA6" /></mesh></group>
);
/** Âncora enferrujada deitada na lama, com um pedaço de corrente. */
const Ancora = ({ p, ry }: { p: V3; ry: number }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <group rotation={[-Math.PI / 2 + 0.12, 0, 0]}>
      <Cil p={[0, 0.65, 0]} r1={0.05} h={1.3} cor="#3A2A20" seg={8} />
      <mesh position={[0, 0.25, 0]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.45, 0.055, 6, 16, Math.PI]} /><M cor="#3E2A22" /></mesh>
      {[1, -1].map((l) => <mesh key={l} position={[l * 0.45, 0.25, 0]} rotation={[0, 0, l * -0.5]}><coneGeometry args={[0.1, 0.22, 4]} /><M cor="#3E2A22" /></mesh>)}
      <Caixa p={[0, 1.15, 0]} s={[0.8, 0.07, 0.07]} cor="#3A2A20" />
      <mesh position={[0, 1.38, 0]}><torusGeometry args={[0.1, 0.03, 6, 12]} /><M cor="#4A2E22" /></mesh>
    </group>
    {[...Array(7)].map((_, i) => <mesh key={i} position={[0.05 * Math.sin(i), 0.04, -1.5 - i * 0.13]} rotation={[0, 0, i % 2 ? Math.PI / 2 : 0]}><torusGeometry args={[0.06, 0.02, 5, 10]} /><M cor="#4A2E22" /></mesh>)}
    <Cracas p={[0, 0.08, -0.4]} r={[-Math.PI / 2, 0, 0]} n={6} />
  </group>
);
/** Barco de pesca encalhado, tombado de lado, com o mastro quebrado e o nome no casco. */
export const Barco = ({ p, ry, s = 1, nome }: { p: V3; ry: number; s?: number; nome?: string }) => (
  <group position={p} rotation={[0, ry, 0]} scale={s}>
    <group rotation={[0, 0, 0.42]} position={[0, 0.55, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.75]}><cylinderGeometry args={[1.1, 1.1, 5, 16, 1, true, Math.PI, Math.PI]} /><M cor="#3A2E22" map={T.madeiraPodre()} lado={THREE.DoubleSide} /></mesh>
      {[1, -1].map((l) => <mesh key={l} position={[l * 2.5, 0, 0]} rotation={[0, 0, l * Math.PI / 2]} scale={[0.75, 1, 0.75]}><coneGeometry args={[1.1, 1.2, 16, 1, true, Math.PI, Math.PI]} /><M cor="#33291F" lado={THREE.DoubleSide} /></mesh>)}
      {[-1.6, -0.5, 0.6, 1.7].map((x) => <Caixa key={x} p={[x, -0.1, 0]} s={[0.08, 0.06, 1.6]} cor="#2A2219" />)}
      <Cil p={[0.4, 1.4, 0]} r1={0.07} h={2.8} cor="#2A2219" seg={8} />
      <Cil p={[0.4, 2.9, 0.5]} r={[0.9, 0, 0]} r1={0.05} h={1.2} cor="#2A2219" seg={6} />
      <mesh position={[0.9, 1.6, 0]} rotation={[0, 0, 0.1]}><planeGeometry args={[0.9, 1.6, 1, 1]} /><M cor="#5C574A" lado={THREE.DoubleSide} /></mesh>
      {nome && <Placa p={[0, -0.35, 0.83]} r={[0.5, 0, 0]} texto={nome} w={1.5} h={0.3} fundo="#3A2E22" cor="#C9BFA8" fonte={70} />}
      <Cracas p={[-1.2, -0.7, 0.55]} r={[0.9, 0, 0]} n={10} s={1.4} />
      <Cracas p={[1.4, -0.6, 0.6]} r={[0.9, 0, 0]} n={8} s={1.2} />
      {[...Array(6)].map((_, i) => <Alga key={i} p={[-2 + i * 0.8, 0.2, 0.75]} comp={0.5 + rnd(i + 40) * 0.6} />)}
    </group>
  </group>
);
/** Costelas de uma baleia, enormes, saindo da lama (silhueta contra o céu do mar). */
const Baleia = ({ p, ry }: { p: V3; ry: number }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[...Array(8)].map((_, i) => { const r = 2.6 - Math.abs(i - 3) * 0.22; return <group key={i} position={[0, 0, i * 1.1]}>
      {[1, -1].map((l) => <mesh key={l} position={[0, 0, 0]} rotation={[0, l > 0 ? 0 : Math.PI, 0.1 * l]}><torusGeometry args={[r, 0.12, 6, 16, Math.PI * 0.5]} /><M cor="#B5B0A0" /></mesh>)}
    </group>; })}
    <Caixa p={[0, 0.15, -1.4]} s={[1.6, 0.6, 2.2]} cor="#A8A392" r={[0.1, 0.2, 0]} />
    <Cil p={[0, 0.12, 4]} r={[Math.PI / 2, 0, 0]} r1={0.16} r2={0.12} h={11} cor="#A8A392" seg={8} />
  </group>
);
/** Farol apagado na ponta, à direita, depois do lodo aberto (bíblia). */
const Farol = ({ p }: { p: V3 }) => (
  <group position={p}>
    <Cil p={[0, 1, 0]} r1={2.4} r2={2.6} h={2} cor="#2E3633" seg={10} />
    {[0, 1, 2, 3, 4].map((i) => <Cil key={i} p={[0, 3 + i * 2.2 + 1.1, 0]} r1={1.4 - (i + 1) * 0.09} r2={1.4 - i * 0.09} h={2.2} cor={i % 2 ? "#6E3A30" : "#B9B4A6"} seg={14} />)}
    <Cil p={[0, 14.6, 0]} r1={0.85} h={1.2} cor="#1A2224" seg={10} />
    <mesh position={[0, 15.6, 0]}><coneGeometry args={[1.1, 1, 10]} /><M cor="#1E2422" /></mesh>
    {[...Array(8)].map((_, i) => <Alga key={i} p={[Math.sin(i) * 1.3, 6 + rnd(i) * 6, Math.cos(i) * 1.3]} comp={1 + rnd(i + 2) * 1.5} s={1.6} />)}
  </group>
);
/** Rede de pesca rasgada pendurada (fios em canvas transparente). */
const Rede = ({ p, r, w = 1.2, h = 1.6 }: { p: V3; r?: V3; w?: number; h?: number }) => {
  const tx = useCanvas(128, 160, (c) => {
    c.strokeStyle = "#8A8672"; c.lineWidth = 2;
    for (let x = 0; x <= 128; x += 14) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 6 * Math.sin(x), 160 - rnd(x) * 50); c.stroke(); }
    for (let y = 0; y <= 160; y += 14) { c.beginPath(); c.moveTo(0, y); c.lineTo(128 - rnd(y + 3) * 40, y + 4 * Math.sin(y)); c.stroke(); }
  }, "rede-pesca");
  return <mesh position={p} rotation={r}><planeGeometry args={[w, h]} /><meshToonMaterial gradientMap={GRAD} map={tx} transparent alphaTest={0.4} side={THREE.DoubleSide} /></mesh>;
};

// ---------- Cidade de Baixo: a praça afundada ----------
const Coreto = () => (
  <group position={[4, 0, 6]}>
    <Cil p={[0, 0.3, 0]} r1={2.4} r2={2.5} h={0.6} cor="#3E4743" seg={8} />
    {[...Array(8)].map((_, i) => { const a = (i / 8) * Math.PI * 2; return <group key={i}>
      <Cil p={[Math.sin(a) * 2.2, 1.85, Math.cos(a) * 2.2]} r1={0.07} h={2.5} cor="#2A3330" seg={8} />
      <Alga p={[Math.sin(a + 0.4) * 2.3, 3.1, Math.cos(a + 0.4) * 2.3]} comp={0.8 + rnd(i) * 0.9} />
      <Alga p={[Math.sin(a + 0.2) * 2.4, 3.1, Math.cos(a + 0.2) * 2.4]} comp={0.5 + rnd(i + 5) * 0.6} />
    </group>; })}
    <mesh position={[0, 3.6, 0]}><coneGeometry args={[2.8, 1.2, 8]} /><M cor="#2F3835" map={T.madeiraPodre()} /></mesh>
    {/* estantes de partitura e cadeiras da banda, tombadas */}
    {[0, 1, 2, 3].map((i) => { const a = i * 1.4 + 0.3; return <group key={i} position={[Math.sin(a) * 1.3, 0.6, Math.cos(a) * 1.3]} rotation={[0, a, i % 2 ? 0.5 : 0]}>
      <Cil p={[0, 0.5, 0]} r1={0.02} h={1} cor="#1E2422" /><Caixa p={[0, 1.05, 0]} s={[0.4, 0.3, 0.02]} cor="#2A3330" r={[-0.4, 0, 0]} />
    </group>; })}
  </group>
);
const Igreja = () => (
  <group position={[-10, 0, 3]}>
    <Bloco p={[0, 3.5, 0]} s={[4, 7, 7]} cor="#4C5551" map={T.pedraMolhada()} />
    <mesh position={[0, 7.9, 0]} rotation={[0, 0, 0]}><coneGeometry args={[3.2, 1.8, 4]} /><M cor="#2E3633" /></mesh>
    {/* torre do sino */}
    <Bloco p={[0.6, 9, -2.6]} s={[2, 4, 2]} cor="#4C5551" map={T.pedraMolhada()} />
    <Bloco p={[1.62, 9.6, -2.6]} s={[0.05, 1.3, 1.0]} cor="#0A0E0C" />
    <mesh position={[1.4, 9.7, -2.6]}><cylinderGeometry args={[0.18, 0.42, 0.6, 16, 1, true]} /><M cor="#6E5A2E" lado={THREE.DoubleSide} /></mesh>
    <mesh position={[0.6, 11.6, -2.6]}><coneGeometry args={[1.5, 1.6, 4]} /><M cor="#2E3633" /></mesh>
    {/* porta aberta e janelas com algas */}
    <Bloco p={[2.01, 1.4, 0.5]} s={[0.04, 2.8, 1.6]} cor="#050807" />
    <Cortina p={[2.05, 2.9, 0.5]} w={1.7} n={7} comp={1.2} r={Math.PI / 2} />
    {[-2, 2.5].map((z) => <group key={z}><Bloco p={[2.01, 4.4, z]} s={[0.04, 1.6, 0.8]} cor="#0B100E" /><Cortina p={[2.05, 5.2, z]} w={0.9} n={4} comp={0.9} r={Math.PI / 2} /></group>)}
    <Placa p={[2.06, 3.3, 0.5]} r={[0, Math.PI / 2, 0]} texto="IGREJA" w={1.2} h={0.3} fonte={70} />
  </group>
);
/** Casa afundada de porta aberta: a mesa posta lá dentro, pratos de lama, algas na porta e na janela. */
const CasaBaixo = ({ p, ry, cor = "#3E4743", semente }: { p: V3; ry: number; cor?: string; semente: number }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Bloco p={[0, 2, 0]} s={[4, 4, 4]} cor={cor} map={T.pedraMolhada()} />
    <mesh position={[0, 4.6, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[3.1, 1.3, 4]} /><M cor="#2A2F2B" /></mesh>
    <Bloco p={[-0.6, 1.2, 2.01]} s={[1.1, 2.3, 0.04]} cor="#040605" />
    <Cortina p={[-0.6, 2.4, 2.05]} w={1.1} n={5} comp={1.1} />
    <Bloco p={[1.1, 2.3, 2.01]} s={[0.9, 0.9, 0.04]} cor="#070A09" />
    <Cortina p={[1.1, 2.8, 2.05]} w={0.95} n={4} comp={0.8} />
    <Alga p={[1.95, 3.9, 2.02]} comp={1.6} />
    {/* mesa posta na frente da porta */}
    <group position={[-0.6, 0, 3.2]} rotation={[0, rnd(semente) * 0.4, 0]}>
      <Caixa p={[0, 0.75, 0]} s={[1.2, 0.06, 0.8]} cor="#3A3226" />
      {[[-0.5, -0.3], [0.5, -0.3], [-0.5, 0.3], [0.5, 0.3]].map(([x, z], i) => <Cil key={i} p={[x, 0.37, z]} r1={0.03} h={0.74} cor="#2A241C" seg={6} />)}
      {[[-0.3, -0.2], [0.3, -0.2], [-0.3, 0.2], [0.3, 0.2]].map(([x, z], i) => <group key={"p" + i}><Cil p={[x, 0.79, z]} r1={0.13} r2={0.1} h={0.02} cor="#C9C4BA" /><Cil p={[x, 0.8, z]} r1={0.09} h={0.02} cor="#3B4638" /></group>)}
      {[[-0.9, 0], [0.9, 0]].map(([x], i) => <group key={"c" + i} position={[x, 0, 0]} rotation={[0, x > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
        <Caixa p={[0, 0.45, 0]} s={[0.45, 0.05, 0.45]} cor="#2E2820" /><Caixa p={[0, 0.75, -0.2]} s={[0.45, 0.6, 0.05]} cor="#2E2820" />
        {[[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].map(([a, b], j) => <Cil key={j} p={[a, 0.22, b]} r1={0.02} h={0.44} cor="#221D16" seg={5} />)}
      </group>)}
    </group>
  </group>
);
const Poste = ({ p }: { p: V3 }) => (
  <group position={p}>
    <Cil p={[0, 2, 0]} r1={0.06} r2={0.09} h={4} cor="#1E2422" seg={8} />
    <Caixa p={[0, 4.1, 0]} s={[0.35, 0.45, 0.35]} cor="#151A18" />
    <Bola p={[0, 4.1, 0]} r={0.12} cor="#1E2A26" />
    {[0, 1, 2].map((i) => <Alga key={i} p={[-0.15 + i * 0.15, 4.3, 0.18]} comp={0.9 + rnd(i + p[0]) * 1.2} />)}
  </group>
);
/** Caranguejo: corpo, patas e pinças. */
export const Caranguejo = ({ p, ry = 0 }: { p: V3; ry?: number }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Bola p={[0, 0.05, 0]} r={0.08} s={[1.3, 0.55, 1]} cor="#5A3A2A" />
    {[-1, 1].map((l) => [0, 1, 2].map((i) => <Cil key={l + "" + i} p={[l * 0.11, 0.03, -0.04 + i * 0.04]} r={[0, 0, l * 1.1]} r1={0.008} h={0.1} cor="#4A2E22" seg={4} />))}
    {[-1, 1].map((l) => <Bola key={"p" + l} p={[l * 0.07, 0.05, 0.11]} r={0.03} s={[1, 0.7, 1.3]} cor="#6A4432" />)}
  </group>
);

export const PracaBaixo = ({ semFarol = false }: { semFarol?: boolean } = {}) => (
  <group>
    <Plano p={[0, 0, 4]} r={[-Math.PI / 2, 0, 0]} w={60} h={50} cor="#2A3329" map={T.lodo()} />
    <Coreto />
    <Igreja />
    <CasaBaixo p={[-12, 0, 13]} ry={Math.PI / 2} semente={1} />
    <CasaBaixo p={[12, 0, 1]} ry={-Math.PI / 2} cor="#38413D" semente={2} />
    <CasaBaixo p={[12, 0, 9]} ry={-Math.PI / 2} cor="#424B46" semente={3} />
    <CasaBaixo p={[6, 0, -2]} ry={Math.PI} semente={4} />
    {[[-3, 0, 2], [8, 0, 3], [-4, 0, 12], [2, 0, -2.5]].map((q, i) => <Poste key={i} p={q as V3} />)}
    {[[1.2, 0, 1.5], [-2.2, 0, 3.4], [6.5, 0, 9.5], [-1, 0, 8.2], [3, 0, 11]].map((q, i) => <Caranguejo key={i} p={q as V3} ry={rnd(i) * 6} />)}
    {/* o fundo do mar à vista: barcos encalhados, âncora, costelas de baleia, o farol na ponta, peixes, estrelas e conchas */}
    <Barco p={[-6.5, 0, 9]} ry={0.5} nome="ESPERANÇA" />
    <Barco p={[-11, 0, 22]} ry={-0.3} s={1.6} />
    <Ancora p={[2.8, 0.05, 3.2]} ry={0.8} />
    <Baleia p={[3, 0, 17]} ry={0.25} />
    {!semFarol && <Farol p={[24, 0, 30]} />}
    {[[-3, 0, 2], [8, 0, 3]].map((q, i) => <Rede key={"r" + i} p={[q[0] + 0.2, 3.3, q[2] + 0.1]} r={[0, i * 0.8, 0.05]} />)}
    {[...Array(14)].map((_, i) => <Peixe key={"f" + i} p={[(rnd(i + 200) - 0.5) * 18, 0.06, -1 + rnd(i + 201) * 14]} ry={rnd(i + 202) * 6} />)}
    {[...Array(12)].map((_, i) => <Estrela key={"e" + i} p={[(rnd(i + 300) - 0.5) * 16, 0.0, -2 + rnd(i + 301) * 13]} ry={rnd(i + 302) * 6} />)}
    {[...Array(30)].map((_, i) => <Concha key={"c" + i} p={[(rnd(i + 400) - 0.5) * 18, 0.0, -2.5 + rnd(i + 401) * 15]} ry={rnd(i + 402) * 6} />)}
    {[[-3, 0, 2], [8, 0, 3], [-4, 0, 12], [2, 0, -2.5]].map((q, i) => <Cracas key={"k" + i} p={[q[0], 0.35, q[2] + 0.09]} n={8} s={0.8} />)}
    {[[-2, 0.35, 5.5, 14], [5, 0.35, 2, 10], [-5, 0.4, 14, 16], [1, 0.4, 10, 14], [8, 0.35, 12, 12], [-1, 0.3, 0.5, 9], [-8, 0.4, 4, 12]].map(([x, y, z, w], i) => <Rasteira key={"n" + i} p={[x, y, z]} w={w} />)}
    {/* o leito do mar segue até o horizonte */}
    <Plano p={[0, -0.02, 60]} r={[-Math.PI / 2, 0, 0]} w={200} h={80} cor="#141C18" />
    {/* porta-retrato lavado caído na lama */}
    <group position={[-1.4, 0.02, 1.2]} rotation={[-Math.PI / 2, 0, 0.5]}><Caixa p={[0, 0, 0]} s={[0.3, 0.38, 0.02]} cor="#5A4A2E" /><Caixa p={[0, 0, 0.012]} s={[0.24, 0.32, 0.005]} cor="#8A938C" /></group>
  </group>
);

// ---------- o penhasco e a escadaria ----------
/** Degraus de n0 a n1 (o resto não é montado: os escurecimentos escondem os saltos), corrimão, parede de pedra e placas. */
export const Escada = ({ n0, n1 }: { n0: number; n1: number }) => {
  const ns = [...Array(Math.max(0, n1 - n0 + 1))].map((_, i) => n0 + i);
  const pedra = T.pedraMolhada(), rocha = T.rocha();
  const zA = zDegrau(n0) + 0.5, zB = zDegrau(n1) - 0.5, yA = yDegrau(n0), yB = yDegrau(n1);
  const comp = Math.hypot(zB - zA, yB - yA), ang = Math.atan2(yB - yA, zA - zB);
  return (
    <group>
      {ns.map((n) => <group key={n}>
        <mesh position={[ESCADA_X, yDegrau(n) - DEGRAU.h * 1.5, zDegrau(n)]}><boxGeometry args={[DEGRAU.largura, DEGRAU.h * 3, DEGRAU.fundo]} /><M cor="#4C5551" map={pedra} /></mesh>
        <mesh position={[ESCADA_X, yDegrau(n) - 0.005, zDegrau(n) + DEGRAU.fundo / 2 - 0.02]}><boxGeometry args={[DEGRAU.largura, 0.012, 0.05]} /><M cor="#3B4638" /></mesh>
        {n % 9 === 0 && <Cil p={[ESCADA_X - BORDA, yDegrau(n) + 0.5, zDegrau(n)]} r1={0.025} h={1} cor="#1E2422" seg={6} />}
        {n % 13 === 4 && <Alga p={[ESCADA_X + BORDA - 0.05, yDegrau(n) + 1.6, zDegrau(n)]} comp={0.9 + rnd(n) * 1.1} />}
        {n % 17 === 8 && <Alga p={[ESCADA_X - BORDA, yDegrau(n) + 1.0, zDegrau(n)]} comp={0.5 + rnd(n + 3) * 0.5} />}
        {/* o mar já passou por aqui: cracas e correntes na parede, conchas e estrelas nos degraus */}
        {n % 11 === 6 && <Cracas p={[ESCADA_X + BORDA - 0.01, yDegrau(n) + 0.3 + rnd(n) * 1.4, zDegrau(n)]} r={[0, -Math.PI / 2, 0]} n={10} s={1.2} />}
        {n % 37 === 20 && [...Array(9)].map((_, i) => <mesh key={"c" + i} position={[ESCADA_X + BORDA - 0.06, yDegrau(n) + 2.4 - i * 0.12, zDegrau(n)]} rotation={[0, i % 2 ? Math.PI / 2 : 0, 0]}><torusGeometry args={[0.05, 0.016, 5, 10]} /><M cor="#4A2E22" /></mesh>)}
        {n % 7 === 3 && (n % 2 ? <Concha p={[ESCADA_X - 1 + rnd(n) * 2, yDegrau(n), zDegrau(n)]} ry={rnd(n + 1) * 6} /> : <Estrela p={[ESCADA_X - 1 + rnd(n) * 2, yDegrau(n), zDegrau(n)]} ry={rnd(n + 1) * 6} />)}
        {n % 50 === 25 && <group position={[ESCADA_X + BORDA - 0.1, yDegrau(n) + 2.1, zDegrau(n)]}>
          <Caixa p={[0, 0, 0]} s={[0.2, 0.04, 0.04]} cor="#1E2422" /><Caixa p={[-0.12, -0.18, 0]} s={[0.18, 0.26, 0.18]} cor="#1A201E" /><Bola p={[-0.12, -0.18, 0]} r={0.06} cor="#2A3430" />
        </group>}
        {[70, 140, 230, 285].includes(n) && <group>{/* marca da maré pintada na pedra: a água já chegou aqui */}
          <Caixa p={[ESCADA_X + BORDA - 0.01, yDegrau(n) + 1.25, zDegrau(n)]} s={[0.02, 0.035, 1.6]} cor="#C9C4B0" />
          <Placa p={[ESCADA_X + BORDA - 0.02, yDegrau(n) + 1.45, zDegrau(n)]} r={[0, -Math.PI / 2, 0]} texto={"ÁGUA ATÉ AQUI"} w={0.9} h={0.22} fundo="#2E3633" cor="#C9C4B0" fonte={64} />
        </group>}
      </group>)}
      {/* corrimão de ferro à esquerda, na inclinação da escada */}
      <mesh position={[ESCADA_X - BORDA, (yA + yB) / 2 + 1.0, (zA + zB) / 2]} rotation={[ang, 0, 0]}><boxGeometry args={[0.05, 0.05, comp]} /><M cor="#2A2F2C" /></mesh>
      {/* parede de pedra do penhasco à direita */}
      <mesh position={[ESCADA_X + BORDA + 0.4, (yA + yB) / 2 + 1.5, (zA + zB) / 2]} rotation={[ang, 0, 0]}><boxGeometry args={[0.8, 6, comp + 2]} /><M cor="#2E3633" map={rocha} /></mesh>
      {/* do lado esquerdo, o vazio escuro: só a encosta lá embaixo */}
      <mesh position={[ESCADA_X - 6, (yA + yB) / 2 - 6, (zA + zB) / 2]} rotation={[ang, 0, 0]}><boxGeometry args={[8, 0.5, comp + 6]} /><M cor="#141B18" map={rocha} /></mesh>
      {n0 <= 1 && <>
        <Placa p={[ESCADA_X + 1.0, 1.0, -2.6]} r={[0, 0, 0]} texto={"300\nDEGRAUS"} w={0.8} h={0.62} fundo="#5A615C" cor="#E8E4D8" fonte={110} />
        <Cil p={[ESCADA_X + 1.0, 0.35, -2.66]} r1={0.08} h={0.8} cor="#3E4743" seg={8} />
        <Placa p={[ESCADA_X - 2.1, 1.6, -3.6]} r={[0, 0.45, 0.04]} texto={"QUANDO A BANDA\nTOCAR… SUBA."} w={1.0} h={0.5} fundo="#4A3A24" cor="#F2D46B" fonte={62} />
        <Cil p={[ESCADA_X - 2.1, 0.7, -3.65]} r1={0.04} h={1.4} cor="#2A241C" seg={6} />
      </>}
      {n0 <= 200 && n1 >= 200 && <>
        <mesh position={[ESCADA_X, yDegrau(200) - 0.3, zDegrau(200) - 1.0 - DEGRAU.fundo / 2]}><boxGeometry args={[DEGRAU.largura + 0.6, 0.6, 2.0]} /><M cor="#4C5551" map={pedra} /></mesh>
        <Placa p={[ESCADA_X + BORDA - 0.02, yDegrau(200) + 1.55, zDegrau(200) - 1.1]} r={[0, -Math.PI / 2, 0]} texto={"DEGRAU\n200"} w={0.7} h={0.5} fundo="#6E4A30" cor="#F0E6D0" fonte={120} />
      </>}
    </group>
  );
};

/** O mar voltando: água verde-água escura subindo a escada até `nivel` (y). */
export const AguaSubindo = ({ nivel, t }: { nivel: number; t: number }) => (
  <group>
    <mesh position={[ESCADA_X, nivel, zDegrau(Math.max(1, nivel / DEGRAU.h)) + 150]} rotation={[-Math.PI / 2, 0, 0]}>{/* o mar voltou: cobre tudo lá embaixo */}
      <planeGeometry args={[300, 300]} /><meshToonMaterial gradientMap={GRAD} color="#0A1620" transparent opacity={0.95} />
    </mesh>
    {[...Array(10)].map((_, i) => <mesh key={i} position={[ESCADA_X - 0.8 + i * 0.18, nivel + 0.01, zDegrau(Math.max(1, nivel / DEGRAU.h)) + 0.3 + 0.05 * Math.sin(t * 3 + i)]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.16, 0.05]} /><meshBasicMaterial color="#8FE3C8" transparent opacity={0.5} toneMapped={false} />
    </mesh>)}
  </group>
);

// ---------- Cidade de Cima: o topo e o portão ----------
export const Flor = ({ p, cor }: { p: V3; cor: string }) => (
  <group position={p}>{[0, 1, 2, 3, 4].map((i) => { const a = (i / 5) * Math.PI * 2; return <Bola key={i} p={[Math.sin(a) * 0.035, Math.cos(a) * 0.035, 0]} r={0.028} cor={cor} />; })}<Bola p={[0, 0, 0.012]} r={0.02} cor="#F2D46B" /></group>
);
const CasaCima = ({ p, ry, w = 5, semente }: { p: V3; ry: number; w?: number; semente: number }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Bloco p={[0, 2.2, 0]} s={[w, 4.4, 4]} cor="#EDE6D6" map={T.cal()} />
    <mesh position={[0, 4.9, 0]} rotation={[0, 0, 0]} scale={[w / 4.2, 1, 1.2]}><cylinderGeometry args={[0.01, 2.6, 1.2, 4, 1]} /><M cor="#A8553A" map={T.telha()} /></mesh>
    <Bloco p={[0, 1.1, 2.01]} s={[1, 2.2, 0.04]} cor="#5A3A22" />
    {[-1.5, 1.5].map((x) => <group key={x}>
      {rnd(semente * 3 + x) > 0.35 ? <Caixa p={[x, 2.6, 2.01]} s={[0.8, 1, 0.04]} cor="#FFCF7A" emissivo={0.9} /> : <Bloco p={[x, 2.6, 2.01]} s={[0.8, 1, 0.04]} cor="#3A5A7A" />}
      <Caixa p={[x, 2.6, 2.04]} s={[0.05, 1, 0.03]} cor="#6B4A2E" /><Caixa p={[x, 2.6, 2.04]} s={[0.8, 0.05, 0.03]} cor="#6B4A2E" />
      <Bloco p={[x, 2.05, 2.08]} s={[1, 0.2, 0.18]} cor="#6B4A2E" />
      {[...Array(5)].map((_, i) => <Flor key={i} p={[x - 0.36 + i * 0.18, 2.22, 2.16]} cor={i % 2 ? "#E8556B" : "#F2A541"} />)}
    </group>)}
    {/* do lado do mar, as janelas tampadas com tijolo */}
    {[-1.5, 1.5].map((x) => <Bloco key={"t" + x} p={[x, 2.6, -2.01]} s={[0.8, 1, 0.04]} cor="#8C4A34" map={T.tijolo()} />)}
    <Bola p={[0, 0.02 + rnd(semente) * 0, 0]} r={0.001} cor="#000" />
  </group>
);
export const Lampiao = ({ p }: { p: V3 }) => (
  <group position={p}>
    <Cil p={[0, 1.5, 0]} r1={0.05} r2={0.07} h={3} cor="#2A2A2E" seg={8} />
    <Caixa p={[0, 3.15, 0]} s={[0.3, 0.4, 0.3]} cor="#FFD58A" emissivo={1.2} />
    <Caixa p={[0, 3.4, 0]} s={[0.4, 0.08, 0.4]} cor="#2A2A2E" />
  </group>
);
/** Portão de ferro com cadeado, enfeitado de flores. `abertura` 0..1 abre as folhas para dentro. */
export const Portao = ({ abertura = 0 }: { abertura?: number }) => {
  const z = Z_PORTAO, y = Y_TOPO;
  const Folha = ({ lado }: { lado: 1 | -1 }) => (
    <group position={[ESCADA_X + lado * 1.6, y, z]} rotation={[0, lado * abertura * 1.3, 0]}>
      {[...Array(10)].map((_, i) => <Cil key={i} p={[-lado * (0.08 + i * 0.16), 1.05, 0]} r1={0.018} h={2.1} cor="#1E1E22" seg={6} />)}
      {[0.25, 1.0, 1.9].map((h) => <Caixa key={h} p={[-lado * 0.8, h, 0]} s={[1.6, 0.05, 0.04]} cor="#1E1E22" />)}
      {[...Array(9)].map((_, i) => <Flor key={i} p={[-lado * (0.1 + rnd(i + lado) * 1.45), 0.4 + rnd(i * 3 + lado) * 1.6, 0.04]} cor={i % 3 ? "#E8556B" : "#F2A541"} />)}
      {[...Array(4)].map((_, i) => <Cil key={"r" + i} p={[-lado * (0.1 + i * 0.25), 1.9 - i * 0.2, 0.03]} r={[0, 0, 1.2]} r1={0.012} h={0.4} cor="#3F6B3A" seg={4} />)}
    </group>
  );
  return (
    <group>
      {[-1, 1].map((l) => <group key={l}>
        <Bloco p={[ESCADA_X + l * 1.75, y + 1.3, z]} s={[0.35, 2.6, 0.35]} cor="#EDE6D6" map={T.cal()} />
        <Cil p={[ESCADA_X + l * 1.75, y + 2.75, z]} r1={0.22} r2={0.16} h={0.3} cor="#A8553A" />
        {[0, 1, 2, 3, 4, 5].map((i) => <Flor key={i} p={[ESCADA_X + l * 1.75 + (rnd(i) - 0.5) * 0.3, y + 2.92 + rnd(i + 4) * 0.1, z + (rnd(i + 8) - 0.5) * 0.3]} cor={i % 2 ? "#E8556B" : "#F2A541"} />)}
      </group>)}
      <Folha lado={1} /><Folha lado={-1} />
      {/* corrente e cadeado no meio */}
      {abertura < 0.1 && <group position={[ESCADA_X, y + 1.0, z + 0.05]}>
        <mesh rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.09, 0.015, 6, 14]} /><M cor="#6E6A60" /></mesh>
        <Caixa p={[0, -0.14, 0.02]} s={[0.12, 0.13, 0.05]} cor="#B08A3A" />
        <mesh position={[0, -0.06, 0.02]}><torusGeometry args={[0.04, 0.012, 6, 12, Math.PI]} /><M cor="#8A8478" /></mesh>
      </group>}
    </group>
  );
};
export const Topo = ({ semPrefeitura = false }: { semPrefeitura?: boolean } = {}) => {
  const y = Y_TOPO, z = Z_PORTAO;
  return (
    <group>
      {/* o chão seco da praça de cima, os canteiros e as casas de cal */}
      <Plano p={[ESCADA_X, y, z - 10]} r={[-Math.PI / 2, 0, 0]} w={30} h={20} cor="#C9B99A" map={T.cal()} />
      <Bloco p={[ESCADA_X, y - 0.5, zDegrau(300)]} s={[DEGRAU.largura + 1.2, 1, 2.4]} cor="#4C5551" map={T.pedraMolhada()} />
      {[-1, 1].map((l) => <group key={l}>
        <Bloco p={[ESCADA_X + l * 4.3, y + 0.6, z]} s={[6, 1.2, 0.4]} cor="#EDE6D6" map={T.cal()} />
        <Bloco p={[ESCADA_X + l * 3.4, y + 0.25, z - 1.4]} s={[2.4, 0.5, 1.2]} cor="#7A5A3A" />
        <Plano p={[ESCADA_X + l * 3.4, y + 0.51, z - 1.4]} r={[-Math.PI / 2, 0, 0]} w={2.3} h={1.1} cor="#3F6B3A" map={T.canteiro()} />
      </group>)}
      <CasaCima p={[ESCADA_X - 6, y, z - 8]} ry={0.25} semente={1} />
      <CasaCima p={[ESCADA_X + 6.5, y, z - 8.5]} ry={-0.3} w={6} semente={2} />
      {/* a prefeitura com o relógio, ao fundo */}
      {!semPrefeitura && <group position={[ESCADA_X, y, z - 13]}>
        <Bloco p={[0, 3.2, 0]} s={[8, 6.4, 4]} cor="#EDE6D6" map={T.cal()} />
        <Bloco p={[0, 7.4, 0]} s={[2.4, 2.4, 2.4]} cor="#EDE6D6" map={T.cal()} />
        <Cil p={[0, 7.5, 1.22]} r={[Math.PI / 2, 0, 0]} r1={0.7} h={0.05} cor="#F7F3EA" />
        <Caixa p={[0, 7.75, 1.26]} s={[0.05, 0.5, 0.02]} cor="#1E1E22" /><Caixa p={[0.18, 7.5, 1.26]} s={[0.36, 0.05, 0.02]} cor="#1E1E22" />
        <Placa p={[0, 5.6, 2.03]} texto="PREFEITURA" w={2.6} h={0.5} fundo="#A8553A" cor="#F7F3EA" fonte={90} />
        {[-3, -1.5, 1.5, 3].map((x) => <Caixa key={x} p={[x, 2.6, 2.01]} s={[0.8, 1.4, 0.04]} cor="#FFCF7A" emissivo={0.8} />)}
        {[-3, -1.5, 1.5, 3].map((x) => <Caixa key={"j" + x} p={[x, 4.4, 2.01]} s={[0.7, 0.9, 0.04]} cor={x > 0 ? "#FFCF7A" : "#3A5A7A"} emissivo={x > 0 ? 0.7 : 0} />)}
      </group>}
      {[-2.4, 2.4].map((x) => <Lampiao key={x} p={[ESCADA_X + x, y, z - 2.2]} />)}
      {[-4.5, 4.5].map((x) => <Lampiao key={"l" + x} p={[ESCADA_X + x, y, z - 9]} />)}
      <CasaCima p={[ESCADA_X - 12, y, z - 4]} ry={1.0} semente={3} />
      <CasaCima p={[ESCADA_X + 12, y, z - 4.5]} ry={-1.0} w={5.5} semente={4} />
      <CasaCima p={[ESCADA_X - 13, y, z - 13]} ry={0.6} semente={5} />
      <CasaCima p={[ESCADA_X + 13, y, z - 13]} ry={-0.6} semente={6} />
      <Plano p={[ESCADA_X, y - 0.01, z - 12]} r={[-Math.PI / 2, 0, 0]} w={46} h={30} cor="#B8A888" map={T.cal()} />
      {/* faixa da festa */}
      <Placa p={[ESCADA_X, y + 5.0, z - 6]} texto={"BEM-VINDOS À\nCIDADE DE CIMA"} w={3.6} h={0.9} fundo="#F7F3EA" cor="#A8553A" fonte={54} />
      {[-1, 1].map((l) => <Cil key={"m" + l} p={[ESCADA_X + l * 1.9, y + 2.6, z - 6.05]} r1={0.05} h={5.2} cor="#6B4A2E" seg={6} />)}
      {/* chafariz no meio da praça */}
      <group position={[ESCADA_X, y, z - 7]}>
        <Cil p={[0, 0.3, 0]} r1={1.6} r2={1.7} h={0.6} cor="#EDE6D6" seg={20} />
        <Cil p={[0, 0.58, 0]} r1={1.45} h={0.04} cor="#5FA6B8" seg={20} emissivo={0.25} />
        <Cil p={[0, 1.1, 0]} r1={0.15} r2={0.22} h={1.1} cor="#EDE6D6" seg={10} />
        <Cil p={[0, 1.7, 0]} r1={0.6} r2={0.3} h={0.2} cor="#EDE6D6" seg={16} />
        {[...Array(10)].map((_, i) => { const a = (i / 10) * Math.PI * 2; return <Flor key={i} p={[Math.sin(a) * 1.7, 0.66, Math.cos(a) * 1.7]} cor={i % 2 ? "#E8556B" : "#F2A541"} />; })}
      </group>
      {/* mesas da festa com toalha, bolo, jarras e frutas */}
      {[-1, 1].map((l) => <group key={"t" + l} position={[ESCADA_X + l * 3.6, y, z - 5.2]} rotation={[0, l * 0.15, 0]}>
        <Caixa p={[0, 0.74, 0]} s={[1.0, 0.06, 2.6]} cor="#F7F3EA" />
        <Caixa p={[0, 0.5, 0]} s={[1.04, 0.45, 2.64]} cor="#F2E9D8" />
        <Cil p={[0, 0.9, -0.6]} r1={0.25} h={0.22} cor="#F2B8C6" /><Cil p={[0, 1.1, -0.6]} r1={0.17} h={0.18} cor="#F7F3EA" /><Bola p={[0, 1.22, -0.6]} r={0.05} cor="#E8556B" />
        {[0.2, 0.9].map((zz) => <Cil key={zz} p={[0.15, 0.88, zz]} r1={0.07} h={0.22} cor="#E8A341" />)}
        {[...Array(6)].map((_, i) => <Bola key={i} p={[-0.2 + (i % 2) * 0.12, 0.82, 0.4 + i * 0.07]} r={0.05} cor={["#E8556B", "#F2A541", "#7FB24A"][i % 3]} />)}
      </group>)}
      {/* coreto da Cidade de Cima: branco, telhado vermelho, a banda já foi embora e deixou os instrumentos */}
      <group position={[ESCADA_X - 6, y, z - 3.2]}>
        <Cil p={[0, 0.2, 0]} r1={1.7} r2={1.8} h={0.4} cor="#EDE6D6" seg={8} />
        {[...Array(8)].map((_, i) => { const a = (i / 8) * Math.PI * 2; return <Cil key={i} p={[Math.sin(a) * 1.55, 1.5, Math.cos(a) * 1.55]} r1={0.06} h={2.2} cor="#F7F3EA" seg={8} />; })}
        <mesh position={[0, 3.0, 0]}><coneGeometry args={[2.1, 1.0, 8]} /><M cor="#A8553A" map={T.telha()} /></mesh>
        <Cil p={[0, 0.65, 0.3]} r1={0.22} h={0.3} cor="#F7F3EA" /><Cil p={[0, 0.65, 0.3]} r1={0.23} h={0.06} cor="#C0392B" />
        <mesh position={[0.6, 0.75, -0.3]} rotation={[0.3, 0, 0]}><torusGeometry args={[0.22, 0.06, 8, 16]} /><M cor="#D4A83A" /></mesh>
        <mesh position={[0.6, 1.0, -0.15]}><coneGeometry args={[0.16, 0.3, 12, 1, true]} /><M cor="#D4A83A" lado={THREE.DoubleSide} /></mesh>
      </group>
      {/* cordões de lanternas de papel cruzando a praça */}
      {[[-3.6, -2], [-6.5, 1], [-10, -1]].map(([dz, fase], k) => [...Array(14)].map((_, i) => <Bola key={k + "-" + i} p={[ESCADA_X - 5.5 + i * 0.85, y + 3.7 - 0.4 * Math.sin((i / 13) * Math.PI) + 0.1 * fase, z + dz]} r={0.13} s={[1, 1.25, 1]} cor={["#F2A541", "#E8556B", "#F7F3EA", "#F2D46B"][(i + k) % 4]} emissivo={0.85} />))}
      {/* vasos de flores no muro */}
      {[-6, -4.5, -3, 3, 4.5, 6].map((x) => <group key={"v" + x} position={[ESCADA_X + x, y + 1.2, z]}>
        <Cil p={[0, 0.15, 0]} r1={0.16} r2={0.12} h={0.3} cor="#A8553A" />
        {[0, 1, 2].map((i) => <Flor key={i} p={[(i - 1) * 0.1, 0.36 + (i % 2) * 0.06, 0.05]} cor={i % 2 ? "#E8556B" : "#F2A541"} />)}
      </group>)}
      {/* bandeirolas de festa */}
      {[...Array(12)].map((_, i) => <mesh key={i} position={[ESCADA_X - 3 + i * 0.55, y + 3.6 - 0.25 * Math.sin((i / 11) * Math.PI), z - 2.2]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.14, 0.3, 3]} /><M cor={["#E8556B", "#F2A541", "#F7F3EA"][i % 3]} /></mesh>)}
    </group>
  );
};

// ---------- luzes ----------
/** Embaixo: quase breu. Céu nublado frio e fraco; a luz de verdade é a lanterna do celular (na cena, presa à câmera). */
export const LuzBaixo = ({ k = 1 }: { k?: number }) => (
  <>
    <hemisphereLight args={["#3A4A50", "#050807", 0.45 * k]} />
    <directionalLight position={[10, 20, 30]} intensity={0.25 * k} color="#6A7E86" />
    <directionalLight position={[-6, 6, -20]} intensity={0.2 * k} color="#8FA0A8" />
  </>
);
/** Em cima: luz quente dos lampiões e um resto de fim de tarde. */
export const LuzCima = ({ k = 1 }: { k?: number }) => (
  <>
    <hemisphereLight args={["#FFE2B8", "#3A2A20", 0.45 * k]} />
    <Luz pos={[ESCADA_X - 2, Y_TOPO + 6, Z_PORTAO - 4]} alvo={[ESCADA_X, Y_TOPO + 1, Z_PORTAO + 0.5]} intensidade={2.0 * k} cor="#FFD9A0" angulo={0.9} />
    <directionalLight position={[ESCADA_X + 3, Y_TOPO + 4, Z_PORTAO + 6]} intensity={0.35 * k} color="#9FB4C8" />
    <directionalLight position={[ESCADA_X, Y_TOPO + 3, Z_PORTAO - 8]} intensity={0.9 * k} color="#FFE8CC" />
  </>
);

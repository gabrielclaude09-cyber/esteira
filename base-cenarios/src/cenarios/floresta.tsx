// FLORESTA (base fixa). A mata de sempre: estrada de terra → trilha → árvore caída → riacho com pinguela → clareira com toco → árvore-marco.
// A geometria é TRAVADA: as mesmas árvores, galhos, folhas e pedras em toda série. Hora e clima só mudam luz, céu, névoa, chuva e bichos.
// Metros. Chão em y = 0. Câmera: yaw 0 = olhando para −z (para dentro da mata). A estrada de terra fica em z ≈ +11, a clareira em z = −26.
import React from "react";
import * as THREE from "three";
import { rnd, useCanvas } from "./pecas";
import { tex, pontilhado } from "./acabamento";
import { Astro, Ceu, Chuva, Clima, Encaixe, Hora, M, Rasteira, V3, VagaLumes } from "./pecas-base";

// ---------- geografia fixa ----------
/** Centro da trilha em cada z (serpenteia). */
export const trilhaX = (z: number) => 1.1 * Math.sin(z * 0.16) + (z < -14 ? (z + 14) * 0.05 : 0);
export const CLAREIRA: V3 = [0, 0, -26];
const R_CLAREIRA = 6.5;
const Z_CAIDA = -7, Z_RIACHO = -14.5;
export const MARCO: V3 = [3.6, 0, -33];

/** Posições do POV (olho) e alvos úteis. */
export const OLHOS: Record<string, V3> = {
  entrada: [trilhaX(6.5) + 0.2, 1.6, 6.5],
  trilha_meio: [trilhaX(-3) + 0.1, 1.6, -3],
  atras_da_caida: [trilhaX(-8.2), 0.95, -8.2], // agachado, olhando por cima do tronco para a entrada (+z)
  pinguela: [trilhaX(Z_RIACHO), 1.72, Z_RIACHO],
  clareira: [CLAREIRA[0] - 1, 1.6, CLAREIRA[2] + 4.5],
  tronco_oco: [-2.8, 0.45, -0.2], // deitado dentro do tronco, olhando pela boca para +z
};
export const ALVOS: Record<string, V3> = {
  trilha_fundo: [trilhaX(-12), 1.3, -12], marco: [MARCO[0], 4.5, MARCO[2]], toco: [CLAREIRA[0], 0.4, CLAREIRA[2]],
  entrada: [trilhaX(8), 1.2, 9], estrada: [0, 0.5, 11],
};
/** Pontos de encaixe: onde cada série põe os elementos dela. Nomes estáveis: nunca renomear. */
export const ENCAIXES: Record<string, Encaixe> = {
  clareira: { p: [CLAREIRA[0] + 1.6, 0, CLAREIRA[2] - 1], ry: 0, nota: "centro da clareira: fogueira, altar, barraca, ritual" },
  toco: { p: [CLAREIRA[0], 0.55, CLAREIRA[2]], ry: 0, nota: "em cima do toco: objeto-chave" },
  marco: { p: [MARCO[0] - 0.4, 2.6, MARCO[2] + 1.1], ry: 0, nota: "tronco da árvore-marco: algo pendurado, símbolo entalhado, boneca" },
  fim_da_trilha: { p: [trilhaX(-12), 0, -12.2], ry: 0, nota: "figura parada no fim da trilha (vista da entrada)" },
  entre_arvores_1: { p: [-7.5, 0, -4.5], ry: 0.6, nota: "vão entre árvores à esquerda: silhueta que aparece quando não olha" },
  entre_arvores_2: { p: [5.2, 0, -9.5], ry: -0.7, nota: "vão entre árvores à direita" },
  tronco_oco: { p: [-2.8, 0.2, -1.5], ry: 0, nota: "dentro do tronco oco: esconderijo" },
  entre_arvores_3: { p: [-5.5, 0, -23], ry: 1.2, nota: "borda da clareira, perto do bambuzal" },
  riacho: { p: [-5, 0.05, Z_RIACHO + 0.1], ry: 0, nota: "algo boiando no riacho" },
  placa: { p: [2.1, 1.45, 5.6], ry: -0.3, nota: "placa da trilha: texto da série" },
  cerca: { p: [-3.9, 0.9, 3.5], ry: Math.PI / 2, nota: "arame da cerca: fita, roupa presa" },
  estrada: { p: [-3, 0, 11.2], ry: Math.PI / 2, nota: "estrada de terra: carro parado, quem chega" },
};
export const SOM: Record<Hora, string> = {
  dia: "pássaros variados, cigarras, folhas ao vento, riacho baixinho",
  entardecer: "cigarras fortes, sabiá, primeiros grilos, riacho",
  noite: "grilos, sapos no riacho, coruja, galho estalando longe, folhas",
  madrugada: "quase silêncio: riacho, gota caindo das folhas, um pio isolado",
};

// ---------- texturas ----------
const T = {
  folhico: () => tex("fl-folhico", (c, w) => {
    c.fillStyle = "#4E3B24"; c.fillRect(0, 0, w, w);
    const cores = ["#6B4A27", "#8A6333", "#5A4A2A", "#7A5A2C", "#3F3320", "#94723E", "#4E5A2A"];
    for (let i = 0; i < 520; i++) { c.fillStyle = cores[i % cores.length]; c.save(); c.translate(rnd(i) * w, rnd(i + 3) * w); c.rotate(rnd(i + 5) * 6.3); c.beginPath(); c.ellipse(0, 0, 4 + rnd(i + 7) * 6, 2 + rnd(i + 8) * 3, 0, 0, Math.PI * 2); c.fill(); c.restore(); }
    for (let i = 0; i < 40; i++) { c.strokeStyle = "rgba(40,28,16,0.8)"; c.lineWidth = 1.5; c.beginPath(); const x = rnd(i + 90) * w, y = rnd(i + 91) * w; c.moveTo(x, y); c.lineTo(x + (rnd(i + 92) - 0.5) * 40, y + (rnd(i + 93) - 0.5) * 40); c.stroke(); }
    pontilhado(c, w, 1200, "rgba(0,0,0,0.25)", 2);
  }, [100, 100]),
  terra: () => tex("fl-terra", (c, w) => {
    c.fillStyle = "#8A5E3A"; c.fillRect(0, 0, w, w);
    for (let i = 0; i < 340; i++) { c.fillStyle = `rgba(${100 + rnd(i) * 50},${70 + rnd(i + 1) * 30},${40 + rnd(i + 2) * 20},0.6)`; c.beginPath(); c.ellipse(rnd(i + 3) * w, rnd(i + 4) * w, 6 + rnd(i + 5) * 14, 3 + rnd(i + 6) * 6, rnd(i + 7) * 3, 0, Math.PI * 2); c.fill(); }
    for (let i = 0; i < 60; i++) { c.fillStyle = "#6B4A27"; c.fillRect(rnd(i + 50) * w, rnd(i + 51) * w, 5, 2); }
    pontilhado(c, w, 900, "rgba(40,25,10,0.35)", 2);
  }, [1, 3]),
  grama: () => tex("fl-grama", (c, w) => {
    c.fillStyle = "#4F6B2C"; c.fillRect(0, 0, w, w);
    for (let i = 0; i < 900; i++) { c.strokeStyle = ["#5E7E33", "#3E5A22", "#6E8E3A", "#7A6A34"][i % 4]; c.lineWidth = 1.5; const x = rnd(i) * w, y = rnd(i + 1) * w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (rnd(i + 2) - 0.5) * 4, y - 6 - rnd(i + 3) * 6); c.stroke(); }
  }, [6, 6]),
  casca: () => tex("fl-casca", (c, w) => {
    c.fillStyle = "#5A4230"; c.fillRect(0, 0, w, w);
    for (let i = 0; i < 46; i++) { c.fillStyle = i % 2 ? "#4A3424" : "#6A503A"; c.fillRect(rnd(i) * w, 0, 3 + rnd(i + 1) * 6, w); }
    for (let i = 0; i < 26; i++) { c.fillStyle = "rgba(80,110,50,0.55)"; c.beginPath(); c.ellipse(rnd(i + 40) * w, w - rnd(i + 41) * w * 0.4, 8 + rnd(i) * 14, 4 + rnd(i) * 8, 0, 0, Math.PI * 2); c.fill(); } // musgo embaixo
    pontilhado(c, w, 700, "rgba(0,0,0,0.3)", 2);
  }, [1, 2]),
  cascaClara: () => tex("fl-casca-clara", (c, w) => {
    c.fillStyle = "#C8C3B4"; c.fillRect(0, 0, w, w);
    for (let y = 0; y < w; y += 22) { c.fillStyle = "rgba(90,85,75,0.5)"; c.fillRect(0, y, w, 3); }
    pontilhado(c, w, 500, "rgba(60,60,50,0.3)", 2);
  }, [1, 3]),
  agua: () => tex("fl-agua", (c, w) => {
    c.fillStyle = "#2E4A4A"; c.fillRect(0, 0, w, w);
    for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(150,190,190,${0.15 + rnd(i) * 0.3})`; c.fillRect(rnd(i + 1) * w, rnd(i + 2) * w, 14 + rnd(i + 3) * 30, 2); }
  }, [6, 1]),
  madeira: () => tex("fl-madeira", (c, w) => {
    c.fillStyle = "#7A5A3A"; c.fillRect(0, 0, w, w);
    for (let i = 0; i < 30; i++) { c.strokeStyle = "rgba(60,40,25,0.6)"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, rnd(i) * w); c.bezierCurveTo(w / 3, rnd(i + 1) * w, (2 * w) / 3, rnd(i + 2) * w, w, rnd(i + 3) * w); c.stroke(); }
    for (let i = 0; i < 18; i++) { c.fillStyle = "rgba(70,90,50,0.5)"; c.fillRect(rnd(i + 60) * w, rnd(i + 61) * w, 10, 6); }
  }),
  teia: () => tex("fl-teia", (c, w) => {
    c.clearRect(0, 0, w, w); c.strokeStyle = "rgba(235,240,245,0.85)"; c.lineWidth = 1.4; const m = w / 2;
    for (let a = 0; a < 14; a++) { c.beginPath(); c.moveTo(m, m); c.lineTo(m + Math.cos(a / 14 * 6.28) * m, m + Math.sin(a / 14 * 6.28) * m); c.stroke(); }
    for (let r = 10; r < m; r += 11) { c.beginPath(); for (let a = 0; a <= 14; a++) { const x = m + Math.cos(a / 14 * 6.28) * r, y = m + Math.sin(a / 14 * 6.28) * r; a ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  }),
};

// ---------- peças ----------
const VERDES = ["#3F6B2A", "#4C7A30", "#2F5A26", "#5C8A36", "#3A5F2C", "#6B8F3A"];

/** Copa: um punhado de blocos facetados (as "folhas" em massa), sempre os mesmos para a mesma semente. */
const Copa = ({ p, r, s, n = 5 }: { p: V3; r: number; s: number; n?: number }) => (
  <group position={p}>{[...Array(n)].map((_, i) => {
    const a = rnd(s * 13 + i) * 6.28, d = i === 0 ? 0 : r * (0.45 + rnd(s * 13 + i + 1) * 0.4);
    const rr = r * (0.55 + rnd(s * 13 + i + 2) * 0.35);
    return <mesh key={i} position={[Math.cos(a) * d, (rnd(s * 13 + i + 3) - 0.3) * r * 0.5, Math.sin(a) * d]} scale={[1, 0.72, 1]} rotation={[rnd(i) * 2, rnd(i + 1) * 2, 0]}>
      <icosahedronGeometry args={[rr, 1]} /><M cor={VERDES[(s + i) % VERDES.length]} />
    </mesh>;
  })}</group>
);

/** Galho: cilindro inclinado saindo do tronco na altura y, na direção `a` (rad), com comprimento `c`. Devolve a ponta. */
const pontaGalho = (y: number, a: number, c: number, sobe: number): V3 => [Math.cos(a) * c * Math.cos(sobe), y + Math.sin(sobe) * c, Math.sin(a) * c * Math.cos(sobe)];
const Galho = ({ y, a, c, sobe, r }: { y: number; a: number; c: number; sobe: number; r: number }) => {
  const fim = pontaGalho(y, a, c, sobe), meio = new THREE.Vector3(fim[0] / 2, (y + fim[1]) / 2, fim[2] / 2);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(fim[0], fim[1] - y, fim[2]).normalize());
  return <mesh position={meio} quaternion={q}><cylinderGeometry args={[r * 0.45, r, c, 7]} /><M cor="#4E3A28" map={T.casca()} /></mesh>;
};
const Raizes = ({ r, s }: { r: number; s: number }) => <>{[0, 1, 2, 3, 4].map((i) => {
  const a = i * 1.26 + rnd(s + i) * 0.5;
  return <mesh key={i} position={[Math.cos(a) * r * 1.3, 0.08, Math.sin(a) * r * 1.3]} rotation={[0, -a, Math.PI / 2 - 0.35]}><cylinderGeometry args={[r * 0.18, r * 0.42, r * 2.2, 6]} /><M cor="#4E3A28" map={T.casca()} /></mesh>;
})}</>;

type TipoArvore = "grossa" | "fina" | "seca" | "embauba" | "palmeira";
export const Arvore = ({ p, tipo, s, h, semCopa }: { p: V3; tipo: TipoArvore; s: number; h: number; semCopa?: boolean }) => {
  const lean: V3 = [(rnd(s + 1) - 0.5) * 0.08, rnd(s + 2) * 6.28, (rnd(s + 3) - 0.5) * 0.08];
  if (semCopa && (tipo === "palmeira" || tipo === "embauba")) return <mesh position={[p[0], h / 2, p[2]]}><cylinderGeometry args={[0.12, 0.18, h, 8]} /><M cor="#7A6A50" /></mesh>;
  if (tipo === "palmeira") return <group position={p} rotation={lean}>
    <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[0.13, 0.2, h, 8]} /><M cor="#7A6A50" map={T.cascaClara()} /></mesh>
    {[...Array(9)].map((_, i) => <mesh key={i} position={[0, h, 0]} rotation={[0, i * 0.7, 0]}><group rotation={[0, 0, -0.5 - rnd(s + i) * 0.5]}>
      <mesh position={[1.3, 0, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[2.6, 0.5]} /><M cor={VERDES[i % 4]} lado={THREE.DoubleSide} /></mesh></group></mesh>)}
  </group>;
  if (tipo === "embauba") return <group position={p} rotation={lean}>
    <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[0.1, 0.16, h, 8]} /><M cor="#C8C3B4" map={T.cascaClara()} /></mesh>
    {[...Array(7)].map((_, i) => <group key={i} position={[0, h - 0.2, 0]} rotation={[0, i * 0.9, 0]}>
      <mesh position={[0.8, -0.25, 0]} rotation={[0, 0, -0.35]} scale={[1, 0.15, 1]}><icosahedronGeometry args={[0.75, 0]} /><M cor={i % 2 ? "#8FA07A" : "#6F8A5A"} /></mesh></group>)}
  </group>;
  const r = tipo === "grossa" ? 0.38 + rnd(s + 4) * 0.2 : tipo === "seca" ? 0.3 : 0.16 + rnd(s + 4) * 0.08;
  const galhos = tipo === "fina" ? 2 : 4;
  const ramos = [...Array(galhos)].map((_, i) => ({ y: h * (0.5 + 0.35 * (i / galhos)), a: rnd(s * 5 + i) * 6.28, c: h * (tipo === "seca" ? 0.42 : 0.3) * (0.7 + rnd(s * 5 + i + 1) * 0.5), sobe: 0.35 + rnd(s * 5 + i + 2) * 0.5 }));
  return <group position={p} rotation={lean}>
    <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[r * 0.6, r, h, 9]} /><M cor="#5A4230" map={T.casca()} /></mesh>
    {tipo !== "fina" && <Raizes r={r} s={s} />}
    {ramos.map((g, i) => <Galho key={i} {...g} r={r * 0.4} />)}
    {tipo !== "seca" && !semCopa && <>
      <Copa p={[0, h, 0]} r={tipo === "grossa" ? 2.2 : 1.3} s={s} n={tipo === "grossa" ? 6 : 4} />
      {ramos.map((g, i) => <Copa key={i} p={pontaGalho(g.y, g.a, g.c, g.sobe)} r={tipo === "grossa" ? 1.5 : 0.9} s={s + i + 1} n={3} />)}
    </>}
  </group>;
};

/** Árvore-marco: seca, enorme, com galhos retorcidos em zigue-zague. A mesma em todo episódio: o público reconhece. */
const ArvoreMarco = () => {
  const ramo = (base: V3, a: number, partes: number, comp: number, r: number, k: number): React.ReactNode[] => {
    const out: React.ReactNode[] = []; let pt = new THREE.Vector3(...base), dir = new THREE.Vector3(Math.cos(a), 0.9, Math.sin(a)).normalize();
    for (let i = 0; i < partes; i++) {
      dir = dir.clone().add(new THREE.Vector3((rnd(k + i) - 0.5) * 0.9, (rnd(k + i + 9) - 0.6) * 0.5, (rnd(k + i + 5) - 0.5) * 0.9)).normalize();
      const fim = pt.clone().addScaledVector(dir, comp), meio = pt.clone().add(fim).multiplyScalar(0.5);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      const rr = r * (1 - i / (partes + 1));
      out.push(<mesh key={`${k}-${i}`} position={meio} quaternion={q}><cylinderGeometry args={[rr * 0.75, rr, comp, 7]} /><M cor="#3E342C" map={T.casca()} /></mesh>);
      if (i === 1 && partes > 2) out.push(...ramo(fim.toArray() as V3, a + 1.2, partes - 2, comp * 0.8, rr * 0.7, k + 40));
      pt = fim;
    }
    return out;
  };
  return <group position={MARCO}>
    <mesh position={[0, 3, 0]} rotation={[0, 0, 0.06]}><cylinderGeometry args={[0.55, 0.9, 6, 10]} /><M cor="#3E342C" map={T.casca()} /></mesh>
    <mesh position={[0.25, 0.6, 0.62]} rotation={[0.2, 0, 0]}><boxGeometry args={[0.32, 0.6, 0.12]} /><M cor="#1A1410" /></mesh>{/* oco no pé do tronco */}
    <Raizes r={0.8} s={77} />
    {ramo([0, 5.6, 0], 0.4, 5, 1.6, 0.4, 100)}
    {ramo([0, 5.4, 0], 2.6, 5, 1.5, 0.36, 200)}
    {ramo([0, 4.6, 0], 4.3, 4, 1.4, 0.3, 300)}
    {ramo([0, 5.9, 0], 5.6, 4, 1.3, 0.28, 400)}
  </group>;
};

const Pedra = ({ p, s, k }: { p: V3; s: number; k: number }) => (
  <group position={p} rotation={[0, rnd(k) * 6, 0]}>
    <mesh scale={[1, 0.6, 0.85]}><dodecahedronGeometry args={[s, 0]} /><M cor="#7A7A72" /></mesh>
    <mesh position={[0, s * 0.42, 0]} scale={[0.85, 0.25, 0.7]}><dodecahedronGeometry args={[s, 0]} /><M cor="#5E7A34" /></mesh>
  </group>
);
const Samambaia = ({ p, s = 1, k }: { p: V3; s?: number; k: number }) => (
  <group position={p} scale={s} rotation={[0, rnd(k) * 6, 0]}>{[...Array(8)].map((_, i) => <group key={i} rotation={[0, i * 0.8, 0]}><group rotation={[0, 0, -0.7 - rnd(k + i) * 0.4]}>
    <mesh position={[0.35, 0, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[0.75, 0.2]} /><M cor={i % 2 ? "#4C8A34" : "#3E7A2C"} lado={THREE.DoubleSide} /></mesh></group></group>)}</group>
);
const Bromelia = ({ p, k, cor = "#C8486A" }: { p: V3; k: number; cor?: string }) => (
  <group position={p} rotation={[0, rnd(k) * 6, 0]}>
    {[...Array(7)].map((_, i) => <mesh key={i} position={[Math.cos(i * 0.9) * 0.08, 0.15, Math.sin(i * 0.9) * 0.08]} rotation={[Math.sin(i * 0.9) * 0.6, 0, -Math.cos(i * 0.9) * 0.6]}><coneGeometry args={[0.06, 0.45, 4]} /><M cor="#5C8A3A" /></mesh>)}
    <mesh position={[0, 0.3, 0]}><coneGeometry args={[0.05, 0.2, 5]} /><M cor={cor} /></mesh>
  </group>
);
const Cogumelos = ({ p, k }: { p: V3; k: number }) => <group position={p}>{[0, 1, 2, 3].map((i) => {
  const h = 0.06 + rnd(k + i) * 0.06, x = (rnd(k + i + 1) - 0.5) * 0.3, z = (rnd(k + i + 2) - 0.5) * 0.3;
  return <group key={i} position={[x, 0, z]}><mesh position={[0, h / 2, 0]}><cylinderGeometry args={[0.012, 0.016, h, 6]} /><M cor="#EDE4D0" /></mesh>
    <mesh position={[0, h, 0]} scale={[1, 0.55, 1]}><sphereGeometry args={[0.04 + rnd(k + i) * 0.02, 8, 6, 0, 6.3, 0, 1.6]} /><M cor={i % 2 ? "#C46A3A" : "#E8D8B0"} /></mesh></group>;
})}</group>;
const Tufo = ({ p, k, flor }: { p: V3; k: number; flor?: boolean }) => (
  <group position={p} rotation={[0, rnd(k) * 6, 0]}>{[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[(rnd(k + i) - 0.5) * 0.12, 0.12, (rnd(k + i + 1) - 0.5) * 0.12]} rotation={[(rnd(k + i + 2) - 0.5) * 0.6, 0, (rnd(k + i + 3) - 0.5) * 0.6]}><coneGeometry args={[0.03, 0.3 + rnd(k + i) * 0.15, 3]} /><M cor={i % 2 ? "#5E8A34" : "#7A9A3A"} /></mesh>)}
    {flor && <mesh position={[0, 0.34, 0]}><sphereGeometry args={[0.045, 6, 5]} /><M cor={k % 3 ? "#F2D24A" : "#E8E4F0"} /></mesh>}</group>
);
const Cipo = ({ topo, comp, k }: { topo: V3; comp: number; k: number }) => (
  <mesh position={[topo[0], topo[1] - comp / 2, topo[2]]} rotation={[(rnd(k) - 0.5) * 0.15, 0, (rnd(k + 1) - 0.5) * 0.15]}><cylinderGeometry args={[0.018, 0.025, comp, 5]} /><M cor="#4A5A2A" /></mesh>
);
const Graveto = ({ p, k }: { p: V3; k: number }) => (
  <mesh position={p} rotation={[Math.PI / 2, 0, rnd(k) * 6]}><cylinderGeometry args={[0.015, 0.025, 0.5 + rnd(k + 1) * 0.6, 5]} /><M cor="#5A4230" /></mesh>
);

/** Árvore caída atravessada na trilha (o POV passa por cima ou se esconde atrás). */
const ArvoreCaida = () => (
  <group position={[trilhaX(Z_CAIDA) - 0.3, 0, Z_CAIDA]} rotation={[0, 0.18, 0]}>
    <mesh position={[0, 0.38, 0]} rotation={[0, 0, Math.PI / 2 + 0.04]}><cylinderGeometry args={[0.32, 0.42, 8, 10]} /><M cor="#5A4230" map={T.casca()} /></mesh>
    <group position={[-4.1, 0.55, 0]}>{[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} position={[0, Math.cos(i) * 0.4, Math.sin(i) * 0.4]} rotation={[i, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.12, 1.1, 5]} /><M cor="#4E3A28" /></mesh>)}
      <mesh scale={[0.4, 1, 1]}><dodecahedronGeometry args={[0.75, 0]} /><M cor="#5A3E26" /></mesh></group>{/* torrão de raízes */}
    <mesh position={[2.2, 0.75, 0.25]} rotation={[0.5, 0, 0.6]}><cylinderGeometry args={[0.04, 0.08, 1.2, 5]} /><M cor="#4E3A28" /></mesh>
    <mesh position={[3.1, 0.7, -0.3]} rotation={[-0.6, 0, 0.3]}><cylinderGeometry args={[0.035, 0.07, 1, 5]} /><M cor="#4E3A28" /></mesh>
    <mesh position={[0.6, 0.72, 0]} scale={[1.4, 0.2, 0.6]}><dodecahedronGeometry args={[0.4, 0]} /><M cor="#5E7A34" /></mesh>{/* musgo */}
    <Cogumelos p={[1.4, 0.05, 0.42]} k={31} />
  </group>
);

/** Tronco oco deitado (cabe uma pessoa): boca virada para a trilha (+z). */
const TroncoOco = () => (
  <group position={[-2.8, 0.5, -1.5]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.55, 0.6, 2.8, 12, 1, true]} /><M cor="#5A4230" map={T.casca()} lado={THREE.DoubleSide} /></mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.45, 0.5, 2.79, 12, 1, true]} /><M cor="#2A1E14" lado={THREE.BackSide} /></mesh>
    <mesh position={[0, -0.4, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.7, 2.7]} /><M cor="#3A2A1A" map={T.folhico()} /></mesh>
    <mesh position={[0, 0.5, -0.4]} scale={[0.9, 0.25, 1.6]}><dodecahedronGeometry args={[0.45, 0]} /><M cor="#5E7A34" /></mesh>
    <Cogumelos p={[0.45, -0.45, 1.3]} k={41} />
  </group>
);

const Cerca = () => <group>{[...Array(9)].map((_, i) => {
  const z = 6 - i * 2.1, inc = (rnd(i + 300) - 0.5) * 0.25, quebrado = i === 5;
  return <group key={i}>
    <mesh position={[-3.9, 0.6, z]} rotation={[inc, 0, (rnd(i + 301) - 0.5) * 0.2]}><cylinderGeometry args={[0.06, 0.07, quebrado ? 0.7 : 1.3, 6]} /><M cor="#6A5038" map={T.madeira()} /></mesh>
    {!quebrado && i < 8 && [0.45, 0.8, 1.1].map((y, j) => <mesh key={j} position={[-3.9, y - (i === 4 ? 0.25 * j * 0.3 : 0), z - 1.05]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.006, 0.006, 2.1, 3]} /><M cor="#7A7A7A" /></mesh>)}
  </group>;
})}</group>;

const PlacaTrilha = () => {
  const tx = useCanvas(512, 200, (c) => {
    c.fillStyle = "#6A4A2E"; c.fillRect(0, 0, 512, 200);
    for (let i = 0; i < 12; i++) { c.fillStyle = "rgba(40,25,15,0.4)"; c.fillRect(0, i * 17, 512, 2); }
    c.fillStyle = "#E8DCC0"; c.font = "bold 92px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("TRILHA", 256, 92);
    c.font = "bold 40px sans-serif"; c.fillText("→ 1,2 km", 300, 165);
    c.fillStyle = "rgba(70,90,50,0.6)"; c.fillRect(0, 170, 140, 30); c.fillRect(430, 0, 82, 40);
  }, "placa-trilha");
  return <group position={[2.1, 0, 5.6]} rotation={[0, -0.3, 0.06]}>
    <mesh position={[0, 0.7, 0]}><boxGeometry args={[0.12, 1.4, 0.12]} /><M cor="#5A4230" map={T.madeira()} /></mesh>
    <mesh position={[0, 1.35, 0.07]} rotation={[0, 0, -0.05]}><boxGeometry args={[1.1, 0.43, 0.04]} /><M cor="#6A4A2E" /></mesh>
    <mesh position={[0, 1.35, 0.095]} rotation={[0, 0, -0.05]}><planeGeometry args={[1.08, 0.42]} /><M cor="#fff" map={tx} liso /></mesh>
  </group>;
};

const Riacho = () => (
  <group position={[0, 0, Z_RIACHO]}>
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[40, 1.8]} /><M cor="#2E4A4A" map={T.agua()} liso /></mesh>
    {[...Array(22)].map((_, i) => <Pedra key={i} p={[-18 + i * 1.7 + rnd(i + 500) * 0.6, 0, (i % 2 ? 1 : -1) * (0.95 + rnd(i + 501) * 0.2)]} s={0.18 + rnd(i + 502) * 0.15} k={i + 500} />)}
    {/* pinguela: duas tábuas e um corrimão de galho */}
    <group position={[trilhaX(Z_RIACHO), 0, 0]}>
      <mesh position={[-0.16, 0.1, 0]}><boxGeometry args={[0.28, 0.06, 2.8]} /><M cor="#7A5A3A" map={T.madeira()} /></mesh>
      <mesh position={[0.16, 0.12, 0]} rotation={[0, 0.03, 0.03]}><boxGeometry args={[0.28, 0.06, 2.8]} /><M cor="#6E5034" map={T.madeira()} /></mesh>
      {[-1.2, 1.2].map((z) => <mesh key={z} position={[0.55, 0.45, z]}><cylinderGeometry args={[0.04, 0.05, 0.9, 6]} /><M cor="#5A4230" /></mesh>)}
      <mesh position={[0.55, 0.88, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.03, 0.035, 2.6, 6]} /><M cor="#5A4230" /></mesh>
    </group>
  </group>
);

const Cupinzeiro = () => (
  <group position={[2.9, 0, -3.6]}>
    <mesh position={[0, 0.65, 0]}><coneGeometry args={[0.55, 1.3, 9, 3]} /><M cor="#9A5A34" /></mesh>
    <mesh position={[0.22, 0.95, 0.12]} rotation={[0, 0, -0.15]}><coneGeometry args={[0.2, 0.8, 7]} /><M cor="#8A4E2C" /></mesh>
    <mesh position={[-0.2, 0.75, -0.1]} rotation={[0, 0, 0.2]}><coneGeometry args={[0.18, 0.6, 7]} /><M cor="#A4653C" /></mesh>
    {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.cos(i * 1.3) * 0.42, 0.2 + rnd(i + 60) * 0.5, Math.sin(i * 1.3) * 0.42]} scale={[1, 0.7, 1]}><dodecahedronGeometry args={[0.13, 0]} /><M cor="#8A4E2C" /></mesh>)}
  </group>
);
const Bambuzal = () => <group position={[-6, 0, -19]}>{[...Array(26)].map((_, i) => {
  const x = (rnd(i + 700) - 0.5) * 2.2, z = (rnd(i + 701) - 0.5) * 2.2, h = 6 + rnd(i + 702) * 3, inc = (rnd(i + 703) - 0.5) * 0.25;
  return <group key={i} position={[x, 0, z]} rotation={[inc, 0, inc * 0.8]}>
    <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[0.05, 0.06, h, 6]} /><M cor={i % 3 ? "#7A9A3A" : "#8AA848"} /></mesh>
    {[0.3, 0.55, 0.8].map((k) => <mesh key={k} position={[0, h * k, 0]}><cylinderGeometry args={[0.065, 0.065, 0.04, 6]} /><M cor="#5E7A2A" /></mesh>)}
    <mesh position={[0.2, h, 0]} rotation={[0, i, 0.6]} scale={[1, 0.3, 0.5]}><icosahedronGeometry args={[0.6, 0]} /><M cor="#6E9A3A" /></mesh>
  </group>;
})}</group>;
const Teia = () => <mesh position={[2.7, 1.9, -10.2]} rotation={[0, -0.4, 0]} userData={{ semSombra: true }}><planeGeometry args={[1.3, 1.3]} /><meshBasicMaterial map={T.teia()} transparent depthWrite={false} side={THREE.DoubleSide} /></mesh>;
const Ninho = ({ p }: { p: V3 }) => <group position={p}>
  <mesh scale={[1, 0.5, 1]}><torusGeometry args={[0.13, 0.07, 6, 10]} /><M cor="#7A5A34" /></mesh>
  {[0, 1, 2].map((i) => <mesh key={i} position={[Math.cos(i * 2) * 0.05, 0.04, Math.sin(i * 2) * 0.05]} scale={[1, 1.3, 1]}><sphereGeometry args={[0.035, 8, 6]} /><M cor="#D8E4E0" /></mesh>)}
</group>;
const Toco = () => {
  const aneis = useCanvas(256, 256, (c) => { c.fillStyle = "#B08A5A"; c.fillRect(0, 0, 256, 256); for (let r = 8; r < 128; r += 9) { c.strokeStyle = r % 2 ? "#8A6638" : "#9A7446"; c.lineWidth = 3; c.beginPath(); c.arc(128, 128, r, 0, 6.3); c.stroke(); } c.strokeStyle = "#5A3E22"; c.lineWidth = 4; c.beginPath(); c.moveTo(128, 128); c.lineTo(200, 40); c.stroke(); }, "toco-aneis");
  return <group position={CLAREIRA}>
    <mesh position={[0, 0.27, 0]}><cylinderGeometry args={[0.6, 0.72, 0.55, 12]} /><M cor="#5A4230" map={T.casca()} /></mesh>
    <mesh position={[0, 0.551, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.6, 12]} /><M cor="#fff" map={aneis} /></mesh>
    <Raizes r={0.6} s={55} />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <Pedra key={i} p={[Math.cos(i * 0.9 + 0.3) * (R_CLAREIRA - 0.6), 0, Math.sin(i * 0.9 + 0.3) * (R_CLAREIRA - 0.6)]} s={0.22 + rnd(i + 80) * 0.15} k={i + 80} />)}
    {[...Array(46)].map((_, i) => { const a = rnd(i + 820) * 6.28, d = 1.2 + rnd(i + 821) * (R_CLAREIRA - 1.6); return <Tufo key={i} p={[Math.cos(a) * d, 0, Math.sin(a) * d]} k={i + 820} flor={i % 4 === 0} />; })}
    <mesh position={[-2.6, 0.2, 2.2]} rotation={[0, 0.9, Math.PI / 2]}><cylinderGeometry args={[0.18, 0.22, 2.2, 8]} /><M cor="#5A4230" map={T.casca()} /></mesh>{/* tora de sentar */}
    <group position={[2.4, 0, 1.6]}>{[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} position={[Math.cos(i) * 0.35, 0.08, Math.sin(i) * 0.35]} scale={[1, 0.6, 1]}><dodecahedronGeometry args={[0.12, 0]} /><M cor="#6A6A64" /></mesh>)}</group>{/* roda de pedras (fogueira velha) */}
  </group>;
};
const Estrada = () => (
  <group position={[0, 0, 11.2]}>
    <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[80, 4.4]} /><M cor="#9A6A42" map={tex("fl-estrada", (c, w) => { c.fillStyle = "#A06E44"; c.fillRect(0, 0, w, w); c.fillStyle = "#8A5A36"; c.fillRect(0, w * 0.22, w, w * 0.12); c.fillRect(0, w * 0.66, w, w * 0.12); pontilhado(c, w, 1500, "rgba(60,35,15,0.35)", 2); }, [12, 1])} liso /></mesh>
    {[...Array(6)].map((_, i) => <Pedra key={i} p={[-14 + i * 5.3, 0, 2.6 + rnd(i) * 0.4]} s={0.15} k={i + 600} />)}
    <mesh position={[9, 0.75, 2.7]}><cylinderGeometry args={[0.07, 0.08, 1.5, 6]} /><M cor="#6A5038" /></mesh>{/* marco de km */}
    <mesh position={[9, 1.35, 2.75]}><boxGeometry args={[0.35, 0.25, 0.04]} /><M cor="#E8E2D0" /></mesh>
  </group>
);

// ---------- floresta em volta (fixa) ----------
type Item = { p: V3; tipo: TipoArvore; s: number; h: number };
const longeDaTrilha = (x: number, z: number) => {
  if (z > 9.5 && z < 13) return false; // a estrada
  if (z > -21 && z < 9.5 && Math.abs(x - trilhaX(z)) < 1.9) return false;
  if (Math.hypot(x - CLAREIRA[0], z - CLAREIRA[2]) < R_CLAREIRA + 0.8) return false;
  if (Math.hypot(x - MARCO[0], z - MARCO[2]) < 3) return false;
  if ([[-3.5, -11.6], [2.0, -10.5], [3.4, -9.9]].some(([a, b]) => Math.hypot(x - a, z - b) < 2)) return false; // árvores do ninho e da teia
  if (Object.values(ENCAIXES).some((e) => Math.hypot(x - e.p[0], z - e.p[2]) < 1.3)) return false; // encaixes livres
  if (Math.hypot(x + 6, z + 19) < 1.8 || Math.hypot(x + 2.8, z + 1.5) < 1.8 || Math.hypot(x - 2.9, z + 3.6) < 1.2) return false;
  return Math.abs(z - Z_RIACHO) > 1.3;
};
/** As árvores da mata: geradas UMA vez com semente fixa (2026). Nunca mude a semente. */
const ARVORES: Item[] = (() => {
  const out: Item[] = []; let i = 0;
  while (out.length < 78 && i < 2000) {
    const x = (rnd(2026 + i * 3) - 0.5) * 34, z = 9 - rnd(2026 + i * 3 + 1) * 50; i++;
    if (!longeDaTrilha(x, z) || out.some((a) => Math.hypot(a.p[0] - x, a.p[2] - z) < 2.1)) continue;
    const k = rnd(2026 + i * 7), tipo: TipoArvore = k < 0.38 ? "grossa" : k < 0.72 ? "fina" : k < 0.84 ? "embauba" : k < 0.93 ? "palmeira" : "seca";
    out.push({ p: [x, 0, z], tipo, s: out.length * 11 + 3, h: tipo === "grossa" ? 7 + rnd(i) * 4 : tipo === "fina" ? 5 + rnd(i) * 3 : tipo === "palmeira" ? 6 + rnd(i) * 2 : 6 + rnd(i) * 3 });
  }
  return out;
})();
/** Parede de mata ao longe (barata: tronco + uma copa), em volta de tudo. */
const MataLonge = () => <>{[...Array(90)].map((_, i) => {
  const a = (i / 90) * 6.28, d = 27 + rnd(i + 1100) * 8, x = Math.cos(a) * d * 0.9, z = -12 + Math.sin(a) * d * 1.15, h = 8 + rnd(i + 1101) * 6;
  return <group key={i} position={[x, 0, z]}>
    <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[0.25, 0.35, h, 6]} /><M cor="#4A3828" /></mesh>
    <mesh position={[0, h, 0]} scale={[1, 0.8, 1]}><icosahedronGeometry args={[2.6 + rnd(i) * 1.2, 0]} /><M cor={VERDES[i % VERDES.length]} /></mesh>
  </group>;
})}</>;
/** Morro com relevo: cone com os vértices empurrados (fixo pela semente). */
const morroGeo = (k: number) => {
  const g = new THREE.ConeGeometry(1, 1, 14, 6), pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); if (y > 0.49) continue; const f = 1 + (rnd(k * 97 + i) - 0.5) * 0.35 * (0.5 - y); pos.setX(i, pos.getX(i) * f); pos.setZ(i, pos.getZ(i) * f); pos.setY(i, y + (rnd(k * 31 + i) - 0.5) * 0.06); }
  g.computeVertexNormals(); return g;
};
const Serra = () => {
  const geos = React.useMemo(() => [...Array(14)].map((_, i) => morroGeo(i)), []);
  return <>{geos.map((g, i) => {
    const longe = i >= 7, a = -Math.PI / 2 + ((i % 7) - 3) * 0.5 + (longe ? 0.25 : 0), d = (longe ? 130 : 92) + rnd(i + 1200) * 18;
    const r = 30 + rnd(i) * 16, h = (longe ? 45 : 30) + rnd(i + 1201) * 18;
    return <mesh key={i} geometry={g} position={[Math.cos(a) * d, h / 2 - 3, Math.sin(a) * d]} scale={[r, h, r * 0.8]}><M cor={longe ? "#5A6E78" : i % 2 ? "#3E5A44" : "#4A6650"} /></mesh>;
  })}</>;
};

const CHAO_PLANTAS = (() => {
  const s: { p: V3; k: number; tipo: "sam" | "bro" | "ped" | "gra" | "cog" }[] = [];
  for (let i = 0; i < 340; i++) {
    const x = (rnd(3000 + i * 2) - 0.5) * 30, z = 9 - rnd(3001 + i * 2) * 44;
    if (z > 9.5 && z < 13) continue;
    const naTrilha = z > -21 && z < 9.5 && Math.abs(x - trilhaX(z)) < 0.9;
    if (naTrilha || Math.hypot(x - CLAREIRA[0], z - CLAREIRA[2]) < 1.2 || Math.abs(z - Z_RIACHO) < 1) continue;
    const k = rnd(3100 + i);
    s.push({ p: [x, 0, z], k: i, tipo: k < 0.42 ? "sam" : k < 0.55 ? "bro" : k < 0.75 ? "ped" : k < 0.93 ? "gra" : "cog" });
  }
  return s;
})();

/** Raízes atravessando a trilha (fixas). */
const RaizesTrilha = () => <>{[2.5, -1.2, -4.4, -10.5, -17.6].map((z, i) => (
  <mesh key={i} position={[trilhaX(z), 0.015, z]} rotation={[0, 0.3 + rnd(i) * 0.6, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.05, 1.9, 6]} /><M cor="#4E3A28" /></mesh>
))}</>;

/** Chão: folhiço, a trilha de terra (fita que acompanha trilhaX) e a grama da clareira. */
const Chao = () => {
  const geo = React.useMemo(() => {
    const zs: number[] = []; for (let z = 10; z >= -22; z -= 0.5) zs.push(z);
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    zs.forEach((z, i) => { const x = trilhaX(z), w = 0.75 + 0.15 * Math.sin(z * 0.7); pos.push(x - w, 0.012, z, x + w, 0.012, z); uv.push(0, i * 0.25, 1, i * 0.25); if (i) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i); });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }, []);
  return <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -12]}><planeGeometry args={[220, 220]} /><M cor="#4E3B24" map={T.folhico()} liso /></mesh>
    <mesh geometry={geo}><meshToonMaterial color="#ffffff" map={T.terra()} side={THREE.DoubleSide} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[CLAREIRA[0], 0.008, CLAREIRA[2]]}><circleGeometry args={[R_CLAREIRA, 24]} /><M cor="#fff" map={T.grama()} liso /></mesh>
  </>;
};

// ---------- camadas ----------
const LUZ: Record<Hora, { dir: V3; cor: string; i: number; ceu: string; chao: string; hemi: number; amb: number; nevoa: string; dens: number; u: number; v: number }> = {
  dia: { dir: [0.5, 1, 0.35], cor: "#FFEFC8", i: 2.3, ceu: "#CFE6FF", chao: "#5A4A2A", hemi: 1.0, amb: 0.15, nevoa: "#B8CDBA", dens: 0.014, u: 0.12, v: 0.15 },
  entardecer: { dir: [-0.4, 0.28, -1], cor: "#FF9E58", i: 2.0, ceu: "#FFB98A", chao: "#2A1E18", hemi: 0.65, amb: 0.13, nevoa: "#C98C6A", dens: 0.02, u: 0.22, v: 0.42 },
  noite: { dir: [-0.35, 1, -0.5], cor: "#A6BEFF", i: 1.05, ceu: "#33467A", chao: "#0B0D12", hemi: 0.5, amb: 0.12, nevoa: "#0E1628", dens: 0.032, u: 0.3, v: 0.2 },
  madrugada: { dir: [-0.3, 1, -0.4], cor: "#B8C4D8", i: 0.7, ceu: "#4A5568", chao: "#14161C", hemi: 0.55, amb: 0.14, nevoa: "#5E6878", dens: 0.05, u: 0.3, v: 0.3 },
};
/** Luz, céu e névoa da hora (ponha dentro do canvas junto com <Floresta />). `foco` = onde a câmera está (sombras em volta). */
export const LuzFloresta = ({ hora, clima = "limpo", foco = [0, 0, -6], mapa }: { hora: Hora; clima?: Clima; foco?: V3; mapa?: boolean }) => {
  const l = LUZ[hora], chuva = clima === "chuva", neb = clima === "neblina";
  const nevoa = chuva ? new THREE.Color(l.nevoa).lerp(new THREE.Color("#5A6670"), 0.4) : new THREE.Color(l.nevoa);
  return <>
    <Astro dir={l.dir} cor={l.cor} intensidade={l.i * (chuva ? 0.45 : neb ? 0.7 : 1)} foco={foco} />
    <hemisphereLight args={[l.ceu, l.chao, l.hemi]} />
    <ambientLight intensity={l.amb} />
    <directionalLight position={[-l.dir[0] * 40, 20, -l.dir[2] * 40]} intensity={l.i * 0.25} color={hora === "dia" ? "#FFE8C0" : l.ceu} />{/* contorno */}
    <Ceu hora={hora} u={l.u} v={l.v} y={foco[1]} />
    <fogExp2 attach="fog" args={[nevoa, l.dens * (neb ? 2.4 : chuva ? 1.5 : 1) * (mapa ? 0.3 : 1)]} />
  </>;
};

/** A floresta inteira. `t` em segundos (só anima bichos, vento e chuva). */
/** `mapa` tira as copas (só para o plano de cima da aprovação, para ver o chão e os encaixes). */
export const Floresta = ({ hora, clima = "limpo", t = 0, foco = [0, 0, -6], mapa }: { hora: Hora; clima?: Clima; t?: number; foco?: V3; mapa?: boolean }) => {
  const balanco = clima === "vento" ? Math.sin(t * 1.3) * 0.035 : 0;
  const noite = hora === "noite" || hora === "madrugada";
  const rasteiras = noite || clima === "neblina" ? 34 : hora === "entardecer" ? 10 : 0;
  return <group>
    <Chao />
    <Estrada />
    <RaizesTrilha />
    {ARVORES.map((a, i) => <group key={i} rotation={[0, 0, balanco * (i % 3 ? 1 : -0.7)]}><Arvore {...a} semCopa={mapa} /></group>)}
    <ArvoreMarco />
    <ArvoreCaida />
    <TroncoOco />
    <Cerca />
    <PlacaTrilha />
    <Riacho />
    <Cupinzeiro />
    <Bambuzal />
    <Teia />
    <Arvore p={[-3.5, 0, -11.6]} tipo="grossa" s={901} h={8.5} semCopa={mapa} />
    <Arvore p={[2.0, 0, -10.5]} tipo="fina" s={902} h={6.5} semCopa={mapa} />
    <Arvore p={[3.4, 0, -9.9]} tipo="fina" s={903} h={7} semCopa={mapa} />
    <Ninho p={[-2.2, 2.9, -11.6]} />
    <mesh position={[-2.2, 2.82, -11.6]} rotation={[0, 0.4, Math.PI / 2 - 0.1]}><cylinderGeometry args={[0.05, 0.08, 2.4, 6]} /><M cor="#4E3A28" /></mesh>{/* galho do ninho */}
    <Toco />
    {!mapa && <MataLonge />}
    <Serra />
    {CHAO_PLANTAS.map((c) => c.tipo === "sam" ? <Samambaia key={c.k} p={c.p} s={0.8 + rnd(c.k) * 0.6} k={c.k} /> : c.tipo === "bro" ? <Bromelia key={c.k} p={c.p} k={c.k} cor={c.k % 3 ? "#C8486A" : "#E07A2A"} />
      : c.tipo === "ped" ? <Pedra key={c.k} p={c.p} s={0.15 + rnd(c.k) * 0.3} k={c.k} /> : c.tipo === "gra" ? <Graveto key={c.k} p={[c.p[0], 0.03, c.p[2]]} k={c.k} /> : <Cogumelos key={c.k} p={c.p} k={c.k} />)}
    {[[-1.4, 6.5, -5.5, 4.2], [2.3, 7.2, -8.6, 5], [-1.9, 6.8, -13, 4.6], [1.6, 7.6, -17, 5.5], [-2.5, 6, 1.5, 3.8], [3.2, 6.5, -1.8, 4.4], [-3.3, 7, -22, 5]].map(([x, y, z, c], i) => <Cipo key={i} topo={[x, y, z]} comp={c} k={i * 3} />)}
    {/* camadas da hora e do clima */}
    {[...Array(rasteiras)].map((_, i) => <Rasteira key={i} p={[(rnd(i + 4000) - 0.5) * 24, 0.25 + rnd(i + 4001) * 0.35, 8 - rnd(i + 4002) * 40]} w={5 + rnd(i + 4003) * 5} cor={noite ? "#8FA2C0" : "#D8B49A"} opac={clima === "neblina" ? 0.32 : 0.2} />)}
    {hora === "noite" && clima !== "chuva" && <VagaLumes area={[[-8, 0.4, -30], [8, 2.6, 6]]} n={46} t={t} />}
    {hora === "dia" && !mapa && <RaiosDeSol />}
    {clima === "chuva" && <>
      <Chuva centro={[foco[0], 0, foco[2]]} t={t} />
      {[...Array(14)].map((_, i) => { const z = 8 - i * 2.2; return <mesh key={i} position={[trilhaX(z) + (rnd(i + 5000) - 0.5) * 0.8, 0.02, z]} rotation={[-Math.PI / 2, 0, rnd(i) * 3]} scale={[1, 0.45 + rnd(i + 5002) * 0.4, 1]} userData={{ semSombra: true }}><circleGeometry args={[0.2 + rnd(i + 5001) * 0.3, 9]} /><meshBasicMaterial color={noite ? "#141A26" : "#5E6A74"} transparent opacity={0.5} depthWrite={false} /></mesh>; })}
    </>}
  </group>;
};

/** Raios de sol entrando pelos buracos da copa (só de dia). */
const RaiosDeSol = () => {
  const tx = useCanvas(64, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "rgba(255,240,190,0.9)"); g.addColorStop(1, "rgba(255,240,190,0)"); c.fillStyle = g; c.fillRect(0, 0, 64, 256); const h = c.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, "rgba(0,0,0,1)"); h.addColorStop(0.5, "rgba(0,0,0,0)"); h.addColorStop(1, "rgba(0,0,0,1)"); c.globalCompositeOperation = "destination-out"; c.fillStyle = h; c.fillRect(0, 0, 64, 256); }, "raio-sol");
  return <>{[[-1.5, -4], [1.8, -9], [0.4, -16], [-2.6, 2], [2.4, -22], [-0.8, -27]].map(([x, z], i) => (
    <mesh key={i} position={[x + 1.6, 4.5, z + 1.1]} rotation={[0.3, 0, 0.42]} userData={{ semSombra: true }}><planeGeometry args={[0.9 + rnd(i) * 0.8, 10]} /><meshBasicMaterial map={tx} transparent opacity={0.28} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} fog={false} /></mesh>
  ))}</>;
};

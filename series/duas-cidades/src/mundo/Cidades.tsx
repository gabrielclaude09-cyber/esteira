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

const M = ({ cor, map, lado, brilho }: { cor: string; map?: THREE.Texture; lado?: THREE.Side; brilho?: number }) =>
  <meshToonMaterial gradientMap={GRAD} color={map ? "#ffffff" : cor} map={map} side={lado} emissive={cor} emissiveIntensity={brilho ?? 0} />;
const Plano = ({ p, r, w, h, cor, map }: { p: V3; r?: V3; w: number; h: number; cor: string; map?: THREE.Texture }) => (
  <mesh position={p} rotation={r} receiveShadow><planeGeometry args={[w, h]} /><M cor={cor} map={map} /></mesh>
);
const Bloco = ({ p, s, cor, map, r }: { p: V3; s: V3; cor: string; map?: THREE.Texture; r?: V3 }) => (
  <mesh position={p} rotation={r}><boxGeometry args={s} /><M cor={cor} map={map} /></mesh>
);

// ---------- texturas ----------
const T = {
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

/** Céu de fim de tarde nublado e o horizonte vazio onde o mar recuou. */
const Ceu = ({ topo = false }: { topo?: boolean }) => {
  const tx = useCanvas(16, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#151B22"); g.addColorStop(0.45, "#2B353A"); g.addColorStop(0.52, "#4A5456"); g.addColorStop(0.56, "#1A2422"); g.addColorStop(1, "#0A0F0D");
    c.fillStyle = g; c.fillRect(0, 0, 16, 256);
  }, "ceu-nublado");
  return <mesh position={[0, topo ? 40 : 0, 0]} userData={{ sem: true }}><sphereGeometry args={[140, 24, 16]} /><meshBasicMaterial map={tx} side={THREE.BackSide} toneMapped={false} depthWrite={false} /></mesh>;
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

export const PracaBaixo = () => (
  <group>
    <Ceu />
    <Plano p={[0, 0, 4]} r={[-Math.PI / 2, 0, 0]} w={60} h={50} cor="#2A3329" map={T.lodo()} />
    <Coreto />
    <Igreja />
    <CasaBaixo p={[-12, 0, 13]} ry={Math.PI / 2} semente={1} />
    <CasaBaixo p={[12, 0, 1]} ry={-Math.PI / 2} cor="#38413D" semente={2} />
    <CasaBaixo p={[12, 0, 9]} ry={-Math.PI / 2} cor="#424B46" semente={3} />
    <CasaBaixo p={[6, 0, -2]} ry={Math.PI} semente={4} />
    {[[-3, 0, 2], [8, 0, 3], [-4, 0, 12], [2, 0, -2.5]].map((q, i) => <Poste key={i} p={q as V3} />)}
    {[[1.2, 0, 1.5], [-2.2, 0, 3.4], [6.5, 0, 9.5], [-1, 0, 8.2], [3, 0, 11]].map((q, i) => <Caranguejo key={i} p={q as V3} ry={rnd(i) * 6} />)}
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
    <mesh position={[ESCADA_X, nivel, zDegrau(Math.max(1, nivel / DEGRAU.h)) + 6]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[14, 12]} /><meshToonMaterial gradientMap={GRAD} color="#10302B" emissive="#8FE3C8" emissiveIntensity={0.03} transparent opacity={0.95} />
    </mesh>
    {[...Array(10)].map((_, i) => <mesh key={i} position={[ESCADA_X - 0.8 + i * 0.18, nivel + 0.01, zDegrau(Math.max(1, nivel / DEGRAU.h)) + 0.3 + 0.05 * Math.sin(t * 3 + i)]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.16, 0.05]} /><meshBasicMaterial color="#8FE3C8" transparent opacity={0.5} toneMapped={false} />
    </mesh>)}
  </group>
);

// ---------- Cidade de Cima: o topo e o portão ----------
const Flor = ({ p, cor }: { p: V3; cor: string }) => (
  <group position={p}>{[0, 1, 2, 3, 4].map((i) => { const a = (i / 5) * Math.PI * 2; return <Bola key={i} p={[Math.sin(a) * 0.035, Math.cos(a) * 0.035, 0]} r={0.028} cor={cor} />; })}<Bola p={[0, 0, 0.012]} r={0.02} cor="#F2D46B" /></group>
);
const CasaCima = ({ p, ry, w = 5, semente }: { p: V3; ry: number; w?: number; semente: number }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Bloco p={[0, 2.2, 0]} s={[w, 4.4, 4]} cor="#EDE6D6" map={T.cal()} />
    <mesh position={[0, 4.9, 0]} rotation={[0, 0, 0]} scale={[w / 4.2, 1, 1.2]}><cylinderGeometry args={[0.01, 2.6, 1.2, 4, 1]} /><M cor="#A8553A" map={T.telha()} /></mesh>
    <Bloco p={[0, 1.1, 2.01]} s={[1, 2.2, 0.04]} cor="#5A3A22" />
    {[-1.5, 1.5].map((x) => <group key={x}>
      <Bloco p={[x, 2.6, 2.01]} s={[0.8, 1, 0.04]} cor="#3A5A7A" />
      <Bloco p={[x, 2.05, 2.08]} s={[1, 0.2, 0.18]} cor="#6B4A2E" />
      {[...Array(5)].map((_, i) => <Flor key={i} p={[x - 0.36 + i * 0.18, 2.22, 2.16]} cor={i % 2 ? "#E8556B" : "#F2A541"} />)}
    </group>)}
    {/* do lado do mar, as janelas tampadas com tijolo */}
    {[-1.5, 1.5].map((x) => <Bloco key={"t" + x} p={[x, 2.6, -2.01]} s={[0.8, 1, 0.04]} cor="#8C4A34" map={T.tijolo()} />)}
    <Bola p={[0, 0.02 + rnd(semente) * 0, 0]} r={0.001} cor="#000" />
  </group>
);
const Lampiao = ({ p }: { p: V3 }) => (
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
export const Topo = () => {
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
      <group position={[ESCADA_X, y, z - 13]}>
        <Bloco p={[0, 3.2, 0]} s={[8, 6.4, 4]} cor="#EDE6D6" map={T.cal()} />
        <Bloco p={[0, 7.4, 0]} s={[2.4, 2.4, 2.4]} cor="#EDE6D6" map={T.cal()} />
        <Cil p={[0, 7.5, 1.22]} r={[Math.PI / 2, 0, 0]} r1={0.7} h={0.05} cor="#F7F3EA" />
        <Caixa p={[0, 7.75, 1.26]} s={[0.05, 0.5, 0.02]} cor="#1E1E22" /><Caixa p={[0.18, 7.5, 1.26]} s={[0.36, 0.05, 0.02]} cor="#1E1E22" />
        <Placa p={[0, 5.6, 2.03]} texto="PREFEITURA" w={2.6} h={0.5} fundo="#A8553A" cor="#F7F3EA" fonte={90} />
        {[-3, -1.5, 1.5, 3].map((x) => <Bloco key={x} p={[x, 2.6, 2.01]} s={[0.8, 1.4, 0.04]} cor="#3A5A7A" />)}
      </group>
      {[-2.4, 2.4].map((x) => <Lampiao key={x} p={[ESCADA_X + x, y, z - 2.2]} />)}
      {/* bandeirolas de festa */}
      {[...Array(12)].map((_, i) => <mesh key={i} position={[ESCADA_X - 3 + i * 0.55, y + 3.6 - 0.25 * Math.sin((i / 11) * Math.PI), z - 2.2]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.14, 0.3, 3]} /><M cor={["#E8556B", "#F2A541", "#F7F3EA"][i % 3]} /></mesh>)}
    </group>
  );
};

// ---------- luzes ----------
/** Embaixo: quase breu. Céu nublado frio e fraco; a luz de verdade é a lanterna do celular (na cena, presa à câmera). */
export const LuzBaixo = () => (
  <>
    <hemisphereLight args={["#3A4A50", "#050807", 0.35]} />
    <directionalLight position={[10, 20, 30]} intensity={0.25} color="#6A7E86" />
    <directionalLight position={[-6, 6, -20]} intensity={0.2} color="#8FA0A8" />
  </>
);
/** Em cima: luz quente dos lampiões e um resto de fim de tarde. */
export const LuzCima = () => (
  <>
    <hemisphereLight args={["#FFE2B8", "#3A2A20", 0.45]} />
    <Luz pos={[ESCADA_X - 2, Y_TOPO + 6, Z_PORTAO - 4]} alvo={[ESCADA_X, Y_TOPO + 1, Z_PORTAO + 0.5]} intensidade={2.0} cor="#FFD9A0" angulo={0.9} />
    <directionalLight position={[ESCADA_X + 3, Y_TOPO + 4, Z_PORTAO + 6]} intensity={0.35} color="#9FB4C8" />
    <directionalLight position={[ESCADA_X, Y_TOPO + 3, Z_PORTAO - 8]} intensity={0.9} color="#FFE8CC" />
  </>
);

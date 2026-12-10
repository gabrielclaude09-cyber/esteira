// SALA DE ESTAR (base fixa): sala de casa brasileira de família emendada à sala de jantar.
// Metros. Chão em y = 0, pé-direito 2,7. Câmera: yaw 0 = olhando para −z (a parede da TV).
// Sala: x −3…3 · z −2,5…3. Jantar: x 3…6,5 (arco largo na parede x = 3). Parede do fundo (z = −2,5): porta da frente (x −1,6),
// rack com a TV (x 0,3) e janela (x 2,1). Parede da frente (z = 3, atrás do sofá): arco do corredor (x 2,4). Jantar: porta da cozinha (x 5,6).
import React from "react";
import * as THREE from "three";
import { rnd } from "./pecas";
import { Abajur, Bx, Cl, LaFora, Lustre, Parede, Plano, Porta, Quadrinho, T, Tomada, VentiladorTeto, Janela, desenhoFoto, desenhoPaisagem, desenhoSanto } from "./casa-pecas";
import { Encaixe, Hora, M, V3 } from "./pecas-base";

export type EstadoCasa = "normal" | "natal" | "abandonado";

export const OLHOS: Record<string, V3> = {
  sofa: [0, 1.1, 1.75], porta_frente: [-1.6, 1.6, -1.6], jantar: [4.75, 1.15, 1.2], arco: [2.4, 1.6, 2.6],
};
export const ALVOS: Record<string, V3> = {
  tv: [0.3, 0.95, -2.3], porta_frente: [-1.6, 1.2, -2.5], janela: [2.1, 1.5, -2.5], jantar: [4.75, 0.9, 0.2], estante: [-2.8, 1.2, -1.2],
};
export const ENCAIXES: Record<string, Encaixe> = {
  tela_tv: { p: [0.3, 0.95, -2.2], ry: 0, nota: "a tela da TV: qualquer coisa passa nela (plano 0,92 × 0,52 m)" },
  canto_livre: { p: [-2.45, 0, 0.5], ry: 0.8, nota: "canto livre: árvore de Natal, figura parada" },
  tapete: { p: [0, 0, 0.1], ry: 0, nota: "tapete redondo: o palco" },
  porta_frente: { p: [-1.6, 0, -2.3], ry: 0, nota: "porta da frente: quem bate, sombra no olho mágico" },
  janela: { p: [2.1, 1.5, -2.9], ry: 0, nota: "do lado de fora da janela: rosto, vulto" },
  estante: { p: [-2.75, 1.25, -1.2], ry: Math.PI / 2, nota: "prateleira do meio da estante: objeto-chave, foto antiga" },
  mesa_jantar: { p: [4.75, 0.8, 0.2], ry: 0, nota: "mesa de jantar: ceia, mesa posta" },
  arco_corredor: { p: [2.4, 0, 3.6], ry: Math.PI, nota: "arco do corredor: algo passa ao fundo" },
  porta_cozinha: { p: [5.6, 0, -2.3], ry: 0, nota: "porta da cozinha entreaberta" },
};
export const SOM: Record<Hora, string> = {
  dia: "rua lá fora (carro, criança, cachorro), ventilador de teto, rádio do vizinho",
  entardecer: "rua mais calma, passarinho, panela na cozinha",
  noite: "geladeira zumbindo, relógio cuco, TV chiando baixo, grilo lá fora",
  madrugada: "quase silêncio: tique-taque do cuco, madeira estalando, um carro passando longe",
};

const H = 2.7;

// ---------- móveis ----------
const Sofa = () => (
  <group position={[0, 0, 2.15]}>
    <Bx p={[0, 0.22, 0]} s={[2.1, 0.44, 0.88]} cor="#5C341E" map={T.sofa()} />
    <Bx p={[0, 0.5, 0.05]} s={[1.9, 0.14, 0.78]} cor="#6E4026" map={T.sofa()} />
    <Bx p={[0, 0.86, 0.36]} s={[2.1, 0.72, 0.2]} cor="#5C341E" map={T.sofa()} />
    {[-1, 1].map((l) => <Bx key={l} p={[l * 1.0, 0.64, 0]} s={[0.2, 0.32, 0.88]} cor="#5C341E" map={T.sofa()} />)}
    <mesh position={[0, 0.88, 0.25]} rotation={[0.12, 0, 0]}><planeGeometry args={[1.6, 0.6]} /><M cor="#fff" map={T.croche()} /></mesh>
    {[[-0.65, "#C8A24A"], [0.1, "#A8452F"], [0.7, "#3A6FA8"]].map(([x, c]) => <mesh key={x as number} position={[x as number, 0.72, 0.2]} rotation={[0.3, 0, (x as number) * 0.2]} scale={[1, 1, 0.45]}><boxGeometry args={[0.38, 0.36, 0.3]} /><M cor={c as string} /></mesh>)}
    {[-0.25, -0.05].map((x) => <Bx key={x} p={[x, 0.02, -0.65]} r={[0, x * 2, 0]} s={[0.1, 0.03, 0.26]} cor="#3A6FA8" />)}{/* chinelos */}
  </group>
);
const MesaCentro = () => (
  <group position={[0, 0, 0.35]}>
    <Bx p={[0, 0.4, 0]} s={[1.0, 0.05, 0.55]} cor="#4A2E1C" map={T.madeira("#5A3A24")} />
    {[[-0.45, -0.22], [0.45, -0.22], [-0.45, 0.22], [0.45, 0.22]].map(([x, z]) => <Bx key={`${x}${z}`} p={[x, 0.19, z]} s={[0.05, 0.38, 0.05]} cor="#3A2418" />)}
    <Bx p={[0, 0.12, 0]} s={[0.9, 0.03, 0.45]} cor="#4A2E1C" />{/* prateleira de baixo */}
    <mesh position={[0, 0.426, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.22, 20]} /><M cor="#fff" map={T.croche()} /></mesh>
    <Cl p={[0, 0.5, 0]} r1={0.06} r2={0.04} h={0.14} cor="#2E6A8A" />{/* vaso */}
    {[0, 1, 2].map((i) => <mesh key={i} position={[(rnd(i + 40) - 0.5) * 0.08, 0.6, (rnd(i + 41) - 0.5) * 0.08]}><sphereGeometry args={[0.035, 8, 6]} /><M cor={["#E8556B", "#F2D24A", "#F4F1EA"][i]} /></mesh>)}
    <Bx p={[0.32, 0.435, 0.1]} r={[0, 0.4, 0]} s={[0.05, 0.02, 0.16]} cor="#1E1E22" />{/* controle */}
    <Bx p={[-0.3, 0.435, -0.05]} r={[0, -0.2, 0]} s={[0.22, 0.015, 0.3]} cor="#C24A3A" />{/* revistas */}
    <Bx p={[-0.28, 0.45, -0.03]} r={[0, 0.15, 0]} s={[0.22, 0.012, 0.3]} cor="#2F8A4A" />
    <Bx p={[0, 0.14, 0]} s={[0.4, 0.02, 0.28]} cor="#E8E2D0" />{/* jornal */}
  </group>
);
const TV = ({ tela }: { tela?: React.ReactNode }) => (
  <group position={[0.3, 0, -2.2]}>
    <Bx p={[0, 0.27, 0]} s={[1.6, 0.54, 0.45]} cor="#3A2418" map={T.madeira("#4A2E1C")} />
    {[-0.4, 0.4].map((x) => <Bx key={x} p={[x, 0.27, 0.23]} s={[0.74, 0.42, 0.01]} cor="#2A1A10" />)}
    <Bx p={[-0.45, 0.14, 0.1]} s={[0.4, 0.08, 0.25]} cor="#1E1E22" />{/* aparelho de DVD */}
    <Bx p={[0, 0.58, 0]} s={[0.3, 0.04, 0.2]} cor="#1E1E22" />
    <Bx p={[0, 0.66, 0]} s={[0.05, 0.12, 0.05]} cor="#1E1E22" />
    <Bx p={[0, 0.95, 0]} s={[1.0, 0.6, 0.05]} cor="#141418" />
    <mesh position={[0, 0.95, 0.027]} userData={{ semSombra: true }}><planeGeometry args={[0.92, 0.52]} /><meshBasicMaterial color="#0A0C10" /></mesh>
    {tela && <group position={[0, 0.95, 0.03]}>{tela}</group>}
    <Bx p={[0.6, 0.6, 0.05]} s={[0.1, 0.12, 0.1]} cor="#E8E2D0" />{/* porta-retrato */}
    <mesh position={[-0.62, 0.62, 0.05]}><sphereGeometry args={[0.06, 10, 8]} /><M cor="#F4F1EA" /></mesh>{/* bibelô */}
  </group>
);
const Estante = () => {
  const livros = (y: number, k: number) => [...Array(9)].map((_, i) => <Bx key={`${k}-${i}`} p={[-0.6 + i * 0.09 + rnd(k + i) * 0.01, y + 0.13 + rnd(k + i + 3) * 0.02, 0]} s={[0.07, 0.24 + rnd(k + i + 3) * 0.06, 0.2]} cor={["#7A2A2A", "#2A4A6A", "#C8A24A", "#2F6A4A", "#5A3A6A", "#E8E2D0"][(k + i) % 6]} />);
  return <group position={[-2.8, 0, -1.2]} rotation={[0, Math.PI / 2, 0]}>
    <Bx p={[0, 0.95, -0.12]} s={[1.5, 1.9, 0.04]} cor="#3A2418" map={T.madeira("#4A2E1C")} />
    {[-0.73, 0.73].map((x) => <Bx key={x} p={[x, 0.95, 0]} s={[0.04, 1.9, 0.3]} cor="#4A2E1C" />)}
    {[0.05, 0.5, 0.95, 1.4, 1.88].map((y) => <Bx key={y} p={[0, y, 0]} s={[1.46, 0.03, 0.3]} cor="#5A3A24" />)}
    {livros(0.5, 10)}
    <group position={[0.45, 0.95, 0]}>{[0, 1].map((i) => <Bx key={i} p={[i * 0.12, 0.1, 0]} r={[-0.15, 0, 0]} s={[0.1, 0.14, 0.02]} cor="#C9A14A" />)}</group>
    <mesh position={[-0.4, 1.05, 0]}><sphereGeometry args={[0.07, 10, 8]} /><M cor="#F4F1EA" /></mesh>
    <mesh position={[-0.2, 1.02, 0]} scale={[0.8, 1.2, 0.8]}><sphereGeometry args={[0.05, 10, 8]} /><M cor="#5A9AB8" /></mesh>
    {livros(1.4, 30).slice(0, 5)}
    <Cl p={[0.4, 1.52, 0]} r1={0.08} r2={0.05} h={0.22} cor="#8A3A2A" />{/* vaso */}
    <Bx p={[0, 0.2, 0.02]} s={[1.3, 0.25, 0.25]} cor="#6A4428" />{/* gaveta de baixo */}
    <Bx p={[0.3, 1.98, 0]} s={[0.4, 0.15, 0.25]} cor="#B08A5A" />{/* caixa em cima */}
  </group>;
};
const Poltrona = ({ p, ry }: { p: V3; ry: number }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Bx p={[0, 0.22, 0]} s={[0.8, 0.44, 0.8]} cor="#2F5A4A" />
    <Bx p={[0, 0.48, 0.03]} s={[0.62, 0.12, 0.7]} cor="#3A6A58" />
    <Bx p={[0, 0.8, 0.34]} s={[0.8, 0.66, 0.16]} cor="#2F5A4A" />
    {[-0.36, 0.36].map((x) => <Bx key={x} p={[x, 0.6, 0]} s={[0.14, 0.26, 0.8]} cor="#2F5A4A" />)}
    <mesh position={[0, 0.9, 0.25]} rotation={[0.15, 0, 0]}><planeGeometry args={[0.5, 0.4]} /><M cor="#fff" map={T.croche()} /></mesh>
  </group>
);
const CadeiraBalanco = ({ p, ry }: { p: V3; ry: number }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[-0.24, 0.24].map((x) => <mesh key={x} position={[x, 0.12, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.5, 0.025, 6, 20, 1.2]} /><M cor="#4A2E1C" /></mesh>)}
    <Bx p={[0, 0.45, 0]} s={[0.55, 0.05, 0.5]} cor="#6A4428" />
    <Bx p={[0, 0.5, 0]} s={[0.5, 0.06, 0.46]} cor="#9A6A3A" />
    <Bx p={[0, 0.85, -0.25]} r={[-0.15, 0, 0]} s={[0.55, 0.7, 0.05]} cor="#6A4428" />
    {[-0.26, 0.26].map((x) => <Bx key={"b" + x} p={[x, 0.65, 0]} s={[0.05, 0.05, 0.5]} cor="#4A2E1C" />)}
  </group>
);
const Telefone = () => (
  <group position={[-0.75, 0, -2.25]}>
    <Bx p={[0, 0.35, 0]} s={[0.4, 0.04, 0.3]} cor="#5A3A24" />
    {[[-0.17, -0.12], [0.17, -0.12], [-0.17, 0.12], [0.17, 0.12]].map(([x, z]) => <Bx key={`${x}${z}`} p={[x, 0.17, z]} s={[0.03, 0.34, 0.03]} cor="#3A2418" />)}
    <Bx p={[0, 0.41, 0]} s={[0.2, 0.08, 0.16]} cor="#C24A3A" />
    <Bx p={[0, 0.47, 0]} r={[0, 0, 0]} s={[0.22, 0.04, 0.06]} cor="#A83A2A" />
    <Bx p={[0.1, 0.37, 0.06]} s={[0.14, 0.012, 0.1]} cor="#F2ECE0" />{/* agenda */}
  </group>
);
const Cuco = ({ p }: { p: V3 }) => (
  <group position={p}>
    <Bx p={[0, 0, 0]} s={[0.3, 0.36, 0.13]} cor="#5A3A24" />
    <mesh position={[0, 0.25, 0]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.26, 0.26, 0.15]} /><M cor="#4A2E1C" /></mesh>
    <Cl p={[0, -0.02, 0.07]} r={[Math.PI / 2, 0, 0]} r1={0.09} h={0.01} cor="#EFE3C4" />
    <Bx p={[0, 0.02, 0.078]} r={[0, 0, -0.5]} s={[0.008, 0.07, 0.004]} cor="#1B1214" />
    <Bx p={[0, 0.03, 0.08]} s={[0.006, 0.1, 0.004]} cor="#1B1214" />
    {[-0.06, 0.06].map((x) => <group key={x}><Cl p={[x, -0.43, 0.02]} r1={0.003} h={0.5} cor="#8A7A5A" /><Cl p={[x, -0.72, 0.02]} r1={0.022} h={0.09} cor="#3A2A1A" /></group>)}
  </group>
);
const Planta = ({ p }: { p: V3 }) => (
  <group position={p}>
    <Cl p={[0, 0.18, 0]} r1={0.16} r2={0.12} h={0.36} cor="#A8553A" />
    {[...Array(9)].map((_, i) => <mesh key={i} position={[Math.cos(i * 0.7) * 0.06, 0.65, Math.sin(i * 0.7) * 0.06]} rotation={[Math.sin(i * 0.7) * 0.15, 0, -Math.cos(i * 0.7) * 0.15]}><boxGeometry args={[0.05, 0.7 + rnd(i) * 0.3, 0.012]} /><M cor={i % 2 ? "#3E6A2A" : "#5A8A3A"} /></mesh>)}
  </group>
);
const Jantar = ({ acesas }: { acesas: boolean }) => (
  <group>
    <group position={[4.75, 0, 0.2]}>
      <Bx p={[0, 0.76, 0]} s={[1.0, 0.05, 1.8]} cor="#5A3A24" map={T.madeira("#5A3A24")} />
      <mesh position={[0, 0.79, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.1, 1.9]} /><M cor="#fff" map={T.xadrez("#2F6A8A")} /></mesh>
      {[[-0.42, -0.8], [0.42, -0.8], [-0.42, 0.8], [0.42, 0.8]].map(([x, z]) => <Bx key={`${x}${z}`} p={[x, 0.37, z]} s={[0.06, 0.74, 0.06]} cor="#3A2418" />)}
      <Cl p={[0, 0.84, 0]} r1={0.16} r2={0.1} h={0.08} cor="#C9A14A" />{/* fruteira */}
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.cos(i * 1.3) * 0.08, 0.92, Math.sin(i * 1.3) * 0.08]}><sphereGeometry args={[0.05, 8, 6]} /><M cor={["#E8556B", "#F2C230", "#7AB83A", "#F2A541", "#C24A3A"][i]} /></mesh>)}
      {[-0.55, 0.55].map((x) => [-0.55, 0, 0.55].map((z) => <Cadeira key={`${x}${z}`} p={[x, 0, z]} ry={x < 0 ? Math.PI / 2 : -Math.PI / 2} />))}
    </group>
    {/* cristaleira na parede x = 6,5 */}
    <group position={[6.27, 0, 0.2]} rotation={[0, -Math.PI / 2, 0]}>
      <Bx p={[0, 0.95, 0]} s={[1.4, 1.9, 0.42]} cor="#4A2E1C" map={T.madeira("#4A2E1C")} />
      <mesh position={[0, 1.25, 0.215]}><planeGeometry args={[1.3, 1.1]} /><meshToonMaterial color="#9AB8C8" transparent opacity={0.35} /></mesh>
      {[0.9, 1.3, 1.65].map((y) => <Bx key={y} p={[0, y, 0.05]} s={[1.3, 0.02, 0.3]} cor="#6A4428" />)}
      {[...Array(6)].map((_, i) => <mesh key={i} position={[-0.5 + i * 0.2, 1.05, 0.1]} rotation={[Math.PI / 2 - 0.3, 0, 0]}><cylinderGeometry args={[0.08, 0.08, 0.015, 16]} /><M cor="#F4F1EA" /></mesh>)}
      {[...Array(6)].map((_, i) => <Cl key={"c" + i} p={[-0.5 + i * 0.2, 1.4, 0.1]} r1={0.03} r2={0.025} h={0.12} cor="#C8E0E8" />)}
      <Bx p={[0, 0.35, 0.215]} s={[1.3, 0.6, 0.01]} cor="#3A2418" />
    </group>
    <Lustre p={[4.75, H, 0.2]} aceso={acesas} />
  </group>
);
const Cadeira = ({ p, ry }: { p: V3; ry: number }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Bx p={[0, 0.45, 0]} s={[0.42, 0.04, 0.42]} cor="#5A3A24" />
    <Bx p={[0, 0.47, 0]} s={[0.38, 0.03, 0.38]} cor="#C8A24A" />
    {[[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].map(([x, z]) => <Bx key={`${x}${z}`} p={[x, 0.22, z]} s={[0.035, 0.45, 0.035]} cor="#3A2418" />)}
    <Bx p={[0, 0.8, -0.19]} s={[0.42, 0.5, 0.035]} cor="#5A3A24" />
  </group>
);

// ---------- estados ----------
const ArvoreNatal = ({ p, t }: { p: V3; t: number }) => (
  <group position={p}>
    <Cl p={[0, 0.12, 0]} r1={0.18} r2={0.14} h={0.24} cor="#B8322B" />
    {[0, 1, 2, 3].map((i) => <mesh key={i} position={[0, 0.55 + i * 0.38, 0]}><coneGeometry args={[0.62 - i * 0.13, 0.7, 9]} /><M cor="#1F5E3B" /></mesh>)}
    {[...Array(34)].map((_, i) => { const y = 0.4 + rnd(i + 70) * 1.5, r = (0.62 - (y - 0.4) * 0.33) * 0.95, a = rnd(i + 71) * 6.28, cor = ["#FF4040", "#40FF60", "#4080FF", "#FFE040"][i % 4];
      return <mesh key={i} position={[Math.cos(a) * r, y, Math.sin(a) * r]} userData={{ semSombra: true }}><sphereGeometry args={[0.025, 6, 5]} /><meshBasicMaterial color={(Math.floor(t * 2) + i) % 3 ? cor : "#333"} /></mesh>; })}
    <mesh position={[0, 2.0, 0]}><octahedronGeometry args={[0.09, 0]} /><M cor="#F2B84B" brilho={0.6} /></mesh>
    {[[0.4, 0.3, "#C8302C"], [-0.3, 0.45, "#2F6A8A"], [0.1, -0.45, "#F2B84B"]].map(([x, z, c]) => <Bx key={c as string} p={[x as number, 0.12, z as number]} s={[0.25, 0.24, 0.25]} cor={c as string} />)}
  </group>
);
const Abandono = () => (
  <group>
    <mesh position={[0, 0.75, 2.15]} scale={[1.1, 0.55, 0.5]}><sphereGeometry args={[1, 12, 8]} /><M cor="#DAD4C4" /></mesh>{/* lençol no sofá */}
    <group position={[4.2, 0.2, 1.1]} rotation={[0, 0.4, Math.PI / 2]}><Cadeira p={[0, 0, 0]} ry={0} /></group>{/* cadeira tombada */}
    {[[-2.95, 2.6, -2.45], [6.45, 2.6, 2.95], [2.95, 2.6, -2.45]].map((p, i) => <mesh key={i} position={p as V3} rotation={[0, i * 1.5, 0]} userData={{ semSombra: true }}><planeGeometry args={[0.5, 0.5]} /><meshBasicMaterial color="#E8E8E8" transparent opacity={0.25} side={THREE.DoubleSide} /></mesh>)}
    {[...Array(14)].map((_, i) => <Bx key={i} p={[-2 + rnd(i + 90) * 8, 0.005, -2 + rnd(i + 91) * 4.5]} r={[0, rnd(i) * 3, 0]} s={[0.22, 0.004, 0.3]} cor="#E8E2D0" />)}{/* papéis no chão */}
  </group>
);

// ---------- luz da hora ----------
/** Luz da sala. Dia/entardecer: sol entrando pela janela e porta. Noite: abajur e lustre. Madrugada: só a lua. */
export const LuzSala = ({ hora }: { hora: Hora }) => {
  const sol = { dia: { cor: "#FFF0CC", i: 2.4 }, entardecer: { cor: "#FF9E58", i: 2.0 }, noite: { cor: "#8FA8E0", i: 0.5 }, madrugada: { cor: "#8FA8E0", i: 0.45 } }[hora];
  const claro = hora === "dia" || hora === "entardecer";
  const alvo = React.useMemo(() => { const o = new THREE.Object3D(); o.position.set(1.5, 0, 0); return o; }, []);
  return <>
    <primitive object={alvo} />
    <directionalLight position={[1.5 + 6, hora === "entardecer" ? 3.5 : 8, -12]} target={alvo} color={sol.cor} intensity={sol.i} castShadow
      shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-bias={-0.0006} shadow-normalBias={0.03} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-camera-near={1} shadow-camera-far={40} />
    <hemisphereLight args={[claro ? "#FFF4E0" : "#3A4A70", claro ? "#6A4A30" : "#120E0C", claro ? 1.0 : 0.35]} />
    <ambientLight intensity={claro ? 0.18 : 0.12} />
  </>;
};

/** A sala inteira. `tela` vai dentro da TV. `mapa` tira o teto (plano de cima da aprovação). */
export const Sala = ({ hora, estado = "normal", luzes, t = 0, tela, mapa }: { hora: Hora; estado?: EstadoCasa; luzes?: boolean; t?: number; tela?: React.ReactNode; mapa?: boolean }) => {
  const acesas = luzes ?? (hora === "noite" || hora === "entardecer");
  const papel = T.papel(), taco = T.taco();
  return <group>
    {!mapa && <LaFora p={[2.1, 1.5, -4.6]} ry={0} hora={hora} w={5} h={3.4} />}
    {!mapa && <LaFora p={[2.4, 1.3, 5.5]} ry={Math.PI} hora="noite" w={3} h={2.6} />}{/* fundo do corredor: escuro */}
    {/* chão e teto */}
    <Plano p={[1.75, 0, 0.25]} r={[-Math.PI / 2, 0, 0]} w={9.5} h={5.5} cor="#6E4A2C" map={taco} />
    {!mapa && <Plano p={[1.75, H, 0.25]} r={[Math.PI / 2, 0, 0]} w={9.5} h={5.5} cor="#EDE4D0" map={T.forro()} />}
    {/* paredes */}
    <Parede de={[-3, -2.5]} ate={[6.5, -2.5]} map={papel} vaos={[{ u: 1.4, w: 1.0, y0: 0, h: 2.12 }, { u: 5.1, w: 1.4, y0: 0.9, h: 1.2 }, { u: 8.6, w: 0.9, y0: 0, h: 2.1 }]} />
    <Parede de={[-3, 3]} ate={[-3, -2.5]} map={papel} />
    {!mapa && <Parede de={[6.5, -2.5]} ate={[6.5, 3]} map={T.papel("#D8E0CC", "#C4CEB6")} />}
    {!mapa && <Parede de={[6.5, 3]} ate={[-3, 3]} map={papel} vaos={[{ u: 4.1, w: 1.1, y0: 0, h: 2.2 }]} />}
    <Parede de={[3, 3]} ate={[3, -2.5]} map={papel} vaos={[{ u: 3.0, w: 2.6, y0: 0, h: 2.25 }]} />
    {/* corredor atrás do arco: paredes curtas no escuro */}
    {!mapa && [1.85, 2.95].map((x) => <Plano key={x} p={[x, 1.35, 4.2]} r={[0, Math.PI / 2, 0]} w={2.4} h={2.7} cor="#8A7A5A" map={papel} lado={THREE.DoubleSide} />)}
    <Porta p={[-1.6, 0, -2.5]} ry={0} olho />
    <Bx p={[-1.6, 0.006, -2.15]} s={[0.7, 0.012, 0.4]} cor="#7A5A3A" />{/* capacho */}
    <Porta p={[5.6, 0, -2.5]} ry={0} aberta={0.55} cor="#E8E2D0" />
    {!mapa && <Plano p={[5.6, 1.1, -3.2]} w={1.2} h={2.4} cor="#1A1814" />}{/* a cozinha no escuro */}
    <Janela p={[2.1, 1.5, -2.5]} ry={0} />
    {/* móveis */}
    <Sofa />
    <MesaCentro />
    <mesh position={[0, 0.006, 0.1]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.95, 40]} /><M cor="#fff" map={T.barbante()} /></mesh>
    <TV tela={tela} />
    <Estante />
    <Poltrona p={[-1.75, 0, 1.25]} ry={-0.7} />
    <CadeiraBalanco p={[1.95, 0, 1.1]} ry={-2.5} />
    <Telefone />
    <group position={[-1.35, 0, 2.3]}><Bx p={[0, 0.27, 0]} s={[0.4, 0.54, 0.4]} cor="#5A3A24" map={T.madeira()} /><Abajur p={[0, 0.54, 0]} aceso={acesas} /></group>
    <Planta p={[-2.6, 0, -2.2]} />
    <Cuco p={[-0.75, 1.95, -2.44]} />
    <Quadrinho p={[0.3, 1.95, -2.47]} w={0.36} h={0.46} oval chave="sala-casamento" desenho={desenhoFoto("#D8CFB8", ["#3A2A20", "#F4F0E6"])} />
    <Quadrinho p={[-2.97, 1.7, 1.9]} r={[0, Math.PI / 2, 0]} w={0.34} h={0.44} chave="sala-santo" desenho={desenhoSanto} />
    <Quadrinho p={[0, 1.7, 2.97]} r={[0, Math.PI, 0]} w={0.9} h={0.6} chave="sala-paisagem" desenho={desenhoPaisagem} moldura="#6A4428" />
    <Quadrinho p={[3.03, 1.75, -2.0]} r={[0, Math.PI / 2, 0]} w={0.3} h={0.42} chave="sala-folhinha" moldura="#F4F1E8" desenho={(c) => { c.fillStyle = "#F4F1E8"; c.fillRect(0, 0, 256, 358); c.fillStyle = "#2F6A8A"; c.fillRect(0, 0, 256, 70); c.fillStyle = "#fff"; c.font = "bold 30px sans-serif"; c.textAlign = "center"; c.fillText("MERCADINHO", 128, 46); c.fillStyle = "#333"; c.font = "18px sans-serif"; for (let i = 0; i < 31; i++) c.fillText(String(i + 1), 30 + (i % 7) * 33, 130 + Math.floor(i / 7) * 40); }} />
    <Quadrinho p={[4.75, 1.75, -2.47]} w={1.1} h={0.55} chave="jantar-paisagem" moldura="#6A4428" desenho={desenhoPaisagem} />
    <Tomada p={[1.25, 0.32, -2.48]} ry={0} />
    <Tomada p={[-2.98, 0.32, 0.3]} ry={Math.PI / 2} />
    {!mapa && <VentiladorTeto p={[0, H, 0.3]} giro={t * 6} />}
    <Jantar acesas={acesas} />
    {estado === "natal" && <ArvoreNatal p={ENCAIXES.canto_livre.p} t={t} />}
    {estado === "abandonado" && <Abandono />}
  </group>;
};

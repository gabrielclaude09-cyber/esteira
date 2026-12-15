// COZINHA + ÁREA DE SERVIÇO (base fixa). Metros. Chão em y = 0, pé-direito 2,7. Câmera: yaw 0 = olhando para −z (a pia).
// Cozinha: x −2,2…2,2 · z −2…2. Fundo (z = −2): bancada com pia e janela de grade (x −1,2), geladeira com a TV em cima (x 0,25)
// e a porta dos fundos com vidro (x 1,4) que dá na área de serviço (x 0,6…2,2 · z −2…−3,8: tanque, máquina, varal de teto).
// Esquerda (x = −2,2): fogão e botijão. Direita (x = 2,2): porta do porão (z 0,6). Frente (z = 2): passagem da casa (x −1,4).
// Mesa de 4 lugares no meio. Camadas: hora, lâmpada fria (acesa/apagada), apagão com a geladeira aberta, estado (normal, natal, abandonado).
import React from "react";
import * as THREE from "three";
import { rnd, usePlaca } from "./pecas";
import { Bx, Cl, LaFora, Parede, Plano, T, azulejo } from "./casa-pecas";
import { tex } from "./acabamento";
import { Encaixe, Hora, M, V3 } from "./pecas-base";
import type { EstadoCasa } from "./sala";

export const OLHOS: Record<string, V3> = {
  entrada: [-1.3, 1.6, 1.8], canto: [1.8, 1.6, 1.75], mesa: [0.1, 1.15, 1.2], pia: [-1.2, 1.6, -0.9], porta_porao: [1.5, 1.6, 0.6],
};
export const ALVOS: Record<string, V3> = { porta_fundos: [1.4, 1.2, -2], pia: [-1.2, 1.0, -2], geladeira: [0.25, 1.0, -1.3], porta_porao: [2.2, 1.1, 0.6], mesa: [0.4, 0.75, 0.6] };
export const ENCAIXES: Record<string, Encaixe> = {
  porta_fundos: { p: [1.4, 0, -2.5], ry: 0, nota: "atrás do vidro da porta dos fundos (na área): vulto, mão no vidro" },
  geladeira: { p: [0.25, 1.0, -1.25], ry: 0, nota: "geladeira: bilhete no ímã, algo dentro (porta abre)" },
  mesa: { p: [0.4, 0.78, 0.6], ry: 0, nota: "mesa: mesa posta, ceia, objeto-chave" },
  porta_porao: { p: [2.2, 0, 0.6], ry: -Math.PI / 2, nota: "porta do porão: barulho, fresta, trancada" },
  tela_tv: { p: [0.25, 1.98, -1.62], ry: 0, nota: "TV pequena em cima da geladeira: notícia, chiado" },
  janela: { p: [-1.2, 1.5, -2.5], ry: 0, nota: "do lado de fora da janela da pia: rosto, quintal" },
  fogao: { p: [-1.9, 0.92, -0.7], ry: Math.PI / 2, nota: "fogão: panela, fogo aceso, chaleira" },
  area_servico: { p: [1.4, 0, -3.0], ry: 0, nota: "área de serviço: figura entre as roupas do varal" },
  passagem: { p: [-1.4, 0, 2.3], ry: Math.PI, nota: "passagem para o resto da casa: alguém chegando" },
};
export const SOM: Record<Hora, string> = {
  dia: "rádio no balcão, panela de pressão, rua lá fora",
  entardecer: "água fervendo, louça, passarinho no quintal",
  noite: "geladeira zumbindo, torneira pingando, relógio, reator da lâmpada",
  madrugada: "geladeira, relógio, um estalo no porão",
};

const H = 2.7;
const PINTURA = "#EFE2B8";
const FORMICA = "#E9E4D6";

// ---------- móveis ----------
const Bancada = ({ suja }: { suja: boolean }) => (
  <group>
    {/* balcão de fórmica ao longo do fundo (x −2,2…−0,25) */}
    <Bx p={[-1.225, 0.43, -1.7]} s={[1.95, 0.86, 0.6]} cor={FORMICA} />
    {[-2.0, -1.55, -0.85, -0.45].map((x) => <group key={x}><Bx p={[x, 0.43, -1.395]} s={[0.36, 0.74, 0.01]} cor="#DCD5C2" /><Bx p={[x + 0.13, 0.7, -1.385]} s={[0.02, 0.1, 0.02]} cor="#9A9AA0" /></group>)}
    <Bx p={[-1.225, 0.88, -1.7]} s={[2.0, 0.04, 0.64]} cor="#6A7A70" />{/* tampo de granito */}
    <Bx p={[-1.2, 0.83, -1.72]} s={[0.6, 0.12, 0.42]} cor="#B8BCC0" />{/* cuba inox */}
    <mesh position={[-1.2, 0.895, -1.72]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.56, 0.38]} /><M cor="#8A9096" /></mesh>
    <Cl p={[-1.2, 1.0, -1.97]} r1={0.015} h={0.2} cor="#C8CCD0" /><Bx p={[-1.2, 1.09, -1.9]} s={[0.025, 0.025, 0.16]} cor="#C8CCD0" />{/* torneira */}
    {/* escorredor com louça */}
    <group position={[-1.75, 0.9, -1.72]}>
      <Bx p={[0, 0.01, 0]} s={[0.42, 0.02, 0.36]} cor="#C8CCD0" />
      {[0, 1, 2, 3].map((i) => <Cl key={i} p={[-0.12 + i * 0.07, 0.13, -0.05]} r={[0, 0, Math.PI / 2 - 0.15]} r1={0.12} h={0.015} cor={i % 2 ? "#F4F1EA" : "#E8D8B8"} seg={20} />)}
      {[0, 1].map((i) => <Cl key={"c" + i} p={[0.08 + i * 0.09, 0.06, 0.1]} r1={0.04} h={0.1} cor={i ? "#C24A3A" : "#3A6FA8"} />)}
    </group>
    {suja && [0, 1].map((i) => <Cl key={"s" + i} p={[-1.15 + i * 0.12, 0.8 + i * 0.03, -1.72]} r1={0.11} h={0.02} cor="#E8E2D0" seg={18} />)}{/* louça na pia */}
    {/* filtro de barro e micro-ondas */}
    <group position={[-0.55, 0.9, -1.78]}>
      <Cl p={[0, 0.18, 0]} r1={0.12} r2={0.14} h={0.36} cor="#B0603A" /><Cl p={[0, 0.48, 0]} r1={0.13} r2={0.12} h={0.24} cor="#B0603A" /><Cl p={[0, 0.62, 0]} r1={0.06} h={0.04} cor="#8A4A2A" />
      <Bx p={[0.06, 0.08, 0.13]} s={[0.02, 0.03, 0.06]} cor="#C8CCD0" />
      <Cl p={[0.18, 0.05, 0.12]} r1={0.035} h={0.1} cor="#C8E0E8" />{/* copo */}
    </group>
    <group position={[-1.95, 0.9, -1.78]}><Bx p={[0, 0.15, 0]} s={[0.45, 0.3, 0.36]} cor="#E8E8E4" /><Bx p={[-0.04, 0.15, 0.181]} s={[0.3, 0.22, 0.005]} cor="#2A2E32" /><Bx p={[0.17, 0.15, 0.181]} s={[0.07, 0.22, 0.005]} cor="#C8CCD0" /></group>
    {/* armários aéreos */}
    {[-1.975, -0.475].map((x) => <group key={x}><Bx p={[x, 1.95, -1.83]} s={[0.45, 0.7, 0.34]} cor={FORMICA} /><Bx p={[x, 1.95, -1.655]} s={[0.41, 0.66, 0.01]} cor="#DCD5C2" /><Bx p={[x + 0.15, 1.7, -1.645]} s={[0.02, 0.1, 0.02]} cor="#9A9AA0" /></group>)}
    <group position={[-2.03, 1.95, -0.7]}><Bx p={[0, 0, 0]} s={[0.34, 0.7, 1.3]} cor={FORMICA} /><Bx p={[0.175, 0, -0.33]} s={[0.01, 0.66, 0.6]} cor="#DCD5C2" /><Bx p={[0.175, 0, 0.33]} s={[0.01, 0.66, 0.6]} cor="#DCD5C2" /></group>
  </group>
);
const Fogao = ({ panela, natal }: { panela: boolean; natal: boolean }) => (
  <group position={[-1.9, 0, -0.7]} rotation={[0, Math.PI / 2, 0]}>
    <Bx p={[0, 0.43, 0]} s={[0.56, 0.86, 0.6]} cor="#F2F0EA" />
    <Bx p={[0, 0.4, 0.301]} s={[0.46, 0.4, 0.005]} cor="#2A2E32" />{/* vidro do forno */}
    <Bx p={[0, 0.66, 0.31]} s={[0.46, 0.025, 0.03]} cor="#C8CCD0" />{/* puxador */}
    {[-0.18, -0.06, 0.06, 0.18].map((x) => <Cl key={x} p={[x, 0.8, 0.31]} r={[Math.PI / 2, 0, 0]} r1={0.022} h={0.03} cor="#2A2A2E" />)}
    <Bx p={[0, 0.87, 0]} s={[0.56, 0.02, 0.6]} cor="#2A2A2E" />
    {[[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, 0.9, z]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.07, 0.012, 4, 14]} /><M cor="#5A5A60" /></mesh>)}
    {panela && <><Cl p={[-0.14, 0.98, 0.14]} r1={0.12} h={0.15} cor="#B8BCC0" /><Bx p={[-0.14, 1.03, 0.32]} s={[0.03, 0.02, 0.14]} cor="#2A2A2E" /></>}
    <Cl p={[0.14, 0.97, -0.14]} r1={0.09} r2={0.11} h={0.14} cor={natal ? "#C24A3A" : "#E8E2D0"} />{/* chaleira / panela da ceia */}
    <Bx p={[0, 1.07, -0.28]} s={[0.56, 0.38, 0.02]} cor="#2A2A2E" />{/* tampa levantada */}
    <mesh position={[0.15, 0.55, 0.335]} rotation={[0, 0, 0]}><planeGeometry args={[0.16, 0.24]} /><M cor="#fff" map={T.xadrez("#3A6FA8")} lado={THREE.DoubleSide} /></mesh>{/* pano de prato */}
  </group>
);
const Geladeira = ({ aberta }: { aberta: boolean }) => {
  const tela = usePlaca("", "#1A2230", "#fff", 128, 96);
  return <group position={[0.25, 0, -1.65]}>
    <Bx p={[0, 0.88, 0]} s={[0.68, 1.76, 0.66]} cor="#F4F2EC" />
    {aberta && <><Bx p={[0, 0.88, 0.25]} s={[0.6, 1.6, 0.3]} cor="#E8EEF2" />{[0.5, 0.9, 1.25].map((y) => <Bx key={y} p={[0, y, 0.3]} s={[0.58, 0.015, 0.25]} cor="#C8D8E0" />)}
      {[0, 1, 2, 3].map((i) => <Cl key={i} p={[-0.2 + i * 0.13, 0.98 + (i % 2) * 0.35, 0.3]} r1={0.05} h={0.16} cor={["#F2C230", "#E8556B", "#F4F1EA", "#5AA0C8"][i]} />)}
      <pointLight position={[0, 1.1, 0.45]} color="#EEF4FF" intensity={2.4} distance={4.5} decay={1.4} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-0.002} /></>}
    <group position={[0.34, 0, 0.33]} rotation={[0, aberta ? 1.9 : 0, 0]}>{/* porta (dobradiça na direita) */}
      <Bx p={[-0.34, 1.2, 0.02]} s={[0.68, 1.1, 0.04]} cor="#F4F2EC" />
      <Bx p={[-0.34, 0.32, 0.02]} s={[0.68, 0.6, 0.04]} cor="#F4F2EC" />
      <Bx p={[-0.64, 1.0, 0.06]} s={[0.025, 0.35, 0.03]} cor="#C8CCD0" />
      {[[-0.25, 1.4, "#E8556B"], [-0.45, 1.3, "#F2C230"], [-0.18, 1.15, "#5AA0C8"], [-0.4, 1.55, "#5A9A5A"]].map(([x, y, c], i) => <Bx key={i} p={[x as number, y as number, 0.045]} s={[0.05, 0.05, 0.015]} cor={c as string} />)}{/* ímãs */}
      <Bx p={[-0.32, 1.27, 0.042]} r={[0, 0, 0.08]} s={[0.14, 0.18, 0.004]} cor="#F8F4E4" />{/* bilhete */}
    </group>
    {/* TV pequena em cima */}
    <group position={[0, 1.76, 0.05]}>
      <Bx p={[0, 0.19, 0]} s={[0.42, 0.36, 0.34]} cor="#3A3A3E" />
      <mesh position={[-0.04, 0.2, 0.171]}><planeGeometry args={[0.28, 0.22]} /><meshBasicMaterial map={tela} /></mesh>
      <Cl p={[0.15, 0.4, -0.05]} r={[0, 0, -0.5]} r1={0.004} h={0.3} cor="#9A9AA0" seg={4} /><Cl p={[0.05, 0.4, -0.05]} r={[0, 0, 0.4]} r1={0.004} h={0.3} cor="#9A9AA0" seg={4} />{/* antena */}
    </group>
  </group>;
};
const Mesa = ({ estado }: { estado: EstadoCasa }) => (
  <group position={[0.4, 0, 0.6]}>
    {[[-0.52, -0.32], [0.52, -0.32], [-0.52, 0.32], [0.52, 0.32]].map(([x, z]) => <Bx key={`${x}${z}`} p={[x, 0.37, z]} s={[0.05, 0.74, 0.05]} cor="#5A3A24" />)}
    <Bx p={[0, 0.76, 0]} s={[1.2, 0.04, 0.8]} cor="#6A4428" map={T.madeira("#6A4428")} />
    {estado !== "abandonado" && <>
      <mesh position={[0, 0.782, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.3, 0.9]} /><M cor="#fff" map={T.xadrez()} /></mesh>
      {[-0.66, 0.66].map((x) => <mesh key={x} position={[x * 0.99, 0.7, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.9, 0.17]} /><M cor="#fff" map={T.xadrez()} lado={THREE.DoubleSide} /></mesh>)}
      {[-0.46, 0.46].map((z) => <mesh key={z} position={[0, 0.7, z * 0.99]}><planeGeometry args={[1.3, 0.17]} /><M cor="#fff" map={T.xadrez()} lado={THREE.DoubleSide} /></mesh>)}
    </>}
    {estado === "natal" ? <>
      <mesh position={[0, 0.85, 0]} scale={[1, 0.7, 0.8]}><sphereGeometry args={[0.15, 14, 10]} /><M cor="#A8622A" /></mesh>{/* peru */}
      <Cl p={[0, 0.79, 0]} r1={0.25} h={0.02} cor="#F4F1EA" seg={24} />
      {[-0.4, 0.4].map((x) => <Cl key={x} p={[x, 0.82, 0.1]} r1={0.1} r2={0.07} h={0.07} cor="#E8D8B8" />)}{/* farofa, arroz */}
    </> : estado === "normal" ? <>
      <Cl p={[0.05, 0.81, -0.05]} r1={0.15} r2={0.1} h={0.06} cor="#C9A14A" />{/* fruteira */}
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[0.05 + Math.cos(i * 1.3) * 0.07, 0.87 + (i > 3 ? 0.04 : 0), -0.05 + Math.sin(i * 1.3) * 0.07]}><sphereGeometry args={[0.045, 10, 8]} /><M cor={["#E8556B", "#F2C230", "#F2A030", "#C24A3A", "#8AB858"][i]} /></mesh>)}
      <mesh position={[0.15, 0.9, -0.08]} rotation={[0, 0, 0.9]}><capsuleGeometry args={[0.025, 0.14, 4, 8]} /><M cor="#F2D24A" /></mesh>{/* banana */}
      <Cl p={[-0.38, 0.83, 0.15]} r1={0.045} h={0.1} cor="#F4F1EA" />{/* caneca */}
      <Bx p={[0.4, 0.79, 0.2]} r={[0, 0.3, 0]} s={[0.12, 0.015, 0.18]} cor="#F4F1EA" />{/* papel de pão */}
    </> : null}
  </group>
);
const Cadeira = ({ p, ry, caida }: { p: V3; ry: number; caida?: boolean }) => (
  <group position={p} rotation={caida ? [0, ry, -Math.PI / 2] : [0, ry, 0]}>
    <group position={caida ? [0.45, 0, 0] : [0, 0, 0]}>
      <Bx p={[0, 0.45, 0]} s={[0.4, 0.04, 0.4]} cor="#C24A3A" />
      {[[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]].map(([x, z]) => <Cl key={`${x}${z}`} p={[x, 0.22, z]} r1={0.013} h={0.45} cor="#C8CCD0" />)}
      {[-0.17, 0.17].map((x) => <Cl key={"e" + x} p={[x, 0.68, -0.18]} r1={0.013} h={0.46} cor="#C8CCD0" />)}
      <Bx p={[0, 0.78, -0.18]} s={[0.38, 0.2, 0.03]} cor="#C24A3A" />
    </group>
  </group>
);
/** Porta dos fundos: madeira embaixo, vidro canelado com grade em cima. Fechada (é parte da base). */
const PortaFundos = ({ hora }: { hora: Hora }) => (
  <group position={[1.4, 0, -2]}>
    {[-0.48, 0.48].map((x) => <Bx key={x} p={[x, 1.07, 0]} s={[0.07, 2.14, 0.1]} cor="#4A2E1C" />)}
    <Bx p={[0, 2.16, 0]} s={[1.03, 0.07, 0.1]} cor="#4A2E1C" />
    <Bx p={[0, 0.5, 0]} s={[0.89, 1.0, 0.04]} cor="#5A7A9A" map={T.madeira("#5A7A9A")} />
    {[[0, 1.06], [0, 2.08]].map(([x, y]) => <Bx key={y} p={[x, y, 0]} s={[0.89, 0.08, 0.05]} cor="#5A7A9A" />)}
    {[-0.42, 0.42].map((x) => <Bx key={"m" + x} p={[x, 1.57, 0]} s={[0.06, 1.0, 0.05]} cor="#5A7A9A" />)}
    <mesh position={[0, 1.57, 0]} userData={{ semSombra: true }}><planeGeometry args={[0.8, 0.96]} /><meshToonMaterial color={hora === "dia" ? "#CFE2EC" : "#1A2030"} transparent opacity={0.45} side={THREE.DoubleSide} /></mesh>
    {[-0.2, 0, 0.2].map((x) => <Cl key={"g" + x} p={[x, 1.57, 0.03]} r1={0.008} h={0.96} cor="#2A2A2E" seg={6} />)}
    <mesh position={[0.36, 1.02, 0.05]}><sphereGeometry args={[0.03, 10, 8]} /><M cor="#C9A14A" /></mesh>
    <Bx p={[0.36, 1.2, 0.04]} s={[0.05, 0.03, 0.02]} cor="#9A9AA0" />{/* trinco */}
  </group>
);
const PortaPorao = () => {
  const placa = usePlaca("PORÃO", "#F2E8C8", "#6A2A1A", 256, 96, "bold 60px sans-serif", "#6A2A1A");
  return <group position={[2.2, 0, 0.6]} rotation={[0, -Math.PI / 2, 0]}>
    {[-0.48, 0.48].map((x) => <Bx key={x} p={[x, 1.07, 0.02]} s={[0.07, 2.14, 0.08]} cor="#3A2418" />)}
    <Bx p={[0, 2.16, 0.02]} s={[1.03, 0.07, 0.08]} cor="#3A2418" />
    <Bx p={[0, 1.05, 0]} s={[0.88, 2.1, 0.04]} cor="#5A4030" map={T.madeira("#5A4030")} />
    {[0.4, 1.05, 1.7].map((y) => <Bx key={y} p={[0, y, 0.025]} s={[0.84, 0.08, 0.012]} cor="#4A3020" />)}{/* travessas de tábua */}
    <mesh position={[0.36, 1.0, 0.05]}><sphereGeometry args={[0.03, 10, 8]} /><M cor="#8A8A90" /></mesh>
    <group position={[0.36, 1.25, 0.04]}><Bx p={[0, 0, 0]} s={[0.12, 0.04, 0.02]} cor="#5A5A60" /><Bx p={[0.05, -0.04, 0.01]} s={[0.05, 0.07, 0.025]} cor="#C9A14A" /></group>{/* ferrolho e cadeado */}
    <mesh position={[0, 1.78, 0.05]}><planeGeometry args={[0.36, 0.135]} /><meshToonMaterial map={placa} /></mesh>
    <mesh position={[0, 0.006, 0.06]} rotation={[-Math.PI / 2, 0, 0]} userData={{ semSombra: true }}><planeGeometry args={[0.85, 0.1]} /><meshBasicMaterial color="#0A080A" transparent opacity={0.85} /></mesh>{/* fresta */}
  </group>;
};
const Relogio = ({ p }: { p: V3 }) => (
  <group position={p}>
    <Cl p={[0, 0, 0]} r={[Math.PI / 2, 0, 0]} r1={0.15} h={0.04} cor="#C24A3A" />
    <Cl p={[0, 0, 0.021]} r={[Math.PI / 2, 0, 0]} r1={0.13} h={0.005} cor="#F4F1EA" />
    {[...Array(12)].map((_, i) => <Bx key={i} p={[Math.sin((i / 12) * 6.28) * 0.105, Math.cos((i / 12) * 6.28) * 0.105, 0.026]} s={[0.01, 0.02, 0.004]} cor="#2A2A2E" />)}
    <Bx p={[0.02, 0.03, 0.03]} r={[0, 0, -0.6]} s={[0.012, 0.08, 0.004]} cor="#1E1E22" /><Bx p={[-0.03, 0.0, 0.031]} r={[0, 0, 2.0]} s={[0.01, 0.1, 0.004]} cor="#1E1E22" />
  </group>
);
const Calendario = () => {
  const tx = usePlaca("FARMÁCIA", "#F4F1EA", "#2A6A3A", 256, 64, "bold 40px sans-serif");
  const grade = tex("calendario-grade", (c, w) => { c.fillStyle = "#F8F6EE"; c.fillRect(0, 0, w, w); c.fillStyle = "#C24A3A"; c.font = "bold 40px sans-serif"; c.textAlign = "center"; c.fillText("DEZEMBRO", w / 2, 44); c.fillStyle = "#2A2A2E"; c.font = "22px sans-serif"; for (let i = 0; i < 31; i++) c.fillText(String(i + 1), 24 + (i % 7) * 35, 90 + Math.floor(i / 7) * 34); });
  return <group position={[2.19, 1.45, -1.0]} rotation={[0, -Math.PI / 2, 0]}>
    <mesh position={[0, 0.2, 0]}><planeGeometry args={[0.3, 0.075]} /><M cor="#fff" map={tx} /></mesh>
    <mesh position={[0, 0.0, 0]}><planeGeometry args={[0.3, 0.32]} /><M cor="#fff" map={grade} /></mesh>
  </group>;
};
const Lixeira = () => (
  <group position={[-1.95, 0, 0.35]}>
    <Cl p={[0, 0.2, 0]} r1={0.13} h={0.4} cor="#B8BCC0" /><Cl p={[0, 0.41, 0]} r1={0.135} h={0.03} cor="#A8ACB0" /><Bx p={[0, 0.03, 0.15]} s={[0.08, 0.02, 0.06]} cor="#2A2A2E" />
  </group>
);
const Botijao = () => (
  <group position={[-1.95, 0, -0.1]}>
    <Cl p={[0, 0.3, 0]} r1={0.16} h={0.44} cor="#3A6FA8" /><mesh position={[0, 0.52, 0]}><sphereGeometry args={[0.16, 14, 8, 0, 6.3, 0, 1.2]} /><M cor="#3A6FA8" /></mesh>
    <Cl p={[0, 0.05, 0]} r1={0.15} h={0.1} cor="#2A4A6A" /><mesh position={[0, 0.66, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.08, 0.015, 4, 12]} /><M cor="#2A4A6A" /></mesh>
    <mesh position={[0.05, 0.75, -0.1]} rotation={[0.8, 0, 0.3]}><cylinderGeometry args={[0.008, 0.008, 0.5, 5]} /><M cor="#E8A040" /></mesh>{/* mangueira */}
  </group>
);
/** Lâmpada fluorescente tubular do teto (luz fria). */
const Fluorescente = ({ acesa }: { acesa: boolean }) => (
  <group position={[0.2, H - 0.05, 0]}>
    <Bx p={[0, 0.02, 0]} s={[1.25, 0.04, 0.12]} cor="#E8E8E4" />
    <mesh position={[0, -0.02, 0]} rotation={[0, 0, Math.PI / 2]} userData={{ semSombra: true }}><cylinderGeometry args={[0.02, 0.02, 1.2, 10]} /><meshToonMaterial color="#F4F8FF" emissive="#EEF4FF" emissiveIntensity={acesa ? 0.8 : 0} /></mesh>
    {acesa && <pointLight position={[0, -0.6, 0]} color="#EAF0FF" intensity={2.5} distance={9} decay={1.2} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-0.002} />}
  </group>
);

// ---------- área de serviço ----------
const Area = ({ hora, mapa }: { hora: Hora; mapa?: boolean }) => (
  <group>
    <Plano p={[1.4, 0.001, -2.9]} r={[-Math.PI / 2, 0, 0]} w={1.6} h={1.8} cor="#fff" map={azulejo(1.6, 1.8, "#B85A3A", "#7A3A22", 20)} />
    {!mapa && <Plano p={[1.4, H - 0.2, -2.9]} r={[Math.PI / 2, 0, 0]} w={1.6} h={1.8} cor="#C8C0B0" />}
    <Parede de={[0.6, -2]} ate={[0.6, -3.8]} cor="#D8D0BC" H={H - 0.2} />
    <Parede de={[0.6, -3.8]} ate={[2.2, -3.8]} cor="#D8D0BC" H={H - 0.2} vaos={[{ u: 0.8, w: 1.2, y0: 1.2, h: 1.0 }]} />
    <Parede de={[2.2, -3.8]} ate={[2.2, -2]} cor="#D8D0BC" H={H - 0.2} />
    {[-0.45, -0.15, 0.15, 0.45].map((x) => <Cl key={x} p={[1.4 + x, 1.7, -3.8]} r1={0.01} h={1.0} cor="#2A2A2E" seg={6} />)}{/* grade */}
    {!mapa && <LaFora p={[1.4, 1.6, -5.6]} ry={0} hora={hora} w={3.4} h={2.8} />}
    {/* tanque e máquina */}
    <group position={[0.95, 0, -3.5]}><Cl p={[0, 0.4, 0]} r1={0.09} r2={0.12} h={0.8} cor="#D8D8D4" /><Bx p={[0, 0.86, 0]} s={[0.6, 0.18, 0.5]} cor="#D8D8D4" /><Bx p={[0, 0.88, 0.04]} s={[0.5, 0.15, 0.34]} cor="#A8ACB0" /><Cl p={[0, 1.1, -0.22]} r={[0.3, 0, 0]} r1={0.012} h={0.2} cor="#C8CCD0" /></group>
    <group position={[1.8, 0, -3.45]}><Bx p={[0, 0.48, 0]} s={[0.6, 0.96, 0.6]} cor="#F2F2EE" /><Cl p={[0, 0.97, 0.05]} r1={0.2} h={0.02} cor="#C8D8E0" /><Bx p={[0, 0.98, -0.25]} s={[0.56, 0.08, 0.08]} cor="#E8E8E4" />
      <Bx p={[0.1, 1.04, 0.05]} r={[0, 0.3, 0]} s={[0.2, 0.12, 0.14]} cor="#E8556B" />{/* sabão em pó */}
    </group>
    {/* varal de teto com roupas */}
    {[-2.5, -2.9, -3.3].map((z, i) => <group key={z}>
      <Cl p={[1.4, H - 0.45, z]} r={[0, 0, Math.PI / 2]} r1={0.008} h={1.5} cor="#C8CCD0" seg={6} />
      {[0, 1, 2].map((k) => <mesh key={k} position={[0.9 + k * 0.45 + (i % 2) * 0.12, H - 0.45 - 0.22, z]} rotation={[0, 0.1 * k, 0]}><planeGeometry args={[0.32, 0.44]} /><M cor={["#F4F1EA", "#3A6FA8", "#E8A0B0", "#F2C230", "#5A7A9A", "#C24A3A", "#F4F1EA", "#8AB858", "#2A3550"][i * 3 + k]} lado={THREE.DoubleSide} /></mesh>)}
    </group>)}
    <Cl p={[2.0, 0.25, -2.25]} r1={0.16} r2={0.13} h={0.5} cor="#3A8AC8" />{/* balde */}
    <group position={[0.75, 0, -2.25]} rotation={[0.08, 0, 0.1]}><Cl p={[0, 0.65, 0]} r1={0.012} h={1.3} cor="#C8A06A" /><Bx p={[0, 0.03, 0]} s={[0.4, 0.05, 0.06]} cor="#2A2A2E" /></group>{/* rodo */}
  </group>
);

/** A cozinha inteira com a área de serviço. `luz` liga a fluorescente (padrão pela hora); `geladeiraAberta` (apagão: só ela ilumina).
 *  `mapa` tira o teto e a parede da passagem (plano de cima da aprovação). */
export const Cozinha = ({ hora, estado = "normal", luz, geladeiraAberta, mapa }: { hora: Hora; estado?: EstadoCasa; luz?: boolean; geladeiraAberta?: boolean; mapa?: boolean }) => {
  const acesa = luz ?? (hora === "noite" || hora === "entardecer");
  const claro = hora === "dia" || hora === "entardecer";
  const largada = estado === "abandonado";
  return <group>
    {!mapa && <LaFora p={[-1.2, 1.5, -4]} ry={0} hora={hora} w={3} h={2.6} />}
    <Plano p={[0, 0, 0]} r={[-Math.PI / 2, 0, 0]} w={4.4} h={4} cor="#fff" map={azulejo(4.4, 4, "#D8CBB0", "#9A8A70", 30)} />
    {!mapa && <Plano p={[0, H, 0]} r={[Math.PI / 2, 0, 0]} w={4.4} h={4} cor="#F2EEE4" />}
    <Parede de={[-2.2, -2]} ate={[2.2, -2]} cor={PINTURA} vaos={[{ u: 1.0, w: 1.1, y0: 1.05, h: 1.0 }, { u: 3.6, w: 1.0, y0: 0, h: 2.12 }]} />
    <Parede de={[-2.2, 2]} ate={[-2.2, -2]} cor={PINTURA} />
    <Parede de={[2.2, -2]} ate={[2.2, 2]} cor={PINTURA} vaos={[{ u: 2.6, w: 1.0, y0: 0, h: 2.12 }]} />
    {!mapa && <Parede de={[2.2, 2]} ate={[-2.2, 2]} cor={PINTURA} vaos={[{ u: 3.6, w: 1.0, y0: 0, h: 2.2 }]} />}
    {!mapa && <Plano p={[-1.4, 1.1, 3.2]} r={[0, Math.PI, 0]} w={1.4} h={2.4} cor="#1A1814" />}{/* o resto da casa, escuro */}
    {/* azulejo atrás da bancada e do fogão */}
    <Plano p={[-1.225, 1.2, -1.99]} w={1.95} h={0.6} cor="#fff" map={azulejo(1.95, 0.6, "#F2F2EE", "#B9C0BC", 15)} />
    <Plano p={[-2.19, 1.2, -0.85]} r={[0, Math.PI / 2, 0]} w={2.3} h={0.6} cor="#fff" map={azulejo(2.3, 0.6, "#F2F2EE", "#B9C0BC", 15)} />
    {/* janela de grade sobre a pia */}
    <group position={[-1.2, 1.55, -2]}>
      {[-0.55, 0.55].map((x) => <Bx key={x} p={[x, 0, 0]} s={[0.06, 1.06, 0.1]} cor="#E8E2D0" />)}
      {[-0.5, 0.5].map((y) => <Bx key={"h" + y} p={[0, y, 0]} s={[1.16, 0.06, 0.1]} cor="#E8E2D0" />)}
      {[-0.33, -0.11, 0.11, 0.33].map((x) => <Cl key={"g" + x} p={[x, 0, -0.02]} r1={0.01} h={1.0} cor="#2A2A2E" seg={6} />)}
      <Cl p={[0, 0.62, 0.1]} r={[0, 0, Math.PI / 2]} r1={0.01} h={1.3} cor="#B08A4A" />
      <mesh position={[-0.35, 0.3, 0.1]}><planeGeometry args={[0.45, 0.6]} /><M cor="#fff" map={T.xadrez("#E8A040")} lado={THREE.DoubleSide} /></mesh>{/* cortininha */}
      {!largada && <><Cl p={[0.35, -0.47, 0.05]} r1={0.06} r2={0.045} h={0.1} cor="#B0603A" /><mesh position={[0.35, -0.36, 0.05]}><sphereGeometry args={[0.07, 8, 6]} /><M cor="#4A8A4A" /></mesh></>}{/* vasinho de temperinho */}
    </group>
    <Bancada suja={largada || hora === "noite"} />
    <Fogao panela={!largada} natal={estado === "natal"} />
    <Botijao />
    <Lixeira />
    <Geladeira aberta={!!geladeiraAberta} />
    <Mesa estado={estado} />
    <Cadeira p={[0.1, 0, 1.15]} ry={Math.PI} />
    <Cadeira p={[0.7, 0, 1.15]} ry={Math.PI} caida={largada} />
    <Cadeira p={[0.1, 0, 0.05]} ry={0} />
    <Cadeira p={[0.7, 0, 0.05]} ry={0} />
    <PortaFundos hora={hora} />
    <PortaPorao />
    <Relogio p={[-1.2, 2.4, -1.97]} />
    <Calendario />
    <Fluorescente acesa={acesa} />
    <Area hora={hora} mapa={mapa} />
    {estado === "natal" && [...Array(18)].map((_, i) => <mesh key={"pp" + i} position={[-1.2 - 0.6 + i * 0.07, 2.12 - Math.sin((i / 17) * Math.PI) * 0.1, -1.92]}><sphereGeometry args={[0.018, 6, 5]} /><meshToonMaterial color={["#E8556B", "#F2C230", "#5AA0C8"][i % 3]} emissive={["#E8556B", "#F2C230", "#5AA0C8"][i % 3]} emissiveIntensity={0.9} /></mesh>)}{/* pisca-pisca na janela */}
    {largada && [[-2.18, 1.0, 0.8], [2.18, 2.1, -1.3], [0.4, 2.69, 0.5]].map(([x, y, z], i) => <mesh key={"m" + i} position={[x, y, z]} rotation={i === 2 ? [Math.PI / 2, 0, 0] : [0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]} userData={{ semSombra: true }}><circleGeometry args={[0.4 + rnd(i) * 0.3, 18]} /><meshBasicMaterial color="#3A2E1E" transparent opacity={0.3} side={THREE.DoubleSide} /></mesh>)}{/* manchas */}
    {claro && <pointLight position={[-1.2, 1.7, -1.4]} color={hora === "dia" ? "#FFF4E0" : "#FFB878"} intensity={1.6} distance={6} decay={1.2} />}{/* janela */}
  </group>;
};

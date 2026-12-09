// Quadros de conferência dos cenários (um quadro por situação, com o elenco no lugar). Só para QA: node scripts/cenarios.mjs
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ALVOS, AguaSubindo, Ceu, Nevoa, ESCADA_X, Escada, LuzBaixo, LuzCima, PracaBaixo, Portao, Topo, Y_TOPO, Z_PORTAO, olhoNoDegrau, yDegrau, zDegrau } from "./mundo/Cidades";
import { Sombras } from "./mundo/acabamento";
import { Personagem, Tipo } from "./mundo/Personagem";

type V3 = [number, number, number];
const Cam = ({ pos, alvo }: { pos: V3; alvo: V3 }) => {
  const cam = useThree((s) => s.camera);
  cam.position.set(...pos); cam.lookAt(...alvo); cam.updateMatrixWorld();
  return null;
};
/** A lanterna do celular do Davi: cone amarelo doentio com sombra, saindo da mão direita (um pouco abaixo e à direita do olho). */
export const Lanterna = ({ pos, alvo, forca = 1 }: { pos: V3; alvo: V3; forca?: number }) => {
  const alvoObj = useMemo(() => new THREE.Object3D(), []);
  alvoObj.position.set(...alvo); alvoObj.updateMatrixWorld();
  const d = new THREE.Vector3(...alvo).sub(new THREE.Vector3(...pos)).normalize();
  const dir = new THREE.Vector3(-d.z, 0, d.x).normalize(); // à direita de quem olha
  const p = new THREE.Vector3(...pos).addScaledVector(dir, 0.22).add(new THREE.Vector3(0, -0.35, 0));
  return <>
    <primitive object={alvoObj} />
    <spotLight position={p.toArray()} target={alvoObj} intensity={9 * forca} color="#F2D46B" angle={0.42} penumbra={0.55} decay={1.1} distance={22}
      castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-camera-near={0.2} shadow-camera-far={25} />
  </>;
};

/** Fileiras de Molhados viradas para o horizonte (+z) ou para `olhar`. */
export const Fileiras = ({ olhar, linhas = 5, colunas = 6 }: { olhar?: V3; linhas?: number; colunas?: number }) => (
  <>{[...Array(linhas * colunas)].map((_, i) => {
    const l = Math.floor(i / colunas), c = i % colunas, p: V3 = [-3 + c * 1.2 + (l % 2) * 0.4, 0, 4.5 + l * 1.3];
    const ry = olhar ? Math.atan2(olhar[0] - p[0], olhar[2] - p[2]) : 0;
    const tipo: Tipo = (i * 7) % 3 === 0 ? "molhada" : "molhado";
    return <Personagem key={i} tipo={tipo} p={p} ry={ry} bracoD={[0.05, 0.06]} bracoE={[0.05, 0.06]} />;
  })}</>
);
/** Molhados subindo a escada atrás do Davi, um por degrau, a partir do degrau n, virados para cima (−z). */
export const NaEscada = ({ n, quantos = 6 }: { n: number; quantos?: number }) => (
  <>{[...Array(quantos)].map((_, i) => {
    const deg = n - Math.floor(i / 3) * 3, x = ESCADA_X - 0.9 + (i % 3) * 0.9;
    return <Personagem key={i} tipo={i % 3 === 1 ? "molhada" : "molhado"} p={[x, yDegrau(deg), zDegrau(deg)]} ry={Math.PI} cabeca={[-0.25, 0, 0]} bracoD={[0.05, 0.06]} bracoE={[0.05, 0.06]} />;
  })}</>
);

type Cena = { nome: string; pos: V3; alvo: V3; onde: "baixo" | "escada" | "topo"; n?: [number, number]; elenco?: React.ReactNode; agua?: number; lanterna?: boolean };
const OLHO_PRACA: V3 = [0, 1.6, 0];
const CENAS: Cena[] = [
  { nome: "praça: a mão do Molhado na do Bento", onde: "baixo", pos: OLHO_PRACA, alvo: [0.15, 0.7, -1.3], lanterna: true, elenco: <>
    <Personagem tipo="bento" p={[-0.25, 0, -1.45]} ry={0.3} olhos="arregalado" bracoD={[0.6, 0.1]} />
    <Personagem tipo="molhado" p={[0.55, 0, -1.9]} ry={-0.6} bracoE={[0.9, 0.2]} />
    <Fileiras /></> },
  { nome: "praça: as fileiras viram para você", onde: "baixo", pos: OLHO_PRACA, alvo: [1, 1.3, 7], lanterna: true, elenco: <Fileiras olhar={[0, 1.6, 0]} /> },
  { nome: "praça: o fundo do mar (barco, baleia, farol)", onde: "baixo", pos: OLHO_PRACA, alvo: [-1.5, 2.2, 12], lanterna: true, elenco: <Fileiras olhar={[0, 1.6, 0]} linhas={2} /> },
  { nome: "praça: âncora, peixes e estrelas na lama", onde: "baixo", pos: OLHO_PRACA, alvo: [2.2, 0.2, 3.4], lanterna: true },
  { nome: "praça: a boca da escadaria", onde: "baixo", pos: OLHO_PRACA, alvo: ALVOS.escada_pe, lanterna: true, n: [0, 30], elenco: <Personagem tipo="bento" p={[-1.7, 0, -1.5]} ry={Math.PI + 0.6} /> },
  { nome: "pé da escada: 300 DEGRAUS e o topo", onde: "escada", pos: [ESCADA_X + 0.3, 1.6, -1.2], alvo: ALVOS.topo_longe, n: [0, 60], lanterna: true },
  { nome: "pé da escada: a placa", onde: "escada", pos: [ESCADA_X + 0.6, 1.6, -1.4], alvo: ALVOS.placa_300, n: [0, 30], lanterna: true },
  { nome: "subindo de costas: os Molhados no 1º degrau", onde: "escada", pos: olhoNoDegrau(4), alvo: [ESCADA_X, 1.0, -2.5], n: [0, 25], lanterna: true, elenco: <>
    <Personagem tipo="bento" p={[ESCADA_X + 1.0, yDegrau(4), zDegrau(4)]} ry={0.2} />
    {[0, 1, 2, 3, 4].map((i) => <Personagem key={i} tipo={i % 2 ? "molhada" : "molhado"} p={[ESCADA_X - 1.2 + i * 0.6, 0, -2.6 + (i % 2) * 0.6]} ry={Math.PI} cabeca={[-0.3, 0, 0]} />)}</> },
  { nome: "degrau 41: Molhados dez degraus mais perto", onde: "escada", pos: olhoNoDegrau(41), alvo: [ESCADA_X, yDegrau(31) + 0.6, zDegrau(31)], n: [15, 60], lanterna: true, elenco: <NaEscada n={31} /> },
  { nome: "subida: ÁGUA ATÉ AQUI na parede", onde: "escada", pos: olhoNoDegrau(64), alvo: [ESCADA_X + 1.5, yDegrau(70) + 1.3, zDegrau(70)], n: [40, 110], lanterna: true },
  { nome: "patamar DEGRAU 200", onde: "escada", pos: olhoNoDegrau(201), alvo: [ESCADA_X + 1.5, yDegrau(200) + 1.5, zDegrau(200) - 1.1], n: [175, 225], lanterna: true, elenco:
    <Personagem tipo="bento" p={[ESCADA_X + 1.1, yDegrau(200), zDegrau(200) - 1.6]} ry={-0.9} olhos="arregalado" /> },
  { nome: "patamar: a escada no breu", onde: "escada", pos: olhoNoDegrau(201), alvo: [ESCADA_X, yDegrau(185), zDegrau(185)], n: [160, 225], lanterna: true },
  { nome: "Cidade de Cima: plano aberto da festa", onde: "topo", pos: [ESCADA_X + 0.1, Y_TOPO + 1.7, zDegrau(297)], alvo: [ESCADA_X - 0.3, Y_TOPO + 3.2, Z_PORTAO - 10], n: [285, 300], lanterna: false, elenco: <>
    <Personagem tipo="prefeito" p={[ESCADA_X + 0.2, Y_TOPO, Z_PORTAO - 2.6]} ry={0} bracoD={[0.5, -0.1]} />
    {(["moradora", "morador", "moradora", "morador", "moradora", "morador", "moradora"] as Tipo[]).map((t, i) => <Personagem key={i} tipo={t} p={[ESCADA_X - 4.2 + i * 1.4, Y_TOPO, Z_PORTAO - 3.4 - (i % 3) * 0.9]} ry={0} />)}</> },
  { nome: "topo: o portão e o Prefeito", onde: "topo", pos: olhoNoDegrau(299), alvo: [ESCADA_X, Y_TOPO + 1.3, Z_PORTAO], n: [285, 300], lanterna: true, elenco: <>
    <Personagem tipo="prefeito" p={[ESCADA_X + 0.2, Y_TOPO, Z_PORTAO - 0.55]} ry={0} bracoD={[0.9, -0.1]} />
    {(["moradora", "morador", "moradora", "morador", "moradora"] as Tipo[]).map((t, i) => <Personagem key={i} tipo={t} p={[ESCADA_X - 2.4 + i * 1.2, Y_TOPO, Z_PORTAO - 2.2 - (i % 2) * 0.5]} ry={0} />)}</> },
  { nome: "topo: virando para trás, o mar subindo", onde: "topo", pos: olhoNoDegrau(299), alvo: [ESCADA_X, yDegrau(292), zDegrau(292)], n: [270, 300], agua: yDegrau(286), lanterna: true, elenco: <NaEscada n={294} quantos={6} /> },
];

export const Cenarios = () => {
  const f = useCurrentFrame(), c = CENAS[f % CENAS.length];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 72, near: 0.02, far: 200 }}>
        <Cam pos={c.pos} alvo={c.alvo} />
        <Sombras />
        {c.onde === "topo" ? <LuzCima /> : <LuzBaixo />}
        <Ceu y={c.pos[1] - 1.6} /><Nevoa k={c.onde === "topo" ? 1 : 0} />
        {c.lanterna && <Lanterna pos={c.pos} alvo={c.alvo} />}
        {c.onde === "baixo" && <PracaBaixo />}
        {c.n && <Escada n0={c.n[0]} n1={c.n[1]} />}
        {c.onde === "escada" && <PracaBaixo />}
        {c.onde !== "baixo" && <><Topo /><Portao /></>}
        {c.agua !== undefined && <AguaSubindo nivel={c.agua} t={f} />}
        {c.elenco}
      </ThreeCanvas>
      <div style={{ position: "absolute", bottom: 40, width: "100%", textAlign: "center", color: "#fff", fontFamily: "sans-serif", fontWeight: 800, fontSize: 40, textShadow: "0 2px 8px #000" }}>{c.nome}</div>
    </AbsoluteFill>
  );
};
export const N_CENAS = CENAS.length;

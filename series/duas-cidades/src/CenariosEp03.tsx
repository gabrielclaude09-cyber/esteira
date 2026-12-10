// Folhas dos lugares do episódio final (Parte 3), com o elenco no lugar. Só para QA: node scripts/cenarios.mjs CenariosEp03
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { AguaSubindo, Ceu, ESCADA_X, Escada, LuzBaixo, LuzCima, Nevoa, Portao, PracaBaixo, Topo, Y_TOPO, Z_PORTAO, olhoNoDegrau, yDegrau, zDegrau } from "./mundo/Cidades";
import { Cabine, Cabo, CeuAmanhecer, Encosta, Facho, FAROL, FarolGrande, LuzFarol, LuzPrefeitura, Mar, Mirante, NevoaSubindo, PREF, Prefeitura, Y_VARANDA, posCabine, YAW_CABO, CABO_A } from "./mundo/Final";
import { Sombras } from "./mundo/acabamento";
import { Personagem, Tipo } from "./mundo/Personagem";
import { Bola } from "./mundo/pecas";
import { Lanterna, NaEscada } from "./Cenarios";

type V3 = [number, number, number];
const soma = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const Cam = ({ pos, alvo }: { pos: V3; alvo: V3 }) => {
  const cam = useThree((s) => s.camera);
  cam.position.set(...pos); cam.lookAt(...alvo); cam.updateMatrixWorld();
  return null;
};
const dirF = new THREE.Vector3(CABO_A[0] - FAROL[0], 0, CABO_A[2] - FAROL[2]).normalize();
/** Ponto ao redor do farol, a `r` m do centro, girado `a` rad a partir do lado do mirante, na altura `y` acima da varanda. */
const noFarol = (r: number, y: number, a = 0): V3 => {
  const d = dirF.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), a);
  return [FAROL[0] + d.x * r, Y_VARANDA + y, FAROL[2] + d.z * r];
};
const YAW_MIRANTE = Math.atan2(dirF.x, dirF.z);
const S_CAB = 0.74;
/** Ponto dentro da cabine em s: `frente` m para o farol, `lado` m para a direita, `y` acima do piso. */
const naCabine = (s: number, frente: number, lado: number, y: number): V3 => {
  const f = new THREE.Vector3(Math.sin(YAW_CABO), 0, Math.cos(YAW_CABO)), d = new THREE.Vector3(-f.z, 0, f.x);
  return soma(posCabine(s), [f.x * frente + d.x * lado, y, f.z * frente + d.z * lado]);
};

/** Os Molhados de volta à praça, agora com água no peito, em fileiras entre o mirante e o farol. */
export const MolhadosNaAgua = ({ olhar, olhos, fileiras = 5 }: { olhar: V3; olhos?: "normal" | "fechado"; fileiras?: number }) => (
  <>{[...Array(fileiras * 7)].map((_, i) => {
    const l = Math.floor(i / 7), c = i % 7, p: V3 = [15 + c * 1.6 + (l % 2) * 0.6, 0, 10 + l * 2.6];
    const tipo: Tipo = (i * 5) % 3 === 0 ? "molhada" : "molhado";
    return <Personagem key={i} tipo={tipo} p={p} ry={Math.atan2(olhar[0] - p[0], olhar[2] - p[2])} cabeca={[-0.5, 0, 0]} olhos={olhos} bracoD={[0.05, 0.06]} bracoE={[0.05, 0.06]} />;
  })}</>
);
/** Flores murchas e a poça onde a capa do Bento pinga. */
const Murchas = ({ p }: { p: V3 }) => (
  <group position={p}>
    <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.55, 20]} /><meshBasicMaterial color="#1E3A34" transparent opacity={0.8} /></mesh>
    {[...Array(9)].map((_, i) => <Bola key={i} p={[Math.sin(i * 2.1) * 0.5, 0.05, Math.cos(i * 2.1) * 0.45]} r={0.05} s={[1, 0.5, 1]} cor="#1A1A14" />)}
  </group>
);
const Corda = ({ p }: { p: V3 }) => (
  <mesh position={p} rotation={[0, 0, 0]}><torusGeometry args={[0.9, 0.012, 4, 24, Math.PI]} /><meshBasicMaterial color="#E8E0C8" /></mesh>
);

type Onde = "topo" | "prefeitura" | "mirante" | "cabine" | "farol";
type Cena = { nome: string; pos: V3; alvo: V3; onde: Onde; lanterna?: boolean; elenco?: React.ReactNode; acesa?: number; amanhecer?: number; giro?: number; nevoa?: number };
const OLHO_PORTAO = olhoNoDegrau(299);
const PRACA_CIMA: V3 = [ESCADA_X + 0.3, Y_TOPO + 1.6, Z_PORTAO - 1.8];
const CENAS: Cena[] = [
  { nome: "1 · portão: o Bento por cima, o Prefeito no cadeado", onde: "topo", pos: OLHO_PORTAO, alvo: [ESCADA_X, Y_TOPO + 1.9, Z_PORTAO], lanterna: true, elenco: <>
    <Personagem tipo="bento" p={[ESCADA_X + 0.2, Y_TOPO + 1.15, Z_PORTAO + 0.05]} ry={Math.PI} olhos="arregalado" bracoD={[1.2, 0.2]} bracoE={[1.2, -0.2]} />
    <Personagem tipo="prefeito" p={[ESCADA_X - 0.4, Y_TOPO, Z_PORTAO - 0.6]} ry={0} bracoD={[0.9, -0.1]} />
    {(["moradora", "morador", "moradora", "morador"] as Tipo[]).map((t, i) => <Personagem key={i} tipo={t} p={[ESCADA_X - 2.4 + i * 1.6, Y_TOPO, Z_PORTAO - 2.4 - (i % 2) * 0.6]} ry={0} />)}</> },
  { nome: "2 · praça seca: todos olham a capa do Bento", onde: "topo", pos: PRACA_CIMA, alvo: [ESCADA_X + 0.6, Y_TOPO + 0.4, Z_PORTAO - 6], elenco: <>
    <Personagem tipo="bento" p={[ESCADA_X + 1.0, Y_TOPO, Z_PORTAO - 3.4]} ry={Math.PI + 0.4} olhos="arregalado" />
    <Murchas p={[ESCADA_X + 1.0, Y_TOPO, Z_PORTAO - 3.4]} />
    {(["moradora", "morador", "moradora", "morador", "moradora", "morador", "moradora", "morador"] as Tipo[]).map((t, i) => { const p: V3 = [ESCADA_X - 5 + i * 1.4, Y_TOPO, Z_PORTAO - 5.5 - (i % 3) * 1.1]; return <Personagem key={i} tipo={t} p={p} ry={Math.atan2(ESCADA_X + 1.0 - p[0], Z_PORTAO - 3.4 - p[2])} cabeca={[0.35, 0, 0]} />; })}
    {[-0.9, 0.9].map((x, i) => <Personagem key={"m" + i} tipo="moradora" escala={0.6} p={[ESCADA_X + 4 + x, Y_TOPO, Z_PORTAO - 4]} ry={i ? -1.4 : 1.4} cabeca={[0.3, 0, 0]} bracoD={[0.4, 0.3]} />)}
    <Corda p={[ESCADA_X + 4, Y_TOPO + 0.9, Z_PORTAO - 4]} /></> },
  { nome: "3 · prefeitura: a parede dos retratos", onde: "prefeitura", pos: soma(PREF, [1.2, 1.6, 1.1]), alvo: soma(PREF, [-3.8, 1.7, -0.1]), lanterna: true },
  { nome: "4 · prefeitura: o caderno e a manivela", onde: "prefeitura", pos: soma(PREF, [-0.2, 1.6, 1.0]), alvo: soma(PREF, [1.2, 0.9, -1.1]), elenco:
    <Personagem tipo="bento" p={soma(PREF, [1.6, 0, 0.4])} ry={-2.6} olhos="arregalado" bracoD={[0.9, 0.2]} /> },
  { nome: "5 · mirante: o bondinho e o mar de volta", onde: "mirante", pos: [7.2, Y_TOPO + 1.6, Z_PORTAO - 2.2], alvo: [15, Y_TOPO - 11, Z_PORTAO + 42], elenco: <>
    <Personagem tipo="bento" p={[6.4, Y_TOPO, Z_PORTAO + 1.6]} ry={0.3} />
    {(["morador", "moradora", "morador"] as Tipo[]).map((t, i) => <Personagem key={i} tipo={t} p={[10.5 + i * 0.9, Y_TOPO, Z_PORTAO + 0.2 - i * 0.3]} ry={0.2} />)}</> },
  { nome: "6 · dentro do bondinho: os Molhados na água", onde: "cabine", pos: naCabine(S_CAB, 0.75, 0, 1.55), alvo: naCabine(S_CAB, 20, 0, -16), elenco: <>
    <Personagem tipo="bento" p={naCabine(S_CAB, 0.45, -0.55, 0)} ry={YAW_CABO + 0.3} olhos="arregalado" cabeca={[0.5, 0, 0]} bracoD={[0.8, 0.1]} /></> },
  { nome: "7 · varanda do farol: a chegada", onde: "farol", pos: noFarol(3.1, 1.6, 0.42), alvo: noFarol(0, 1.4, 0.05), elenco:
    <Personagem tipo="bento" p={noFarol(3.0, 0, -0.35)} ry={YAW_MIRANTE + Math.PI + 0.3} /> },
  { nome: "8 · sala da lente: a mãe de costas", onde: "farol", pos: noFarol(2.05, 1.55, -0.15), alvo: noFarol(0.7, 1.1, 0.35), lanterna: true, elenco:
    <Personagem tipo="mae" p={noFarol(1.05, 0, 0.4)} ry={YAW_MIRANTE + Math.PI + 0.9} /> },
  { nome: "9 · farol aceso: os Molhados abrem os olhos", onde: "farol", acesa: 1, giro: YAW_MIRANTE + 0.25, nevoa: 0.7, pos: noFarol(3.0, 1.7, 1.3), alvo: noFarol(24, -9, 0.05), elenco:
    <MolhadosNaAgua olhar={[ESCADA_X, Y_TOPO, Z_PORTAO]} olhos="normal" /> },
  { nome: "10 · amanhecer: a mãe abraça os dois", onde: "farol", amanhecer: 1, nevoa: 1, pos: noFarol(3.0, 1.6, Math.PI * 0.7), alvo: noFarol(2.8, 1.1, Math.PI * 1.1), elenco: <>
    <Personagem tipo="mae" p={noFarol(2.75, 0, Math.PI * 1.2)} ry={YAW_MIRANTE + Math.PI * 0.2} bracoD={[1.1, 0.4]} bracoE={[1.1, -0.4]} olhos="normal" />
    <Personagem tipo="bento" p={noFarol(2.85, 0, Math.PI * 1.05)} ry={YAW_MIRANTE + Math.PI * 0.1} /></> },
];

export const CenariosEp03 = () => {
  const f = useCurrentFrame(), c = CENAS[f % CENAS.length];
  const embaixo = c.onde === "cabine" || c.onde === "farol";
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 72, near: 0.02, far: 260 }}>
        <Cam pos={c.pos} alvo={c.alvo} />
        <Sombras />
        {c.onde === "prefeitura" ? <LuzPrefeitura /> : embaixo ? <><LuzBaixo k={c.onde === "cabine" ? 2.2 : 1.3} /><LuzFarol acesa={c.acesa ?? 0} amanhecer={c.amanhecer ?? 0} /></> : <LuzCima />}
        {c.amanhecer ? <CeuAmanhecer y={c.pos[1] - 1.6} /> : <Ceu y={c.pos[1] - 1.6} />}
        <Nevoa k={embaixo ? 0.5 : 1} />
        {c.lanterna && <Lanterna pos={c.pos} alvo={c.alvo} />}
        <Topo semPrefeitura /><Prefeitura /><Portao />
        {c.onde === "topo" && <><Escada n0={285} n1={300} /><AguaSubindo nivel={yDegrau(296)} t={f} /><NaEscada n={298} quantos={6} /></>}
        {c.onde !== "topo" && c.onde !== "prefeitura" && <><Mirante cabineEmCasa={c.onde === "mirante"} /><Encosta /><Cabo /><PracaBaixo semFarol /><Mar t={f} />
          <FarolGrande acesa={c.acesa ?? 0} />{c.onde !== "farol" || !c.acesa ? <MolhadosNaAgua olhar={c.onde === "cabine" ? c.pos : [ESCADA_X, Y_TOPO, Z_PORTAO]} /> : null}</>}
        {c.onde === "cabine" && <Cabine p={posCabine(S_CAB)} ry={YAW_CABO} alavanca={1} />}
        {c.giro !== undefined && <Facho giro={c.giro} />}
        {c.nevoa !== undefined && <NevoaSubindo k={c.nevoa} />}
        {c.elenco}
      </ThreeCanvas>
      <div style={{ position: "absolute", bottom: 40, width: "100%", textAlign: "center", color: "#fff", fontFamily: "sans-serif", fontWeight: 800, fontSize: 40, textShadow: "0 2px 8px #000" }}>{c.nome}</div>
    </AbsoluteFill>
  );
};
export const N_CENAS_EP03 = CENAS.length;

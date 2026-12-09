// Quadros de conferência dos cenários (um quadro por situação, com o elenco no lugar). Só para QA:
//   node scripts/cenarios.mjs            -> Parte 2 (qa/cenarios/c<N>.jpg)
//   node scripts/cenarios.mjs ep03       -> Parte 3 (qa/cenarios/ep03-<nome>.jpg)
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ALVOS, Corredor, Hospedes, LuzCorredor, LuzHospedes, LuzVo, OLHO_ARMARIO, OLHO_VO, QuartoVo, EstadoVo } from "./mundo/Casa";
import { CamaAlta, DebaixoCama, ExtrasVo, Foto1979, Lata, LuzDebaixo, OLHO_CAMA } from "./mundo/QuartoVo3";
import { Luz, Sombras } from "./mundo/acabamento";
import { BracoPOV, Personagem } from "./mundo/Personagem";

type V3 = [number, number, number];
/** Câmera parada; `pov` fica preso à câmera (mãos do Léo, em coordenadas de câmera: −z à frente). */
const Cam = ({ pos, alvo, fov, pov }: { pos: V3; alvo: V3; fov: number; pov?: React.ReactNode }) => {
  const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  cam.position.set(...pos); cam.lookAt(...alvo); cam.fov = fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  return pov ? <group position={pos} quaternion={cam.quaternion.clone()}>{pov}</group> : null;
};

type Cena = {
  nome: string; arq?: string; onde: "vo" | "corredor" | "hospedes" | "cama"; pos: V3; alvo: V3; fov?: number;
  armario?: number; vo?: EstadoVo; elenco?: React.ReactNode; pov?: React.ReactNode; levanta?: [number, number]; lata?: boolean; luz?: React.ReactNode;
};
const NOEL = <Personagem tipo="noel" p={[0.9, 0, -10]} ry={Math.PI / 2} curva={0.22} cabeca={[0.15, 0, 0]} bracoD={[0.5, 0.15]} />;
const VO_PORTA = <Personagem tipo="vo" p={[-0.72, 0, -1.45]} ry={0.25} olhos="normal" />;
const NINA_CAMA = <Personagem tipo="nina" p={[1.25, 0, 0.15]} ry={Math.PI + 0.65} pose="sentado" assento={0.6} olhos="arregalado" bracoE={[0.9, 0.2]} bracoD={[0.9, 0.2]} />;
const CENAS_EP02: Cena[] = [
  { nome: "armário: frestas da veneziana", onde: "hospedes", pos: OLHO_ARMARIO, alvo: ALVOS.fresta, armario: 0, elenco: NOEL },
  { nome: "armário aberto: o Noel", onde: "hospedes", pos: [2.55, 1.62, -10], alvo: ALVOS.noel, armario: 1, elenco: NOEL },
  { nome: "quarto de hóspedes, visão geral", onde: "hospedes", pos: [2.3, 2.2, -8.85], alvo: [0.2, 0.9, -10.6], armario: 1, elenco: NOEL },
  { nome: "corredor: a porta da vó no fim", onde: "corredor", pos: [0, 1.62, -7.9], alvo: ALVOS.corredor_fim,
    elenco: <Personagem tipo="ajudante" p={[0.42, 0, -5.7]} ry={-Math.PI / 2 - 0.4} cabeca={[0, 0, 0.35]} /> },
  { nome: "corredor: a boca da sala", onde: "corredor", pos: [0, 1.62, -5.8], alvo: ALVOS.ajudante_sala,
    elenco: <Personagem tipo="ajudante" p={[-0.85, 0, -6.6]} ry={Math.PI / 2 + 0.3} cabeca={[0, 0, -0.3]} /> },
  { nome: "quarto da vó: a porta", onde: "vo", pos: OLHO_VO, alvo: ALVOS.porta, vo: { vao: 1, botas: 1 }, elenco: VO_PORTA },
  { nome: "quarto da vó: a cama", onde: "vo", pos: OLHO_VO, alvo: ALVOS.cama, elenco: NINA_CAMA },
  { nome: "quarto da vó: a cômoda", onde: "vo", pos: OLHO_VO, alvo: ALVOS.comoda, vo: { gaveta: 0.7 } },
  { nome: "quarto da vó: a janela", onde: "vo", pos: OLHO_VO, alvo: ALVOS.janela, vo: { janela: 0.85 } },
  { nome: "quarto da vó: o forro", onde: "vo", pos: OLHO_VO, alvo: ALVOS.forro, vo: { poeira: 1.5 } },
  { nome: "quarto da vó, visão geral", onde: "vo", pos: [-1.5, 2.45, 2.0], alvo: [0.6, 0.5, -0.7], vo: { cadeira: 1, vao: 1 }, elenco: <>{VO_PORTA}{NINA_CAMA}</> },
];

// ---------- Parte 3: o quarto da vó cheio e debaixo da cama ----------
/** Mãos do Léo deitado de barriga (ombros logo abaixo do olho, antebraços no chão). */
const MAOS_DEITADO = (
  <>
    <BracoPOV lado={1} ombro={[-0.28, -0.12, 0.12]} mao={[-0.1, -0.062, -0.17]} dedos={[0.45, 0.15, -1]} fecha={0.05} />
    <BracoPOV lado={-1} ombro={[0.28, -0.12, 0.12]} mao={[0.1, -0.062, -0.18]} dedos={[-0.4, 0.15, -1]} fecha={0.1} />
  </>
);
/** A Nina deitada de barriga do lado do Léo (a cabeça um pouco à frente), olhando o vão. */
const NinaDeitada = ({ cabeca = [0.95, 1.12, -2.54] as V3, olhos = "arregalado" as const }: { cabeca?: V3; olhos?: "arregalado" | "fechado" }) => (
  <group position={[1.39, 0.1, 0.5]} rotation={[0, Math.PI, 0]}>
    <group rotation={[Math.PI / 2 - 0.08, 0, 0]}>
      <Personagem tipo="nina" olhos={olhos} cabeca={cabeca} />
    </group>
  </group>
);
const AJUDANTES_ANDANDO = (
  <>
    <Personagem tipo="ajudante" p={[0.78, 0, -0.9]} ry={Math.PI / 2} cabeca={[0, 0, 0.4]} />
    <Personagem tipo="ajudante" p={[1.2, 0, -1.25]} ry={-Math.PI / 2 + 0.3} cabeca={[0, 0, -0.3]} />
    <Personagem tipo="ajudante" p={[1.62, 0, -0.92]} ry={Math.PI - 0.4} cabeca={[0, 0, 0.3]} />
  </>
);
const NOEL_BOTAS = <Personagem tipo="noel" p={[1.12, 0, -1.02]} ry={0.05} bracoD={[0.15, 0.1]} />;
const NOEL_PORTA = <Personagem tipo="noel" p={[-0.05, 0, -2.25]} ry={0.25} curva={0.55} cabeca={[0.45, 0, 0.2]} bracoD={[0.55, 0.15]} bracoE={[0.25, 0.2]} />;
const VO3 = <Personagem tipo="vo" p={[-0.42, 0, -1.15]} ry={-0.3} olhos="normal" bracoE={[0.3, 0.15]} />;
const NINA3 = <Personagem tipo="nina" p={[0.68, 0, 0.15]} ry={-1.0} pose="sentado" assento={0.69} olhos="arregalado" bracoE={[0.9, 0.2]} bracoD={[0.9, 0.2]} />;

const CENAS_EP03: Cena[] = [
  { nome: "quarto da vó (Parte 3): a porta e a cama", arq: "1-quarto-da-vo", onde: "vo", pos: [-1.35, 1.62, 1.75], alvo: [0.9, 0.75, -1.25], fov: 78,
    vo: { cadeira: 1, fita: 1, vao: 1 }, elenco: <>{VO3}{NINA3}</> },
  { nome: "quarto da vó (Parte 3): a janela", arq: "2-quarto-janela", onde: "vo", pos: [0.15, 1.62, -1.35], alvo: [0.5, 0.95, 2.0], fov: 85,
    vo: { cadeira: 1, fita: 1, janela: 0.55 }, elenco: <Personagem tipo="nina" p={[0.25, 0, 1.75]} ry={Math.PI - 0.2} olhos="arregalado" bracoE={[0.6, 0.2]} /> },
  { nome: "debaixo da cama: os pés dos ajudantes no vão", arq: "3-debaixo-da-cama", onde: "cama", pos: OLHO_CAMA, alvo: [1.1, -0.12, -1.2], fov: 100,
    vo: { cadeira: 1, fita: 1, vao: 1 }, elenco: <><NinaDeitada />{AJUDANTES_ANDANDO}</>, pov: MAOS_DEITADO },
  { nome: "debaixo da cama, visão geral: o que mora ali", arq: "4-debaixo-pe-da-cama", onde: "cama", pos: [1.95, 0.14, 0.3], alvo: [0.45, 0.08, -0.12], fov: 100,
    luz: <pointLight position={[1.3, 0.3, 0.1]} intensity={0.25} color="#8FA6C8" decay={2} distance={2} />,
    vo: { cadeira: 1, fita: 1, vao: 1 }, elenco: <>{AJUDANTES_ANDANDO}<Personagem tipo="ajudante" p={[0.1, 0, -0.3]} ry={Math.PI / 2 - 0.3} cabeca={[0, 0, 0.4]} /></> },
  { nome: "debaixo da cama: o ajudante espiando o vão", arq: "5-ajudante-no-vao", onde: "cama", pos: OLHO_CAMA, alvo: [0.98, -0.08, -1.2], fov: 100, levanta: [0, 0.55],
    vo: { cadeira: 1, fita: 1, vao: 1 }, pov: MAOS_DEITADO,
    elenco: <><NinaDeitada olhos="fechado" />
      <Personagem tipo="ajudante" p={[0.86, 0, -1.4]} ry={0.1} pose="ajoelhado" curva={1.5} cabeca={[-1.35, 0, 0.55]} bracoE={[2.1, 0.35]} bracoD={[2.1, 0.35]} />
      <Personagem tipo="ajudante" p={[1.55, 0, -1.05]} ry={-Math.PI / 2} />
    </> },
  { nome: "debaixo da cama: as botas do Noel ao lado", arq: "6-botas-do-noel", onde: "cama", pos: OLHO_CAMA, alvo: [1.1, -0.1, -1.2], fov: 100,
    vo: { cadeira: 1, fita: 1, vao: 1 }, pov: MAOS_DEITADO, elenco: <><NinaDeitada olhos="fechado" />{NOEL_BOTAS}<Personagem tipo="ajudante" p={[0.35, 0, -1.45]} ry={0.6} /></> },
  { nome: "espiando pela barra da colcha: o Noel curvado na porta", arq: "7-noel-na-porta", onde: "cama", pos: [0.8, 0.13, -0.73], alvo: [-0.1, 1.45, -1.95], fov: 88,
    vo: { fita: 1, vao: 1, aberta: 1.35 }, elenco: <>{NOEL_PORTA}<Personagem tipo="ajudante" p={[0.62, 0, -1.8]} ry={0.2} cabeca={[0.2, 0, 0.45]} /></>,
    pov: <BracoPOV lado={1} ombro={[-0.24, -0.28, 0.0]} mao={[-0.14, 0.19, -0.34]} dedos={[0.2, 1, 0.1]} fecha={0.6} />,
    luz: <Luz pos={[0.2, 1.6, -4.5]} alvo={[0, 1.4, -1.8]} intensidade={1.4} cor="#CFE9FF" angulo={0.5} /> },
  { nome: "a lata: a foto de 1979", arq: "8-lata-1979", onde: "cama", pos: [1.12, 0.27, 0.02], alvo: [1.12, 0.0, -0.36], fov: 80, lata: false,
    vo: { fita: 1, vao: 1 },
    elenco: <Lata p={[1.12, 0, -0.42]} ry={0.15} aberta={1} />,
    pov: <>
      <Foto1979 p={[0.0, -0.035, -0.24]} r={[0.0, 0, -0.04]} w={0.19} />
      <BracoPOV lado={-1} ombro={[0.25, -0.35, 0.05]} mao={[0.1, -0.12, -0.265]} dedos={[-0.45, 0.85, 0]} fecha={0.35} />
      <BracoPOV lado={1} ombro={[-0.3, -0.35, 0.05]} mao={[-0.15, -0.16, -0.22]} dedos={[0.2, 1, -0.2]} fecha={0.75} />
      <group position={[-0.125, -0.1, -0.215]} rotation={[0.25, 0.25, 0.15]}>
        <mesh><boxGeometry args={[0.065, 0.13, 0.009]} /><meshToonMaterial color="#1F2A36" /></mesh>
        <mesh position={[0, 0, 0.0046]}><planeGeometry args={[0.058, 0.118]} /><meshBasicMaterial color="#16202C" /></mesh>
      </group>
    </>,
    luz: <Luz pos={[1.0, 0.2, -0.05]} alvo={[1.12, 0.02, -0.42]} intensidade={2.2} cor="#F4F6FF" angulo={0.7} /> },
];

export const LISTAS = { ep02: CENAS_EP02, ep03: CENAS_EP03 };
export const NOMES_EP03 = CENAS_EP03.map((c) => c.arq!);

export const Cenarios = ({ lista = "ep02" }: { lista?: keyof typeof LISTAS; nomes?: string[] }) => {
  const CENAS = LISTAS[lista];
  const f = useCurrentFrame(), c = CENAS[f % CENAS.length], t = 3 + f * 0.37;
  const p3 = lista === "ep03";
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 72, near: 0.02, far: 60 }}>
        <Cam pos={c.pos} alvo={c.alvo} fov={c.fov ?? 72} pov={c.pov} />
        <Sombras />
        {(c.onde === "vo" || c.onde === "cama") && <><LuzVo t={t} /><QuartoVo t={t} parte3={p3} {...c.vo} /><Corredor t={t} /></>}
        {p3 && <><CamaAlta levanta={c.levanta} /><ExtrasVo t={t} /><DebaixoCama t={t} lata={c.lata ?? true} /></>}
        {c.onde === "cama" && <LuzDebaixo />}
        {c.onde === "corredor" && <><LuzCorredor t={t} /><Corredor t={t} /><QuartoVo t={t} /></>}
        {c.onde === "hospedes" && <><LuzHospedes armario={c.armario} /><Hospedes t={t} armario={c.armario} /></>}
        {c.luz}
        {c.elenco}
      </ThreeCanvas>
      <div style={{ position: "absolute", bottom: 40, width: "100%", textAlign: "center", color: "#fff", fontFamily: "sans-serif", fontWeight: 800, fontSize: 40, textShadow: "0 2px 8px #000" }}>{c.nome}</div>
    </AbsoluteFill>
  );
};
export const N_CENAS = CENAS_EP02.length;

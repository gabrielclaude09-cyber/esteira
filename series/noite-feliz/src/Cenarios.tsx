// Quadros de conferência dos cenários (um quadro por situação, com o elenco no lugar). Só para QA:
//   node scripts/cenarios.mjs            -> Parte 2 (qa/cenarios/c<N>.jpg)
//   node scripts/cenarios.mjs ep03       -> Parte 3 (qa/cenarios/ep03-<nome>.jpg)
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ALVOS, Corredor, Hospedes, LuzCorredor, LuzHospedes, LuzVo, OLHO_ARMARIO, OLHO_VO, QuartoVo, EstadoVo, Vela } from "./mundo/Casa";
import { BilheteGrande, CamaAlta, DebaixoCama, ExtrasVo, FaixaFria, Foto1979, Lata, LuzDebaixo, OLHO_CAMA } from "./mundo/QuartoVo3";
import { Celular } from "./cenas/ep02";
import { GRAD } from "./mundo/pecas";
import { Luz, Sombras } from "./mundo/acabamento";
import { BracoPOV, Mao, Personagem } from "./mundo/Personagem";
import { CartaGrande, LuzSala4, OLHOS4, Sala4 } from "./mundo/Sala4";

type V3 = [number, number, number];
/** Câmera parada; `pov` fica preso à câmera (mãos do Léo, em coordenadas de câmera: −z à frente). */
const Cam = ({ pos, alvo, fov, pov }: { pos: V3; alvo: V3; fov: number; pov?: React.ReactNode }) => {
  const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  cam.position.set(...pos); cam.lookAt(...alvo); cam.fov = fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  return pov ? <group position={pos} quaternion={cam.quaternion.clone()}>{pov}</group> : null;
};

type Cena = {
  nome: string; arq?: string; onde: "vo" | "corredor" | "hospedes" | "cama" | "sala"; pos: V3; alvo: V3; fov?: number;
  armario?: number; vo?: EstadoVo; elenco?: React.ReactNode; pov?: React.ReactNode; levanta?: [number, number]; lata?: boolean; luz?: React.ReactNode; velas?: number;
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
/** Mãos do Léo deitado de barriga (ombros logo abaixo do olho, antebraços no chão, abertas para os lados). */
const MAOS_DEITADO = (
  <>
    <BracoPOV lado={1} ombro={[-0.3, -0.15, 0.12]} mao={[-0.13, -0.085, -0.2]} dedos={[0.45, 0.1, -1]} fecha={0.05} />
    <BracoPOV lado={-1} ombro={[0.3, -0.15, 0.12]} mao={[0.13, -0.085, -0.21]} dedos={[-0.4, 0.1, -1]} fecha={0.1} />
  </>
);
/** A Nina deitada de barriga à DIREITA do Léo (x ≈ 2,0), paralela a ele, o rosto a ~1,0 m do olho, virado para ele. */
const NinaDeitada = ({ p = [2.0, 0.09, 1.39] as V3, cabeca = [2.24, 1.39, -2.5] as V3, olhos = "arregalado" as const }: { p?: V3; cabeca?: V3; olhos?: "arregalado" | "fechado" }) => (
  <group position={p} rotation={[0, Math.PI, 0]}>
    <group rotation={[Math.PI / 2 - 0.08, 0, 0]}>
      <Personagem tipo="nina" olhos={olhos} cabeca={cabeca} />
    </group>
  </group>
);
/** O Léo deitado de barriga em OLHO_CAMA, a cabeça erguida olhando a porta (só na visão geral, de fora do POV). */
const LeoDeitado = (
  <group position={[1.12, 0.1, 2.08]} rotation={[0, Math.PI, 0]}>
    <group rotation={[Math.PI / 2, 0, 0]}>
      <Personagem tipo="leo" olhos="arregalado" cabeca={[-1.75, 0, 0]} bracoE={[2.6, 0.35]} bracoD={[2.6, 0.35]} />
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
const NOEL_PORTA = <Personagem tipo="noel" p={[-0.05, 0, -2.25]} ry={0.25} curva={0.55} cabeca={[0.45, 0, 0.2]} bracoD={[0.55, 0.15]} bracoE={[0.25, 0.2]} halo={3} />;
/** A vó mais perto da câmera, as duas mãos abertas para a frente (dedos à vista). */
const VO3 = <Personagem tipo="vo" p={[-0.75, 0, -0.2]} ry={-0.3} olhos="normal" bracoE={[0.85, 0.3]} bracoD={[0.7, 0.35]} />;
/** A Nina sentada na beirada do pé da cama, pernas para fora da colcha. */
const NINA3 = <Personagem tipo="nina" p={[0.6, 0, 0.15]} ry={-0.79} pose="sentado" assento={0.69} olhos="arregalado" bracoE={[0.9, 0.2]} bracoD={[0.9, 0.2]} />;
const FRIA = "#CFE9FF";
/** Antebraço do Noel: manga de veludo, punho de pelo e a LUVA BRANCA com dedos (pulso na origem, dedos para −y). */
const LuvaNoel = ({ p, r, fecha = 0.35 }: { p: V3; r: V3; fecha?: number }) => (
  <group position={p} rotation={r}>
    <Mao r={0.075} cor="#F7F5EF" fecha={fecha} />
    <mesh position={[0, 0.045, 0]}><cylinderGeometry args={[0.066, 0.07, 0.09, 18]} /><meshToonMaterial gradientMap={GRAD} color="#F4F1EA" /></mesh>
    <mesh position={[0, 0.32, 0]}><cylinderGeometry args={[0.07, 0.06, 0.48, 18]} /><meshToonMaterial gradientMap={GRAD} color="#7E1620" /></mesh>
  </group>
);
/** O sino de bronze balançando na outra luva (a mão fica no alto, o sino desce). */
const SinoNoel = ({ p, giro = 0.3 }: { p: V3; giro?: number }) => (
  <group position={p} rotation={[0, 0, giro]}>
    <Mao r={0.075} cor="#F7F5EF" fecha={0.85} />
    <group position={[0, -0.1, 0.02]}>
      <mesh position={[0, 0.0, 0]}><cylinderGeometry args={[0.014, 0.014, 0.1, 12]} /><meshToonMaterial gradientMap={GRAD} color="#5A3A1E" /></mesh>
      <mesh position={[0, -0.05, 0]}><latheGeometry args={[[[0.001, 0], [0.035, -0.005], [0.05, -0.04], [0.058, -0.09], [0.075, -0.125], [0.09, -0.14]].map(([x, y]) => new THREE.Vector2(x, y)), 28]} /><meshToonMaterial gradientMap={GRAD} color="#B07A2E" emissive="#B07A2E" emissiveIntensity={0.3} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, -0.178, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.085, 0.009, 8, 28]} /><meshToonMaterial gradientMap={GRAD} color="#D8A531" /></mesh>
      <mesh position={[0.02, -0.2, 0]}><sphereGeometry args={[0.02, 12, 10]} /><meshToonMaterial color="#3A2410" /></mesh>
    </group>
  </group>
);
/** A vó de ponta-cabeça: só a cabeça e os ombros descem abaixo da barra levantada; o resto fica atrás da colcha. */
const VoPontaCabeca = ({ p, incl = -0.3, cabeca = [-0.4, 0, 0] as V3 }: { p: V3; incl?: number; cabeca?: V3 }) => (
  <group position={p} rotation={[incl, 0, 0]}>
    <group rotation={[0, 0, Math.PI]}>
      <Personagem tipo="vo" p={[0, -1.395, 0]} olhos="normal" cabeca={cabeca} bracoE={[0.2, 0.1]} bracoD={[0.2, 0.1]} />
    </group>
  </group>
);
/** Brilho gelado do corredor atrás do Noel (a fresta da porta inundada de #CFE9FF). */
export const ClaraoFrio = ({ p, w, h, opac = 0.55 }: { p: V3; w: number; h: number; opac?: number }) => {
  const tx = React.useMemo(() => { const c = document.createElement("canvas"); c.width = 128; c.height = 256; const g = c.getContext("2d")!;
    const r = g.createRadialGradient(64, 150, 5, 64, 150, 150); r.addColorStop(0, "rgba(207,233,255,1)"); r.addColorStop(1, "rgba(207,233,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 256);
    return new THREE.CanvasTexture(c); }, []);
  return <mesh position={p} userData={{ sem: true, sombra: true }}><planeGeometry args={[w, h]} /><meshBasicMaterial map={tx} transparent opacity={opac} depthWrite={false} toneMapped={false} /></mesh>;
};
const MAO_E_DEITADO = <BracoPOV lado={1} ombro={[-0.28, -0.12, 0.12]} mao={[-0.1, -0.062, -0.17]} dedos={[0.45, 0.15, -1]} fecha={0.05} />;

const CENAS_EP03: Cena[] = [
  { nome: "quarto da vó (Parte 3): a porta e a cama", arq: "1-quarto-da-vo", onde: "vo", pos: [-1.35, 1.5, 1.75], alvo: [0.75, 1.05, -1.4], fov: 78,
    vo: { cadeira: 1, fita: 1, vao: 1.6 }, elenco: <>{VO3}{NINA3}</>,
    luz: <pointLight position={[0.1, 0.1, -1.55]} intensity={0.6} color={FRIA} decay={2} distance={1.6} /> },
  { nome: "quarto da vó (Parte 3): a janela", arq: "2-quarto-janela", onde: "vo", pos: [0.15, 1.62, -1.35], alvo: [0.5, 0.95, 2.0], fov: 85,
    vo: { cadeira: 1, fita: 1, janela: 0.55 }, elenco: <Personagem tipo="nina" p={[0.25, 0, 1.75]} ry={Math.PI - 0.2} olhos="arregalado" bracoE={[0.6, 0.2]} /> },
  { nome: "debaixo da cama: os pés de feltro e os chinelos da vó no vão", arq: "3-debaixo-da-cama", onde: "cama", pos: OLHO_CAMA, alvo: [1.1, 0.0, -1.2], fov: 68,
    vo: { cadeira: 1, fita: 1, vao: 0.6 }, pov: MAOS_DEITADO,
    elenco: <>
      <Personagem tipo="vo" p={[1.1, 0, -0.98]} ry={0.05} olhos="normal" />
      <Personagem tipo="ajudante" p={[0.74, 0, -0.9]} ry={Math.PI / 2} cabeca={[0, 0, 0.4]} />
      <Personagem tipo="ajudante" p={[1.48, 0, -1.0]} ry={-Math.PI / 2 + 0.3} cabeca={[0, 0, -0.3]} />
      <Personagem tipo="ajudante" p={[0.92, 0, -1.32]} ry={Math.PI / 2 - 0.3} />
    </> },
  { nome: "debaixo da cama, visão geral: o Léo, a Nina e a tralha", arq: "4-debaixo-pe-da-cama", onde: "cama", pos: [0.6, 0.34, -0.66], alvo: [1.35, 0.02, 0.75], fov: 100,
    luz: <pointLight position={[1.0, 0.25, 0.15]} intensity={0.35} color="#FFD9A0" decay={2} distance={2.4} />,
    vo: { cadeira: 1, fita: 1, vao: 0.8 }, elenco: <><NinaDeitada />{LeoDeitado}</> },
  { nome: "debaixo da cama: o ajudante espiando o vão", arq: "5-ajudante-no-vao", onde: "cama", pos: OLHO_CAMA, alvo: [1.15, 0.0, -1.2], fov: 68, levanta: [1, 0.55],
    vo: { cadeira: 1, fita: 1, vao: 1 }, pov: MAOS_DEITADO,
    elenco: <><NinaDeitada olhos="fechado" />
      <Personagem tipo="ajudante" p={[1.22, 0, -1.4]} ry={0.1} pose="ajoelhado" curva={1.5} cabeca={[-1.35, 0, 0.55]} bracoE={[2.1, 0.35]} bracoD={[2.1, 0.35]} />
      <Personagem tipo="ajudante" p={[0.7, 0, -1.05]} ry={Math.PI / 2} />
    </> },
  { nome: "debaixo da cama: as botas do Noel na luz gelada", arq: "6-botas-do-noel", onde: "cama", pos: OLHO_CAMA, alvo: [1.1, 0.02, -1.2], fov: 68,
    vo: { cadeira: 1, fita: 1, vao: 1.6 }, pov: MAOS_DEITADO, elenco: <>{NOEL_BOTAS}<Personagem tipo="ajudante" p={[0.55, 0, -1.4]} ry={0.6} /></>,
    luz: <>
      <Luz pos={[1.1, 0.12, -0.3]} alvo={[1.12, 0.08, -1.0]} intensidade={2.2} cor={FRIA} angulo={0.5} />
      <Luz pos={[0.55, 0.3, -1.65]} alvo={[1.12, 0.05, -1.0]} intensidade={3} cor={FRIA} angulo={0.55} />
      <FaixaFria p={[1.1, 0.006, -0.75]} s={[0.8, 0.9]} opac={0.5} />
      <ClaraoFrio p={[1.1, 0.15, -1.6]} w={1.6} h={0.4} opac={0.7} />
    </> },
  { nome: "espiando pela barra da colcha: o Noel curvado na porta", arq: "7-noel-na-porta", onde: "cama", pos: [0.8, 0.13, -0.73], alvo: [-0.1, 1.45, -1.95], fov: 88,
    velas: 0.3, vo: { fita: 1, vao: 1, aberta: 1.35 }, elenco: <>{NOEL_PORTA}<Personagem tipo="ajudante" p={[0.62, 0, -1.8]} ry={0.2} cabeca={[0.2, 0, 0.45]} /></>,
    pov: <BracoPOV lado={1} ombro={[-0.24, -0.28, 0.0]} mao={[-0.14, 0.19, -0.34]} dedos={[0.2, 1, 0.1]} fecha={0.6} />,
    luz: <>
      <Luz pos={[0.2, 1.6, -4.5]} alvo={[0, 1.4, -1.8]} intensidade={1.4} cor={FRIA} angulo={0.5} />
      <Luz pos={[0.75, 0.4, -0.9]} alvo={[-0.05, 1.1, -2.2]} intensidade={2.2} cor={FRIA} angulo={0.45} />
      <ClaraoFrio p={[0, 1.15, -3.1]} w={1.3} h={2.5} opac={0.6} />
    </> },
  { nome: "a lata: a foto de 1979", arq: "8-lata-1979", onde: "cama", pos: [1.12, 0.27, 0.5], alvo: [1.12, 0.0, 0.12], fov: 80, lata: false,
    vo: { fita: 1, vao: 1 },
    elenco: <Lata p={[1.12, 0, 0.06]} ry={0.15} aberta={1} />,
    pov: <>
      <Foto1979 p={[0.0, -0.03, -0.24]} r={[0.0, 0, -0.04]} w={0.19} />
      <BracoPOV lado={1} ombro={[-0.3, -0.36, 0.05]} mao={[-0.07, -0.165, -0.29]} dedos={[0.1, 1, -0.1]} fecha={0.3} />
      <BracoPOV lado={-1} ombro={[0.3, -0.36, 0.05]} mao={[0.07, -0.165, -0.29]} dedos={[-0.1, 1, -0.1]} fecha={0.3} />
    </>,
    luz: <Luz pos={[1.0, 0.2, 0.43]} alvo={[1.12, 0.02, 0.06]} intensidade={2.2} cor="#F4F6FF" angulo={0.7} /> },
  { nome: "quarto da vó: a cômoda, o guarda-roupa e a máquina de costura", arq: "9-quarto-comoda", onde: "vo", pos: [0.9, 1.55, -1.3], alvo: [-1.4, 0.95, 1.0], fov: 80,
    vo: { cadeira: 1, fita: 1 } },
  { nome: "a barra levanta: a vó de ponta-cabeça", arq: "10-vo-de-ponta-cabeca", onde: "cama", pos: OLHO_CAMA, alvo: [1.28, 0.08, -1.0], fov: 68, levanta: [1, 0.7],
    vo: { cadeira: 1, fita: 1, vao: 0.8 }, pov: MAOS_DEITADO,
    elenco: <><VoPontaCabeca p={[1.3, 0.19, -1.12]} /><Vela p={[1.62, 0, -1.22]} t={3} /></>,
    luz: <pointLight position={[1.45, 0.25, -1.15]} intensity={0.8} color="#FFB060" decay={2} distance={1.3} /> },
  { nome: "os chinelos da vó saem entre os pés de feltro", arq: "11-chinelos-da-vo-saindo", onde: "cama", pos: OLHO_CAMA, alvo: [1.1, 0.0, -1.2], fov: 68,
    vo: { fita: 1, vao: 0.6 }, pov: MAOS_DEITADO,
    elenco: <>
      <Personagem tipo="vo" p={[1.02, 0, -1.3]} ry={Math.PI + 0.1} olhos="normal" />
      <Personagem tipo="ajudante" p={[0.66, 0, -1.45]} ry={Math.PI + 0.3} />
      <Personagem tipo="ajudante" p={[1.42, 0, -1.5]} ry={Math.PI - 0.2} />
      <Personagem tipo="ajudante" p={[1.38, 0, -0.98]} ry={Math.PI - 0.5} />
    </> },
  { nome: "o celular por cima da mão: TIO BETO · 23:24", arq: "12-celular-tio-beto", onde: "cama", pos: OLHO_CAMA, alvo: [1.12, 0.0, -0.9], fov: 80,
    vo: { fita: 1, vao: 0.6 },
    pov: <>
      {MAO_E_DEITADO}
      <BracoPOV lado={-1} ombro={[0.28, -0.14, 0.12]} mao={[0.03, -0.075, -0.2]} dedos={[0, 1, -0.35]} fecha={0.3}
        objeto={<group scale={[-1, 1, 1]}><Celular grande="TIO BETO" pequeno="23:24" botoes fontePequeno={60} /></group>} />
    </> },
  { nome: "virada à direita: a Nina deitada, rosto a 1 m", arq: "13-nina-a-direita", onde: "cama", pos: OLHO_CAMA, alvo: [2.1, 0.12, 0.42], fov: 85,
    vo: { fita: 1, vao: 0.6 }, elenco: <NinaDeitada />,
    pov: <BracoPOV lado={-1} ombro={[0.3, -0.13, 0.12]} mao={[0.1, -0.07, -0.3]} dedos={[0.1, 0.1, -1]} fecha={0.15} />,
    luz: <pointLight position={[1.55, 0.3, 0.45]} intensity={0.3} color="#FFD9A0" decay={2} distance={1.6} /> },
  { nome: "virada à esquerda: a mala, as caixas e a lata ao alcance da mão", arq: "14-tralha-a-esquerda", onde: "cama", pos: OLHO_CAMA, alvo: [0.45, 0.02, 0.2], fov: 85,
    vo: { fita: 1, vao: 0.6 },
    luz: <pointLight position={[0.95, 0.3, 0.4]} intensity={0.3} color="#FFD9A0" decay={2} distance={1.4} /> },
  { nome: "a luva branca levanta a barra; o sino na outra mão", arq: "15-luva-branca", onde: "cama", pos: OLHO_CAMA, alvo: [1.3, 0.06, -1.0], fov: 68, levanta: [1, 0.4],
    vo: { fita: 1, vao: 1.2 }, pov: MAOS_DEITADO,
    elenco: <>
      <Personagem tipo="noel" p={[1.38, 0, -1.55]} ry={0} curva={0.5} bracoE={[0.2, 0.1]} bracoD={[0.2, 0.1]} />
      <LuvaNoel p={[1.3, 0.16, -0.99]} r={[-1.1, 0, 0]} />
      <SinoNoel p={[1.56, 0.33, -1.36]} giro={0.35} />
    </>,
    luz: <><Luz pos={[1.2, 0.45, -2.3]} alvo={[1.15, 0.03, -0.4]} intensidade={2.5} cor={FRIA} angulo={0.6} /><FaixaFria p={[1.3, 0.006, -0.75]} s={[0.6, 0.9]} opac={0.5} /></> },
  { nome: "o bilhete da vó", arq: "16-bilhete", onde: "cama", pos: OLHO_CAMA, alvo: [1.12, 0.05, -1.0], fov: 70,
    vo: { fita: 1, vao: 0.6 },
    pov: <>
      <BilheteGrande p={[0, -0.005, -0.2]} r={[-0.12, 0, 0.03]} w={0.16} />
      <BracoPOV lado={1} ombro={[-0.28, -0.26, 0.05]} mao={[-0.06, -0.12, -0.25]} dedos={[0.1, 1, -0.15]} fecha={0.3} />
      <BracoPOV lado={-1} ombro={[0.28, -0.26, 0.05]} mao={[0.06, -0.12, -0.25]} dedos={[-0.1, 1, -0.15]} fecha={0.3} />
    </>,
    luz: <Luz pos={[1.05, 0.2, 0.05]} alvo={[1.12, 0.1, -0.3]} intensidade={1.2} cor="#F4F6FF" angulo={0.7} /> },
];

const ESTATUA = (x: number, z: number, lado: 1 | -1, cab: V3 = [0, 0, 0]) => <Personagem tipo="ajudante" p={[x, 0, z]} ry={lado * Math.PI / 2} cabeca={cab} bracoE={[0, 0.08]} bracoD={[0, 0.08]} />;
const CENAS_EP04: Cena[] = [
  { nome: "Parte 4: o corredor de estátuas (os ajudantes parados, rostos para a parede)", arq: "1-corredor-estatuas", onde: "corredor", pos: [0, 1.6, -1.9], alvo: [0, 1.05, -7.0], fov: 72,
    elenco: <>{ESTATUA(0.36, -4.0, 1)}{ESTATUA(-0.36, -5.0, -1)}{ESTATUA(0.36, -6.2, 1, [0, 0.9, 0])}</>,
    luz: <><pointLight position={[0, 1.9, -6.9]} intensity={1.6} color="#9FC4FF" decay={1.5} distance={5} /><ambientLight intensity={0.12} /></> },
  { nome: "Parte 4: a sala — a roda de ajudantes, a árvore e a carta no galho", arq: "2-sala-arvore-roda", onde: "sala", pos: [-0.3, 1.8, -1.7], alvo: [-2.75, 1.0, -0.2], fov: 74 },
  { nome: "Parte 4: a sala de jantar e, ao fundo, a porta dos fundos com a escada", arq: "3-sala-jantar-escada", onde: "sala", pos: [4.3, 1.55, -0.3], alvo: [5.8, 1.0, -3.1], fov: 62 },
  { nome: "Parte 4: atrás do sofá, a carta da Nina na lanterna", arq: "4-carta-da-nina", onde: "sala", pos: OLHOS4.atras_sofa, alvo: [0.35, 0.35, 2.4], fov: 70,
    pov: <>
      <CartaGrande p={[0, -0.045, -0.27]} r={[-0.15, 0, 0.02]} w={0.16} />
    </>,
    luz: <Luz pos={[0.35, 0.95, 2.95]} alvo={[0.35, 0.5, 2.5]} intensidade={1.2} cor="#F4F6FF" angulo={0.7} /> },
];

export const LISTAS = { ep02: CENAS_EP02, ep03: CENAS_EP03, ep04: CENAS_EP04 };
export const NOMES_EP04 = CENAS_EP04.map((c) => c.arq!);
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
        {(c.onde === "vo" || c.onde === "cama") && <><LuzVo t={t} velas={c.velas} /><QuartoVo t={t} parte3={p3} {...c.vo} /><Corredor t={t} /></>}
        {p3 && <><CamaAlta levanta={c.levanta} /><ExtrasVo t={t} fita={c.vo?.fita} /><DebaixoCama t={t} lata={c.lata ?? true} /></>}
        {c.onde === "cama" && <LuzDebaixo />}
        {c.onde === "corredor" && <><LuzCorredor t={t} /><Corredor t={t} /><QuartoVo t={t} /></>}
        {c.onde === "sala" && <><LuzSala4 t={t} /><Sala4 t={t} carta={c.arq !== "4-carta-da-nina"} /></>}
        {c.onde === "hospedes" && <><LuzHospedes armario={c.armario} /><Hospedes t={t} armario={c.armario} /></>}
        {c.luz}
        {c.elenco}
      </ThreeCanvas>
      <div style={{ position: "absolute", bottom: 40, width: "100%", textAlign: "center", color: "#fff", fontFamily: "sans-serif", fontWeight: 800, fontSize: 40, textShadow: "0 2px 8px #000" }}>{c.nome}</div>
    </AbsoluteFill>
  );
};
export const N_CENAS = CENAS_EP02.length;

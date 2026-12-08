// Ep01 – marcação de cena: câmera (tabela de passos da decupagem), mãos do POV, estado de cada personagem e o que passa nas TVs.
// Tempos da decupagem em tempo de ROTEIRO, passados por mapear(); planos por plano(n). Leia como ficha de marcação.
import React from "react";
import { ALVOS, COZ_X, Cozinha, OLHO_SALA, Sala, VidroTV, telaTV } from "../mundo/Casa";
import { Luz } from "../mundo/acabamento";
import { Bola, Caixa, Cil, rnd } from "../mundo/pecas";
import { BracoPOV, Personagem, TRAJE, VISUAL } from "../mundo/Personagem";
import { TECIDO } from "../mundo/acabamento";
import { boca, entre, lerp, mapear, plano } from "../tempo";

type V3 = [number, number, number];
export type Onde = "sala" | "cozinha" | "preto";

// ---------- câmera ----------
type Passo = { t: number; onde?: Onde; pos?: V3; alvo?: string | V3; dur?: number; corte?: boolean };
const OLHO_COZ_PERTO: V3 = [COZ_X, 1.67, 0.22];
const PASSOS: Passo[] = [
  { t: 0, onde: "cozinha", pos: OLHO_COZ_PERTO, alvo: [COZ_X - 0.035, 1.84, -0.55], corte: true }, // 01 colado na TV, olhando para cima
  { t: 1.5, pos: [COZ_X + 0.05, 1.58, 0.75], alvo: [COZ_X, 1.8, -0.55], dur: 0.45 }, // recua e cambaleia
  { t: 2.5, onde: "preto", corte: true }, // 02 tela preta
  { t: 3.3, onde: "sala", pos: OLHO_SALA, alvo: "colo", corte: true }, // 03
  { t: 4.0, alvo: "vo", dur: 0.4 },
  { t: 5.7, alvo: "tv", dur: 0.3 }, // 04
  { t: 8.1, alvo: "cuco", dur: 0.4 }, // 05
  { t: 9.0, alvo: "vo", dur: 0.4 },
  { t: 10.4, alvo: "mae", dur: 0.3 }, // 06
  { t: 13.2, alvo: "tv", dur: 0.3 }, // 07
  { t: 15.8, alvo: "colo", dur: 0.3 }, // 08
  { t: 17.0, alvo: "vo", dur: 0.4 },
  { t: 18.2, alvo: "tv", dur: 0.3 }, // 09 (depois da prévia)
];
const ponto = (a: string | V3): V3 => (typeof a === "string" ? ALVOS[a] : a);
const angulos = (pos: V3, alvo: V3) => {
  const dx = alvo[0] - pos[0], dy = alvo[1] - pos[1], dz = alvo[2] - pos[2];
  return [Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz))];
};
// passos completos (cada um herda lugar e posição do anterior), já em tempo real
const CHEIOS = PASSOS.reduce<(Required<Omit<Passo, "corte">> & { corte: boolean })[]>((acc, p) => {
  const ant = acc[acc.length - 1];
  acc.push({ t: mapear(p.t), onde: p.onde ?? ant.onde, pos: p.pos ?? ant.pos, alvo: p.alvo ?? ant.alvo, dur: p.dur ?? 0.35, corte: !!p.corte });
  return acc;
}, []);

export const camera = (t: number) => {
  let i = 0;
  while (i + 1 < CHEIOS.length && CHEIOS[i + 1].t <= t) i++;
  const p = CHEIOS[i], a = i > 0 && !p.corte ? CHEIOS[i - 1] : p;
  const x = entre(t, p.t, p.t + p.dur);
  const pos = [0, 1, 2].map((j) => lerp(a.pos[j], p.pos[j], x)) as V3;
  const [y0, p0] = angulos(a.pos, ponto(a.alvo)), [y1, p1] = angulos(p.pos, ponto(p.alvo));
  let dy = y1 - y0;
  dy = ((dy + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; // caminho mais curto
  let yaw = y0 + dy * x, pitch = lerp(p0, p1, x);
  // por cima: respiração, tremor de medo (plano 01 e no susto do recuo) e o cambaleio
  pitch += 0.008 * Math.sin(t * 2 * Math.PI * 0.28);
  pos[1] += 0.006 * Math.sin(t * 2 * Math.PI * 0.28);
  const medo = t < plano(1).fim ? 1 : 0;
  yaw += medo * 0.006 * Math.sin(t * 61) + medo * 0.004 * Math.sin(t * 37);
  pitch += medo * 0.005 * Math.sin(t * 53);
  const camb = entre(t, mapear(1.5), mapear(1.5) + 0.25) * (1 - entre(t, mapear(1.5) + 0.25, mapear(1.5) + 0.9));
  return { onde: p.onde, pos, yaw: yaw + camb * 0.05, pitch: pitch + camb * 0.03, roll: camb * 0.06 };
};

// ---------- mãos do POV (coordenadas de câmera) ----------
const Celular = () => (
  <group position={[0, 0.07, 0.02]} rotation={[-0.3, 0, 0]}>
    <Caixa p={[0, 0, 0]} s={[0.075, 0.15, 0.012]} cor={TRAJE.dudu.capinha} />
    <Caixa p={[0, 0, -0.007]} s={[0.066, 0.135, 0.002]} cor="#0B0F14" />
  </group>
);
export const Pote = ({ p, escala = 0.8 }: { p: V3; escala?: number }) => (
  <group position={p} scale={escala}>
    <Cil p={[0, 0.06, 0]} r1={0.13} r2={0.09} h={0.12} cor="#C8352E" seg={24} />
    {[...Array(26)].map((_, i) => <Bola key={i} p={[(rnd(i) - 0.5) * 0.18, 0.125 + rnd(i + 40) * 0.04, (rnd(i + 80) - 0.5) * 0.18]} r={0.022} cor={i % 7 ? "#FFF4D6" : "#F2C66B"} />)}
  </group>
);
/** Controle remoto embrulhado em plástico filme e fita isolante (o Vô protege tudo). */
const Controle = () => (
  <group rotation={[0.5, 0, 0]}>
    <Caixa p={[0, 0, 0]} s={[0.055, 0.2, 0.025]} cor="#2A2A2E" />
    {[...Array(6)].map((_, i) => <Bola key={i} p={[((i % 2) - 0.5) * 0.024, 0.06 - Math.floor(i / 2) * 0.03, 0.014]} r={0.007} cor={i ? "#8A8A90" : "#D23A2E"} />)}
    <Caixa p={[0, 0, 0]} s={[0.068, 0.215, 0.036]} cor="#F4FAFF" opac={0.45} emissivo={0.35} />
    {[-0.09, -0.03, 0.03, 0.09].map((y) => <Caixa key={"d" + y} p={[0.028, y, 0.019]} r={[0, 0, 0.5]} s={[0.004, 0.05, 0.002]} cor="#FFFFFF" emissivo={0.8} />)}
    {[-0.06, 0.07].map((y) => <Caixa key={y} p={[0, y, 0]} s={[0.066, 0.025, 0.036]} cor="#141416" />)}
  </group>
);

export const MaosPOV = ({ t }: { t: number }) => {
  const P = (n: number) => plano(n);
  if (t < P(1).fim) { // 01: mãos abertas na frente do rosto
    const s = 0.01 * Math.sin(t * 40);
    return <><BracoPOV lado={1} mao={[-0.16 + s, -0.17, -0.42]} giro={[-1.2, 0, 0.3]} /><BracoPOV lado={-1} mao={[0.16, -0.18 + s, -0.43]} giro={[-1.2, 0, -0.3]} /></>;
  }
  if (t < P(3).ini) return null;
  if (t >= P(6).ini && t < P(6).fim) { // 06: as mãos erguem o pote, se defendendo
    const x = entre(t, P(6).ini, P(6).ini + 0.4), y = lerp(-0.5, -0.3, x);
    return <><Pote p={[0, y - 0.06, -0.5]} escala={0.75} /><BracoPOV lado={1} mao={[-0.14, y, -0.44]} /><BracoPOV lado={-1} mao={[0.14, y, -0.44]} /></>;
  }
  if (t >= P(8).ini && t < mapear(17.0)) { // 08: as mãos pegam o controle e apertam o plástico
    const aperta = 0.006 * Math.sin(t * 18);
    return <><group position={[0, -0.13, -0.36]}><Controle /></group>
      <BracoPOV lado={1} mao={[-0.045 + aperta, -0.2, -0.37]} giro={[0, 0, -0.6]} /><BracoPOV lado={-1} mao={[0.045 - aperta, -0.21, -0.37]} giro={[0, 0, 0.6]} /></>;
  }
  const noColo = t < mapear(4.0);
  return noColo ? ( // 03: uma mão segura o celular, a outra pega pipoca
    <><BracoPOV lado={-1} mao={[0.11, -0.2, -0.4]} objeto={<Celular />} />
      <BracoPOV lado={1} mao={[-0.09, -0.24 + 0.02 * Math.abs(Math.sin(t * 3)), -0.44]} /></>
  ) : <BracoPOV lado={-1} mao={[0.17, -0.36, -0.4]} objeto={<Celular />} />;
};

// ---------- personagens ----------
/** As pernas do Dudu sentado no sofá (o que se vê olhando para baixo). */
const PernasDudu = () => {
  const j = TECIDO.jeans(TRAJE.dudu.jeans);
  return <>{[-1, 1].map((l) => <group key={l}>
    <mesh position={[l * 0.11, 0.6, 1.62]} rotation={[Math.PI / 2 - 0.05, 0, 0]}><cylinderGeometry args={[0.075, 0.085, 0.46, 16]} /><meshToonMaterial map={j} /></mesh>
    <mesh position={[l * 0.12, 0.33, 1.38]} rotation={[0.12, 0, 0]}><cylinderGeometry args={[0.06, 0.07, 0.5, 16]} /><meshToonMaterial map={j} /></mesh>
    <Caixa p={[l * 0.12, 0.05, 1.3]} s={[0.11, 0.09, 0.26]} cor={TRAJE.dudu.tenis} />
    <Caixa p={[l * 0.12, 0.012, 1.3]} s={[0.12, 0.025, 0.27]} cor={TRAJE.dudu.sola} />
  </group>)}</>;
};

const ruidoVo = (t: number) => 0.5 + 0.5 * Math.sin(t * 9);
export const PersonagensSala = ({ t }: { t: number }) => {
  const P = (n: number) => plano(n);
  // Vô na cadeira de balanço, virado para o Dudu. Ri no 03 e no 08; parado e sério depois do 9,0 do 05.
  const rindo = (t < mapear(9.0) && t > P(3).ini) || t > mapear(17.0);
  const riso = rindo && !boca("vo", t) ? ruidoVo(t) : 0;
  // Bia no tapete, de frente para a TV; vira para o Vô na fala dela (04) e aponta a TV no 07.
  const biaVira = entre(t, P(4).ini + 0.6, P(4).ini + 1.0) * (1 - entre(t, P(5).ini, P(5).ini + 0.5));
  const biaAponta = entre(t, P(7).ini, P(7).ini + 0.4);
  // Mãe: no 04 entra pela direita e passa na frente da TV; no 06 chega pela direita a ~1,5 m apontando o pote; no 07 fica na borda direita.
  let mae: { p: V3; ry: number; bracoD: [number, number]; anda: number } = { p: [3.5, 0, -0.4], ry: -Math.PI / 2, bracoD: [0, 0.1], anda: 0 };
  if (t > P(4).ini && t < P(5).ini) {
    const x = entre(t, P(4).ini + 0.3, P(4).fim);
    mae = { p: [lerp(2.2, -1.2, x), 0, lerp(-0.25, -0.45, x)], ry: -Math.PI / 2 + 0.5 * Math.sin(Math.PI * x), bracoD: [0.2, 0.1], anda: x > 0 && x < 1 ? 1 : 0 };
  } else if (t >= P(6).ini && t < P(7).ini) {
    const x = entre(t, P(6).ini, P(6).ini + 0.6);
    mae = { p: [lerp(1.9, 0.95, x), 0, lerp(0.95, 0.55, x)], ry: -0.67, bracoD: [lerp(0.2, 1.25, entre(t, P(6).ini + 0.4, P(6).ini + 0.7)) + (boca("mae", t) ? 0.12 * Math.sin(t * 9) : 0), 0.15], anda: x < 1 ? 1 : 0 };
  } else if (t >= P(7).ini) {
    mae = { p: [0.72, 0, -0.15], ry: -0.5, bracoD: boca("mae", t) ? [1.1, -0.2] : [0.2, 0.1], anda: 0 };
  }
  const passo = mae.anda * Math.sin(t * 2 * Math.PI * 1.8);
  return (
    <>
      <PernasDudu />
      {!(t >= P(6).ini && t < P(6).fim) && <Pote p={[0.02, 0.64, 1.36]} />}
      <Personagem tipo="vo" p={[-1.65, 0.02 * riso, 0.79]} ry={1.04} pose="sentado" assento={0.5} olhos={rindo && riso > 0.2 ? "fechado" : "normal"}
        cabeca={[-0.25 * riso, 0, 0.05 * riso]} boca={boca("vo", t) || 0.5 * riso} bracoE={[0.5, 0.15]} bracoD={[0.5 + 0.2 * riso, 0.15]} />
      <Personagem tipo="bia" p={[0.3, 0, 0.25]} ry={lerp(lerp(Math.PI, -1.3, biaVira), 3.4, biaAponta)} pose="chao"
        cabeca={[0, 1.0 * biaAponta, 0]} boca={boca("bia", t) || 0.15} olhos={biaAponta ? "arregalado" : "normal"}
        bracoD={biaAponta ? [lerp(0.6, 2.4, biaAponta), 0.25] : [0.6, 0.1]} bracoE={[0.6, 0.1]} />
      <Personagem tipo="mae" p={[mae.p[0], mae.p[1] + 0.015 * Math.abs(passo), mae.p[2]]} ry={mae.ry} boca={boca("mae", t)}
        bracoD={[mae.bracoD[0] + 0.3 * passo, mae.bracoD[1]]} bracoE={[-0.3 * passo, 0.1]} />
    </>
  );
};

// ---------- TVs ----------
/** O rosto do Tio colado no vidro, achatado pela curva da tela (o corpo some dentro do móvel). */
const RostoNoVidro = ({ larg, t }: { larg: number; t: number }) => {
  const m = telaTV(larg), s = 2.75 * m.h, v = VISUAL.tio, k = (v.altura - 2 * v.rc) / 1.48, yCab = 0.78 * k + 0.7 * k + v.rc;
  return (
    <group position={[0, 0, -0.004 - v.rc * s * 0.55]} scale={[1.15, 1, 0.6]}>
      <Personagem tipo="tio" p={[0, -yCab * s, 0]} escala={s} olhos="arregalado" boca={boca("tio", t)} cabeca={[0, 0, 0.12 * Math.sin(t * 1.3)]} bracoD={[0.2, 0.2]} bracoE={[0.2, 0.2]} />
    </group>
  );
};

/** TV da sala: chuvisco até a vinheta; por um quadro (13,7) o chuvisco forma a cara do palhaço. */
const TelaSala = ({ t, frame }: { t: number; frame: number }) => {
  const m = telaTV(0.62), cara = frame === Math.round(mapear(13.7) * 24);
  return <><VidroTV w={m.w} h={m.h} t={t} ruido={cara ? 0.55 : 1} />{cara && <RostoNoVidro larg={0.62} t={t} />}</>;
};
const TelaCozinha = ({ t }: { t: number }) => {
  const m = telaTV(0.44);
  return <><VidroTV w={m.w} h={m.h} t={t} ruido={0.18} cor={[1, 0.55, 0.85]} /><RostoNoVidro larg={0.44} t={t} /></>;
};

// ---------- lugares ----------
export const Mundo = ({ t, frame, onde }: { t: number; frame: number; onde: Onde }) => {
  if (onde === "sala") {
    const pisca = 0.7 + 0.35 * rnd(frame);
    return (
      <>
        <Luz pos={[-1.9, 1.6, -0.2]} alvo={[0.3, 0, 0.6]} intensidade={2.0} cor="#FFB866" angulo={1.2} />
        <hemisphereLight args={["#FFD9A8", "#2A1A10", 0.35]} />
        <directionalLight position={[1.5, 2.2, 3]} intensity={0.35} color="#9FB4FF" />
        <ambientLight intensity={0.12} />
        <pointLight position={[0, 0.8, -0.7]} intensity={pisca} color="#BFD0FF" decay={0} distance={2.6} />
        <Sala t={t} telaTV={<TelaSala t={t} frame={frame} />} />
        <PersonagensSala t={t} />
      </>
    );
  }
  if (onde === "cozinha") return (
    <>
      <Luz pos={[COZ_X, 2.05, 0.6]} alvo={[COZ_X, 0, 0.6]} intensidade={1.2} cor="#FFE2A8" angulo={1.3} />
      <hemisphereLight args={["#FFC6E6", "#2A1A10", 0.3]} />
      <ambientLight intensity={0.1} />
      <pointLight position={[COZ_X, 1.85, 0.1]} intensity={2.2} color="#FF3FA4" decay={0} distance={2.8} />
      <Cozinha telaTV={<TelaCozinha t={t} />} />
    </>
  );
  return null;
};

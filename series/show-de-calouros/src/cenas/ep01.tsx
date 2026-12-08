// Ep01 – marcação de cena: câmera (tabela de passos da decupagem), mãos do POV, estado de cada personagem e o que passa nas TVs.
// Tempos da decupagem em tempo de ROTEIRO, passados por mapear(); planos por plano(n). Leia como ficha de marcação.
import React from "react";
import * as THREE from "three";
import { Programa, Sobreposicao } from "../mundo/Programa";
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
  { t: 18.2, alvo: "tv", dur: 0.3 }, // 09
  { t: 21.6, pos: [0, 1.0, 1.15], dur: 0.5 }, // 10 inclina para a TV quando ele olha
  { t: 22.6, pos: [0, 1.05, 1.45], dur: 0.5 }, // e recua um pouco
  { t: 24.8, alvo: "mae", dur: 0.4 }, // 11
  { t: 26.6, alvo: [0.35, 0.7, -0.85], dur: 1.4 }, // 12 segue o Vô até atrás do rack
  { t: 28.8, pos: [0, 0.95, 1.1], alvo: "tv", dur: 0.6 }, // 13 inclina para ler o rodapé
  { t: 32.6, pos: [0, 1.55, 1.55], alvo: [0, 0.8, 0.2], dur: 0.6 }, // 14 levanta do sofá e desce para o tapete
  { t: 34.4, pos: [0.8, 1.55, 1.7], alvo: [2.0, 1.35, 1.45], dur: 0.4 }, // 15 virada à direita: a Mãe puxa
  { t: 34.8, pos: [1.7, 1.55, 1.85], dur: 1.2 }, // passos para a direita
  { t: 35.4, alvo: [0, 1.0, 0.2], dur: 0.4 }, // de volta para o Vô no holofote
  { t: 37.0, pos: [2.3, 1.55, 1.95], alvo: [0, 1.05, 0.2], dur: 0.5 }, // 16 no arco da porta
  { t: 40.0, alvo: "tv", dur: 0.4 }, // 17
  { t: 41.2, pos: [2.45, 1.48, 2.05], dur: 0.35 }, // recua e cambaleia
  { t: 42.4, pos: [0.35, 1.25, 0.4], alvo: "tv", dur: 1.4 }, // 18 dois passos de volta, se inclina: TV a ~1,5 m
];
const CAMBALEIOS = [1.5, 41.2];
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
  const camb = Math.max(...CAMBALEIOS.map((c) => entre(t, mapear(c), mapear(c) + 0.25) * (1 - entre(t, mapear(c) + 0.25, mapear(c) + 0.9))));
  // balanço dos passos quando o corpo anda
  const anda = Math.hypot(p.pos[0] - a.pos[0], p.pos[2] - a.pos[2]) > 0.3 && x > 0 && x < 1 ? 1 : 0;
  pos[1] -= anda * 0.025 * Math.abs(Math.sin(t * Math.PI * 1.9));
  return { onde: p.onde, pos, yaw: yaw + camb * 0.05, pitch: pitch + camb * 0.03, roll: camb * 0.06 + anda * 0.012 * Math.sin(t * Math.PI * 1.9) };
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
    return <><BracoPOV lado={1} mao={[-0.15 + s, -0.2, -0.42]} dedos={[0.2, 1, 0.1]} /><BracoPOV lado={-1} mao={[0.15, -0.21 + s, -0.43]} dedos={[-0.2, 1, 0.1]} /></>;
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
  if (t >= P(9).ini && t < P(11).ini) { // 09: aponta o controle e aperta várias vezes; 10: baixa devagar
    const baixa = entre(t, P(10).ini, P(10).fim), aperta = t < P(10).ini ? 0.008 * Math.max(0, Math.sin(t * 22)) : 0;
    return <><group position={[0.06, lerp(-0.17, -0.36, baixa) - aperta, -0.4]} rotation={[-1.25 + 0.5 * baixa, 0, 0]}><Controle /></group>
      <BracoPOV lado={-1} mao={[0.08, lerp(-0.25, -0.44, baixa), -0.38]} /></>;
  }
  if (t >= P(11).ini && t < P(14).ini) // 13: as mãos apertam os joelhos
    return t >= P(13).ini ? <><BracoPOV lado={1} mao={[-0.13, -0.4, -0.34]} dedos={[0, -1, -0.4]} /><BracoPOV lado={-1} mao={[0.13, -0.41, -0.34]} dedos={[0, -1, -0.4]} /></> : null;
  if (t >= P(16).ini && t < P(17).ini) // 16: a mão se apoia no batente
    return <BracoPOV lado={-1} mao={[0.22, -0.05, -0.36]} dedos={[0.15, 1, 0]} />;
  if (t >= mapear(41.2) && t < P(18).ini) { // 17: as mãos sobem no susto
    const sobe = entre(t, mapear(41.2), mapear(41.2) + 0.3), s = 0.008 * Math.sin(t * 40);
    return <><BracoPOV lado={1} mao={[-0.15 + s, lerp(-0.5, -0.2, sobe), -0.42]} dedos={[0.2, 1, 0.1]} /><BracoPOV lado={-1} mao={[0.15, lerp(-0.5, -0.21, sobe) + s, -0.43]} dedos={[-0.2, 1, 0.1]} /></>;
  }
  if (t >= P(14).ini) return null;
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
type Estado = { p: V3; ry: number; pose?: "em_pe" | "sentado" | "chao"; bracoD?: [number, number]; bracoE?: [number, number]; cabeca?: V3; olhos?: "normal" | "vidrado" | "fechado" | "arregalado"; anda?: number; escala?: number; maoD?: React.ReactNode };
const caminho = (pts: V3[], x: number): V3 => { // posição ao longo de uma linha de pontos, x 0..1
  const n = pts.length - 1, f = Math.min(n - 1e-6, Math.max(0, x * n)), i = Math.floor(f), u = f - i;
  return [0, 1, 2].map((k) => lerp(pts[i][k], pts[i + 1][k], u)) as V3;
};
const virar = (de: V3, para: V3) => Math.atan2(para[0] - de[0], para[2] - de[2]);
const Gaita = () => <group position={[0, -0.03, 0.04]} rotation={[0, 0, Math.PI / 2]}><Caixa p={[0, 0, 0]} s={[0.14, 0.035, 0.035]} cor={TRAJE.vo.gaita} />
  {[...Array(8)].map((_, i) => <Caixa key={i} p={[-0.055 + i * 0.0157, 0, 0.018]} s={[0.008, 0.012, 0.002]} cor="#2A2A2E" />)}</group>;

/** Vô: cadeira (03–11) · arranca o fio atrás do rack (12) · holofote no tapete (14–17) · puxado para a TV em 41,2. */
const estadoVo = (t: number): Estado | null => {
  const P = plano, CAD: V3 = [-1.65, 0, 0.79], RACK: V3 = [0.45, 0, -0.75], TAPETE: V3 = [0, 0, 0.2];
  if (t < P(12).ini + 0.2) {
    const rindo = (t < mapear(9.0) && t > P(3).ini) || (t > mapear(17.0) && t < P(9).fim);
    const riso = rindo && !boca("vo", t) ? ruidoVo(t) : 0;
    return { p: [CAD[0], 0.02 * riso, CAD[2]], ry: 1.04, pose: "sentado", olhos: rindo && riso > 0.2 ? "fechado" : "normal", cabeca: [-0.25 * riso, 0, 0.05 * riso], bracoD: [0.5 + 0.2 * riso, 0.15], bracoE: [0.5, 0.15] };
  }
  if (t < P(14).ini) { // 12: passa entre o sofá e a TV, cruza o tapete e arranca o fio; 13: fica ali, olhando a TV
    const x = entre(t, P(12).ini + 0.2, P(12).fim - 0.7), puxa = entre(t, P(12).fim - 0.6, P(12).fim - 0.3);
    const pos = caminho([CAD, [-0.7, 0, 0.75], [0.15, 0, 0.05], RACK], x);
    return { p: pos, ry: x < 1 ? virar(caminho([CAD, [-0.7, 0, 0.75], [0.15, 0, 0.05], RACK], Math.max(0, x - 0.05)), caminho([CAD, [-0.7, 0, 0.75], [0.15, 0, 0.05], RACK], Math.min(1, x + 0.05))) : -2.6,
      anda: x > 0 && x < 1 ? 1 : 0, bracoD: x < 1 ? [0, 0.1] : [lerp(0.9, 1.7, puxa), 0.25], cabeca: x >= 1 && puxa < 1 ? [0.3, 0, 0] : [0, 0, 0] };
  }
  const v41 = mapear(41.2);
  if (t < v41) { // 14: volta ao tapete e o holofote o prende; 15: olha o neto; 16: tira a gaita e toca
    const x = entre(t, P(14).ini, mapear(32.6)), pos = caminho([RACK, TAPETE], x), neto = t > mapear(35.4);
    const toca = entre(t, P(16).ini + 0.3, P(16).ini + 0.9);
    return { p: pos, ry: x < 1 ? virar(RACK, TAPETE) : neto ? 0.92 : 0.2, anda: x > 0 && x < 1 ? 1 : 0, olhos: neto ? "normal" : "arregalado",
      bracoD: toca ? [lerp(0.2, 2.55, toca), lerp(0.1, -0.55, toca)] : [0.25, 0.35], bracoE: toca ? [lerp(0.2, 2.45, toca), lerp(0.1, -0.45, toca)] : [0.25, 0.35],
      cabeca: toca ? [0.15, 0, 0.04 * Math.sin(t * 5)] : [0, 0, 0], maoD: toca ? <Gaita /> : undefined };
  }
  const x = entre(t, v41, v41 + 0.45); // puxado para dentro da tela, encolhendo
  if (x >= 1) return null;
  return { p: [0, lerp(0, 0.55, x), lerp(0.2, -1.0, x)], ry: 0, escala: lerp(1, 0.05, x), bracoD: [2.6, 0.3], bracoE: [2.6, 0.3], olhos: "arregalado" };
};

/** Mãe e Bia. */
const estadoMae = (t: number): Estado | null => {
  const P = plano;
  if (t > P(4).ini && t < P(5).ini) {
    const x = entre(t, P(4).ini + 0.3, P(4).fim);
    return { p: [lerp(2.2, -1.2, x), 0, lerp(-0.25, -0.45, x)], ry: -Math.PI / 2 + 0.5 * Math.sin(Math.PI * x), bracoD: [0.2, 0.1], anda: x > 0 && x < 1 ? 1 : 0 };
  }
  if (t >= P(6).ini && t < P(7).ini) {
    const x = entre(t, P(6).ini, P(6).ini + 0.6);
    return { p: [lerp(1.9, 0.95, x), 0, lerp(0.95, 0.55, x)], ry: -0.67, bracoD: [lerp(0.2, 1.25, entre(t, P(6).ini + 0.4, P(6).ini + 0.7)) + (boca("mae", t) ? 0.12 * Math.sin(t * 9) : 0), 0.15], anda: x < 1 ? 1 : 0 };
  }
  if (t >= P(7).ini && t < P(9).ini) return { p: [0.72, 0, -0.15], ry: -0.5, bracoD: boca("mae", t) ? [1.1, -0.2] : [0.2, 0.1] };
  if (t < P(14).ini) // 09–13: parada a ~1,5 m, congelada com o pano na mão
    return { p: [0.95, 0, 0.55], ry: -0.67, bracoD: [0.55, 0.15], olhos: t > mapear(24.8) ? "arregalado" : "normal" };
  if (t < P(15).ini) { // 14: tira a Bia do tapete pela mão e vai para a direita
    const a = entre(t, mapear(31.8), mapear(32.2)), b = entre(t, mapear(32.6), P(14).fim);
    const pos = b > 0 ? caminho([[0.55, 0, 0.3], [1.8, 0, 1.25]], b) : caminho([[0.95, 0, 0.55], [0.55, 0, 0.3]], a);
    return { p: pos, ry: b > 0 ? 0.9 : -2.3, bracoE: [lerp(0.3, 0.9, a), 0.2], anda: (a > 0 && a < 1) || (b > 0 && b < 1) ? 1 : 0 };
  }
  if (t < P(16).ini) // 15: puxa o moletom do Dudu em direção à porta do corredor
    return { p: [2.0, 0, 1.45], ry: virar([2.0, 0, 1.45], camera(t).pos), bracoD: [1.3, 0.2], bracoE: [0.9, 0.2], olhos: "arregalado" };
  return null; // 16 em diante: já no corredor
};
const estadoBia = (t: number): Estado | null => {
  const P = plano;
  if (t < P(14).ini || t < mapear(32.2)) {
    const vira = entre(t, P(4).ini + 0.6, P(4).ini + 1.0) * (1 - entre(t, P(5).ini, P(5).ini + 0.5));
    const aponta = entre(t, P(7).ini, P(7).ini + 0.4) * (1 - entre(t, P(9).ini, P(9).ini + 0.4));
    return { p: [0.3, 0, 0.25], ry: lerp(lerp(Math.PI, -1.3, vira), 3.4, aponta), pose: "chao", cabeca: [0, 1.0 * aponta, 0], olhos: aponta ? "arregalado" : "normal",
      bracoD: aponta ? [lerp(0.6, 2.4, aponta), 0.25] : [0.6, 0.1], bracoE: [0.6, 0.1] };
  }
  if (t < P(15).ini) {
    const b = entre(t, mapear(32.6), P(14).fim);
    return { p: caminho([[0.3, 0, 0.25], [1.55, 0, 1.05]], b), ry: 0.9, bracoD: [0.9, 0.2], anda: b > 0 && b < 1 ? 1 : 0, olhos: "arregalado" };
  }
  if (t < P(16).ini) return { p: [2.15, 0, 1.15], ry: virar([2.15, 0, 1.15], camera(t).pos), bracoD: [0.9, 0.2], olhos: "arregalado" };
  return null;
};

const Ator = ({ tipo, e, t }: { tipo: "vo" | "mae" | "bia"; e: Estado | null; t: number }) => {
  if (!e) return null;
  const passo = (e.anda ?? 0) * Math.sin(t * 2 * Math.PI * 1.8);
  const bd = e.bracoD ?? [0.1, 0.1], be = e.bracoE ?? [0.1, 0.1];
  return <Personagem tipo={tipo} p={[e.p[0], e.p[1] + 0.015 * Math.abs(passo), e.p[2]]} ry={e.ry} pose={e.pose} assento={0.5} escala={e.escala}
    olhos={e.olhos} cabeca={e.cabeca} boca={boca(tipo, t) || (tipo === "bia" ? 0.15 : 0)} maoD={e.maoD}
    bracoD={[bd[0] + 0.3 * passo, bd[1]]} bracoE={[be[0] - 0.3 * passo, be[1]]} />;
};

export const PersonagensSala = ({ t }: { t: number }) => {
  const P = plano, sentado = t < mapear(32.6);
  return (
    <>
      {sentado && <PernasDudu />}
      {sentado && !(t >= P(6).ini && t < P(6).fim) && <Pote p={[0.02, 0.64, 1.36]} />}
      {t >= P(12).fim - 0.3 && <Fio />}
      {t >= mapear(41.2) && <group position={[0.15, 0.02, 0.4]} rotation={[0, 0.6, 0]}><Gaita /></group>}
      <Ator tipo="vo" e={estadoVo(t)} t={t} />
      <Ator tipo="bia" e={estadoBia(t)} t={t} />
      <Ator tipo="mae" e={estadoMae(t)} t={t} />
    </>
  );
};
/** Fio da TV arrancado, solto no chão na frente do rack. */
const Fio = () => (
  <group>
    <Cil p={[0.32, 0.012, -0.62]} r={[Math.PI / 2, 0, 0.6]} r1={0.008} h={0.5} cor="#1B1214" />
    <Caixa p={[0.18, 0.02, -0.42]} r={[0, 0.6, 0]} s={[0.04, 0.03, 0.05]} cor="#E9E4D6" />
  </group>
);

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

/** O Tio no palco: reverência no 10, olhos para a Mãe no 11 (24,8), microfone apontado no 14. */
const TioPalco = ({ t }: { t: number }) => {
  const P = plano, kT = (VISUAL.tio.altura - 2 * VISUAL.tio.rc) / 1.48, quadril = 0.78 * kT;
  const rev = entre(t, P(10).ini, P(10).ini + 0.5) * (1 - entre(t, P(10).ini + 0.9, P(10).ini + 1.4));
  const mae = t > mapear(24.8) && t < P(12).ini ? 0.55 : 0, aponta = t >= P(14).ini && t < P(15).ini;
  return (
    <group position={[0, quadril, -0.8]} rotation={[rev * 0.9, 0, 0]}>
      <Personagem tipo="tio" p={[0, -quadril, 0]} olhos="arregalado" boca={boca("tio", t)} cabeca={[-rev * 0.5, mae, 0]}
        bracoD={aponta ? [1.5, 0.05] : [lerp(1.0, 0.3, rev), lerp(0.3, 1.2, rev)]} bracoE={[lerp(0.3, 0.2, rev), lerp(0.6, 1.3, rev)]} />
    </group>
  );
};

/** TV da sala: chuvisco até a vinheta (20,0); depois o programa. Por um quadro (13,7) o chuvisco forma a cara do palhaço. */
const TelaSala = ({ t, frame }: { t: number; frame: number }) => {
  const P = plano, m = telaTV(0.62), k = m.fundo / 5.6, cara = frame === Math.round(mapear(13.7) * 24), vinheta = mapear(20.0);
  if (t < vinheta) return <><VidroTV w={m.w} h={m.h} t={t} ruido={cara ? 0.55 : 1} />{cara && <RostoNoVidro larg={0.62} t={t} />}</>;
  const plateia = t >= P(16).ini && t < P(17).ini || t >= P(18).ini;
  const v41 = mapear(41.2), estufa = entre(t, v41, v41 + 0.15) * (1 - entre(t, v41 + 0.3, v41 + 0.6));
  const ruido = Math.max(lerp(1, 0.05, entre(t, vinheta, vinheta + 0.5)), estufa * 0.9);
  const restantes = t >= P(18).ini + 0.8 ? 3 : t >= P(13).ini ? 4 : undefined;
  return (
    <>
      <group position={[0, -m.h / 2, -0.02 - 1.0 * k]}>
        <Programa t={plateia && t < P(17).ini ? P(16).ini : t} k={k} vista={plateia ? "plateia" : "palco"} silencio={t >= P(17).ini && t < P(18).ini}
          buzina={entre(t, v41, v41 + 0.2) * (1 - entre(t, v41 + 1.2, v41 + 1.5))} recentes={t >= P(18).ini ? ["vo"] : []}>
          {!plateia && t >= P(10).ini && <TioPalco t={t} />}
        </Programa>
      </group>
      <group scale={[1 + 0.12 * estufa, 1 + 0.12 * estufa, 1]}><VidroTV w={m.w} h={m.h} t={t} ruido={ruido} /></group>
      <Sobreposicao w={m.w} h={m.h} restantes={restantes} />
    </>
  );
};
const TelaCozinha = ({ t }: { t: number }) => {
  const m = telaTV(0.44);
  return <><VidroTV w={m.w} h={m.h} t={t} ruido={0.18} cor={[1, 0.55, 0.85]} /><RostoNoVidro larg={0.44} t={t} /></>;
};

/** Holofote rosa que sai da tela e prende o Vô no meio do tapete: luz + cone visível. */
const Holofote = () => {
  const de = new THREE.Vector3(0, 0.78, -0.95), para = new THREE.Vector3(0, 0, 0.2), d = para.clone().sub(de), h = d.length();
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.clone().normalize()));
  return (
    <>
      <Luz pos={[0, 0.78, -0.95]} alvo={[0, 0, 0.2]} intensidade={3.2} cor="#FF4FB0" angulo={0.28} />
      <mesh position={de.clone().add(para).multiplyScalar(0.5).toArray()} rotation={e}>
        <cylinderGeometry args={[0.04, 0.42, h, 32, 1, true]} />
        <meshBasicMaterial color="#FF6FC0" transparent opacity={0.16} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
    </>
  );
};

// ---------- lugares ----------
export const Mundo = ({ t, frame, onde }: { t: number; frame: number; onde: Onde }) => {
  if (onde === "sala") {
    const pisca = 0.7 + 0.35 * rnd(frame);
    const programa = t >= mapear(20.0), holofote = t >= mapear(32.8) && t < mapear(41.2);
    return (
      <>
        <Luz pos={[-1.9, 1.6, -0.2]} alvo={[0.3, 0, 0.6]} intensidade={2.0} cor="#FFB866" angulo={1.2} />
        <hemisphereLight args={["#FFD9A8", "#2A1A10", 0.35]} />
        <directionalLight position={[1.5, 2.2, 3]} intensity={0.35} color="#9FB4FF" />
        <ambientLight intensity={0.12} />
        <pointLight position={[0, 0.8, -0.7]} intensity={programa ? 1.4 : pisca} color={programa ? (Math.floor(t * 1.5) % 2 ? "#FF3FA4" : "#3FE0FF") : "#BFD0FF"} decay={0} distance={2.8} />
        {holofote && <Holofote />}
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

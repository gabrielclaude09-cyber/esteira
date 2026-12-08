// Ep02 "O quarto da vó" – marcação de cena: câmera (tabela de passos da decupagem), mãos do POV e estado de cada personagem.
// Tempos da decupagem em tempo de ROTEIRO, passados por mapear(); planos por plano(n). Sem corte até o cartão: a câmera corre
// do armário até o quarto da vó. Renderiza a casa inteira; as luzes são as do lugar onde a câmera está.
// Feito: planos 01–09 (prévia). shortcut: do plano 10 em diante a câmera fica na porta; animar depois da prévia aprovada.
import React from "react";
import * as THREE from "three";
import { ALVOS, Corredor, Hospedes, LuzCorredor, LuzHospedes, LuzVo, OLHO_ARMARIO, OLHO_VO, QuartoVo } from "../mundo/Casa";
import { Caixa, useCanvas } from "../mundo/pecas";
import { BracoPOV, Personagem, VISUAL } from "../mundo/Personagem";
import { boca, entre, lerp, mapear, plano } from "../tempo";

type V3 = [number, number, number];
export type Onde = "hospedes" | "corredor" | "vo";
export const ondeDe = (p: V3): Onde => (p[0] > 1.9 || p[2] < -8.6 ? "hospedes" : p[2] < -1.75 ? "corredor" : "vo");

const caminho = (pts: V3[], x: number): V3 => { // posição ao longo de uma linha de pontos, velocidade constante, x 0..1
  const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[2] - pts[i][2]));
  let d = x * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i] || i === seg.length - 1) { const u = Math.min(1, d / seg[i]); return [0, 1, 2].map((k) => lerp(pts[i][k], pts[i + 1][k], u)) as V3; }
    d -= seg[i];
  }
  return pts[pts.length - 1];
};

// ---------- câmera ----------
type Passo = { t: number; pos?: V3; alvo?: string | V3; dur?: number };
const FORA: V3 = [2.55, 1.62, -10]; // meio passo para fora do armário
const DENTRO: V3 = [0, 1.62, -1.05]; // acabou de entrar no quarto da vó
/** A corrida: armário → porta do quarto de hóspedes → corredor → quarto da vó (roteiro 4,0 → 8,4). */
const CORRIDA: V3[] = [FORA, [1.3, 1.6, -9.45], [0.05, 1.6, -9.1], [0, 1.6, -8.4], [0, 1.6, -5.5], [0, 1.6, -2.2], DENTRO];
const RUN = { ini: mapear(4.0), fim: mapear(8.4) };
const PASSOS: Passo[] = [
  { t: 0, pos: OLHO_ARMARIO, alvo: "fresta" }, // 01 escuro do armário
  { t: 0.4, pos: FORA, alvo: [0.9, 1.5, -10], dur: 0.3 }, // as portas abrem com tudo: meio passo para fora
  { t: 1.9, alvo: "noel", dur: 0.3 }, // sobe para o Noel
  { t: 3.9, alvo: "porta_hospedes", dur: 0.25 }, // vira rápido à esquerda
  { t: 4.3, alvo: [0, 1.25, -8.6] }, // corre para a porta do quarto de hóspedes
  { t: 4.9, alvo: "corredor_fim", dur: 0.3 }, // 02 o corredor à frente
  { t: 5.6, alvo: "ajudante_sala", dur: 0.3 }, // olhada à direita
  { t: 6.2, alvo: "porta_vo", dur: 0.3 }, // 03 de volta à porta da vó
  { t: 8.4, pos: OLHO_VO, alvo: "porta", dur: 0.45 }, // dentro: gira 180° e recua
  { t: 9.0, alvo: "vao_porta", dur: 0.4 }, // desce para o vão
  { t: 9.4, pos: [0, 1.38, -0.45], dur: 1.6 }, // e se agacha devagar, chegando perto do vão
  { t: 11.0, pos: OLHO_VO, alvo: "vo", dur: 0.5 }, // 04 levanta e olha a vó
  { t: 13.7, alvo: [-0.9, 1.2, -1.1], dur: 0.35 }, // 05 segue a vó até a cadeira
  { t: 14.4, alvo: [-0.2, 0.8, -1.3], dur: 0.9 }, // e a cadeira sendo arrastada até a porta
  { t: 15.4, alvo: [0.06, 0.6, -0.55], dur: 0.3 }, // olha o celular na mão
  { t: 17.3, alvo: [-0.45, 1.38, -0.95], dur: 0.35 }, // 06 a vó olha firme
  { t: 19.4, alvo: "cama", dur: 0.4 }, // 07
  { t: 23.2, alvo: [1.15, 0.95, 0.1], dur: 0.6 }, // 08 a Nina olha da lente para a porta
  { t: 25.2, alvo: "porta", dur: 0.4 }, // 09
  { t: 25.8, alvo: [-0.1, 0.3, -1.6], dur: 0.6 }, // desce para o vão (as botas saindo)
];
const ponto = (a: string | V3): V3 => (typeof a === "string" ? ALVOS[a] : a);
const angulos = (pos: V3, alvo: V3) => {
  const dx = alvo[0] - pos[0], dy = alvo[1] - pos[1], dz = alvo[2] - pos[2];
  return [Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz))];
};
const CHEIOS = PASSOS.reduce<Required<Passo>[]>((acc, p) => {
  const ant = acc[acc.length - 1];
  acc.push({ t: mapear(p.t), pos: p.pos ?? ant?.pos ?? OLHO_ARMARIO, alvo: p.alvo ?? ant.alvo, dur: p.dur ?? 0.35 });
  return acc;
}, []);

const posBase = (t: number): V3 => {
  if (t >= RUN.ini && t <= RUN.fim) return caminho(CORRIDA, entre(t, RUN.ini, RUN.fim) * 0.15 + 0.85 * (t - RUN.ini) / (RUN.fim - RUN.ini));
  let i = 0;
  while (i + 1 < CHEIOS.length && CHEIOS[i + 1].t <= t) i++;
  const p = CHEIOS[i], a = i > 0 ? CHEIOS[i - 1] : p;
  if (t > RUN.fim && a.pos === FORA) return lerp3(DENTRO, p.pos, entre(t, p.t, p.t + p.dur));
  const x = entre(t, p.t, p.t + p.dur);
  return lerp3(a.pos, p.pos, x);
};
const lerp3 = (a: V3, b: V3, x: number) => [0, 1, 2].map((j) => lerp(a[j], b[j], x)) as V3;
const correndo = (t: number) => (t > RUN.ini && t < RUN.fim ? Math.min(1, (t - RUN.ini) * 4, (RUN.fim - t) * 4) : 0);

export const camera = (t: number) => {
  let i = 0;
  while (i + 1 < CHEIOS.length && CHEIOS[i + 1].t <= t) i++;
  const p = CHEIOS[i], a = i > 0 ? CHEIOS[i - 1] : p;
  const pos = posBase(t);
  const x = entre(t, p.t, p.t + p.dur);
  const [y0, p0] = angulos(posBase(p.t), ponto(a.alvo)), [y1, p1] = angulos(pos, ponto(p.alvo));
  let dy = y1 - y0;
  dy = ((dy + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; // caminho mais curto
  let yaw = y0 + dy * x, pitch = lerp(p0, p1, x);
  // respiração (mais rápida no pânico), balanço da corrida e tremor de medo
  const ofego = t < mapear(11.0) ? 1 : 0.4;
  pitch += 0.01 * Math.sin(t * 2 * Math.PI * (0.3 + 0.4 * ofego));
  pos[1] += 0.008 * Math.sin(t * 2 * Math.PI * (0.3 + 0.4 * ofego));
  const c = correndo(t);
  pos[1] -= c * 0.05 * Math.abs(Math.sin(t * Math.PI * 2.6));
  const roll = c * 0.025 * Math.sin(t * Math.PI * 2.6);
  yaw += c * 0.015 * Math.sin(t * Math.PI * 2.6);
  const medo = t < mapear(1.9) || (t > mapear(9.0) && t < mapear(11.0)) ? 1 : 0;
  yaw += medo * 0.005 * Math.sin(t * 61);
  pitch += medo * 0.004 * Math.sin(t * 53);
  return { onde: ondeDe(pos), pos, yaw, pitch, roll };
};

// ---------- objetos de mão ----------
/** Celular na mão: a tela acende enorme com a hora (23:12). */
const Celular = ({ hora, acesa = 1 }: { hora: string; acesa?: number }) => {
  const tela = useCanvas(256, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#1B2A4A"); g.addColorStop(1, "#0A0F1E"); c.fillStyle = g; c.fillRect(0, 0, 256, 512);
    c.fillStyle = "#FFFFFF"; c.textAlign = "center"; c.font = "bold 92px sans-serif"; c.fillText(hora, 128, 200);
    c.font = "bold 24px sans-serif"; c.fillStyle = "#CFE9FF"; c.fillText("qua, 24 dez", 128, 250);
    c.fillStyle = "rgba(255,255,255,0.5)"; c.fillRect(98, 480, 60, 6);
  }, "cel-" + hora);
  return (
    <group position={[0, 0.06, 0.03]} rotation={[-0.15, 0, 0]}>
      <Caixa p={[0, 0, 0]} s={[0.078, 0.158, 0.012]} cor={"#1F2A36"} />
      <mesh position={[0, 0, 0.0065]} rotation={[0, 0, 0]}><planeGeometry args={[0.07, 0.145]} /><meshBasicMaterial map={tela} toneMapped={false} color={new THREE.Color(acesa, acesa, acesa)} /></mesh>
    </group>
  );
};
/** O pulso da Nina, puxado pela mão direita (coordenadas de câmera): antebraço fino e a manga branca bufante. */
const PulsoNina = ({ m }: { m: V3 }) => {
  const a = new THREE.Vector3(m[0] + 0.02, m[1] - 0.04, m[2]), b = new THREE.Vector3(m[0] + 0.16, m[1] - 0.3, m[2] + 0.2);
  const d = b.clone().sub(a), meio = a.clone().add(b).multiplyScalar(0.5);
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
  return (
    <group>
      <mesh position={meio.toArray()} rotation={e}><cylinderGeometry args={[0.022, 0.028, d.length(), 12]} /><meshToonMaterial color={VISUAL.nina.pele} /></mesh>
      <mesh position={b.toArray()}><sphereGeometry args={[0.06, 14, 10]} /><meshToonMaterial color="#F4F1EA" /></mesh>
    </group>
  );
};

// ---------- mãos do POV (coordenadas de câmera) ----------
export const MaosPOV = ({ t }: { t: number }) => {
  const m = mapear;
  if (t < m(3.9)) { // 01: as duas mãos empurram as portas (0,4) e ficam erguidas na frente do peito
    const emp = entre(t, m(0.3), m(0.45)) * (1 - entre(t, m(0.9), m(1.6))), s = 0.008 * Math.sin(t * 40);
    const y = lerp(-0.27, -0.06, emp), z = lerp(-0.38, -0.5, emp);
    return <><BracoPOV lado={1} mao={[-0.16 + s, y, z]} dedos={[0.1, 1, -0.3]} /><BracoPOV lado={-1} mao={[0.16, y + s, z]} dedos={[-0.1, 1, -0.3]} /></>;
  }
  if (t < m(7.0)) { // 01–02: a mão direita puxa a Nina pelo pulso enquanto corre
    const b = 0.012 * Math.sin(t * Math.PI * 2.6), mao: V3 = [0.2, -0.27 + b, -0.4];
    return <><BracoPOV lado={-1} mao={mao} dedos={[0.3, -1, 0.3]} fecha={0.8} /><PulsoNina m={mao} /></>;
  }
  if (t < m(8.6)) { // 03: a mão esquerda vai na frente, puxada pela vó; a direita ainda com a Nina
    const vai = entre(t, m(7.4), m(7.9));
    const mao: V3 = [0.2, -0.27, -0.4];
    return <><BracoPOV lado={1} mao={[lerp(-0.18, -0.06, vai), lerp(-0.3, -0.12, vai), lerp(-0.38, -0.5, vai)]} dedos={[0, 0.2, -1]} /><BracoPOV lado={-1} mao={mao} dedos={[0.3, -1, 0.3]} fecha={0.8} /><PulsoNina m={mao} /></>;
  }
  if (t >= m(15.2) && t < m(18.4)) { // 05–06: o celular acende 23:12; sobe até a frente do rosto e baixa
    const sobe = entre(t, m(16.2), m(16.6)) * (1 - entre(t, m(16.9), m(17.3)));
    const y = lerp(-0.25, -0.06, sobe), z = lerp(-0.38, -0.36, sobe);
    return <BracoPOV lado={-1} mao={[lerp(0.06, 0.02, sobe), y, z]} dedos={[0, 1, -0.15]} objeto={<group scale={[-1, 1, 1]}><Celular hora="23:12" acesa={entre(t, m(15.3), m(15.5))} /></group>} />;
  }
  if (t >= m(22.6) && t < m(25.2)) { // 08: a mão se estende para a Nina, sem o corpo avançar
    const x = entre(t, m(22.6), m(23.1)) * (1 - entre(t, m(24.6), m(25.1)));
    return <BracoPOV lado={-1} mao={[lerp(0.24, 0.13, x), lerp(-0.4, -0.2, x), lerp(-0.36, -0.44, x)]} dedos={[-0.25, 0.6, -0.8]} fecha={0.15} />;
  }
  return null;
};

// ---------- personagens ----------
type Olhos = "normal" | "vidrado" | "fechado" | "arregalado" | "espiando";
type Estado = { p: V3; ry: number; pose?: "em_pe" | "sentado" | "chao"; bracoD?: [number, number]; bracoE?: [number, number]; cabeca?: V3; olhos?: Olhos; anda?: number; curva?: number; assento?: number };
const virar = (de: V3, para: V3) => Math.atan2(para[0] - de[0], para[2] - de[2]);

/** Noel no quarto de hóspedes: curvado sob o teto, um passo atrás quando as portas abrem, ri (a barba não mexe). */
const estadoNoel = (t: number): Estado | null => {
  if (t > mapear(8.4)) return null;
  const recua = entre(t, mapear(0.4), mapear(0.8)), ri = t > mapear(1.9) && t < mapear(4.3) ? Math.sin(t * 9) : 0;
  return { p: [lerp(1.25, 0.9, recua), 0.01 * Math.abs(ri), -10], ry: Math.PI / 2, curva: 0.22, cabeca: [0.12 - 0.08 * Math.abs(ri), 0, 0], bracoD: [0.5, 0.15], bracoE: [0.25, 0.2] };
};
/** Ajudante do banheiro: sai pela porta, cabeça inclinada, escutando. */
const estadoAjudanteBanheiro = (t: number): Estado | null => {
  const x = entre(t, mapear(4.4), mapear(5.4));
  return { p: [lerp(0.9, 0.42, x), 0, -5.7], ry: -Math.PI / 2 - 0.3, cabeca: [0, 0, 0.35 + 0.05 * Math.sin(t * 3)], anda: x > 0 && x < 1 ? 1 : 0 };
};
/** Ajudante da sala: vem do pisca-pisca para o corredor, devagar. */
const estadoAjudanteSala = (t: number): Estado | null => {
  const x = entre(t, mapear(4.6), mapear(7.5));
  const p: V3 = [lerp(-1.6, -0.7, x), 0, lerp(-7.3, -6.9, x)];
  return { p, ry: virar(p, [0, 0, -6.0]), cabeca: [0, 0, -0.3], anda: x > 0 && x < 1 ? 1 : 0 };
};

/** Vó: puxa o Léo e fecha a porta (03) · contra a parede (04) · arrasta a cadeira e estende a mão (05) · olha firme (06–09). */
const estadoVo = (t: number): Estado => {
  const m = mapear, CANTO: V3 = [-0.72, 0, -1.45], CAD: V3 = [-1.05, 0, -1.1], FRENTE: V3 = [-0.45, 0, -0.95];
  if (t < m(8.8)) { // dentro, à direita da porta, puxando
    const puxa = entre(t, m(7.4), m(8.2));
    return { p: [0.45, 0, -1.25], ry: Math.PI + 0.4, bracoE: [lerp(1.4, 0.6, puxa), 0.1], bracoD: [0.4, 0.1], olhos: "arregalado" };
  }
  if (t < m(13.7)) { // empurra a porta e vai para a esquerda dela, de costas na parede
    const x = entre(t, m(8.8), m(9.6));
    const p: V3 = [lerp(0.45, CANTO[0], x), 0, lerp(-1.25, CANTO[2], x)];
    return { p, ry: x < 1 ? -Math.PI / 2 : 0.25, anda: x > 0 && x < 1 ? 1 : 0, bracoD: [x < 0.3 ? 1.3 : 0.2, 0.1], olhos: t < m(11.0) ? "arregalado" : "normal" };
  }
  if (t < m(16.2)) { // vai até a cadeira, arrasta até a porta e volta para perto do Léo
    const a = entre(t, m(13.7), m(14.3)), b = entre(t, m(14.4), m(15.4)), c = entre(t, m(15.5), m(16.2));
    const p: V3 = c > 0 ? lerp3([-0.2, 0, -1.2], FRENTE, c) : b > 0 ? lerp3(CAD, [-0.2, 0, -1.2], b) : lerp3(CANTO, CAD, a);
    return { p, ry: c > 0 ? 0.3 : b > 0 ? 1.9 : -2.2, anda: (a > 0 && a < 1) || (b > 0 && b < 1) || (c > 0 && c < 1) ? 1 : 0, bracoD: [b > 0 && b < 1 ? 0.9 : 0.2, 0.1], bracoE: [b > 0 && b < 1 ? 0.9 : 0.2, 0.1] };
  }
  // 05 fim → 09: na frente do Léo, estende a mão (até 17,8) e depois olha firme para a lente
  const estende = t < m(17.3) ? entre(t, m(16.2), m(16.6)) : 1 - entre(t, m(17.3), m(17.7));
  if (t < m(19.6)) return { p: FRENTE, ry: 0.42, bracoD: [lerp(0.2, 1.3, estende), 0.05], cabeca: [0.05, 0, 0] };
  // 07 → 09: volta para o lado da porta (fora do quadro enquanto o Léo olha a cama) e fica olhando o Léo
  const x = entre(t, m(19.6), m(20.8)), p = lerp3(FRENTE, CANTO, x);
  return { p, ry: x < 1 ? virar(FRENTE, CANTO) : 0.45, anda: x > 0 && x < 1 ? 1 : 0 };
};
/** Nina na cama: encolhida, chorando para a porta (07); olha a lente e a porta (08); encolhe quando as botas saem (09). */
const estadoNina = (t: number): Estado | null => {
  const m = mapear;
  if (t < m(9.6)) return null; // até aqui ela vem puxada pelo pulso, atrás do Léo
  const olhaLente = t > m(22.6) && t < m(23.4);
  const choro = t < m(22.4) ? 0.06 * Math.sin(t * 11) : 0;
  return { p: [1.25, 0, 0.15], ry: olhaLente ? -1.9 : Math.PI + 0.65, pose: "sentado", assento: 0.6, olhos: t > m(22.4) ? "arregalado" : "normal",
    cabeca: [0.15 + choro, olhaLente ? 0.2 : -0.2, 0], bracoE: [0.9, 0.25], bracoD: [0.9, 0.25] };
};

const Ator = ({ tipo, e, t }: { tipo: "noel" | "ajudante" | "vo" | "nina"; e: Estado | null; t: number }) => {
  if (!e) return null;
  const passo = (e.anda ?? 0) * Math.sin(t * 2 * Math.PI * 1.8);
  const bd = e.bracoD ?? [0.1, 0.1], be = e.bracoE ?? [0.1, 0.1];
  return <Personagem tipo={tipo} p={[e.p[0], e.p[1] + 0.015 * Math.abs(passo), e.p[2]]} ry={e.ry} pose={e.pose} assento={e.assento} curva={e.curva}
    olhos={e.olhos} cabeca={e.cabeca} boca={boca(tipo, t)} bracoD={[bd[0] + 0.3 * passo, bd[1]]} bracoE={[be[0] - 0.3 * passo, be[1]]} />;
};

// ---------- estados da casa ----------
const casaVo = (t: number) => {
  const m = mapear;
  const abre = entre(t, m(7.1), m(7.5)) * (1 - entre(t, m(8.7), m(8.85)));
  return {
    t, aberta: 1.5 * abre,
    vao: entre(t, m(8.85), m(9.2)) * (1 - entre(t, m(28.0), m(28.6))), botas: 1 - entre(t, m(27.4), m(28.0)),
    cadeira: entre(t, m(14.4), m(15.4)),
    fitaTreme: t > m(7.0) && t < m(9.6) ? 1 : 0.2,
  };
};

export const Mundo = ({ t, onde }: { t: number; onde: Onde }) => {
  const arm = entre(t, mapear(0.38), mapear(0.5));
  return (
    <>
      {onde === "hospedes" && <LuzHospedes armario={arm} />}
      {onde === "corredor" && <LuzCorredor t={t} />}
      {onde === "vo" && <LuzVo t={t} />}
      {onde !== "vo" && <pointLight position={[0.3, 1.0, -1.0]} intensity={0.8} color="#FFB060" decay={2} distance={3} />}
      <Hospedes t={t} armario={arm} />
      <Corredor t={t} />
      <QuartoVo {...casaVo(t)} />
      <Ator tipo="noel" e={estadoNoel(t)} t={t} />
      <Ator tipo="ajudante" e={estadoAjudanteBanheiro(t)} t={t} />
      <Ator tipo="ajudante" e={estadoAjudanteSala(t)} t={t} />
      <Ator tipo="vo" e={estadoVo(t)} t={t} />
      <Ator tipo="nina" e={estadoNina(t)} t={t} />
    </>
  );
};

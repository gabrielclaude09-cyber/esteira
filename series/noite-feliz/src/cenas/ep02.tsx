// Ep02 "O quarto da vó" – marcação de cena: câmera (tabela de passos da decupagem), mãos do POV e estado de cada personagem.
// Tempos da decupagem em tempo de ROTEIRO, passados por mapear(); planos por plano(n). Sem corte até o cartão: a câmera corre
// do armário até o quarto da vó. Renderiza a casa inteira; as luzes são as do lugar onde a câmera está.
// Planos 01–28. O cartão (29) e as legendas são do editor (src/Episodio.tsx).
import React from "react";
import * as THREE from "three";
import { ALVOS, Corredor, Hospedes, LuzCorredor, LuzHospedes, LuzVo, OLHO_ARMARIO, OLHO_VO, QuartoVo, Vela } from "../mundo/Casa";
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
const POS_COMODA: V3 = [-1.15, 1.62, -0.25], POS_CRIADO: V3 = [1.35, 1.62, -1.3], POS_MEIO: V3 = [0.35, 1.62, 1.15], POS_LONGE: V3 = [-0.55, 1.62, 0.55];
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
  { t: 28.6, alvo: [0.05, 0.75, -0.4], dur: 0.3 }, // 10 o celular vibrando: PAI
  { t: 31.0, alvo: [0, 0.95, -0.22], dur: 0.5 }, // 11 a cabeça inclinada sobre o peito
  { t: 35.3, alvo: "porta", dur: 0.3 }, // 12 o sino: vira para a porta
  { t: 43.9, alvo: [1.0, 1.05, -1.0], dur: 0.3 }, // 14 espiando: o celular e a vela na fresta
  { t: 46.1, alvo: "forro", dur: 0.4 }, // passos nas telhas
  { t: 51.0, alvo: [0, 1.9, -0.8], dur: 0.6 }, // 15 desce devagar
  { t: 51.6, alvo: [0.05, 0.75, -0.4], dur: 0.4 }, // 16 o celular: 23:15
  { t: 52.4, alvo: [0.85, 1.0, -0.45], dur: 0.4 }, // a vó na beira da cama com a Nina no colo
  { t: 54.2, alvo: "janela", dur: 0.45 }, // 17 a veneziana, a escada lá fora
  { t: 56.6, pos: POS_COMODA, alvo: "comoda", dur: 0.7 }, // 18 vai até a cômoda
  { t: 57.5, alvo: [-1.6, 0.85, -0.25], dur: 0.3 }, // a gaveta
  { t: 58.4, alvo: [-1.85, 1.5, -0.25], dur: 0.3 }, // ergue a carta
  { t: 60.0, alvo: [0.85, 1.1, -0.45], dur: 0.4 }, // 19 a vó olha duro
  { t: 62.8, pos: POS_CRIADO, alvo: "criado_mudo", dur: 0.9 }, // 20 vai até o criado-mudo
  { t: 63.7, alvo: [2.0, 0.66, -1.1], dur: 0.3 }, // o celular vibrando na madeira
  { t: 66.3, pos: POS_LONGE, alvo: [0.7, 0.85, -0.35], dur: 0.9 }, // 21 recua com o celular na mão, baixo
  { t: 69.4, alvo: [0.85, 1.05, -0.45], dur: 0.5 }, // 22 o celular sobe na frente da cama
  { t: 71.5, alvo: [0.85, 1.45, -0.5], dur: 0.35 }, // por cima do celular: a vó
  { t: 73.6, alvo: [0.85, 1.05, -0.45], dur: 0.35 }, // volta à tela
  { t: 74.8, alvo: [0.85, 1.35, -0.5], dur: 0.4 }, // 23 o rosto da vó
  { t: 75.9, alvo: "porta", dur: 0.4 }, // a porta
  { t: 76.5, alvo: "macaneta", dur: 0.5 }, // a maçaneta girando
  { t: 85.0, alvo: [0.2, 0.45, -1.6], dur: 0.7 }, // 25 a fita cai até o chão
  { t: 87.0, alvo: "janela", dur: 0.4 }, // 26 a Nina corre para a janela
  { t: 89.6, alvo: [0.35, 0.9, 1.9], dur: 0.4 }, // desce para a Nina
  { t: 90.6, alvo: [0.3, 1.6, 2.3], dur: 0.4 }, // e volta à escada
  { t: 91.8, alvo: "porta", dur: 0.4 }, // 27 a vó contra a porta
  { t: 94.4, alvo: [0, 2.7, -0.7], dur: 0.4 }, // a mãe chama do telhado
  { t: 96.6, pos: POS_MEIO, alvo: "cama", dur: 0.8 }, // 28 entre a cama e a janela
  { t: 98.0, alvo: "janela", dur: 0.4 }, // "ou pela janela?"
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
  const medo = t < mapear(1.9) || (t > mapear(9.0) && t < mapear(11.0)) || t > mapear(75.9) ? 1 : 0;
  yaw += medo * 0.005 * Math.sin(t * 61);
  pitch += medo * 0.004 * Math.sin(t * 53);
  return { onde: ondeDe(pos), pos, yaw, pitch, roll };
};

// ---------- objetos de mão ----------
/** Celular: a tela mostra enorme a hora (23:12), quem liga (PAI, TIO BETO) ou "Chamada encerrada". `sinal` pisca a barra de sinal. */
export const Celular = ({ grande, pequeno = "qua, 24 dez", botoes, sinal, acesa = 1, fontePequeno = 24 }: { grande: string; pequeno?: string; botoes?: boolean; sinal?: number; acesa?: number; fontePequeno?: number }) => {
  const tela = useCanvas(256, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#1B2A4A"); g.addColorStop(1, "#0A0F1E"); c.fillStyle = g; c.fillRect(0, 0, 256, 512);
    c.fillStyle = "#FFFFFF"; c.textAlign = "center";
    c.font = `bold ${Math.min(92, Math.floor(230 / (grande.length * 0.62)))}px sans-serif`; c.fillText(grande, 128, 200);
    c.font = `bold ${fontePequeno}px sans-serif`; c.fillStyle = "#CFE9FF"; c.fillText(pequeno, 128, 250 + (fontePequeno - 24) * 1.6);
    if (botoes) for (const [x, cor] of [[64, "#D93A3A"], [192, "#3A8AFF"]] as const) { c.fillStyle = cor; c.beginPath(); c.arc(x, 420, 34, 0, Math.PI * 2); c.fill(); }
    if (sinal !== undefined) for (let i = 0; i < 4; i++) { c.fillStyle = i < sinal ? "#FFFFFF" : "rgba(255,255,255,0.2)"; c.fillRect(196 + i * 12, 40 - i * 7, 8, 10 + i * 7); }
    c.fillStyle = "rgba(255,255,255,0.5)"; c.fillRect(98, 480, 60, 6);
  }, `cel-${grande}-${pequeno}-${botoes}-${sinal}-${fontePequeno}`);
  return (
    <group position={[0, 0.06, 0.03]} rotation={[-0.15, 0, 0]}>
      <Caixa p={[0, 0, 0]} s={[0.078, 0.158, 0.012]} cor={"#1F2A36"} />
      <mesh position={[0, 0, 0.0065]} rotation={[0, 0, 0]}><planeGeometry args={[0.07, 0.145]} /><meshBasicMaterial map={tela} toneMapped={false} color={new THREE.Color(acesa, acesa, acesa)} /></mesh>
    </group>
  );
};
/** A carta de 1979, letra de criança, em papel amarelado. */
const Carta = () => {
  const tx = useCanvas(384, 512, (c) => {
    c.fillStyle = "#E8D29A"; c.fillRect(0, 0, 384, 512);
    for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(120,80,30,${0.05 + ((i * 37) % 10) / 100})`; c.fillRect((i * 97) % 384, (i * 61) % 512, 3, 3); }
    c.strokeStyle = "rgba(80,90,140,0.35)"; c.lineWidth = 2; for (let y = 110; y < 500; y += 56) { c.beginPath(); c.moveTo(20, y); c.lineTo(364, y); c.stroke(); }
    c.fillStyle = "#2A2F7A"; c.textAlign = "left"; c.font = "bold 40px sans-serif";
    ["Querido", "Papai Noel…", "", "— Beto,", "8 anos", "1979"].forEach((l, i) => { c.save(); c.translate(36, 100 + i * 56); c.rotate(-0.03 + (i % 2) * 0.02); c.fillText(l, 0, 0); c.restore(); });
  }, "carta-1979");
  return <mesh><planeGeometry args={[0.2, 0.267]} /><meshBasicMaterial map={tx} toneMapped={false} color="#E0D4BC" /></mesh>;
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
    const y = lerp(-0.32, -0.06, sobe), z = lerp(-0.38, -0.36, sobe);
    return <BracoPOV lado={-1} mao={[lerp(0.06, 0.02, sobe), y, z]} dedos={[0, 1, -0.15]} objeto={<group scale={[-1, 1, 1]}><Celular grande="23:12" acesa={entre(t, m(15.3), m(15.5))} /></group>} />;
  }
  if (t >= m(22.6) && t < m(25.2)) { // 08: a mão se estende para a Nina, sem o corpo avançar
    const x = entre(t, m(22.6), m(23.1)) * (1 - entre(t, m(24.6), m(25.1)));
    return <BracoPOV lado={-1} mao={[lerp(0.24, 0.13, x), lerp(-0.4, -0.2, x), lerp(-0.36, -0.44, x)]} dedos={[-0.25, 0.6, -0.8]} fecha={0.15} />;
  }
  const cel = (props: React.ComponentProps<typeof Celular>) => <group scale={[-1, 1, 1]}><Celular {...props} /></group>;
  if (t >= m(28.6) && t < m(38.2)) { // 10–12: PAI ligando; atende, abafa no peito, as mãos em concha
    const vib = t < m(29.9) ? 0.004 * Math.sin(t * 90) : 0, peito = entre(t, m(30.3), m(30.9));
    const y = lerp(-0.32, -0.36, peito), z = lerp(-0.38, -0.3, peito);
    const tela = t < m(29.9) ? cel({ grande: "PAI", pequeno: "chamando…", botoes: true }) : cel({ grande: "PAI", pequeno: "em ligação" });
    return <><BracoPOV lado={-1} mao={[0.03 + vib, y, z]} dedos={[0, 1, -0.2]} objeto={tela} />
      {peito > 0.5 && <BracoPOV lado={1} mao={[-0.07, y - 0.02, z + 0.02]} dedos={[0.4, 1, -0.2]} fecha={0.5} />}</>;
  }
  if (t >= m(43.9) && t < m(47.0)) { // 14: espiando: "Chamada encerrada"; afasta o celular quando os olhos abrem
    const afasta = entre(t, m(46.1), m(46.8));
    return <BracoPOV lado={-1} mao={[-0.02, lerp(-0.1, -0.42, afasta), -0.36]} dedos={[0, 1, -0.2]} objeto={cel({ grande: "Chamada", pequeno: "encerrada" })} />;
  }
  if (t >= m(51.6) && t < m(52.9)) // 16: 23:15
    return <BracoPOV lado={-1} mao={[0.04, lerp(-0.32, -0.45, entre(t, m(52.4), m(52.9))), -0.37]} dedos={[0, 1, -0.2]} objeto={cel({ grande: "23:15" })} />;
  if (t >= m(57.4) && t < m(60.5)) { // 18: a mão esquerda tira a carta da gaveta e ergue até o rosto; o fundo escurece
    const pega = entre(t, m(57.6), m(58.1)), sobe = entre(t, m(58.4), m(58.9)) * (1 - entre(t, m(60.0), m(60.4)));
    const mao: V3 = [lerp(-0.08, -0.07, sobe), lerp(-0.3, -0.13, sobe), lerp(-0.42, -0.33, sobe)];
    return <>
      {sobe > 0 && <mesh position={[0, 0, -0.7]}><planeGeometry args={[3, 3]} /><meshBasicMaterial color="#000" transparent opacity={0.65 * sobe} depthWrite={false} /></mesh>}
      {pega > 0.6 && <group position={[mao[0] + 0.08, mao[1] + 0.1, mao[2] - 0.01]} rotation={[0, 0, -0.05]}><Carta /></group>}
      <BracoPOV lado={1} mao={mao} dedos={sobe > 0.3 ? [0.4, 1, -0.2] : [0.2, -0.2, -1]} fecha={0.5} />
    </>;
  }
  if (t >= m(64.4) && t < m(75.4)) { // 20–23: pega o celular (TIO BETO), sobe até a frente do rosto, a ligação cai, baixa
    const pega = entre(t, m(64.4), m(64.9)), sobe = entre(t, m(69.4), m(69.9)) * (1 - entre(t, m(74.8), m(75.3)));
    const caiu = t > m(74.6), treme = t > m(69.4) && !caiu ? 0.006 * Math.sin(t * 47) : 0;
    const tela = caiu ? cel({ grande: "Chamada", pequeno: "encerrada" }) : t < m(64.9) ? cel({ grande: "TIO BETO", pequeno: "chamando…", botoes: true })
      : cel({ grande: "TIO BETO", pequeno: "em ligação", sinal: Math.floor(t * 6) % 4 });
    return <BracoPOV lado={-1} mao={[lerp(0.1, 0.02, sobe) + treme, lerp(lerp(-0.4, -0.32, pega), -0.06, sobe), lerp(-0.42, -0.36, sobe)]} dedos={[0, 1, -0.15]} objeto={tela} />;
  }
  if (t >= m(81.4) && t < m(84.6)) { // 24: as mãos se erguem para a porta
    const s = 0.008 * Math.sin(t * 40), x = entre(t, m(81.5), m(82.0));
    return <><BracoPOV lado={1} mao={[-0.15 + s, lerp(-0.4, -0.12, x), -0.48]} dedos={[0.1, 1, -0.4]} /><BracoPOV lado={-1} mao={[0.15, lerp(-0.4, -0.12, x) + s, -0.48]} dedos={[-0.1, 1, -0.4]} /></>;
  }
  if (t >= m(89.4) && t < m(91.0)) { // 26: a mão se estende para a Nina
    const x = entre(t, m(89.4), m(89.9)) * (1 - entre(t, m(90.5), m(91.0)));
    return <BracoPOV lado={-1} mao={[lerp(0.24, 0.12, x), lerp(-0.4, -0.18, x), lerp(-0.36, -0.46, x)]} dedos={[-0.2, 0.5, -0.9]} fecha={0.1} />;
  }
  if (t >= m(96.6)) { // 28: as mãos tremendo na frente do peito
    const s = 0.01 * Math.sin(t * 43), x = entre(t, m(96.6), m(97.1));
    return <><BracoPOV lado={1} mao={[-0.13 + s, lerp(-0.4, -0.22, x), -0.4]} dedos={[0.2, 1, -0.2]} /><BracoPOV lado={-1} mao={[0.13, lerp(-0.4, -0.23, x) - s, -0.4]} dedos={[-0.2, 1, -0.2]} /></>;
  }
  return null;
};

// ---------- personagens ----------
type Olhos = "normal" | "vidrado" | "fechado" | "arregalado" | "espiando";
type Estado = { p: V3; ry: number; pose?: "em_pe" | "sentado" | "chao"; bracoD?: [number, number]; bracoE?: [number, number]; cabeca?: V3; olhos?: Olhos; anda?: number; curva?: number; assento?: number; maoD?: React.ReactNode };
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
const CAMA_VO: V3 = [0.85, 0, -0.5];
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
  // 07 → 12: volta para o lado da porta (fora do quadro enquanto o Léo olha a cama) e fica olhando o Léo
  if (t < m(40.0)) { const x = entre(t, m(19.6), m(20.8)), p = lerp3(FRENTE, CANTO, x); return { p, ry: x < 1 ? virar(FRENTE, CANTO) : 0.45, anda: x > 0 && x < 1 ? 1 : 0 }; }
  // 14 → 23 (foi para a cama no escuro): sentada na beira, a Nina no colo; acende outra vela (16); olha duro para a lente (19, 23)
  if (t < m(81.4)) {
    const olha = (t > m(60.0) && t < m(69.0)) || t > m(74.6);
    const ry = olha ? virar(CAMA_VO, camera(t).pos) : virar(CAMA_VO, [0, 0, 0]);
    return { p: CAMA_VO, ry, pose: "sentado", assento: 0.56, bracoE: [0.7, 0.35], bracoD: t < m(54.2) ? [0.9, 0.05] : [0.6, 0.3], cabeca: olha ? [0, 0, 0] : [0.25, 0, 0],
      maoD: t < m(54.2) ? <group position={[0, -0.03, 0.03]} rotation={[Math.PI, 0, 0]}><Vela p={[0, 0, 0]} t={t} alt={0.1} semente={5} /></group> : undefined };
  }
  // 24: levanta e encosta o ombro na porta; 27: de costas contra a porta, que treme
  const PORTA_VO: V3 = [-0.22, 0, -1.5];
  if (t < m(91.8)) { const x = entre(t, m(81.4), m(82.4)), p = lerp3(CAMA_VO, PORTA_VO, x); return { p, ry: x < 1 ? virar(CAMA_VO, PORTA_VO) : Math.PI - 0.3, anda: x > 0 && x < 1 ? 1 : 0, bracoD: [1.3, 0.2], bracoE: [1.1, 0.3] }; }
  const tr = 0.01 * Math.sin(t * 41);
  return { p: [0.12 + tr, 0, -1.52], ry: 0.15, bracoD: [0.2, 0.9], bracoE: [0.2, 0.9], olhos: "arregalado" };
};
/** Nina na cama: encolhida, chorando para a porta (07); olha a lente e a porta (08); encolhe quando as botas saem (09). */
const estadoNina = (t: number): Estado | null => {
  const m = mapear;
  if (t < m(9.6)) return null; // até aqui ela vem puxada pelo pulso, atrás do Léo
  if (t > m(40.0) && t < m(87.0)) // dormindo no colo da vó (no escuro ela foi para a cama)
    return { p: [1.2, 0, -0.35], ry: virar([1.2, 0, -0.35], [0, 0, 0]) + 0.5, pose: "sentado", assento: 0.62, olhos: "fechado", cabeca: [0.35, 0, -0.45], bracoE: [0.3, 0.2], bracoD: [0.3, 0.2] };
  if (t >= m(87.0)) { // 26: corre até a janela e abre a veneziana
    const x = entre(t, m(87.0), m(88.8)), p = caminho([[1.2, 0, -0.35], [0.3, 0, 0.0], [0.35, 0, 1.9]], x), abre = entre(t, m(88.8), m(89.4));
    return { p, ry: x < 1 ? virar(p, [0.35, 0, 1.9]) + (x < 0.5 ? -0.6 : 0) : 0, anda: x > 0 && x < 1 ? 1.4 : 0, bracoD: [lerp(0.2, 1.5, abre), 0.3], bracoE: [lerp(0.2, 1.5, abre), 0.3], cabeca: x >= 1 ? [-0.2, 0, 0] : [0, 0, 0] };
  }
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
    olhos={e.olhos} cabeca={e.cabeca} boca={boca(tipo, t)} maoD={e.maoD} bracoD={[bd[0] + 0.3 * passo, bd[1]]} bracoE={[be[0] - 0.3 * passo, be[1]]} />;
};

// ---------- estados da casa ----------
const casaVo = (t: number) => {
  const m = mapear;
  const abre = entre(t, m(7.1), m(7.5)) * (1 - entre(t, m(8.7), m(8.85)));
  const volta = entre(t, m(75.9), m(76.6)); // 23: eles voltam à porta
  const forca = t > m(75.9) && t < m(84.0) ? entre(t, m(75.9), m(76.6)) : 0;
  return {
    t, aberta: 1.5 * abre,
    vao: Math.max(entre(t, m(8.85), m(9.2)) * (1 - entre(t, m(28.0), m(28.6))), volta), botas: Math.max(1 - entre(t, m(27.4), m(28.0)), volta),
    cadeira: entre(t, m(14.4), m(15.4)),
    giro: -forca * (0.25 + 0.15 * Math.sin(t * 2.2)), // a maçaneta forçada devagar de fora; para em 84
    fita: entre(t, m(85.0), m(85.8)),
    fitaTreme: (t > m(7.0) && t < m(9.6)) || (t > m(75.9) && t < m(85.0)) ? 1 : 0.2,
    treme: t > m(91.8) ? 1 : t > m(81.4) && t < m(84.0) ? 0.4 : 0,
    janela: entre(t, m(88.8), m(89.4)),
    gaveta: entre(t, m(57.0), m(57.6)), carta: t < m(58.0),
    poeira: t > m(46.1) && t < m(56.0) ? t - m(46.1) : undefined,
    criado: t > m(55.0) && t < m(64.6) ? <group position={[0.02 * (t > m(62.8) ? Math.sin(t * 80) : 0), 0.008, 0]} rotation={[-Math.PI / 2, 0, -0.4]}>
      <Celular grande={t > m(62.8) ? "TIO BETO" : "23:16"} pequeno={t > m(62.8) ? "chamando…" : "qua, 24 dez"} botoes={t > m(62.8)} acesa={t > m(62.8) ? 1 : 0.15} /></group> : undefined,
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

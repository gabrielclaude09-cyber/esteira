// Ep03 "Debaixo da cama" – marcação de cena: câmera (tabela de passos da decupagem), mãos do POV e estado de cada personagem.
// Tempos da decupagem em tempo de ROTEIRO, passados por mapear(). Sem corte até o cartão: o plano 01 começa em pé
// (o quadro final da Parte 2) e em 0,8 s a câmera despenca e desliza para debaixo da cama; daí até o cartão o olho fica
// deitado em OLHO_CAMA, olhando para a porta (−z). Planos 01–22; o cartão (23) e as legendas são do editor (src/Episodio3.tsx).
import React from "react";
import * as THREE from "three";
import { Brilho, Corredor, LuzVo, QuartoVo } from "../mundo/Casa";
import { BilheteGrande, CamaAlta, DebaixoCama, ExtrasVo, FaixaFria, Foto1979, Lata, LuzDebaixo, OLHO_CAMA } from "../mundo/QuartoVo3";
import { Luz } from "../mundo/acabamento";
import { GRAD, rnd } from "../mundo/pecas";
import { BracoPOV, Mao, Personagem } from "../mundo/Personagem";
import { ClaraoFrio } from "../Cenarios";
import { Celular } from "./ep02";
import { boca, entre, lerp, mapear } from "../tempo";

type V3 = [number, number, number];
const m = mapear;
const G = Math.PI / 180;
const FRIA = "#CFE9FF";
const lerp3 = (a: V3, b: V3, x: number) => [0, 1, 2].map((j) => lerp(a[j], b[j], x)) as V3;
const caminho = (pts: V3[], x: number): V3 => { // posição ao longo de uma linha de pontos, x 0..1
  const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[2] - pts[i][2])), tot = seg.reduce((a, b) => a + b, 0);
  let d = x * tot;
  for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) return lerp3(pts[i], pts[i + 1], Math.min(1, d / seg[i])); d -= seg[i]; }
  return pts[pts.length - 1];
};

// ---------- câmera ----------
/** Direções da cabeça (graus): [yaw, pitch]. yaw 0 = para a porta (−z); positivo = para a esquerda; pitch positivo = para cima. */
const DIR: Record<string, [number, number]> = {
  janela: [-172, -22], vao: [0, -2], porta: [26, -2], nina: [-82, 8], tralha: [78, -12], estrado: [0, 30],
  maos: [-64, -12], lata: [13, -29], foto_chao: [-34, -13], celular: [14, -16], luva: [-18, 13], vo: [-14, 4],
};
type Passo = { t: number; pos?: V3; dir: string | [number, number]; dur?: number; roll?: number };
const EM_PE: V3 = [0.15, 1.62, 0.85];
/** Apoiado nos cotovelos (para ver o celular, a lata, a foto e o bilhete): o olho sobe, longe das ripas (0,42 m). */
const OLHO = OLHO_CAMA, APOIADO: V3 = [1.12, 0.25, -0.32], PERTO: V3 = [1.12, 0.24, -0.38], ENCOSTADO: V3 = [1.12, 0.105, -0.3];
const PASSOS: Passo[] = [
  { t: 0, pos: EM_PE, dir: "janela" }, // 01 o quadro final da Parte 2: a Nina na janela
  { t: 0.8, pos: [0.75, 0.42, 1.45], dir: [95, -40], dur: 0.4, roll: 12 }, // despenca e cambaleia
  { t: 1.2, pos: [1.12, 0.12, 1.32], dir: [0, -10], dur: 0.4 }, // de barriga no taco, de frente para a cama
  { t: 1.6, pos: OLHO, dir: "vao", dur: 1.0 }, // desliza para debaixo da cama
  { t: 6.2, dir: [-12, -3], dur: 0.3, roll: -5 }, // 02 inclina seguindo os pés
  { t: 8.6, dir: "nina", dur: 0.4 }, // 03
  { t: 12.4, dir: "tralha", dur: 0.4 },
  { t: 13.2, dir: "nina", dur: 0.4 },
  { t: 13.6, dir: [-28, 10], dur: 0.3 }, // 04 o estrado cede; à direita: criado-mudo, bengala, os pés da vó
  { t: 18.8, pos: APOIADO, dir: "maos", dur: 0.3 }, // 05
  { t: 22.2, pos: OLHO, dir: [8, -4], dur: 0.4 }, // 06 o ajudante ajoelhado, um pouco à esquerda
  { t: 26.2, dir: [-6, -3], dur: 0.3 },
  { t: 28.0, dir: "porta", dur: 0.3 }, // 07
  { t: 32.6, dir: [28, 10], dur: 0.3 }, // 08 à esquerda: a porta com as botas na soleira, a cadeira, os sapatos do vô
  { t: 37.0, dir: "vo", dur: 0.4 }, // 09
  { t: 40.4, pos: [1.12, 0.11, -0.34], dir: [-14, 0], dur: 0.3, roll: 9 },
  { t: 43.4, pos: OLHO, dir: "vao", dur: 0.3 }, // 10
  { t: 44.3, dir: "porta", dur: 0.9 },
  { t: 46.6, dir: [-4, 14], dur: 0.4 }, // 11 no meio: a poeira caindo das ripas
  { t: 49.4, pos: APOIADO, dir: "celular", dur: 0.3 }, // 12 o celular
  { t: 52.8, pos: OLHO, dir: "tralha", dur: 0.4 }, // 13
  { t: 54.6, pos: APOIADO, dir: "lata", dur: 0.4 }, // a lata vem para a frente
  { t: 55.8, dir: "nina", dur: 0.3 },
  { t: 57.2, dir: "lata", dur: 0.3 },
  { t: 57.6, dir: [0, -22], dur: 0.3 }, // 14 a foto nas mãos
  { t: 59.4, pos: PERTO, dir: [0, -25], dur: 0.4 },
  { t: 61.0, pos: APOIADO, dir: [0, -14], dur: 0.3 }, // 15 o bilhete
  { t: 63.7, dir: "celular", dur: 0.3 }, // 16 TIO BETO
  { t: 64.7, pos: OLHO, dir: "foto_chao", dur: 0.4 },
  { t: 69.8, pos: ENCOSTADO, dir: "foto_chao", dur: 0.4, roll: 18 }, // 17 a cabeça encostada no taco
  { t: 74.6, pos: APOIADO, dir: "celular", dur: 0.3 }, // 18 "chamada encerrada"
  { t: 75.4, pos: OLHO, dir: "nina", dur: 0.4 },
  { t: 81.2, dir: "vao", dur: 0.3 }, // 19
  { t: 81.6, dir: [24, -2], dur: 0.6 }, // a porta abrindo
  { t: 83.2, dir: [-4, -2], dur: 1.6 }, // acompanha as botas até a barra
  { t: 86.0, dir: "nina", dur: 0.3 }, // 20
  { t: 89.2, dir: "luva", dur: 0.3 }, // 21
  { t: 92.2, dir: "nina", dur: 0.3 },
  { t: 94.4, dir: [-20, 16], dur: 0.3 }, // 22 a luva subindo
];
const CHEIOS = PASSOS.reduce<(Required<Omit<Passo, "dir">> & { dir: [number, number] })[]>((acc, p) => {
  const ant = acc[acc.length - 1];
  acc.push({ t: m(p.t), pos: p.pos ?? ant.pos, dir: typeof p.dir === "string" ? DIR[p.dir] : p.dir, dur: p.dur ?? 0.35, roll: p.roll ?? 0 });
  return acc;
}, []);

export const camera = (t: number) => {
  let i = 0;
  while (i + 1 < CHEIOS.length && CHEIOS[i + 1].t <= t) i++;
  const p = CHEIOS[i], a = i > 0 ? CHEIOS[i - 1] : p, x = entre(t, p.t, p.t + p.dur);
  const pos = lerp3(a.pos, p.pos, x);
  let dy = p.dir[0] - a.dir[0];
  dy = ((dy + 180) % 360 + 360) % 360 - 180; // caminho mais curto
  let yaw = (a.dir[0] + dy * x) * G, pitch = lerp(a.dir[1], p.dir[1], x) * G, roll = lerp(a.roll, p.roll, x) * G;
  // respiração curta e presa; tremor de medo nos sustos
  pitch += 0.006 * Math.sin(t * 2 * Math.PI * 0.45);
  pos[1] += (pos[1] < 0.5 ? 0.002 : 0.008) * Math.sin(t * 2 * Math.PI * 0.45);
  const medo = t < m(3.6) || (t > m(22.2) && t < m(27.8)) || t > m(80.0) ? 1 : 0;
  yaw += medo * 0.004 * Math.sin(t * 61);
  pitch += medo * 0.003 * Math.sin(t * 53);
  return { pos, yaw, pitch, roll };
};
export type Cam = ReturnType<typeof camera>;
/** Ponto do mundo em coordenadas de câmera (−z à frente). */
const naCamera = (c: Cam, w: V3): V3 => {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(c.pitch, c.yaw, c.roll, "YXZ")).invert();
  return new THREE.Vector3(...w).sub(new THREE.Vector3(...c.pos)).applyQuaternion(q).toArray() as V3;
};

// ---------- a Nina deitada à direita ----------
const NINA_P: V3 = [2.0, 0.09, 0.61];
/** Boca da Nina no mundo (para a mão do Léo tapar). */
const BOCA_NINA: V3 = [1.86, 0.13, -0.33];
const solucos = [9.0, 9.9, 11.2, 23.0, 55.9, 57.0, 80.0, 86.4, 87.4, 88.4, 90.6, 93.0, 95.2];
const soluco = (t: number) => solucos.reduce((s, h) => { const d = t - m(h); return d > 0 && d < 0.35 ? Math.max(s, Math.sin((d / 0.35) * Math.PI)) : s; }, 0);
const NinaDeitada = ({ t }: { t: number }) => {
  if (t < m(1.6)) return null; // até aqui ela está na janela (estado em pé)
  const pulo = soluco(t) * (t > m(79.9) && t < m(80.4) ? 0.05 : 0.025);
  const chora = t > m(74.6) && t < m(80.0);
  return (
    <group position={[NINA_P[0], NINA_P[1] + pulo, NINA_P[2]]} rotation={[0, Math.PI, 0]}>
      <group rotation={[Math.PI / 2 - 0.08, 0, 0]}>
        <Personagem tipo="nina" olhos={t > m(92.4) && t < m(94.3) ? "espiando" : "arregalado"} cabeca={[-Math.PI / 2 + (chora ? 0.06 * Math.sin(t * 9) : 0), Math.PI / 2 - 0.15, 0]} boca={boca("nina", t)} />
      </group>
      {chora && [-1, 1].map((l) => <Brilho key={l} p={[0.1 + l * 0.055, 0.14, -0.98]} s={[0.012, 0.006, 0.012]} cor="#DDEBFA" opac={0.9} />)}
    </group>
  );
};

// ---------- mãos do POV (coordenadas de câmera) ----------
const PELE = "#D9A584";
const mao = (lado: 1 | -1, p: V3, dedos: V3, fecha = 0.15, extra: Partial<React.ComponentProps<typeof BracoPOV>> = {}) =>
  <BracoPOV lado={lado} ombro={[-lado * 0.27, -0.2, 0.1]} mao={p} dedos={dedos} fecha={fecha} pele={PELE} fino={0.8} {...extra} />;
/** Mãos espalmadas no taco: só os dedos entram pelos cantos de baixo (o lugar aparece). */
const TACO = (t: number, treme = 0, alto = false) => {
  if (alto) return null; // apoiado nos cotovelos: as mãos ficam embaixo do queixo, fora do quadro
  const s = treme * 0.006 * Math.sin(t * 43);
  return <>{mao(1, [-0.125 + s, -0.075, -0.34], [0.7, -0.1, -0.8], 0.08)}{mao(-1, [0.125, -0.075 + s, -0.35], [-0.7, -0.1, -0.8], 0.1)}</>;
};
/** Celular na mão esquerda: os quatro dedos aparecem pelo lado do aparelho. */
const cel = (props: React.ComponentProps<typeof Celular>) => <group position={[0.04, 0.01, 0]}><Celular {...props} /></group>;
const fundo = (k: number) => k > 0 ? <mesh position={[0, 0, -0.75]}><planeGeometry args={[3, 3]} /><meshBasicMaterial color="#000" transparent opacity={0.6 * k} depthWrite={false} /></mesh> : null;
/** A mão direita esticada até a boca da Nina (entra pela borda direita). */
const TAPA = (c: Cam, t: number) => {
  const b = naCamera(c, BOCA_NINA), tr = 0.004 * Math.sin(t * 37);
  return <BracoPOV lado={-1} ombro={[0.2, -0.2, 0.05]} mao={[b[0] - 0.02, b[1] - 0.07 + tr, b[2] + 0.1]} dedos={[-0.9, 0.35, -0.3]} fecha={0.35} pele={PELE} fino={0.8} />;
};

export const MaosPOV = ({ t, c }: { t: number; c: Cam }) => {
  const olhaNina = Math.abs(c.yaw / G + 82) < 25;
  const tapa = (t >= m(19.2) && t < m(28.0)) || (t >= m(86.2));
  const comTapa = (n: React.ReactNode) => <>{n}{tapa && olhaNina && TAPA(c, t)}</>;
  if (t < m(0.8)) { // 01: a mão direita agarra o braço da Nina na janela
    const vai = entre(t, m(0.25), m(0.45));
    return mao(-1, [lerp(0.16, 0.08, vai), lerp(-0.3, -0.14, vai), lerp(-0.35, -0.5, vai)], [-0.2, 0.4, -1], lerp(0.2, 0.85, vai));
  }
  if (t < m(2.4)) { // tombo: as duas mãos espalmadas no taco, deslizando
    const s = Math.sin(t * 30) * 0.01;
    return <>{mao(1, [-0.12, -0.15 + s, -0.32], [0.3, 0.1, -1], 0.05)}{mao(-1, [0.12, -0.15 - s, -0.32], [-0.3, 0.1, -1], 0.05)}</>;
  }
  if (t >= m(18.8) && t < m(22.2)) { // 05: a direita na boca da Nina; a esquerda acende o celular: 23:19
    const sobe = entre(t, m(19.0), m(19.4));
    return <>{TAPA(c, t)}{mao(1, [lerp(-0.2, -0.07, sobe), lerp(-0.3, -0.07, sobe), -0.3], [0.1, 1, -0.2], 0.5, { objeto: cel({ grande: "23:19", acesa: entre(t, m(19.1), m(19.3)) }) })}</>;
  }
  if (t >= m(36.8) && t < m(43.0) && t > m(40.4)) { // 09: a mão direita se estende para a vó e para no meio
    const x = entre(t, m(40.4), m(40.9));
    return <>{mao(1, [-0.15, -0.16, -0.33], [0.55, 0.05, -1], 0.08)}{mao(-1, [lerp(0.15, 0.06, x), lerp(-0.16, -0.08, x), lerp(-0.34, -0.48, x)], [-0.1, 0.25, -1], 0.1)}</>;
  }
  if (t >= m(49.4) && t < m(52.8)) { // 12: 23:22
    const sobe = entre(t, m(49.5), m(49.9));
    return mao(1, [lerp(-0.2, -0.04, sobe), lerp(-0.3, -0.07, sobe), -0.3], [0.1, 1, -0.2], 0.5, { objeto: cel({ grande: "23:22" }) });
  }
  if (t >= m(52.8) && t < m(57.6)) { // 13: a esquerda tateia a tralha e puxa a lata; o celular com a lanterna fica no taco
    if (t < m(54.6)) { const x = entre(t, m(53.1), m(53.7)); return <>{mao(1, [lerp(-0.12, -0.02, x), lerp(-0.18, -0.07, x), lerp(-0.3, -0.42, x)], [0.1, -0.3, -1], lerp(0.1, 0.55, entre(t, m(53.7), m(54.0))))}</>; }
    return <>{fundo(entre(t, m(54.6), m(55.0)) * (olhaNina ? 0 : 1))}{olhaNina ? TACO(t, 0, true) : <>{mao(1, [-0.1, -0.12, -0.32], [0.5, 1, -0.4], 0.6)}{mao(-1, [0.1, -0.12, -0.32], [-0.5, 1, -0.4], 0.6)}</>}</>;
  }
  if (t >= m(57.6) && t < m(61.0)) { // 14: as duas mãos seguram a foto de 1979 na frente do rosto
    const sobe = entre(t, m(57.9), m(58.4));
    return <>{fundo(1)}
      <Foto1979 p={[0, lerp(-0.2, 0.0, sobe), -0.26]} r={[0.05, 0, -0.04]} w={0.19} />
      {mao(1, [-0.1, lerp(-0.3, -0.19, sobe), -0.25], [0.5, 1, -0.3], 0.7)}{mao(-1, [0.1, lerp(-0.3, -0.19, sobe), -0.25], [-0.5, 1, -0.3], 0.7)}</>;
  }
  if (t >= m(61.0) && t < m(63.9)) { // 15: o bilhete da vó sobe ao centro; a lanterna treme
    const sobe = entre(t, m(61.0), m(61.4)), tr = 0.003 * Math.sin(t * 31);
    return <>{fundo(1)}
      <BilheteGrande p={[tr, lerp(-0.2, 0.035, sobe), -0.22]} r={[-0.08, 0, 0.03]} w={0.17} />
      {mao(1, [-0.09, lerp(-0.3, -0.18, sobe), -0.21], [0.5, 1, -0.3], 0.7)}{mao(-1, [0.09, lerp(-0.3, -0.18, sobe), -0.21], [-0.5, 1, -0.3], 0.7)}</>;
  }
  if (t >= m(63.7) && t < m(69.8)) { // 16: TIO BETO · 23:24; o polegar atende e o celular sobe até o ouvido
    const sobe = entre(t, m(64.5), m(65.0)), vib = t < m(64.3) ? 0.004 * Math.sin(t * 90) : 0;
    const tela = t < m(64.35) ? cel({ grande: "TIO BETO", pequeno: "23:24", botoes: true, fontePequeno: 60 }) : cel({ grande: "TIO BETO", pequeno: "em ligação", fontePequeno: 44 });
    return comTapa(mao(1, [lerp(-0.04, -0.24, sobe) + vib, lerp(-0.07, 0.02, sobe), lerp(-0.3, -0.14, sobe)], [0.1, 1, -0.2], 0.5, { objeto: tela }));
  }
  if (t >= m(69.8) && t < m(74.6)) // 17: o celular no ouvido (borda esquerda)
    return mao(1, [-0.2, 0.0, -0.18], [0.2, 1, 0.1], 0.5, { objeto: cel({ grande: "TIO BETO", pequeno: "em ligação", fontePequeno: 44 }) });
  if (t >= m(74.6) && t < m(76.2)) { // 18: o celular desce: "chamada encerrada", texto enorme
    const desce = entre(t, m(74.6), m(75.0)), baixa = entre(t, m(75.6), m(76.1));
    return mao(1, [lerp(-0.22, -0.04, desce), lerp(0.0, -0.07, desce) - 0.25 * baixa, lerp(-0.18, -0.3, desce)], [0.1, 1, -0.2], 0.5, { objeto: cel({ grande: "Chamada", pequeno: "encerrada", fontePequeno: 50 }) });
  }
  if (t >= m(89.2) && t < m(92.2)) { // 21: a mão esquerda se ergue um pouco e para
    const x = entre(t, m(89.6), m(90.1));
    return comTapa(<>{mao(1, [lerp(-0.15, -0.09, x), lerp(-0.16, -0.1, x), -0.36], [0.4, 0.6, -1], 0.1)}</>);
  }
  if (olhaNina || c.pitch > 3 * G) return comTapa(null); // olhando a Nina ou o estrado: as mãos do taco ficam fora do quadro
  return comTapa(tapa && olhaNina ? mao(1, [-0.125, -0.075, -0.34], [0.7, -0.1, -0.8], 0.08) : TACO(t, t > m(94.2) ? 1 : 0, c.pos[1] > 0.17));
};

// ---------- personagens ----------
const Ator = ({ tipo, p, ry = 0, anda = 0, t, ...r }: { tipo: "ajudante" | "vo" | "noel" | "nina"; p: V3; ry?: number; anda?: number; t: number } & Partial<Omit<React.ComponentProps<typeof Personagem>, "tipo" | "p">>) => {
  const passo = anda * Math.sin(t * 2 * Math.PI * 1.8);
  const bd = r.bracoD ?? [0.1, 0.1], be = r.bracoE ?? [0.1, 0.1];
  return <Personagem tipo={tipo} {...r} p={[p[0], p[1] + 0.02 * Math.abs(passo), p[2]]} ry={ry} boca={boca(tipo, t)} bracoD={[bd[0] + 0.3 * passo, bd[1]]} bracoE={[be[0] - 0.3 * passo, be[1]]} />;
};
const virar = (de: V3, para: V3) => Math.atan2(para[0] - de[0], para[2] - de[2]);
/** Ator andando por uma linha de pontos entre a e b (tempos reais). */
const anda = (t: number, a: number, b: number, pts: V3[]) => {
  const x = entre(t, a, b) * 0.2 + 0.8 * Math.min(1, Math.max(0, (t - a) / (b - a))), p = caminho(pts, x);
  const q = caminho(pts, Math.min(1, x + 0.02));
  return { p, ry: x < 1 ? virar(p, q) : undefined, anda: x > 0 && x < 1 ? 1 : 0 };
};

const PORTA_FORA: V3 = [0.05, 0, -2.3];
/** Os três ajudantes: entram (02), param em volta da vó, um ajoelha no vão (06), saem; voltam com a vó (10). */
const Ajudantes = ({ t }: { t: number }) => {
  const fins: V3[] = [[0.72, 0, -1.0], [1.55, 0, -1.2], [0.98, 0, -1.4]];
  const out: React.ReactNode[] = [];
  fins.forEach((f, i) => {
    let e: { p: V3; ry?: number; anda?: number } | null = null, extra: Partial<Omit<React.ComponentProps<typeof Personagem>, "tipo" | "p">> = {};
    const ini = m(3.0) + i * 0.45;
    if (t < ini) return;
    if (t < m(26.2) + i * 0.3) { // entram tilintando e passam pela vó
      e = anda(t, ini, ini + 2.6, [PORTA_FORA, [0.3, 0, -1.6], [lerp(0.5, 1.9, i / 2), 0, -1.1], f]);
      if (e.ry === undefined) e.ry = virar(f, [1.12, 0, 0.3]) + (i - 1) * 0.5;
      if (i === 2 && t > m(22.2)) { // 06: ajoelha na barra e encosta o rosto de pano no chão
        const k = entre(t, m(22.4), m(23.2)) * (1 - entre(t, m(26.0), m(26.6)));
        e = { p: lerp3(f, [0.95, 0, -1.66], entre(t, m(22.2), m(22.6))), ry: 0.25 };
        extra = k > 0.05 ? { pose: "ajoelhado", curva: 1.5 * k, cabeca: [-1.35 * k, 0, 0.55 * k + 0.08 * Math.sin(t * 1.3) * k], bracoE: [2.1 * k, 0.35], bracoD: [2.1 * k, 0.35] } : {};
      }
    } else if (t < m(27.4) + i * 0.3) { // saem para a porta
      const a = m(26.2) + i * 0.3;
      e = anda(t, a, a + 1.0, [i === 2 ? [0.95, 0, -1.66] : f, [0.3, 0, -1.6], PORTA_FORA]);
    } else if (t > m(43.0) && t < m(45.4)) { // 10: em volta da vó, saindo junto
      const a = m(43.6) + i * 0.15;
      e = anda(t, a, a + 1.6, [[lerp(0.6, 1.7, i / 2), 0, -1.15 - 0.15 * (i % 2)], [0.25, 0, -1.65], PORTA_FORA]);
    }
    if (!e) return;
    out.push(<Ator key={i} tipo="ajudante" t={t} p={e.p} ry={e.ry ?? 0} anda={e.anda} cabeca={[0, 0, 0.3 * Math.sin(i * 2)]} {...extra} />);
  });
  return <>{out}</>;
};

/** A vó de ponta-cabeça debaixo da barra levantada: ombros, xale e a mão segurando a barra (não uma cabeça solta). */
const VoPontaCabeca = ({ t, k }: { t: number; k: number }) => (
  <group>
    <group position={[1.32, lerp(0.8, 0.2, k), -1.3]} rotation={[-0.25, 0, 0]}>
      <group rotation={[0, 0, Math.PI - 1.0]}>
        <Personagem tipo="vo" p={[0, -1.395, 0]} olhos="normal" cabeca={[-0.35, 0, 0]} boca={boca("vo", t)} bracoE={[0.5, 0.25]} bracoD={[0.15, 0.1]} />
      </group>
    </group>
    {/* a mão dela segurando a borda da barra levantada (a manga do vestido aparece) */}
    <group position={[1.1, lerp(0.75, 0.46, k), -0.96]} rotation={[0.3, 0, Math.PI - 0.2]}>
      <Mao r={0.05} cor="#D9A47E" fecha={0.75} />
      <mesh position={[0, 0.16, 0]}><cylinderGeometry args={[0.04, 0.05, 0.3, 14]} /><meshToonMaterial gradientMap={GRAD} color="#5E4B6B" /></mesh>
    </group>
  </group>
);
const Vo = ({ t }: { t: number }) => {
  if (t < m(13.8)) return <Ator tipo="vo" t={t} p={[1.5, 0, -1.58]} ry={0.05 + 0.08 * Math.sin(t * 0.7)} olhos="normal" />; // 02–03: parada; os ajudantes passam por ela
  if (t < m(32.8)) { // 04–08: sentada na beira da cama (o estrado cede); os pés no chão, na frente do vão
    const s = entre(t, m(13.6), m(14.0));
    return <Ator tipo="vo" t={t} p={[lerp(1.5, 1.62, s), 0, lerp(-1.58, -0.64, s)]} ry={Math.PI} pose={s > 0.5 ? "sentado" : "em_pe"} assento={0.69} />;
  }
  if (t < m(37.0)) return <Ator tipo="vo" t={t} p={[1.7, 0, -1.05]} ry={Math.PI} />; // levantou
  if (t < m(43.2)) return <VoPontaCabeca t={t} k={entre(t, m(37.0), m(37.6)) * (1 - entre(t, m(42.8), m(43.2)))} />; // 09
  if (t < m(45.4)) { const e = anda(t, m(43.6), m(45.3), [[1.4, 0, -1.55], [0.6, 0, -1.65], [0.1, 0, -1.9], PORTA_FORA]); return <Ator tipo="vo" t={t} p={e.p} ry={e.ry ?? Math.PI} anda={e.anda} />; } // 10
  return null;
};

/** Braço do Noel: manga de veludo, punho de pelo e a luva branca grande (dedos para −y). `sino`: segura o sino de bronze. */
export const BracoNoel = ({ p, r, fecha = 0.35, sino, t = 0 }: { p: V3; r: V3; fecha?: number; sino?: boolean; t?: number }) => (
  <group position={p} rotation={r}>
    <group scale={1.35}>
      <Mao r={0.075} cor="#D8D5CC" fecha={fecha} fino={1.15} />
      <mesh position={[0, 0.045, 0]}><cylinderGeometry args={[0.066, 0.07, 0.09, 18]} /><meshToonMaterial gradientMap={GRAD} color="#F4F1EA" /></mesh>
      <mesh position={[0, 0.45, 0]}><cylinderGeometry args={[0.075, 0.062, 0.75, 18]} /><meshToonMaterial gradientMap={GRAD} color="#7E1620" /></mesh>
      {sino && <group position={[0, -0.09, 0.03]} rotation={[0, 0, 0.25 * Math.sin(t * 5)]}>
        <mesh position={[0, -0.02, 0]}><cylinderGeometry args={[0.014, 0.014, 0.1, 12]} /><meshToonMaterial gradientMap={GRAD} color="#5A3A1E" /></mesh>
        <mesh position={[0, -0.07, 0]}><latheGeometry args={[[[0.001, 0], [0.035, -0.005], [0.05, -0.04], [0.058, -0.09], [0.075, -0.125], [0.09, -0.14]].map(([x, y]) => new THREE.Vector2(x, y)), 28]} /><meshToonMaterial gradientMap={GRAD} color="#B07A2E" emissive="#B07A2E" emissiveIntensity={0.35} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, -0.2, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.085, 0.009, 8, 28]} /><meshToonMaterial gradientMap={GRAD} color="#D8A531" /></mesh>
      </group>}
    </group>
  </group>
);
/** Quanto a barra do lado da porta está levantada (rad), pelo ajudante (06), pela vó (09) e pela luva (21–22). */
const barra = (t: number) => {
  const aj = 0.15 * entre(t, m(22.6), m(23.2)) * (1 - entre(t, m(25.9), m(26.3)));
  const vo = 0.9 * entre(t, m(37.0), m(37.6)) * (1 - entre(t, m(42.8), m(43.1)));
  const luva = t > m(89.4) ? lerp(0, 0.45, entre(t, m(89.6), m(92.0))) + lerp(0, 0.25, entre(t, m(94.2), m(97.0))) : 0;
  return Math.max(aj, vo, luva);
};
const XB = 0.45 + (2.22 - 0.45) / 2; // meio da barra
export const bordaBarra = (a: number): V3 => [XB, 0.685 - 0.335 * Math.cos(a), -0.715 - 0.335 * Math.sin(a)];
const Noel = ({ t }: { t: number }) => {
  if (t > m(27.6) && t < m(45.5)) // 07–10: parado na soleira, do lado de fora (as botas na fresta da porta)
    return <Personagem tipo="noel" p={[0.28, 0, -1.83]} ry={0} curva={0.35} cabeca={[0.4, 0, 0]} bracoD={[0.2, 0.1]} bracoE={[0.2, 0.1]} boca={boca("noel", t)} />;
  if (t < m(81.6)) return null;
  // 19: entra devagar, curvado sob o batente; para com as botas na barra da colcha (~1,2 m da lente)
  const e = anda(t, m(82.2), m(85.6), [[0.05, 0, -2.6], [0.1, 0, -1.6], [0.7, 0, -1.4], [1.15, 0, -1.38]]);
  const sob = 1 - Math.min(1, Math.abs(e.p[2] + 1.75) / 0.5);
  const a = barra(t), mao = bordaBarra(a);
  return <>
    <Personagem tipo="noel" p={e.p} ry={e.ry ?? 0.05} curva={0.25 + 0.5 * sob + (t > m(89.2) ? 0.5 : 0)} bracoD={[0.15, 0.1]} bracoE={[0.15, 0.1]} boca={boca("noel", t)} />
    {t > m(89.3) && <>
      {/* a luva segura a barra e levanta; o sino na outra mão, logo atrás */}
      <BracoNoel p={[mao[0], mao[1] - 0.04, mao[2] + 0.02]} r={[-1.15 + a * 0.6, 0, 0.05]} fecha={0.55} />
      <BracoNoel p={[1.55, lerp(0.75, 0.42, entre(t, m(89.4), m(90.4))), -1.25]} r={[-0.25, 0, 0.35]} fecha={0.85} sino t={t} />
    </>}
  </>;
};

// ---------- luz ----------
/** A luz gelada (#CFE9FF): só quando ele age (07, 10, 19, 21–22). */
const frio = (t: number) =>
  Math.max(entre(t, m(27.9), m(28.3)) * (1 - 0.6 * entre(t, m(36.8), m(37.2)) + 0.6 * entre(t, m(43.4), m(43.8))) * (1 - entre(t, m(45.4), m(45.7))),
    entre(t, m(81.4), m(83.0)) * (1 + 0.6 * entre(t, m(89.4), m(92.0))));
const porta = (t: number) => {
  const estoura = 1.55 * entre(t, m(2.5), m(2.7)), encosta = lerp(1.55, 0.22, entre(t, m(26.8), m(27.2)));
  if (t < m(26.8)) return estoura;
  if (t < m(43.6)) return encosta + 0.25 * entre(t, m(27.8), m(28.2)); // 07: ele empurra a porta: a fresta abre
  if (t < m(45.3)) return lerp(0.22, 1.2, entre(t, m(43.6), m(44.2)));
  if (t < m(45.6)) return lerp(1.2, 0, entre(t, m(45.3), m(45.5)));
  return lerp(0, 1.35, entre(t, m(81.4), m(83.2)));
};
const lanterna = (t: number) => entre(t, m(54.0), m(54.1)) * (1 - entre(t, m(79.9), m(80.0)));

/** Poeira caindo das ripas (o estrado rangendo, os passos no telhado). */
const Poeira = ({ t }: { t: number }) => {
  const ini = [m(13.6), m(32.6), m(46.3)].filter((a) => t > a && t < a + 3.5).pop();
  if (ini === undefined) return null;
  const d = t - ini;
  return <>{[...Array(40)].map((_, i) => { const y = 0.42 - ((d * (0.12 + rnd(i) * 0.1) + rnd(i + 7) * 0.1) % 0.42);
    return <Brilho key={i} p={[0.75 + rnd(i + 3) * 0.75, y, -0.75 + rnd(i + 9) * 0.45]} s={[0.002, 0.002, 0.002]} cor="#E8E2D2" opac={0.7 * Math.min(1, (3.5 - d))} />; })}</>;
};

// ---------- mundo ----------
export const Mundo = ({ t }: { t: number }) => {
  const f = frio(t), lan = lanterna(t);
  const lataX = entre(t, m(53.9), m(54.6)), aberta = entre(t, m(57.6), m(58.2));
  const guarda = t > m(80.5); // no HIC (a câmera na Nina) ele empurra a lata e a foto para a tralha: o vão fica livre
  const latraP = guarda ? [0.66, 0.165, -0.38] as V3 : lerp3([0.66, 0.165, -0.38], [1.05, 0, -0.62], lataX);
  const desce = 0.07 * entre(t, m(13.6), m(14.0)) * (1 - entre(t, m(32.6), m(33.0)));
  return (
    <>
      <LuzVo t={t} velas={1 - 0.55 * Math.min(f, 1)} />
      <LuzDebaixo />
      <pointLight position={[1.6, 0.18, -0.23]} intensity={0.14} color="#FFD9A0" decay={2} distance={1.2} />
      {/* preenchimento quente da vela pelos furinhos: clareia as ripas e o chão debaixo da cama (celular) */}
      <pointLight position={[1.12, 0.3, -0.5]} intensity={0.12} color="#FFC890" decay={2} distance={0.8} />
      {t > m(36.8) && t < m(43.4) && <pointLight position={[1.5, 0.3, -1.1]} intensity={0.5} color="#FFB060" decay={2} distance={1.4} />}
      {f > 0 && <>
        <Luz pos={[0.15, 0.5, -2.6]} alvo={[1.1, 0.0, -0.6]} intensidade={2.4 * f} cor={FRIA} angulo={0.55} />
        <Luz pos={[0.9, 0.35, -1.9]} alvo={[1.15, 0.05, -0.9]} intensidade={1.6 * f} cor={FRIA} angulo={0.5} />
        {t > m(27.8) && t < m(45.4) && <pointLight position={[0.42, 0.12, -1.5]} intensity={0.7 * f} color={FRIA} decay={2} distance={0.7} />}
        {t > m(81.0) && <pointLight position={[1.12, 0.14, -1.0]} intensity={0.9 * f * (1 - 0.5 * entre(t, m(89.2), m(89.6)))} color={FRIA} decay={2} distance={0.9} />}
        <FaixaFria p={[0.7, 0.006, -1.1]} ry={-0.45} s={[0.7, 1.4]} opac={0.45 * Math.min(f, 1.3)} />
        <ClaraoFrio p={[0.2, 0.15, -2.05]} w={1.2} h={0.6} opac={0.7 * Math.min(f, 1.2)} />
      </>}
      {lan > 0 && <Luz pos={[0.9, 0.16, -0.34]} alvo={[1.15, 0.0, -0.66]} intensidade={2.2 * lan} cor="#FFF2E0" angulo={0.75} />}
      <QuartoVo t={t} parte3 aberta={porta(t)} fita={1} cadeira={1} vao={Math.min(f, 1)} botas={t > m(27.9) && t < m(45.4) ? 1 : 0} />
      <Corredor t={t} />
      <CamaAlta levanta={[1, barra(t) + 0.3 * Math.exp(-3 * Math.max(0, t - m(2.4))) * Math.cos(9 * (t - m(2.4))) * (t > m(2.4) ? 1 : 0)]} desce={desce} />
      <ExtrasVo t={t} fita={1} />
      <DebaixoCama t={t} lata={t < m(53.9)} />
      {t >= m(53.9) && <Lata p={latraP} ry={0.15} aberta={guarda ? 0 : aberta} dentro={t < m(57.9)} />}
      {t >= m(61.0) && !guarda && <Foto1979 p={[1.32, 0.047, -0.58]} r={[-0.55, -0.5, 0.03]} w={0.15} />}
      {t >= m(63.9) && !guarda && <group position={[0.98, 0.004, -0.5]} rotation={[0, 0.4, 0]}><BilheteGrande p={[0, 0, 0]} r={[-Math.PI / 2, 0, 0]} w={0.15} /></group>}
      <Poeira t={t} />
      {t < m(1.6) && <Ator tipo="nina" t={t} p={[0.35, 0, 1.95]} ry={Math.PI - 0.2} olhos="arregalado" bracoE={[1.4, 0.2]} bracoD={[0.6, 0.2]} />}
      <NinaDeitada t={t} />
      <Vo t={t} />
      <Ajudantes t={t} />
      <Noel t={t} />
    </>
  );
};

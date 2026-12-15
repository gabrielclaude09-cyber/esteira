// Ep01 "O mesmo domingo" – marcação de cena do plano-sequência (decupagem em docs/03-decupagem-ep01.md, tempos reais em src/tempos.json).
// A câmera é o olho do Moisés e nunca corta: anda pela base-favela (quarto → escada de ferro → laje → escada de cimento → beco).
// As únicas passagens são as pálpebras das mortes (desenhadas pelo src/Episodio.tsx). A hora vem em camadas (camadas(t)):
// nas acelerações de tempo e na saída do quarto o Episodio mistura dois canvases, um de cada hora.
import React from "react";
import * as THREE from "three";
import * as FV from "../mundo/cenarios/favela";
import { Hora } from "../mundo/cenarios/pecas-base";
import { BracoPOV, Personagem } from "../mundo/base/Personagem";
import { QUEM_MATOU_MOISES as EL } from "../mundo/base/elenco";
import { tecido } from "../mundo/base/corpo";
import { boca, entre, lerp } from "../tempo";
import { T } from "../tempo";

type V3 = [number, number, number];
const G = Math.PI / 180;
const [MOISES, , TCHELO, LARA, , PIPOCA, , SORRIDENTE] = EL;
/** Início e fim reais do plano n. */
export const P = (n: number) => T.planos[n - 1];
const ini = (n: number) => P(n).ini;
const fim = (n: number) => P(n).fim;
const lerp3 = (a: V3, b: V3, x: number) => [0, 1, 2].map((j) => lerp(a[j], b[j], x)) as V3;

// ---------- lugares (metros, base-favela) ----------
const M: V3 = [0.8, 4.4, -1.6]; // meio da laje
const ISO: V3 = [2.3, 4.4, -1.4]; // junto ao isopor
const CAD_PE: V3 = [0.4, 4.4, -2.95], CAD: V3 = [0.4, 3.9, -2.95]; // na cadeira vermelha (de pé / sentado)
const ENTRADA: V3 = [0.8, 4.4, 1.55]; // topo da escada de ferro, já na laje
const CAMA_DEITADO: V3 = [-2.0, 0.72, -0.35], CAMA: V3 = [-2.0, 1.05, -0.45], CALEND: V3 = [-0.62, 1.6, -0.45];
const JANELA: V3 = [-1.8, 1.55, 0.7];
const BECO: V3 = [4.8, 1.6, -6.8];
// personagens
const P_TCHELO: V3 = [2.6, 2.8, -5.2], P_LARA: V3 = [-0.6, 2.8, -0.2], P_PIPOCA: V3 = [-1.2, 3.0, -6.45];
const P_SORR_LAJE: V3 = [-5.6, 3.0, -5.6], P_SORR_JANELA: V3 = [-5.3, 3.0, 0.4], P_SORR_BECO: V3 = [4.9, 0, -8.0];
const LARA_VEM: V3 = [0.9, 2.8, 1.6];
const ALVO: Record<string, V3> = {
  mar: [0, -20, -260], mar_dir: [40, -14, -150], mar_esq: [-40, -14, -150], tv: [0.4, 3.45, -5.5], isopor: [3.2, 3.0, -2.1],
  tchelo: [2.6, 4.35, -5.2], grelha: [2.6, 3.7, -4.6], pipoca: [-1.2, 4.0, -6.45], sorr: [-5.6, 4.75, -5.6], frente_vazia: [-5.6, 4.2, -5.6],
  lara: [-0.6, 4.25, -0.2], celular: [-0.45, 4.2, -0.5], ceu: [0.2, 17, -30], calendario: [0.18, 1.45, -0.45], porta: [-0.4, 1.3, 2.2],
  passagem: [0.9, 1.5, 3.4], vidro: [-3, 1.5, 0.7], sorr_janela: [-5.3, 4.7, 0.4], caixa: [-2.2, 3.4, -4.9], agua: [-1.2, 3.2, -4.6],
  topo_cimento: [4.5, 3.6, -1.6], degraus_cimento: [4.5, 1.0, -4.6], nonato: [4.35, 0.6, -8.6], atras_beco: [4.6, 1.5, -1.5], sorr_beco: [4.9, 1.75, -8.0],
};
/** [yaw, pitch] em graus para olhar de `de` até `para` (yaw 0 = −z, positivo = para a esquerda). */
const mira = (de: V3, para: V3): [number, number] => {
  const dx = para[0] - de[0], dy = para[1] - de[1], dz = para[2] - de[2];
  return [Math.atan2(-dx, -dz) / G, Math.atan2(dy, Math.hypot(dx, dz)) / G];
};

// ---------- câmera: tabela de passos ----------
type Passo = { t: number; pos?: V3; alvo?: string | V3; dir?: [number, number]; dur?: number; roll?: number };
const PASSOS: Passo[] = [
  // 01 sobe a escada de ferro olhando os degraus; a cabeça passa da borda e ergue para o mar
  { t: 0, pos: [0.9, 1.5, 3.75], dir: [0, 8] },
  { t: 0.05, pos: [0.9, 3.95, 2.4], dir: [0, 8], dur: 3.2 },
  { t: 3.3, pos: ENTRADA, alvo: "mar", dur: 1.0 },
  // 02 gira da direita para a esquerda andando até o isopor
  { t: ini(2), alvo: "mar_dir", dur: 0.9 },
  { t: ini(2) + 0.9, pos: ISO, alvo: "mar_esq", dur: 1.6 },
  // 03 isopor
  { t: ini(3) + 0.1, alvo: "isopor", dur: 0.45 },
  { t: ini(3) + 1.7, alvo: "mar", dur: 0.4 },
  // 04 churrasqueira, passo curto até M
  { t: ini(4), alvo: "grelha", dur: 0.4 },
  { t: ini(4) + 0.5, pos: M, alvo: "grelha", dur: 1.2 },
  { t: ini(5), alvo: "tv", dur: 0.35 }, // 05
  { t: ini(6), alvo: "pipoca", dur: 0.35 }, // 06
  { t: ini(7), alvo: "tchelo", dur: 0.35 }, // 07
  { t: ini(8), pos: ISO, alvo: "isopor", dur: 0.6 }, // 08 volta ao isopor e ao Tchelo
  { t: ini(8) + 1.3, pos: M, alvo: "tchelo", dur: 0.9 },
  { t: ini(10), alvo: "lara", dur: 0.35 }, // 10
  { t: ini(11), alvo: "celular", dur: 0.3 }, // 11
  { t: ini(12), alvo: "pipoca", dur: 0.3 }, // 12
  { t: ini(13) + 0.05, alvo: "sorr", dur: 0.35 }, // 13
  { t: ini(13) + 0.9, pos: [0.85, 4.4, -1.45], alvo: "sorr", dur: 0.6 }, // recua meio passo
  { t: ini(14), alvo: "pipoca", dur: 0.3 }, // 14
  { t: ini(14) + 0.9, alvo: "frente_vazia", dur: 0.35 },
  { t: ini(15) + 0.1, pos: CAD_PE, alvo: "frente_vazia", dur: 1.4 }, // 15 anda até a cadeira e senta
  { t: ini(15) + 1.5, pos: CAD, alvo: "frente_vazia", dur: 0.5 },
  { t: ini(16), alvo: "tv", dur: 0.4 }, // 16 tempo acelera
  { t: ini(17) + 0.1, alvo: [1.0, 4.25, -4.65], dur: 0.3 }, // 17 o Tchelo para na frente, fala e sai pela direita
  { t: ini(17) + 2.0, alvo: [2.2, 4.1, -3.0], dur: 0.4 },
  { t: ini(18), alvo: "tv", dur: 0.4 },
  { t: ini(18) + 0.8, pos: CAD_PE, alvo: "tv", dur: 0.5 }, // 18 levanta
  { t: ini(20), alvo: "ceu", dur: 0.5 }, // 20 fogos
  // 21 protocolo da morte: tranco, olha a mão limpa, tomba 90°, céu gira
  { t: ini(21), pos: [0.4, 4.35, -2.65], dir: [5, 48], dur: 0.15, roll: 4 },
  { t: ini(21) + 0.3, dir: [2, -62], dur: 0.35 },
  { t: ini(21) + 1.1, pos: [0.85, 3.0, -2.2], dir: [0, 58], dur: 1.1, roll: 85 },
  { t: ini(21) + 2.2, dir: [30, 58], dur: 1.2, roll: 85 },
  // 22 acorda no quarto (deitado → senta)
  { t: ini(22), pos: CAMA_DEITADO, dir: [-90, 82], dur: 0.01, roll: 0 },
  { t: ini(22) + 0.6, pos: CAMA, dir: [-90, -4], dur: 0.35 },
  // 23 o peito; levanta e vai ao calendário
  { t: ini(23), dir: [-90, -64], dur: 0.35 },
  { t: ini(23) + 1.1, pos: CALEND, alvo: "calendario", dur: 1.0 },
  // 24 porta, passagem, escada de ferro
  { t: ini(24), pos: [-0.4, 1.6, 1.2], alvo: "porta", dur: 0.9 },
  { t: ini(24) + 0.9, pos: [-0.35, 1.6, 2.75], alvo: "passagem", dur: 0.8 },
  { t: ini(24) + 1.7, pos: [0.9, 1.5, 3.75], dir: [0, 8], dur: 0.6 },
  { t: ini(24) + 2.3, pos: [0.9, 3.95, 2.4], dir: [0, 8], dur: 1.3 },
  { t: ini(24) + 3.6, pos: ENTRADA, alvo: "mar", dur: 0.4 },
  // 25 tudo igual
  { t: ini(25), alvo: "mar_dir", dur: 0.6 },
  { t: ini(25) + 0.6, pos: M, alvo: "grelha", dur: 1.0 },
  { t: ini(26), alvo: "tchelo", dur: 0.35 }, // 26 (mesmo enquadramento do 07)
  { t: ini(28), alvo: "lara", dur: 0.35 }, // 28
  { t: ini(29), alvo: "frente_vazia", dur: 0.35 }, // 29
  { t: ini(29) + 1.8, alvo: "lara", dur: 0.4 },
  { t: ini(30), alvo: "tv", dur: 0.4 }, // 30 tempo acelera
  // 33 se joga atrás da caixa d'água e olha a água jorrando
  { t: ini(33) + 0.3, pos: [-1.0, 3.45, -4.3], alvo: "caixa", dur: 0.6, roll: -6 },
  { t: ini(33) + 1.2, alvo: "agua", dur: 0.35, roll: 0 },
  // 34 corre e desce a escada de cimento
  { t: ini(34), pos: [3.6, 4.4, -0.7], alvo: "topo_cimento", dur: 1.0 },
  { t: ini(34) + 1.0, pos: [4.5, 4.4, -0.5], alvo: "degraus_cimento", dur: 0.3 },
  { t: ini(34) + 1.3, pos: [4.5, 1.6, -5.0], alvo: "degraus_cimento", dur: 1.4 },
  { t: ini(35), pos: BECO, alvo: "nonato", dur: 0.6 }, // 35
  { t: ini(36) + 0.2, alvo: "atras_beco", dur: 0.35 }, // 36 olha para trás
  { t: ini(36) + 1.3, alvo: "sorr_beco", dur: 0.25 },
  { t: ini(36) + 1.6, pos: [4.75, 1.6, -6.6], alvo: "sorr_beco", dur: 0.3 }, // recua
  // 37 protocolo da morte (facada): empurrão, olha a mão, tomba no chão do beco
  { t: ini(37), pos: [4.55, 1.6, -6.65], dir: [10, 0], dur: 0.15, roll: -10 },
  { t: ini(37) + 0.35, dir: [-10, -60], dur: 0.35, roll: 0 },
  { t: ini(37) + 1.1, pos: [4.6, 0.25, -6.5], dir: [-5, 55], dur: 1.1, roll: -85 },
  { t: ini(37) + 2.2, dir: [-35, 55], dur: 1.2, roll: -85 },
  // 38 acorda de novo
  { t: ini(38), pos: CAMA_DEITADO, dir: [-90, 82], dur: 0.01, roll: 0 },
  { t: ini(38) + 0.5, pos: CAMA, dir: [-90, -4], dur: 0.35 },
  { t: ini(39), pos: CALEND, alvo: "calendario", dur: 1.0 }, // 39
  { t: ini(40), pos: JANELA, alvo: "vidro", dur: 1.0 }, // 40
  { t: ini(41), pos: [-2.86, 1.62, 0.62], alvo: "sorr_janela", dur: 0.6 }, // 41 encosta a testa no vidro e olha para cima
];
type Cheio = { t: number; pos: V3; dir: [number, number]; dur: number; roll: number };
const CHEIOS = PASSOS.reduce<Cheio[]>((acc, p) => {
  const ant = acc[acc.length - 1], pos = p.pos ?? ant.pos;
  const alvo = typeof p.alvo === "string" ? ALVO[p.alvo] : p.alvo;
  acc.push({ t: p.t, pos, dir: p.dir ?? (alvo ? mira(pos, alvo) : ant.dir), dur: p.dur ?? 0.35, roll: p.roll ?? ant?.roll ?? 0 });
  return acc;
}, []);

export const camera = (t: number) => {
  let i = 0;
  while (i + 1 < CHEIOS.length && CHEIOS[i + 1].t <= t) i++;
  const p = CHEIOS[i], a = i > 0 ? CHEIOS[i - 1] : p, x = entre(t, p.t, p.t + p.dur);
  const pos = lerp3(a.pos, p.pos, x);
  let dy = p.dir[0] - a.dir[0];
  dy = ((dy + 180) % 360 + 360) % 360 - 180; // caminho mais curto
  let yaw = (a.dir[0] + dy * x) * G, pitch = lerp(a.dir[1], p.dir[1], x) * G;
  const roll = lerp(a.roll, p.roll, x) * G;
  // passada: balanço quando o corpo anda (mais forte correndo)
  const anda = Math.hypot(p.pos[0] - a.pos[0], p.pos[2] - a.pos[2]) / Math.max(p.dur, 0.1);
  if (x > 0 && x < 1 && anda > 0.4) pos[1] += Math.min(0.05, anda * 0.012) * Math.abs(Math.sin(t * Math.PI * (anda > 3 ? 3.4 : 2.2)));
  pitch += 0.006 * Math.sin(t * 2 * Math.PI * 0.3); // respiração
  pos[1] += 0.006 * Math.sin(t * 2 * Math.PI * 0.3);
  const medo = (t > ini(13) && t < fim(15)) || (t > ini(31) && t < fim(37)) || t > ini(38) ? 1 : 0;
  yaw += medo * 0.003 * Math.sin(t * 61);
  pitch += medo * 0.0025 * Math.sin(t * 53);
  return { pos, yaw, pitch, roll };
};
export type Cam = ReturnType<typeof camera>;

// ---------- hora, lugar e camadas do cenário ----------
/** Horas visíveis em t, com opacidade (duas só nas misturas: acelerações e saída do quarto). */
export const camadas = (t: number): { hora: Hora; op: number }[] => {
  const mistura = (a: Hora, b: Hora, t0: number, t1: number) => { const x = entre(t, t0, t1); return x <= 0 ? [{ hora: a, op: 1 }] : x >= 1 ? [{ hora: b, op: 1 }] : [{ hora: a, op: 1 }, { hora: b, op: x }]; };
  if (t < ini(22)) return mistura("entardecer", "noite", ini(16) + 0.2, fim(16) - 0.2);
  if (t < ini(30)) return mistura("dia", "entardecer", ini(24) + 1.3, ini(24) + 2.1);
  if (t < ini(38)) return mistura("entardecer", "noite", ini(30) + 0.2, fim(30) - 0.2);
  return [{ hora: "dia", op: 1 }];
};
const ondeDe = (c: Cam): FV.Onde => (c.pos[1] < 2.6 && c.pos[0] < 0.4 && c.pos[2] < 2.1 ? "quarto" : c.pos[0] > 3.9 && c.pos[1] < 3.0 ? "beco" : "laje");
const golEm = (t: number) => (t < ini(22) ? T.falas.find((f) => f.id === "narrador-01")!.ini : T.falas.find((f) => f.id === "narrador-02")!.ini) + 0.6;
/** Relógio do jogo na TV: corre devagar até a aceleração, salta para 40' 2ºT junto com o céu. */
const jogo = (t: number) => {
  const loop1 = t < ini(22), a0 = loop1 ? ini(5) : ini(25), ac = loop1 ? ini(16) : ini(30), acF = loop1 ? fim(16) : fim(30);
  let tempo: string;
  if (t < ac) tempo = `${Math.max(0, Math.floor((t - a0) / 6))}'`;
  else if (t < acF) { const m = Math.round(lerp(4, 85, entre(t, ac, acF))); tempo = m <= 45 ? `${m}' 1ºT` : `${m - 45}' 2ºT`; }
  else tempo = "40' 2ºT";
  return { placar: t >= golEm(t) ? "1 × 0" : "0 × 0", tempo };
};
const fogos = (t: number) => {
  const g = golEm(t) + 0.8;
  const ativo = (t >= g && t < ini(22)) || (t >= g && t >= ini(30) && t < ini(38));
  return ativo ? t - g + 0.01 : 0;
};

// ---------- mãos do POV ----------
type Braco = { lado: 1 | -1; mao: V3; dedos?: V3; fecha?: number; objeto?: React.ReactNode };
const Latao = () => <group position={[0, 0.05, 0.03]}>
  <mesh><cylinderGeometry args={[0.024, 0.024, 0.09, 18]} /><meshToonMaterial color="#C8102E" /></mesh>
  <mesh position={[0, 0.046, 0]}><cylinderGeometry args={[0.021, 0.024, 0.005, 18]} /><meshToonMaterial color="#C9CCD2" /></mesh>
  <mesh position={[0, 0.0, 0.0245]}><planeGeometry args={[0.028, 0.036]} /><meshToonMaterial color="#F2F2F2" /></mesh>
</group>;
const CIMA: V3 = [0, 1, 0], FRENTE: V3 = [0, 0.3, -1];
const segura = (lado: 1 | -1, x: number, y = -0.25): Braco => ({ lado, mao: [lado * -x, y, -0.46], dedos: CIMA, fecha: 0.55, objeto: <Latao /> });
const maos = (t: number, c: Cam): Braco[] => {
  const em = (a: number, b: number) => t >= a && t < b;
  const sobe = (t0: number) => { const s = Math.sin((t - t0) * Math.PI * 2.2); return [
    { lado: 1, mao: [-0.17, -0.08 + 0.06 * s, -0.36], dedos: FRENTE, fecha: 0.7 },
    { lado: -1, mao: [0.17, -0.08 - 0.06 * s, -0.36], dedos: FRENTE, fecha: 0.7 }] as Braco[]; };
  if (em(0, 3.2)) return sobe(0);
  if (em(ini(24) + 1.8, ini(24) + 3.5)) return sobe(ini(24));
  // 1ª vez: latão na direita a partir do isopor; o segundo latão na esquerda no plano 08
  if (em(ini(3) + 0.5, ini(3) + 1.0)) return [{ lado: -1, mao: [0.12, -0.28, -0.4], dedos: [0, -0.4, -1], fecha: 0.2 }];
  const dois = t >= ini(8) + 0.9;
  if (em(ini(8) + 0.4, ini(8) + 0.9)) return [segura(-1, 0.2), { lado: 1, mao: [-0.12, -0.28, -0.4], dedos: [0, -0.4, -1], fecha: 0.2 }];
  if (em(ini(11) + 0.1, fim(11))) return [segura(-1, lerp(0.2, 0.2, 0), lerp(-0.22, -0.1, entre(t, ini(11), ini(11) + 0.4))), segura(1, 0.22, -0.26)];
  // gol: os latões sobem só um pouco (alto demais, os antebraços viram cones na tela) e saem do quadro quando ele olha os fogos
  if (em(ini(19) - 0.2, ini(21) + 0.1)) { const y = lerp(lerp(-0.22, -0.16, entre(t, ini(19) - 0.2, ini(19) + 0.2)), -0.6, entre(t, ini(20) + 0.2, ini(20) + 0.7)); return [segura(-1, 0.26, y), segura(1, 0.26, y)]; }
  if (em(ini(21) + 0.1, ini(21) + 1.2)) return [{ lado: -1, mao: [0.04, -0.16, -0.36], dedos: [-0.6, 0.2, -1], fecha: 0.1 }]; // a mão no peito, limpa
  if (em(ini(3) + 1.0, ini(21) + 0.1)) return dois ? [segura(-1, 0.2), segura(1, 0.2)] : [segura(-1, 0.2)];
  // quarto: apalpa o peito; toca o X do calendário
  if (em(ini(23) + 0.1, ini(23) + 1.0)) return [{ lado: 1, mao: [-0.08, -0.12, -0.34], dedos: FRENTE, fecha: 0.1 }, { lado: -1, mao: [0.08, -0.12, -0.34], dedos: FRENTE, fecha: 0.1 }];
  if (em(ini(23) + 2.3, fim(23)) || em(ini(39) + 1.2, fim(39))) return [{ lado: -1, mao: [0.04, -0.06, -0.48], dedos: [0, 0.6, -1], fecha: 0.0 }];
  if (em(ini(24) + 0.5, ini(24) + 1.1)) return [{ lado: -1, mao: [0.14, -0.06, -0.44], dedos: CIMA, fecha: 0.0 }]; // empurra a porta
  // 2ª vez: punhos fechados na TV; mãos na caixa; corrimão; susto
  // 31–32: as mãos ficam baixas, fora do quadro (punhos fechados)
  if (em(ini(33) + 0.7, fim(33))) return [{ lado: 1, mao: [-0.18, -0.2, -0.46], dedos: [0.3, 0.1, -1], fecha: 0.35 }]; // a mão espalmada na caixa
  if (em(ini(34) + 1.2, fim(34))) return [{ lado: -1, mao: [0.24, -0.22, -0.42], dedos: FRENTE, fecha: 0.6 }];
  if (em(ini(36) + 1.4, ini(37) + 0.35)) return [{ lado: 1, mao: [-0.2, -0.04, -0.4], dedos: CIMA, fecha: 0 }, { lado: -1, mao: [0.2, -0.04, -0.4], dedos: CIMA, fecha: 0 }];
  if (em(ini(37) + 0.35, ini(37) + 1.2)) return [{ lado: -1, mao: [0.1, -0.16, -0.36], dedos: [-0.5, 0.2, -1], fecha: 0.1 }];
  return [];
};
/** Mãos e tronco do Moisés presos à câmera. O tronco só aparece quando a cabeça desce (olhar o peito). */
export const MaosPOV = ({ t, c }: { t: number; c: Cam }) => {
  const camisa = tecido(MOISES.cima.tecido, MOISES.cima.cor, MOISES.cima.estampa);
  return <>
    {/* em 9:16 só ~±0,17 m cabem na largura a 0,42 m da lente: as mãos ficam perto do centro */}
    {maos(t, c).map((b, i) => <BracoPOV key={i} c={MOISES} lado={b.lado} mao={[b.mao[0] * 0.6, b.mao[1], b.mao[2]]} dedos={b.dedos} fecha={b.fecha} objeto={b.objeto} />)}
    <group rotation={[-c.pitch, 0, -c.roll]}>
      <mesh position={[0, -0.66, 0.1]}><cylinderGeometry args={[0.15, 0.13, 0.5, 18]} /><meshToonMaterial color="#ffffff" map={camisa} /></mesh>
    </group>
  </>;
};

// ---------- personagens ----------
/** ry para o personagem em `p` olhar para a câmera (frente do personagem = +z). */
const praCamera = (p: V3, c: Cam) => Math.atan2(c.pos[0] - p[0], c.pos[2] - p[2]);
const Pinca = () => <group position={[0, 0.02, 0.02]} rotation={[0.3, 0, 0]}>
  <mesh position={[0, 0.16, 0]}><boxGeometry args={[0.02, 0.32, 0.012]} /><meshToonMaterial color="#B8BCC4" /></mesh></group>;
const CelularLara = () => <group position={[0, 0.06, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
  <mesh><boxGeometry args={[0.085, 0.17, 0.012]} /><meshToonMaterial color="#1A1A1E" /></mesh>
  <mesh position={[0.024, 0.06, 0.007]}><circleGeometry args={[0.01, 12]} /><meshBasicMaterial color="#3A4A6A" /></mesh>
  <mesh position={[-0.022, 0.06, 0.007]}><circleGeometry args={[0.005, 8]} /><meshBasicMaterial color="#FF3030" /></mesh>
</group>;
const Carretel = () => <mesh position={[0, 0.06, 0.02]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.04, 0.04, 0.12, 12]} /><meshToonMaterial color="#C8A06A" /></mesh>;
const Lamina = ({ brilho }: { brilho: number }) => <group position={[0, 0.12, 0.02]}>
  <mesh><boxGeometry args={[0.025, 0.16, 0.006]} /><meshStandardMaterial color="#DDE3EA" metalness={0.9} roughness={0.15} emissive="#FFE7A0" emissiveIntensity={brilho} /></mesh>
</group>;

const loop2 = (t: number) => t >= ini(22) && t < ini(38);
export const Elenco = ({ t, c, hora }: { t: number; c: Cam; hora: Hora }) => {
  const L = loop2(t), noite = hora === "noite";
  const out: React.ReactNode[] = [];
  // TCHELO: na churrasqueira; na aceleração sai, passa pela direita da câmera e vai para a escada de cimento
  const sai = L ? ini(30) : ini(16), saiFim = L ? fim(30) : ini(18) + 1.2;
  if (t < ini(38) && !(t >= ini(21) && t < ini(25)) && t < saiFim + 1.5) {
    const cam = [P_TCHELO, [1.6, 2.8, -4.6], [1.0, 2.8, -4.65], [2.6, 2.8, -2.6], [4.4, 2.8, -0.6]] as V3[];
    const x = L ? entre(t, sai, saiFim) : t < ini(17) ? 0.5 * entre(t, sai, fim(16)) : 0.5 + 0.5 * entre(t, ini(17) + 1.9, ini(18) + 1.2);
    const seg = Math.min(3, Math.floor(x * 4)), p = x <= 0 ? P_TCHELO : lerp3(cam[seg], cam[seg + 1], x * 4 - seg);
    const falando = T.falas.some((f) => f.personagem === "tchelo" && f.ini - 0.3 <= t && t <= f.fim + 0.4);
    const parou = L && t > ini(27) && t < fim(27); // pinça parada no ar
    const ry = x > 0 && x < 1 && !falando ? Math.atan2(cam[Math.min(4, seg + 1)][0] - p[0], cam[Math.min(4, seg + 1)][2] - p[2]) : praCamera(p, c);
    out.push(<Personagem key="tchelo" c={TCHELO} p={p} ry={ry} boca={boca("tchelo", t)} cabeca={falando ? [0, 0, 0] : [0.35, 0, 0]}
      bracoD={parou ? [1.3, 0.15] : falando ? [0.9, 0.2] : [0.5 + 0.15 * Math.sin(t * 3), 0.1]} maoD={x < 0.05 ? <Pinca /> : undefined} />);
  }
  // LARA: chega pela escada de ferro filmando; no loop 2 abaixa o celular devagar
  const chega = L ? ini(28) : ini(10);
  if (t >= chega - 0.6 && t < (L ? ini(33) : ini(21)) + 3) {
    const p = lerp3(LARA_VEM, P_LARA, entre(t, chega - 0.6, chega + 1.4));
    const abaixa = L ? entre(t, ini(29) + 1.9, ini(29) + 3.4) : 0;
    const comemora = !L && t > ini(19) - 0.2;
    out.push(<Personagem key="lara" c={LARA} p={p} ry={praCamera(p, c)} boca={boca("lara", t)}
      bracoD={comemora ? [2.6, 0.3] : [lerp(1.75, 0.35, abaixa), 0.05]} bracoE={comemora ? [2.6, 0.3] : [0.3, 0.1]} maoD={<CelularLara />} />);
  }
  // PIPOCA: na laje vizinha enquanto há pipas; aponta para a laje em frente no plano 12
  if (!noite && t < ini(38)) {
    const aponta = !L && t >= ini(12) && t < fim(14);
    out.push(<Personagem key="pipoca" c={PIPOCA} p={P_PIPOCA} ry={aponta || boca("pipoca", t) > 0 ? praCamera(P_PIPOCA, c) : 0.5}
      boca={boca("pipoca", t)} bracoD={aponta ? [1.45, 0.9] : [1.8 + 0.25 * Math.sin(t * 5), 0.2]} bracoE={[0.9, 0.2]} maoE={<Carretel />} cabeca={aponta ? [0, 0.2, 0] : [-0.5, 0, 0]} />);
  }
  // SORRIDENTE: na laje em frente (13); por cima da câmera na morte 1; no beco (36–37); pela janela (41)
  const inclina = (t0: number) => 0.45 * entre(t, t0, t0 + 1.6);
  if (t >= ini(13) && t < ini(14) + 0.15) out.push(<Personagem key="s1" c={SORRIDENTE} p={P_SORR_LAJE} ry={praCamera(P_SORR_LAJE, c)} cabeca={[0, 0, inclina(ini(13) + 0.4)]} />);
  if (t >= ini(21) + 2.0 && t < ini(22)) {
    const yawC = c.yaw, p: V3 = [c.pos[0] - Math.sin(yawC) * 1.2, 2.8, c.pos[2] - Math.cos(yawC) * 1.2];
    out.push(<Personagem key="s2" c={SORRIDENTE} p={p} ry={praCamera(p, c)} cabeca={[0.55, 0, 0.4]} curva={0.3} />);
  }
  if (t >= ini(36) + 1.2 && t < ini(37) + 0.6) out.push(<Personagem key="s3" c={SORRIDENTE} p={P_SORR_BECO} ry={praCamera(P_SORR_BECO, c)} cabeca={[0, 0, inclina(ini(36) + 1.3)]}
    bracoD={[0.6, 0.15]} maoD={<Lamina brilho={0.6 + 0.6 * Math.max(0, Math.sin(t * 9))} />} />);
  if (t >= ini(37) + 2.0 && t < ini(38)) {
    const p: V3 = [c.pos[0] - Math.sin(c.yaw) * 1.2, 0, c.pos[2] - Math.cos(c.yaw) * 1.2];
    out.push(<Personagem key="s4" c={SORRIDENTE} p={p} ry={praCamera(p, c)} cabeca={[0.55, 0, -0.4]} curva={0.3} />);
  }
  if (t >= ini(40)) out.push(<Personagem key="s5" c={SORRIDENTE} p={P_SORR_JANELA} ry={praCamera(P_SORR_JANELA, c)} cabeca={[0, 0, inclina(ini(41) + 0.6)]} />);
  // amigos nas cadeiras: sentados vendo o jogo, de pé no gol
  if (t < ini(38) && !(t >= ini(22) && t < ini(25))) {
    const gol = golEm(t), dePe = t > gol - 0.4 && (t < ini(22) || t > ini(30));
    out.push(<FV.Figurante key="a1" p={[-0.6, 2.8, -3.4]} ry={Math.PI + 0.3} pele="#5C3A21" sentado={!dePe} braco={dePe && t > gol ? -2.6 : 0} />);
    out.push(<FV.Figurante key="a2" p={[-1.6, 2.8, -2.2]} ry={Math.PI + 0.7} pele="#C68642" cor="#111111" sentado={!dePe} braco={dePe && t > gol + 0.3 ? -2.6 : 0} />);
  }
  return <>{out}</>;
};

/** O mundo de uma hora: luz, favela com as camadas do tempo t e o elenco. */
export const Mundo = ({ t, c, hora }: { t: number; c: Cam; hora: Hora }) => {
  const onde = ondeDe(c);
  const L3 = t >= ini(38), L2 = loop2(t);
  return <>
    <FV.LuzFavela hora={hora} foco={c.pos} raio={onde === "quarto" ? 7 : 12} onde={onde} />
    <FV.Favela hora={hora} onde={onde} t={t} xis={L3 ? 2 : L2 ? 1 : 0} vidro={L3 ? "DE NOVO." : undefined}
      caixaFurada={L2 && t > ini(33) + 0.9} jogo={jogo(t)} fogos={fogos(t)} porta={L2 ? entre(t, ini(24) + 0.45, ini(24) + 0.95) : 0} />
    <Elenco t={t} c={c} hora={hora} />
  </>;
};

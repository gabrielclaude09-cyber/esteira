// Ep03 "O farol" (FINAL) – marcação de cena: câmera (passos da decupagem), mãos do POV e estado de cada personagem.
// Tempos da decupagem em tempo de ROTEIRO, passados por m() = mapear(); o resto em tempo real (segundos do vídeo).
// Sem corte até o cartão: portão → praça → prefeitura → mirante → bondinho → farol, tudo andando e correndo à vista.
// Uma só passagem de tempo: o escurecimento antes do amanhecer (DIA). A luneta (plano 27) é uma câmera virtual com máscara redonda (src/Episodio3.tsx).
import React from "react";
import * as THREE from "three";
import { Ceu, ESCADA_X, Escada, Flor, LuzBaixo, LuzCima, Nevoa, Portao, PracaBaixo, Topo, Y_TOPO, Z_PORTAO, DEGRAU, olhoNoDegrau, yDegrau, zDegrau } from "../mundo/Cidades";
import { A_LUNETA, A_MIRANTE, Cabine, Cabo, CeuAmanhecer, Encosta, Facho, FAROL, FarolGrande, LuzFarol, LuzPrefeitura, Mar, Mirante, NevoaSubindo, PREF, Prefeitura, Y_VARANDA, YAW_CABO, naCabine, noFarol } from "../mundo/Final";
import { Luz } from "../mundo/acabamento";
import { Bola, Caixa, Cil } from "../mundo/pecas";
import { BracoPOV, Mao, Personagem, TRAJE, Tipo, VISUAL } from "../mundo/Personagem";
import { Corda, MolhadosNaAgua } from "../CenariosEp03";
import { Lanterna, NaEscada } from "../Cenarios";
import { boca, clamp, entre, lerp, mapear as m } from "../tempo";

type V3 = [number, number, number];
const lerp3 = (a: V3, b: V3, x: number) => [0, 1, 2].map((j) => lerp(a[j], b[j], x)) as V3;
const somar = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const vezes = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const virar = (de: V3, para: V3) => Math.atan2(para[0] - de[0], para[2] - de[2]);
const chao = (p: V3, y: number): V3 => [p[0], y, p[2]];

const X = ESCADA_X, Y = Y_TOPO, Z = Z_PORTAO, YV = Y_VARANDA;
/** Praça de cima (relativo ao portão) e gabinete (relativo ao PREF). */
const P = (dx: number, dy: number, dz: number): V3 => [X + dx, Y + dy, Z + dz];
const G = (dx: number, dy: number, dz: number): V3 => [PREF[0] + dx, PREF[1] + dy, PREF[2] + dz];
/** Direção do farol para o mirante (para fora, do lado da porta) e a horizontal perpendicular. */
const U: V3 = [Math.sin(A_MIRANTE), 0, Math.cos(A_MIRANTE)], VH: V3 = [Math.cos(A_MIRANTE), 0, -Math.sin(A_MIRANTE)];

/** Caminho de corrida: tempos proporcionais à distância (velocidade constante). */
const rota = (a: number, b: number, pts: V3[]): [number, V3][] => {
  const d = [0];
  for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + dist(pts[i], pts[i - 1]));
  return pts.map((p, i) => [a + ((b - a) * d[i]) / d[d.length - 1], p]);
};

// ---------- marcos (tempo real) ----------
const NO_PORTAO = m(3.2), POUSO = m(5.3);
const CORRE1 = [m(20.2), m(22.8)], CORRE2 = [m(43.4), m(47.5)];
const NA_CABINE = 47.3, PUXA = [47.8, 48.5], DESCE = [m(49.0), m(63.0)], SAI_CABINE = m(66.8);
const NA_MANIVELA = [81.6, 82.4], BOLSO = [82.2, 82.6], GIRA = [82.85, 87.5];
const ACENDE = [87.6, 88.9];
const VAI_LUNETA = [90.9, 92.9], LUNETA = [93.2, 95.75], PISCA = [93.66, 93.84];
export const DIA = 98.55;
/** Escurecimento da passagem de tempo (0,5 s, centrado em DIA). */
export const escuro = (t: number) => clamp(1 - Math.abs(t - DIA) / 0.25);

// ---------- o Davi: corpo ----------
const E0 = olhoNoDegrau(299);
const G1 = G(0.3, 1.6, 1.0), G2 = G(0.1, 1.6, -0.05), G3 = G(1.55, 1.6, -0.45);
const M1: V3 = [8.85, Y + 1.6, Z + 3.3];
const CAB_DAVI = (s: number) => naCabine(s, 0.35, 0, 1.6);
const S1 = noFarol(2.05, 1.6, 0), CR = noFarol(1.5, 1.15, -0.05);
/** A luneta: base na grade, tubo apontado para o mirante; o olho fica na ocular (Davi abaixado). */
const BASE_LUNETA = noFarol(3.0, 0, A_LUNETA);
const EIXO_LUNETA: V3 = [U[0] * 0.969, 0.247, U[2] * 0.969];
const OCULAR = somar(somar(BASE_LUNETA, [0, 1.25, 0]), vezes(U, -0.29));
const OLHO_L = somar(somar(OCULAR, vezes(EIXO_LUNETA, -0.3)), [0, 0.06, 0]);
const DEPOIS_L = somar(somar(OLHO_L, vezes(U, -0.45)), [0, 0.35, 0]);
const AM = noFarol(2.55, 1.6, Math.PI * 0.7);
const FW_DIA: V3 = [Math.sin(A_MIRANTE + Math.PI * 0.7), 0, Math.cos(A_MIRANTE + Math.PI * 0.7)];
const CHAVES: [number, V3][] = [
  [0, E0], [NO_PORTAO, E0], [m(3.7), P(0.2, 2.2, 0.6)], [m(4.3), P(0.2, 2.9, 0.05)], [POUSO, P(0.5, 1.6, -1.2)],
  [m(5.9), P(0.9, 1.6, -2.6)],
  ...rota(CORRE1[0], CORRE1[1], [P(0.9, 1.6, -2.6), P(1.6, 1.6, -3.3), P(2.5, 1.6, -5.0), P(2.5, 1.6, -9.0), P(0.2, 1.6, -10.5), G1]),
  [m(28.3), G1], [m(28.9), G2], [m(38.4), G2], [m(39.2), G3],
  ...rota(CORRE2[0], CORRE2[1], [G3, G(0.2, 1.6, 1.4), G(0, 1.6, 2.6), P(2.6, 1.6, -8.8), P(2.6, 1.6, -4.4), P(9.4, 1.6, -1.6), P(9.6, 1.6, 1.6), P(11.0, 1.6, 2.4), M1]),
  [46.4, M1], [NA_CABINE, CAB_DAVI(0)],
  [SAI_CABINE, CAB_DAVI(1)], [66.4, naCabine(1, 1.25, 0, 1.6)], [66.6, noFarol(3.82, -0.8, 0)], [67.9, noFarol(3.85, 1.55, 0)],
  [68.4, noFarol(3.0, 1.6, 0)], [68.9, S1], [NA_MANIVELA[0], S1], [NA_MANIVELA[1], CR],
  [89.3, CR], [90.0, noFarol(2.4, 1.6, 0.05)], [90.6, noFarol(2.85, 1.6, 0.36)], [92.3, noFarol(2.85, 1.6, 0.36)], [VAI_LUNETA[1], OLHO_L], // sai pela porta para ver o mar; depois a luneta
  [LUNETA[1], OLHO_L], [96.1, DEPOIS_L], [DIA - 0.001, DEPOIS_L], [DIA, AM],
];
const naChave = (t: number): V3 => {
  let i = 0;
  while (i + 1 < CHAVES.length && CHAVES[i + 1][0] <= t) i++;
  if (i + 1 >= CHAVES.length) return [...CHAVES[i][1]];
  const [a, pa] = CHAVES[i], [b, pb] = CHAVES[i + 1];
  return lerp3(pa, pb, clamp((t - a) / Math.max(b - a, 1e-6)));
};
/** Descida do bondinho: o freio solto deixa a cabine acelerar; para com um tranco na plataforma. */
// devagar enquanto ele olha os Molhados e o Prefeito (planos 15–17), depois despenca até o farol (18)
const SOLTA = 57.7, S_SOLTA = 0.16, V_SOLTA = (S_SOLTA * 1.3) / (SOLTA - DESCE[0]);
const sCab = (t: number) => {
  if (t < SOLTA) return S_SOLTA * Math.pow(clamp((t - DESCE[0]) / (SOLTA - DESCE[0])), 1.3);
  const d = Math.min(t, DESCE[1]) - SOLTA, x = d / (DESCE[1] - SOLTA);
  return S_SOLTA + V_SOLTA * d + (1 - S_SOLTA - V_SOLTA * (DESCE[1] - SOLTA)) * Math.pow(x, 1.3);
};
/** No plano 17 ele vai até o fundo da cabine para ver o mirante pela janela de trás. */
const noFundo = (t: number) => entre(t, m(54.2), m(54.9)) * (1 - entre(t, m(59.7), m(60.3)));
export const posBase = (t: number): V3 => (t >= NA_CABINE && t < SAI_CABINE ? naCabine(sCab(t), lerp(0.35, -0.45, noFundo(t)), 0, 1.6) : naChave(t));
const achar = (a: number, b: number, f: (t: number) => boolean) => { for (let t = a; t < b; t += 0.02) if (f(t)) return t; return b; };
const ENTRA_PREF = achar(CORRE1[0], CORRE1[1] + 1, (t) => posBase(t)[2] < PREF[2] + 1.9);
const SAI_PREF = achar(CORRE2[0], CORRE2[1], (t) => posBase(t)[2] > PREF[2] + 1.9);
export type Fase = "topo" | "prefeitura" | "mirante" | "cabine" | "farol" | "dia";
export const faseEm = (t: number): Fase => (t < ENTRA_PREF ? "topo" : t < SAI_PREF ? "prefeitura" : t < DESCE[0] ? "mirante" : t < SAI_CABINE ? "cabine" : t < DIA ? "farol" : "dia");

/** Direção horizontal em que o Davi vinha andando (a última que teve, se está parado). */
const andando = (t: number): V3 => {
  for (const k of [0.3, 0.6, 1.2, 2.5, 5]) {
    const a = posBase(t - k), b = posBase(t), d: V3 = [b[0] - a[0], 0, b[2] - a[2]], l = Math.hypot(d[0], d[2]);
    if (l > 0.3) return [d[0] / l, 0, d[2] / l];
  }
  return [0, 0, -1];
};
const esquerdaDe = (f: V3): V3 => [f[2], 0, -f[0]];

// ---------- o elenco: posições ----------
const B0 = P(0.15, 0, 0.6), BT = P(0.15, 1.15, 0.05), B1 = P(0.5, 0, -0.8), BB = P(2.0, 0, -2.7);
const GB = G(-0.85, 0, -0.3);
const BV = noFarol(2.8, 0, -0.5);
const ESQ_L = esquerdaDe([U[0], 0, U[2]]);
const BL = chao(somar(somar(OLHO_L, vezes(ESQ_L, 0.65)), vezes(U, 0.1)), YV);
const ESQ_DIA = esquerdaDe(FW_DIA);
/** O horizonte, um pouco à direita (o Bento entra no canto do quadro). */
const HORIZONTE = somar(somar(somar(AM, vezes(FW_DIA, 60)), vezes(ESQ_DIA, -14)), [0, -12, 0]);
const BD = chao(somar(somar(AM, vezes(ESQ_DIA, -0.35)), vezes(FW_DIA, 0.6)), YV);
/** Bento correndo ao lado: meio passo à frente e à esquerda (o Davi vai puxando a capa dele). */
const aoLado = (t: number): V3 => { const p = posBase(t + 0.35); return chao(somar(p, vezes(esquerdaDe(andando(t)), 0.5)), p[1] - 1.6); };
const BENTO_CAB = (s: number) => naCabine(s, -0.55, 0.62, 0);
export const posBento = (t: number): V3 => {
  if (t < m(0.3)) return B0;
  if (t < m(1.6)) return lerp3(B0, BT, entre(t, m(0.3), m(1.6)));
  if (t < m(2.5)) { const x = entre(t, m(1.6), m(2.5)); const p = lerp3(BT, B1, x); p[1] = Y + 1.15 * (1 - x * x); return p; }
  if (t < CORRE1[0]) return lerp3(B1, BB, entre(t, m(4.0), m(5.5)));
  if (t < ENTRA_PREF + 0.3) return lerp3(BB, aoLado(t), entre(t, CORRE1[0], CORRE1[0] + 0.5));
  if (t < CORRE2[0]) return lerp3(aoLado(ENTRA_PREF + 0.3), GB, entre(t, ENTRA_PREF + 0.3, ENTRA_PREF + 1.2));
  if (t < NA_CABINE + 0.3) return lerp3(GB, aoLado(t), entre(t, CORRE2[0], CORRE2[0] + 0.6));
  if (t < 68.0) return BENTO_CAB(sCab(t));
  if (t < 92.4) return BV;
  if (t < DIA) return BL;
  return BD;
};
const PF0 = P(-0.6, 0, -0.3), PF1 = P(-0.3, 0, -0.9), PM: V3 = [5.0, Y, Z + 3.9];
const posPrefeito = (t: number): V3 => (t < NA_CABINE ? lerp3(PF0, PF1, entre(t, m(17.0), m(18.6))) : PM);
const ROSTO_PM = somar(PM, [0, 1.62, 0]);
const PARA_FAROL: V3 = (() => { const d = somar(somar(FAROL, [0, YV + 1.2, 0]), vezes(ROSTO_PM, -1)), l = Math.hypot(...d); return vezes(d, 1 / l); })();
const MAE0 = noFarol(1.05, 0, 0.45), MAE1 = noFarol(1.35, 0, 0.95);
const posMae = (t: number): V3 => lerp3(MAE0, MAE1, entre(t, 81.0, 81.8));
/** O encaixe da manivela na lente, e o ponto da manivela girando (θ em voltas). */
const ENCAIXE = noFarol(0.65, 0.7, 0);
const voltas = (t: number) => 10 * Math.pow(clamp((t - GIRA[0]) / (GIRA[1] - GIRA[0])), 1.3);
const punho = (t: number): V3 => {
  const th = voltas(t) * Math.PI * 2;
  return somar(somar(somar(ENCAIXE, vezes(U, 0.32)), vezes(VH, -0.25 * Math.cos(th))), [0, -0.25 * Math.sin(th), 0]);
};

// ---------- câmera ----------
type Alvo = V3 | ((t: number, pos: V3) => V3);
const rostoBento: Alvo = (t) => somar(posBento(t), [0, faseEm(t) === "cabine" ? 0.95 : 0.95, 0]);
const pesBento: Alvo = (t) => somar(posBento(t), [0.1, 0.05, 0.15]);
const rostoPref: Alvo = (t) => somar(posPrefeito(t), [0, 1.62, 0]);
const rostoMae: Alvo = (t) => somar(posMae(t), [0, 1.45, 0]);
const aFrente: Alvo = (t, p) => { const f = andando(t + 0.3); return [p[0] + f[0] * 4, p[1] - 0.25, p[2] + f[2] * 4]; };
const alavancaAng = (t: number) => 1 - entre(t, PUXA[0], PUXA[1]);
const bolaAlavanca = (t: number): V3 => { const r = -0.6 + 1.0 * alavancaAng(t); return naCabine(sCab(t), 0.5 + Math.sin(r), -0.6, 0.06 + Math.cos(r)); };
const OMBRO_DIA = somar(somar(AM, vezes(ESQ_DIA, 0.2)), [FW_DIA[0] * 0.08, -0.24, FW_DIA[2] * 0.08]);
const A = {
  portao: P(0, 1.5, -0.4), barra: P(0, 1.2, -1.5), pouso: P(0.6, 0.4, -3.0), moradores: P(-1.4, 1.3, -5.2), meninas: P(5.4, 1.6, -5.0),
  porta_pref: P(0, 1.8, -11.1), retrato_1926: G(-3.76, 1.85, 1.2), retrato_2026: G(-3.76, 1.85, -1.35), caderno: G(-0.05, 0.83, -0.75),
  caixa: G(2.2, 1.15, -1.2), etiqueta: G(2.2, 0.8, -0.95), foto: G(2.2, 2.1, -1.77), porta_saida: G(0, 1.4, 2.4),
  bondinho: [9, Y + 1.6, Z + 4.6] as V3, placa: [7.5, Y + 2.2, Z + 3.6] as V3, farol_longe: [14, 20, 0] as V3, cabine_porta: naCabine(0, 1.2, 0, 1.0),
  molhados_agua: [19, 1.0, 6] as V3, molhados_farol: [19, 1.0, 19] as V3, mirante: somar(PM, [0, 1.5, 0]),
  plataforma: noFarol(3.4, -2.2, 0), escada: noFarol(3.52, 0.2, 0), luneta: somar(BASE_LUNETA, [0, 1.3, 0]), porta_sala: noFarol(2.3, 1.2, 0),
  encaixe: ENCAIXE, girar: noFarol(0.55, 0.95, 0.22), porta_fora: noFarol(3.4, 0.5, 0.05), grade: noFarol(3.4, 0.9, 0.5), lente: noFarol(0, 1.9, 0), mar_facho: [19.5, 1.3, 18] as V3,
  pela_luneta: somar(OCULAR, vezes(EIXO_LUNETA, 5)), mao_bento: (t: number, p: V3) => somar(somar(p, vezes(ESQ_L, 0.7)), [U[0] * 0.35, -0.75, U[2] * 0.35]),
  ombro: somar(somar(somar(AM, vezes(FW_DIA, 2 * Math.cos(0.96))), vezes(ESQ_DIA, 2 * Math.sin(0.96))), [0, -1.15, 0]), horizonte: HORIZONTE,
};
type Passo = { t: number; alvo: Alvo; dur?: number; real?: boolean };
const PASSOS: Passo[] = [
  { t: 0, alvo: (t) => somar(posBento(Math.min(t, m(1.6))), [0, 0.9, 0]) }, // 01 empurra o Bento por cima do portão
  { t: 2.7, alvo: rostoPref, dur: 0.3 }, // o Prefeito do lado de dentro
  { t: 3.3, alvo: A.barra, dur: 0.3 }, // agarra a barra e sobe
  { t: 4.3, alvo: A.pouso, dur: 0.4 }, // desce do outro lado
  { t: 5.6, alvo: A.moradores, dur: 0.4 }, // 02
  { t: 8.1, alvo: A.meninas, dur: 0.4 },
  { t: 11.0, alvo: pesBento, dur: 0.4 }, // 03
  { t: 13.8, alvo: rostoBento, dur: 0.3 }, // 04
  { t: 15.3, alvo: pesBento, dur: 0.3 },
  { t: 16.3, alvo: rostoBento, dur: 0.3 },
  { t: 17.0, alvo: rostoPref, dur: 0.4 }, // 05 vira para trás: o Prefeito já do lado de dentro
  { t: 20.0, alvo: A.porta_pref, dur: 0.4 }, // 06 corre para a prefeitura
  { t: 22.7, alvo: A.retrato_1926, dur: 0.4 }, // 07
  { t: 24.6, alvo: A.retrato_2026, dur: 1.6 }, // 08 os quatro retratos, devagar
  { t: 28.3, alvo: A.caderno, dur: 0.4 }, // 09
  { t: 31.2, alvo: rostoBento, dur: 0.3 }, // 10
  { t: 33.8, alvo: A.caderno, dur: 0.3 },
  { t: 36.3, alvo: A.caixa, dur: 0.4 }, // 11
  { t: 39.0, alvo: A.etiqueta, dur: 0.3 }, // 12
  { t: 40.4, alvo: A.foto, dur: 0.3 },
  { t: 41.8, alvo: A.caixa, dur: 0.3 }, // 13
  { t: 43.1, alvo: A.porta_saida, dur: 0.4 },
  { t: 43.6, alvo: aFrente, dur: 0.4 }, // 14 corre para fora e para o mirante
  { t: 45.2, alvo: A.placa, dur: 0.4, real: true },
  { t: 45.75, alvo: A.farol_longe, dur: 0.3, real: true }, // o mar de volta e o farol
  { t: 46.5, alvo: A.cabine_porta, dur: 0.3, real: true },
  { t: 47.3, alvo: (t) => bolaAlavanca(t), dur: 0.3, real: true }, // 15 a alavanca do freio
  { t: 48.55, alvo: A.molhados_agua, dur: 0.4, real: true }, // pela janela: os Molhados na água
  { t: 54.2, alvo: A.mirante, dur: 0.4 }, // 17 para trás e para cima: o Prefeito no mirante
  { t: 59.7, alvo: A.molhados_farol, dur: 0.3 }, // 18
  { t: 63.0, alvo: A.plataforma, dur: 0.3 }, // 19
  { t: 63.9, alvo: (t) => somar(posBento(t), [0, 0.65, 0]), dur: 0.4 }, // o Bento olhando as mãos
  { t: 65.75, alvo: A.escada, dur: 0.4, real: true }, // 20 a escada de ferro
  { t: 66.5, alvo: (t, p) => somar(p, [-U[0], 0.9, -U[2]]), dur: 0.35, real: true }, // sobe olhando os degraus de cima
  { t: 67.95, alvo: A.luneta, dur: 0.3, real: true }, // em cima: passa pela luneta
  { t: 68.45, alvo: rostoMae, dur: 0.4, real: true }, // 21 a mãe de costas pela porta
  { t: 72.9, alvo: A.encaixe, dur: 0.3 },
  { t: 74.0, alvo: rostoMae, dur: 0.3 },
  { t: 78.0, alvo: (t) => somar(posMae(t), [0, 1.0, 0]), dur: 0.3 }, // 22 as mãos dela
  { t: 78.9, alvo: rostoMae, dur: 0.3 },
  { t: 80.9, alvo: A.porta_fora, dur: 0.3, real: true }, // 23 a água na varanda
  { t: 81.6, alvo: A.girar, dur: 0.4, real: true }, // 24
  { t: 88.4, alvo: A.grade, dur: 0.3 }, // 25 as mãos na grade
  { t: 89.4, alvo: A.girar, dur: 0.3 },
  { t: 90.5, alvo: A.lente, dur: 0.3 }, // 26 a lente acende
  { t: 89.5, alvo: A.mar_facho, dur: 0.5, real: true }, // sai pela porta: o facho varre o mar
  { t: 92.2, alvo: A.luneta, dur: 0.4, real: true }, // vai até a luneta
  { t: 92.6, alvo: A.pela_luneta, dur: 0.4, real: true }, // 27 encosta o olho
  { t: 95.75, alvo: A.mao_bento, dur: 0.3, real: true }, // a mão do Bento
  { t: DIA, alvo: A.ombro, dur: 0.01, real: true }, // 28 amanhecer: a mão da mãe no ombro
  { t: 100.2, alvo: A.horizonte, dur: 0.9, real: true },
];
const CHEIOS = PASSOS.map((p) => ({ ...p, t: p.real ? p.t : m(p.t), dur: p.dur ?? 0.35 })).sort((a, b) => a.t - b.t);
const ponto = (a: Alvo, t: number, pos: V3) => (typeof a === "function" ? a(t, pos) : a);
const angulos = (pos: V3, alvo: V3) => {
  const dx = alvo[0] - pos[0], dy = alvo[1] - pos[1], dz = alvo[2] - pos[2];
  return [Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz))];
};
const em = (t: number, a: number, b: number) => t >= m(a) && t < m(b);
export const PULSO: [number, number][] = [[0, 6], [17, 22], [49, 63], [84, 93]];
export const naLuneta = (t: number) => t >= LUNETA[0] && t < LUNETA[1];
const choque = (t: number, t0: number, forca: number, d = 0.9) => (t >= t0 && t - t0 < d ? forca * Math.exp(-(t - t0) * 5) * Math.sin((t - t0) * 18) : 0);

export const camera = (t: number) => {
  if (naLuneta(t)) { // pela luneta: o rosto do Prefeito no mirante, de frente para o farol
    const pos = somar(ROSTO_PM, vezes(PARA_FAROL, 3.6));
    const [yaw, pitch] = angulos(pos, somar(ROSTO_PM, [0, -0.08, 0]));
    return { fase: faseEm(t), pos, yaw: yaw + 0.004 * Math.sin(t * 9), pitch: pitch + 0.003 * Math.sin(t * 7), roll: 0, luneta: true };
  }
  let i = 0;
  while (i + 1 < CHEIOS.length && CHEIOS[i + 1].t <= t) i++;
  const p = CHEIOS[i], a = i > 0 ? CHEIOS[i - 1] : p;
  const pos = posBase(t), x = entre(t, p.t, p.t + p.dur);
  const p0 = posBase(p.t);
  const [y0, q0] = angulos(p0, ponto(a.alvo, p.t, p0)), [y1, q1] = angulos(pos, ponto(p.alvo, t, pos));
  let dy = y1 - y0;
  dy = (((dy + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; // caminho mais curto
  let yaw = y0 + dy * x, pitch = lerp(q0, q1, x), roll = 0;
  const fase = faseEm(t);
  // velocidade do corpo: corrida (fora do bondinho)
  const v = fase === "cabine" ? 0 : dist(posBase(t + 0.05), posBase(t - 0.05)) / 0.1;
  const corre = clamp((v - 1.6) / 1.5);
  const ofego = corre > 0 || PULSO.some(([a0, b0]) => em(t, a0, b0)) ? 1 : 0.4;
  pitch += 0.01 * Math.sin(t * 2 * Math.PI * (0.3 + 0.5 * ofego));
  pos[1] += 0.008 * Math.sin(t * 2 * Math.PI * (0.3 + 0.5 * ofego));
  pos[1] -= corre * 0.05 * Math.abs(Math.sin(t * Math.PI * 2.8));
  roll += corre * 0.025 * Math.sin(t * Math.PI * 2.8);
  yaw += corre * 0.012 * Math.sin(t * Math.PI * 2.8);
  // subida da escada de ferro: um degrau por vez
  if (t > 66.6 && t < 67.9) pos[1] -= 0.06 * Math.abs(Math.sin((t - 66.6) * Math.PI * 3));
  // trancos: cai do portão, o vidro, o freio solto, a chegada na plataforma; balanço da cabine no cabo
  roll += choque(t, POUSO, 0.06, 1.2) + choque(t, m(42.0), 0.02) + choque(t, DESCE[0], 0.05, 1.2) + choque(t, DESCE[1], 0.12, 1.4);
  pos[1] -= Math.max(0, choque(t, POUSO, 0.06, 1.2)) * 2 + Math.max(0, choque(t, DESCE[1], 0.12, 1.4)) * 0.8;
  if (fase === "cabine" && t > DESCE[0] && t < DESCE[1]) roll += 0.012 * Math.sin(t * 2.1);
  // medo: tremor nos trechos de tensão
  const medo = PULSO.some(([a0, b0]) => em(t, a0, b0)) ? 1 : 0.3;
  yaw += medo * 0.005 * Math.sin(t * 61);
  pitch += medo * 0.004 * Math.sin(t * 53);
  return { fase, pos, yaw, pitch, roll, luneta: false };
};
export type Cam = ReturnType<typeof camera>;
/** Para onde a cabeça aponta (a lanterna vai junto). */
export const frente = (c: Cam): V3 => [
  c.pos[0] - 6 * Math.sin(c.yaw) * Math.cos(c.pitch), c.pos[1] + 6 * Math.sin(c.pitch), c.pos[2] - 6 * Math.cos(c.yaw) * Math.cos(c.pitch),
];
/** Ponto do mundo em coordenadas de câmera (para as mãos pegarem coisas do cenário). */
const naCamera = (c: Cam, w: V3): V3 => {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(c.pitch, c.yaw, c.roll, "YXZ")).invert();
  return new THREE.Vector3(w[0] - c.pos[0], w[1] - c.pos[1], w[2] - c.pos[2]).applyQuaternion(q).toArray() as V3;
};

// ---------- objetos de mão ----------
const CelularDavi = () => (
  <group position={[0, 0.06, 0.03]} rotation={[-0.25, 0, 0]}>
    <Caixa p={[0, 0, 0]} s={[0.076, 0.156, 0.012]} cor="#1A2228" />
    <mesh position={[0, 0, 0.0065]}><planeGeometry args={[0.068, 0.142]} /><meshBasicMaterial color="#2A3A52" toneMapped={false} /></mesh>
    <mesh position={[0, -0.03, 0.007]}><circleGeometry args={[0.016, 20]} /><meshBasicMaterial color="#F2E6B0" toneMapped={false} /></mesh>
  </group>
);
/** A manivela de ferro na mão (coordenadas de câmera): o eixo para a frente, o braço e o punho de madeira na ponta. */
const ManivelaNaMao = ({ p }: { p: V3 }) => (
  <group position={p} rotation={[-2.3, 0, 0.3]}>
    <Cil p={[0, 0.13, 0]} r1={0.018} h={0.3} cor="#4A4A50" seg={8} />
    <Caixa p={[0.08, 0.28, 0]} s={[0.17, 0.035, 0.035]} cor="#4A4A50" />
    <Cil p={[0.16, 0.28, 0.05]} r={[Math.PI / 2, 0, 0]} r1={0.022} h={0.1} cor="#8A4A28" seg={8} />
  </group>
);
/** A manivela encaixada na lente, girando. */
const ManivelaNaLente = ({ t }: { t: number }) => (
  <group position={ENCAIXE} rotation={[0, A_MIRANTE, 0]}>
    <Cil p={[0, 0, 0.13]} r={[Math.PI / 2, 0, 0]} r1={0.022} h={0.26} cor="#3A3A3E" seg={8} />
    <group position={[0, 0, 0.25]} rotation={[0, 0, voltas(t) * Math.PI * 2]}>
      <Caixa p={[-0.125, 0, 0]} s={[0.27, 0.04, 0.04]} cor="#3A3A3E" />
      <Cil p={[-0.25, 0, 0.07]} r={[Math.PI / 2, 0, 0]} r1={0.024} h={0.12} cor="#6B3A22" seg={8} />
    </group>
  </group>
);

// ---------- mãos do POV (coordenadas de câmera) ----------
const FORA_E: V3 = [-0.22, -0.62, -0.3], FORA_D: V3 = [0.22, -0.62, -0.3];
const SEGURA_E: V3 = [-0.24, -0.47, -0.4], CEL_D: V3 = [0.17, -0.29, -0.42];
export const MaosPOV = ({ t, c }: { t: number; c: Cam }) => {
  if (c.luneta) return null;
  const tr = PULSO.some(([a, b]) => em(t, a, b)) ? 0.006 * Math.sin(t * 47) : 0;
  const w = (p: V3) => naCamera(c, p);
  let esq: React.ReactNode = null, dir: React.ReactNode = null, extra: React.ReactNode = null;
  const E = (mao: V3, fecha = 0.6, dedos?: V3, objeto?: React.ReactNode) => <BracoPOV lado={1} mao={mao} fecha={fecha} dedos={dedos} objeto={objeto} />;
  const D = (mao: V3, fecha = 0.6, dedos?: V3, objeto?: React.ReactNode) => <BracoPOV lado={-1} mao={mao} fecha={fecha} dedos={dedos} objeto={objeto} />;
  const celular = <group scale={[-1, 1, 1]}><CelularDavi /></group>;
  // direita: até a prefeitura, as duas mãos trabalham juntas; depois, o celular com a lanterna até a manivela
  if (t < m(2.5)) { // 01 empurra o Bento pelas costas
    const b = posBento(Math.min(t, m(1.6)));
    const solta = entre(t, m(1.6), m(1.9));
    esq = E(lerp3(w(somar(b, [-0.14, 0.62, 0.2])), [-0.2, -0.2, -0.5], solta), 0.2, [0, 1, -0.3]);
    dir = D(lerp3(w(somar(b, [0.14, 0.62, 0.2])), [0.2, -0.2, -0.5], solta), 0.2, [0, 1, -0.3]);
  } else if (t < NO_PORTAO) {
    const x = entre(t, m(2.5), m(3.0));
    esq = E(lerp3([-0.2, -0.2, -0.5], FORA_E, x), 0.3); dir = D(lerp3([0.2, -0.2, -0.5], FORA_D, x), 0.3);
  } else if (t < m(4.6)) { // agarra a barra de cima e passa por cima
    const x = entre(t, NO_PORTAO, NO_PORTAO + 0.25), s = entre(t, m(4.3), m(4.6));
    esq = E(lerp3(lerp3(FORA_E, w(P(-0.3, 1.95, 0)), x), FORA_E, s), 0.85, [0.2, 0.4, -1]);
    dir = D(lerp3(lerp3(FORA_D, w(P(0.6, 1.95, 0)), x), FORA_D, s), 0.85, [-0.2, 0.4, -1]);
  } else if (t < m(7.0)) { // susto: as mãos se erguem
    const x = entre(t, m(5.3), m(5.6)) * (1 - entre(t, m(6.5), m(7.0)));
    esq = E(lerp3(FORA_E, [-0.21, -0.2, -0.42], x), 0, [0.2, 1, -0.2]); dir = D(lerp3(FORA_D, [0.21, -0.2, -0.42], x), 0, [-0.2, 1, -0.2]);
  }
  if (t >= m(22.4) && t < BOLSO[1]) { // o celular com a lanterna
    const ergue = entre(t, m(22.6), m(23.1)) * (1 - entre(t, m(28.0), m(28.5)));
    const sai = entre(t, BOLSO[0], BOLSO[1]), entra = entre(t, m(22.4), m(22.7));
    dir = D(lerp3(lerp3(FORA_D, [0.17 + tr, lerp(-0.29, -0.2, ergue), -0.42], entra), FORA_D, sai), 0.5, [0, 1, -0.25], celular);
  }
  // esquerda
  if (t >= CORRE1[0] && t < ENTRA_PREF + 0.2) // 06 puxa o Bento pela capa
    esq = E([-0.16, -0.27 + 0.012 * Math.sin(t * Math.PI * 2.8), -0.44], 0.85, [0.1, -0.2, -1]);
  else if (em(t, 28.6, 31.4)) { // 09 o dedo desce a lista e para em 1996
    const x = entre(t, m(28.7), m(29.9));
    const dedo = lerp3(G(-0.17, 0.85, -0.89), G(-0.17, 0.85, -0.76), x);
    esq = E(w(somar(dedo, [0, 0.03, 0.09])), 0.15, w(somar(dedo, [0, -0.03, -0.2])).map((v, i) => v - w(dedo)[i]) as V3);
  } else if (em(t, 33.8, 36.4)) { // 10 o dedo bate na linha de 2026
    const dedo = somar(G(0.12, 0.85, -0.79), [0, 0.012 * Math.max(0, Math.sin((t - m(33.8)) * 9)), 0]);
    esq = E(w(somar(dedo, [0, 0.03, 0.09])), 0.15, w(somar(dedo, [0, -0.03, -0.2])).map((v, i) => v - w(dedo)[i]) as V3);
  } else if (t >= m(41.8) && t < m(43.0)) { // 13 quebra o vidro e pega a manivela
    const bate = entre(t, m(41.85), m(42.0)) * (1 - entre(t, m(42.05), m(42.25)));
    const pega = entre(t, m(42.3), m(42.65));
    const alvo = lerp3(lerp3([-0.3, -0.45, -0.3], w(G(2.0, 1.25, -1.0)), bate), w(G(2.2, 1.05, -1.0)), pega);
    esq = E(lerp3(alvo, SEGURA_E, entre(t, m(42.75), m(43.0))), pega > 0.9 ? 0.8 : 0.2, undefined, t > m(42.7) ? undefined : undefined);
    if (t > m(42.7)) extra = <ManivelaNaMao p={somar(lerp3(alvo, SEGURA_E, entre(t, m(42.75), m(43.0))), [0.02, 0.02, 0])} />;
  } else if (t >= m(43.0) && t < GIRA[0]) { // a manivela na esquerda
    let mao: V3 = [SEGURA_E[0], SEGURA_E[1] + 0.012 * Math.sin(t * Math.PI * 2.8), SEGURA_E[2]];
    if (t >= NA_CABINE && t < 48.9) mao = lerp3(mao, w(bolaAlavanca(t)), entre(t, NA_CABINE, PUXA[0]) * (1 - entre(t, PUXA[1], 48.9))); // 15 a manivela na alavanca do freio
    if (t > 66.4 && t < 68.0) { const f = Math.sin((t - 66.4) * Math.PI * 3); mao = [-0.17, -0.12 + 0.07 * f, -0.36]; } // 20 os degraus da escada de ferro
    if (t > NA_MANIVELA[1]) mao = lerp3(mao, w(ENCAIXE), entre(t, NA_MANIVELA[1], GIRA[0]));
    esq = E(mao, 0.8);
    if (!(t > 66.4 && t < 68.0)) extra = <ManivelaNaMao p={somar(mao, [0.02, 0.02, 0])} />;
  }
  if (t > 66.4 && t < 68.0 && dir) { const f = Math.sin((t - 66.4) * Math.PI * 3); dir = D([0.17, -0.12 - 0.07 * f, -0.36], 0.6, [0, 1, -0.25], celular); }
  if (t >= GIRA[0] && t < 89.3) { // 24–25 as duas mãos giram a manivela
    const k = punho(Math.min(t, GIRA[1]));
    esq = E(w(somar(somar(ENCAIXE, vezes(U, 0.12)), [0, 0.1, 0])), 0.7, [0.3, -0.3, -1]);
    dir = D(lerp3(FORA_D, w(somar(k, [0, -0.02, 0])), entre(t, BOLSO[1], GIRA[0] + 0.15)), 0.85, [-0.3, 0.2, -1]);
  } else if (t >= BOLSO[1] && t < GIRA[0]) dir = D(lerp3(FORA_D, w(punho(GIRA[0])), entre(t, BOLSO[1], GIRA[0])), 0.4);
  if (t >= 92.7 && t < 96.0) { // 27 as mãos na luneta
    const x = entre(t, 92.7, 93.1) * (1 - entre(t, 95.75, 96.0));
    esq = E(lerp3(FORA_E, w(somar(somar(OCULAR, vezes(EIXO_LUNETA, 0.18)), vezes(ESQ_L, 0.07))), x), 0.8);
    dir = D(lerp3(FORA_D, w(somar(somar(OCULAR, vezes(EIXO_LUNETA, 0.32)), vezes(ESQ_L, -0.07))), x), 0.8);
  }
  if (t >= 95.85 && t < DIA) { // a mão do Bento na dele: lisa e seca
    const x = entre(t, 95.85, 96.15);
    const mao = lerp3(FORA_E, [-0.1, -0.2, -0.42], x);
    esq = E(mao, 0.45, [0.4, -0.2, -1]);
    extra = <group position={somar(mao, [-0.05, 0.0, -0.06])} rotation={[1.2, 0, -1.3]}><Mao r={0.045} cor={VISUAL.bento.pele} fecha={0.55} /></group>;
  }
  if (t >= DIA) { // 28 a mão da mãe pousa no ombro: ainda enrugada, pingando
    const chega = entre(t, DIA + 0.1, DIA + 0.7);
    const mao = lerp3(somar(OMBRO_DIA, somar(vezes(FW_DIA, -0.3), [0, 0.25, 0])), OMBRO_DIA, chega);
    const ombro = somar(somar(somar(AM, vezes(FW_DIA, -0.55)), vezes(ESQ_DIA, 0.35)), [0, -0.12, 0]);
    extra = <>
      <BracoPOV lado={1} mao={w(mao)} ombro={w(ombro)} dedos={w(somar(mao, vezes(FW_DIA, 0.3))).map((v, i) => v - w(mao)[i] - (i === 1 ? 0.4 : 0)) as V3} fecha={0.35} manga="#0E1426" pele="#8C6A5C" />
      {[0, 1, 2, 3, 4].map((i) => { const f = ((t * 1.3 + i * 0.23) % 1); return <Bola key={i} p={w(somar(mao, [0.025 * (i - 2), -0.05 - f * 0.4, 0.03]))} r={0.01} s={[1, 1.6, 1]} cor="#BFE8DA" />; })}
    </>;
  }
  return <><pointLight position={[0, -0.05, -0.15]} intensity={0.9} distance={0.9} decay={2} color="#E8D9A8" />{dir}{esq}{extra}</>;
};

// ---------- personagens ----------
type Estado = { p: V3; ry: number; bracoD?: [number, number]; bracoE?: [number, number]; cabeca?: V3; olhos?: "normal" | "arregalado" | "fechado"; anda?: number; maoD?: React.ReactNode; pose?: "em_pe" | "sentado"; assento?: number };
const Ator = ({ tipo, e, t, fala }: { tipo: Tipo; e: Estado | null; t: number; fala?: string }) => {
  if (!e) return null;
  const passo = (e.anda ?? 0) * Math.sin(t * 2 * Math.PI * 1.8);
  const bd = e.bracoD ?? [0.05, 0.08], be = e.bracoE ?? [0.05, 0.08];
  return <Personagem tipo={tipo} p={[e.p[0], e.p[1] + 0.015 * Math.abs(passo), e.p[2]]} ry={e.ry} olhos={e.olhos} cabeca={e.cabeca} boca={boca(fala ?? tipo, t)} pose={e.pose} assento={e.assento}
    maoD={e.maoD} bracoD={[bd[0] + 0.3 * passo, bd[1]]} bracoE={[be[0] - 0.3 * passo, be[1]]} />;
};

const estadoBento = (t: number): Estado => {
  const p = posBento(t), cam = posBase(t);
  if (t < m(2.5)) return { p, ry: Math.PI, olhos: "arregalado", bracoD: [2.6, 0.15], bracoE: [2.6, -0.15] }; // por cima do portão
  if (t < m(5.5)) return { p, ry: virar(p, cam), olhos: "arregalado", anda: em(t, 4.0, 5.5) ? 1 : 0, bracoD: [0.3, 0.1] };
  if (t < CORRE1[0]) { // a capa pingando; olha os pés nas flores
    const baixa = em(t, 11.0, 13.8) ? 0.45 : 0;
    return { p, ry: virar(p, cam), olhos: "arregalado", cabeca: [baixa, 0, 0], bracoD: [0.25, 0.15], bracoE: [0.25, 0.15] };
  }
  if (t < ENTRA_PREF + 0.3 || (t >= CORRE2[0] && t < NA_CABINE + 0.3)) { const f = andando(t); return { p, ry: Math.atan2(f[0], f[2]), olhos: "arregalado", anda: 1.4 }; }
  if (t < NA_CABINE) { // no gabinete
    const aponta = em(t, 36.3, 39.0);
    const ry = aponta ? virar(p, A.caixa) : em(t, 30.0, 36.3) ? virar(p, cam) : virar(p, A.caderno);
    return { p, ry, olhos: "arregalado", bracoD: aponta ? [1.5, -0.1] : [0.2, 0.1], anda: t < ENTRA_PREF + 1.2 ? 1 : 0 };
  }
  if (t < 68.0) { // sentado no banco do bondinho
    const s = sCab(t), maos = em(t, 63.0, 66.8);
    return { p, ry: virar(p, naCabine(s, 0.4, -1, 0)), pose: "sentado", assento: 0.48, olhos: "arregalado", cabeca: [maos ? 0.55 : em(t, 49.0, 54.2) ? 0.4 : 0, 0, 0], bracoD: maos ? [1.2, -0.25] : [0.6, 0.2], bracoE: maos ? [1.2, 0.25] : [0.6, 0.2] };
  }
  if (t < 92.4) return { p, ry: virar(p, cam), olhos: "arregalado", bracoD: [0.4, 0.2] };
  if (t < DIA) return { p, ry: Math.atan2(U[0], U[2]), olhos: "arregalado", bracoD: [0.2, 0.1], cabeca: [t > 95.7 ? 0.25 : 0, 0, 0] };
  return { p, ry: Math.atan2(FW_DIA[0], FW_DIA[2]), olhos: "normal" };
};
/** O megafone na mão do Prefeito (no mirante). */
const Megafone = () => (
  <group position={[0, -0.05, 0.08]} rotation={[Math.PI / 2, 0, 0]}>
    <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.1, 0.035, 0.26, 14, 1, true]} /><meshToonMaterial color="#F7F3EA" side={THREE.DoubleSide} /></mesh>
    <Caixa p={[0, -0.02, -0.04]} s={[0.04, 0.1, 0.04]} cor="#8A1E1E" />
  </group>
);
const estadoPrefeito = (t: number): Estado | null => {
  if (t >= DIA) return null;
  const p = posPrefeito(t), cam = posBase(t);
  if (t < NA_CABINE) {
    const sobe = em(t, 17.0, 20.5);
    return { p, ry: virar(p, cam), bracoD: sobe ? [1.7, -0.35] : [0.35, -0.05], bracoE: sobe ? [1.7, 0.35] : [0.35, 0.05], anda: em(t, 17.0, 18.6) ? 1 : 0 };
  }
  if (t < SAI_CABINE) { const fala = t >= 53.4 && t < 56.6; return { p, ry: virar(p, cam), bracoD: fala ? [2.2, -0.2] : [0.6, -0.1], maoD: <Megafone /> }; }
  return { p, ry: virar(p, FAROL), olhos: t >= PISCA[0] && t < PISCA[1] ? "fechado" : "normal", maoD: <Megafone />, bracoD: [0.35, -0.05] };
};
const estadoMae = (t: number): Estado | null => {
  if (t < 66.0 || t >= DIA) return null;
  const p = posMae(t), vira = entre(t, m(75.3), m(75.3) + 0.4);
  const ry = lerp(virar(p, ENCAIXE), virar(p, posBase(t)), vira * (t < 81.0 ? 0.75 : 1));
  const maos = t < 81.0;
  return { p, ry, olhos: "normal", bracoD: maos ? [0.95, -0.2] : [0.15, 0.08], bracoE: maos ? [0.95, 0.2] : [0.15, 0.08], cabeca: [0.05, 0, 0] };
};
/** Pingos caindo da barra do casaco da mãe. */
const Pingando = ({ p, t }: { p: V3; t: number }) => (
  <>{[...Array(6)].map((_, i) => { const f = (t * 1.4 + i * 0.29) % 1, a = i * 1.1; return <Bola key={i} p={[p[0] + Math.sin(a) * 0.24, p[1] + 0.75 * (1 - f), p[2] + Math.cos(a) * 0.24]} r={0.012} s={[1, 1.6, 1]} cor="#BFE8DA" />; })}</>
);

/** Moradores da praça: batem palma até o Davi cair; aí param e olham o Bento; em 17 dão um passo à frente, juntos. */
const MOR: [Tipo, V3][] = ([[-5.0, -4.6], [-3.6, -3.4], [-2.2, -4.4], [-1.0, -4.9], [0.2, -4.6], [-4.0, -6.2], [-2.8, -7.4]] as [number, number][]).map(([x, z], i) => [i % 2 ? "morador" : "moradora", P(x, 0, z)]);
const MOR_MIRANTE: [Tipo, V3][] = [["morador", [3.4, Y, Z + 2.4]], ["moradora", [6.6, Y, Z + 2.2]], ["moradora", [4.2, Y, Z + 1.3]], ["morador", [7.2, Y, Z + 3.1]]];
const Moradores = ({ t, cam }: { t: number; cam: V3 }) => {
  const palma = t < m(5.8), bento = posBento(t);
  return <>{MOR.map(([tp, p0], i) => {
    const p = lerp3(p0, lerp3(p0, chao(cam, Y), 0.6 / Math.max(0.6, dist(chao(p0, 0), chao(cam, 0)))), entre(t, m(17.0), m(17.4)));
    const bate = 0.18 + 0.14 * Math.sin(t * 2 * Math.PI * 2.6 + i);
    const ry = palma ? virar(p, cam) : t < m(20.0) ? virar(p, bento) : virar(p, cam);
    return <Personagem key={i} tipo={tp} p={p} ry={ry} cabeca={[!palma && t < m(17.0) ? 0.35 : 0, 0, 0]} bracoD={palma ? [1.15, -bate] : [0.08, 0.1]} bracoE={palma ? [1.15, bate] : [0.08, 0.1]} />;
  })}</>;
};
/** As meninas da corda: pulam até o Davi cair e congelam no meio do pulo; a corda bate no chão. */
const MENINAS: V3[] = [P(4.6, 0, -5.0), P(6.2, 0, -5.0)];
const Meninas = ({ t, cam }: { t: number; cam: V3 }) => {
  const pula = t < m(5.8), ciclo = (t * 2) % 1;
  const y = pula ? 0.22 * Math.sin(Math.PI * ciclo) : 0.2;
  return <>
    {MENINAS.map((p, i) => <Personagem key={i} tipo="moradora" escala={0.6} p={[p[0], p[1] + y, p[2]]} ry={pula ? (i ? -Math.PI / 2 : Math.PI / 2) : virar(p, posBento(t))} cabeca={[pula ? 0 : 0.3, 0, 0]} bracoD={[0.5, i ? -0.3 : 0.3]} bracoE={[0.5, i ? 0.3 : -0.3]} />)}
    <group position={P(5.4, 0.9, -5.0)} rotation={[pula ? ciclo * Math.PI * 2 + Math.PI : Math.PI, 0, 0]}><group position={[0, 0, 0]}><Corda p={[0, 0, 0]} /></group></group>
  </>;
};
/** As flores do canteiro murchando pretas onde a capa do Bento pinga, e a poça crescendo. */
const FLORES: V3[] = [...Array(14)].map((_, i) => (i < 8 ? P(2.25 + i * 0.09, 0.56, -1.95) : P(1.6 + (i - 8) * 0.18, 0.04, -2.35 - (i % 2) * 0.2)));
const Murchando = ({ t }: { t: number }) => {
  const k = entre(t, m(11.2), m(13.0)), poca = 0.25 + 0.75 * entre(t, m(5.5), m(16.0));
  const preta = new THREE.Color("#1A1A14");
  return <>
    <mesh position={somar(BB, [0, 0.008, 0])} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[poca, 24]} /><meshBasicMaterial color="#14302B" transparent opacity={0.85} /></mesh>
    {FLORES.map((p, i) => { const viva = new THREE.Color(i % 2 ? "#E8556B" : "#F2A541"); const kk = clamp(k * 1.4 - (i % 5) * 0.08); return <group key={i} position={[0, -0.04 * kk, 0]}><Flor p={p} cor={"#" + viva.lerp(preta, kk).getHexString()} /></group>; })}
  </>;
};
/** Água fina subindo dos degraus de baixo (a capa do Bento trouxe o mar). */
const AguaNaEscada = ({ nivel, t }: { nivel: number; t: number }) => {
  const n = nivel / DEGRAU.h, z0 = zDegrau(n);
  return <group>
    <mesh position={[X, nivel, z0 + 1.6]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[DEGRAU.largura + 0.1, 3.2]} /><meshToonMaterial color="#0A1620" transparent opacity={0.92} /></mesh>
    {[...Array(9)].map((_, i) => <mesh key={i} position={[X - 1.2 + i * 0.3, nivel + 0.01, z0 + 0.1 + 0.05 * Math.sin(t * 3 + i)]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.2, 0.05]} /><meshBasicMaterial color="#8FE3C8" transparent opacity={0.5} toneMapped={false} /></mesh>)}
  </group>;
};
/** Mão de Molhado agarrada na grade ou na escada de ferro (dedos compridos, pálida, pingando). */
const MaoMolhada = ({ p, ry }: { p: V3; ry: number }) => (
  <group position={p} rotation={[0, ry, 0]}><group rotation={[-0.4, 0, 0]}><Mao r={0.08} cor={VISUAL.molhado.pele} fecha={0.75} longo={1.4} /></group></group>
);
const MaosNaGrade = ({ t }: { t: number }) => {
  const sobe = entre(t, 84.2, 86.0), cai = entre(t, 89.4, 90.4);
  if (sobe <= 0 || cai >= 1) return null;
  const dy = -0.5 * (1 - sobe) - 1.2 * cai;
  const ry = Math.atan2(-U[0], -U[2]);
  return <>
    <MaoMolhada p={somar(noFarol(3.58, 0.15, -0.085), [0, dy, 0])} ry={ry} /><MaoMolhada p={somar(noFarol(3.58, 0.05, 0.085), [0, dy * 0.8, 0])} ry={ry} />
    {[-0.42, -0.55, 0.38, 0.47, 0.6, 0.72].map((a, i) => <MaoMolhada key={i} p={somar(noFarol(3.42, 1.12, a), [0, dy * (0.6 + 0.08 * i), 0])} ry={Math.atan2(-Math.sin(A_MIRANTE + a), -Math.cos(A_MIRANTE + a))} />)}
  </>;
};
/** A água do mar molhando o piso da varanda, do lado da porta. */
const AguaVaranda = ({ k }: { k: number }) => (
  <mesh position={[FAROL[0], YV + 0.012, FAROL[2]]} rotation={[-Math.PI / 2, 0, 0]}>
    <ringGeometry args={[2.32, 3.4, 40, 1, A_MIRANTE - 0.9 - Math.PI / 2, 1.8]} />
    <meshBasicMaterial color="#1E4A48" transparent opacity={0.55 * k} depthWrite={false} />
  </mesh>
);

// ---------- o mundo ----------
export const Mundo = ({ t }: { t: number }) => {
  const c = camera(t), cam = c.pos, fase = c.fase;
  const dentro = fase === "prefeitura", dia = fase === "dia", embaixo = fase === "cabine" || fase === "farol" || dia;
  const acesa = entre(t, ACENDE[0], ACENDE[1]);
  const desce = entre(t, DESCE[0], DESCE[0] + 3);
  const lanterna = !c.luneta && t >= m(22.6) && t < BOLSO[0] + 0.1;
  const pul = PULSO.some(([a, b]) => em(t, a, b)) ? 0.85 + 0.15 * Math.abs(Math.sin(t * 9)) : 1;
  const z0 = t < m(56.5) ? -2 : fase === "farol" ? 15 : 13; // no farol estão mais perto da base
  const olhar = t < m(90.7) ? cam : lerp3(somar(FAROL, [0, YV, 0]), P(0, 0, 0), entre(t, m(90.7), m(91.3)));
  return (
    <>
      {dentro ? <LuzPrefeitura /> : <>
        {(!embaixo || fase === "cabine") && desce < 1 && <LuzCima k={1 - desce} />}
        {embaixo && <><LuzBaixo k={fase === "cabine" ? 2.2 * Math.max(0.2, desce) : 1.3} /><LuzFarol acesa={dia ? 0 : acesa} amanhecer={dia ? 1 : 0} /></>}
        {fase === "mirante" && <LuzBaixo k={0.3} />}
      </>}
      {c.luneta && <><LuzCima k={0.55} /><Luz pos={somar(somar(ROSTO_PM, vezes(PARA_FAROL, 9)), [0, 2, 0])} alvo={ROSTO_PM} intensidade={3.2} cor="#FFF4D0" angulo={0.45} /></>}
      {(fase === "cabine" || fase === "farol" || fase === "mirante") && <Luz pos={[20, 32, z0 + 6]} alvo={[20, 0, z0 + 6]} intensidade={fase === "cabine" ? 3.4 : 1.8} cor="#A8D0C8" angulo={0.55} />}{/* a lua em cima dos Molhados */}
      {fase === "cabine" && <pointLight position={[5.2, Y + 3.2, Z + 3.2]} intensity={4} distance={12} decay={1.5} color="#FFD58A" />}
      {dia ? <CeuAmanhecer y={cam[1] - 1.6} /> : <Ceu y={cam[1] - 1.6} />}
      <Nevoa k={fase === "cabine" || c.luneta ? 1 : embaixo ? 0.75 : 1} />
      {lanterna && <Lanterna pos={cam} alvo={frente(c)} forca={pul} />}
      <Topo semPrefeitura /><Prefeitura vidroQuebrado={t >= m(42.0) ? 1 : 0} semManivela={t >= m(42.65)} /><Portao />
      {(fase === "topo" || fase === "mirante") && <Escada n0={282} n1={300} />}
      {t < ENTRA_PREF && <><AguaNaEscada nivel={lerp(yDegrau(296.5), yDegrau(298.4), entre(t, 0, m(20)))} t={t} /><NaEscada n={298} quantos={6} /></>}
      {!dentro && <>
        <Mirante cabineEmCasa={false} /><Encosta /><Cabo /><PracaBaixo semFarol /><Mar t={t * 24} />
        <FarolGrande acesa={dia ? 0 : acesa} />
        <Cabine p={naCabine(sCab(t), 0, 0, 0)} ry={YAW_CABO} alavanca={alavancaAng(t)} />
        {!dia && <MolhadosNaAgua olhar={olhar} z0={z0} fileiras={fase === "farol" ? 4 : 5} olhos={t >= m(90.7) ? "normal" : undefined} boca={boca("molhados", t)} />}
      </>}
      {!dia && acesa > 0 && <Facho giro={A_MIRANTE - 0.22 + 1.4 * (1 - entre(t, m(90.7), m(93.3)))} forca={acesa} />}
      {t >= m(93.3) && <NevoaSubindo k={dia ? 1 : entre(t, m(93.3), DIA)} />}
      {fase === "farol" && <>
        {t >= GIRA[0] - 0.05 && <ManivelaNaLente t={t} />}
        <AguaVaranda k={entre(t, m(81.0), m(82.5))} />
        <MaosNaGrade t={t} />
        <Pingando p={posMae(t)} t={t} />
      </>}
      {dia && <AguaVaranda k={0.4} />}
      {t < NA_CABINE && <><Moradores t={t} cam={cam} /><Meninas t={t} cam={cam} /></>}
      {t < m(20) && <Murchando t={t} />}
      {t >= NA_CABINE && !dia && MOR_MIRANTE.map(([tp, p], i) => <Personagem key={i} tipo={tp} p={p} ry={virar(p, fase === "cabine" ? cam : FAROL)} bracoD={[0.08, 0.1]} bracoE={[0.08, 0.1]} />)}
      <Ator tipo="bento" e={estadoBento(t)} t={t} />
      <Ator tipo="prefeito" e={estadoPrefeito(t)} t={t} />
      <Ator tipo="mae" e={estadoMae(t)} t={t} />
    </>
  );
};

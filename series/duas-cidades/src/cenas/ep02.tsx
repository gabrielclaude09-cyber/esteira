// Ep02 "Os 300 degraus" – marcação de cena: câmera (passos da decupagem), mãos do POV e estado de cada personagem.
// Tempos da decupagem em tempo de ROTEIRO, passados por m() = mapear(); planos por plano(n). Sem corte até o cartão:
// a câmera corre da praça ao pé da escada e sobe de costas. Os saltos de degrau são SUBIDAS ACELERADAS à vista (pedido do
// Gabriel, 09/12: nada de escurecer e pular); os Molhados só mudam de lugar enquanto ele olha para cima. A escada só é montada em volta da câmera. Planos 01–29; o cartão (30) e as legendas são do editor (src/Episodio.tsx).
import React, { useMemo } from "react";
import * as THREE from "three";
import { AguaSubindo, Ceu, ESCADA_X, Escada, LuzBaixo, LuzCima, Nevoa, PracaBaixo, Portao, Topo, Y_TOPO, Z_PORTAO, yDegrau, zDegrau } from "../mundo/Cidades";
import { Caixa } from "../mundo/pecas";
import { BracoPOV, Personagem, Tipo } from "../mundo/Personagem";
import { boca, entre, lerp, mapear as m, plano } from "../tempo";

type V3 = [number, number, number];
const lerp3 = (a: V3, b: V3, x: number) => [0, 1, 2].map((j) => lerp(a[j], b[j], x)) as V3;
const somar = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const virar = (de: V3, para: V3) => Math.atan2(para[0] - de[0], para[2] - de[2]);
/** Ponto no degrau n (contínuo), na coluna x; abaixo do 1º degrau é o chão da praça. */
const noDegrau = (n: number, x: number, alt = 0): V3 => [x, yDegrau(Math.max(0, n)) + alt, zDegrau(n)];

// ---------- marcos (tempo real) ----------
const VIRA_ESCADA = m(29.2); // 11: vira de costas para a subida
/** Subidas aceleradas (tempo real): [início, fim, degrau de partida, degrau de chegada]. */
const S1 = [37.2, 38.55, 6, 40], S2 = [43.4, 44.95, 41, 90], S3 = [54.1, 55.5, 91, 200], S4 = [76.3, 79.3, 201, 296];
const SUBIDAS = [S1, S2, S3, S4];
const NO_PATAMAR = S3[1]; // chega ao patamar e anda até o meio dele
const SAI_PATAMAR = [75.7, S4[0]]; // anda do patamar até o degrau 201
const CHEGA = S4[1]; // no 296, a Cidade de Cima aparece inteira por cima do portão
const ULTIMOS = [81.2, 81.8]; // dois degraus até o 298, perto da grade
export const escurecimentos: number[] = [];
export type Onde = "praca" | "escada" | "patamar" | "topo";
export const ondeEm = (t: number): Onde => (t < VIRA_ESCADA ? "praca" : t < NO_PATAMAR ? "escada" : t < SAI_PATAMAR[0] ? "patamar" : t < CHEGA ? "escada" : "topo");
/** 0..1: o quanto o Davi está numa subida acelerada (para o balanço da corrida). */
const subindo = (t: number) => Math.max(0, ...SUBIDAS.map(([a, b]) => Math.min(1, (t - a) * 4, (b - t) * 4)));

// ---------- o Davi: corpo ----------
const X_DAVI = ESCADA_X - 0.1, X_BENTO = ESCADA_X + 1.25, X_MAE = ESCADA_X - 1.3;
const D0: V3 = [0, 1.6, 0], PE: V3 = [-5.7, 1.6, -1.9], PE2: V3 = [X_DAVI, 1.6, zDegrau(0)];
/** Corrida e caminhada na praça: [tempo do roteiro, posição], linear entre os pontos (velocidade constante). */
const PRACA: [number, V3][] = [
  [0, D0], [1.0, D0], [1.4, [0, 1.6, 0.25]], [2.1, [0, 1.6, 0.25]], [4.2, [-2.0, 1.6, -0.6]], [6.8, [-3.0, 1.6, -1.0]],
  [9.2, [-3.8, 1.6, -1.3]], [12.6, PE], [26.9, PE], [29.0, PE2],
];
const CORRIDA = { ini: m(2.1), fim: m(12.6) };
const degraus = (base: number, vezes: number[], t: number) => base + vezes.reduce((s, v) => s + entre(t, v, v + 0.35), 0);
/** Degrau (contínuo) em que o Davi está; um passo a cada palavra da contagem. */
const rampa = ([a, b, n0, n1]: number[], t: number) => lerp(n0, n1, entre(t, a, b));
export const nDavi = (t: number) => {
  if (t < S1[0]) return degraus(0, [32.6, 33.0, 34.35, 35.1, 35.9, 36.7], t); // "Um… dois… três…" (falas reais)
  if (t < S1[1]) return rampa(S1, t); // corre de frente escada acima
  if (t < S2[0]) return degraus(40, [38.98], t); // "…quarenta e um"
  if (t < S2[1]) return rampa(S2, t); // sobe olhando a Mãe
  if (t < S3[0]) return degraus(90, [46.5], t); // "…noventa e um"
  if (t < S3[1]) return rampa(S3, t); // corre até o patamar
  if (t < S4[0]) return 200;
  if (t < S4[1]) return rampa(S4, t); // puxa o Bento até lá em cima
  return t < ULTIMOS[0] ? 296 : 296 + 2 * entre(t, ULTIMOS[0], ULTIMOS[1]);
};
const PATAMAR: V3 = [X_DAVI, yDegrau(200) + 1.6, zDegrau(200) - 0.6];
const posBase = (t: number): V3 => {
  if (t < VIRA_ESCADA) {
    let i = 0;
    while (i + 1 < PRACA.length && m(PRACA[i + 1][0]) <= t) i++;
    if (i + 1 >= PRACA.length) return PRACA[i][1];
    const [a, pa] = PRACA[i], [b, pb] = PRACA[i + 1];
    return lerp3(pa, pb, (t - m(a)) / (m(b) - m(a)));
  }
  if (t < NO_PATAMAR) return noDegrau(nDavi(t), X_DAVI, 1.6);
  if (t < SAI_PATAMAR[1]) {
    const inclina = entre(t, m(61.5), m(62.1)) * (1 - entre(t, m(64.3), m(64.8))); // 20: se inclina para o Bento
    const chega = lerp3(noDegrau(200, X_DAVI, 1.6), PATAMAR, entre(t, NO_PATAMAR, NO_PATAMAR + 0.4));
    return lerp3(somar(chega, [0.3 * inclina, -0.18 * inclina, 0]), noDegrau(201, X_DAVI, 1.6), entre(t, SAI_PATAMAR[0], SAI_PATAMAR[1]));
  }
  return noDegrau(nDavi(t), X_DAVI, 1.6);
};

// ---------- o elenco: posições ----------
/** Bento: na mão do Molhado (01), puxado e correndo na frente (02–05), à esquerda no pé (06), do lado da parede na subida. */
export const posBento = (t: number): V3 => {
  if (t < CORRIDA.ini) return lerp3([-0.25, 0, -1.45], [-0.5, 0, -0.95], entre(t, m(1.0), m(1.4)));
  if (t >= plano(7).ini + 0.4) return t < VIRA_ESCADA ? lerp3([-4.9, 0, -1.4], noDegrau(0, X_BENTO), entre(t, m(26.9), m(29.0))) : t < NO_PATAMAR ? noDegrau(nDavi(t), X_BENTO) : posBentoAlto(t);
  {
    const d = posBase(t), f = [-0.949, -0.316]; // direção da corrida até o pé da escada
    const corre: V3 = [d[0] + f[0] * 1.3 + f[1] * 0.45, 0, d[2] + f[1] * 1.3 - f[0] * 0.45]; // à frente e à esquerda
    return lerp3([-0.5, 0, -0.95], corre, entre(t, CORRIDA.ini, CORRIDA.ini + 0.5));
  }
};
const BENTO_PATAMAR: V3 = [X_BENTO - 0.15, yDegrau(200), zDegrau(200) - 0.2]; // fora da linha entre o Davi e a placa
const posBentoAlto = (t: number): V3 => {
  if (t < SAI_PATAMAR[0]) return lerp3(noDegrau(200, X_BENTO), BENTO_PATAMAR, entre(t, NO_PATAMAR, NO_PATAMAR + 0.4));
  if (t < S4[0]) return lerp3(BENTO_PATAMAR, noDegrau(201.5, X_DAVI - 1.0), entre(t, SAI_PATAMAR[0], SAI_PATAMAR[1]));
  // puxado pela capa, meio degrau à frente, do lado do corrimão; no topo fica à esquerda do Davi, de frente para o portão
  return noDegrau(Math.min(298, nDavi(t) + 0.5), X_DAVI - 1.0 - 0.2 * entre(t, ULTIMOS[0], ULTIMOS[1]));
};
/** Mãe: aparece no pé da escada (06), anda com eles até o 1º degrau, sobe um degrau abaixo do Davi, some em 45,4. */
const MAE_PE: V3 = [-6.8, 0, -3.0];
const SUMIU = m(45.4);
export const posMae = (t: number): V3 | null => {
  if (t < plano(7).ini + 0.4 || t >= SUMIU) return null;
  if (t < VIRA_ESCADA) return lerp3(MAE_PE, noDegrau(-1, X_MAE), entre(t, m(26.9), m(29.0)));
  return noDegrau(nDavi(t) - 1, X_MAE);
};
const POCA: V3 = noDegrau(89, X_MAE, 0.012); // onde a Mãe estava quando sumiu (Davi no 90)

/** Os Molhados na escada: degrau da primeira fileira (sempre a mesma pose; só mudam de lugar fora do quadro). */
const nMolhados = (t: number) => {
  if (t < S1[1]) return -8; // param no pé da escada (mudam no fim da subida, enquanto ele ainda olha para cima)
  if (t < m(37.0)) return 20; // ~20 degraus abaixo
  if (t < S2[1]) return 31; // 14: dez degraus mais perto (mudam enquanto ele olha para cima)
  if (t < m(51.6)) return 80; // 16: subiram junto, enquanto ele olhava a Mãe
  if (t < S3[1]) return 81; // 18: um degrau mais perto
  if (t < CHEGA + 0.3) return 165; // patamar: lá embaixo, no breu
  return 293; // topo: logo atrás, ~1,3 m (aparecem quando ele vira para trás)
};

// ---------- câmera ----------
type Alvo = V3 | ((t: number, pos: V3) => V3);
/** Direção a partir do olho: yaw positivo = esquerda (0 = −z), pitch positivo = para cima (graus). */
const dir = (yaw: number, pitch: number): Alvo => (_t, p) => {
  const y = (yaw * Math.PI) / 180, q = (pitch * Math.PI) / 180;
  return [p[0] - 4 * Math.sin(y) * Math.cos(q), p[1] + 4 * Math.sin(q), p[2] - 4 * Math.cos(y) * Math.cos(q)];
};
const rostoBento: Alvo = (t) => somar(posBento(t), [0, 0.95, 0]);
const maoBento: Alvo = (t) => somar(posBento(t), [0.1, 0.5, 0.05]);
const rostoMae: Alvo = (t) => somar(posMae(t) ?? noDegrau(89, X_MAE), [0, 1.5, 0]);
const PREFEITO: V3 = [ESCADA_X + 0.2, Y_TOPO, Z_PORTAO - 1.5]; // atrás do portão, a ~3 m: nada de rosto colado na lente
const A = {
  mao_bento: [0.15, 0.7, -1.3] as V3, escada_pe: [-6, 1.2, -4] as V3, fileiras: [0.5, 1.2, 6.5] as V3,
  placa_300: [ESCADA_X + 1.0, 1.0, -2.6] as V3, topo_longe: [ESCADA_X, 22, -48] as V3, escada_sobe: [ESCADA_X, 2.6, -8] as V3,
  degraus_baixo: dir(180, -26), degraus_cima: dir(0, 25), escada_breu: dir(180, -30), poca: POCA,
  placa_200: [ESCADA_X + 1.5, yDegrau(200) + 1.5, zDegrau(200) - 1.1] as V3,
  portao: [ESCADA_X, Y_TOPO + 1.3, Z_PORTAO] as V3, prefeito: somar(PREFEITO, [0, 1.62, 0]),
  sobe_frente: dir(0, 8), cidade_esq: [ESCADA_X - 4.5, Y_TOPO + 3.4, Z_PORTAO - 9] as V3, cidade_dir: [ESCADA_X + 4.5, Y_TOPO + 3.4, Z_PORTAO - 9] as V3,
};
type Passo = { t: number; alvo: Alvo; dur?: number; real?: boolean };
const PASSOS: Passo[] = [
  { t: 0, alvo: A.mao_bento }, // 01
  { t: 2.0, alvo: A.escada_pe, dur: 0.3 }, // 02 virada rápida à esquerda
  { t: 4.2, alvo: A.fileiras, dur: 0.4 }, // 03 olhada para trás, correndo
  { t: 9.2, alvo: maoBento, dur: 0.4 }, // 05 a mão do Bento
  { t: 13.7, alvo: rostoBento, dur: 0.3 }, // 06
  { t: 15.8, alvo: A.placa_300, dur: 0.3 }, // 07 a placa
  { t: 16.5, alvo: A.topo_longe, dur: 0.4 }, // e sobe para o topo
  { t: 21.2, alvo: rostoMae, dur: 0.4 }, // 09
  { t: 23.9, alvo: A.escada_sobe, dur: 0.3 }, // 10
  { t: 25.0, alvo: A.fileiras, dur: 0.4 }, // os Molhados parados a ~8 m
  { t: 26.4, alvo: rostoMae, dur: 0.4 }, // volta para a Mãe
  { t: 29.2, alvo: A.degraus_baixo, dur: 0.45 }, // 11 de costas para a subida
  { t: 36.95, alvo: A.sobe_frente, dur: 0.3, real: true }, // vira de frente e corre escada acima
  { t: 38.5, alvo: A.degraus_baixo, dur: 0.4, real: true }, // 12 de costas de novo: os Molhados ~20 degraus abaixo
  { t: 36.2, alvo: A.degraus_cima, dur: 0.4 }, // 13 escorrega: olha para cima
  { t: 38.3, alvo: A.degraus_baixo, dur: 0.3 }, // 14
  { t: 40.4, alvo: rostoMae, dur: 0.3 }, // 15
  { t: 42.8, alvo: A.degraus_baixo, dur: 0.3 }, // 16
  { t: 46.4, alvo: (t) => noDegrau(89, X_MAE, 1.2), dur: 0.3 }, // 17 o degrau vazio
  { t: 47.6, alvo: A.poca, dur: 0.5 }, // desce para a poça
  { t: 49.0, alvo: dir(195, -30), dur: 0.8 }, // a lanterna procura escada abaixo
  { t: 51.2, alvo: rostoBento, dur: 0.4 }, // 18
  { t: 52.6, alvo: A.degraus_baixo, dur: 0.4 },
  { t: 53.8, alvo: A.sobe_frente, dur: 0.3, real: true }, // vira e corre até o patamar
  { t: 55.45, alvo: A.placa_200, dur: 0.45, real: true }, // 19 a placa DEGRAU 200
  { t: 56.6, alvo: A.degraus_baixo, dur: 0.45, real: true },
  { t: 58.0, alvo: rostoBento, dur: 0.4 }, // 20
  { t: 64.3, alvo: A.escada_breu, dur: 0.4 }, // 21
  { t: 69.6, alvo: rostoBento, dur: 0.4 }, // 22
  { t: 74.1, alvo: A.escada_breu, dur: 0.4 }, // 23
  { t: 76.8, alvo: A.sobe_frente, dur: 0.4 }, // 24 puxa o Bento escada acima, correndo
  { t: 79.0, alvo: A.cidade_esq, dur: 0.6, real: true }, // 25 chega: a Cidade de Cima inteira, da esquerda…
  { t: 79.9, alvo: A.cidade_dir, dur: 1.5, real: true }, // …para a direita, devagar (faixa, lanternas, chafariz, moradores)
  { t: 82.6, alvo: A.prefeito, dur: 0.5 }, // 26
  { t: 85.1, alvo: rostoBento, dur: 0.3 }, // 27
  { t: 85.5, alvo: A.prefeito, dur: 0.3 },
  { t: 90.2, alvo: dir(170, -42), dur: 0.6 }, // 29 para trás e para baixo, virando pela esquerda (lado aberto, passa pelo Bento)
  { t: 93.0, alvo: (t) => somar(posBento(t), [0, 0.55, 0]), dur: 0.3 }, // mira no peito: o rosto fica acima da legenda
];
const CHEIOS = PASSOS.map((p) => ({ ...p, t: p.real ? p.t : m(p.t), dur: p.dur ?? 0.35 })).sort((a, b) => a.t - b.t);
const ponto = (a: Alvo, t: number, pos: V3) => (typeof a === "function" ? a(t, pos) : a);
const angulos = (pos: V3, alvo: V3) => {
  const dx = alvo[0] - pos[0], dy = alvo[1] - pos[1], dz = alvo[2] - pos[2];
  return [Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz))];
};
const em = (t: number, a: number, b: number) => t >= m(a) && t < m(b);
/** Trechos de tensão (decupagem): pulso visual e tremor. */
export const PULSO: [number, number][] = [[0, 9], [38, 41], [46, 54], [80, 93.6]];
const correndo = (t: number) => (t > CORRIDA.ini && t < CORRIDA.fim ? Math.min(1, (t - CORRIDA.ini) * 4, (CORRIDA.fim - t) * 4) : 0);

export const camera = (t: number) => {
  let i = 0;
  while (i + 1 < CHEIOS.length && CHEIOS[i + 1].t <= t) i++;
  const p = CHEIOS[i], a = i > 0 ? CHEIOS[i - 1] : p;
  const pos = posBase(t), x = entre(t, p.t, p.t + p.dur);
  const p0 = posBase(p.t);
  const [y0, q0] = angulos(p0, ponto(a.alvo, p.t, p0)), [y1, q1] = angulos(pos, ponto(p.alvo, t, pos));
  let dy = y1 - y0;
  dy = (((dy + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; // caminho mais curto
  let yaw = y0 + dy * x, pitch = lerp(q0, q1, x), roll = 0;
  // respiração (ofegante na corrida e na subida)
  const ofego = t < m(13.7) || (t > VIRA_ESCADA && t < NO_PATAMAR) || t > S4[0] ? 1 : 0.4;
  pitch += 0.01 * Math.sin(t * 2 * Math.PI * (0.3 + 0.5 * ofego));
  pos[1] += 0.008 * Math.sin(t * 2 * Math.PI * (0.3 + 0.5 * ofego));
  // corrida: balanço
  const c = correndo(t);
  pos[1] -= c * 0.05 * Math.abs(Math.sin(t * Math.PI * 2.8));
  roll += c * 0.025 * Math.sin(t * Math.PI * 2.8);
  yaw += c * 0.015 * Math.sin(t * Math.PI * 2.8);
  // tranco de cada degrau (um afundar curto no meio do passo)
  const n = nDavi(t), meio = n % 1, sb = subindo(t);
  if (t >= VIRA_ESCADA && meio > 0.01 && sb === 0) pos[1] -= 0.05 * Math.sin(Math.PI * meio);
  // subida acelerada: balanço de corrida (3 passadas por segundo)
  pos[1] -= sb * 0.06 * Math.abs(Math.sin(t * Math.PI * 3));
  roll += sb * 0.03 * Math.sin(t * Math.PI * 3);
  pitch -= sb * 0.03 * Math.abs(Math.sin(t * Math.PI * 3));
  // 01 puxão; 04 recua e cambaleia; 13 escorrega; 14 cambaleia; 19 o ombro bate na parede
  const choque = (t0: number, forca: number, d = 0.9) => (t >= m(t0) ? forca * Math.exp(-(t - m(t0)) * 5) * Math.sin((t - m(t0)) * 18) * (t - m(t0) < d ? 1 : 0) : 0);
  roll += choque(1.0, 0.04) + choque(6.8, 0.05, 1.6) + choque(36.1, 0.12) + choque(38.3, 0.07, 1.2);
  pos[1] -= Math.max(0, choque(36.1, 0.12)) * 1.2;
  // medo: tremor nos trechos de tensão
  const medo = PULSO.some(([a0, b0]) => em(t, a0, b0)) ? 1 : 0.3;
  yaw += medo * 0.005 * Math.sin(t * 61);
  pitch += medo * 0.004 * Math.sin(t * 53);
  return { onde: ondeEm(t), pos, yaw, pitch, roll };
};
/** Para onde a cabeça aponta (a lanterna vai junto). */
export const frente = (c: ReturnType<typeof camera>): V3 => [
  c.pos[0] - 6 * Math.sin(c.yaw) * Math.cos(c.pitch), c.pos[1] + 6 * Math.sin(c.pitch), c.pos[2] - 6 * Math.cos(c.yaw) * Math.cos(c.pitch),
];

// ---------- objetos de mão ----------
/** Celular do Davi com a lanterna acesa (a luz é a Lanterna, presa à câmera); a tela virada para ele, apagada. */
const CelularDavi = () => (
  <group position={[0, 0.06, 0.03]} rotation={[-0.25, 0, 0]}>
    <Caixa p={[0, 0, 0]} s={[0.076, 0.156, 0.012]} cor="#1A2228" />
    <mesh position={[0, 0, 0.0065]}><planeGeometry args={[0.068, 0.142]} /><meshBasicMaterial color="#141C26" toneMapped={false} /></mesh>
    <mesh position={[0, 0.05, 0.0066]}><planeGeometry args={[0.04, 0.012]} /><meshBasicMaterial color="#3A4A5A" toneMapped={false} /></mesh>
  </group>
);
/** Celular da Mãe na mão dela: a tela branca acesa e um pouco de luz branca nos degraus. */
const CelularMae = ({ acesa }: { acesa: number }) => (
  <group position={[0, -0.02, 0.04]} rotation={[0.3, 0, 0]}>
    <Caixa p={[0, 0, 0]} s={[0.07, 0.14, 0.012]} cor="#22262A" />
    <mesh position={[0, 0, 0.0065]}><planeGeometry args={[0.062, 0.128]} /><meshBasicMaterial color={new THREE.Color(0.1 + 0.85 * acesa, 0.1 + 0.85 * acesa, 0.1 + 0.85 * acesa)} toneMapped={false} /></mesh>
    {acesa > 0 && <pointLight position={[0, 0, 0.12]} intensity={1.4 * acesa} color="#F2F4F8" distance={3} decay={2} />}
  </group>
);

// ---------- mãos do POV (coordenadas de câmera) ----------
export const MaosPOV = ({ t }: { t: number }) => {
  // a mão direita sempre com o celular e a lanterna, na borda de baixo à direita; treme no medo
  const tr = PULSO.some(([a, b]) => em(t, a, b)) ? 0.006 * Math.sin(t * 47) : 0;
  const ergue = entre(t, m(61.5), m(62.0)) * (1 - entre(t, m(64.3), m(64.7))); // 20: a lanterna sobe ao rosto do Bento
  const dir_ = <BracoPOV lado={-1} mao={[0.17 + tr, lerp(-0.29, -0.2, ergue), -0.42]} dedos={[0, 1, -0.25]} fecha={0.5} objeto={<group scale={[-1, 1, 1]}><CelularDavi /></group>} />;
  let esq: React.ReactNode = null;
  if (t < m(2.0)) { // 01: agarra a capa e puxa
    const vai = entre(t, m(0.2), m(0.7)), puxa = entre(t, m(1.0), m(1.4));
    esq = <BracoPOV lado={1} mao={[lerp(-0.26, -0.05, vai) - 0.08 * puxa, lerp(-0.4, -0.17, vai) - 0.06 * puxa, lerp(-0.38, -0.46, vai) + 0.1 * puxa]} dedos={[0.2, 0.3, -1]} fecha={lerp(0.1, 0.85, entre(t, m(0.7), m(0.9)))} />;
  } else if (t < m(4.2) || em(t, 9.2, 9.6)) // 02: puxa o Bento pela capa (05: solta)
    esq = <BracoPOV lado={1} mao={[-0.16, -0.27 + 0.012 * Math.sin(t * Math.PI * 2.8), -0.44]} dedos={[0.1, -0.2, -1]} fecha={t < m(4.2) ? 0.85 : 0.1} />;
  else if (em(t, 36.4, 38.3)) { // 13: bate na parede de pedra para não cair
    const x = entre(t, m(36.4), m(36.6));
    esq = <BracoPOV lado={1} mao={[lerp(-0.3, -0.22, x), lerp(-0.35, -0.08, x), -0.38]} dedos={[0.5, 0.8, -0.3]} fecha={0} />;
  } else if (em(t, 51.4, 52.6)) // 18: segura a mão do Bento
    esq = <BracoPOV lado={1} mao={[-0.17, -0.27, -0.45]} dedos={[0.3, -0.4, -1]} fecha={0.6} />;
  else if (t >= m(77.0) && t < CHEGA) // 24: puxa a capa escada acima, até lá em cima
    esq = <BracoPOV lado={1} mao={[-0.2, -0.3 + 0.01 * Math.sin(t * 9), -0.4]} dedos={[0.2, -0.3, -1]} fecha={0.85} />;
  else if (em(t, 82.8, 90.2)) { // 26–28: agarra a grade do portão; sacode em 28
    const s = em(t, 88.3, 90.2) ? 0.02 * Math.sin(t * 38) : 0;
    esq = <BracoPOV lado={1} mao={[-0.2 + s, -0.2 + 0.6 * s, -0.46]} dedos={[0.1, 1, -0.2]} fecha={0.75} />;
  }
  // luz fraca só nas mãos (a lanterna sai à frente delas)
  return <><pointLight position={[0, -0.05, -0.15]} intensity={0.9} distance={0.9} decay={2} color="#E8D9A8" />{dir_}{esq}</>;
};

/** A lanterna do celular: cone amarelo doentio com sombra, saindo da mão direita (abaixo e à direita do olho). */
export const Lanterna = ({ pos, alvo, forca = 1 }: { pos: V3; alvo: V3; forca?: number }) => {
  const alvoObj = useMemo(() => new THREE.Object3D(), []);
  alvoObj.position.set(...alvo); alvoObj.updateMatrixWorld();
  const d = new THREE.Vector3(...alvo).sub(new THREE.Vector3(...pos)).normalize();
  const lado = new THREE.Vector3(-d.z, 0, d.x).normalize();
  const p = new THREE.Vector3(...pos).addScaledVector(d, 0.55).addScaledVector(lado, 0.15).add(new THREE.Vector3(0, -0.22, 0)); // à frente da mão: a mão não faz sombra no cone
  return <>
    <primitive object={alvoObj} />
    <spotLight position={p.toArray()} target={alvoObj} intensity={12 * forca} color="#F2D46B" angle={0.42} penumbra={0.55} decay={1.1} distance={22}
      castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-camera-near={0.2} shadow-camera-far={25} />
  </>;
};

// ---------- personagens ----------
type Estado = { p: V3; ry: number; bracoD?: [number, number]; bracoE?: [number, number]; cabeca?: V3; olhos?: "normal" | "arregalado" | "fechado"; anda?: number; maoD?: React.ReactNode };
const Ator = ({ tipo, e, t, fala }: { tipo: Tipo; e: Estado | null; t: number; fala?: string }) => {
  if (!e) return null;
  const passo = (e.anda ?? 0) * Math.sin(t * 2 * Math.PI * 1.8);
  const bd = e.bracoD ?? [0.05, 0.08], be = e.bracoE ?? [0.05, 0.08];
  return <Personagem tipo={tipo} p={[e.p[0], e.p[1] + 0.015 * Math.abs(passo), e.p[2]]} ry={e.ry} olhos={e.olhos} cabeca={e.cabeca} boca={boca(fala ?? tipo, t)}
    maoD={e.maoD} bracoD={[bd[0] + 0.3 * passo, bd[1]]} bracoE={[be[0] - 0.3 * passo, be[1]]} />;
};

const estadoBento = (t: number): Estado => {
  const p = posBento(t), cam = posBase(t);
  if (t < m(1.0)) return { p, ry: 0.3, bracoD: [0.6, 0.1], olhos: "arregalado" }; // 01 de mão dada com o Molhado
  if (t < CORRIDA.ini) return { p, ry: virar(p, cam), olhos: "arregalado", bracoD: [0.2, 0.1] };
  if (t < m(12.6)) return em(t, 9.4, 12.6) ? { p, ry: virar(p, cam), anda: 0.8, olhos: "arregalado", bracoE: [1.25, -0.2], bracoD: [1.25, 0.2] } // 05 vira e mostra as mãos
    : { p, ry: virar(p, PE) + 0.1, anda: 1.4, olhos: "arregalado", bracoE: [0.2, 0.1] };
  if (t < plano(7).ini + 0.4) return { p, ry: virar(p, cam), olhos: "arregalado", bracoE: [0.3, 0.1], cabeca: [0, 0, em(t, 13.7, 15.8) ? 0.3 : 0] }; // 06 aperta a orelha
  if (t < VIRA_ESCADA) return { p, ry: Math.PI, anda: em(t, 26.9, 29.0) ? 1 : 0, olhos: "arregalado" };
  if (t < NO_PATAMAR) return { p, ry: em(t, 51.2, 52.8) ? virar(p, cam) : subindo(t) > 0 ? Math.PI : 0, olhos: "arregalado", bracoD: [0.4, 0.2], anda: subindo(t) * 1.4 }; // de olho nos Molhados; 18 olha o Davi; corre junto
  if (t < S4[0]) { // patamar: tremendo; 20 ergue os olhos; 22 balança a cabeça com os dedos na boca
    const treme = 0.04 * Math.sin(t * 23), nao = em(t, 69.6, 74.1) ? 0.35 * Math.sin((t - m(69.6)) * 3.2) : 0;
    const ergue = em(t, 60.4, 64.3) ? -0.25 : 0.2;
    return { p, ry: virar(p, cam) + treme * 0.5, olhos: "arregalado", cabeca: [ergue, nao, treme], bracoD: em(t, 69.6, 74.1) ? [2.2, -0.35] : [0.5, 0.25], anda: em(t, 77.2, 79.6) ? 1 : 0 };
  }
  if (t < CHEGA) return { p, ry: Math.PI, olhos: "arregalado", anda: 1.4, bracoD: [0.5, 0.2] }; // subindo puxado pela capa
  return { p, ry: em(t, 89.8, 93.6) ? virar(p, cam) : Math.PI, olhos: "arregalado", cabeca: [em(t, 89.8, 93.6) ? 0.15 : 0, 0, 0], bracoD: [0.5, 0.2] }; // 29 chorando para a lente
};

const estadoMae = (t: number): Estado | null => {
  const p = posMae(t);
  if (!p) return null;
  const acesa = 1 - entre(t, m(45.2), m(45.25));
  return { p, ry: virar(p, posBase(t)), bracoD: [0.35, 0.05], anda: em(t, 26.9, 29.0) ? 1 : 0, maoD: <CelularMae acesa={acesa} /> };
};

/** As fileiras da praça: viradas para o horizonte; em 4,4 viram todas para o Davi (0,4 s) e ficam olhando. */
const Fileiras = ({ t }: { t: number }) => {
  const vira = entre(t, m(4.7), m(5.1)), cam = posBase(t), b = boca("molhados", t);
  return <>{[...Array(30)].map((_, i) => {
    const l = Math.floor(i / 6), c = i % 6, p: V3 = [-3 + c * 1.2 + (l % 2) * 0.4, 0, 4.5 + l * 1.3];
    return <Personagem key={i} tipo={(i * 7) % 3 === 0 ? "molhada" : "molhado"} p={p} ry={lerp(0, virar(p, cam), vira)} boca={b} cabeca={tique(t, i)} bracoD={[0.05, 0.06]} bracoE={[0.05, 0.06]} />;
  })}</>;
};
/** O Molhado que segurava a mão do Bento (01): solta em 1,2 e fica parado olhando. */
const MolhadoDaMao = ({ t }: { t: number }) => {
  const solta = entre(t, m(1.1), m(1.4)), p: V3 = [0.55, 0, -1.9];
  return <Personagem tipo="molhado" p={p} ry={lerp(-0.6, virar(p, posBase(t)), entre(t, m(4.7), m(5.1)))} bracoE={[lerp(0.9, 0.05, solta), lerp(0.2, 0.06, solta)]} bracoD={[0.05, 0.06]} boca={boca("molhados", t)} />;
};
/** Seis Molhados na escada, virados para cima, a primeira fileira no degrau n. */
/** Tique de Molhado: de vez em quando a cabeça dá um tranco seco de lado e volta (nunca todos juntos). */
const tique = (t: number, i: number): V3 => { const f = (t * 0.45 + i * 0.37) % 1; return [0, 0, f < 0.07 ? 0.35 * Math.sin(f * 90) : 0]; };
/** 14 e 29: os Molhados abrem os olhos, todo pretos. */
const olhosMolhados = (t: number) => (em(t, 38.3, 40.4) || t >= m(90.2) ? "vazio" : undefined);
const NaEscada = ({ n, t }: { n: number; t: number }) => (
  <>{[...Array(6)].map((_, i) => {
    const deg = n - Math.floor(i / 3) * 3, x = ESCADA_X - 0.9 + (i % 3) * 0.9, q = tique(t, i);
    return <Personagem key={i} tipo={i % 3 === 1 ? "molhada" : "molhado"} p={noDegrau(deg, x + 0.15 * Math.floor(i / 3))} ry={Math.PI} cabeca={[-0.25, 0, q[2]]} olhos={olhosMolhados(t)} bracoD={[0.05, 0.06]} bracoE={[0.05, 0.06]} />;
  })}</>
);
const Poca = () => (
  <group position={POCA}>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.32, 24]} /><meshBasicMaterial color="#0C1C19" transparent opacity={0.9} /></mesh>
    <mesh position={[0.08, 0.002, 0.05]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.14, 0.03]} /><meshBasicMaterial color="#8FE3C8" transparent opacity={0.35} toneMapped={false} /></mesh>
  </group>
);

const MORADORES: [Tipo, V3][] = (["moradora", "morador", "moradora", "morador", "moradora", "morador", "moradora", "morador"] as Tipo[]).map((tp, i) => [tp, [ESCADA_X - 4.3 + i * 1.25, Y_TOPO, Z_PORTAO - 3.0 - (i % 3) * 0.8]]);

// ---------- o mundo ----------
export const Mundo = ({ t }: { t: number }) => {
  const c = camera(t), onde = c.onde, n = Math.floor(nDavi(t));
  const janela: [number, number] = onde === "praca" ? [0, 60] : onde === "topo" ? [255, 300] : onde === "patamar" ? [160, 215] : [Math.max(0, n - 34), Math.min(300, n + 45)];
  const k = entre(n, 250, 290); // a luz e a névoa de cima vão chegando nos últimos degraus
  const cam = c.pos, nl = nMolhados(t);
  const lanterna = 1 - 0.15 * (PULSO.some(([a, b]) => em(t, a, b)) ? Math.abs(Math.sin(t * 9)) : 0);
  return (
    <>
      {k < 1 && <LuzBaixo k={1 - k} />}{k > 0 && <LuzCima k={k} />}
      <Ceu y={cam[1] - 1.6} /><Nevoa k={k} />
      <Lanterna pos={cam} alvo={frente(c)} forca={lanterna * (1 - 0.6 * k)} />
      {n < 280 && <PracaBaixo />}
      <Escada n0={janela[0]} n1={janela[1]} />
      <Topo /><Portao />
      {onde === "praca" && <><Fileiras t={t} /><MolhadoDaMao t={t} /></>}
      {t >= VIRA_ESCADA && <NaEscada n={nl} t={t} />}
      {em(t, 74.6, 75.6) && <Personagem tipo="molhado" p={noDegrau(186, ESCADA_X + 0.2)} ry={Math.PI} cabeca={[-0.3, 0, 0]} />}
      {t >= SUMIU && t < NO_PATAMAR && <Poca />}
      {onde === "topo" && <AguaSubindo nivel={lerp(yDegrau(282), yDegrau(289), entre(t, m(90.2), m(93.6)))} t={t} />}
      {t >= SAI_PATAMAR[0] && <>
        <Personagem tipo="prefeito" p={PREFEITO} ry={em(t, 85.1, 85.6) ? virar(PREFEITO, posBento(t)) : virar(PREFEITO, cam)} bracoD={[0.35, -0.05]} bracoE={[0.35, 0.05]} boca={boca("prefeito", t)} />
        {MORADORES.map(([tp, p], i) => <Personagem key={i} tipo={tp} p={p} ry={virar(p, cam)} bracoD={[0.08, 0.1]} bracoE={[0.08, 0.1]} />)}
      </>}
      {(onde === "praca" && em(t, 15.8, 21.2)) && <mesh position={[ESCADA_X + 0.6, Y_TOPO + 1.7, Z_PORTAO - 0.3]}><sphereGeometry args={[0.12, 10, 8]} /><meshBasicMaterial color="#FFE2A0" toneMapped={false} /></mesh>}
      {onde === "praca" && <Personagem tipo="prefeito" p={PREFEITO} ry={0} bracoD={[1.6, 0.1]} />}
      {onde === "praca" && [-4, -2.4, -0.8, 0.8, 2.4, 4, -3.2, 3.2].map((x, i) => <mesh key={i} position={[ESCADA_X + x, Y_TOPO + 2.6 + (i > 5 ? 2.2 : 0.4 * Math.sin(i)), Z_PORTAO - 3 - (i > 5 ? 6 : 0)]}>
        <sphereGeometry args={[1.0, 10, 8]} /><meshBasicMaterial color={i % 2 ? "#FFC46B" : "#FFE2A0"} toneMapped={false} /></mesh>)}
      <Ator tipo="bento" e={estadoBento(t)} t={t} />
      <Ator tipo="mae" e={estadoMae(t)} t={t} />
    </>
  );
};

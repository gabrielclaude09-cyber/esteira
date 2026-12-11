// Ep04 "A carta da Nina" – marcação de cena: câmera (trilha de posições + trilha de olhares), mãos do POV e estado de cada
// personagem. Os tempos da decupagem já são os reais (o mapa do tempos.json é a identidade). Sem corte até o cartão (95,0 s):
// começa deitado debaixo da cama (o quadro final da Parte 3), sai pelo vão, levanta, atravessa o corredor de estátuas e entra
// na sala pelo arco. A sala é a base fixa `sala` (Sala4.tsx) girada 90° para o arco cair na boca da sala do corredor.
// Planos 01–30; o cartão (31), as legendas e as pálpebras são do editor (src/Episodio4.tsx).
import React from "react";
import * as THREE from "three";
import { Brilho, Corredor, LuzCorredor, LuzVo, QuartoVo } from "../mundo/Casa";
import { CamaAlta, DebaixoCama, ExtrasVo, FaixaFria, Lata, LuzDebaixo, OLHO_CAMA } from "../mundo/QuartoVo3";
import { CARTA_GALHO, CartaGrande, CartaPequena, LuzSala4, OLHOS4, PORTA_FUNDOS, Sala4 } from "../mundo/Sala4";
import { Luz } from "../mundo/acabamento";
import { rnd, useCanvas } from "../mundo/pecas";
import { BracoPOV, Mao, Personagem } from "../mundo/Personagem";
import { ClaraoFrio } from "../Cenarios";
import { Celular } from "./ep02";
import { BracoNoel, bordaBarra } from "./ep03";
import { boca, entre, lerp } from "../tempo";

type V3 = [number, number, number];
const G = Math.PI / 180;
const FRIA = "#CFE9FF";
const lerp3 = (a: V3, b: V3, x: number) => [0, 1, 2].map((j) => lerp(a[j], b[j], x)) as V3;

// ---------- a sala encaixada no corredor ----------
/** A sala (coordenadas da base) vai para o mundo girada 90°: o arco (2,4; 0; 3,0) cai na boca da sala do corredor (x −0,615, z −7,2). */
const SALA_P: V3 = [-3.615, 0, -4.8];
export const S = (p: V3): V3 => [p[2] + SALA_P[0], p[1], -p[0] + SALA_P[2]];
/** Direção [yaw, pitch] em graus medida na sala (yaw 0 = −z da sala) → no mundo. */
const SD = (yaw: number, pitch: number): [number, number] => [yaw + 90, pitch];
const ESCONDIDO: V3 = [OLHOS4.atras_sofa[0], OLHOS4.atras_sofa[1], 2.93]; // agachado atrás do sofá, as costas na parede (a carta aberta não entra no encosto)
const ESPIA: V3 = [1.1, 1.28, 2.8]; // ajoelhado na ponta direita do sofá: vê a vela por cima do encosto e a porta dos fundos pela sala de jantar
const NINA_SOFA: V3 = [-0.45, 0, 2.8];
/** A chama de verdade da vela do presépio (o Presepio gira 90°: a vela fica em z −1,4). */
const VELA: V3 = [-2.63, 1.235, -1.4];

// ---------- câmera ----------
type Olhar = V3 | [number, number];
const NOEL_ROSTO: V3 = [1.2, 0.2, -1.2];
const ALVO: Record<string, Olhar> = {
  rosto_noel: NOEL_ROSTO, vao: [0, -2], botas: [14, -2], porta_baixo: [24, -2], nina: [-82, 8], estrado: [-50, 52], estrado_meio: [-20, 58],
  celular: [14, -16], estrado_perto: [-5, 62],
  porta: [0.0, 1.4, -2.8], corredor_fim: [0, 1.25, -8.6], ajudante_3: [0.36, 0.95, -6.2], dentro_sala: S([-1.0, 1.1, 0.7]),
  porta_fundos: S(PORTA_FUNDOS), arvore: S([-2.45, 1.05, 0.5]), carta_galho: S(CARTA_GALHO),
  vela: S(VELA), porta_frente: S([0.4, 1.25, -2.5]),
  forro_mae: S([0.6, 2.7, 0.7]), forro_vo: S([-1.2, 2.7, 0.9]), nina_sofa: S([NINA_SOFA[0], 0.68, NINA_SOFA[2]]),
  carta_mao: SD(10, -40), recua: SD(105, -28),
};
/** Trilha do corpo: [t, posição, suave?]. Entre dois pontos o corpo anda em linha reta (suave = acelera e freia). */
const OLHO = OLHO_CAMA, APOIADO: V3 = [1.12, 0.25, -0.32], ARRASTA: V3 = [1.12, 0.2, -0.42], OLHO2: V3 = [1.12, 0.13, -0.42];
const ALCANCE = S([-1.5, 1.5, 0.15]);
const TRILHA: [number, V3, boolean?][] = [
  [0, OLHO], [14.8, OLHO], [15.1, APOIADO, true], [18.3, APOIADO], [18.6, OLHO, true],
  [22.1, OLHO], [22.5, ARRASTA, true], [24.0, ARRASTA], [24.3, OLHO2, true],
  // 10: sai pelo vão, levanta, vai até a porta e a abre
  [26.4, OLHO2], [27.5, [1.12, 0.15, -1.15]], [28.3, [0.85, 1.58, -1.2], true], [28.6, [0.35, 1.6, -1.42]], [28.95, [0.15, 1.6, -1.55], true],
  // 11–12: o corredor de estátuas, andando devagar
  [29.3, [0.05, 1.6, -1.95]], [32.2, [0.0, 1.6, -4.45]], [34.8, [-0.05, 1.6, -6.35]],
  // 13: vira para o arco e entra na sala
  [35.6, [-0.45, 1.6, -7.05]], [36.2, S([2.35, 1.6, 2.4])], [37.0, S([2.2, 1.6, 1.75]), true],
  // 14–15: anda até a roda da árvore
  [38.6, S([2.2, 1.6, 1.75])], [44.3, ALCANCE, true],
  // 16: se estica por cima do gorro, pega a carta, recua de costas e agacha atrás do sofá
  [45.0, ALCANCE], [45.45, S([-1.7, 1.4, 0.18]), true], [45.9, ALCANCE, true],
  [46.5, S([-1.05, 1.35, 1.3])], [47.2, S([-1.1, 1.0, 2.75])], [47.9, S(ESCONDIDO), true],
  // 25: ajoelha na ponta do sofá para espiar
  [77.8, S(ESCONDIDO)], [78.3, S(ESPIA), true], [80.6, S(ESPIA)], [84.5, S([1.12, 1.24, 2.78]), true],
];
const posEm = (t: number): V3 => {
  let i = 0;
  while (i + 1 < TRILHA.length && TRILHA[i + 1][0] <= t) i++;
  if (i + 1 >= TRILHA.length) return [...TRILHA[i][1]] as V3;
  const [t0, a] = TRILHA[i], [t1, b, suave] = TRILHA[i + 1];
  const x = suave ? entre(t, t0, t1) : Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
  return lerp3(a, b, x);
};
/** Trilha da cabeça: [t, alvo, duração da virada]. Alvo ponto = a cabeça fica presa nele enquanto o corpo anda. */
const OLHARES: [number, string | Olhar, number?][] = [
  [0, "rosto_noel"], [5.3, "botas", 0.5], [6.2, "porta_baixo", 0.6],
  [7.8, "nina", 0.4], [9.6, "estrado", 0.3], [12.2, "estrado_meio", 0.4], [14.8, "celular", 0.3], [18.3, "estrado_meio", 0.3],
  [22.1, "estrado_perto", 0.3], [24.0, "nina", 0.4],
  [26.4, "vao", 0.3], [27.6, "porta", 0.6], [29.0, "corredor_fim", 0.5],
  [29.7, "ajudante_3", 0.35], [32.2, "corredor_fim", 0.3], [35.1, "dentro_sala", 0.7],
  [36.5, "porta_fundos", 0.5], [37.8, "arvore", 0.4], [41.9, "carta_galho", 0.4],
  [45.9, "recua", 0.4], [47.0, "carta_mao", 0.5], [48.9, "nina_sofa", 0.3], [52.3, "carta_mao", 0.3],
  [54.3, "forro_mae", 0.4], [58.9, "forro_vo", 0.4], [63.0, "forro_mae", 0.3], [67.5, "carta_mao", 0.4], [70.6, "forro_mae", 0.4],
  [77.8, "porta_frente", 0.4], [85.0, "vela", 0.3], [88.8, "porta_fundos", 0.4], [90.5, "vela", 0.4], [92.6, "porta_fundos", 0.4],
];
const dirDe = (o: string | Olhar, pos: V3): [number, number] => {
  const a = typeof o === "string" ? ALVO[o] : o;
  if (a.length === 2) return a as [number, number];
  const dx = a[0] - pos[0], dy = a[1] - pos[1], dz = a[2] - pos[2];
  return [Math.atan2(-dx, -dz) / G, Math.atan2(dy, Math.hypot(dx, dz)) / G];
};
/** Tremidas curtas: os passos sobre as telhas e o CEM. */
const TRANCOS = [18.2, 54.3, 58.9, 71.0, 72.7, 76.2];
const tranco = (t: number) => TRANCOS.reduce((s, h) => { const d = t - h; return d > 0 && d < 0.5 ? s + (h === 76.2 ? 2.2 : 1) * Math.exp(-d * 8) * Math.sin(d * 70) : s; }, 0);

export const camera = (t: number) => {
  const pos = posEm(t);
  let i = 0;
  while (i + 1 < OLHARES.length && OLHARES[i + 1][0] <= t) i++;
  const [ti, oi, di = 0.35] = OLHARES[i], x = entre(t, ti, ti + di);
  const b = dirDe(oi, pos), a = i > 0 ? dirDe(OLHARES[i - 1][1], pos) : b;
  let dy = b[0] - a[0];
  dy = ((dy + 180) % 360 + 360) % 360 - 180; // caminho mais curto
  let yaw = (a[0] + dy * x) * G, pitch = lerp(a[1], b[1], x) * G, roll = 0;
  // deslizando para fora do vão: o corpo de lado; levantando: a cabeça vem por último
  roll += 6 * G * Math.sin(Math.PI * entre(t, 26.5, 27.6));
  // andar: balanço na altura e um leve vaivém lateral
  const p0 = posEm(t - 0.1), vel = Math.hypot(pos[0] - p0[0], pos[2] - p0[2]) / 0.1, anda = Math.min(1, vel / 0.5) * (pos[1] > 1.2 ? 1 : 0);
  pos[1] += anda * 0.022 * Math.abs(Math.sin(t * Math.PI * 1.9));
  roll += anda * 0.8 * G * Math.sin(t * Math.PI * 1.9);
  // respiração curta e presa; tremor de medo nos trechos de tensão; trancos dos passos no telhado
  pitch += 0.006 * Math.sin(t * 2 * Math.PI * 0.45);
  pos[1] += (pos[1] < 0.5 ? 0.002 : 0.006) * Math.sin(t * 2 * Math.PI * 0.45);
  const medo = t < 2.3 || (t > 29.2 && t < 32.2) || (t > 70.6 && t < 95) ? 1 : 0;
  yaw += medo * 0.004 * Math.sin(t * 61);
  pitch += medo * 0.003 * Math.sin(t * 53) + 0.012 * tranco(t);
  // a fresta: os cílios tremem
  if (t > 85) { yaw += 0.003 * Math.sin(t * 23); pitch += 0.003 * Math.sin(t * 29); }
  return { pos, yaw, pitch, roll };
};
export type Cam = ReturnType<typeof camera>;
const naCamera = (c: Cam, w: V3): V3 => {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(c.pitch, c.yaw, c.roll, "YXZ")).invert();
  return new THREE.Vector3(...w).sub(new THREE.Vector3(...c.pos)).applyQuaternion(q).toArray() as V3;
};

// ---------- mãos do POV (coordenadas de câmera) ----------
const PELE = "#D9A584";
const mao = (lado: 1 | -1, p: V3, dedos: V3, fecha = 0.15, extra: Partial<React.ComponentProps<typeof BracoPOV>> = {}) =>
  <BracoPOV lado={lado} ombro={[-lado * 0.27, -0.2, 0.1]} mao={p} dedos={dedos} fecha={fecha} pele={PELE} fino={0.8} {...extra} />;
/** Em pé: ombro mais baixo (fora do quadro). */
const maoPe = (lado: 1 | -1, p: V3, dedos: V3, fecha = 0.15, extra: Partial<React.ComponentProps<typeof BracoPOV>> = {}) =>
  <BracoPOV lado={lado} ombro={[-lado * 0.3, -0.48, 0.1]} mao={p} dedos={dedos} fecha={fecha} pele={PELE} fino={0.85} {...extra} />;
/** Mãos espalmadas no taco: só os dedos entram pelos cantos de baixo. */
const TACO = (t: number, so?: 1 | -1, puxa = 0) => {
  const s = 0.006 * Math.sin(t * 43) * 0, e = puxa * 0.05 * Math.sin(t * 9), d = -puxa * 0.05 * Math.sin(t * 9);
  return <>{so !== -1 && mao(1, [-0.125 + s, -0.075, -0.34 + e], [0.7, -0.1, -0.8], 0.08)}{so !== 1 && mao(-1, [0.125, -0.075, -0.35 + d], [-0.7, -0.1, -0.8], 0.1)}</>;
};
const cel = (props: React.ComponentProps<typeof Celular>) => <group position={[0.055, 0.03, 0.012]} rotation={[0, 0, 0]}><Celular {...props} /></group>;
const fundo = (k: number) => k > 0 ? <mesh position={[0, 0, -0.75]}><planeGeometry args={[3, 3]} /><meshBasicMaterial color="#000" transparent opacity={0.6 * k} depthWrite={false} /></mesh> : null;
/** A mão da Nina (manga do vestido branco) entrando pela borda direita: segurando a do Léo ou apontando para cima. */
const MaoNina = ({ p, aponta = 0 }: { p: V3; aponta?: number }) => {
  const ombro: V3 = [0.42, -0.62, 0.05], d = new THREE.Vector3(p[0] - ombro[0], p[1] - ombro[1], p[2] - ombro[2]), L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const e = new THREE.Euler().setFromQuaternion(q);
  return <group>
    <group position={[(ombro[0] + p[0]) / 2, (ombro[1] + p[1]) / 2, (ombro[2] + p[2]) / 2]} rotation={[e.x, e.y, e.z]}>
      <mesh><cylinderGeometry args={[0.028, 0.034, L, 14]} /><meshToonMaterial color="#F4F1EA" /></mesh>
      <mesh position={[0, L / 2 - 0.02, 0]}><cylinderGeometry args={[0.03, 0.03, 0.025, 14]} /><meshToonMaterial color="#C8302C" /></mesh>
    </group>
    <group position={p} rotation={[e.x + Math.PI, e.y, e.z]}><Mao r={0.032} cor="#C99272" fecha={lerp(0.7, 0.15, aponta)} fino={0.9} /></group>
  </group>;
};
/** A lanterna do celular: acesa só para ler a carta e ver a Nina (16–18) e na carta tremendo (22). */
const lanterna = (t: number) => entre(t, 47.3, 47.4) * (1 - entre(t, 54.2, 54.4)) + entre(t, 67.5, 67.6) * (1 - entre(t, 70.5, 70.7));

export const MaosPOV = ({ t, c }: { t: number; c: Cam }) => {
  const lan = lanterna(t);
  const luzMao = lan > 0 ? <pointLight position={[-0.05, -0.02, 0.08]} intensity={0.45 * lan} color="#FFF2E0" decay={2} distance={2.4} /> : null;
  const olhaCima = c.pitch > 20 * G;
  // 01–03: as mãos espalmadas no taco, imóveis
  if (t < 7.8) return TACO(t);
  if (t < 9.6) { // 04: a Nina tira a mão do Léo da boca dela; a direita volta para o taco
    const sai = entre(t, 8.4, 9.1);
    return <>{TACO(t, 1)}{mao(-1, [lerp(0.33, 0.125, sai), lerp(-0.02, -0.075, sai), lerp(-0.5, -0.35, sai)], [lerp(-0.9, -0.7, sai), lerp(0.3, -0.1, sai), -0.5], lerp(0.35, 0.1, sai))}</>;
  }
  if (t >= 14.8 && t < 18.6) { // 06: o celular na esquerda: 23:25
    const sobe = entre(t, 14.9, 15.3) * (1 - entre(t, 18.2, 18.5));
    return mao(1, [lerp(-0.2, -0.05, sobe), lerp(-0.3, -0.1, sobe), -0.3], [0.1, 1, -0.2], 0.55, { objeto: cel({ grande: "23:25" }) });
  }
  if (t >= 26.4 && t < 27.6) return TACO(t, undefined, 1); // 10: puxa o corpo para fora pelo vão
  if (t < 27.6) return olhaCima || Math.abs(c.yaw / G + 82) < 25 ? null : TACO(t);
  // em pé daqui em diante. A esquerda leva o celular (tela apagada) quase sempre fora do quadro, embaixo.
  const celBaixo = maoPe(1, [-0.2, -0.33, -0.4], [0.1, 1, -0.2], 0.55, { objeto: cel({ grande: "23:27", acesa: 0.15 }) });
  if (t < 29.2) { // 10: a esquerda empurra a porta (o celular na palma); a direita vai para trás buscar a Nina
    const vai = entre(t, 28.45, 28.7) * (1 - entre(t, 28.9, 29.15));
    return <>{maoPe(1, [lerp(-0.2, -0.1, vai), lerp(-0.33, -0.1, vai), lerp(-0.4, -0.48, vai)], [0.1, 1, -0.4], 0.4, { objeto: cel({ grande: "23:27", acesa: 0.15 }) })}</>;
  }
  if (t < 41.8) { // 11–14: a direita segura a mão da Nina (ela vem atrás, à direita)
    const segura: V3 = [0.2, -0.3, -0.36];
    return <>{celBaixo}{maoPe(-1, segura, [0.5, -0.6, 0.2], 0.6)}<MaoNina p={[segura[0] + 0.05, segura[1] - 0.03, segura[2] + 0.04]} /></>;
  }
  if (t < 45.0) { // 15: a Nina solta e aponta a carta, entrando pela borda direita
    const sobe = entre(t, 41.9, 42.5);
    return <>{maoPe(-1, [0.2, -0.36, -0.38], [0.2, -0.2, -1], 0.3)}<MaoNina p={[lerp(0.3, 0.13, sobe), lerp(-0.38, -0.1, sobe), lerp(-0.3, -0.33, sobe)]} aponta={sobe} /></>;
  }
  if (t < 45.9) { // 16: a direita passa por cima do gorro e pega a carta no galho
    const alvo = naCamera(c, CARTA_GALHO_W), vai = entre(t, 45.0, 45.45), volta = entre(t, 45.55, 45.9);
    const k = Math.min(1, 0.44 / Math.max(0.3, -alvo[2])), longe: V3 = [alvo[0] * k + 0.03, alvo[1] * k - 0.08, Math.max(alvo[2] * k, -0.46)];
    const p = lerp3(lerp3([0.2, -0.36, -0.38], longe, vai), [0.09, -0.2, -0.36], volta);
    return mao(-1, p, [lerp(-0.35, -0.2, volta), lerp(0.75, 0.6, volta), -0.55], lerp(0.08, 0.7, entre(t, 45.4, 45.5)), { objeto: t > 45.48 ? <CartaPequena p={[0, -0.05, 0.02]} r={[0.2, 0.3, 0.1]} w={0.1} /> : undefined });
  }
  if (t < 47.4) { // recuando: a carta dobrada na direita; a esquerda, com o celular, vem ajudar a desdobrar
    const junta = entre(t, 46.6, 47.1);
    return <>{mao(-1, [lerp(0.09, 0.07, junta), -0.2, -0.36], [-0.2, 0.6, -1], 0.7, { objeto: <CartaPequena p={[0, -0.05, 0.02]} r={[0.2, 0.3, 0.1]} w={0.1} /> })}
      {mao(1, [lerp(-0.2, -0.08, junta), lerp(-0.34, -0.2, junta), -0.36], [0.1, 1, -0.2], 0.55, { objeto: cel({ grande: "23:27", acesa: 0.15 }) })}</>;
  }
  // a carta aberta à frente (inserto): mãos nas bordas; o celular na esquerda é a lanterna
  const CARTA = (k: number, sobe: number, treme = 0) => {
    const tr = treme * 0.004 * Math.sin(t * 31);
    return <>{fundo(k)}{luzMao}
      <CartaGrande p={[tr, lerp(-0.22, -0.03, sobe), -0.27]} r={[-0.12, 0, 0.02]} w={0.16} />
      {mao(-1, [0.105, lerp(-0.34, -0.17, sobe), -0.27], [-0.35, 0.7, -0.5], 0.8)}
      {mao(1, [-0.125, lerp(-0.36, -0.27, sobe), -0.3], [0.4, 1, -0.2], 0.5, { objeto: cel({ grande: "", pequeno: "", acesa: 0.1 }) })}</>;
  };
  if (t < 48.9) return CARTA(entre(t, 47.4, 47.7), entre(t, 47.3, 47.6)); // 16
  if (t < 52.3) return <>{luzMao}</>; // 17: a carta baixa; virada para a Nina
  if (t < 54.4) return CARTA(entre(t, 52.3, 52.6), entre(t, 52.3, 52.6) * (1 - entre(t, 54.2, 54.4))); // 18
  if (t >= 67.5 && t < 70.7) return CARTA(0.5 * entre(t, 67.6, 67.9), entre(t, 67.5, 67.85) * (1 - entre(t, 70.5, 70.7)), 1); // 22: treme
  if (olhaCima) return <>{luzMao}</>;
  if (t < 85) // 25: a carta dobrada na direita, o celular apagado na esquerda, embaixo
    return <>{luzMao}{mao(-1, [0.15, -0.28, -0.36], [-0.2, 0.7, -1], 0.7, { objeto: <CartaPequena p={[0, -0.05, 0.02]} r={[0.2, 0.3, 0.1]} w={0.1} /> })}{mao(1, [-0.17, -0.3, -0.38], [0.1, 1, -0.2], 0.55, { objeto: cel({ grande: "23:31", acesa: 0.3 }) })}</>;
  // 27–30 (fresta): a carta na direita e o celular na esquerda à frente; em 29 a carta sobe na direção da vela
  const mostra = entre(t, 85.1, 85.5) * (1 - entre(t, 88.6, 88.9)), sobeVela = entre(t, 90.7, 91.4) * (1 - entre(t, 92.6, 93.0));
  return <>
    {mao(-1, [lerp(0.13, 0.05, sobeVela), lerp(-0.24, -0.1, sobeVela), -0.36], [-0.3, 0.8, -1], 0.7, { objeto: <CartaPequena p={[0, -0.06, 0.02]} r={[0.25, 0.4, 0.15]} w={0.11} /> })}
    {mao(1, [lerp(-0.2, -0.07, mostra), lerp(-0.32, -0.12, mostra), lerp(-0.38, -0.3, mostra)], [0.1, 1, -0.2], 0.55, { objeto: cel({ grande: "23:31", acesa: lerp(0.35, 1, mostra) }) })}</>;
};

// ---------- personagens ----------
const Ator = ({ tipo, p, ry = 0, anda = 0, t, ...r }: { tipo: "ajudante" | "vo" | "noel" | "nina"; p: V3; ry?: number; anda?: number; t: number } & Partial<Omit<React.ComponentProps<typeof Personagem>, "tipo" | "p">>) => {
  const passo = anda * Math.sin(t * 2 * Math.PI * 1.8);
  const bd = r.bracoD ?? [0.1, 0.1], be = r.bracoE ?? [0.1, 0.1];
  return <Personagem tipo={tipo} {...r} p={[p[0], p[1] + 0.02 * Math.abs(passo), p[2]]} ry={ry} boca={boca(tipo, t)} bracoD={[bd[0] + 0.3 * passo, bd[1]]} bracoE={[be[0] - 0.3 * passo, be[1]]} />;
};
const virar = (de: V3, para: V3) => Math.atan2(para[0] - de[0], para[2] - de[2]);

/** Quanto a barra do lado da porta está levantada (rad): a luva levanta de vez (0–0,4) e solta (5,2). */
const barra = (t: number) => t < 5.2 ? lerp(0.7, 1.35, entre(t, 0, 0.4)) : 0.12 * Math.exp(-4 * (t - 5.2)) * Math.cos(10 * (t - 5.2));
/** 01–02: o Noel deitado de lado no taco, o rosto na barra; a luva segurando a colcha. 03: levanta e sai (só as botas pelo vão). */
const Noel = ({ t }: { t: number }) => {
  if (t < 5.2) {
    const pisca = t > 3.0 && t < 3.3;
    const a = barra(t), m = bordaBarra(a);
    return <>
      <group position={NOEL_ROSTO} rotation={[0, 0, -Math.PI / 2]}>
        <Personagem tipo="noel" p={[0, -(2.35 - 0.22), 0]} olhos={pisca ? "fechado" : "normal"} halo={1.2} boca={boca("noel", t)} bracoD={[0.2, 0.1]} bracoE={[0.2, 0.1]} />
      </group>
      <BracoNoel p={[m[0] - 0.25, m[1] - 0.04, m[2] + 0.02]} r={[-1.15 + a * 0.6, 0, 0.05]} fecha={0.55} />
    </>;
  }
  if (t > 7.2) return null;
  const x = entre(t, 5.25, 7.1), p = lerp3([0.95, 0, -1.25], [0.05, 0, -2.35], x);
  return <Ator tipo="noel" t={t} p={p} ry={virar([0.95, 0, -1.25], [0.05, 0, -2.35])} anda={x > 0 && x < 1 ? 1 : 0} curva={0.3} />;
};
/** A Nina deitada debaixo da cama, à direita (a mesma da Parte 3), até sair pelo vão. */
const NINA_P: V3 = [2.0, 0.09, 0.61];
const NinaDeitada = ({ t }: { t: number }) => {
  if (t > 26.8) return null;
  const fundo = 0.02 * entre(t, 9.0, 9.6) * (1 - entre(t, 9.8, 10.6)); // respira fundo
  return (
    <group position={[NINA_P[0], NINA_P[1] + fundo, NINA_P[2]]} rotation={[0, Math.PI, 0]}>
      <group rotation={[Math.PI / 2 - 0.08, 0, 0]}>
        <Personagem tipo="nina" olhos="arregalado" cabeca={[-Math.PI / 2, Math.PI / 2 - 0.15, 0]} boca={boca("nina", t)} />
      </group>
    </group>
  );
};
/** A Nina em pé, atrás do Léo à direita (segue o caminho dele com meio segundo de atraso); atrás do sofá, ajoelhada à esquerda. */
const rumo = (t: number): [number, number] => {
  for (const dt of [0.4, 1, 2, 4]) { const a = posEm(t - dt), b = posEm(t), v = [b[0] - a[0], b[2] - a[2]], n = Math.hypot(v[0], v[1]); if (n > 0.15) return [v[0] / n, v[1] / n]; }
  return [0, -1];
};
const NinaAndando = ({ t }: { t: number }) => {
  if (t < 28.4) return null;
  const atras = posEm(t - 0.55), [dx, dz] = rumo(t), dir: V3 = [atras[0] - dz * 0.16, 0, atras[2] + dx * 0.16];
  const sofa = S(NINA_SOFA), k = entre(t, 47.4, 48.3);
  const p = lerp3(dir, sofa, k);
  const p0 = posEm(t - 0.65), anda = Math.hypot(atras[0] - p0[0], atras[2] - p0[2]) > 0.02 && k < 0.5 ? 1 : 0;
  const ry = k > 0.5 ? virar(sofa, S(ESCONDIDO)) : Math.atan2(dx, dz);
  const chora = t > 48.9 && t < 52.3, fechou = t > 79.6;
  return <>
    <Ator tipo="nina" t={t} p={p} ry={ry} anda={anda} pose={k > 0.5 ? "ajoelhado" : "em_pe"} olhos={fechou ? "fechado" : "arregalado"} cabeca={chora ? [0.18, 0, 0.05 * Math.sin(t * 8)] : [0, 0, 0]} bracoD={[0.3, 0.15]} bracoE={[0.3, 0.15]} />
    {chora && [-1, 1].map((l) => <Brilho key={l} p={[p[0] + Math.cos(ry) * l * 0.06 + Math.sin(ry) * 0.17, 0.66, p[2] - Math.sin(ry) * l * 0.06 + Math.cos(ry) * 0.17]} s={[0.01, 0.006, 0.01]} cor="#DDEBFA" opac={0.85} />)}
  </>;
};
/** Os ajudantes: dois andando pelo corredor na porta (03), param todos em 6,0; depois, as três estátuas viradas para a parede. */
const ESTATUAS: [number, number, 1 | -1][] = [[0.36, -4.0, 1], [-0.36, -5.0, -1], [0.36, -6.2, 1]];
const Ajudantes = ({ t }: { t: number }) => {
  if (t < 7.6) {
    const anda = t < 6.0 ? 1 : 0, s = Math.min(t, 6.0);
    return <>{[[0.3, -1.95], [-0.2, -2.3]].map(([x, z], i) => {
      const p: V3 = [x - (s - 5.2) * 0.35, 0, z - (s - 5.2) * 0.45];
      return <Ator key={i} tipo="ajudante" t={t} p={p} ry={virar([x, 0, z], [x - 0.35, 0, z - 0.45])} anda={anda} />;
    })}</>;
  }
  return <>{ESTATUAS.map(([x, z, lado], i) => {
    const vira = i === 2 ? entre(t, 29.7, 31.6) : 0;
    return <Personagem key={i} tipo="ajudante" p={[x, 0, z]} ry={lado * Math.PI / 2} cabeca={[0, 0.95 * vira, 0.04 * vira]} bracoE={[0, 0.08]} bracoD={[0, 0.08]} />;
  })}</>;
};
/** A sombra enorme na janela grande da sala, se abaixando (25). Silhueta escura logo atrás do vidro. */
const SombraJanela = ({ t }: { t: number }) => {
  const tx = useCanvas(256, 512, (c) => {
    c.clearRect(0, 0, 256, 512); c.fillStyle = "#04060C";
    c.beginPath(); c.ellipse(128, 380, 110, 170, 0, 0, Math.PI * 2); c.fill(); // corpo
    c.beginPath(); c.arc(128, 180, 62, 0, Math.PI * 2); c.fill(); // cabeça
    c.beginPath(); c.moveTo(64, 160); c.quadraticCurveTo(110, 40, 210, 60); c.lineTo(196, 90); c.quadraticCurveTo(150, 90, 192, 160); c.fill(); // gorro caído
    c.beginPath(); c.arc(214, 66, 16, 0, Math.PI * 2); c.fill(); // pompom
    c.beginPath(); c.moveTo(78, 210); c.quadraticCurveTo(128, 330, 178, 210); c.fill(); // barba
  }, "sombra-noel-janela");
  const k = entre(t, 78.0, 80.4);
  if (t < 77.6 || t > 80.7) return null;
  return <mesh position={S([2.1, lerp(1.75, 1.25, k), -2.62])} rotation={[0, Math.PI / 2, lerp(0, 0.25, k)]} userData={{ sem: true }}>
    <planeGeometry args={[1.4, 2.8]} /><meshBasicMaterial map={tx} transparent opacity={0.92 * entre(t, 77.6, 78.0)} depthWrite={false} />
  </mesh>;
};
/** Halo da chama da vela do presépio (lido de longe, por cima do encosto do sofá). */
const HaloVela = ({ k }: { k: number }) => {
  const tx = useCanvas(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, "rgba(255,220,150,1)"); g.addColorStop(0.25, "rgba(255,170,80,0.45)"); g.addColorStop(1, "rgba(255,140,60,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }, "halo-vela");
  return <sprite position={S([VELA[0] + 0.03, VELA[1], VELA[2]])} scale={[0.45 * k + 0.12, 0.45 * k + 0.12, 1]}><spriteMaterial map={tx} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>;
};
/** Poeira caindo: das ripas debaixo da cama e, na sala, do forro (dourada na luz do pisca-pisca). */
const Poeira = ({ t }: { t: number }) => {
  const cama = [12.2, 18.3].filter((a) => t > a && t < a + 3.5).pop();
  const forro = [54.3, 58.9, 70.6, 76.2].filter((a) => t > a && t < a + 4.0).pop();
  return <>
    {cama !== undefined && [...Array(40)].map((_, i) => { const d = t - cama, y = 0.42 - ((d * (0.12 + rnd(i) * 0.1) + rnd(i + 7) * 0.1) % 0.42);
      return <Brilho key={"c" + i} p={[0.75 + rnd(i + 3) * 0.75, y, -0.75 + rnd(i + 9) * 0.45]} s={[0.002, 0.002, 0.002]} cor="#E8E2D2" opac={0.7 * Math.min(1, 3.5 - d)} />; })}
    {forro !== undefined && [...Array(70)].map((_, i) => { const d = t - forro, y = 2.68 - ((d * (0.25 + rnd(i) * 0.25) + rnd(i + 7) * 0.4) % 2.2);
      return <Brilho key={"f" + i} p={S([-1.2 + rnd(i + 3) * 3.0, y, 0.9 + rnd(i + 9) * 1.6])} s={[0.012, 0.012, 0.012]} cor={i % 3 ? "#F2C97A" : "#FFE6B0"} opac={0.75 * Math.min(1, 4.0 - d)} />; })}
  </>;
};

// ---------- luz ----------
/** A luz gelada do Noel deitado (01–02), sumindo quando ele sai. */
const frio = (t: number) => 1.6 * (1 - entre(t, 5.2, 7.2));
const porta = (t: number) => {
  if (t < 7.0) return 1.35;
  if (t < 28.55) return lerp(1.35, 0.22, entre(t, 7.0, 7.6));
  return lerp(0.22, 1.45, entre(t, 28.55, 29.0));
};
const CARTA_GALHO_W = S(CARTA_GALHO);

// ---------- camada da Parte 4 no corredor e debaixo da cama (só acrescenta objetos) ----------
const Bx = ({ p, s, cor, r }: { p: V3; s: V3; cor: string; r?: V3 }) => <mesh position={p} rotation={r}><boxGeometry args={s} /><meshToonMaterial color={cor} /></mesh>;
const Cl = ({ p, r1, r2, h, cor, r }: { p: V3; r1: number; r2?: number; h: number; cor: string; r?: V3 }) => <mesh position={p} rotation={r}><cylinderGeometry args={[r1, r2 ?? r1, h, 14]} /><meshToonMaterial color={cor} /></mesh>;
const Esf = ({ p, r, cor, s = [1, 1, 1] }: { p: V3; r: number; cor: string; s?: V3 }) => <mesh position={p} scale={s.map((x) => x * r) as V3}><sphereGeometry args={[1, 14, 10]} /><meshToonMaterial color={cor} /></mesh>;
/** O corredor da Parte 4: cabideiro com casacos, sapateira, vaso, quadros, arandelas, varal de pisca-pisca no forro e a porta do quarto de hóspedes fechada com guirlanda no fundo. */
const ExtrasCorredor = ({ t }: { t: number }) => {
  const cores = ["#FF4A3A", "#FFC83A", "#3A8AFF", "#FF7AD0"];
  return <group>
    {/* porta de hóspedes fechada, guirlanda e capacho */}
    <Bx p={[0, 1.05, -8.57]} s={[0.86, 2.1, 0.04]} cor="#D8CCB0" />
    <Esf p={[0.32, 1.0, -8.53]} r={0.03} cor="#C8A24A" />
    <mesh position={[0, 1.55, -8.52]}><torusGeometry args={[0.18, 0.06, 10, 24]} /><meshToonMaterial color="#1E4A2A" /></mesh>
    {[0, 1, 2, 3, 4, 5].map((i) => <Esf key={i} p={[0.18 * Math.cos(i), 1.55 + 0.18 * Math.sin(i), -8.48]} r={0.025} cor={i % 2 ? "#C8302C" : "#D8A531"} />)}
    <Bx p={[0, 0.01, -8.3]} s={[0.6, 0.015, 0.35]} cor="#7A5A3A" />
    {/* cabideiro com dois casacos e um cachecol */}
    <group position={[-0.47, 0, -2.45]}>
      <Cl p={[0, 0.9, 0]} r1={0.02} h={1.8} cor="#4A2E1C" /><Cl p={[0, 0.02, 0]} r1={0.18} r2={0.2} h={0.04} cor="#4A2E1C" />
      <Cl p={[0.03, 1.3, 0.1]} r1={0.12} r2={0.17} h={0.75} cor="#2F4A6A" /><Cl p={[0.03, 1.35, -0.1]} r1={0.11} r2={0.15} h={0.65} cor="#6A2A2A" />
      <Bx p={[0.08, 1.45, 0]} s={[0.03, 0.5, 0.08]} cor="#D8A531" />
    </group>
    {/* sapateira com sapatos e o vaso de planta */}
    <group position={[0.45, 0, -2.7]}>
      <Bx p={[0, 0.25, 0]} s={[0.26, 0.5, 0.6]} cor="#5A3A24" />
      {[-0.18, 0, 0.18].map((z, i) => <Bx key={z} p={[-0.02, 0.54, z]} s={[0.1, 0.07, 0.15]} cor={["#2A2A2A", "#7A2A1E", "#E8E2D0"][i]} />)}
      {[-0.2, 0.05, 0.2].map((z, i) => <Bx key={"c" + z} p={[-0.16, 0.04, z]} s={[0.12, 0.06, 0.26]} cor={["#3A2A1E", "#1E3A5A", "#5A3A24"][i]} />)}
    </group>
    <group position={[0.42, 0, -3.35]}><Cl p={[0, 0.18, 0]} r1={0.12} r2={0.09} h={0.36} cor="#A8452F" />{[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[0.08 * Math.cos(i * 1.3), 0.55, 0.08 * Math.sin(i * 1.3)]} rotation={[0.4 * Math.cos(i * 1.3), 0, 0.4 * Math.sin(i * 1.3)]}><coneGeometry args={[0.07, 0.45, 6]} /><meshToonMaterial color="#2F6B3A" /></mesh>)}</group>
    {/* mais quadros e as arandelas apagadas */}
    {[[-0.59, -2.9, "#3A6FB0"], [-0.59, -4.5, "#B8322B"], [-0.59, -5.6, "#2F6B4F"], [0.59, -7.4, "#D9A441"]].map(([x, z, c], i) =>
      <group key={i} position={[x as number, 1.6 - (i % 2) * 0.12, z as number]} rotation={[0, (x as number) < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
        <Bx p={[0, 0, 0]} s={[0.26, 0.32, 0.02]} cor="#5A3A24" /><Bx p={[0, 0, 0.012]} s={[0.2, 0.26, 0.005]} cor="#E8DCC0" /><Esf p={[0, 0.02, 0.016]} r={0.05} s={[1, 1.2, 0.1]} cor={c as string} />
      </group>)}
    {[-3.1, -5.9].map((z) => [-0.57, 0.57].map((x) => <group key={`${x}${z}`} position={[x, 1.95, z]}><Cl p={[0, 0, 0]} r1={0.05} r2={0.08} h={0.14} cor="#EFE6D2" /><Bx p={[-Math.sign(x) * -0.02, -0.06, 0]} s={[0.03, 0.04, 0.03]} cor="#8A6A3A" /></group>))}
    {/* varal de pisca-pisca no alto da parede esquerda, piscando fraco */}
    {[...Array(22)].map((_, i) => { const z = -2.0 - i * 0.3, y = 2.42 - 0.06 * Math.abs(Math.sin(i * 1.57)), on = Math.sin(t * 4 + i * 1.3) > 0 ? 1 : 0.25;
      return <Brilho key={i} p={[-0.57, y, z]} s={[0.018, 0.018, 0.018]} cor={cores[i % 4]} opac={0.9 * on} />; })}
    {/* tomadas e o rodapé escuro */}
    {[-3.0, -6.6].map((z) => <Bx key={z} p={[0.589, 0.32, z]} s={[0.01, 0.1, 0.07]} cor="#F4F1E8" />)}
  </group>;
};
/** Debaixo da cama, preso nas ripas e no chão: teia, um envelope com fita, um chinelo e um carrinho velho. */
const ExtrasEstrado = () => <group>
  <Bx p={[1.08, 0.428, -0.53]} s={[0.16, 0.004, 0.11]} cor="#EDE6D6" r={[0, -0.4, 0]} />
  <Bx p={[1.08, 0.425, -0.53]} s={[0.05, 0.006, 0.13]} cor="#D8C890" r={[0, -0.4, 0]} />
  {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} position={[0.62, 0.38, -0.55]} rotation={[0, 0, (i * Math.PI) / 6]}><boxGeometry args={[0.22, 0.002, 0.002]} /><meshBasicMaterial color="#DCD8CC" transparent opacity={0.6} /></mesh>)}
  <mesh position={[0.62, 0.38, -0.55]}><torusGeometry args={[0.06, 0.001, 4, 20]} /><meshBasicMaterial color="#DCD8CC" transparent opacity={0.6} /></mesh>
  <Bx p={[1.7, 0.02, 0.35]} s={[0.1, 0.03, 0.25]} cor="#7A4A6A" r={[0, 0.5, 0]} />
  <group position={[1.85, 0.03, -0.3]} rotation={[0, 0.7, 0]}><Bx p={[0, 0.03, 0]} s={[0.14, 0.04, 0.07]} cor="#2F6FA8" />{[-0.05, 0.05].map((x) => [-0.04, 0.04].map((z) => <Cl key={`${x}${z}`} p={[x, 0.015, z]} r1={0.015} h={0.01} cor="#141012" r={[Math.PI / 2, 0, 0]} />))}</group>
</group>;

// ---------- mundo ----------
export const Mundo = ({ t }: { t: number }) => {
  const f = frio(t);
  const quarto = t < 31, corredor = t > 25 && t < 39.5, sala = t > 28;
  // o pisca-pisca: parado no silêncio (74,9–76,0); no CEM dá um tranco (apaga e volta)
  const pisca = t > 76.2 && t < 76.55 ? 0.05 : t > 74.9 && t < 76.2 ? 0.75 : 1;
  const tSala = t > 74.9 && t < 76.2 ? 74.9 : t;
  return (
    <>
      {quarto && <>
        <LuzVo t={t} velas={1 - 0.5 * Math.min(f, 1)} />
        {t < 27.8 && <LuzDebaixo />}
        <pointLight position={[1.6, 0.18, -0.23]} intensity={0.14} color="#FFD9A0" decay={2} distance={1.2} />
        <pointLight position={[1.12, 0.3, -0.5]} intensity={0.12} color="#FFC890" decay={2} distance={0.8} />
        {f > 0 && <>
          <Luz pos={[0.15, 0.5, -2.6]} alvo={[1.1, 0.0, -0.6]} intensidade={1.4 * f} cor={FRIA} angulo={0.55} />
          <pointLight position={[1.1, 0.25, -0.75]} intensity={0.3 * f} color={FRIA} decay={2} distance={0.9} />
          <FaixaFria p={[0.7, 0.006, -1.1]} ry={-0.45} s={[0.7, 1.4]} opac={0.45 * Math.min(f, 1.3)} />
          <ClaraoFrio p={[0.2, 0.15, -2.05]} w={1.2} h={0.6} opac={0.6 * Math.min(f, 1.2)} />
        </>}
        <QuartoVo t={t} parte3 aberta={porta(t)} fita={1} cadeira={0} vao={Math.min(f, 1)} />
        <CamaAlta levanta={[1, barra(t) + 0.55 * Math.sin(Math.PI * entre(t, 26.7, 27.5))]} />
        <ExtrasVo t={t} fita={1} />
        <DebaixoCama t={t} lata={false} />
        <ExtrasEstrado />
        <Lata p={[0.66, 0.165, -0.38]} ry={0.15} aberta={0} dentro={false} />
        <NinaDeitada t={t} />
        <Noel t={t} />
      </>}
      {corredor && <>
        <LuzCorredor t={t} />
        <pointLight position={[0, 1.9, -8.3]} intensity={1.4} color="#9FC4FF" decay={1.5} distance={6} />
      </>}
      {(quarto || corredor) && <><Corredor t={t} boca={false} /><ExtrasCorredor t={t} /></>}
      {(t > 5 || corredor) && <Ajudantes t={t} />}
      {sala && <>
        <group position={SALA_P} rotation={[0, Math.PI / 2, 0]}>
          <LuzSala4 t={tSala} pisca={pisca} />
          <Sala4 t={tSala} carta={t < 45.48} arcoAberto />
        </group>
        {/* soleira no arco (o vão de 1,5 cm entre o taco do corredor e o da sala) */}
        <mesh position={[-0.607, 0.006, -7.2]}><boxGeometry args={[0.03, 0.012, 1.15]} /><meshToonMaterial color="#4A2E1C" /></mesh>
        <HaloVela k={t > 85 ? 1 : 0.55} />
        {/* 19–24: o reflexo do pisca-pisca no forro, alternando, para o forro ler quando ele olha para cima */}
        {t > 54 && t < 78 && <pointLight position={S([0.3, 2.1, 1.6])} intensity={0.55 * pisca * (0.8 + 0.2 * Math.sin(t * 5))} color={Math.sin(t * 2.5) > 0 ? "#FF9A6A" : "#8AB0FF"} decay={1.6} distance={3.2} />}
        <SombraJanela t={t} />
        {/* 25: luz gelada por baixo da porta da frente quando a maçaneta gira; fica até o fim */}
        {t > 78.3 && <FaixaFria p={S([-1.6, 0.007, -2.15])} ry={Math.PI / 2} s={[0.9, 0.7]} opac={0.5 * entre(t, 78.3, 79.0)} />}
        {t > 78.3 && <pointLight position={S([-1.6, 0.15, -2.2])} intensity={0.8 * entre(t, 78.3, 79.0)} color={FRIA} decay={2} distance={2.2} />}
      </>}
      <Poeira t={t} />
      <NinaAndando t={t} />
    </>
  );
};

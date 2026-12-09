// Personagens 3D de "Noite Feliz". Um componente para todos; o visual de cada um sai de VISUAL[tipo].
// Convenção: o personagem olha para +z; a esquerda dele é +x. Medidas em metros.
// Corpo: k = (altura − 2·rc) / 1,48 → perna 0,78k · tronco 0,64k · pescoço 0,06k · cabeça 2·rc.
// Base (corpo, mãos, olhos, braço do POV) veio do Show de Calouros; trajes, rostos e cabelos são desta série.
import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { GRAD, rnd } from "./pecas";
import { PERFIL_ADULTO, Perfil, TECIDO, raio, tex, torno, useContorno, pontilhado } from "./acabamento";

export type Tipo = "leo" | "nina" | "vo" | "mae" | "pai" | "noel" | "ajudante";
type V3 = [number, number, number];

export const VISUAL: Record<Tipo, { altura: number; rc: number; pele: string; iris: string; cabelo: string }> = {
  leo: { altura: 1.68, rc: 0.18, pele: "#C99272", iris: "#4A2E1E", cabelo: "#2A1D15" },
  nina: { altura: 1.18, rc: 0.17, pele: "#C99272", iris: "#5A3A22", cabelo: "#3B2418" },
  vo: { altura: 1.56, rc: 0.165, pele: "#D9A47E", iris: "#5A4A3A", cabelo: "#EDEAE3" },
  mae: { altura: 1.62, rc: 0.162, pele: "#C08A62", iris: "#4A2E1E", cabelo: "#3B2418" },
  pai: { altura: 1.76, rc: 0.176, pele: "#B8805A", iris: "#3A2A1F", cabelo: "#2A1D15" },
  noel: { altura: 2.35, rc: 0.22, pele: "#F2C4A8", iris: "#CFE9FF", cabelo: "#F4F1EA" },
  ajudante: { altura: 1.05, rc: 0.19, pele: "#D9C7A8", iris: "#141012", cabelo: "#2F7A3A" },
};
export const alturaDe = (t: Tipo) => VISUAL[t].altura;

/** Cores fixas dos trajes (as mesmas da seção Visual da bíblia). */
export const TRAJE = {
  leo: { moletom: "#B8322B", rena: "#F1E3C6", punho: "#8E2520", bermuda: "#3E5A86", chinelo: "#1F1F24", tira: "#E8E2D6", capinha: "#1F2A36" },
  nina: { vestido: "#F4F1EA", renda: "#FFFFFF", chifre: "#8A5A35", tiara: "#5C3A22", sapatilha: "#C8302C", laco: "#C8302C" },
  vo: { xale: "#D9A441", vestido: "#5E4B6B", oculos: "#8A6A3A", chinelo: "#7A4E2D" },
  mae: { blusa: "#2F6B4F", calca: "#2E3440", brinco: "#C8302C", sandalia: "#7A4E2D" },
  pai: { camisa: "#3A6FB0", rena: "#F1E3C6", bermuda: "#C9B28A", gorro: "#C8302C", pompom: "#F4F1EA", chinelo: "#2A2A2E" },
  noel: { veludo: "#7E1620", pelo: "#F4F1EA", cinto: "#141012", fivela: "#D8A531", luva: "#F7F5EF", bota: "#141012", sino: "#B07A2E", bochecha: "#E8505B" },
  ajudante: { feltro: "#2F7A3A", gola: "#C8302C", guizo: "#D8A531", botao: "#141012", costura: "#3A1F14", sapato: "#7A2A1E" },
};

// ---------- texturas da série ----------
const renas = (fundo: string, rena: string) => (c: CanvasRenderingContext2D, w: number) => {
  c.fillStyle = fundo; c.fillRect(0, 0, w, w);
  pontilhado(c, w, 1400, "rgba(0,0,0,0.12)", 2);
  c.fillStyle = rena; c.strokeStyle = rena; c.lineWidth = 4;
  for (const [x, y] of [[0.28, 0.3], [0.75, 0.72]]) { // cabeça de rena com chifres
    const cx = x * w, cy = y * w;
    c.beginPath(); c.ellipse(cx, cy, 16, 20, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(cx, cy + 20, 9, 7, 0, 0, Math.PI * 2); c.fill();
    for (const l of [1, -1]) { c.beginPath(); c.moveTo(cx + l * 8, cy - 16); c.lineTo(cx + l * 22, cy - 40); c.moveTo(cx + l * 16, cy - 28); c.lineTo(cx + l * 30, cy - 26); c.stroke(); }
    c.fillStyle = "#C8302C"; c.beginPath(); c.arc(cx, cy + 24, 5, 0, Math.PI * 2); c.fill(); c.fillStyle = rena;
  }
};
const T = {
  moletom: () => tex("moletom-rena", renas(TRAJE.leo.moletom, TRAJE.leo.rena), [2, 2]),
  camisa: () => tex("camisa-rena", renas(TRAJE.pai.camisa, TRAJE.pai.rena), [3, 3]),
  punho: () => TECIDO.canelado(TRAJE.leo.punho),
  bermuda: () => TECIDO.jeans(TRAJE.leo.bermuda),
  vestido: () => tex("vestido-nina", (c, w) => { c.fillStyle = TRAJE.nina.vestido; c.fillRect(0, 0, w, w); pontilhado(c, w, 500, "rgba(200,48,44,0.35)", 3); pontilhado(c, w, 900, "rgba(0,0,0,0.05)", 2); }, [3, 3]),
  vestidoVo: () => tex("vestido-vo", (c, w) => { c.fillStyle = TRAJE.vo.vestido; c.fillRect(0, 0, w, w); for (let i = 0; i < 40; i++) { c.fillStyle = "rgba(241,227,198,0.35)"; c.beginPath(); c.arc(rnd(i) * w, rnd(i + 3) * w, 5, 0, Math.PI * 2); c.fill(); } }, [3, 3]),
  xale: () => TECIDO.trico(TRAJE.vo.xale),
  blusa: () => TECIDO.canelado(TRAJE.mae.blusa),
  veludo: () => tex("veludo-vinho", (c, w) => { // vermelho-vinho escuro demais (#7E1620), com brilho de veludo
    for (let x = 0; x < w; x++) { const d = 0.5 + 0.5 * Math.sin((x / w) * Math.PI * 6); c.fillStyle = `rgb(${100 + 30 * d},${16 + 8 * d},${26 + 8 * d})`; c.fillRect(x, 0, 1, w); }
    pontilhado(c, w, 900, "rgba(0,0,0,0.2)", 2);
  }, [2, 1]),
  pelo: () => TECIDO.pelo(TRAJE.noel.pelo),
  feltro: () => TECIDO.feltro(TRAJE.ajudante.feltro),
  pano: () => tex("pano-boneco", (c, w) => { c.fillStyle = VISUAL.ajudante.pele; c.fillRect(0, 0, w, w); for (let i = 0; i < w; i += 6) { c.fillStyle = "rgba(0,0,0,0.06)"; c.fillRect(i, 0, 2, w); c.fillRect(0, i, w, 2); } }, [3, 3]),
};

// ---------- material ----------
const Mat = ({ cor, map, brilho, lado }: { cor: string; map?: THREE.Texture; brilho?: number; lado?: THREE.Side }) => {
  const c = new THREE.Color(cor);
  return <meshToonMaterial gradientMap={GRAD} color={map ? "#ffffff" : c} map={map} emissive={c} emissiveIntensity={brilho ?? 0} side={lado} />;
};
type MP = { p?: V3; r?: V3; s?: V3; cor: string; map?: THREE.Texture; sem?: boolean; brilho?: number };
const Esf = ({ p, r, s, cor, map, sem, brilho }: MP) => (
  <mesh position={p} rotation={r} scale={s} userData={{ sem }}><sphereGeometry args={[1, 24, 16]} /><Mat cor={cor} map={map} brilho={brilho} /></mesh>
);
const Tubo = ({ p, r, s, cor, map, sem, brilho, r1, r2, h, seg = 16, aberto }: MP & { r1: number; r2?: number; h: number; seg?: number; aberto?: boolean }) => (
  <mesh position={p} rotation={r} scale={s} userData={{ sem }}><cylinderGeometry args={[r1, r2 ?? r1, h, seg, 1, aberto]} /><Mat cor={cor} map={map} brilho={brilho} lado={aberto ? THREE.DoubleSide : undefined} /></mesh>
);
const Bloco = ({ p, r, s, cor, map, sem, d }: MP & { d: V3 }) => (
  <mesh position={p} rotation={r} scale={s} userData={{ sem }}><boxGeometry args={d} /><Mat cor={cor} map={map} /></mesh>
);
const Cone = ({ p, r, cor, map, sem, raioC, h }: MP & { raioC: number; h: number }) => (
  <mesh position={p} rotation={r} userData={{ sem }}><coneGeometry args={[raioC, h, 16]} /><Mat cor={cor} map={map} /></mesh>
);

/** Calota de cabelo: cobre o topo e a nuca sem tapar o rosto. */
const Calota = ({ rc, cor, y = 0.1, frente = 0.45, nuca = 0.75, s = 1.06 }: { rc: number; cor: string; y?: number; frente?: number; nuca?: number; s?: number }) => (
  <group position={[0, rc * y, 0]}>
    <mesh scale={[rc * s, rc * s, rc * s]} rotation={[-0.35, 0, 0]}><sphereGeometry args={[1, 28, 16, 0, Math.PI * 2, 0, Math.PI * frente]} /><Mat cor={cor} /></mesh>
    <mesh scale={[rc * s * 0.98, rc * s, rc * s * 0.98]} rotation={[-Math.PI / 2 - 0.2, 0, 0]}><sphereGeometry args={[1, 28, 16, 0, Math.PI * 2, 0, Math.PI * nuca * 0.5]} /><Mat cor={cor} /></mesh>
  </group>
);

// ---------- partes ----------
/** Mão de desenho: palma, quatro dedos com a ponta redonda e o polegar (nunca a mão de bola). Os dedos descem (−y); `fecha` 0..1 dobra os dedos. */
export const Mao = ({ r, cor, map, fecha = 0.25, fino = 1 }: { r: number; cor: string; map?: THREE.Texture; fecha?: number; /** espessura dos dedos (1 = a de sempre) */ fino?: number }) => (
  <group>
    <Esf p={[0, -r * 0.35, 0]} s={[r * 0.95, r * 0.95, r * 0.48]} cor={cor} map={map} />
    {[-1.5, -0.5, 0.5, 1.5].map((i) => {
      const h = r * (0.95 - Math.abs(i) * 0.12);
      return <group key={i} position={[i * r * 0.43, -r * 1.05, 0]} rotation={[fecha * 1.3, 0, -i * 0.07]}>
        <Tubo p={[0, -h / 2, 0]} r1={r * 0.21 * fino} r2={r * 0.19 * fino} h={h} cor={cor} map={map} />
        <Esf p={[0, -h, 0]} s={[r * 0.19 * fino, r * 0.19 * fino, r * 0.19 * fino]} cor={cor} map={map} />
      </group>;
    })}
    <group position={[r * 0.8, -r * 0.25, r * 0.12]} rotation={[0.3, 0, 0.75]}>
      <Tubo p={[0, -r * 0.35, 0]} r1={r * 0.25} r2={r * 0.21} h={r * 0.7} cor={cor} map={map} />
      <Esf p={[0, -r * 0.7, 0]} s={[r * 0.21, r * 0.21, r * 0.21]} cor={cor} map={map} />
    </group>
  </group>
);

type Braco = [number, number]; // [frente, abertura] em radianos
const Membro = ({ lado, k, ombro, braco, manga, mangaMap, punho, punhoMap, pele, maoCor, maoMap, curta, objeto }: {
  lado: 1 | -1; k: number; ombro: V3; braco: Braco; manga: string; mangaMap?: THREE.Texture; punho?: string; punhoMap?: THREE.Texture; pele: string; maoCor?: string; maoMap?: THREE.Texture; curta?: boolean; objeto?: React.ReactNode;
}) => {
  const a = 0.3 * k, b = 0.28 * k, rb = 0.062 * k;
  return (
    <group position={ombro} rotation={[-braco[0], 0, lado * braco[1]]}>
      <Esf s={[rb * 1.25, rb * 1.25, rb * 1.25]} cor={manga} map={mangaMap} />
      <Tubo p={[0, -a / 2, 0]} r1={rb * 1.08} r2={rb} h={a} cor={curta ? pele : manga} map={curta ? undefined : mangaMap} />
      {curta && <Tubo p={[0, -a * 0.2, 0]} r1={rb * 1.25} r2={rb * 1.2} h={a * 0.42} cor={manga} map={mangaMap} />}
      <group position={[0, -a, 0]} rotation={[-0.18, 0, 0]}>
        <Esf s={[rb, rb, rb]} cor={curta ? pele : manga} map={curta ? undefined : mangaMap} />
        <Tubo p={[0, -b / 2, 0]} r1={rb * 0.95} r2={rb * 0.82} h={b} cor={curta ? pele : manga} map={curta ? undefined : mangaMap} />
        {punho && <Tubo p={[0, -b + 0.02 * k, 0]} r1={rb * 1.1} h={0.07 * k} cor={punho} map={punhoMap} />}
        <group position={[0, -b - 0.06 * k, 0]} scale={[lado, 1, 1]}>
          <Mao r={0.058 * k} cor={maoCor ?? pele} map={maoMap} />
          {objeto}
        </group>
      </group>
    </group>
  );
};

const Perna = ({ lado, k, yQ, pose, calca, calcaMap, sapato, pele, curta }: {
  lado: 1 | -1; k: number; yQ: number; pose: Pose; calca: string; calcaMap?: THREE.Texture; sapato: React.ReactNode; pele: string; curta?: boolean;
}) => {
  const coxa = 0.38 * k, canela = 0.36 * k, rp = 0.078 * k;
  const ang = pose === "em_pe" ? [0, 0] : pose === "sentado" ? [-Math.PI / 2, Math.PI / 2] : pose === "ajoelhado" ? [0, Math.PI / 2] : [-Math.PI / 2, 0];
  return (
    <group position={[lado * 0.095 * k, yQ, 0]} rotation={[ang[0], 0, pose === "chao" ? lado * 0.18 : 0]}>
      <Tubo p={[0, -coxa / 2, 0]} r1={rp} r2={rp * 0.85} h={coxa} cor={calca} map={calcaMap} />
      <group position={[0, -coxa, 0]} rotation={[ang[1], 0, 0]}>
        <Esf s={[rp * 0.86, rp * 0.86, rp * 0.86]} cor={curta ? pele : calca} map={curta ? undefined : calcaMap} />
        <Tubo p={[0, -canela / 2, 0]} r1={rp * 0.8} r2={rp * 0.62} h={canela} cor={curta ? pele : calca} map={curta ? undefined : calcaMap} />
        <group position={[0, -canela - 0.02 * k, 0.03 * k]}>{sapato}</group>
      </group>
    </group>
  );
};

const Sapato = ({ k, cor, sola, bico }: { k: number; cor: string; sola?: string; bico?: boolean }) => (
  <group>
    <Esf p={[0, 0.02 * k, 0.03 * k]} s={[0.07 * k, 0.05 * k, 0.13 * k]} cor={cor} />
    {sola && <Bloco p={[0, -0.018 * k, 0.03 * k]} d={[0.13 * k, 0.025 * k, 0.26 * k]} cor={sola} />}
    {bico && <mesh position={[0, 0.06 * k, 0.17 * k]} rotation={[0.6, 0, 0]}><torusGeometry args={[0.04 * k, 0.018 * k, 8, 12, Math.PI]} /><Mat cor={cor} /></mesh>}
  </group>
);
/** Bota de cano alto do Noel: cano até a canela, dobra de pelo. */
const Bota = ({ k }: { k: number }) => (
  <group>
    <Esf p={[0, 0.02 * k, 0.04 * k]} s={[0.08 * k, 0.055 * k, 0.15 * k]} cor={TRAJE.noel.bota} />
    <Bloco p={[0, -0.02 * k, 0.04 * k]} d={[0.15 * k, 0.025 * k, 0.3 * k]} cor="#0A0808" />
    <Tubo p={[0, 0.14 * k, 0]} r1={0.075 * k} r2={0.07 * k} h={0.22 * k} cor={TRAJE.noel.bota} />
  </group>
);
/** Chinelo: sola, tira e o pé aparecendo. */
const Chinelo = ({ k, cor, pele, tira }: { k: number; cor: string; pele: string; tira?: string }) => (
  <group>
    <Bloco p={[0, -0.018 * k, 0.03 * k]} d={[0.13 * k, 0.03 * k, 0.27 * k]} cor={cor} />
    <Esf p={[0, 0.015 * k, 0.04 * k]} s={[0.058 * k, 0.035 * k, 0.12 * k]} cor={pele} />
    <mesh position={[0, 0.02 * k, 0.05 * k]}><torusGeometry args={[0.06 * k, 0.014 * k, 6, 16, Math.PI]} /><Mat cor={tira ?? "#4A3020"} /></mesh>
  </group>
);

export type Olhos = "normal" | "vidrado" | "fechado" | "arregalado" | "espiando";
const Olho = ({ x, rc, iris, olhos, pele, tam = 1, cilios }: { x: number; rc: number; iris: string; olhos: Olhos; pele: string; tam?: number; cilios?: boolean }) => {
  const re = rc * 0.27 * tam * (olhos === "arregalado" ? 1.15 : 1);
  const a = Math.asin(x / rc) * 0.95; // gira o olho junto com a superfície da cabeça
  const palp = olhos === "espiando" ? 0.85 : olhos === "fechado" ? 1 : 0;
  return (
    <group position={[Math.sin(a) * rc * 0.86, rc * 0.08, Math.cos(a) * rc * 0.86]} rotation={[0, a, 0]}>
      <Esf s={[re, re * 1.1, re * 0.55]} cor="#FAF7F0" sem />
      {olhos !== "fechado" && <>
        <Esf p={[0, -re * 0.05, re * 0.42]} s={[re * 0.62, re * 0.66, re * 0.2]} cor={iris} sem />
        <Esf p={[0, -re * 0.05, re * 0.52]} s={[re * (olhos === "vidrado" ? 0.18 : 0.32), re * (olhos === "vidrado" ? 0.18 : 0.34), re * 0.1]} cor="#140C0A" sem />
        {olhos !== "vidrado" && <Esf p={[re * 0.2, re * 0.25, re * 0.6]} s={[re * 0.14, re * 0.14, re * 0.05]} cor="#FFFFFF" sem brilho={1} />}
      </>}
      {cilios && olhos !== "fechado" && [0, 1, 2].map((i) => <Bloco key={i} p={[(x > 0 ? 1 : -1) * re * (0.6 + i * 0.18), re * (0.95 - i * 0.12), re * 0.3]} r={[0, 0, (x > 0 ? -1 : 1) * (0.6 + i * 0.35)]} d={[re * 0.32, re * 0.07, re * 0.05]} cor="#1B1214" sem />)}
      <mesh position={[0, palp ? re * (0.62 - 0.62 * palp) : re * 0.62, re * 0.05]} scale={[re * 1.06, palp ? re * (0.5 + 0.62 * palp) : re * 0.5, re * 0.6]}>
        <sphereGeometry args={[1, 20, 12, 0, Math.PI * 2, 0, palp === 1 ? Math.PI : Math.PI / 2 + palp * 0.9]} />
        <Mat cor={pele} />
      </mesh>
    </group>
  );
};
/** Olho do Noel: pequeno, fundo, só dois pontinhos gelados que brilham (bíblia). */
const OlhoNoel = ({ x, rc, halo = 1 }: { x: number; rc: number; halo?: number }) => (
  <group position={[x, rc * 0.1, rc * 0.9]} rotation={[0, Math.asin(x / rc) * 0.9, 0]}>
    <Esf s={[rc * 0.15, rc * 0.1, rc * 0.06]} cor="#2A0C10" sem />
    <Esf p={[0, 0, rc * 0.055]} s={[rc * 0.085, rc * 0.075, rc * 0.03]} cor={VISUAL.noel.iris} sem brilho={1.6} />
    <mesh position={[0, 0, rc * 0.07]} userData={{ sem: true }}><circleGeometry args={[rc * 0.16 * Math.sqrt(halo), 20]} /><meshBasicMaterial color={VISUAL.noel.iris} transparent opacity={Math.min(0.28 * halo, 0.8)} depthWrite={false} /></mesh>
  </group>
);
/** Olho de botão do ajudante: disco escuro com quatro furos e linha cruzada. */
const OlhoBotao = ({ x, rc }: { x: number; rc: number }) => (
  <group position={[x, rc * 0.08, rc * 0.92]} rotation={[Math.PI / 2, 0, 0]}>
    <Tubo r1={rc * 0.17} h={rc * 0.06} cor={TRAJE.ajudante.botao} sem seg={20} />
    {[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b], i) => <Tubo key={i} p={[a * rc * 0.05, rc * 0.032, b * rc * 0.05]} r1={rc * 0.022} h={0.002} cor="#3A3A3A" sem seg={8} />)}
    {[0.785, -0.785].map((a) => <Bloco key={a} p={[0, rc * 0.034, 0]} r={[0, a, 0]} d={[rc * 0.16, 0.002, rc * 0.018]} cor="#C9B48A" sem />)}
  </group>
);

export type Pose = "em_pe" | "sentado" | "chao" | "ajoelhado";
export type Props = {
  tipo: Tipo; p?: V3; ry?: number; pose?: Pose; olhos?: Olhos; bracoE?: Braco; bracoD?: Braco;
  cabeca?: V3; boca?: number; escala?: number; assento?: number; curva?: number;
  /** objeto na mão direita no lugar do de sempre */ maoD?: React.ReactNode;
  /** Noel: brilho gelado em volta dos olhos (1 = o da ficha) */ halo?: number;
};

/** Formato do tronco de cada um (raio, altura acima do quadril, em k). */
const PERFIS: Record<Tipo, Perfil> = {
  leo: [[0.15, -0.09], [0.18, 0], [0.175, 0.15], [0.185, 0.32], [0.2, 0.47], [0.19, 0.55], [0.13, 0.61], [0.07, 0.64]],
  nina: [[0.17, -0.09], [0.2, 0], [0.215, 0.18], [0.205, 0.35], [0.19, 0.48], [0.13, 0.58], [0.07, 0.64]],
  vo: [[0.17, -0.09], [0.22, 0], [0.22, 0.16], [0.21, 0.3], [0.21, 0.44], [0.19, 0.54], [0.12, 0.61], [0.065, 0.64]],
  mae: [[0.17, -0.09], [0.21, 0], [0.175, 0.16], [0.165, 0.28], [0.2, 0.44], [0.185, 0.54], [0.12, 0.61], [0.065, 0.64]],
  pai: PERFIL_ADULTO,
  noel: [[0.16, -0.09], [0.22, 0], [0.28, 0.14], [0.29, 0.28], [0.25, 0.42], [0.22, 0.52], [0.14, 0.6], [0.075, 0.64]],
  ajudante: [[0.2, -0.09], [0.24, 0], [0.25, 0.2], [0.23, 0.4], [0.18, 0.55], [0.08, 0.64]],
};
/** Rosto de cada um: escala da cabeça [largura, altura, fundura], tamanho dos olhos e cílios. */
/** sob = sobrancelha: [altura, espessura, largura, giro]; giro negativo levanta a ponta de dentro (cara de medo/preocupação). */
const ROSTO: Record<Tipo, { s: V3; olho: number; cilios?: boolean; sob: [number, number, number, number] }> = {
  leo: { s: [1, 1.02, 0.96], olho: 1, sob: [0.5, 0.06, 0.34, -0.24] },
  nina: { s: [1.06, 1.0, 1.0], olho: 1.28, cilios: true, sob: [0.52, 0.035, 0.26, -0.1] },
  vo: { s: [1.0, 1.02, 0.96], olho: 0.85, sob: [0.44, 0.045, 0.34, -0.14] },
  mae: { s: [0.94, 1.06, 0.95], olho: 0.95, cilios: true, sob: [0.47, 0.04, 0.32, 0.12] },
  pai: { s: [1.06, 1.0, 0.98], olho: 0.85, sob: [0.43, 0.085, 0.38, 0] },
  noel: { s: [1.05, 1.0, 0.98], olho: 1, sob: [0.34, 0.14, 0.42, -0.15] },
  ajudante: { s: [1.08, 0.98, 0.92], olho: 1, sob: [0, 0, 0, 0] },
};

export const Personagem = (props: Props) => {
  const { tipo, p = [0, 0, 0], ry = 0, pose = "em_pe", olhos = "normal", bracoE = [0, 0.1], bracoD = [0, 0.1], cabeca = [0, 0, 0], escala = 1, assento = 0.45, curva = 0 } = props;
  const v = VISUAL[tipo];
  const ref = useRef<THREE.Group>(null);
  useContorno(ref);
  const boca = props.boca ?? 0;
  const rc = v.rc;
  const k = (v.altura - 2 * rc) / 1.48;
  const perna = 0.78 * k;
  const yQ = pose === "em_pe" ? perna : pose === "sentado" ? assento : pose === "ajoelhado" ? 0.45 * k : 0.1 * k;
  const P: Perfil = PERFIS[tipo];
  const ombroY = 0.52 * k;
  const ombroX = (raio(P, 0.52) + 0.03) * k;
  const yCab = 0.7 * k + rc;
  const frente = (y: number) => raio(P, y) * k; // raio do tronco na altura y (em k, acima do quadril)

  const roupa = useMemo(() => {
    switch (tipo) {
      case "leo": return { tronco: TRAJE.leo.moletom, map: T.moletom(), manga: TRAJE.leo.moletom, mangaMap: T.moletom(), punho: TRAJE.leo.punho, punhoMap: T.punho(), calca: TRAJE.leo.bermuda, calcaMap: T.bermuda(), curtaPerna: true };
      case "nina": return { tronco: TRAJE.nina.vestido, map: T.vestido(), manga: TRAJE.nina.vestido, mangaMap: T.vestido(), curta: true, calca: v.pele, curtaPerna: true };
      case "vo": return { tronco: TRAJE.vo.vestido, map: T.vestidoVo(), manga: TRAJE.vo.vestido, mangaMap: T.vestidoVo(), calca: v.pele, curtaPerna: true };
      case "mae": return { tronco: TRAJE.mae.blusa, map: T.blusa(), manga: TRAJE.mae.blusa, mangaMap: T.blusa(), curta: true, calca: TRAJE.mae.calca };
      case "pai": return { tronco: TRAJE.pai.camisa, map: T.camisa(), manga: TRAJE.pai.camisa, mangaMap: T.camisa(), curta: true, calca: TRAJE.pai.bermuda, curtaPerna: true };
      case "noel": return { tronco: TRAJE.noel.veludo, map: T.veludo(), manga: TRAJE.noel.veludo, mangaMap: T.veludo(), punho: TRAJE.noel.pelo, punhoMap: T.pelo(), calca: TRAJE.noel.veludo, calcaMap: T.veludo() };
      case "ajudante": return { tronco: TRAJE.ajudante.feltro, map: T.feltro(), manga: TRAJE.ajudante.feltro, mangaMap: T.feltro(), punho: TRAJE.ajudante.gola, calca: TRAJE.ajudante.feltro, calcaMap: T.feltro() };
    }
  }, [tipo, v.pele]) as { tronco: string; map?: THREE.Texture; manga: string; mangaMap?: THREE.Texture; punho?: string; punhoMap?: THREE.Texture; calca: string; calcaMap?: THREE.Texture; curta?: boolean; curtaPerna?: boolean };

  const sapato =
    tipo === "leo" ? <Chinelo k={k} cor={TRAJE.leo.chinelo} pele={v.pele} tira={TRAJE.leo.tira} /> :
    tipo === "nina" ? <Sapato k={k * 1.2} cor={TRAJE.nina.sapatilha} sola="#5A1512" /> :
    tipo === "vo" ? <Chinelo k={k} cor={TRAJE.vo.chinelo} pele={v.pele} /> :
    tipo === "mae" ? <Chinelo k={k} cor={TRAJE.mae.sandalia} pele={v.pele} tira={TRAJE.mae.sandalia} /> :
    tipo === "pai" ? <Chinelo k={k} cor={TRAJE.pai.chinelo} pele={v.pele} tira="#3A6FB0" /> :
    tipo === "noel" ? <Bota k={k} /> :
    <Sapato k={k * 1.15} cor={TRAJE.ajudante.sapato} bico />;

  const luva = tipo === "noel" ? TRAJE.noel.luva : undefined;
  const objD = tipo === "noel" ? ( // sino de bronze na mão direita
    <group position={[0, -0.12 * k, 0.03]}>
      <Tubo p={[0, 0.06, 0]} r1={0.014} h={0.1} cor="#5A3A1E" />
      <mesh position={[0, 0.01, 0]}><latheGeometry args={[[[0.001, 0], [0.035, -0.005], [0.05, -0.04], [0.058, -0.09], [0.075, -0.125], [0.09, -0.14]].map(([x, y]) => new THREE.Vector2(x, y)), 28]} /><Mat cor={TRAJE.noel.sino} brilho={0.45} lado={THREE.DoubleSide} /></mesh>
      <mesh position={[0, -0.128, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.085, 0.009, 8, 28]} /><Mat cor="#D8A531" brilho={0.4} /></mesh>
      <Tubo p={[0, -0.12, 0]} r1={0.004} h={0.05} cor="#3A2410" />
      <Esf p={[0, -0.15, 0]} s={[0.02, 0.02, 0.02]} cor="#3A2410" />
    </group>
  ) : null;

  // ---------- cabeça ----------
  const cab = (
    <group position={[0, yCab, 0]} rotation={cabeca}>
      <Esf s={[rc * ROSTO[tipo].s[0], rc * ROSTO[tipo].s[1], rc * ROSTO[tipo].s[2]]} cor={v.pele} map={tipo === "ajudante" ? T.pano() : undefined} />
      {/* orelhas (pontudas no ajudante) e nariz */}
      {tipo === "ajudante" ? [1, -1].map((l) => <Cone key={l} p={[l * rc * 1.05, rc * 0.15, 0]} r={[0, 0, -l * 1.1]} raioC={rc * 0.16} h={rc * 0.5} cor={v.pele} map={T.pano()} />) : <>
        <Esf p={[rc * 0.98, 0, 0]} s={[rc * 0.17, rc * 0.24, rc * 0.1]} cor={v.pele} />
        <Esf p={[-rc * 0.98, 0, 0]} s={[rc * 0.17, rc * 0.24, rc * 0.1]} cor={v.pele} />
      </>}
      <Esf p={[0, -rc * 0.16, rc * 0.95]} s={tipo === "noel" ? [rc * 0.17, rc * 0.14, rc * 0.13] : [rc * 0.13, rc * 0.11, rc * 0.1]} cor={tipo === "noel" ? "#E8899A" : v.pele} />
      {/* bochechas (coradas demais no Noel) */}
      {tipo !== "ajudante" && [1, -1].map((l) => <Esf key={l} p={[l * rc * 0.55, -rc * 0.22, rc * 0.74]} s={tipo === "noel" ? [rc * 0.24, rc * 0.17, rc * 0.12] : [rc * 0.15, rc * 0.08, rc * 0.04]} cor={tipo === "noel" ? TRAJE.noel.bochecha : "#E07A6A"} sem />)}
      {/* olhos */}
      {tipo === "noel" ? <><OlhoNoel x={rc * 0.33} rc={rc} halo={props.halo} /><OlhoNoel x={-rc * 0.33} rc={rc} halo={props.halo} /></> :
        tipo === "ajudante" ? <><OlhoBotao x={rc * 0.36} rc={rc} /><OlhoBotao x={-rc * 0.36} rc={rc} /></> : <>
          <Olho x={rc * 0.36} rc={rc} iris={v.iris} olhos={olhos} pele={v.pele} tam={ROSTO[tipo].olho} cilios={ROSTO[tipo].cilios} />
          <Olho x={-rc * 0.36} rc={rc} iris={v.iris} olhos={olhos} pele={v.pele} tam={ROSTO[tipo].olho} cilios={ROSTO[tipo].cilios} />
        </>}
      {/* sobrancelhas */}
      {tipo !== "ajudante" && [1, -1].map((l) => { const [sy, se, sl, sg] = ROSTO[tipo].sob, a = Math.asin(0.36) * 0.95;
        return <Bloco key={l} p={[l * Math.sin(a) * rc * 0.9, rc * sy, Math.cos(a) * rc * 0.9]} r={[0, l * a, l * sg]} d={[rc * sl, rc * se, rc * 0.08]} cor={tipo === "noel" ? TRAJE.noel.pelo : tipo === "vo" ? "#D9D4CA" : v.cabelo} sem />; })}
      {/* boca: lábio + interior que abre; no ajudante, sorriso costurado; no Noel, some atrás da barba (a barba não mexe) */}
      {tipo === "ajudante" ? [...Array(9)].map((_, i) => {
        const a = -0.9 + (i / 8) * 1.8;
        return <Bloco key={i} p={[Math.sin(a) * rc * 0.5, -rc * 0.32 - Math.cos(a) * rc * 0.12, rc * (0.86 - Math.abs(a) * 0.12)]} r={[0, a * 0.6, i % 2 ? 0.9 : -0.9]} d={[rc * 0.1, rc * 0.018, 0.004]} cor={TRAJE.ajudante.costura} sem />;
      }) : tipo !== "noel" && (
        <group position={[0, -rc * 0.45, rc * 0.86]}>
          <Esf s={[rc * 0.2, rc * (0.03 + 0.12 * boca), rc * 0.05]} cor="#3A0F12" sem />
          <Esf p={[0, rc * (0.035 + 0.12 * boca), 0.004]} s={[rc * 0.2, rc * 0.025, rc * 0.04]} cor={tipo === "mae" ? "#B8343C" : "#B65A4E"} sem />
        </group>
      )}
      {/* cabelos e chapéus */}
      {tipo === "leo" && <>
        <Calota rc={rc} cor={v.cabelo} frente={0.42} />
        {[...Array(7)].map((_, i) => <mesh key={i} position={[(i - 3) * rc * 0.22, rc * 0.82, rc * 0.45 - Math.abs(i - 3) * rc * 0.05]} rotation={[0.9, 0, (i - 3) * 0.2]}><coneGeometry args={[rc * 0.16, rc * 0.42, 6]} /><Mat cor={v.cabelo} /></mesh>)}
      </>}
      {tipo === "nina" && <>
        <Calota rc={rc} cor={v.cabelo} frente={0.42} />
        {[1, -1].map((l) => <group key={l}>
          <Esf p={[l * rc * 0.9, -rc * 0.25, -rc * 0.25]} s={[rc * 0.32, rc * 0.55, rc * 0.3]} cor={v.cabelo} />
          {/* tiara com chifres de rena */}
          <group position={[l * rc * 0.55, rc * 0.95, 0]} rotation={[0, 0, -l * 0.35]}>
            <Tubo p={[0, rc * 0.22, 0]} r1={rc * 0.05} r2={rc * 0.07} h={rc * 0.45} cor={TRAJE.nina.chifre} />
            <Tubo p={[l * rc * 0.12, rc * 0.3, 0]} r={[0, 0, -l * 0.9]} r1={rc * 0.035} h={rc * 0.22} cor={TRAJE.nina.chifre} />
            <Tubo p={[-l * rc * 0.08, rc * 0.42, 0]} r={[0, 0, l * 0.7]} r1={rc * 0.03} h={rc * 0.16} cor={TRAJE.nina.chifre} />
          </group>
        </group>)}
        <mesh position={[0, rc * 0.25, 0]} rotation={[0.15, 0, 0]}><torusGeometry args={[rc * 1.0, rc * 0.045, 8, 30, Math.PI]} /><Mat cor={TRAJE.nina.tiara} /></mesh>
      </>}
      {tipo === "vo" && <>
        <Calota rc={rc} cor={v.cabelo} frente={0.42} s={1.04} />
        <Esf p={[0, rc * 0.85, -rc * 0.55]} s={[rc * 0.42, rc * 0.36, rc * 0.4]} cor={v.cabelo} />
        {[1, -1].map((l) => <mesh key={l} position={[l * rc * 0.36, rc * 0.08, rc * 1.04]} userData={{ sem: true }}><torusGeometry args={[rc * 0.26, rc * 0.03, 8, 24]} /><Mat cor={TRAJE.vo.oculos} /></mesh>)}
        <Bloco p={[0, rc * 0.1, rc * 1.05]} d={[rc * 0.2, rc * 0.03, rc * 0.03]} cor={TRAJE.vo.oculos} sem />
        {[1, -1].map((l) => <Bloco key={"h" + l} p={[l * rc * 0.68, rc * 0.1, rc * 0.4]} r={[0, l * 1.35, 0]} d={[rc * 1.1, rc * 0.03, rc * 0.03]} cor={TRAJE.vo.oculos} sem />)}
      </>}
      {tipo === "mae" && <>
        <Calota rc={rc} cor={v.cabelo} frente={0.4} s={1.05} />
        <Esf p={[rc * 0.25, rc * 0.62, rc * 0.62]} r={[0.3, 0, -0.5]} s={[rc * 0.55, rc * 0.18, rc * 0.3]} cor={v.cabelo} />
        {[1, -1].map((l) => <Esf key={"m" + l} p={[l * rc * 0.8, rc * 0.25, -rc * 0.3]} s={[rc * 0.3, rc * 0.45, rc * 0.6]} cor={v.cabelo} />)}
        <Tubo p={[0, rc * 0.42, -rc * 0.98]} r={[1.1, 0, 0]} r1={rc * 0.13} h={rc * 0.12} cor={TRAJE.mae.brinco} />
        <group position={[0, rc * 0.38, -rc * 1.05]} rotation={[0.35, 0, 0]}>
          <Esf p={[0, -rc * 0.45, -rc * 0.06]} s={[rc * 0.26, rc * 0.55, rc * 0.24]} cor={v.cabelo} />
          <Cone p={[0, -rc * 1.05, -rc * 0.08]} r={[Math.PI, 0, 0]} raioC={rc * 0.18} h={rc * 0.4} cor={v.cabelo} />
        </group>
        {[1, -1].map((l) => <group key={l} position={[l * rc * 1.0, -rc * 0.38, rc * 0.02]}>
          <Tubo p={[0, rc * 0.08, 0]} r1={0.004} h={rc * 0.12} cor="#D8A531" sem />
          <Tubo p={[0, -rc * 0.02, 0]} r1={rc * 0.045} h={rc * 0.05} cor="#D8A531" brilho={0.2} />
          <Esf p={[0, -rc * 0.15, 0]} s={[rc * 0.12, rc * 0.12, rc * 0.12]} cor={TRAJE.mae.brinco} brilho={0.25} />
          <Esf p={[rc * 0.04, -rc * 0.11, rc * 0.08]} s={[rc * 0.03, rc * 0.03, rc * 0.02]} cor="#FFFFFF" brilho={1} sem />
        </group>)}
      </>}
      {tipo === "pai" && <>
        <Calota rc={rc} cor={v.cabelo} frente={0.36} s={1.04} />
        <group position={[0, rc * 0.7, -rc * 0.05]} rotation={[-0.15, 0, 0.35]}>
          <Tubo r1={rc * 1.02} h={rc * 0.25} cor={TRAJE.pai.pompom} map={T.pelo()} />
          <Cone p={[0, rc * 0.6, 0]} r={[0, 0, -0.5]} raioC={rc * 0.95} h={rc * 1.1} cor={TRAJE.pai.gorro} />
          <Esf p={[rc * 0.55, rc * 0.95, 0]} s={[rc * 0.2, rc * 0.2, rc * 0.2]} cor={TRAJE.pai.pompom} map={T.pelo()} />
        </group>
      </>}
      {tipo === "noel" && <>
        {/* gorro com barra de pelo e pompom, caído para trás */}
        <group position={[0, rc * 0.62, -rc * 0.05]} rotation={[-0.25, 0, 0]}>
          <Tubo r1={rc * 1.06} h={rc * 0.3} cor={TRAJE.noel.pelo} map={T.pelo()} />
          <Cone p={[0, rc * 0.55, -rc * 0.25]} r={[-0.7, 0, 0]} raioC={rc * 0.98} h={rc * 1.2} cor={TRAJE.noel.veludo} map={T.veludo()} />
          <Esf p={[0, rc * 0.7, -rc * 0.95]} s={[rc * 0.24, rc * 0.24, rc * 0.24]} cor={TRAJE.noel.pelo} map={T.pelo()} />
        </group>
        {/* cabelo branco dos lados e a barba enorme, rígida (não se mexe quando ele ri) */}
        {[1, -1].map((l) => <Esf key={l} p={[l * rc * 0.85, -rc * 0.05, -rc * 0.2]} s={[rc * 0.35, rc * 0.5, rc * 0.5]} cor={v.cabelo} />)}
        <Esf p={[0, -rc * 0.2, -rc * 0.42]} s={[rc * 0.92, rc * 0.78, rc * 0.62]} cor={v.cabelo} map={T.pelo()} />
        <group position={[0, -rc * 0.55, rc * 0.45]}>
          {[...Array(13)].map((_, i) => {
            const a = (i / 12 - 0.5) * 2.4, dz = Math.cos(a) * rc * 0.35;
            return <Esf key={i} p={[Math.sin(a) * rc * 0.62, -rc * (0.15 + Math.cos(a) * 0.55), dz]} s={[rc * 0.34, rc * (0.45 + 0.35 * Math.cos(a)), rc * 0.32]} cor={rnd(i) > 0.6 ? "#E6E1D6" : v.cabelo} />;
          })}
          <Esf p={[0, -rc * 0.9, rc * 0.3]} s={[rc * 0.5, rc * 0.6, rc * 0.35]} cor={v.cabelo} />
        </group>
        {[1, -1].map((l) => <Esf key={"b" + l} p={[l * rc * 0.24, -rc * 0.34, rc * 0.92]} r={[0, 0, -l * 0.35]} s={[rc * 0.32, rc * 0.12, rc * 0.14]} cor={v.cabelo} />)}
      </>}
      {tipo === "ajudante" && <group position={[0, rc * 0.5, -rc * 0.04]} rotation={[-0.1, 0, 0.08]} scale={[ROSTO.ajudante.s[0], 1, ROSTO.ajudante.s[2]]}>
        <Tubo r1={rc * 0.98} r2={rc * 1.0} h={rc * 0.24} cor={TRAJE.ajudante.gola} map={TECIDO.feltro(TRAJE.ajudante.gola)} />
        <group position={[0, rc * 0.1, 0]} rotation={[0, 0, -0.18]}>
          <Cone p={[0, rc * 0.5, 0]} raioC={rc * 0.86} h={rc * 1.0} cor={TRAJE.ajudante.feltro} map={T.feltro()} />
          <Esf p={[0, rc * 1.02, 0]} s={[rc * 0.15, rc * 0.15, rc * 0.15]} cor={TRAJE.ajudante.guizo} brilho={0.25} />
        </group>
      </group>}
    </group>
  );

  // ---------- detalhes do traje presos ao tronco ----------
  const saia = (comp: number, r2: number, cor: string, map?: THREE.Texture) => <Tubo p={[0, -comp / 2, 0]} r1={frente(0) + 0.004} r2={r2} h={comp} cor={cor} map={map} aberto seg={24} />;
  const detalhes = (
    <group>
      {tipo === "leo" && <>
        <Esf p={[0, 0.6 * k, -0.12 * k]} s={[0.17 * k, 0.09 * k, 0.1 * k]} cor={TRAJE.leo.moletom} map={T.moletom()} />
        <Bloco p={[0, 0.12 * k, frente(0.12) + 0.004]} d={[0.24 * k, 0.12 * k, 0.012]} cor="#A02A24" />
        {[1, -1].map((l) => <Tubo key={l} p={[l * 0.04 * k, 0.5 * k, frente(0.5) + 0.006]} r1={0.005} h={0.1 * k} cor="#F1E3C6" />)}
        <Tubo p={[0, -0.04 * k, 0]} r1={frente(0) + 0.006} h={0.06 * k} cor={TRAJE.leo.punho} map={T.punho()} />
      </>}
      {tipo === "nina" && <>
        {saia(0.42 * k, frente(0) * 1.7, TRAJE.nina.vestido, T.vestido())}
        <Tubo p={[0, -0.42 * k, 0]} r1={frente(0) * 1.72} h={0.03 * k} cor={TRAJE.nina.renda} aberto seg={24} />
        <Tubo p={[0, 0.02 * k, 0]} r1={frente(0.02) + 0.006} h={0.05 * k} cor={TRAJE.nina.laco} />
        <group position={[0, 0.02 * k, -frente(0.02) - 0.02]}>{[1, -1].map((l) => <Esf key={l} p={[l * 0.05 * k, 0, 0]} s={[0.06 * k, 0.035 * k, 0.02 * k]} cor={TRAJE.nina.laco} />)}</group>
        <mesh position={[0, 0.6 * k, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.08 * k, 0.018 * k, 6, 20]} /><Mat cor={TRAJE.nina.renda} /></mesh>
      </>}
      {tipo === "vo" && <>
        {saia(0.6 * k, frente(0) * 1.35, TRAJE.vo.vestido, T.vestidoVo())}
        {/* xale dourado de tricô nos ombros, com as pontas na frente */}
        <Tubo p={[0, 0.5 * k, 0]} r1={frente(0.56) + 0.02} r2={frente(0.42) + 0.035} h={0.2 * k} cor={TRAJE.vo.xale} map={T.xale()} aberto seg={24} />
        {[1, -1].map((l) => <Bloco key={l} p={[l * 0.1 * k, 0.3 * k, frente(0.3) + 0.02]} r={[0.05, 0, l * 0.12]} d={[0.1 * k, 0.36 * k, 0.02]} cor={TRAJE.vo.xale} map={T.xale()} />)}
        {[1, -1].map((l) => [0, 1, 2].map((i) => <Tubo key={l + "f" + i} p={[l * 0.1 * k + (i - 1) * 0.02 * k, 0.1 * k, frente(0.1) + 0.022]} r1={0.003} h={0.06 * k} cor="#B8862E" sem seg={4} />))}
      </>}
      {tipo === "mae" && <mesh position={[0, 0.6 * k, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.075 * k, 0.014 * k, 6, 20]} /><Mat cor="#22503A" /></mesh>}
      {tipo === "pai" && <>
        {[0.46, 0.34, 0.22, 0.1].map((y) => <Esf key={y} p={[0, y * k, frente(y) + 0.003]} s={[0.012, 0.012, 0.005]} cor="#F1E3C6" />)}
        <Bloco p={[0, 0.27 * k, frente(0.27)]} d={[0.012, 0.42 * k, 0.006]} cor="#2C5689" />
        {[1, -1].map((l) => <Bloco key={l} p={[l * 0.05 * k, 0.62 * k, 0.045 * k]} r={[0.5, 0, l * 0.5]} d={[0.07 * k, 0.05 * k, 0.012]} cor="#2C5689" />)}
      </>}
      {tipo === "noel" && <>
        {/* casaco: saia até o joelho, barra e faixa de pelo, cinto largo com fivela dourada */}
        {saia(0.36 * k, frente(0) * 1.3, TRAJE.noel.veludo, T.veludo())}
        <Tubo p={[0, -0.36 * k, 0]} r1={frente(0) * 1.33} h={0.07 * k} cor={TRAJE.noel.pelo} map={T.pelo()} aberto seg={24} />
        {[...Array(12)].map((_, i) => { const y = -0.02 + i * 0.05; return <Bloco key={"fx" + i} p={[0, y * k, frente(y) - 0.004]} r={[Math.atan2(frente(y + 0.03) - frente(y - 0.03), 0.06 * k), 0, 0]} d={[0.09 * k, 0.058 * k, 0.04]} cor={TRAJE.noel.pelo} map={T.pelo()} />; })}
        <Tubo p={[0, 0.1 * k, 0]} r1={frente(0.1) + 0.012} h={0.09 * k} cor={TRAJE.noel.cinto} />
        <Bloco p={[0, 0.1 * k, frente(0.1) + 0.02]} d={[0.13 * k, 0.11 * k, 0.015]} cor={TRAJE.noel.fivela} />
        <Bloco p={[0, 0.1 * k, frente(0.1) + 0.03]} d={[0.08 * k, 0.06 * k, 0.012]} cor={TRAJE.noel.cinto} />
        <mesh position={[0, 0.6 * k, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.085 * k, 0.03 * k, 8, 20]} /><Mat cor={TRAJE.noel.pelo} map={T.pelo()} /></mesh>
      </>}
      {tipo === "ajudante" && <>
        {/* gola de pontas vermelhas, cinto e botões de pano */}
        {[...Array(8)].map((_, i) => { const a = (i / 8) * Math.PI * 2; return <Cone key={i} p={[Math.sin(a) * frente(0.58) * 1.05, 0.55 * k, Math.cos(a) * frente(0.58) * 1.05]} r={[Math.PI - Math.cos(a) * 0.9, 0, Math.sin(a) * 0.9]} raioC={0.035 * k} h={0.12 * k} cor={TRAJE.ajudante.gola} />; })}
        <Tubo p={[0, 0.05 * k, 0]} r1={frente(0.05) + 0.008} h={0.07 * k} cor="#3A2418" />
        <Bloco p={[0, 0.05 * k, frente(0.05) + 0.012]} d={[0.07 * k, 0.07 * k, 0.012]} cor={TRAJE.ajudante.guizo} />
        {[0.38, 0.25].map((y) => <Esf key={y} p={[0, y * k, frente(y) + 0.004]} s={[0.022 * k, 0.022 * k, 0.01]} cor={TRAJE.ajudante.gola} />)}
        {saia(0.12 * k, frente(0) * 1.25, TRAJE.ajudante.feltro, T.feltro())}
      </>}
    </group>
  );

  const pernasCurtas = !!roupa.curtaPerna;
  return (
    <group position={p} rotation={[0, ry, 0]} scale={escala} ref={ref}>
      <Perna lado={1} k={k} yQ={yQ} pose={pose} calca={roupa.calca} calcaMap={roupa.calcaMap} sapato={sapato} pele={v.pele} curta={pernasCurtas} />
      <Perna lado={-1} k={k} yQ={yQ} pose={pose} calca={roupa.calca} calcaMap={roupa.calcaMap} sapato={sapato} pele={v.pele} curta={pernasCurtas} />
      {/* tronco, braços e cabeça; `curva` inclina o corpo para a frente (o Noel se abaixa sob o teto) */}
      <group position={[0, yQ, 0]} rotation={[curva, 0, 0]}>
        <mesh geometry={torno(P, k)}><Mat cor={roupa.tronco} map={roupa.map} /></mesh>
        <Tubo p={[0, 0.66 * k, 0]} r1={0.06 * k} h={0.12 * k} cor={v.pele} />
        {detalhes}
        <Membro lado={1} k={k} ombro={[ombroX, ombroY, 0]} braco={bracoE} manga={roupa.manga} mangaMap={roupa.mangaMap} punho={roupa.punho} punhoMap={roupa.punhoMap} pele={v.pele} curta={roupa.curta} maoCor={luva ?? (tipo === "ajudante" ? TRAJE.ajudante.feltro : undefined)} />
        <Membro lado={-1} k={k} ombro={[-ombroX, ombroY, 0]} braco={bracoD} manga={roupa.manga} mangaMap={roupa.mangaMap} punho={roupa.punho} punhoMap={roupa.punhoMap} pele={v.pele} curta={roupa.curta} maoCor={luva ?? (tipo === "ajudante" ? TRAJE.ajudante.feltro : undefined)} objeto={props.maoD ?? objD} />
        {cab}
      </group>
    </group>
  );
};

/** Braço do Léo na câmera (POV), em coordenadas de câmera (−z à frente). A manga do moletom de rena sai do canto de baixo até `mao`.
 *  lado 1 = mão esquerda do Léo, que aparece à esquerda da tela. */
export const BracoPOV = ({ lado, mao, giro = [0, 0, 0], dedos, fecha = 0.1, objeto, ombro: om, pele = VISUAL.leo.pele, fino = 1 }: { lado: 1 | -1; mao: V3; giro?: V3; dedos?: V3; fecha?: number; objeto?: React.ReactNode; /** deitado: ombro mais alto */ ombro?: V3; /** Parte 3: mão mais clara e dedos mais finos no escuro */ pele?: string; fino?: number }) => {
  const ref = useRef<THREE.Group>(null);
  useContorno(ref);
  const k = (VISUAL.leo.altura - 2 * VISUAL.leo.rc) / 1.48, rb = 0.062 * k;
  const ombro = new THREE.Vector3(...(om ?? [-lado * 0.3, -0.48, -0.1])), m = new THREE.Vector3(...mao);
  const dir = m.clone().sub(ombro), comp = dir.length();
  const ang = (d: THREE.Vector3) => { const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); return [e.x, e.y, e.z] as V3; };
  const rot = ang(dir), rotMao = dedos ? ang(new THREE.Vector3(...dedos)) : rot; // `dedos`: para onde os dedos apontam (coordenadas de câmera)
  const meio = ombro.clone().add(m).multiplyScalar(0.5);
  return (
    <group ref={ref}>
      <Tubo p={meio.toArray() as V3} r={rot} r1={rb * 0.85} r2={rb * 1.2} h={comp} cor={TRAJE.leo.moletom} map={T.moletom()} />
      <group position={mao} rotation={rot}><Tubo p={[0, 0.01, 0]} r1={rb * 1.05} h={0.07 * k} cor={TRAJE.leo.punho} map={T.punho()} /></group>
      <group position={mao} rotation={rotMao}>
        <group position={[0, 0.05 * k, 0]} rotation={giro} scale={[lado, 1, 1]}>
          <group position={[0, 0.02, 0]} rotation={[Math.PI, 0, 0]}><Mao r={0.058 * k} cor={pele} fecha={fecha} fino={fino} /></group>
          {objeto}
        </group>
      </group>
    </group>
  );
};


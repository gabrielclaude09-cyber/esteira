// Personagens 3D de "Show de Calouros". Um componente para todos; o visual de cada um sai de VISUAL[tipo].
// Convenção: o personagem olha para +z; a esquerda dele é +x. Medidas em metros.
// Corpo: k = (altura − 2·rc) / 1,48 → perna 0,78k · tronco 0,64k · pescoço 0,06k · cabeça 2·rc.
import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { GRAD, rnd } from "./pecas";
import { PERFIL_ADULTO, PERFIL_BARRIGA, Perfil, TECIDO, raio, tex, torno, useContorno, pontilhado } from "./acabamento";

export type Tipo = "dudu" | "mae" | "bia" | "vo" | "pai" | "tio";
type V3 = [number, number, number];

export const VISUAL: Record<Tipo, { altura: number; rc: number; pele: string; iris: string; cabelo: string }> = {
  dudu: { altura: 1.68, rc: 0.182, pele: "#C98E62", iris: "#5A3A22", cabelo: "#2A1D15" },
  mae: { altura: 1.62, rc: 0.162, pele: "#B97A52", iris: "#4A2E1E", cabelo: "#3B2418" },
  bia: { altura: 1.22, rc: 0.174, pele: "#C98E62", iris: "#5A3A22", cabelo: "#4A2E1E" },
  vo: { altura: 1.66, rc: 0.172, pele: "#D19A70", iris: "#4F7393", cabelo: "#E4E1DA" },
  pai: { altura: 1.78, rc: 0.178, pele: "#A86F48", iris: "#3A2A1F", cabelo: "#2A1D15" },
  tio: { altura: 1.8, rc: 0.2, pele: "#EDE6DA", iris: "#FF5FB0", cabelo: "#FFF1CF" },
};
export const alturaDe = (t: Tipo) => VISUAL[t].altura;

/** Cores fixas dos trajes (as mesmas da seção Visual da bíblia). */
export const TRAJE = {
  dudu: { moletom: "#4E5B31", punho: "#7C8656", jeans: "#2E3A55", tenis: "#E8E2D6", sola: "#B33A2E", capinha: "#1F2A36" },
  mae: { blusa: "#A8452F", calca: "#3A3440", pano: "#E9E4DA", panoListra: "#C24A3A", caneta: "#2F62A3", chinelo: "#2F2A2A" },
  bia: { pijama: "#F2C94C", estrela: "#FFF6D8", chinelo: "#F4A6C0", elastico: "#FF7AC6", potinho: "#E08A2E" },
  vo: { xadrez1: "#3D6FA8", xadrez2: "#22416B", calca: "#8C7A5B", cinto: "#4A3020", oculos: "#6B4A2E", esparadrapo: "#EDE3CF", gaita: "#C9CED6", chinelo: "#7A4E2D" },
  pai: { uniforme: "#6F747B", calca: "#4A4E55", lanterna: "#1E1E22", lente: "#FFF3B0", botina: "#3A2A1F", insignia: "#D8B23A" },
  tio: { terno: "#5B2A86", lantejoula: "#B98BE8", gravata: "#FF2E93", luva: "#F7F5EF", manteiga: "#E8C66A", flor: "#FF7AC6", microfone: "#D4A93A", sorriso: "#C8102E", calca: "#3E1B5E", sapato: "#1B1214" },
};

// ---------- texturas da série ----------
const T = {
  moletom: () => tex("moletom", (c, w) => { c.fillStyle = TRAJE.dudu.moletom; c.fillRect(0, 0, w, w); pontilhado(c, w, 1800, "rgba(0,0,0,0.14)", 2); pontilhado(c, w, 500, "rgba(255,255,255,0.07)", 2); }, [2, 2]),
  xadrez: () => tex("xadrez", (c, w) => {
    c.fillStyle = TRAJE.vo.xadrez1; c.fillRect(0, 0, w, w);
    c.fillStyle = TRAJE.vo.xadrez2 + "cc";
    for (let i = 0; i < w; i += 64) { c.fillRect(i, 0, 22, w); c.fillRect(0, i, w, 22); }
    c.fillStyle = "rgba(255,255,255,0.35)";
    for (let i = 40; i < w; i += 64) { c.fillRect(i, 0, 3, w); c.fillRect(0, i, w, 3); }
  }, [3, 3]),
  estrelas: () => tex("estrelas", (c, w) => {
    c.fillStyle = TRAJE.bia.pijama; c.fillRect(0, 0, w, w);
    c.fillStyle = TRAJE.bia.estrela;
    for (let i = 0; i < 9; i++) {
      const x = rnd(i) * w, y = rnd(i + 50) * w, r = 10 + rnd(i + 9) * 6;
      c.beginPath();
      for (let j = 0; j < 10; j++) { const a = (j * Math.PI) / 5 - Math.PI / 2, rr = j % 2 ? r * 0.45 : r; c.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); }
      c.fill();
    }
  }, [3, 2]),
  lantejoula: () => tex("lantejoula", (c, w) => {
    c.fillStyle = TRAJE.tio.terno; c.fillRect(0, 0, w, w);
    for (let y = 0; y < w; y += 10) for (let x = (y / 10) % 2 ? 5 : 0; x < w; x += 10) {
      const n = rnd(x * 31 + y);
      if (n < 0.08) continue; // lantejoulas faltando
      c.fillStyle = n > 0.85 ? "#E3C8FF" : n > 0.5 ? TRAJE.tio.lantejoula : "#7A44AE";
      c.beginPath(); c.arc(x, y, 4, 0, Math.PI * 2); c.fill();
    }
  }, [3, 3]),
  rachada: () => tex("rachada", (c, w) => {
    c.fillStyle = VISUAL.tio.pele; c.fillRect(0, 0, w, w);
    pontilhado(c, w, 700, "rgba(120,100,80,0.18)", 2);
    c.strokeStyle = "rgba(70,55,45,0.75)"; c.lineWidth = 1.6;
    for (let i = 0; i < 16; i++) {
      let x = rnd(i * 3) * w, y = rnd(i * 3 + 1) * w;
      c.beginPath(); c.moveTo(x, y);
      for (let j = 0; j < 6; j++) { x += (rnd(i * 17 + j) - 0.5) * 40; y += (rnd(i * 23 + j) - 0.3) * 30; c.lineTo(x, y); }
      c.stroke();
    }
    c.fillStyle = "rgba(160,150,140,0.5)"; // tinta descascada
    for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(rnd(i + 70) * w, rnd(i + 80) * w, 8 + rnd(i) * 8, 5, rnd(i + 3) * 3, 0, Math.PI * 2); c.fill(); }
  }, [2, 1], 512),
  luva: () => tex("luva", (c, w) => { c.fillStyle = TRAJE.tio.luva; c.fillRect(0, 0, w, w); for (let i = 0; i < 12; i++) { c.fillStyle = i % 3 ? TRAJE.tio.manteiga : "#C9A043"; c.beginPath(); c.ellipse(rnd(i + 5) * w, rnd(i + 15) * w, 22 + rnd(i) * 16, 14 + rnd(i + 2) * 10, rnd(i) * 3, 0, Math.PI * 2); c.fill(); } }),
  puido: () => tex("puido", (c, w) => {
    c.fillStyle = TRAJE.dudu.punho; c.fillRect(0, 0, w, w);
    pontilhado(c, w, 1200, "rgba(0,0,0,0.18)", 2);
    c.fillStyle = "rgba(230,225,200,0.45)"; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(rnd(i + 40) * w, w * 0.75, 20, 14, 0, 0, Math.PI * 2); c.fill(); }
    c.strokeStyle = "#D8D2B0"; c.lineWidth = 2; for (let i = 0; i < 30; i++) { const x = rnd(i + 60) * w; c.beginPath(); c.moveTo(x, w * 0.85); c.lineTo(x + (rnd(i) - 0.5) * 10, w); c.stroke(); }
  }, [3, 1]),
  capinha: () => tex("capinha", (c, w) => {
    c.fillStyle = TRAJE.dudu.capinha; c.fillRect(0, 0, w, w);
    c.strokeStyle = "#C9D2DC"; c.lineWidth = 4;
    const raios = [[0.62, 0.3], [0.2, 0.1], [0.9, 0.6], [0.35, 0.85], [0.8, 0.05]];
    for (const [x, y] of raios) { c.beginPath(); c.moveTo(w * 0.55, w * 0.4); c.lineTo(w * (0.55 + (x - 0.55) * 0.5), w * (0.4 + (y - 0.4) * 0.5) + 8); c.lineTo(w * x, w * y); c.stroke(); }
  }),
  vigia: () => tex("vigia", (c, w) => { c.fillStyle = "#1E2A44"; c.fillRect(0, 0, w, w); c.strokeStyle = TRAJE.pai.insignia; c.lineWidth = 14; c.strokeRect(8, 8, w - 16, w - 16); c.fillStyle = TRAJE.pai.insignia; c.font = "bold 72px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("VIGIA", w / 2, w / 2); }),
  uniforme: () => TECIDO.feltro(TRAJE.pai.uniforme),
  blusa: () => TECIDO.trico(TRAJE.mae.blusa),
  jeans: () => TECIDO.jeans(TRAJE.dudu.jeans),
  pano: () => tex("pano", (c, w) => { c.fillStyle = TRAJE.mae.pano; c.fillRect(0, 0, w, w); c.fillStyle = TRAJE.mae.panoListra; for (let i = 0; i < w; i += 48) c.fillRect(0, i, w, 10); }),
};

// ---------- material ----------
const cinza = (c: string) => { const k = new THREE.Color(c); const l = 0.3 * k.r + 0.59 * k.g + 0.11 * k.b; return new THREE.Color(l, l, l); };
const PB = React.createContext(false);
const Mat = ({ cor, map, brilho }: { cor: string; map?: THREE.Texture; brilho?: number }) => {
  const pb = React.useContext(PB);
  const c = pb ? cinza(cor) : new THREE.Color(cor);
  return <meshToonMaterial gradientMap={GRAD} color={map && !pb ? "#ffffff" : c} map={pb ? undefined : map} emissive={c} emissiveIntensity={brilho ?? 0} />;
};
type MP = { p?: V3; r?: V3; s?: V3; cor: string; map?: THREE.Texture; sem?: boolean; brilho?: number };
const Esf = ({ p, r, s, cor, map, sem, brilho, raioE = 1 }: MP & { raioE?: number }) => (
  <mesh position={p} rotation={r} scale={s} userData={{ sem }}><sphereGeometry args={[raioE, 24, 16]} /><Mat cor={cor} map={map} brilho={brilho} /></mesh>
);
const Tubo = ({ p, r, s, cor, map, sem, brilho, r1, r2, h, seg = 16 }: MP & { r1: number; r2?: number; h: number; seg?: number }) => (
  <mesh position={p} rotation={r} scale={s} userData={{ sem }}><cylinderGeometry args={[r1, r2 ?? r1, h, seg]} /><Mat cor={cor} map={map} brilho={brilho} /></mesh>
);
const Bloco = ({ p, r, s, cor, map, sem, d }: MP & { d: V3 }) => (
  <mesh position={p} rotation={r} scale={s} userData={{ sem }}><boxGeometry args={d} /><Mat cor={cor} map={map} /></mesh>
);

/** Calota de cabelo: cobre o topo e a nuca sem tapar o rosto. */
const Calota = ({ rc, cor, y = 0.1, frente = 0.45, nuca = 0.75, s = 1.06 }: { rc: number; cor: string; y?: number; frente?: number; nuca?: number; s?: number }) => (
  <group position={[0, rc * y, 0]}>
    <mesh scale={[rc * s, rc * s, rc * s]} rotation={[-0.35, 0, 0]}><sphereGeometry args={[1, 28, 16, 0, Math.PI * 2, 0, Math.PI * frente]} /><Mat cor={cor} /></mesh>
    <mesh scale={[rc * s * 0.98, rc * s, rc * s * 0.98]} rotation={[-Math.PI / 2 - 0.2, 0, 0]}><sphereGeometry args={[1, 28, 16, 0, Math.PI * 2, 0, Math.PI * nuca * 0.5]} /><Mat cor={cor} /></mesh>
  </group>
);

// ---------- partes ----------
/** Mão de desenho: palma, quatro dedos com a ponta redonda (meio dobrados) e o polegar. Os dedos descem (−y); `fecha` 0..1 dobra os dedos. */
const Mao = ({ r, cor, map, fecha = 0.25 }: { r: number; cor: string; map?: THREE.Texture; fecha?: number }) => (
  <group>
    <Esf p={[0, -r * 0.35, 0]} s={[r * 0.95, r * 0.95, r * 0.48]} cor={cor} map={map} />
    {[-1.5, -0.5, 0.5, 1.5].map((i) => {
      const h = r * (0.95 - Math.abs(i) * 0.12);
      return <group key={i} position={[i * r * 0.43, -r * 1.05, 0]} rotation={[fecha * 1.3, 0, -i * 0.07]}>
        <Tubo p={[0, -h / 2, 0]} r1={r * 0.21} r2={r * 0.19} h={h} cor={cor} map={map} />
        <Esf p={[0, -h, 0]} s={[r * 0.19, r * 0.19, r * 0.19]} cor={cor} map={map} />
      </group>;
    })}
    <group position={[r * 0.8, -r * 0.25, r * 0.12]} rotation={[0.3, 0, 0.75]}>
      <Tubo p={[0, -r * 0.35, 0]} r1={r * 0.25} r2={r * 0.21} h={r * 0.7} cor={cor} map={map} />
      <Esf p={[0, -r * 0.7, 0]} s={[r * 0.21, r * 0.21, r * 0.21]} cor={cor} map={map} />
    </group>
  </group>
);

/** Pulseira de miçanga do Dudu (punho esquerdo). */
const Pulseira = ({ k }: { k: number }) => <group position={[0, 0.06 * k, 0]} rotation={[0.2, 0, 0.15]}>{[...Array(12)].map((_, i) => {
  const a = (i / 12) * Math.PI * 2, rr = 0.072 * k;
  return <Esf key={i} p={[Math.cos(a) * rr, 0, Math.sin(a) * rr]} s={[0.0145, 0.0145, 0.0145]} cor={["#FF5A5F", "#F5D76E", "#4FC3F7", "#8FD5C9", "#F49AC2"][i % 5]} sem />;
})}</group>;

type Braco = [number, number]; // [frente, abertura] em radianos
const Membro = ({ lado, k, ombro, braco, manga, mangaMap, punho, pele, maoCor, maoMap, curta, objeto }: {
  lado: 1 | -1; k: number; ombro: V3; braco: Braco; manga: string; mangaMap?: THREE.Texture; punho?: string; pele: string; maoCor?: string; maoMap?: THREE.Texture; curta?: boolean; objeto?: React.ReactNode;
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
        {punho && <>
          <Tubo p={[0, -b + 0.02 * k, 0]} r1={rb * 1.02} h={0.06 * k} cor={punho} map={T.puido()} />
          {[...Array(9)].map((_, i) => { const a = (i / 9) * Math.PI * 2 + 0.3; return <Tubo key={i} p={[Math.cos(a) * rb * 0.98, -b - 0.012 * k - rnd(i) * 0.01 * k, Math.sin(a) * rb * 0.98]} r={[(rnd(i + 3) - 0.5) * 0.6, 0, (rnd(i + 4) - 0.5) * 0.6]} r1={0.0018} h={0.018 * k + rnd(i + 1) * 0.015 * k} cor="#D8D2B0" sem seg={4} />; })}
        </>}
        <group position={[0, -b - 0.06 * k, 0]} scale={[lado, 1, 1]}>
          <Mao r={0.058 * k} cor={maoCor ?? pele} map={maoMap} />
          {objeto}
        </group>
      </group>
    </group>
  );
};

const Perna = ({ lado, k, yQ, pose, calca, calcaMap, sapato, sola, pele, curta }: {
  lado: 1 | -1; k: number; yQ: number; pose: Pose; calca: string; calcaMap?: THREE.Texture; sapato: React.ReactNode; sola?: string; pele: string; curta?: boolean;
}) => {
  const coxa = 0.38 * k, canela = 0.36 * k, rp = 0.078 * k;
  const ang = pose === "em_pe" ? [0, 0] : pose === "sentado" ? [-Math.PI / 2, Math.PI / 2] : [-Math.PI / 2, 0];
  return (
    <group position={[lado * 0.095 * k, yQ, 0]} rotation={[ang[0], 0, pose === "chao" ? lado * 0.18 : 0]}>
      <Tubo p={[0, -coxa / 2, 0]} r1={rp} r2={rp * 0.85} h={coxa} cor={calca} map={calcaMap} />
      <group position={[0, -coxa, 0]} rotation={[ang[1], 0, 0]}>
        <Esf s={[rp * 0.86, rp * 0.86, rp * 0.86]} cor={calca} map={calcaMap} />
        <Tubo p={[0, -canela / 2, 0]} r1={rp * 0.8} r2={rp * 0.62} h={canela} cor={curta ? pele : calca} map={curta ? undefined : calcaMap} />
        <group position={[0, -canela - 0.02 * k, 0.03 * k]}>{sapato}</group>
      </group>
    </group>
  );
};

const Sapato = ({ k, cor, sola, orelhas }: { k: number; cor: string; sola?: string; orelhas?: string }) => (
  <group>
    <Esf p={[0, 0.02 * k, 0.03 * k]} s={[0.07 * k, 0.05 * k, 0.13 * k]} cor={cor} />
    {sola && <Bloco p={[0, -0.018 * k, 0.03 * k]} d={[0.13 * k, 0.025 * k, 0.26 * k]} cor={sola} />}
    {orelhas && <>
      <Esf p={[0.035 * k, 0.07 * k, 0.1 * k]} s={[0.022 * k, 0.035 * k, 0.012 * k]} cor={orelhas} />
      <Esf p={[-0.035 * k, 0.07 * k, 0.1 * k]} s={[0.022 * k, 0.035 * k, 0.012 * k]} cor={orelhas} />
      <Esf p={[0.018 * k, 0.05 * k, 0.15 * k]} s={[0.008 * k, 0.008 * k, 0.008 * k]} cor="#1B1214" sem />
      <Esf p={[-0.018 * k, 0.05 * k, 0.15 * k]} s={[0.008 * k, 0.008 * k, 0.008 * k]} cor="#1B1214" sem />
    </>}
  </group>
);

/** Chinelo de couro: sola, tira e o pé aparecendo. */
const Chinelo = ({ k, cor, pele }: { k: number; cor: string; pele: string }) => (
  <group>
    <Bloco p={[0, -0.018 * k, 0.03 * k]} d={[0.13 * k, 0.03 * k, 0.27 * k]} cor={cor} />
    <Esf p={[0, 0.015 * k, 0.04 * k]} s={[0.058 * k, 0.035 * k, 0.12 * k]} cor={pele} />
    <mesh position={[0, 0.02 * k, 0.05 * k]} rotation={[0, 0, 0]}><torusGeometry args={[0.06 * k, 0.014 * k, 6, 16, Math.PI]} /><Mat cor="#4A3020" /></mesh>
  </group>
);

export type Olhos = "normal" | "vidrado" | "fechado" | "arregalado";
const Olho = ({ x, rc, iris, olhos, brilhoIris, pele, tam = 1, cilios }: { x: number; rc: number; iris: string; olhos: Olhos; brilhoIris?: number; pele: string; tam?: number; cilios?: boolean }) => {
  const re = rc * 0.27 * tam * (olhos === "arregalado" ? 1.15 : 1);
  const z = rc * 0.84;
  return (
    <group position={[x, rc * 0.08, z]} rotation={[0, x * 0.9 / rc * 0.35, 0]}>
      <Esf s={[re, re * 1.1, re * 0.55]} cor="#FAF7F0" sem />
      {olhos !== "fechado" && <>
        <Esf p={[0, -re * 0.05, re * 0.42]} s={[re * 0.62, re * 0.66, re * 0.2]} cor={iris} sem brilho={brilhoIris} />
        <Esf p={[0, -re * 0.05, re * 0.52]} s={[re * (olhos === "vidrado" ? 0.18 : 0.32), re * (olhos === "vidrado" ? 0.18 : 0.34), re * 0.1]} cor="#140C0A" sem />
        {olhos !== "vidrado" && <Esf p={[re * 0.2, re * 0.25, re * 0.6]} s={[re * 0.14, re * 0.14, re * 0.05]} cor="#FFFFFF" sem brilho={1} />}
      </>}
      {cilios && olhos !== "fechado" && [0, 1, 2].map((i) => <Bloco key={i} p={[(x > 0 ? 1 : -1) * re * (0.6 + i * 0.18), re * (0.95 - i * 0.12), re * 0.3]} r={[0, 0, (x > 0 ? -1 : 1) * (0.6 + i * 0.35)]} d={[re * 0.32, re * 0.07, re * 0.05]} cor="#1B1214" sem />)}
      {/* pálpebra de cima (fechado = cobre tudo) */}
      <mesh position={[0, olhos === "fechado" ? 0 : re * 0.62, re * 0.05]} scale={[re * 1.06, olhos === "fechado" ? re * 1.12 : re * 0.5, re * 0.6]}>
        <sphereGeometry args={[1, 20, 12, 0, Math.PI * 2, 0, olhos === "fechado" ? Math.PI : Math.PI / 2]} />
        <Mat cor={pele} />
      </mesh>
    </group>
  );
};

export type Pose = "em_pe" | "sentado" | "chao";
export type Props = {
  tipo: Tipo; p?: V3; ry?: number; pose?: Pose; olhos?: Olhos; bracoE?: Braco; bracoD?: Braco;
  cabeca?: V3; boca?: number; pb?: boolean; escala?: number; assento?: number; sorrisoReal?: number;
  /** objeto na mão direita no lugar do de sempre (ex.: a gaita do Vô) */ maoD?: React.ReactNode;
};

/** Formato do tronco de cada um (raio, altura acima do quadril, em k). */
const PERFIS: Record<Tipo, Perfil> = {
  dudu: [[0.15, -0.09], [0.18, 0], [0.175, 0.15], [0.185, 0.32], [0.2, 0.47], [0.19, 0.55], [0.13, 0.61], [0.07, 0.64]],
  mae: [[0.17, -0.09], [0.21, 0], [0.175, 0.16], [0.165, 0.28], [0.2, 0.44], [0.185, 0.54], [0.12, 0.61], [0.065, 0.64]],
  bia: [[0.17, -0.09], [0.2, 0], [0.215, 0.18], [0.205, 0.35], [0.19, 0.48], [0.13, 0.58], [0.07, 0.64]],
  vo: PERFIL_BARRIGA,
  pai: [[0.16, -0.09], [0.19, 0], [0.195, 0.16], [0.215, 0.33], [0.235, 0.47], [0.225, 0.55], [0.14, 0.61], [0.075, 0.64]],
  tio: PERFIL_ADULTO,
};
/** Rosto de cada um: escala da cabeça [largura, altura, fundura], tamanho dos olhos e cílios. */
const ROSTO: Record<Tipo, { s: V3; olho: number; cilios?: boolean; queixo?: number }> = {
  dudu: { s: [1, 1.02, 0.96], olho: 1 },
  mae: { s: [0.94, 1.06, 0.95], olho: 0.92, cilios: true },
  bia: { s: [1.04, 0.98, 0.98], olho: 1.12, cilios: true },
  vo: { s: [1.02, 1.0, 0.96], olho: 0.85 },
  pai: { s: [1.06, 1.0, 0.98], olho: 0.82, queixo: 1 },
  tio: { s: [1, 1.04, 0.96], olho: 1.05 },
};

export const Personagem = (props: Props) => {
  const { tipo, p = [0, 0, 0], ry = 0, pose = "em_pe", olhos = "normal", bracoE = [0, 0.1], bracoD = [0, 0.1], cabeca = [0, 0, 0], pb = false, escala = 1, assento = 0.45 } = props;
  const v = VISUAL[tipo];
  const ref = useRef<THREE.Group>(null);
  useContorno(ref);
  const boca = props.boca ?? (tipo === "bia" ? 0.35 : 0);
  const rc = v.rc;
  const k = (v.altura - 2 * rc) / 1.48;
  const perna = 0.78 * k;
  const yQ = pose === "em_pe" ? perna : pose === "sentado" ? assento : 0.1 * k;
  const P: Perfil = PERFIS[tipo];
  const ombroY = yQ + 0.52 * k;
  const ombroX = (raio(P, 0.52) + 0.03) * k;
  const yCab = yQ + 0.7 * k + rc;

  const roupa = useMemo(() => {
    switch (tipo) {
      case "dudu": return { tronco: TRAJE.dudu.moletom, map: T.moletom(), manga: TRAJE.dudu.moletom, mangaMap: T.moletom(), punho: TRAJE.dudu.punho, calca: TRAJE.dudu.jeans, calcaMap: T.jeans() };
      case "mae": return { tronco: TRAJE.mae.blusa, map: T.blusa(), manga: TRAJE.mae.blusa, mangaMap: T.blusa(), curta: true, calca: TRAJE.mae.calca };
      case "bia": return { tronco: TRAJE.bia.pijama, map: T.estrelas(), manga: TRAJE.bia.pijama, mangaMap: T.estrelas(), calca: TRAJE.bia.pijama, calcaMap: T.estrelas() };
      case "vo": return { tronco: TRAJE.vo.xadrez1, map: T.xadrez(), manga: TRAJE.vo.xadrez1, mangaMap: T.xadrez(), curta: true, calca: TRAJE.vo.calca };
      case "pai": return { tronco: TRAJE.pai.uniforme, map: T.uniforme(), manga: TRAJE.pai.uniforme, mangaMap: T.uniforme(), calca: TRAJE.pai.calca };
      case "tio": return { tronco: TRAJE.tio.terno, map: T.lantejoula(), manga: TRAJE.tio.terno, mangaMap: T.lantejoula(), calca: TRAJE.tio.calca };
    }
  }, [tipo]) as { tronco: string; map?: THREE.Texture; manga: string; mangaMap?: THREE.Texture; punho?: string; calca: string; calcaMap?: THREE.Texture; curta?: boolean };

  const sapato =
    tipo === "dudu" ? <Sapato k={k} cor={TRAJE.dudu.tenis} sola={TRAJE.dudu.sola} /> :
    tipo === "mae" ? <Sapato k={k} cor={TRAJE.mae.chinelo} sola="#1B1214" /> :
    tipo === "bia" ? <Sapato k={k * 1.3} cor={TRAJE.bia.chinelo} orelhas={TRAJE.bia.chinelo} /> :
    tipo === "vo" ? <Chinelo k={k} cor={TRAJE.vo.chinelo} pele={v.pele} /> :
    tipo === "pai" ? <Sapato k={k} cor={TRAJE.pai.botina} sola="#1B1214" /> :
    <Sapato k={k} cor={TRAJE.tio.sapato} sola="#000" />;

  // objetos nas mãos
  const objD =
    tipo === "dudu" ? <group position={[0, -0.05 * k, 0.04 * k]} rotation={[-0.4, 0, 0]}>
      <Bloco d={[0.075, 0.15, 0.012]} cor={TRAJE.dudu.capinha} map={T.capinha()} />
      <Bloco p={[0, 0, 0.007]} d={[0.066, 0.135, 0.002]} cor="#0B0F14" sem />
      {[[0.7, 0.05], [-0.4, 0.04], [2.2, 0.035]].map(([a, l], i) => <Bloco key={i} p={[0.014 + Math.cos(a + 1.57) * l / 2, 0.035 + Math.sin(a + 1.57) * l / 2, 0.0085]} r={[0, 0, a]} d={[0.0022, l, 0.001]} cor="#C9D2DC" sem />)}
    </group> :
    tipo === "tio" ? <group position={[0, -0.02 * k, 0.05 * k]} rotation={[0.9, 0, 0]}>
      <Tubo p={[0, 0.06, 0]} r1={0.022} r2={0.014} h={0.16} cor={TRAJE.tio.microfone} />
      <Esf p={[0, 0.16, 0]} s={[0.045, 0.05, 0.045]} cor={TRAJE.tio.microfone} />
      <Tubo p={[0, 0.16, 0]} r1={0.047} h={0.012} cor="#8A6A1E" />
      <mesh position={[0, -0.02, 0]} userData={{ sem: true }}>
        <tubeGeometry args={[new THREE.CatmullRomCurve3(Array.from({ length: 30 }, (_, i) => new THREE.Vector3(0.03 * Math.cos(i * 1.3), -i * 0.012, 0.03 * Math.sin(i * 1.3)))), 80, 0.005, 6]} />
        <Mat cor="#1B1214" />
      </mesh>
    </group> : null;
  const objE =
    tipo === "dudu" ? <Pulseira k={k} /> :
    tipo === "bia" ? <group position={[0, -0.02, 0.05 * k]}>
      <Tubo r1={0.022} h={0.05} cor={TRAJE.bia.potinho} />
      <Tubo p={[0, 0.03, 0]} r1={0.024} h={0.014} cor="#FFFFFF" />
    </group> : null;

  const cab = (
    <group position={[0, yCab, 0]} rotation={cabeca}>
      {/* cabeça */}
      <Esf s={[rc * ROSTO[tipo].s[0], rc * ROSTO[tipo].s[1], rc * ROSTO[tipo].s[2]]} cor={v.pele} map={tipo === "tio" ? T.rachada() : undefined} />
      {ROSTO[tipo].queixo && <Esf p={[0, -rc * 0.5, rc * 0.25]} s={[rc * 0.78, rc * 0.45, rc * 0.68]} cor={v.pele} />}
      <Esf p={[rc * 0.98, 0, 0]} s={[rc * 0.17, rc * 0.24, rc * 0.1]} cor={v.pele} />
      <Esf p={[-rc * 0.98, 0, 0]} s={[rc * 0.17, rc * 0.24, rc * 0.1]} cor={v.pele} />
      <Esf p={[0, -rc * 0.18, rc * 0.95]} s={[rc * 0.13, rc * 0.11, rc * 0.1]} cor={v.pele} />
      {/* bochechas */}
      {tipo !== "tio" && <>
        <Esf p={[rc * 0.55, -rc * 0.3, rc * 0.74]} s={[rc * 0.15, rc * 0.08, rc * 0.04]} cor="#E07A6A" sem />
        <Esf p={[-rc * 0.55, -rc * 0.3, rc * 0.74]} s={[rc * 0.15, rc * 0.08, rc * 0.04]} cor="#E07A6A" sem />
      </>}
      <Olho x={rc * 0.36} rc={rc} iris={v.iris} olhos={olhos} brilhoIris={tipo === "tio" ? 0.7 : 0} pele={v.pele} tam={ROSTO[tipo].olho} cilios={ROSTO[tipo].cilios} />
      <Olho x={-rc * 0.36} rc={rc} iris={v.iris} olhos={olhos} brilhoIris={tipo === "tio" ? 0.7 : 0} pele={v.pele} tam={ROSTO[tipo].olho} cilios={ROSTO[tipo].cilios} />
      {/* sobrancelhas */}
      {[1, -1].map((l) => <Bloco key={l} p={[l * rc * 0.36, rc * 0.44, rc * 0.88]} r={[0, 0, l * (tipo === "tio" ? 0.35 : 0.08)]} d={[rc * 0.36, rc * (tipo === "vo" || tipo === "pai" ? 0.1 : 0.07), rc * 0.06]} cor={tipo === "tio" ? "#1B1214" : tipo === "vo" ? "#E4E1DA" : v.cabelo} sem />)}
      {/* boca de verdade: lábio + interior que abre */}
      <group position={[0, -rc * (tipo === "tio" ? 0.36 : 0.45), rc * (tipo === "tio" ? 0.92 : 0.86)]}>
        <Esf s={[rc * 0.2, rc * (0.03 + 0.12 * boca), rc * 0.05]} cor="#3A0F12" sem />
        <Esf p={[0, rc * (0.035 + 0.12 * boca), 0.004]} s={[rc * 0.2, rc * 0.025, rc * 0.04]} cor={tipo === "tio" ? "#C9BFB2" : "#B65A4E"} sem />
        {tipo === "bia" && boca > 0.15 && [-1, 1].map((l) => <Bloco key={l} p={[l * rc * 0.07, rc * (0.02 + 0.08 * boca), rc * 0.035]} d={[rc * 0.09, rc * 0.05, 0.002]} cor="#FFFFFF" sem />)}
      </group>
      {/* sorriso pintado do Tio, de orelha a orelha, que não acompanha a boca */}
      {tipo === "tio" && <group scale={[1, 1, 0.97]}><mesh position={[0, -rc * 0.24, 0]} rotation={[Math.PI / 2 + 0.32, 0, Math.PI * 0.04]} scale={[1, 1, 0.5]} userData={{ sem: true }}>
        <torusGeometry args={[rc * 0.985, rc * 0.07, 8, 56, Math.PI * 0.92]} />
        <Mat cor={TRAJE.tio.sorriso} />
      </mesh></group>}
      {/* cabelos */}
      {tipo === "dudu" && <>
        <Calota rc={rc} cor={v.cabelo} frente={0.42} />
        {[...Array(7)].map((_, i) => <mesh key={i} position={[(i - 3) * rc * 0.22, rc * 0.82, rc * 0.45 - Math.abs(i - 3) * rc * 0.05]} rotation={[0.9, 0, (i - 3) * 0.2]}><coneGeometry args={[rc * 0.16, rc * 0.42, 6]} /><Mat cor={v.cabelo} /></mesh>)}
      </>}
      {tipo === "mae" && <>
        <Calota rc={rc} cor={v.cabelo} frente={0.4} s={1.05} />
        <Esf p={[0, rc * 1.02, -rc * 0.32]} s={[rc * 0.42, rc * 0.38, rc * 0.42]} cor={v.cabelo} />
        <Tubo p={[0, rc * 1.08, -rc * 0.3]} r={[0, 0, 1.15]} r1={rc * 0.055} h={rc * 1.25} cor={TRAJE.mae.caneta} />
        <mesh position={[rc * 0.6, rc * 1.35, -rc * 0.3]} rotation={[0, 0, 1.15 - Math.PI / 2]}><coneGeometry args={[rc * 0.055, rc * 0.14, 8]} /><Mat cor="#F0E6C8" /></mesh>
      </>}
      {tipo === "bia" && <>
        <Calota rc={rc} cor={v.cabelo} frente={0.42} />
        {[1, -1].map((l) => <group key={l}>
          <Esf p={[l * rc * 1.12, rc * 0.25, -rc * 0.2]} s={[rc * 0.3, rc * 0.42, rc * 0.3]} cor={v.cabelo} />
          <Tubo p={[l * rc * 0.98, rc * 0.42, -rc * 0.2]} r={[0, 0, l * 0.9]} r1={rc * 0.09} h={rc * 0.08} cor={TRAJE.bia.elastico} />
        </group>)}
      </>}
      {tipo === "vo" && <>
        <mesh position={[0, rc * 0.08, 0]} rotation={[Math.PI / 2 - 0.2, 0, Math.PI * 0.97]}><torusGeometry args={[rc * 0.94, rc * 0.16, 10, 30, Math.PI * 1.06]} /><Mat cor={v.cabelo} /></mesh>
        <Esf p={[0, -rc * 0.3, rc * 0.92]} s={[rc * 0.36, rc * 0.1, rc * 0.1]} cor={v.cabelo} />
        {/* óculos remendado */}
        {[1, -1].map((l) => <mesh key={l} position={[l * rc * 0.36, rc * 0.08, rc * 1.06]} userData={{ sem: true }}><torusGeometry args={[rc * 0.27, rc * 0.035, 8, 24]} /><Mat cor={TRAJE.vo.oculos} /></mesh>)}
        <Bloco p={[0, rc * 0.1, rc * 1.06]} d={[rc * 0.2, rc * 0.035, rc * 0.03]} cor={TRAJE.vo.oculos} sem />
        {[0.7, -0.7].map((a) => <Bloco key={a} p={[0, rc * 0.1, rc * 1.1]} r={[0, 0, a]} d={[rc * 0.24, rc * 0.08, rc * 0.02]} cor={TRAJE.vo.esparadrapo} />)}
        {[1, -1].map((l) => <Bloco key={l} p={[l * rc * 0.68, rc * 0.1, rc * 0.4]} r={[0, l * 1.35, 0]} d={[rc * 1.1, rc * 0.035, rc * 0.03]} cor={TRAJE.vo.oculos} sem />)}
      </>}
      {tipo === "pai" && <>
        <Calota rc={rc} cor={v.cabelo} frente={0.36} s={1.04} />
        <Esf p={[0, -rc * 0.52, rc * 0.42]} s={[rc * 0.66, rc * 0.4, rc * 0.52]} cor="#8E5C3C" sem />
      </>}
      {tipo === "tio" && [...Array(46)].map((_, i) => {
        const a = rnd(i) * Math.PI * 2, e = 0.15 + rnd(i + 99) * 1.05;
        const x = Math.cos(a) * Math.sin(e) * rc * 1.0, y = Math.cos(e) * rc * 1.0 + rc * 0.12, z = Math.sin(a) * Math.sin(e) * rc * 1.0 - rc * 0.05;
        if (z > rc * 0.55 && y < rc * 0.75) return null; // deixa a testa livre
        return <group key={i} position={[x, y, z]} rotation={[rnd(i + 1) * 3, rnd(i + 2) * 3, 0]}>
          <Esf s={[rc * 0.13, rc * 0.11, rc * 0.12]} cor={rnd(i + 5) > 0.7 ? "#F2D27A" : v.cabelo} />
          <Esf p={[rc * 0.08, rc * 0.06, 0]} s={[rc * 0.08, rc * 0.08, rc * 0.08]} cor={v.cabelo} />
          <Esf p={[-rc * 0.07, rc * 0.05, rc * 0.03]} s={[rc * 0.07, rc * 0.07, rc * 0.07]} cor={v.cabelo} />
        </group>;
      })}
    </group>
  );

  // detalhes do traje presos ao tronco
  const frente = (y: number) => raio(P, y) * k; // raio do tronco na altura y (em k, acima do quadril)
  const detalhes = (
    <group position={[0, yQ, 0]}>
      {tipo === "dudu" && <>
        {/* capuz nas costas, bolso canguru e cordões */}
        <Esf p={[0, 0.6 * k, -0.12 * k]} s={[0.17 * k, 0.09 * k, 0.1 * k]} cor={TRAJE.dudu.moletom} map={T.moletom()} />
        <Bloco p={[0, 0.12 * k, frente(0.12) + 0.004]} d={[0.24 * k, 0.12 * k, 0.012]} cor="#46522B" />
        {[1, -1].map((l) => <Tubo key={l} p={[l * 0.04 * k, 0.5 * k, frente(0.5) + 0.006]} r1={0.005} h={0.1 * k} cor="#D8D2C2" />)}
        <Tubo p={[0, -0.04 * k, 0]} r1={frente(0) + 0.006} h={0.06 * k} cor={TRAJE.dudu.punho} />
      </>}
      {tipo === "mae" && <>
        {/* pano de prato no ombro esquerdo */}
        <mesh position={[0.1 * k, 0.535 * k, 0]} rotation={[Math.PI / 2, 0, Math.PI / 2]} scale={[1, 1, 1]}>
          <cylinderGeometry args={[frente(0.55) * 0.82, frente(0.55) * 0.82, 0.09 * k, 20, 1, true, -0.35, Math.PI + 0.7]} />
          <meshToonMaterial gradientMap={GRAD} map={T.pano()} side={THREE.DoubleSide} />
        </mesh>
        <Bloco p={[0.1 * k, 0.36 * k, frente(0.36) + 0.008]} r={[0.08, 0, 0.06]} d={[0.09 * k, 0.3 * k, 0.01]} cor={TRAJE.mae.pano} map={T.pano()} />
        <Bloco p={[0.1 * k, 0.4 * k, -frente(0.4) - 0.008]} r={[-0.08, 0, -0.04]} d={[0.09 * k, 0.24 * k, 0.01]} cor={TRAJE.mae.pano} map={T.pano()} />
        <mesh position={[0, 0.6 * k, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.075 * k, 0.012 * k, 6, 20]} /><Mat cor="#8A3322" /></mesh>
      </>}
      {tipo === "bia" && <>
        {[0.42, 0.3, 0.18].map((y) => <Esf key={y} p={[0, y * k, frente(y) + 0.003]} s={[0.014, 0.014, 0.006]} cor="#FFFFFF" />)}
        <mesh position={[0, 0.6 * k, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.08 * k, 0.015 * k, 6, 20]} /><Mat cor={TRAJE.bia.estrela} /></mesh>
      </>}
      {tipo === "vo" && <>
        {[0.46, 0.34, 0.22, 0.1].map((y) => <Esf key={y} p={[0, y * k, frente(y) + 0.003]} s={[0.012, 0.012, 0.005]} cor="#EDE8DC" />)}
        <Bloco p={[0, 0.27 * k, frente(0.27)]} d={[0.012, 0.42 * k, 0.006]} cor={TRAJE.vo.xadrez2} />
        {/* bolso com a gaita */}
        <Bloco p={[0.1 * k, 0.4 * k, frente(0.4) + 0.006]} d={[0.11 * k, 0.1 * k, 0.012]} cor={TRAJE.vo.xadrez2} />
        <Bloco p={[0.1 * k, 0.48 * k, frente(0.4) + 0.012]} r={[0, 0, 0.12]} d={[0.15 * k, 0.06 * k, 0.03]} cor={TRAJE.vo.gaita} />
        {[0, 1, 2, 3, 4, 5].map((i) => <Bloco key={i} p={[0.1 * k - 0.055 * k + i * 0.022 * k, 0.48 * k + (i - 2.5) * 0.0026 * k, frente(0.4) + 0.028]} d={[0.009, 0.016, 0.002]} cor="#2A2A2A" sem />)}
        {/* cinto e fivela */}
        <Tubo p={[0, 0.0, 0]} r1={frente(0) + 0.006} h={0.05 * k} cor={TRAJE.vo.cinto} />
        <Bloco p={[0, 0, frente(0) + 0.008]} d={[0.05 * k, 0.04 * k, 0.01]} cor="#C9A14A" />
        <mesh position={[0, 0.6 * k, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.07 * k, 0.018 * k, 6, 20]} /><Mat cor={TRAJE.vo.xadrez2} /></mesh>
      </>}
      {tipo === "pai" && <>
        {[0.46, 0.34, 0.22, 0.1].map((y) => <Esf key={y} p={[0, y * k, frente(y) + 0.003]} s={[0.012, 0.012, 0.005]} cor="#2B2E33" />)}
        {[1, -1].map((l) => <Bloco key={l} p={[l * 0.11 * k, 0.4 * k, frente(0.4) + 0.006]} d={[0.11 * k, 0.1 * k, 0.012]} cor="#5E6369" />)}
        {/* lanterna presa no peito */}
        <Bloco p={[0, 0.32 * k, frente(0.32) + 0.004]} r={[0, 0, -0.75]} d={[0.035 * k, 0.62 * k, 0.008]} cor="#2B2E33" />
        <group position={[-0.11 * k, 0.46 * k, frente(0.46) + 0.045]} rotation={[Math.PI / 2, 0, 0]}>
          <Tubo r1={0.04} r2={0.032} h={0.13} cor={TRAJE.pai.lanterna} />
          <Tubo p={[0, 0.066, 0]} r1={0.043} h={0.01} cor="#55595F" />
          <Tubo p={[0, 0.072, 0]} r1={0.034} h={0.004} cor={TRAJE.pai.lente} sem brilho={0.9} />
        </group>
        <Bloco p={[0.11 * k, 0.5 * k, frente(0.5) + 0.009]} d={[0.11 * k, 0.11 * k, 0.006]} cor="#1E2A44" map={T.vigia()} />
        {[1, -1].map((l) => <Bloco key={"d" + l} p={[l * 0.17 * k, 0.56 * k, 0]} r={[0, 0, l * -0.25]} d={[0.12 * k, 0.018 * k, 0.12 * k]} cor="#55595F" />)}
        {[1, -1].map((l) => <Bloco key={"g" + l} p={[l * 0.05 * k, 0.62 * k, 0.045 * k]} r={[0.5, 0, l * 0.5]} d={[0.07 * k, 0.05 * k, 0.012]} cor="#5E6369" />)}
        <Tubo p={[0, 0.0, 0]} r1={frente(0) + 0.006} h={0.05 * k} cor="#1B1214" />
        <mesh position={[0, 0.6 * k, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.075 * k, 0.02 * k, 6, 20]} /><Mat cor="#5E6369" /></mesh>
      </>}
      {tipo === "tio" && <>
        {/* camisa branca, lapelas, gravata-borboleta, flor e botões */}
        <Bloco p={[0, 0.44 * k, frente(0.44) - 0.01]} d={[0.1 * k, 0.26 * k, 0.03]} cor="#F4F1EA" />
        {[1, -1].map((l) => <Bloco key={l} p={[l * 0.085 * k, 0.44 * k, frente(0.44) + 0.004]} r={[0, 0, l * -0.32]} d={[0.055 * k, 0.26 * k, 0.012]} cor="#43196B" />)}
        <group position={[0, 0.58 * k, frente(0.58) + 0.02]}>
          {[1, -1].map((l) => <mesh key={l} position={[l * 0.055 * k, 0, 0]} rotation={[0, 0, l * Math.PI / 2]} scale={[1, 1, 0.45]}><coneGeometry args={[0.055 * k, 0.1 * k, 4]} /><Mat cor={TRAJE.tio.gravata} /></mesh>)}
          <Esf s={[0.026 * k, 0.026 * k, 0.02 * k]} cor="#D81B78" />
        </group>
        <group position={[0.14 * k, 0.48 * k, frente(0.48) + 0.012]}>
          {[0, 1, 2, 3, 4].map((i) => <Esf key={i} p={[Math.cos(i * 1.256) * 0.018 * k, Math.sin(i * 1.256) * 0.018 * k, 0]} s={[0.015 * k, 0.015 * k, 0.01 * k]} cor={TRAJE.tio.flor} />)}
          <Esf s={[0.01 * k, 0.01 * k, 0.01 * k]} cor="#F5D76E" />
        </group>
        {[0.2, 0.08].map((y) => <Esf key={y} p={[0, y * k, frente(y) + 0.006]} s={[0.016, 0.016, 0.006]} cor="#E3C8FF" />)}
        <Tubo p={[0, -0.04 * k, 0]} r1={frente(0) + 0.01} r2={frente(0) + 0.03} h={0.12 * k} cor={TRAJE.tio.terno} map={T.lantejoula()} />
      </>}
    </group>
  );

  return (
    <PB.Provider value={pb}>
      <group position={p} rotation={[0, ry, 0]} scale={escala} ref={ref}>
        <mesh position={[0, yQ, 0]} geometry={torno(P, k)} userData={{}}><Mat cor={roupa.tronco} map={roupa.map} /></mesh>
        {/* pescoço */}
        <Tubo p={[0, yQ + 0.66 * k, 0]} r1={0.06 * k} h={0.12 * k} cor={v.pele} />
        {detalhes}
        <Membro lado={1} k={k} ombro={[ombroX, ombroY, 0]} braco={bracoE} manga={roupa.manga} mangaMap={roupa.mangaMap} punho={roupa.punho} pele={v.pele} curta={roupa.curta}
          maoCor={tipo === "tio" ? TRAJE.tio.luva : undefined} maoMap={tipo === "tio" ? T.luva() : undefined} objeto={objE} />
        <Membro lado={-1} k={k} ombro={[-ombroX, ombroY, 0]} braco={bracoD} manga={roupa.manga} mangaMap={roupa.mangaMap} punho={roupa.punho} pele={v.pele} curta={roupa.curta}
          maoCor={tipo === "tio" ? TRAJE.tio.luva : undefined} maoMap={tipo === "tio" ? T.luva() : undefined} objeto={props.maoD ?? objD} />
        <Perna lado={1} k={k} yQ={yQ} pose={pose} calca={roupa.calca} calcaMap={roupa.calcaMap} sapato={sapato} pele={v.pele} />
        <Perna lado={-1} k={k} yQ={yQ} pose={pose} calca={roupa.calca} calcaMap={roupa.calcaMap} sapato={sapato} pele={v.pele} />
        {cab}
      </group>
    </PB.Provider>
  );
};

/** Braço do Dudu na câmera (POV), em coordenadas de câmera (−z à frente). A manga sai do canto de baixo até `mao`.
 *  lado 1 = mão esquerda do Dudu (com a pulseira), que aparece à esquerda da tela. */
export const BracoPOV = ({ lado, mao, giro = [0, 0, 0], dedos, objeto }: { lado: 1 | -1; mao: V3; giro?: V3; dedos?: V3; objeto?: React.ReactNode }) => {
  const ref = useRef<THREE.Group>(null);
  useContorno(ref);
  const k = (VISUAL.dudu.altura - 2 * VISUAL.dudu.rc) / 1.48, rb = 0.062 * k;
  const ombro = new THREE.Vector3(-lado * 0.3, -0.48, -0.1), m = new THREE.Vector3(...mao);
  const dir = m.clone().sub(ombro), comp = dir.length();
  const ang = (d: THREE.Vector3) => { const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); return [e.x, e.y, e.z] as V3; };
  const rot = ang(dir), rotMao = dedos ? ang(new THREE.Vector3(...dedos)) : rot; // `dedos`: para onde os dedos apontam (coordenadas de câmera)
  const meio = ombro.clone().add(m).multiplyScalar(0.5);
  return (
    <group ref={ref}>
      <Tubo p={meio.toArray() as V3} r={rot} r1={rb * 0.85} r2={rb * 1.15} h={comp} cor={TRAJE.dudu.moletom} map={T.moletom()} />
      <group position={mao} rotation={rot}>
        <Tubo p={[0, 0.01, 0]} r1={rb * 1.0} h={0.06 * k} cor={TRAJE.dudu.punho} map={T.puido()} />
        {lado === 1 && <group position={[0, -0.01, 0]}><Pulseira k={k} /></group>}
      </group>
      <group position={mao} rotation={rotMao}>
        <group position={[0, 0.05 * k, 0]} rotation={giro} scale={[lado, 1, 1]}>
          <group position={[0, 0.02, 0]} rotation={[Math.PI, 0, 0]}><Mao r={0.058 * k} cor={VISUAL.dudu.pele} fecha={0.1} /></group>
          {objeto}
        </group>
      </group>
    </group>
  );
};

// Personagens 3D de "As Duas Cidades". Um componente para todos; o visual de cada um sai de VISUAL[tipo].
// Convenção: o personagem olha para +z; a esquerda dele é +x. Medidas em metros.
// Corpo: k = (altura − 2·rc) / 1,48 → perna 0,78k · tronco 0,64k · pescoço 0,06k · cabeça 2·rc.
// Base (corpo, mãos de 4 dedos + polegar, olhos, braço do POV) veio da Noite Feliz; trajes, rostos e cabelos são desta série.
import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { GRAD, rnd } from "./pecas";
import { PERFIL_ADULTO, Perfil, TECIDO, raio, tex, torno, useContorno, pontilhado } from "./acabamento";

export type Tipo = "davi" | "mae" | "bento" | "prefeito" | "molhado" | "molhada" | "morador" | "moradora";
type V3 = [number, number, number];

export const VISUAL: Record<Tipo, { altura: number; rc: number; pele: string; iris: string; cabelo: string }> = {
  davi: { altura: 1.7, rc: 0.18, pele: "#A86F4C", iris: "#3A2416", cabelo: "#1C1410" },
  mae: { altura: 1.64, rc: 0.164, pele: "#9C6648", iris: "#3A2416", cabelo: "#22160F" },
  bento: { altura: 1.15, rc: 0.17, pele: "#A86F4C", iris: "#4A2E1E", cabelo: "#1C1410" },
  prefeito: { altura: 1.8, rc: 0.178, pele: "#E2B596", iris: "#6E8FA8", cabelo: "#C9C4BA" },
  molhado: { altura: 1.74, rc: 0.176, pele: "#A3B3AE", iris: "#2A3330", cabelo: "#1A221F" },
  molhada: { altura: 1.62, rc: 0.165, pele: "#A9B8B2", iris: "#2A3330", cabelo: "#161D1A" },
  morador: { altura: 1.72, rc: 0.172, pele: "#D9A47E", iris: "#4A3A2A", cabelo: "#5A3A22" },
  moradora: { altura: 1.6, rc: 0.162, pele: "#C99272", iris: "#3A2416", cabelo: "#2A1D15" },
};
const SORRI = (t: Tipo) => t === "prefeito" || t === "morador" || t === "moradora"; // a Cidade de Cima sorri sempre
export const alturaDe = (t: Tipo) => VISUAL[t].altura;
const MOLHADO = (t: Tipo) => t === "molhado" || t === "molhada";

/** Cores fixas dos trajes (as mesmas da seção Visual da bíblia). */
export const TRAJE = {
  davi: { moletom: "#C2562B", punho: "#9E4321", cordao: "#F1ECE2", calca: "#26304A", tenis: "#F2F0EA", sola: "#C9C4BA", celular: "#16181D" },
  mae: { casaco: "#2B3A67", gola: "#1F2B4E", botao: "#C9B48A", calca: "#25262C", bota: "#3A2518", brinco: "#D8A531" },
  bento: { capa: "#F2C230", faixa: "#E9E4D4", botao: "#3A2A14", calca: "#3E5A86", galocha: "#A8402E", sola: "#16181D" },
  prefeito: { terno: "#CDBB97", lapela: "#B9A57E", camisa: "#F4F1EA", gravata: "#6B2A3A", flor: "#E8556B", miolo: "#F2A541", luva: "#FAF8F2", sapato: "#5A3A22" },
  molhado: { casaco: "#3A4743", camisa: "#5E6A60", calca: "#252D2A", chapeu: "#1E2422", sapato: "#161B19", alga: "#1B2A22", lodo: "#3B4638", agua: "#8FE3C8" },
  morador: { camisa: "#F2A541", suspensorio: "#6B2A3A", calca: "#6B5A3A", sapato: "#3A2518" },
  moradora: { vestido: "#E8556B", avental: "#F7F3EA", sapato: "#5A3A22", lenco: "#F2A541" },
  molhada: { vestido: "#3E484C", xale: "#4C5551", renda: "#9AA69A", sapato: "#161B19", alga: "#1B2A22", lodo: "#3B4638", agua: "#8FE3C8" },
};

// ---------- texturas da série ----------
/** Tecido encharcado: cor escura, escorridos verticais mais claros e manchas de lodo. */
const encharcado = (chave: string, fundo: string) => tex("encharcado-" + chave, (c, w) => {
  c.fillStyle = fundo; c.fillRect(0, 0, w, w);
  pontilhado(c, w, 1300, "rgba(0,0,0,0.18)", 2);
  for (let i = 0; i < 10; i++) { // escorridos
    const x = rnd(i) * w, y = rnd(i + 5) * w * 0.5, h = 40 + rnd(i + 9) * 120;
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "rgba(143,227,200,0)"); g.addColorStop(1, "rgba(160,190,175,0.14)");
    c.fillStyle = g; c.fillRect(x, y, 3 + rnd(i + 2) * 3, h);
  }
  for (let i = 0; i < 9; i++) { c.fillStyle = "rgba(59,70,56,0.55)"; c.beginPath(); c.ellipse(rnd(i + 40) * w, w * (0.7 + rnd(i + 41) * 0.3), 14 + rnd(i) * 20, 8 + rnd(i + 1) * 10, 0, 0, Math.PI * 2); c.fill(); }
}, [2, 2]);
/** Pele enrugada dos Molhados: base pálida com rugas finas. */
const enrugada = (pele: string) => tex("enrugada-" + pele, (c, w) => {
  c.fillStyle = pele; c.fillRect(0, 0, w, w);
  c.strokeStyle = "rgba(40,60,50,0.5)"; c.lineWidth = 2.5;
  for (let i = 0; i < 110; i++) { const x = rnd(i) * w, y = rnd(i + 3) * w; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10, y + 3 - rnd(i + 8) * 6, x + 22, y); c.stroke(); }
  pontilhado(c, w, 600, "rgba(143,227,200,0.10)", 2);
}, [2, 2]);
/** Capa de chuva plástica: amarelo liso com reflexo vertical. */
const plastico = (cor: string) => tex("plastico-" + cor, (c, w) => {
  c.fillStyle = cor; c.fillRect(0, 0, w, w);
  for (let x = 0; x < w; x++) { const d = Math.max(0, Math.sin((x / w) * Math.PI * 4)); c.fillStyle = `rgba(255,255,255,${0.12 * d * d})`; c.fillRect(x, 0, 1, w); }
  pontilhado(c, w, 300, "rgba(0,0,0,0.06)", 2);
}, [2, 1]);
/** Linho do terno bege: trama fina cruzada. */
const linho = (cor: string) => tex("linho-" + cor, (c, w) => {
  c.fillStyle = cor; c.fillRect(0, 0, w, w);
  for (let i = 0; i < w; i += 4) { c.fillStyle = "rgba(0,0,0,0.05)"; c.fillRect(i, 0, 1, w); c.fillStyle = "rgba(255,255,255,0.06)"; c.fillRect(0, i, w, 1); }
}, [3, 3]);
const T = {
  moletom: () => TECIDO.feltro(TRAJE.davi.moletom),
  punho: () => TECIDO.canelado(TRAJE.davi.punho),
  jeans: () => TECIDO.jeans(TRAJE.davi.calca),
  casaco: () => TECIDO.trico(TRAJE.mae.casaco),
  capa: () => plastico(TRAJE.bento.capa),
  jeansBento: () => TECIDO.jeans(TRAJE.bento.calca),
  terno: () => linho(TRAJE.prefeito.terno),
  casacoM: () => encharcado("casaco", TRAJE.molhado.casaco),
  calcaM: () => encharcado("calca", TRAJE.molhado.calca),
  vestidoM: () => encharcado("vestido", TRAJE.molhada.vestido),
  xaleM: () => encharcado("xale", TRAJE.molhada.xale),
  pele: (t: Tipo) => (MOLHADO(t) ? enrugada(VISUAL[t].pele) : undefined),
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
export const Mao = ({ r, cor, map, fecha = 0.25, longo = 1 }: { r: number; cor: string; map?: THREE.Texture; fecha?: number; longo?: number }) => (
  <group>
    <Esf p={[0, -r * 0.35, 0]} s={[r * 0.95, r * 0.95, r * 0.48]} cor={cor} map={map} />
    {[-1.5, -0.5, 0.5, 1.5].map((i) => {
      const h = r * (0.95 - Math.abs(i) * 0.12) * longo;
      return <group key={i} position={[i * r * 0.43, -r * 1.05, 0]} rotation={[fecha * 1.3, 0, -i * 0.07 * longo]}>
        <Tubo p={[0, -h / 2, 0]} r1={r * 0.21 / Math.sqrt(longo)} r2={r * 0.17 / Math.sqrt(longo)} h={h} cor={cor} map={map} />
        <Esf p={[0, -h, 0]} s={[r * 0.17, r * 0.19, r * 0.17]} cor={longo > 1 ? "#2A3330" : cor} map={longo > 1 ? undefined : map} />
      </group>;
    })}
    <group position={[r * 0.8, -r * 0.25, r * 0.12]} rotation={[0.3, 0, 0.75]}>
      <Tubo p={[0, -r * 0.35, 0]} r1={r * 0.25} r2={r * 0.21} h={r * 0.7} cor={cor} map={map} />
      <Esf p={[0, -r * 0.7, 0]} s={[r * 0.21, r * 0.21, r * 0.21]} cor={cor} map={map} />
    </group>
  </group>
);

type Braco = [number, number]; // [frente, abertura] em radianos
const Membro = ({ lado, k, ombro, braco, manga, mangaMap, punho, punhoMap, pele, maoCor, maoMap, curta, objeto, alonga = 1 }: {
  alonga?: number; lado: 1 | -1; k: number; ombro: V3; braco: Braco; manga: string; mangaMap?: THREE.Texture; punho?: string; punhoMap?: THREE.Texture; pele: string; maoCor?: string; maoMap?: THREE.Texture; curta?: boolean; objeto?: React.ReactNode;
}) => {
  const a = 0.3 * k * alonga, b = 0.28 * k * alonga, rb = 0.062 * k / Math.sqrt(alonga);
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
          <Mao r={0.058 * k} cor={maoCor ?? pele} map={maoMap} longo={alonga > 1 ? 1.6 : 1} />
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
  const ang = pose === "em_pe" ? [0, 0] : pose === "sentado" ? [-Math.PI / 2, Math.PI / 2] : [-Math.PI / 2, 0];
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
const Chinelo = ({ k, cor, pele, tira }: { k: number; cor: string; pele: string; tira?: string }) => (
  <group>
    <Bloco p={[0, -0.018 * k, 0.03 * k]} d={[0.13 * k, 0.03 * k, 0.27 * k]} cor={cor} />
    <Esf p={[0, 0.015 * k, 0.04 * k]} s={[0.058 * k, 0.035 * k, 0.12 * k]} cor={pele} />
    <mesh position={[0, 0.02 * k, 0.05 * k]}><torusGeometry args={[0.06 * k, 0.014 * k, 6, 16, Math.PI]} /><Mat cor={tira ?? "#4A3020"} /></mesh>
  </group>
);

export type Olhos = "normal" | "vidrado" | "fechado" | "arregalado" | "espiando" | "vazio"; // vazio: olho todo preto com um pontinho (Molhados abrindo os olhos)
const Olho = ({ x, rc, iris, olhos, pele, tam = 1, cilios, fundo = 0.86 }: { x: number; rc: number; iris: string; olhos: Olhos; pele: string; tam?: number; cilios?: boolean; fundo?: number }) => {
  const re = rc * 0.27 * tam * (olhos === "arregalado" ? 1.15 : olhos === "vazio" ? 1.2 : 1);
  const a = Math.asin(x / rc) * 0.95; // gira o olho junto com a superfície da cabeça
  const palp = olhos === "espiando" ? 0.85 : olhos === "fechado" ? 1 : 0;
  return (
    <group position={[Math.sin(a) * rc * fundo, rc * 0.08, Math.cos(a) * rc * fundo]} rotation={[0, a, 0]}>
      <Esf s={[re, re * 1.1, re * 0.55]} cor={olhos === "vazio" ? "#030404" : "#FAF7F0"} sem />
      {olhos === "vazio" && <Esf p={[re * 0.1, re * 0.05, re * 0.55]} s={[re * 0.09, re * 0.09, re * 0.04]} cor="#E9F2EE" sem />}
      {olhos !== "fechado" && olhos !== "vazio" && <>
        <Esf p={[0, -re * 0.05, re * 0.42]} s={[re * 0.62, re * 0.66, re * 0.2]} cor={iris} sem />
        <Esf p={[0, -re * 0.05, re * 0.52]} s={[re * (olhos === "vidrado" ? 0.18 : 0.32), re * (olhos === "vidrado" ? 0.18 : 0.34), re * 0.1]} cor="#140C0A" sem />
        {olhos !== "vidrado" && <Esf p={[re * 0.2, re * 0.25, re * 0.6]} s={[re * 0.14, re * 0.14, re * 0.05]} cor="#FFFFFF" sem brilho={1} />}
      </>}
      {cilios && olhos !== "fechado" && [0, 1, 2].map((i) => <Bloco key={i} p={[(x > 0 ? 1 : -1) * re * (0.6 + i * 0.18), re * (0.95 - i * 0.12), re * 0.3]} r={[0, 0, (x > 0 ? -1 : 1) * (0.6 + i * 0.35)]} d={[re * 0.32, re * 0.07, re * 0.05]} cor="#1B1214" sem />)}
      {olhos !== "vazio" && <mesh position={[0, palp ? re * (0.62 - 0.62 * palp) : re * 0.62, re * 0.05]} scale={[re * 1.06, palp ? re * (0.5 + 0.62 * palp) : re * 0.5, re * 0.6]}>
        <sphereGeometry args={[1, 20, 12, 0, Math.PI * 2, 0, palp === 1 ? Math.PI : Math.PI / 2 + palp * 0.9]} />
        <Mat cor={pele} />
      </mesh>}
      {olhos === "fechado" && <>{/* olho fechado: linha escura curvada para baixo, com cílios */}
        <mesh position={[0, re * 0.05, re * 0.62]} rotation={[0, 0, Math.PI]} userData={{ sem: true }}><torusGeometry args={[re * 0.7, re * 0.09, 6, 16, Math.PI]} /><Mat cor="#1B1214" /></mesh>
        {[-0.5, 0, 0.5].map((i) => <Bloco key={i} p={[i * re * 0.9, -re * 0.62, re * 0.58]} r={[0, 0, i * 0.6]} d={[re * 0.07, re * 0.25, re * 0.04]} cor="#1B1214" sem />)}
      </>}
    </group>
  );
};
/** Olho do Noel: pequeno, fundo, só dois pontinhos gelados que brilham (bíblia). */
/** Bota de cano (mãe) e galocha (Bento): pé, sola e cano até a canela. */
const Bota = ({ k, cor, sola, cano = 0.22 }: { k: number; cor: string; sola: string; cano?: number }) => (
  <group>
    <Esf p={[0, 0.02 * k, 0.04 * k]} s={[0.075 * k, 0.055 * k, 0.14 * k]} cor={cor} />
    <Bloco p={[0, -0.02 * k, 0.04 * k]} d={[0.14 * k, 0.028 * k, 0.29 * k]} cor={sola} />
    <Tubo p={[0, (cano / 2 + 0.03) * k, 0]} r1={0.072 * k} r2={0.066 * k} h={cano * k} cor={cor} />
    <Tubo p={[0, (cano + 0.03) * k, 0]} r1={0.076 * k} h={0.025 * k} cor={sola} />
  </group>
);
/** Tênis branco do Davi: cabedal, sola grossa, cadarço e a tira do calcanhar. */
const Tenis = ({ k }: { k: number }) => (
  <group>
    <Esf p={[0, 0.025 * k, 0.03 * k]} s={[0.072 * k, 0.055 * k, 0.135 * k]} cor={TRAJE.davi.tenis} />
    <Bloco p={[0, -0.015 * k, 0.03 * k]} d={[0.14 * k, 0.04 * k, 0.28 * k]} cor={TRAJE.davi.sola} />
    {[0, 1, 2].map((i) => <Bloco key={i} p={[0, 0.07 * k, (0.06 + i * 0.03) * k]} r={[-0.5, 0, 0]} d={[0.07 * k, 0.008 * k, 0.01 * k]} cor="#D8D2C6" sem />)}
    <Bloco p={[0, 0.04 * k, -0.095 * k]} d={[0.06 * k, 0.05 * k, 0.012 * k]} cor={TRAJE.davi.moletom} />
  </group>
);

/** Algas penduradas: fios escuros que descem do cabelo e da roupa dos Molhados. */
const Algas = ({ pontos, cor, comp }: { pontos: V3[]; cor: string; comp: number }) => (
  <>{pontos.map((p, i) => {
    const h = comp * (0.6 + rnd(i + 20) * 0.6);
    return <group key={i} position={p} rotation={[0.1 * (rnd(i) - 0.5), 0, 0.25 * (rnd(i + 1) - 0.5)]}>
      <Tubo p={[0, -h / 2, 0]} r1={0.02} r2={0.01} h={h} cor={i % 2 ? "#4E6B4A" : TRAJE.molhado.lodo} seg={6} />
      <Esf p={[0, -h, 0]} s={[0.022, 0.035, 0.012]} cor="#4E6B4A" />
    </group>;
  })}</>
);
/** Pingos d'água parados no ar sob a barra da roupa (só um brilho, sem luz em rosto). */
const Pingos = ({ r, y, n }: { r: number; y: number; n: number }) => (
  <>{[...Array(n)].map((_, i) => { const a = rnd(i + 60) * Math.PI * 2; return <Esf key={i} p={[Math.sin(a) * r, y - rnd(i + 61) * 0.06, Math.cos(a) * r]} s={[0.008, 0.013, 0.008]} cor={TRAJE.molhado.agua} sem brilho={0.4} />; })}</>
);

export type Pose = "em_pe" | "sentado" | "chao";
export type Props = {
  tipo: Tipo; p?: V3; ry?: number; pose?: Pose; olhos?: Olhos; bracoE?: Braco; bracoD?: Braco;
  cabeca?: V3; boca?: number; escala?: number; assento?: number; curva?: number;
  /** objeto na mão direita no lugar do de sempre */ maoD?: React.ReactNode;
};

/** Formato do tronco de cada um (raio, altura acima do quadril, em k). */
const PERFIS: Record<Tipo, Perfil> = {
  davi: [[0.16, -0.09], [0.19, 0], [0.19, 0.15], [0.2, 0.32], [0.21, 0.47], [0.2, 0.55], [0.13, 0.61], [0.07, 0.64]],
  mae: [[0.17, -0.09], [0.21, 0], [0.18, 0.16], [0.17, 0.28], [0.2, 0.44], [0.19, 0.54], [0.12, 0.61], [0.065, 0.64]],
  bento: [[0.18, -0.09], [0.21, 0], [0.22, 0.18], [0.215, 0.35], [0.2, 0.48], [0.14, 0.58], [0.07, 0.64]],
  prefeito: PERFIL_ADULTO,
  molhado: [[0.15, -0.09], [0.18, 0], [0.175, 0.15], [0.18, 0.32], [0.19, 0.47], [0.17, 0.55], [0.12, 0.61], [0.065, 0.64]],
  morador: PERFIL_ADULTO,
  moradora: [[0.17, -0.09], [0.21, 0], [0.175, 0.16], [0.165, 0.28], [0.2, 0.44], [0.185, 0.54], [0.12, 0.61], [0.065, 0.64]],
  molhada: [[0.16, -0.09], [0.2, 0], [0.165, 0.16], [0.16, 0.28], [0.185, 0.44], [0.175, 0.54], [0.11, 0.61], [0.06, 0.64]],
};
/** Rosto de cada um: escala da cabeça [largura, altura, fundura], tamanho dos olhos e cílios. */
/** sob = sobrancelha: [altura, espessura, largura, giro]; giro negativo levanta a ponta de dentro (cara de medo/preocupação). */
const ROSTO: Record<Tipo, { s: V3; olho: number; cilios?: boolean; sob: [number, number, number, number] }> = {
  davi: { s: [1, 1.03, 0.96], olho: 1, sob: [0.5, 0.065, 0.34, -0.26] },
  mae: { s: [0.94, 1.06, 0.95], olho: 0.95, cilios: true, sob: [0.47, 0.045, 0.32, 0.14] },
  bento: { s: [1.06, 1.0, 1.0], olho: 1.25, sob: [0.52, 0.04, 0.26, -0.05] },
  prefeito: { s: [1.02, 1.04, 0.98], olho: 0.85, sob: [0.46, 0.06, 0.34, 0.08] },
  molhado: { s: [0.86, 1.22, 0.92], olho: 0.82, sob: [0.44, 0.04, 0.32, 0] },
  morador: { s: [1.04, 1.0, 0.98], olho: 0.9, sob: [0.48, 0.06, 0.34, 0.1] },
  moradora: { s: [0.95, 1.04, 0.95], olho: 0.95, cilios: true, sob: [0.5, 0.04, 0.3, 0.1] },
  molhada: { s: [0.84, 1.2, 0.92], olho: 0.84, cilios: true, sob: [0.46, 0.035, 0.3, 0] },
};

export const Personagem = (props: Props) => {
  const { tipo, p = [0, 0, 0], ry = 0, pose = "em_pe", bracoE = [0, 0.1], bracoD = [0, 0.1], escala = 1, assento = 0.45 } = props;
  const mol = MOLHADO(tipo);
  // Molhados: corpo curvado, pescoço comprido e cabeça caída de lado (cada um para um lado, pela posição)
  const torto = mol ? (rnd(Math.round(p[0] * 7 + p[2] * 13) + 3) > 0.5 ? 1 : -1) * (0.32 + 0.2 * rnd(Math.round(p[0] * 5 - p[2] * 3) + 9)) : 0;
  const cb = props.cabeca ?? [0, 0, 0];
  const cabeca: V3 = mol ? [cb[0] + 0.12, cb[1], cb[2] + torto] : cb;
  const curva = props.curva ?? (mol ? 0.16 : 0);
  const olhos: Olhos = props.olhos ?? (mol ? "fechado" : "normal"); // os Molhados andam de olhos fechados
  const v = VISUAL[tipo];
  const ref = useRef<THREE.Group>(null);
  useContorno(ref);
  const boca = props.boca ?? 0;
  const rc = v.rc;
  const k = (v.altura - 2 * rc) / 1.48;
  const perna = 0.78 * k;
  const yQ = pose === "em_pe" ? perna : pose === "sentado" ? assento : 0.1 * k;
  const P: Perfil = PERFIS[tipo];
  const ombroY = 0.52 * k;
  const ombroX = (raio(P, 0.52) + 0.03) * k;
  const pesc = mol ? 0.16 * k : 0; // pescoço a mais dos Molhados
  const yCab = 0.7 * k + rc + pesc;
  const frente = (y: number) => raio(P, y) * k; // raio do tronco na altura y (em k, acima do quadril)
  const peleMap = T.pele(tipo);

  const roupa = useMemo(() => {
    switch (tipo) {
      case "davi": return { tronco: TRAJE.davi.moletom, map: T.moletom(), manga: TRAJE.davi.moletom, mangaMap: T.moletom(), punho: TRAJE.davi.punho, punhoMap: T.punho(), calca: TRAJE.davi.calca, calcaMap: T.jeans() };
      case "mae": return { tronco: TRAJE.mae.casaco, map: T.casaco(), manga: TRAJE.mae.casaco, mangaMap: T.casaco(), punho: TRAJE.mae.gola, calca: TRAJE.mae.calca };
      case "bento": return { tronco: TRAJE.bento.capa, map: T.capa(), manga: TRAJE.bento.capa, mangaMap: T.capa(), punho: TRAJE.bento.faixa, calca: TRAJE.bento.calca, calcaMap: T.jeansBento() };
      case "prefeito": return { tronco: TRAJE.prefeito.terno, map: T.terno(), manga: TRAJE.prefeito.terno, mangaMap: T.terno(), punho: TRAJE.prefeito.camisa, calca: TRAJE.prefeito.terno, calcaMap: T.terno() };
      case "molhado": return { tronco: TRAJE.molhado.casaco, map: T.casacoM(), manga: TRAJE.molhado.casaco, mangaMap: T.casacoM(), punho: TRAJE.molhado.camisa, calca: TRAJE.molhado.calca, calcaMap: T.calcaM() };
      case "morador": return { tronco: TRAJE.morador.camisa, map: TECIDO.canelado(TRAJE.morador.camisa), manga: TRAJE.morador.camisa, mangaMap: TECIDO.canelado(TRAJE.morador.camisa), curta: true, calca: TRAJE.morador.calca };
      case "moradora": return { tronco: TRAJE.moradora.vestido, map: TECIDO.feltro(TRAJE.moradora.vestido), manga: TRAJE.moradora.vestido, mangaMap: TECIDO.feltro(TRAJE.moradora.vestido), curta: true, calca: v.pele };
      case "molhada": return { tronco: TRAJE.molhada.vestido, map: T.vestidoM(), manga: TRAJE.molhada.vestido, mangaMap: T.vestidoM(), punho: TRAJE.molhada.renda, calca: TRAJE.molhada.vestido, calcaMap: T.vestidoM() };
    }
  }, [tipo, v.pele]) as { tronco: string; map?: THREE.Texture; manga: string; mangaMap?: THREE.Texture; punho?: string; punhoMap?: THREE.Texture; calca: string; calcaMap?: THREE.Texture; curta?: boolean };

  const sapato =
    tipo === "davi" ? <Tenis k={k} /> :
    tipo === "mae" ? <Bota k={k} cor={TRAJE.mae.bota} sola="#1A110B" /> :
    tipo === "bento" ? <Bota k={k * 1.15} cor={TRAJE.bento.galocha} sola={TRAJE.bento.sola} cano={0.26} /> :
    tipo === "prefeito" ? <Sapato k={k} cor={TRAJE.prefeito.sapato} sola="#2A1A10" /> :
    tipo === "morador" ? <Sapato k={k} cor={TRAJE.morador.sapato} sola="#1A110B" /> :
    tipo === "moradora" ? <Sapato k={k} cor={TRAJE.moradora.sapato} sola="#1A110B" /> :
    <Sapato k={k} cor={TRAJE.molhado.sapato} sola={TRAJE.molhado.lodo} />;

  const luva = tipo === "prefeito" ? TRAJE.prefeito.luva : undefined;

  // ---------- cabeça ----------
  const cab = (
    <group position={[0, yCab, 0]} rotation={cabeca}>
      <Esf s={[rc * ROSTO[tipo].s[0], rc * ROSTO[tipo].s[1], rc * ROSTO[tipo].s[2]]} cor={v.pele} map={peleMap} />
      {/* orelhas e nariz */}
      {[1, -1].map((l) => <Esf key={l} p={[l * rc * 0.98, 0, 0]} s={[rc * 0.17, rc * 0.24, rc * 0.1]} cor={v.pele} map={peleMap} />)}
      {mol ? [1, -1].map((l) => <Esf key={"n" + l} p={[l * rc * 0.06, -rc * 0.2, rc * 0.86]} s={[rc * 0.035, rc * 0.05, rc * 0.03]} cor="#0D1412" sem />) /* sem nariz: só dois furos */
      : <Esf p={[0, -rc * 0.16, rc * 0.95]} s={tipo === "prefeito" ? [rc * 0.14, rc * 0.13, rc * 0.12] : [rc * 0.13, rc * 0.11, rc * 0.1]} cor={v.pele} map={peleMap} />}
      {/* bochechas: coradas nos vivos; nos Molhados, olheiras escuras */}
      {[1, -1].map((l) => mol
        ? <group key={l}>
          <Esf p={[l * rc * 0.3, rc * 0.04, rc * 0.74]} s={[rc * 0.27, rc * 0.25, rc * 0.1]} cor="#56645E" sem />
          {/* lágrimas de água preta escorrendo até o queixo */}
          {[0, 1].map((j) => <Esf key={j} p={[l * rc * (0.27 + j * 0.13), -rc * (0.36 + j * 0.1), rc * (0.84 - j * 0.08)]} r={[0.25, 0, 0]} s={[rc * 0.03, rc * (0.3 - j * 0.08), rc * 0.03]} cor="#0D1412" sem />)}
        </group>
        : <Esf key={l} p={[l * rc * 0.55, -rc * 0.22, rc * 0.74]} s={SORRI(tipo) ? [rc * 0.17, rc * 0.1, rc * 0.05] : [rc * 0.15, rc * 0.08, rc * 0.04]} cor={SORRI(tipo) ? "#E88A7E" : "#C46A55"} sem />)}
      {/* olhos */}
      <Olho x={rc * 0.36} rc={rc} iris={v.iris} olhos={olhos} pele={mol ? "#56645E" : v.pele} tam={ROSTO[tipo].olho} cilios={ROSTO[tipo].cilios} fundo={mol ? 0.83 : 0.86} />
      <Olho x={-rc * 0.36} rc={rc} iris={v.iris} olhos={olhos} pele={mol ? "#56645E" : v.pele} tam={ROSTO[tipo].olho} cilios={ROSTO[tipo].cilios} fundo={mol ? 0.83 : 0.86} />
      {/* sobrancelhas */}
      {!mol && [1, -1].map((l) => { const [sy, se, sl, sg] = ROSTO[tipo].sob, a = Math.asin(0.36) * 0.95;
        return <Bloco key={"s" + l} p={[l * Math.sin(a) * rc * 0.9, rc * sy, Math.cos(a) * rc * 0.9]} r={[0, l * a, l * sg]} d={[rc * sl, rc * se, rc * 0.08]} cor={tipo === "prefeito" ? "#A8A296" : v.cabelo} sem />; })}
      {/* boca: o Prefeito sorri sempre (arco largo com dentes); os Molhados ficam de boca entreaberta */}
      {SORRI(tipo) ? (
        <group position={[0, -rc * 0.42, rc * 0.86]}>
          <mesh rotation={[0, 0, Math.PI]} userData={{ sem: true }}><torusGeometry args={[rc * 0.24, rc * (0.05 + 0.04 * boca), 8, 24, Math.PI]} /><Mat cor="#3A0F12" /></mesh>
          <Bloco p={[0, -rc * 0.06, rc * 0.03]} d={[rc * 0.3, rc * (0.05 + 0.03 * boca), rc * 0.02]} cor="#F7F3EA" sem />
          {[1, -1].map((l) => <Esf key={l} p={[l * rc * 0.26, rc * 0.02, 0]} s={[rc * 0.035, rc * 0.035, rc * 0.02]} cor="#B65A4E" sem />)}
        </group>
      ) : (
        <group position={[0, -rc * (mol ? 0.62 : 0.45), rc * (mol ? 0.74 : 0.86)]} rotation={[mol ? 0.35 : 0, 0, mol ? 0.12 : 0]}>
          {mol && <><Esf p={[0, -rc * 0.05, 0]} s={[rc * 0.17, rc * (0.3 + 0.1 * boca), rc * 0.08]} cor="#030505" sem />
            <Esf p={[rc * 0.04, -rc * 0.32, rc * 0.03]} s={[rc * 0.025, rc * 0.18, rc * 0.02]} cor="#1E2A26" sem /></>}
          {!mol && <Esf s={[rc * 0.2, rc * (0.03 + 0.12 * boca), rc * 0.05]} cor="#3A0F12" sem />}
          <Esf p={[0, rc * ((mol ? 0.19 : 0.035) + 0.12 * boca), 0.004]} s={[rc * (mol ? 0.13 : 0.2), rc * 0.022, rc * 0.04]} cor={mol ? "#5E6C66" : tipo === "mae" ? "#8E3A34" : "#9A5040"} sem />
        </group>
      )}
      {/* cabelos e chapéus */}
      {tipo === "davi" && <>
        <Calota rc={rc} cor={v.cabelo} frente={0.42} s={1.07} />
        {[...Array(14)].map((_, i) => { const a = (i / 14) * Math.PI * 2; return <Esf key={i} p={[Math.sin(a) * rc * 0.6, rc * (0.86 - 0.05 * Math.cos(a)), Math.cos(a) * rc * 0.55 - rc * 0.05]} s={[rc * 0.2, rc * 0.14, rc * 0.2]} cor={v.cabelo} />; })}
      </>}
      {tipo === "bento" && <>
        <Calota rc={rc} cor={v.cabelo} frente={0.42} />
        {/* capuz da capa amarela, aberto na frente, emoldurando o rosto */}
        <group position={[0, rc * 0.1, -rc * 0.08]}>
          <mesh scale={[rc * 1.22, rc * 1.2, rc * 1.2]} rotation={[-0.75, 0, 0]}><sphereGeometry args={[1, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.68]} /><Mat cor={TRAJE.bento.capa} map={T.capa()} lado={THREE.DoubleSide} /></mesh>
          <mesh position={[0, 0, rc * 0.25]} rotation={[0.2, 0, 0]}><torusGeometry args={[rc * 1.05, rc * 0.07, 8, 30, Math.PI]} /><Mat cor={TRAJE.bento.capa} map={T.capa()} /></mesh>
        </group>
      </>}
      {tipo === "mae" && <>
        <Calota rc={rc} cor={v.cabelo} frente={0.4} s={1.05} />
        <Esf p={[0, rc * 0.2, -rc * 0.75]} s={[rc * 0.85, rc * 0.7, rc * 0.4]} cor={v.cabelo} />
        {/* coque preso no alto da nuca, com prendedor */}
        <Esf p={[0, rc * 0.45, -rc * 1.05]} s={[rc * 0.38, rc * 0.36, rc * 0.34]} cor={v.cabelo} />
        <Bloco p={[0, rc * 0.45, -rc * 1.3]} r={[0, 0, 0.3]} d={[rc * 0.6, rc * 0.08, rc * 0.08]} cor="#7A4E2D" />
        {[1, -1].map((l) => <Esf key={"b" + l} p={[l * rc * 1.0, -rc * 0.3, 0]} s={[rc * 0.07, rc * 0.07, rc * 0.07]} cor={TRAJE.mae.brinco} brilho={0.2} />)}
      </>}
      {tipo === "prefeito" && <>
        {/* grisalho, penteado para o lado com risca, e bigode fino */}
        <Calota rc={rc} cor={v.cabelo} frente={0.38} s={1.05} />
        <Esf p={[-rc * 0.2, rc * 0.82, rc * 0.25]} r={[0.3, 0, 0.4]} s={[rc * 0.65, rc * 0.2, rc * 0.45]} cor={v.cabelo} />
        <Bloco p={[rc * 0.32, rc * 0.92, rc * 0.2]} r={[0.2, 0, -0.3]} d={[rc * 0.02, rc * 0.04, rc * 0.6]} cor="#8F8A80" sem />
        {[1, -1].map((l) => <Esf key={"g" + l} p={[l * rc * 0.12, -rc * 0.29, rc * 0.93]} r={[0, 0, l * 0.25]} s={[rc * 0.13, rc * 0.035, rc * 0.04]} cor="#9E988C" sem />)}
      </>}
      {tipo === "morador" && <>
        <Calota rc={rc} cor={v.cabelo} frente={0.38} s={1.05} />
        {/* chapéu de palha de festa */}
        <group position={[0, rc * 0.8, 0]} rotation={[-0.08, 0, 0]}>
          <Tubo r1={rc * 1.45} h={rc * 0.06} cor="#E2C27A" seg={24} />
          <Tubo p={[0, rc * 0.2, 0]} r1={rc * 0.82} r2={rc * 0.9} h={rc * 0.4} cor="#E2C27A" seg={24} />
          <Tubo p={[0, rc * 0.06, 0]} r1={rc * 0.91} h={rc * 0.1} cor="#E8556B" seg={24} />
        </group>
      </>}
      {tipo === "moradora" && <>
        <Calota rc={rc} cor={v.cabelo} frente={0.42} s={1.05} />
        {[1, -1].map((l) => <Esf key={l} p={[l * rc * 0.85, -rc * 0.3, -rc * 0.2]} s={[rc * 0.3, rc * 0.55, rc * 0.4]} cor={v.cabelo} />)}
        {/* lenço amarelo e uma flor no cabelo */}
        <mesh position={[0, rc * 0.35, -rc * 0.05]} rotation={[-0.35, 0, 0]} scale={[rc * 1.1, rc * 1.0, rc * 1.12]}><sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.32]} /><Mat cor={TRAJE.moradora.lenco} /></mesh>
        <Esf p={[rc * 0.75, rc * 0.55, rc * 0.4]} s={[rc * 0.16, rc * 0.16, rc * 0.1]} cor={TRAJE.prefeito.flor} sem />
      </>}
      {mol && <>
        {/* cabelo escuro colado de molhado e algas penduradas (esticado com a cabeça comprida) */}
        <group scale={[0.92, ROSTO[tipo].s[1], 1]}><Calota rc={rc} cor={v.cabelo} frente={0.44} s={1.05} /></group>
        {tipo === "molhada" && <>
          {[1, -1].map((l) => <Esf key={l} p={[l * rc * 0.8, -rc * 0.55, -rc * 0.25]} s={[rc * 0.3, rc * 0.95, rc * 0.34]} cor={v.cabelo} />)}
          <Esf p={[0, -rc * 0.5, -rc * 0.7]} s={[rc * 0.85, rc * 1.05, rc * 0.4]} cor={v.cabelo} />
        </>}
        {tipo === "molhado" && <group position={[0, rc * 1.0, -rc * 0.02]} rotation={[-0.12, 0, 0.06]}>
          {/* chapéu-coco antigo, amassado */}
          <mesh scale={[rc * 0.9, rc * 0.62, rc * 0.92]}><sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><Mat cor={TRAJE.molhado.chapeu} /></mesh>
          <Tubo p={[0, 0.005, 0]} r1={rc * 1.25} h={rc * 0.05} cor={TRAJE.molhado.chapeu} seg={24} />
          <Tubo p={[0, rc * 0.07, 0]} r1={rc * 0.91} h={rc * 0.1} cor={TRAJE.molhado.lodo} seg={24} />
          <Algas cor={TRAJE.molhado.alga} comp={rc * 0.6} pontos={[[rc * 1.1, 0, rc * 0.3], [-rc * 1.15, 0, -rc * 0.2], [rc * 0.3, 0, -rc * 1.2]]} />
        </group>}
        <Algas cor={TRAJE.molhado.alga} comp={rc * (tipo === "molhada" ? 1.5 : 1.0)}
          pontos={[[rc * 0.85, rc * 0.4, -rc * 0.1], [rc * 0.95, rc * 0.75, 0], [-rc * 0.95, rc * 0.8, rc * 0.1], [-rc * 0.6, rc * 0.85, -rc * 0.6], [-rc * 0.9, rc * 0.3, 0], [rc * 0.5, rc * 0.7, -rc * 0.6], [-rc * 0.4, rc * 0.6, -rc * 0.8], [0, rc * 0.2, -rc * 1.0], [rc * 0.7, rc * 0.75, rc * 0.4]]} />
      </>}
    </group>
  );

  // ---------- detalhes do traje presos ao tronco ----------
  const saia = (comp: number, r2: number, cor: string, map?: THREE.Texture) => <Tubo p={[0, -comp / 2, 0]} r1={frente(0) + 0.004} r2={r2} h={comp} cor={cor} map={map} aberto seg={24} />;
  const detalhes = (
    <group>
      {tipo === "davi" && <>
        {/* capuz caído nas costas, cordões brancos, bolso canguru e barra canelada */}
        <Esf p={[0, 0.58 * k, -0.13 * k]} s={[0.17 * k, 0.1 * k, 0.11 * k]} cor={TRAJE.davi.moletom} map={T.moletom()} />
        <mesh position={[0, 0.6 * k, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.085 * k, 0.02 * k, 8, 20]} /><Mat cor={TRAJE.davi.punho} /></mesh>
        <Bloco p={[0, 0.14 * k, frente(0.14) + 0.004]} d={[0.26 * k, 0.13 * k, 0.014]} cor="#A94A24" map={T.moletom()} />
        {[1, -1].map((l) => <Tubo key={l} p={[l * 0.045 * k, 0.5 * k, frente(0.5) + 0.008]} r1={0.005} h={0.13 * k} cor={TRAJE.davi.cordao} />)}
        <Tubo p={[0, -0.04 * k, 0]} r1={frente(0) + 0.006} h={0.06 * k} cor={TRAJE.davi.punho} map={T.punho()} />
      </>}
      {tipo === "mae" && <>
        {/* casaco comprido até a coxa, gola alta, botões dourados e cinto */}
        {saia(0.36 * k, frente(0) * 1.28, TRAJE.mae.casaco, T.casaco())}
        <Tubo p={[0, 0.62 * k, 0]} r1={0.085 * k} r2={0.1 * k} h={0.1 * k} cor={TRAJE.mae.gola} />
        {[0.42, 0.3, 0.18].map((y) => [1, -1].map((l) => <Esf key={y + "" + l} p={[l * 0.05 * k, y * k, frente(y) + 0.004]} s={[0.014, 0.014, 0.006]} cor={TRAJE.mae.botao} />))}
        <Tubo p={[0, 0.08 * k, 0]} r1={frente(0.08) + 0.01} h={0.05 * k} cor={TRAJE.mae.gola} />
        <Bloco p={[0, 0.08 * k, frente(0.08) + 0.014]} d={[0.05 * k, 0.05 * k, 0.01]} cor={TRAJE.mae.botao} />
      </>}
      {tipo === "bento" && <>
        {/* capa de chuva até o joelho, faixa refletiva clara e botões de alamar */}
        {saia(0.42 * k, frente(0) * 1.5, TRAJE.bento.capa, T.capa())}
        <Tubo p={[0, -0.32 * k, 0]} r1={frente(0) * 1.38} h={0.05 * k} cor={TRAJE.bento.faixa} aberto seg={24} />
        <Tubo p={[0, 0.3 * k, 0]} r1={frente(0.3) + 0.006} h={0.05 * k} cor={TRAJE.bento.faixa} />
        {[0.44, 0.2, 0.0].map((y) => <Bloco key={y} p={[0, y * k, frente(y) + 0.008]} d={[0.06 * k, 0.018 * k, 0.012]} cor={TRAJE.bento.botao} />)}
      </>}
      {tipo === "prefeito" && <>
        {/* paletó aberto: camisa branca em V, gravata vinho, lapelas e a flor na lapela */}
        {saia(0.16 * k, frente(0) * 1.1, TRAJE.prefeito.terno, T.terno())}
        <Bloco p={[0, 0.44 * k, frente(0.44) - 0.004]} d={[0.08 * k, 0.16 * k, 0.006]} cor={TRAJE.prefeito.camisa} />
        <Bloco p={[0, 0.42 * k, frente(0.42) + 0.002]} d={[0.04 * k, 0.24 * k, 0.006]} cor={TRAJE.prefeito.gravata} />
        <Bloco p={[0, 0.555 * k, frente(0.555)]} d={[0.05 * k, 0.035 * k, 0.008]} cor={TRAJE.prefeito.gravata} />
        {[1, -1].map((l) => { const R = frente(0.42), a = Math.asin((0.075 * k) / R); /* lapela colada à curva do peito */
          return <Bloco key={l} p={[l * Math.sin(a) * R, 0.42 * k, Math.cos(a) * R - 0.004]} r={[0, l * a, l * 0.3]} d={[0.05 * k, 0.17 * k, 0.005]} cor={TRAJE.prefeito.lapela} map={T.terno()} />; })}
        {[0.26, 0.14].map((y) => <Esf key={y} p={[0, y * k, frente(y) + 0.004]} s={[0.013, 0.013, 0.006]} cor="#6B5A3A" />)}
        <group position={[0.1 * k, 0.48 * k, Math.sqrt(frente(0.48) ** 2 - (0.1 * k) ** 2) + 0.012]} rotation={[0, Math.asin((0.1 * k) / frente(0.48)), 0]}>
          {[...Array(6)].map((_, i) => { const a = (i / 6) * Math.PI * 2; return <Esf key={i} p={[Math.sin(a) * 0.018, Math.cos(a) * 0.018, 0]} s={[0.014, 0.014, 0.008]} cor={TRAJE.prefeito.flor} sem />; })}
          <Esf p={[0, 0, 0.006]} s={[0.01, 0.01, 0.008]} cor={TRAJE.prefeito.miolo} sem />
        </group>
      </>}
      {tipo === "morador" && <>
        {/* suspensórios e lenço no pescoço */}
        {[1, -1].map((l) => <Bloco key={l} p={[l * 0.07 * k, 0.3 * k, frente(0.3) + 0.004]} d={[0.03 * k, 0.6 * k, 0.008]} cor={TRAJE.morador.suspensorio} />)}
        <mesh position={[0, 0.6 * k, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.08 * k, 0.02 * k, 6, 20]} /><Mat cor={TRAJE.prefeito.flor} /></mesh>
        <Tubo p={[0, 0.02 * k, 0]} r1={frente(0.02) + 0.006} h={0.05 * k} cor="#4A3A24" />
      </>}
      {tipo === "moradora" && <>
        {/* saia rodada e avental branco */}
        {saia(0.48 * k, frente(0) * 1.6, TRAJE.moradora.vestido, TECIDO.feltro(TRAJE.moradora.vestido))}
        <Bloco p={[0, -0.2 * k, frente(0) * 1.25]} r={[0.25, 0, 0]} d={[0.26 * k, 0.42 * k, 0.01]} cor={TRAJE.moradora.avental} />
        <Bloco p={[0, 0.25 * k, frente(0.25) + 0.004]} d={[0.2 * k, 0.3 * k, 0.008]} cor={TRAJE.moradora.avental} />
      </>}
      {tipo === "molhado" && <>
        {/* sobretudo antigo encharcado até o joelho, camisa de colarinho, algas e pingos */}
        {saia(0.4 * k, frente(0) * 1.22, TRAJE.molhado.casaco, T.casacoM())}
        <Bloco p={[0, 0.54 * k, frente(0.54) - 0.006]} r={[-0.25, 0, 0]} d={[0.08 * k, 0.1 * k, 0.01]} cor={TRAJE.molhado.camisa} />
        {[0.36, 0.24, 0.12].map((y) => <Esf key={y} p={[0, y * k, frente(y) + 0.004]} s={[0.013, 0.013, 0.006]} cor={TRAJE.molhado.lodo} />)}
        <Algas cor={TRAJE.molhado.alga} comp={0.16} pontos={[[frente(0.5) * 0.7, 0.55 * k, frente(0.5) * 0.6], [frente(0.55), 0.56 * k, 0], [-frente(0.55), 0.56 * k, 0.02], [-frente(0.55) * 0.6, 0.57 * k, frente(0.55) * 0.6], [-frente(0.3), 0.3 * k, 0.02], [0.05, 0.08 * k, -frente(0.08)]]} />
        <Pingos r={frente(0) * 1.15} y={-0.42 * k} n={7} />
      </>}
      {tipo === "molhada" && <>
        {/* vestido longo de época encharcado, xale e gola de renda */}
        {saia(0.72 * k, frente(0) * 1.45, TRAJE.molhada.vestido, T.vestidoM())}
        <Tubo p={[0, 0.5 * k, 0]} r1={frente(0.56) + 0.02} r2={frente(0.42) + 0.035} h={0.2 * k} cor={TRAJE.molhada.xale} map={T.xaleM()} aberto seg={24} />
        <mesh position={[0, 0.6 * k, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.075 * k, 0.016 * k, 6, 20]} /><Mat cor={TRAJE.molhada.renda} /></mesh>
        <Algas cor={TRAJE.molhada.alga} comp={0.2} pontos={[[frente(0.55), 0.56 * k, 0], [-frente(0.55), 0.56 * k, 0.02], [frente(0.4), 0.42 * k, 0.03], [-frente(0.4), 0.4 * k, -0.02], [0.04, 0.45 * k, -frente(0.45)]]} />
        <Pingos r={frente(0) * 1.4} y={-0.74 * k} n={9} />
      </>}
    </group>
  );

  // calça só aparece embaixo da saia longa; a molhada tem a saia até o pé
  return (
    <group position={p} rotation={[0, ry, 0]} scale={escala} ref={ref}>
      <Perna lado={1} k={k} yQ={yQ} pose={pose} calca={roupa.calca} calcaMap={roupa.calcaMap} sapato={sapato} pele={v.pele} />
      <Perna lado={-1} k={k} yQ={yQ} pose={pose} calca={roupa.calca} calcaMap={roupa.calcaMap} sapato={sapato} pele={v.pele} />
      {/* tronco, braços e cabeça; `curva` inclina o corpo para a frente */}
      <group position={[0, yQ, 0]} rotation={[curva, 0, 0]}>
        <mesh geometry={torno(P, k)}><Mat cor={roupa.tronco} map={roupa.map} /></mesh>
        <Tubo p={[0, 0.66 * k + pesc / 2, 0]} r1={(mol ? 0.042 : 0.06) * k} r2={(mol ? 0.05 : 0.06) * k} h={0.12 * k + pesc} cor={v.pele} map={peleMap} />
        {detalhes}
        <Membro lado={1} k={k} ombro={[ombroX, ombroY, 0]} braco={bracoE} manga={roupa.manga} mangaMap={roupa.mangaMap} punho={roupa.punho} punhoMap={roupa.punhoMap} pele={v.pele} maoCor={luva} maoMap={peleMap} curta={roupa.curta} alonga={mol ? 1.45 : 1} />
        <Membro lado={-1} k={k} ombro={[-ombroX, ombroY, 0]} braco={bracoD} manga={roupa.manga} mangaMap={roupa.mangaMap} punho={roupa.punho} punhoMap={roupa.punhoMap} pele={v.pele} maoCor={luva} maoMap={peleMap} curta={roupa.curta} objeto={props.maoD} alonga={mol ? 1.45 : 1} />
        {cab}
      </group>
    </group>
  );
};

/** Braço do Davi na câmera (POV), em coordenadas de câmera (−z à frente). A manga do moletom laranja sai do canto de baixo até `mao`.
 *  lado 1 = mão esquerda do Davi, que aparece à esquerda da tela. */
/** `manga`, `pele` e `ombro`: para o braço de outra pessoa entrando no quadro (ex.: a mão da Mãe no ombro do Davi). */
export const BracoPOV = ({ lado, mao, giro = [0, 0, 0], dedos, fecha = 0.1, objeto, manga, pele, ombro: ombroP }: { lado: 1 | -1; mao: V3; giro?: V3; dedos?: V3; fecha?: number; objeto?: React.ReactNode; manga?: string; pele?: string; ombro?: V3 }) => {
  const ref = useRef<THREE.Group>(null);
  useContorno(ref);
  const k = (VISUAL.davi.altura - 2 * VISUAL.davi.rc) / 1.48, rb = 0.062 * k;
  const ombro = ombroP ? new THREE.Vector3(...ombroP) : new THREE.Vector3(-lado * 0.3, -0.48, -0.1), m = new THREE.Vector3(...mao);
  const dir = m.clone().sub(ombro), comp = dir.length();
  const ang = (d: THREE.Vector3) => { const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); return [e.x, e.y, e.z] as V3; };
  const rot = ang(dir), rotMao = dedos ? ang(new THREE.Vector3(...dedos)) : rot; // `dedos`: para onde os dedos apontam (coordenadas de câmera)
  const meio = ombro.clone().add(m).multiplyScalar(0.5);
  return (
    <group ref={ref}>
      <Tubo p={meio.toArray() as V3} r={rot} r1={rb * 0.85} r2={rb * 1.2} h={comp} cor={manga ?? TRAJE.davi.moletom} map={manga ? undefined : T.moletom()} />
      <group position={mao} rotation={rot}><Tubo p={[0, 0.01, 0]} r1={rb * 1.05} h={0.07 * k} cor={manga ?? TRAJE.davi.punho} map={manga ? undefined : T.punho()} /></group>
      <group position={mao} rotation={rotMao}>
        <group position={[0, 0.05 * k, 0]} rotation={giro} scale={[lado, 1, 1]}>
          <group position={[0, 0.02, 0]} rotation={[Math.PI, 0, 0]}><Mao r={0.058 * k} cor={pele ?? VISUAL.davi.pele} fecha={fecha} /></group>
          {objeto}
        </group>
      </group>
    </group>
  );
};

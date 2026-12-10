// Corpo fixo dos personagens-base: arquétipos travados, peças do corpo (mãos com dedos, olhos, pernas, sapatos)
// e os tecidos. Nada aqui muda de série para série; a série só preenche a Camada (Personagem.tsx).
// Convenção: o personagem olha para +z; a esquerda dele é +x. Medidas em metros.
// Corpo: k = (altura − 2·rc) / 1,48 → perna 0,78k · tronco 0,64k · pescoço 0,06k · cabeça 2·rc.
// Peças vieram da Noite Feliz e de As Duas Cidades (as mesmas medidas que o Gabriel já aprovou).
import React from "react";
import * as THREE from "three";
import { GRAD, rnd } from "./pecas";
import { PERFIL_ADULTO, Perfil, TECIDO, tex, pontilhado } from "./acabamento";

export type V3 = [number, number, number];

// ---------- arquétipos (corpo travado) ----------
/** sob = sobrancelha: [altura, espessura, largura, giro]; giro negativo levanta a ponta de dentro (medo). */
export type Rosto = { s: V3; olho: number; cilios?: boolean; sob?: [number, number, number, number]; nariz?: number };
export type Arquetipo = {
  altura: number; rc: number; perfil: Perfil; rosto: Rosto;
  /** inclinação natural do tronco para a frente */ curva?: number;
  /** pescoço a mais (em k) e braço comprido (fator): só o coro adulto */ pescoco?: number; alonga?: number;
};
const BASE = {
  protagonista: { altura: 1.69, rc: 0.18, perfil: [[0.16, -0.09], [0.19, 0], [0.19, 0.15], [0.2, 0.32], [0.21, 0.47], [0.2, 0.55], [0.13, 0.61], [0.07, 0.64]], rosto: { s: [1, 1.02, 0.96], olho: 1, sob: [0.5, 0.065, 0.34, -0.26] } },
  crianca: { altura: 1.18, rc: 0.17, perfil: [[0.17, -0.09], [0.2, 0], [0.215, 0.18], [0.205, 0.35], [0.19, 0.48], [0.13, 0.58], [0.07, 0.64]], rosto: { s: [1.06, 1.0, 1.0], olho: 1.25, sob: [0.52, 0.04, 0.26, -0.05] } },
  mae: { altura: 1.63, rc: 0.162, perfil: [[0.17, -0.09], [0.21, 0], [0.18, 0.16], [0.17, 0.28], [0.2, 0.44], [0.19, 0.54], [0.12, 0.61], [0.065, 0.64]], rosto: { s: [0.94, 1.06, 0.95], olho: 0.95, cilios: true, sob: [0.47, 0.045, 0.32, 0.14] } },
  pai: { altura: 1.76, rc: 0.176, perfil: PERFIL_ADULTO, rosto: { s: [1.06, 1.0, 0.98], olho: 0.85, sob: [0.48, 0.07, 0.36, 0.1] } },
  vo: { altura: 1.56, rc: 0.165, perfil: [[0.17, -0.09], [0.22, 0], [0.22, 0.16], [0.21, 0.3], [0.21, 0.44], [0.19, 0.54], [0.12, 0.61], [0.065, 0.64]], rosto: { s: [1.0, 1.02, 0.96], olho: 0.85, sob: [0.44, 0.045, 0.34, -0.14] }, curva: 0.06 },
  vo_homem: { altura: 1.66, rc: 0.172, perfil: [[0.15, -0.09], [0.2, 0], [0.235, 0.13], [0.24, 0.27], [0.215, 0.42], [0.195, 0.52], [0.13, 0.6], [0.07, 0.64]], rosto: { s: [1.06, 1.0, 0.98], olho: 0.8, sob: [0.46, 0.08, 0.36, 0.05] }, curva: 0.12 },
  moradora: { altura: 1.6, rc: 0.162, perfil: [[0.17, -0.09], [0.21, 0], [0.175, 0.16], [0.165, 0.28], [0.2, 0.44], [0.185, 0.54], [0.12, 0.61], [0.065, 0.64]], rosto: { s: [0.95, 1.04, 0.95], olho: 0.95, cilios: true, sob: [0.5, 0.04, 0.3, 0.1] } },
  gentil: { altura: 1.8, rc: 0.178, perfil: PERFIL_ADULTO, rosto: { s: [1.02, 1.04, 0.98], olho: 0.85, sob: [0.46, 0.06, 0.34, 0.08], nariz: 1.1 } },
  gigante: { altura: 2.35, rc: 0.22, perfil: [[0.16, -0.09], [0.22, 0], [0.28, 0.14], [0.29, 0.28], [0.25, 0.42], [0.22, 0.52], [0.14, 0.6], [0.075, 0.64]], rosto: { s: [1.05, 1.0, 0.98], olho: 1, sob: [0.34, 0.14, 0.42, -0.15], nariz: 1.3 } },
  coro_pequeno: { altura: 1.05, rc: 0.19, perfil: [[0.2, -0.09], [0.24, 0], [0.25, 0.2], [0.23, 0.4], [0.18, 0.55], [0.08, 0.64]], rosto: { s: [1.08, 0.98, 0.92], olho: 1 } },
  coro_adulto: { altura: 1.74, rc: 0.176, perfil: [[0.15, -0.09], [0.18, 0], [0.175, 0.15], [0.18, 0.32], [0.19, 0.47], [0.17, 0.55], [0.12, 0.61], [0.065, 0.64]], rosto: { s: [0.86, 1.22, 0.92], olho: 0.82, sob: [0.44, 0.04, 0.32, 0] }, curva: 0.16, pescoco: 0.16, alonga: 1.45 },
  coro_adulta: { altura: 1.62, rc: 0.165, perfil: [[0.16, -0.09], [0.2, 0], [0.165, 0.16], [0.16, 0.28], [0.185, 0.44], [0.175, 0.54], [0.11, 0.61], [0.06, 0.64]], rosto: { s: [0.84, 1.2, 0.92], olho: 0.84, cilios: true, sob: [0.46, 0.035, 0.3, 0] }, curva: 0.16, pescoco: 0.16, alonga: 1.45 },
} satisfies Record<string, Arquetipo>;
export type Arq = keyof typeof BASE;
export const ARQUETIPOS: Record<Arq, Arquetipo> = BASE;
export const kDe = (a: Arq) => (ARQUETIPOS[a].altura - 2 * ARQUETIPOS[a].rc) / 1.48;

// ---------- tecidos ----------
export type Tecido = "liso" | "feltro" | "trico" | "jeans" | "canelado" | "veludo" | "linho" | "plastico" | "pelo" | "pano" | "rena" | "bolinha" | "florzinha" | "xadrez" | "encharcado" | "enrugada" | "listras" | "listras_v" | "cetim" | "chita";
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
/** Textura do tecido (com cache). `cor2` é a cor da estampa (rena, bolinha, florzinha, xadrez). Liso = sem textura. */
export const tecido = (t: Tecido | undefined, cor: string, cor2 = "#F1E3C6"): THREE.Texture | undefined => {
  switch (t) {
    case undefined: case "liso": return undefined;
    case "feltro": return TECIDO.feltro(cor);
    case "trico": return TECIDO.trico(cor);
    case "jeans": return TECIDO.jeans(cor);
    case "canelado": return TECIDO.canelado(cor);
    case "pelo": return TECIDO.pelo(cor);
    case "veludo": return tex("veludo-" + cor, (c, w) => {
      const b = new THREE.Color(cor);
      for (let x = 0; x < w; x++) { const d = 0.5 + 0.5 * Math.sin((x / w) * Math.PI * 6); c.fillStyle = `rgb(${255 * b.r * (0.9 + 0.35 * d)},${255 * b.g * (0.9 + 0.35 * d)},${255 * b.b * (0.9 + 0.35 * d)})`; c.fillRect(x, 0, 1, w); }
      pontilhado(c, w, 900, "rgba(0,0,0,0.2)", 2);
    }, [2, 1]);
    case "linho": return tex("linho-" + cor, (c, w) => {
      c.fillStyle = cor; c.fillRect(0, 0, w, w);
      for (let i = 0; i < w; i += 4) { c.fillStyle = "rgba(0,0,0,0.05)"; c.fillRect(i, 0, 1, w); c.fillStyle = "rgba(255,255,255,0.06)"; c.fillRect(0, i, w, 1); }
    }, [3, 3]);
    case "plastico": return tex("plastico-" + cor, (c, w) => {
      c.fillStyle = cor; c.fillRect(0, 0, w, w);
      for (let x = 0; x < w; x++) { const d = Math.max(0, Math.sin((x / w) * Math.PI * 4)); c.fillStyle = `rgba(255,255,255,${0.12 * d * d})`; c.fillRect(x, 0, 1, w); }
      pontilhado(c, w, 300, "rgba(0,0,0,0.06)", 2);
    }, [2, 1]);
    case "pano": return tex("pano-" + cor, (c, w) => { c.fillStyle = cor; c.fillRect(0, 0, w, w); for (let i = 0; i < w; i += 6) { c.fillStyle = "rgba(0,0,0,0.06)"; c.fillRect(i, 0, 2, w); c.fillRect(0, i, w, 2); } }, [3, 3]);
    case "rena": return tex("rena-" + cor + cor2, renas(cor, cor2), [2, 2]);
    case "bolinha": return tex("bolinha-" + cor + cor2, (c, w) => { c.fillStyle = cor; c.fillRect(0, 0, w, w); pontilhado(c, w, 900, "rgba(0,0,0,0.05)", 2); c.fillStyle = cor2; for (let i = 0; i < 40; i++) { c.globalAlpha = 0.55; c.beginPath(); c.arc(rnd(i) * w, rnd(i + 3) * w, 4, 0, Math.PI * 2); c.fill(); } c.globalAlpha = 1; }, [3, 3]);
    case "florzinha": return tex("flor-" + cor + cor2, (c, w) => { c.fillStyle = cor; c.fillRect(0, 0, w, w); c.fillStyle = cor2; for (let i = 0; i < 30; i++) { const x = rnd(i) * w, y = rnd(i + 7) * w; for (let p = 0; p < 5; p++) { const a = (p / 5) * Math.PI * 2; c.beginPath(); c.arc(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 3.5, 0, Math.PI * 2); c.fill(); } } }, [3, 3]);
    case "xadrez": return tex("xadrez-" + cor + cor2, (c, w) => { c.fillStyle = cor; c.fillRect(0, 0, w, w); c.fillStyle = cor2; c.globalAlpha = 0.35; for (let i = 0; i < w; i += 32) { c.fillRect(i, 0, 12, w); c.fillRect(0, i, w, 12); } c.globalAlpha = 1; }, [3, 3]);
    // listras horizontais (camisa de time): cor e cor2 alternadas, com letrinhas apagadas dentro
    case "listras": return tex("listras-" + cor + cor2, (c, w) => {
      for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? cor2 : cor; c.fillRect(0, (i * w) / 8, w, w / 8); }
      c.fillStyle = "rgba(255,255,255,0.05)"; c.font = "bold 14px sans-serif";
      for (let i = 0; i < 24; i++) c.fillText("CRF", rnd(i) * w, rnd(i + 4) * w);
      pontilhado(c, w, 700, "rgba(0,0,0,0.08)", 2);
    }, [1, 2]);
    case "listras_v": return tex("listrasv-" + cor + cor2, (c, w) => { c.fillStyle = cor; c.fillRect(0, 0, w, w); c.fillStyle = cor2; for (let i = 0; i < 10; i++) c.fillRect((i * w) / 10, 0, w / 20, w); pontilhado(c, w, 500, "rgba(0,0,0,0.06)", 2); }, [2, 1]);
    // cetim listrado (bate-bola): listras largas em diagonal com faixas de brilho
    case "cetim": return tex("cetim-" + cor + cor2, (c, w) => {
      c.fillStyle = cor; c.fillRect(0, 0, w, w);
      c.save(); c.translate(w / 2, w / 2); c.rotate(-0.5); c.fillStyle = cor2; for (let i = -6; i < 6; i++) c.fillRect(-w, (i * w) / 6, 2 * w, w / 12); c.restore();
      for (let x = 0; x < w; x++) { const d = Math.max(0, Math.sin((x / w) * Math.PI * 5)); c.fillStyle = `rgba(255,255,255,${0.16 * d ** 4})`; c.fillRect(x, 0, 1, w); }
    }, [2, 2]);
    // chita: flores grandes (cor2) com folhas verdes sobre a cor de fundo
    case "chita": return tex("chita-" + cor + cor2, (c, w) => {
      c.fillStyle = cor; c.fillRect(0, 0, w, w);
      for (let i = 0; i < 9; i++) { const x = rnd(i + 11) * w, y = rnd(i + 23) * w;
        c.fillStyle = "#2E7D32"; for (const a of [0.6, 2.4, 4.2]) { c.beginPath(); c.ellipse(x + Math.cos(a) * 20, y + Math.sin(a) * 20, 12, 5, a, 0, Math.PI * 2); c.fill(); }
        c.fillStyle = cor2; for (let p = 0; p < 6; p++) { const a = (p / 6) * Math.PI * 2; c.beginPath(); c.arc(x + Math.cos(a) * 10, y + Math.sin(a) * 10, 8, 0, Math.PI * 2); c.fill(); }
        c.fillStyle = "#F2C230"; c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill(); }
    }, [2, 2]);
    case "encharcado": return tex("encharcado-" + cor, (c, w) => {
      c.fillStyle = cor; c.fillRect(0, 0, w, w);
      pontilhado(c, w, 1300, "rgba(0,0,0,0.18)", 2);
      for (let i = 0; i < 10; i++) { const x = rnd(i) * w, y = rnd(i + 5) * w * 0.5, h = 40 + rnd(i + 9) * 120; const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "rgba(143,227,200,0)"); g.addColorStop(1, "rgba(160,190,175,0.14)"); c.fillStyle = g; c.fillRect(x, y, 3 + rnd(i + 2) * 3, h); }
      for (let i = 0; i < 9; i++) { c.fillStyle = "rgba(59,70,56,0.55)"; c.beginPath(); c.ellipse(rnd(i + 40) * w, w * (0.7 + rnd(i + 41) * 0.3), 14 + rnd(i) * 20, 8 + rnd(i + 1) * 10, 0, 0, Math.PI * 2); c.fill(); }
    }, [2, 2]);
    case "enrugada": return tex("enrugada-" + cor, (c, w) => {
      c.fillStyle = cor; c.fillRect(0, 0, w, w);
      c.strokeStyle = "rgba(40,60,50,0.5)"; c.lineWidth = 2.5;
      for (let i = 0; i < 110; i++) { const x = rnd(i) * w, y = rnd(i + 3) * w; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10, y + 3 - rnd(i + 8) * 6, x + 22, y); c.stroke(); }
      pontilhado(c, w, 600, "rgba(143,227,200,0.10)", 2);
    }, [2, 2]);
  }
};

// ---------- material e formas ----------
export const Mat = ({ cor, map, brilho, lado }: { cor: string; map?: THREE.Texture; brilho?: number; lado?: THREE.Side }) => {
  const c = new THREE.Color(cor);
  return <meshToonMaterial gradientMap={GRAD} color={map ? "#ffffff" : c} map={map} emissive={c} emissiveIntensity={brilho ?? 0} side={lado} />;
};
type MP = { p?: V3; r?: V3; s?: V3; cor: string; map?: THREE.Texture; sem?: boolean; brilho?: number };
export const Esf = ({ p, r, s, cor, map, sem, brilho }: MP) => (
  <mesh position={p} rotation={r} scale={s} userData={{ sem }}><sphereGeometry args={[1, 24, 16]} /><Mat cor={cor} map={map} brilho={brilho} /></mesh>
);
export const Tubo = ({ p, r, s, cor, map, sem, brilho, r1, r2, h, seg = 16, aberto }: MP & { r1: number; r2?: number; h: number; seg?: number; aberto?: boolean }) => (
  <mesh position={p} rotation={r} scale={s} userData={{ sem }}><cylinderGeometry args={[r1, r2 ?? r1, h, seg, 1, aberto]} /><Mat cor={cor} map={map} brilho={brilho} lado={aberto ? THREE.DoubleSide : undefined} /></mesh>
);
export const Bloco = ({ p, r, s, cor, map, sem, d }: MP & { d: V3 }) => (
  <mesh position={p} rotation={r} scale={s} userData={{ sem }}><boxGeometry args={d} /><Mat cor={cor} map={map} /></mesh>
);
export const Cone = ({ p, r, cor, map, sem, raioC, h }: MP & { raioC: number; h: number }) => (
  <mesh position={p} rotation={r} userData={{ sem }}><coneGeometry args={[raioC, h, 16]} /><Mat cor={cor} map={map} /></mesh>
);
export const Anel = ({ p, r, cor, map, sem, raioA, tubo, arco = Math.PI * 2, brilho }: MP & { raioA: number; tubo: number; arco?: number }) => (
  <mesh position={p} rotation={r} userData={{ sem }}><torusGeometry args={[raioA, tubo, 8, 24, arco]} /><Mat cor={cor} map={map} brilho={brilho} /></mesh>
);

/** Calota de cabelo: cobre o topo e a nuca sem tapar o rosto. */
export const Calota = ({ rc, cor, y = 0.1, frente = 0.45, nuca = 0.75, s = 1.06 }: { rc: number; cor: string; y?: number; frente?: number; nuca?: number; s?: number }) => (
  <group position={[0, rc * y, 0]}>
    <mesh scale={[rc * s, rc * s, rc * s]} rotation={[-0.35, 0, 0]}><sphereGeometry args={[1, 28, 16, 0, Math.PI * 2, 0, Math.PI * frente]} /><Mat cor={cor} /></mesh>
    <mesh scale={[rc * s * 0.98, rc * s, rc * s * 0.98]} rotation={[-Math.PI / 2 - 0.2, 0, 0]}><sphereGeometry args={[1, 28, 16, 0, Math.PI * 2, 0, Math.PI * nuca * 0.5]} /><Mat cor={cor} /></mesh>
  </group>
);

// ---------- mãos, braços e pernas ----------
/** Mão de desenho: palma, quatro dedos de ponta redonda e o polegar (nunca a mão de bola). Dedos descem (−y); `fecha` 0..1 dobra. */
export const Mao = ({ r, cor, map, fecha = 0.25, longo = 1, unha }: { r: number; cor: string; map?: THREE.Texture; fecha?: number; longo?: number; unha?: string }) => (
  <group>
    <Esf p={[0, -r * 0.35, 0]} s={[r * 0.95, r * 0.95, r * 0.48]} cor={cor} map={map} />
    {[-1.5, -0.5, 0.5, 1.5].map((i) => {
      const h = r * (0.95 - Math.abs(i) * 0.12) * longo;
      return <group key={i} position={[i * r * 0.43, -r * 1.05, 0]} rotation={[fecha * 1.3, 0, -i * 0.07 * longo]}>
        <Tubo p={[0, -h / 2, 0]} r1={r * 0.21 / Math.sqrt(longo)} r2={r * 0.17 / Math.sqrt(longo)} h={h} cor={cor} map={map} />
        <Esf p={[0, -h, 0]} s={[r * 0.17, r * 0.19, r * 0.17]} cor={unha ?? cor} map={unha ? undefined : map} />
      </group>;
    })}
    <group position={[r * 0.8, -r * 0.25, r * 0.12]} rotation={[0.3, 0, 0.75]}>
      <Tubo p={[0, -r * 0.35, 0]} r1={r * 0.25} r2={r * 0.21} h={r * 0.7} cor={cor} map={map} />
      <Esf p={[0, -r * 0.7, 0]} s={[r * 0.21, r * 0.21, r * 0.21]} cor={cor} map={map} />
    </group>
  </group>
);

export type Braco = [number, number]; // [frente, abertura] em radianos
export const Membro = ({ lado, k, ombro, braco, manga, mangaMap, punho, punhoMap, pele, peleMap, maoCor, curta, objeto, alonga = 1, unha }: {
  lado: 1 | -1; k: number; ombro: V3; braco: Braco; manga: string; mangaMap?: THREE.Texture; punho?: string; punhoMap?: THREE.Texture; pele: string; peleMap?: THREE.Texture; maoCor?: string; curta?: boolean; objeto?: React.ReactNode; alonga?: number; unha?: string;
}) => {
  const a = 0.3 * k * alonga, b = 0.28 * k * alonga, rb = 0.062 * k / Math.sqrt(alonga);
  const corB = curta ? pele : manga, mapB = curta ? peleMap : mangaMap;
  return (
    <group position={ombro} rotation={[-braco[0], 0, lado * braco[1]]}>
      <Esf s={[rb * 1.25, rb * 1.25, rb * 1.25]} cor={manga} map={mangaMap} />
      <Tubo p={[0, -a / 2, 0]} r1={rb * 1.08} r2={rb} h={a} cor={corB} map={mapB} />
      {curta && <Tubo p={[0, -a * 0.2, 0]} r1={rb * 1.25} r2={rb * 1.2} h={a * 0.42} cor={manga} map={mangaMap} />}
      <group position={[0, -a, 0]} rotation={[-0.18, 0, 0]}>
        <Esf s={[rb, rb, rb]} cor={corB} map={mapB} />
        <Tubo p={[0, -b / 2, 0]} r1={rb * 0.95} r2={rb * 0.82} h={b} cor={corB} map={mapB} />
        {punho && <Tubo p={[0, -b + 0.02 * k, 0]} r1={rb * 1.1} h={0.07 * k} cor={punho} map={punhoMap} />}
        <group position={[0, -b - 0.06 * k, 0]} scale={[lado, 1, 1]}>
          <Mao r={0.058 * k} cor={maoCor ?? pele} map={maoCor ? undefined : peleMap} longo={alonga > 1 ? 1.6 : 1} unha={unha} />
          {objeto}
        </group>
      </group>
    </group>
  );
};

export type Pose = "em_pe" | "sentado" | "chao" | "ajoelhado";
export const Perna = ({ lado, k, yQ, pose, calca, calcaMap, sapato, pele, peleMap, curta }: {
  lado: 1 | -1; k: number; yQ: number; pose: Pose; calca: string; calcaMap?: THREE.Texture; sapato: React.ReactNode; pele: string; peleMap?: THREE.Texture; curta?: boolean;
}) => {
  const coxa = 0.38 * k, canela = 0.36 * k, rp = 0.078 * k;
  const ang = pose === "em_pe" ? [0, 0] : pose === "sentado" ? [-Math.PI / 2, Math.PI / 2] : pose === "ajoelhado" ? [0, Math.PI / 2] : [-Math.PI / 2, 0];
  return (
    <group position={[lado * 0.095 * k, yQ, 0]} rotation={[ang[0], 0, pose === "chao" ? lado * 0.18 : 0]}>
      <Tubo p={[0, -coxa / 2, 0]} r1={rp} r2={rp * 0.85} h={coxa} cor={calca} map={calcaMap} />
      <group position={[0, -coxa, 0]} rotation={[ang[1], 0, 0]}>
        <Esf s={[rp * 0.86, rp * 0.86, rp * 0.86]} cor={curta ? pele : calca} map={curta ? peleMap : calcaMap} />
        <Tubo p={[0, -canela / 2, 0]} r1={rp * 0.8} r2={rp * 0.62} h={canela} cor={curta ? pele : calca} map={curta ? peleMap : calcaMap} />
        <group position={[0, -canela - 0.02 * k, 0.03 * k]}>{sapato}</group>
      </group>
    </group>
  );
};

// ---------- calçados ----------
export type Pes = { tipo: "tenis" | "sapato" | "bico" | "bota" | "galocha" | "chinelo" | "sapatilha" | "descalco"; cor: string; sola?: string; detalhe?: string };
export const Calcado = ({ k, pes, pele }: { k: number; pes: Pes; pele: string }) => {
  const { tipo, cor, sola = "#1A110B", detalhe } = pes;
  switch (tipo) {
    case "tenis": return <group>
      <Esf p={[0, 0.025 * k, 0.03 * k]} s={[0.072 * k, 0.055 * k, 0.135 * k]} cor={cor} />
      <Bloco p={[0, -0.015 * k, 0.03 * k]} d={[0.14 * k, 0.04 * k, 0.28 * k]} cor={sola} />
      {[0, 1, 2].map((i) => <Bloco key={i} p={[0, 0.07 * k, (0.06 + i * 0.03) * k]} r={[-0.5, 0, 0]} d={[0.07 * k, 0.008 * k, 0.01 * k]} cor="#D8D2C6" sem />)}
      {detalhe && <Bloco p={[0, 0.04 * k, -0.095 * k]} d={[0.06 * k, 0.05 * k, 0.012 * k]} cor={detalhe} />}
    </group>;
    case "sapato": case "bico": case "sapatilha": {
      const e = tipo === "sapatilha" ? 1.2 : tipo === "bico" ? 1.15 : 1;
      return <group scale={e}>
        <Esf p={[0, 0.02 * k, 0.03 * k]} s={[0.07 * k, 0.05 * k, 0.13 * k]} cor={cor} />
        <Bloco p={[0, -0.018 * k, 0.03 * k]} d={[0.13 * k, 0.025 * k, 0.26 * k]} cor={sola} />
        {tipo === "bico" && <Anel p={[0, 0.06 * k, 0.17 * k]} r={[0.6, 0, 0]} raioA={0.04 * k} tubo={0.018 * k} arco={Math.PI} cor={cor} />}
      </group>;
    }
    case "bota": case "galocha": {
      const kk = tipo === "galocha" ? k * 1.15 : k, cano = tipo === "galocha" ? 0.26 : 0.22;
      return <group>
        <Esf p={[0, 0.02 * kk, 0.04 * kk]} s={[0.075 * kk, 0.055 * kk, 0.14 * kk]} cor={cor} />
        <Bloco p={[0, -0.02 * kk, 0.04 * kk]} d={[0.14 * kk, 0.028 * kk, 0.29 * kk]} cor={sola} />
        <Tubo p={[0, (cano / 2 + 0.03) * kk, 0]} r1={0.072 * kk} r2={0.066 * kk} h={cano * kk} cor={cor} />
        <Tubo p={[0, (cano + 0.03) * kk, 0]} r1={0.076 * kk} h={0.025 * kk} cor={detalhe ?? sola} />
      </group>;
    }
    case "chinelo": return <group>
      <Bloco p={[0, -0.018 * k, 0.03 * k]} d={[0.13 * k, 0.03 * k, 0.27 * k]} cor={cor} />
      <Esf p={[0, 0.015 * k, 0.04 * k]} s={[0.058 * k, 0.035 * k, 0.12 * k]} cor={pele} />
      <Anel p={[0, 0.02 * k, 0.05 * k]} raioA={0.06 * k} tubo={0.014 * k} arco={Math.PI} cor={detalhe ?? "#4A3020"} />
    </group>;
    case "descalco": return <Esf p={[0, 0.015 * k, 0.04 * k]} s={[0.06 * k, 0.04 * k, 0.13 * k]} cor={pele} />;
  }
};

// ---------- olhos ----------
export type Olhos = "normal" | "vidrado" | "fechado" | "arregalado" | "espiando" | "vazio" | "buraco"; // vazio: todo preto com um pontinho; buraco: máscara vazada, todo preto
export const Olho = ({ x, rc, iris, olhos, pele, tam = 1, cilios, fundo = 0.86 }: { x: number; rc: number; iris: string; olhos: Olhos; pele: string; tam?: number; cilios?: boolean; fundo?: number }) => {
  const buraco = olhos === "buraco"; if (buraco) olhos = "vazio";
  const re = rc * 0.27 * tam * (olhos === "arregalado" ? 1.15 : buraco ? 1.35 : olhos === "vazio" ? 1.2 : 1);
  const a = Math.asin(x / rc) * 0.95; // gira o olho junto com a superfície da cabeça
  const palp = olhos === "espiando" ? 0.85 : olhos === "fechado" ? 1 : 0;
  return (
    <group position={[Math.sin(a) * rc * fundo, rc * 0.08, Math.cos(a) * rc * fundo]} rotation={[0, a, 0]}>
      <Esf s={[re, re * 1.1, re * 0.55]} cor={olhos === "vazio" ? "#030404" : "#FAF7F0"} sem />
      {olhos === "vazio" && !buraco && <Esf p={[re * 0.1, re * 0.05, re * 0.55]} s={[re * 0.09, re * 0.09, re * 0.04]} cor="#E9F2EE" sem />}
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
      {olhos === "fechado" && <>
        <Anel p={[0, re * 0.05, re * 0.62]} r={[0, 0, Math.PI]} raioA={re * 0.7} tubo={re * 0.09} arco={Math.PI} cor="#1B1214" sem />
        {[-0.5, 0, 0.5].map((i) => <Bloco key={i} p={[i * re * 0.9, -re * 0.62, re * 0.58]} r={[0, 0, i * 0.6]} d={[re * 0.07, re * 0.25, re * 0.04]} cor="#1B1214" sem />)}
      </>}
    </group>
  );
};
/** Olho da ameaça: pequeno, fundo, só um pontinho gelado que brilha (cor = íris). `halo` aumenta o brilho. */
export const OlhoGelado = ({ x, rc, cor, halo = 1 }: { x: number; rc: number; cor: string; halo?: number }) => (
  <group position={[x, rc * 0.1, rc * 0.9]} rotation={[0, Math.asin(x / rc) * 0.9, 0]}>
    <Esf s={[rc * 0.15, rc * 0.1, rc * 0.06]} cor="#2A0C10" sem />
    <Esf p={[0, 0, rc * 0.055]} s={[rc * 0.085, rc * 0.075, rc * 0.03]} cor={cor} sem brilho={1.6} />
    <mesh position={[0, 0, rc * 0.07]} userData={{ sem: true }}><circleGeometry args={[rc * 0.16 * Math.sqrt(halo), 20]} /><meshBasicMaterial color={cor} transparent opacity={Math.min(0.28 * halo, 0.8)} depthWrite={false} /></mesh>
  </group>
);
/** Olho de botão (boneco): disco escuro com quatro furos e linha cruzada. */
export const OlhoBotao = ({ x, rc, cor }: { x: number; rc: number; cor: string }) => (
  <group position={[x, rc * 0.08, rc * 0.92]} rotation={[Math.PI / 2, 0, 0]}>
    <Tubo r1={rc * 0.17} h={rc * 0.06} cor={cor} sem seg={20} />
    {[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b], i) => <Tubo key={i} p={[a * rc * 0.05, rc * 0.032, b * rc * 0.05]} r1={rc * 0.022} h={0.002} cor="#3A3A3A" sem seg={8} />)}
    {[0.785, -0.785].map((a) => <Bloco key={a} p={[0, rc * 0.034, 0]} r={[0, a, 0]} d={[rc * 0.16, 0.002, rc * 0.018]} cor="#C9B48A" sem />)}
  </group>
);

/** Algas penduradas: fios escuros que descem do cabelo e da roupa (coro afogado). */
export const Algas = ({ pontos, cor, comp }: { pontos: V3[]; cor: string; comp: number }) => (
  <>{pontos.map((p, i) => {
    const h = comp * (0.6 + rnd(i + 20) * 0.6);
    return <group key={i} position={p} rotation={[0.1 * (rnd(i) - 0.5), 0, 0.25 * (rnd(i + 1) - 0.5)]}>
      <Tubo p={[0, -h / 2, 0]} r1={0.02} r2={0.01} h={h} cor={i % 2 ? "#4E6B4A" : cor} seg={6} />
      <Esf p={[0, -h, 0]} s={[0.022, 0.035, 0.012]} cor="#4E6B4A" />
    </group>;
  })}</>
);
/** Pingos parados no ar sob a barra da roupa (só um brilho fraco, sem luz em rosto). */
export const Pingos = ({ r, y, n, cor }: { r: number; y: number; n: number; cor: string }) => (
  <>{[...Array(n)].map((_, i) => { const a = rnd(i + 60) * Math.PI * 2; return <Esf key={i} p={[Math.sin(a) * r, y - rnd(i + 61) * 0.06, Math.cos(a) * r]} s={[0.008, 0.013, 0.008]} cor={cor} sem brilho={0.4} />; })}</>
);

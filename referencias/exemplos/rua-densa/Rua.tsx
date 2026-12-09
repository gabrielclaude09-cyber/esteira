// Teste de densidade de cenário (referência 3): rua de bairro brasileiro à noite, com o acabamento da casa.
// O truque: cada prédio é uma caixa + UMA textura de fachada desenhada em canvas (janelas, porta de aço, vitrine),
// com mapa de brilho só nas janelas acesas. Muito detalhe, pouca geometria. Relevo 3D só no que fica perto
// (placas, toldos, ar-condicionado, postes, fios, carros, lixeira, orelhão, árvores).
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { GRAD, rnd } from "./mundo/pecas";
import { Sombras } from "./mundo/acabamento";
import { BracoPOV, Personagem } from "./mundo/Personagem";

type V3 = [number, number, number];
const PX = 40; // pixels de textura por metro

// ---------- texturas em canvas (cache por chave) ----------
const cache = new Map<string, THREE.CanvasTexture>();
const canvasTex = (chave: string, w: number, h: number, desenhar: (c: CanvasRenderingContext2D) => void, rep: [number, number] = [1, 1]) => {
  let t = cache.get(chave);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = Math.max(4, Math.round(w)); cv.height = Math.max(4, Math.round(h));
    desenhar(cv.getContext("2d")!);
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep);
    cache.set(chave, t);
  }
  return t;
};
const ruido = (c: CanvasRenderingContext2D, w: number, h: number, n: number, cor: string, tam = 2, s = 0) => {
  c.fillStyle = cor;
  for (let i = 0; i < n; i++) c.fillRect(rnd(i + s) * w, rnd(i + s + 5000) * h, tam, tam);
};

// ---------- material toon ----------
const Mat = ({ cor = "#fff", map, emMap, em = "#000", emI = 1, basic }: { cor?: string; map?: THREE.Texture; emMap?: THREE.Texture; em?: string; emI?: number; basic?: boolean }) =>
  basic ? <meshBasicMaterial color={cor} map={map} toneMapped={false} />
    : <meshToonMaterial gradientMap={GRAD} color={map ? "#ffffff" : cor} map={map} emissive={em} emissiveMap={emMap} emissiveIntensity={emI} />;
const Bx = ({ p, s, r, ...m }: { p: V3; s: V3; r?: V3 } & Parameters<typeof Mat>[0]) => (
  <mesh position={p} rotation={r}><boxGeometry args={s} /><Mat {...m} /></mesh>
);
const Cl = ({ p, r1, r2, h, r, seg = 14, ...m }: { p: V3; r1: number; r2?: number; h: number; r?: V3; seg?: number } & Parameters<typeof Mat>[0]) => (
  <mesh position={p} rotation={r}><cylinderGeometry args={[r1, r2 ?? r1, h, seg]} /><Mat {...m} /></mesh>
);

// ---------- o bairro (tudo sai do rnd: o mesmo número dá sempre o mesmo prédio) ----------
const LOJAS = [
  "PANIFICADORA PÃO QUENTE", "DROGARIA BOA SAÚDE", "MERCADINHO DO ZÉ", "SALÃO BELEZA PURA", "ASSISTÊNCIA CELULAR", "BAR DO TONHO",
  "LOTÉRICA SORTE GRANDE", "PET SHOP AU AU", "ÓTICA VISÃO", "CHAVEIRO 24H", "AÇAÍ DA PRAIA", "PIZZARIA BELLA", "PAPELARIA & XEROX",
  "OFICINA DO BETO", "LAVANDERIA", "MATERIAL DE CONSTRUÇÃO", "SORVETERIA", "IGREJA DO BAIRRO", "ACADEMIA FORÇA", "HORTIFRUTI",
];
const PAREDES = ["#8A6A55", "#5E5A86", "#7A4E55", "#4F6E6A", "#9A8A70", "#6B5A7A", "#A07858", "#54607E", "#8C5A4A", "#6E7A5A"];
const PLACAS: [string, string][] = [["#F3EBD8", "#8E2520"], ["#E9C46A", "#3A2A1A"], ["#F4F1EA", "#2E3C7A"], ["#C8302C", "#FFF6E0"], ["#2F6B4F", "#F4F1EA"], ["#F2A7C3", "#5A1E3A"], ["#9CC8F5", "#1E2A50"]];
const RUA = 4, CALC = 2.6, FACE = RUA + CALC; // meia rua, calçada, onde começa a fachada

type Predio = { i: number; lado: 1 | -1; z0: number; L: number; andares: number; parede: string; loja: string; placa: [string, string]; aberta: boolean };
const predios: Predio[] = (() => {
  const out: Predio[] = [];
  for (const lado of [-1, 1] as const) {
    let z = 8;
    for (let k = 0; z > -150; k++) {
      const i = k * 2 + (lado > 0 ? 1 : 0), L = 5 + rnd(i * 3.1) * 4;
      out.push({ i, lado, z0: z, L, andares: 1 + Math.floor(rnd(i * 7.7) * 3.4), parede: PAREDES[Math.floor(rnd(i * 1.3) * PAREDES.length)],
        loja: LOJAS[(i * 7) % LOJAS.length], placa: PLACAS[Math.floor(rnd(i * 2.9) * PLACAS.length)], aberta: rnd(i * 5.3) < 0.35 });
      z -= L + 0.15;
    }
  }
  return out;
})();

/** Fachada inteira num canvas: térreo (porta de aço pichada ou vitrine acesa) + andares com janelas. Devolve [cor, brilho]. */
const fachada = (b: Predio) => {
  const H = 3.6 + b.andares * 3, w = b.L * PX, h = H * PX, chave = `f${b.i}`;
  const jan: { x: number; y: number; jw: number; jh: number; acesa: boolean; cortina: number }[] = [];
  const cols = Math.max(2, Math.round(b.L / 2.3));
  for (let a = 0; a < b.andares; a++) for (let j = 0; j < cols; j++) {
    const n = b.i * 31 + a * 7 + j;
    jan.push({ x: ((j + 0.5) / cols) * w - 0.55 * PX, y: h - (3.6 + a * 3 + 2.3) * PX, jw: 1.1 * PX, jh: 1.3 * PX, acesa: rnd(n) < 0.45, cortina: rnd(n + 11) });
  }
  const cor = canvasTex(chave, w, h, (c) => {
    c.fillStyle = b.parede; c.fillRect(0, 0, w, h);
    ruido(c, w, h, w * h * 0.02, "rgba(0,0,0,0.10)", 2, b.i); ruido(c, w, h, w * h * 0.01, "rgba(255,255,255,0.06)", 2, b.i + 77);
    c.fillStyle = "rgba(0,0,0,0.18)"; for (let y = h - 3.6 * PX; y > 0; y -= 3 * PX) c.fillRect(0, y - 4, w, 6); // frisos entre andares
    c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(0, 0, w, 10); // platibanda
    for (let k = 0; k < 6; k++) { c.fillStyle = "rgba(20,15,10,0.12)"; c.fillRect(rnd(b.i + k) * w, rnd(b.i + k + 9) * h * 0.6, 3 + rnd(k) * 5, 30 + rnd(k + 2) * 80); } // escorrido
    for (const q of jan) {
      c.fillStyle = "#D9D2C0"; c.fillRect(q.x - 4, q.y - 4, q.jw + 8, q.jh + 10); // moldura e peitoril
      c.fillStyle = q.acesa ? "#F6D58A" : "#1C2436"; c.fillRect(q.x, q.y, q.jw, q.jh);
      if (q.acesa && q.cortina < 0.6) { c.fillStyle = q.cortina < 0.3 ? "#C8705A" : "#7AA0C8"; c.fillRect(q.x, q.y, q.jw * 0.32, q.jh); c.fillRect(q.x + q.jw * 0.68, q.y, q.jw * 0.32, q.jh); }
      if (!q.acesa) { c.strokeStyle = "rgba(150,170,210,0.35)"; c.lineWidth = 3; c.beginPath(); c.moveTo(q.x + 6, q.y + q.jh - 6); c.lineTo(q.x + q.jw * 0.5, q.y + 6); c.stroke(); }
      if (q.acesa && q.cortina > 0.6 && q.cortina < 0.75) { c.fillStyle = "#2A1E22"; c.beginPath(); c.arc(q.x + q.jw * 0.3, q.y + q.jh * 0.45, 7, 0, 7); c.fill(); c.fillRect(q.x + q.jw * 0.3 - 11, q.y + q.jh * 0.58, 22, q.jh * 0.42); } // alguém olhando
      c.fillStyle = "#3A3A3E"; c.fillRect(q.x + q.jw / 2 - 1.5, q.y, 3, q.jh); // caixilho
      if (q.cortina > 0.82) { c.fillStyle = "#2A2A2E"; for (let x = q.x; x < q.x + q.jw; x += 7) c.fillRect(x, q.y, 2, q.jh); } // grade
    }
    // térreo
    const t0 = h - 3.6 * PX;
    c.fillStyle = "#2A2626"; c.fillRect(0, t0, w, 3.6 * PX);
    const pw = w - 0.8 * PX, px = 0.4 * PX, py = t0 + 1.0 * PX, ph = 2.6 * PX;
    if (b.aberta) {
      c.fillStyle = "#FBE3A8"; c.fillRect(px, py, pw, ph);
      for (let s = 0; s < 3; s++) { c.fillStyle = "rgba(90,60,30,0.55)"; c.fillRect(px + 8, py + 18 + s * 26, pw - 16, 5); // prateleiras com produtos
        for (let x = px + 10; x < px + pw - 14; x += 9) { c.fillStyle = ["#C8302C", "#2E3C7A", "#2F6B4F", "#E9C46A"][Math.floor(rnd(x + s) * 4)]; c.fillRect(x, py + 6 + s * 26, 6, 12); } }
      c.fillStyle = "rgba(0,0,0,0.35)"; c.fillRect(px + pw * 0.45, py, 4, ph);
    } else {
      c.fillStyle = "#9A9EA6"; c.fillRect(px, py, pw, ph);
      for (let y = py; y < py + ph; y += 6) { c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(px, y, pw, 2); }
      c.save(); c.lineWidth = 4; c.lineCap = "round"; // pichação
      for (let k = 0; k < 3; k++) { c.strokeStyle = ["#1E1E24", "#B03A8A", "#2E6BC8"][k]; c.beginPath(); let x = px + 10 + rnd(b.i + k) * pw * 0.5, y = py + 30 + k * 22;
        c.moveTo(x, y); for (let s = 0; s < 7; s++) { x += 8 + rnd(b.i * 3 + s + k) * 10; c.lineTo(x, y + (rnd(s + k + b.i) - 0.5) * 22); } c.stroke(); }
      c.restore();
    }
  });
  const brilho = canvasTex(chave + "b", w, h, (c) => {
    c.fillStyle = "#000"; c.fillRect(0, 0, w, h);
    for (const q of jan) if (q.acesa) { c.fillStyle = "#fff"; c.fillRect(q.x, q.y, q.jw, q.jh); if (q.cortina < 0.6) { c.fillStyle = "#555"; c.fillRect(q.x, q.y, q.jw * 0.32, q.jh); c.fillRect(q.x + q.jw * 0.68, q.y, q.jw * 0.32, q.jh); } }
    if (b.aberta) { c.fillStyle = "#ddd"; c.fillRect(0.4 * PX, h - 2.6 * PX, w - 0.8 * PX, 2.6 * PX); }
  });
  return { cor, brilho, H };
};

const placaTex = (txt: string, [fundo, letra]: [string, string], w: number) => canvasTex(`p${txt}${fundo}`, w * 80, 64, (c) => {
  c.fillStyle = fundo; c.fillRect(0, 0, w * 80, 64);
  c.strokeStyle = "rgba(0,0,0,0.3)"; c.lineWidth = 6; c.strokeRect(3, 3, w * 80 - 6, 58);
  c.fillStyle = letra; c.font = "900 40px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(txt, w * 40, 34, w * 80 - 24);
});

const Predio = ({ b }: { b: Predio }) => {
  const { cor, brilho, H } = useMemo(() => fachada(b), [b]);
  const D = 9, x = b.lado * (FACE + D / 2), zc = b.z0 - b.L / 2, fx = b.lado * (FACE - 0.01), ry = -b.lado * Math.PI / 2;
  const toldo = rnd(b.i * 4.4) < 0.45, ar = rnd(b.i * 6.6) < 0.6, caixa = rnd(b.i * 8.8) < 0.7;
  const pw = Math.min(b.L - 0.8, 6.5);
  return (
    <group>
      <Bx p={[x, H / 2, zc]} s={[D, H, b.L]} cor={b.parede} />
      <mesh position={[fx, H / 2, zc]} rotation={[0, ry, 0]}><planeGeometry args={[b.L, H]} /><Mat map={cor} emMap={brilho} em="#FFD58A" emI={1.15} /></mesh>
      {/* placa da loja com relevo; acesa quando a loja está aberta */}
      <Bx p={[b.lado * (FACE - 0.1), 3.05, zc]} s={[0.16, 0.85, pw]} cor="#222" />
      <mesh position={[b.lado * (FACE - 0.19), 3.05, zc]} rotation={[0, ry, 0]}><planeGeometry args={[pw - 0.1, 0.75]} />
        <Mat map={placaTex(b.loja, b.placa, pw)} emMap={placaTex(b.loja, b.placa, pw)} em="#ffffff" emI={b.aberta ? 0.55 : 0.12} /></mesh>
      {toldo && <group position={[b.lado * (FACE - 0.6), 2.45, zc]} rotation={[0, 0, b.lado * 0.35]}>
        {Array.from({ length: Math.round(pw / 0.5) }, (_, k) => <Bx key={k} p={[0, 0, -pw / 2 + 0.25 + k * 0.5]} s={[1.3, 0.05, 0.5]} cor={k % 2 ? "#F4F1EA" : ["#C8302C", "#2F6B4F", "#2E3C7A"][b.i % 3]} />)}
      </group>}
      {ar && Array.from({ length: b.andares }, (_, a) => rnd(b.i + a * 9) < 0.55 &&
        <group key={a} position={[b.lado * (FACE - 0.25), 3.6 + a * 3 + 1.0, zc + (rnd(b.i + a) - 0.5) * (b.L - 2)]}>
          <Bx p={[0, 0, 0]} s={[0.5, 0.42, 0.75]} cor="#D8D8D2" /><Bx p={[-b.lado * 0.26, 0, 0]} s={[0.02, 0.3, 0.6]} cor="#55585E" />
          <Cl p={[0, -0.9, 0.3]} r1={0.012} h={1.4} cor="#2A2A2E" />
        </group>)}
      {caixa && <group position={[x + b.lado * 1.5, H + 0.6, zc + 1]}>
        <Cl p={[0, 0, 0]} r1={0.7} r2={0.6} h={1.1} cor="#2E6BC8" /><Cl p={[0, 0.6, 0]} r1={0.72} r2={0.2} h={0.25} cor="#2558A8" />
      </group>}
      {rnd(b.i * 9.9) < 0.5 && <group position={[x, H, zc - 1.2]}><Cl p={[0, 0.9, 0]} r1={0.02} h={1.8} cor="#888" /><Bx p={[0, 1.6, 0]} s={[0.04, 0.04, 1.2]} cor="#888" /><Bx p={[0, 1.3, 0]} s={[0.04, 0.04, 0.8]} cor="#888" /></group>}
    </group>
  );
};

// ---------- rua ----------
const asfalto = () => canvasTex("asfalto", 512, 512, (c) => {
  c.fillStyle = "#3A3A40"; c.fillRect(0, 0, 512, 512);
  ruido(c, 512, 512, 9000, "rgba(0,0,0,0.25)", 2); ruido(c, 512, 512, 5000, "rgba(255,255,255,0.07)", 2, 3);
  for (let k = 0; k < 6; k++) { c.fillStyle = "rgba(20,20,25,0.35)"; c.beginPath(); c.ellipse(rnd(k) * 512, rnd(k + 4) * 512, 30 + rnd(k) * 60, 18 + rnd(k + 1) * 30, rnd(k + 2) * 3, 0, 7); c.fill(); } // remendos
  c.strokeStyle = "rgba(15,15,18,0.6)"; c.lineWidth = 2; for (let k = 0; k < 5; k++) { c.beginPath(); let x = rnd(k + 20) * 512, y = rnd(k + 30) * 512; c.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (rnd(k * 9 + s) - 0.5) * 40; y += 12; c.lineTo(x, y); } c.stroke(); } // rachaduras
}, [2, 40]);
const calcada = () => canvasTex("calcada", 256, 256, (c) => {
  c.fillStyle = "#77736C"; c.fillRect(0, 0, 256, 256); ruido(c, 256, 256, 2500, "rgba(0,0,0,0.18)", 2);
  c.strokeStyle = "rgba(30,28,25,0.55)"; c.lineWidth = 3; for (let k = 0; k <= 256; k += 64) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k, 256); c.moveTo(0, k); c.lineTo(256, k); c.stroke(); }
  c.fillStyle = "rgba(40,60,30,0.5)"; for (let k = 0; k < 40; k++) c.fillRect(rnd(k + 70) * 256, Math.round(rnd(k + 90) * 4) * 64 - 2, 6, 4); // matinho nas juntas
}, [2, 60]);

const Chao = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -70]}><planeGeometry args={[2 * RUA, 160]} /><Mat map={asfalto()} /></mesh>
    {[-1, 1].map((l) => <group key={l}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[l * (RUA + CALC / 2), 0.15, -70]}><planeGeometry args={[CALC, 160]} /><Mat map={calcada()} /></mesh>
      <Bx p={[l * (RUA + 0.08), 0.075, -70]} s={[0.16, 0.15, 160]} cor="#A8A49A" />
      <Bx p={[l * (RUA - 0.25), 0.006, -70]} s={[0.12, 0.01, 160]} cor="#E8E4D8" />
    </group>)}
    <Bx p={[-0.09, 0.006, -70]} s={[0.1, 0.01, 160]} cor="#E9B83A" /><Bx p={[0.09, 0.006, -70]} s={[0.1, 0.01, 160]} cor="#E9B83A" />
    {Array.from({ length: 8 }, (_, k) => <Bx key={k} p={[-RUA + 0.6 + k * 0.95, 0.007, -17]} s={[0.5, 0.01, 2.6]} cor="#ECE8DC" />)}
    {[-30, -62, -95].map((z) => <Bx key={z} p={[RUA - 0.5, 0.008, z]} s={[0.7, 0.01, 0.5]} cor="#1A1A1E" />)}
    {[[-2.2, -11], [1.5, -24], [-0.8, -40]].map(([x, z], k) => <mesh key={k} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.009, z]}><circleGeometry args={[0.9 + k * 0.3, 24]} /><meshToonMaterial gradientMap={GRAD} color="#1E2236" transparent opacity={0.7} /></mesh>) /* poças */}
  </group>
);

// ---------- postes e fios ----------
const POSTES = Array.from({ length: 10 }, (_, k) => ({ lado: (k % 2 ? 1 : -1) as 1 | -1, z: 2 - k * 15 }));
const topo = (p: { lado: number; z: number }): V3 => [p.lado * (RUA + 0.35), 8.2, p.z];
const Fio = ({ a, b, cai = 0.6 }: { a: V3; b: V3; cai?: number }) => {
  const pts = Array.from({ length: 9 }, (_, k) => { const t = k / 8; return new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - cai * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t); });
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.012, 4), [a.join(), b.join(), cai]);
  return <mesh geometry={geo}><meshBasicMaterial color="#141418" /></mesh>;
};
const brilhoTex = () => canvasTex("halo", 128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,220,150,0.9)"); g.addColorStop(0.3, "rgba(255,200,120,0.35)"); g.addColorStop(1, "rgba(255,190,110,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const Poste = ({ lado, z, luz }: { lado: 1 | -1; z: number; luz: boolean }) => {
  const x = lado * (RUA + 0.35), lx = x - lado * 1.6;
  return (
    <group>
      <Cl p={[x, 4.3, z]} r1={0.11} r2={0.17} h={8.6} cor="#9A968C" seg={8} />
      <Bx p={[x, 7.9, z]} s={[1.0, 0.12, 0.12]} cor="#8A867C" r={[0, Math.PI / 2, 0]} />
      <Cl p={[x - lado * 0.8, 7.5, z]} r1={0.04} h={1.7} r={[0, 0, lado * 1.25]} cor="#55585E" />
      <Bx p={[lx, 7.3, z]} s={[0.7, 0.14, 0.32]} cor="#3A3A40" />
      <Bx p={[lx, 7.21, z]} s={[0.6, 0.03, 0.26]} cor="#FFE2A8" emI={1.5} em="#FFE2A8" />
      <Bx p={[x + lado * 0.2, 6.2, z]} s={[0.35, 0.45, 0.3]} cor="#4A4E56" />{/* transformador */}
      <sprite position={[lx, 7.1, z]} scale={[2.6, 2.6, 1]}><spriteMaterial map={brilhoTex()} transparent depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[lx, 0.02, z]}><circleGeometry args={[3.2, 32]} /><meshBasicMaterial map={brilhoTex()} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
      {luz && <pointLight position={[lx, 6.9, z]} color="#FFC979" intensity={40} distance={20} decay={1.6} />}
    </group>
  );
};

// ---------- carro (com interior: dá para olhar de cima pela janela) ----------
const placaCarro = (t: string) => canvasTex("pl" + t, 256, 80, (c) => { c.fillStyle = "#F4F4F0"; c.fillRect(0, 0, 256, 80); c.fillStyle = "#1E4FA0"; c.fillRect(0, 0, 256, 18); c.fillStyle = "#111"; c.font = "900 46px monospace"; c.textAlign = "center"; c.fillText(t, 128, 66); });
const banco = () => canvasTex("banco", 128, 128, (c) => { c.fillStyle = "#6B5240"; c.fillRect(0, 0, 128, 128); for (let y = 0; y < 128; y += 16) { c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(0, y, 128, 3); } ruido(c, 128, 128, 600, "rgba(255,255,255,0.08)"); c.strokeStyle = "rgba(240,220,190,0.35)"; c.setLineDash([4, 4]); c.strokeRect(6, 6, 116, 116); });
const papelao = () => canvasTex("papelao", 128, 128, (c) => { c.fillStyle = "#B88C5A"; c.fillRect(0, 0, 128, 128); ruido(c, 128, 128, 500, "rgba(0,0,0,0.1)"); c.fillStyle = "#D8C49A"; c.fillRect(0, 56, 128, 14); c.fillStyle = "#3A2A1A"; c.font = "bold 16px sans-serif"; c.fillText("FRÁGIL", 30, 40); c.strokeStyle = "#3A2A1A"; c.lineWidth = 2; c.beginPath(); c.moveTo(90, 100); c.lineTo(100, 88); c.lineTo(110, 100); c.stroke(); });
const Carro = ({ p, ry = 0, cor, placa, caixas }: { p: V3; ry?: number; cor: string; placa: string; caixas?: boolean }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Bx p={[0, 0.55, 0]} s={[1.7, 0.5, 4.2]} cor={cor} />
    <Bx p={[0, 0.82, 1.55]} s={[1.68, 0.06, 1.1]} cor={cor} /><Bx p={[0, 0.82, -1.7]} s={[1.68, 0.06, 0.8]} cor={cor} />
    {/* teto e colunas: as janelas são vãos, dá para ver dentro */}
    <Bx p={[0, 1.42, -0.15]} s={[1.5, 0.06, 2.0]} cor={cor} />
    {[[-0.74, 0.85], [0.74, 0.85], [-0.74, -0.15], [0.74, -0.15], [-0.74, -1.15], [0.74, -1.15]].map(([x, z], k) => <Bx key={k} p={[x, 1.12, z]} s={[0.06, 0.6, 0.08]} cor={cor} r={[k < 2 ? -0.5 : k > 3 ? 0.35 : 0, 0, 0]} />)}
    <Bx p={[0, 0.82, -0.15]} s={[1.6, 0.04, 2.1]} cor="#2A2420" />{/* assoalho */}
    {[0.15, -0.9].map((z, k) => <group key={k}>{(k ? [0] : [-0.38, 0.38]).map((x) => <group key={x}>
      <mesh position={[x, 0.98, z]}><boxGeometry args={[k ? 1.4 : 0.55, 0.14, 0.55]} /><Mat map={banco()} /></mesh>
      <mesh position={[x, 1.25, z - 0.3]} rotation={[-0.15, 0, 0]}><boxGeometry args={[k ? 1.4 : 0.55, 0.55, 0.12]} /><Mat map={banco()} /></mesh>
    </group>)}</group>)}
    <Bx p={[0, 1.0, 0.75]} s={[1.6, 0.25, 0.3]} cor="#2E2A28" />{/* painel */}
    <mesh position={[0.38, 1.12, 0.55]} rotation={[-1.0, 0, 0]}><torusGeometry args={[0.17, 0.025, 8, 24]} /><Mat cor="#1A1A1A" /></mesh>
    <Bx p={[-0.2, 1.08, 0.66]} s={[0.25, 0.1, 0.02]} cor="#5AE07A" em="#5AE07A" emI={0.6} />{/* rádio */}
    {caixas && <>
      <mesh position={[-0.4, 1.22, -0.92]} rotation={[0, 0.3, 0]}><boxGeometry args={[0.36, 0.3, 0.32]} /><Mat map={papelao()} /></mesh>
      <mesh position={[0.32, 1.2, -0.88]} rotation={[0, -0.2, 0]}><boxGeometry args={[0.4, 0.26, 0.3]} /><Mat map={papelao()} /></mesh>
      <Bx p={[0.05, 1.1, -0.62]} s={[0.13, 0.05, 0.08]} cor="#F06AA8" em="#F06AA8" emI={0.25} r={[0, 0.5, 0]} />{/* o objeto rosa: a pista */}
      <Bx p={[-0.15, 1.06, -0.55]} s={[0.21, 0.01, 0.15]} cor="#EDE6D4" r={[0, 0.4, 0]} />{/* receita */}
      <Bx p={[-0.05, 1.065, -0.56]} s={[0.12, 0.012, 0.08]} cor="#F4F1EA" r={[0, -0.3, 0]} />
      <Cl p={[0.45, 1.13, -0.7]} r1={0.035} h={0.22} r={[Math.PI / 2, 0, 0.4]} cor="#7AC8E8" />{/* garrafa d'água */}
      <mesh position={[0.25, 1.12, -0.75]} scale={[1, 0.7, 1]}><sphereGeometry args={[0.12, 10, 8]} /><Mat cor="#F4F1EA" /></mesh>{/* sacola */}
      <Cl p={[-0.5, 1.07, -0.62]} r1={0.03} h={0.6} r={[Math.PI / 2, 0, 1.2]} cor="#3A2A5A" />{/* guarda-chuva */}
      <Bx p={[0.38, 0.86, -0.3]} s={[0.4, 0.02, 0.35]} cor="#3A3E5A" />{/* tapete */}
      {[0, 1, 2, 3, 4].map((k) => <mesh key={k} position={[0.1, 1.32 - k * 0.05, 0.62]}><sphereGeometry args={[0.012, 6, 4]} /><Mat cor="#8A5A35" /></mesh>)}{/* terço no retrovisor */}
      <Bx p={[0.1, 1.38, 0.66]} s={[0.25, 0.06, 0.03]} cor="#1A1A1A" />
    </>}
    {[[-0.86, 1.3], [0.86, 1.3], [-0.86, -1.3], [0.86, -1.3]].map(([x, z], k) => <Cl key={k} p={[x, 0.32, z]} r1={0.32} h={0.22} r={[0, 0, Math.PI / 2]} cor="#141416" seg={18} />)}
    {[-0.6, 0.6].map((x) => <React.Fragment key={x}>
      <Bx p={[x, 0.62, 2.11]} s={[0.35, 0.14, 0.03]} cor="#FFF4D0" em="#FFF4D0" emI={0.8} />
      <Bx p={[x, 0.62, -2.11]} s={[0.35, 0.14, 0.03]} cor="#E03030" em="#E03030" emI={0.9} />
    </React.Fragment>)}
    <mesh position={[0, 0.5, -2.115]} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.52, 0.16]} /><Mat map={placaCarro(placa)} /></mesh>
    <Bx p={[0, 0.34, 2.12]} s={[1.6, 0.12, 0.08]} cor="#55585E" /><Bx p={[0, 0.34, -2.12]} s={[1.6, 0.12, 0.08]} cor="#55585E" />
  </group>
);

// ---------- miudezas da calçada ----------
const Arvore = ({ p }: { p: V3 }) => (
  <group position={p}>
    <Cl p={[0, 1.3, 0]} r1={0.12} r2={0.18} h={2.6} cor="#5A3E2A" seg={8} />
    {[[0, 3.1, 0, 1.2], [0.6, 2.8, 0.3, 0.8], [-0.5, 2.9, -0.3, 0.9], [0.1, 3.6, -0.2, 0.8]].map(([x, y, z, r], k) =>
      <mesh key={k} position={[x, y, z]}><icosahedronGeometry args={[r, 1]} /><Mat cor={["#2F5A3A", "#3A6A40", "#28503A", "#356542"][k]} /></mesh>)}
    <Bx p={[0, 0.17, 0]} s={[0.9, 0.04, 0.9]} cor="#4A3A2A" />
  </group>
);
const Orelhao = ({ p, ry = 0 }: { p: V3; ry?: number }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Cl p={[0, 1.1, 0]} r1={0.05} h={2.2} cor="#777" />
    <mesh position={[0, 2.05, 0.2]} scale={[1, 0.9, 1]}><sphereGeometry args={[0.55, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshToonMaterial gradientMap={GRAD} color="#E8732A" side={THREE.DoubleSide} /></mesh>
    <Bx p={[0, 1.5, 0.12]} s={[0.25, 0.45, 0.14]} cor="#C8C4B8" />
  </group>
);
const Lixeira = ({ p }: { p: V3 }) => (
  <group position={p}><Cl p={[0, 0.75, 0]} r1={0.05} h={1.5} cor="#555" /><Cl p={[0, 1.0, 0.25]} r1={0.22} r2={0.18} h={0.5} cor="#2F7A3A" />
    <Bx p={[0.25, 0.22, 0.5]} s={[0.35, 0.3, 0.3]} cor="#2A2A2E" r={[0, 0.6, 0.2]} />{/* saco de lixo */}</group>
);
const Semaforo = ({ p }: { p: V3 }) => (
  <group position={p}>
    <Cl p={[0, 2.2, 0]} r1={0.07} h={4.4} cor="#2A2A2E" /><Bx p={[0, 4.0, 0.15]} s={[0.35, 0.95, 0.25]} cor="#1A1A1E" />
    {["#E03030", "#3A3010", "#103A18"].map((c, k) => <Cl key={k} p={[0, 4.3 - k * 0.3, 0.29]} r1={0.1} h={0.04} r={[Math.PI / 2, 0, 0]} cor={c} em={c} emI={k ? 0 : 1.6} />)}
    <mesh position={[0.5, 3.3, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[1.0, 0.28]} /><Mat map={canvasTex("rua", 256, 72, (c) => { c.fillStyle = "#1E4FA0"; c.fillRect(0, 0, 256, 72); c.strokeStyle = "#fff"; c.lineWidth = 4; c.strokeRect(5, 5, 246, 62); c.fillStyle = "#fff"; c.font = "800 30px sans-serif"; c.textAlign = "center"; c.fillText("R. DAS ACÁCIAS", 128, 47); })} /></mesh>
  </group>
);

const BarNaCalcada = ({ p }: { p: V3 }) => (
  <group position={p}>
    {[0, 1.3].map((dz) => <group key={dz} position={[0, 0, -dz]}>
      <Bx p={[0, 0.72, 0]} s={[0.7, 0.04, 0.7]} cor="#C8302C" />{[[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]].map(([x, z], k) => <Cl key={k} p={[x, 0.36, z]} r1={0.02} h={0.72} cor="#C8302C" />)}
      {[-0.55, 0.55].map((x) => <group key={x} position={[x, 0, 0]}><Bx p={[0, 0.45, 0]} s={[0.42, 0.04, 0.42]} cor="#C8302C" /><Bx p={[x > 0 ? 0.2 : -0.2, 0.7, 0]} s={[0.04, 0.5, 0.42]} cor="#C8302C" /></group>)}
      <Cl p={[0.1, 0.84, 0.1]} r1={0.04} h={0.22} cor="#5A3A1A" /><Cl p={[-0.1, 0.8, -0.05]} r1={0.03} h={0.12} cor="#E8E4D8" />
    </group>)}
    <Bx p={[0.9, 0.15, 0.6]} s={[0.45, 0.3, 0.32]} cor="#E9B83A" /><Bx p={[0.9, 0.45, 0.6]} s={[0.45, 0.3, 0.32]} cor="#2E6B3A" />{/* engradados */}
  </group>
);
const Moto = ({ p }: { p: V3 }) => (
  <group position={p} rotation={[0, 0.25, 0]}>
    {[0.65, -0.65].map((z) => <Cl key={z} p={[0, 0.3, z]} r1={0.3} h={0.1} r={[0, 0, Math.PI / 2]} cor="#141416" />)}
    <Bx p={[0, 0.62, 0]} s={[0.25, 0.3, 1.1]} cor="#B02A2A" /><Bx p={[0, 0.82, -0.2]} s={[0.28, 0.1, 0.6]} cor="#1A1A1A" />
    <Cl p={[0, 0.85, 0.55]} r1={0.02} h={0.6} r={[0, 0, Math.PI / 2]} cor="#333" /><Bx p={[0, 0.95, -0.65]} s={[0.45, 0.4, 0.4]} cor="#E9B83A" />{/* baú de entrega */}
  </group>
);

// ---------- céu e cidade de fundo ----------
const ceuTex = () => canvasTex("ceu", 512, 512, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#070A1C"); g.addColorStop(0.55, "#151A3A"); g.addColorStop(0.78, "#3A2E5A"); g.addColorStop(1, "#5A3E62");
  c.fillStyle = g; c.fillRect(0, 0, 512, 512);
});
const ESTRELAS = new Float32Array(Array.from({ length: 700 }, (_, k) => { const a = rnd(k) * Math.PI * 2, e = 0.12 + rnd(k + 9) * 1.3; return [Math.cos(a) * Math.cos(e) * 400, Math.sin(e) * 400, Math.sin(a) * Math.cos(e) * 400]; }).flat());
const Ceu = () => (
  <group>
    <mesh><sphereGeometry args={[450, 32, 16]} /><meshBasicMaterial map={ceuTex()} side={THREE.BackSide} fog={false} /></mesh>
    <points><bufferGeometry><bufferAttribute attach="attributes-position" args={[ESTRELAS, 3]} /></bufferGeometry><pointsMaterial size={2.2} sizeAttenuation={false} color="#FFF8E0" fog={false} /></points>
    <mesh position={[-120, 150, -330]}><circleGeometry args={[14, 32]} /><meshBasicMaterial color="#F4ECCF" fog={false} /></mesh>
  </group>
);
const torreTex = (i: number, w: number, h: number) => {
  const chave = `t${i}`, cols = Math.round(w / 3), rows = Math.round(h / 3.2);
  const desenha = (b: boolean) => (c: CanvasRenderingContext2D) => {
    c.fillStyle = b ? "#000" : "#1E2134"; c.fillRect(0, 0, cols * 8, rows * 8);
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const on = rnd(i * 97 + r * 13 + k) < 0.3; c.fillStyle = on ? (b ? "#fff" : "#F2D27E") : (b ? "#000" : "#2A2E48"); c.fillRect(k * 8 + 2, r * 8 + 2, 4, 5); }
  };
  return [canvasTex(chave, cols * 8, rows * 8, desenha(false)), canvasTex(chave + "b", cols * 8, rows * 8, desenha(true))];
};
const Torres = () => (
  <group>
    {Array.from({ length: 46 }, (_, i) => {
      const lado = i % 2 ? 1 : -1, w = 10 + rnd(i) * 14, h = 18 + rnd(i + 50) * 50, x = lado * (28 + rnd(i + 9) * 50), z = 20 - i * 6 - rnd(i + 3) * 20;
      const [m, b] = torreTex(i, w, h);
      return <mesh key={i} position={[x, h / 2, z]}><boxGeometry args={[w, h, w]} /><Mat map={m} emMap={b} em="#FFD58A" emI={1} /></mesh>;
    })}
    {Array.from({ length: 30 }, (_, i) => { const w = 12 + rnd(i + 200) * 20, h = 25 + rnd(i + 300) * 70; const [m, b] = torreTex(i + 100, w, h);
      return <mesh key={"f" + i} position={[-150 + i * 10 + rnd(i) * 6, h / 2, -190 - rnd(i + 7) * 40]}><boxGeometry args={[w, h, w]} /><Mat map={m} emMap={b} em="#FFD58A" emI={1} /></mesh>; })}
  </group>
);

// ---------- o lugar inteiro ----------
export const Bairro = ({ lanterna }: { lanterna?: boolean }) => (
  <group>
    <hemisphereLight args={["#6A78B0", "#3A2A20", 1.1]} />
    <ambientLight intensity={0.18} />
    <directionalLight position={[-20, 40, 10]} intensity={0.55} color="#AFC3FF" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048}
      shadow-camera-left={-25} shadow-camera-right={25} shadow-camera-top={25} shadow-camera-bottom={-25} shadow-camera-near={1} shadow-camera-far={120} shadow-bias={-0.0005} />
    <fogExp2 attach="fog" args={["#1C1E3A", 0.011]} />
    <Ceu /><Torres /><Chao />
    {predios.map((b) => <Predio key={b.i} b={b} />)}
    {POSTES.map((p, k) => <Poste key={k} {...p} luz={k < 6} />)}
    {POSTES.slice(0, -2).map((p, k) => <React.Fragment key={k}>
      <Fio a={topo(p)} b={topo(POSTES[k + 2])} /><Fio a={[topo(p)[0], 7.6, p.z]} b={[topo(POSTES[k + 2])[0], 7.6, POSTES[k + 2].z]} cai={0.8} />
      {k % 2 === 0 && <Fio a={topo(p)} b={topo(POSTES[k + 1])} cai={0.9} />}
    </React.Fragment>)}
    <Carro p={[-RUA + 1.15, 0, -6]} cor="#C9BFA8" placa="QRT-2B71" caixas />
    <Carro p={[RUA - 1.15, 0, -21]} ry={Math.PI} cor="#7A2A2E" placa="KJH-5C02" />
    <Carro p={[-RUA + 1.15, 0, -34]} cor="#2E4A6A" placa="MNB-8D44" />
    <Carro p={[RUA - 1.15, 0, -52]} ry={Math.PI} cor="#3A3A3E" placa="FGT-1A90" />
    <Arvore p={[-RUA - 0.9, 0.15, -14]} /><Arvore p={[RUA + 0.9, 0.15, -30]} /><Arvore p={[-RUA - 0.9, 0.15, -46]} />
    <Orelhao p={[RUA + 1.0, 0.15, -9]} ry={-Math.PI / 2} /><Lixeira p={[-RUA - 0.5, 0.15, -2]} /><Lixeira p={[RUA + 0.5, 0.15, -40]} />
    <Semaforo p={[RUA + 0.5, 0.15, -15.5]} />
    <BarNaCalcada p={[RUA + 1.6, 0.15, -24.5]} /><Moto p={[RUA - 0.6, 0, -12]} />
  </group>
);

// ---------- quadros de teste ----------
const Cam = ({ pos, alvo }: { pos: V3; alvo: V3 }) => {
  const cam = useThree((s) => s.camera);
  cam.position.set(...pos); cam.lookAt(...alvo); cam.updateMatrixWorld();
  return null;
};
/** Grupo preso à câmera: mão do POV com a lanterna acesa. */
const NaCamera = ({ pos, alvo, children }: { pos: V3; alvo: V3; children: React.ReactNode }) => {
  const q = useMemo(() => { const o = new THREE.Object3D(); o.position.set(...pos); const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...pos), new THREE.Vector3(...alvo), new THREE.Vector3(0, 1, 0)); o.quaternion.setFromRotationMatrix(m); return o.quaternion.clone(); }, [pos.join(), alvo.join()]);
  return <group position={pos} quaternion={q}>{children}</group>;
};
const Lanterna = () => {
  const alvo = useMemo(() => { const o = new THREE.Object3D(); o.position.set(0, -0.35, -3); return o; }, []);
  return <>
    <primitive object={alvo} />
    <spotLight position={[0.2, -0.2, -0.45]} target={alvo} intensity={22} distance={6} decay={1.5} angle={0.32} penumbra={0.5} color="#FFF6DC" />
    <BracoPOV lado={-1} mao={[0.2, -0.24, -0.42]} dedos={[0, 0.2, -1]} fecha={0.8}
      objeto={<group position={[0, 0.06, -0.02]} rotation={[-Math.PI / 2, 0, 0]}><Cl p={[0, 0, 0]} r1={0.022} h={0.2} cor="#1E1E22" /><Cl p={[0, 0.11, 0]} r1={0.03} r2={0.024} h={0.04} cor="#FFF6DC" em="#FFF6DC" emI={1.5} /></group>} />
  </>;
};

type Cena = { nome: string; pos: V3; alvo: V3; mao?: boolean; elenco?: React.ReactNode };
const VO = <Personagem tipo="vo" p={[-1.35, 0, -5.2]} ry={0.45} olhos="arregalado" bracoD={[0.5, 0.3]} />;
const ESPIAO = <Personagem tipo="pai" p={[-RUA - 1.6, 0.15, -27]} ry={1.2} cabeca={[0, -0.4, 0]} />;
export const CENAS: Cena[] = [
  { nome: "rua do bairro, de pé no asfalto", pos: [-0.2, 1.65, -0.6], alvo: [-2.2, 1.5, -30], elenco: <>{VO}{ESPIAO}</> },
  { nome: "debruçado na janela do carro, de cima", pos: [-1.05, 1.72, -6.8], alvo: [-2.95, 0.9, -6.85], mao: true },
  { nome: "olhando para cima: fachadas, fios e céu", pos: [2.2, 1.6, -10], alvo: [6.5, 8.5, -19] },
];
export const N_CENAS = CENAS.length;

export const Rua = () => {
  const f = useCurrentFrame(), c = CENAS[f % CENAS.length];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 72, near: 0.03, far: 600 }}>
        <Cam pos={c.pos} alvo={c.alvo} />
        <Sombras />
        <Bairro />
        {c.elenco}
        {c.mao && <NaCamera pos={c.pos} alvo={c.alvo}><Lanterna /></NaCamera>}
      </ThreeCanvas>
      <div style={{ position: "absolute", bottom: 40, width: "100%", textAlign: "center", color: "#fff", fontFamily: "sans-serif", fontWeight: 800, fontSize: 40, textShadow: "0 2px 8px #000" }}>{c.nome}</div>
    </AbsoluteFill>
  );
};

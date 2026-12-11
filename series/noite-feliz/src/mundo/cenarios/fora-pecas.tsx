// Peças dos cenários de fora (quintal, rua, estrada, praça, escola): luz e céu de cada hora, telhado colonial,
// casa vizinha, muro, poste simples com fio. Tudo fixo (sem sorteio fora do rnd).
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd } from "./pecas";
import { tex, pontilhado } from "./acabamento";
import { Astro, Ceu, Clima, Hora, M, V3 } from "./pecas-base";

const LUZ: Record<Hora, { dir: V3; cor: string; i: number; ceu: string; chao: string; hemi: number; amb: number; nevoa: string; dens: number; u: number; v: number }> = {
  dia: { dir: [0.5, 1, 0.35], cor: "#FFEFC8", i: 2.3, ceu: "#CFE6FF", chao: "#6A5A40", hemi: 1.0, amb: 0.16, nevoa: "#C8D8E4", dens: 0.006, u: 0.12, v: 0.15 },
  entardecer: { dir: [-0.4, 0.3, -1], cor: "#FF9E58", i: 2.0, ceu: "#FFB98A", chao: "#2A1E18", hemi: 0.65, amb: 0.13, nevoa: "#D09A78", dens: 0.01, u: 0.22, v: 0.42 },
  noite: { dir: [-0.35, 1, -0.5], cor: "#A6BEFF", i: 0.9, ceu: "#33467A", chao: "#0B0D12", hemi: 0.5, amb: 0.12, nevoa: "#121A30", dens: 0.018, u: 0.3, v: 0.2 },
  madrugada: { dir: [-0.3, 1, -0.4], cor: "#B8C4D8", i: 0.7, ceu: "#4A5568", chao: "#14161C", hemi: 0.55, amb: 0.14, nevoa: "#5E6878", dens: 0.03, u: 0.3, v: 0.3 },
};
/** Sol ou lua, céu e névoa da hora para os lugares de fora. `foco` = onde a câmera olha (sombras em volta). */
export const LuzFora = ({ hora, clima = "limpo", foco = [0, 0, -6], mapa, raio = 26 }: { hora: Hora; clima?: Clima; foco?: V3; mapa?: boolean; raio?: number }) => {
  const l = LUZ[hora], chuva = clima === "chuva", neb = clima === "neblina";
  const nevoa = chuva ? new THREE.Color(l.nevoa).lerp(new THREE.Color("#5A6670"), 0.4) : new THREE.Color(l.nevoa);
  return <>
    <Astro dir={l.dir} cor={l.cor} intensidade={l.i * (chuva ? 0.45 : neb ? 0.7 : 1)} foco={foco} raio={raio} />
    <hemisphereLight args={[l.ceu, l.chao, l.hemi]} />
    <ambientLight intensity={l.amb} />
    <directionalLight position={[-l.dir[0] * 40, 20, -l.dir[2] * 40]} intensity={l.i * 0.25} color={hora === "dia" ? "#FFE8C0" : l.ceu} />{/* contorno */}
    <Ceu hora={hora} u={l.u} v={l.v} y={foco[1]} />
    <fogExp2 attach="fog" args={[nevoa, l.dens * (neb ? 3 : chuva ? 1.6 : 1) * (mapa ? 0.3 : 1)]} />
  </>;
};
export const noiteDe = (h: Hora) => h === "noite" || h === "madrugada";

export const TF = {
  /** Telha colonial (capa e canal) com limo. */
  telha: (cor = "#A8553A") => tex("telha" + cor, (c, w) => {
    const base = new THREE.Color(cor);
    for (let x = 0; x < w; x += 32) for (let y = 0; y < w; y += 40) {
      const g = c.createLinearGradient(x, 0, x + 32, 0), k = 0.85 + rnd(x + y * 3) * 0.3;
      const cc = (f: number) => `rgb(${Math.round(base.r * 255 * k * f)},${Math.round(base.g * 255 * k * f)},${Math.round(base.b * 255 * k * f)})`;
      g.addColorStop(0, cc(0.55)); g.addColorStop(0.45, cc(1.1)); g.addColorStop(1, cc(0.6));
      c.fillStyle = g; c.fillRect(x, y + ((x / 32) % 2) * 20, 32, 40);
      c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(x, y + ((x / 32) % 2) * 20 + 37, 32, 3);
    }
    for (let i = 0; i < 18; i++) { c.fillStyle = `rgba(60,80,40,${0.2 + rnd(i) * 0.25})`; c.beginPath(); c.ellipse(rnd(i + 3) * w, rnd(i + 7) * w, 10 + rnd(i) * 26, 6 + rnd(i + 1) * 14, 0, 0, 6.3); c.fill(); } // limo
  }, [6, 3]),
  reboco: (cor = "#B8B0A0") => tex("reboco" + cor, (c, w) => { c.fillStyle = cor; c.fillRect(0, 0, w, w); pontilhado(c, w, 1800, "rgba(0,0,0,0.12)", 2); pontilhado(c, w, 700, "rgba(255,255,255,0.08)", 2); for (let i = 0; i < 5; i++) { c.fillStyle = "rgba(40,50,30,0.15)"; c.fillRect(rnd(i) * w, w * 0.7, 10 + rnd(i + 1) * 40, w * 0.3); } }, [3, 1]),
  cimento: () => tex("cimento-rachado", (c, w) => {
    c.fillStyle = "#9A968C"; c.fillRect(0, 0, w, w); pontilhado(c, w, 3000, "rgba(0,0,0,0.12)", 2);
    for (let i = 0; i < 9; i++) { let x = rnd(i) * w, y = rnd(i + 5) * w; c.strokeStyle = "rgba(30,28,24,0.55)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); for (let s = 0; s < 8; s++) { x += (rnd(i * 9 + s) - 0.5) * 50; y += (rnd(i * 9 + s + 2) - 0.3) * 30; c.lineTo(x, y); } c.stroke();
      c.fillStyle = "rgba(70,110,50,0.6)"; c.fillRect(x - 4, y - 2, 8, 4); } // racha com grama
  }, [5, 5]),
  grama: () => tex("grama-quintal", (c, w) => { c.fillStyle = "#4E7A3A"; c.fillRect(0, 0, w, w); for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${rnd(i) > 0.5 ? "90,140,60" : "40,70,30"},0.6)`; c.fillRect(rnd(i + 1) * w, rnd(i + 2) * w, 2, 5); } }, [4, 4]),
  terra: () => tex("terra-horta", (c, w) => { c.fillStyle = "#5A3E2A"; c.fillRect(0, 0, w, w); pontilhado(c, w, 2500, "rgba(0,0,0,0.2)", 3); }, [2, 2]),
};

/** Prisma do telhado de duas águas: cumeeira ao longo de x, de `z0` a `z1`, a `y0` (beiral) subindo `alto`. */
export const Telhado = ({ x0, x1, z0, z1, y0, alto, cor = "#A8553A", beiral = 0.35 }: { x0: number; x1: number; z0: number; z1: number; y0: number; alto: number; cor?: string; beiral?: number }) => {
  const meio = (z0 + z1) / 2, d = (z1 - z0) / 2 + beiral, L = Math.hypot(d, alto), a = Math.atan2(alto, d), w = x1 - x0 + 2 * beiral, cx = (x0 + x1) / 2;
  const forma = useMemo(() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(z1 - z0, 0); s.lineTo((z1 - z0) / 2, alto * ((z1 - z0) / 2) / d); s.closePath(); return s; }, [z0, z1, alto, d]);
  return <group>
    <mesh position={[x1, y0, z0]} rotation={[0, -Math.PI / 2, 0]}><extrudeGeometry args={[forma, { depth: x1 - x0, bevelEnabled: false }]} /><M cor="#D8CCB0" /></mesh>{/* oitão */}
    {[-1, 1].map((l) => <mesh key={l} position={[cx, y0 - 0.06 + alto / 2, meio + l * d / 2]} rotation={[l * a, 0, 0]}><boxGeometry args={[w, 0.08, L]} /><M cor="#fff" map={TF.telha(cor)} /></mesh>)}
    <mesh position={[cx, y0 + alto - 0.02, meio]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.09, 0.09, w, 10, 1, false, 0, Math.PI]} /><M cor={cor} /></mesh>{/* cumeeira */}
  </group>;
};

/** Casa vizinha simples (caixa rebocada + telhado + janela e porta pintadas). Para o fundo e os lados. */
export const CasaVizinha = ({ p, w, d, h = 2.8, cor, telha = "#A8553A", ry = 0, acesa }: { p: V3; w: number; d: number; h?: number; cor: string; telha?: string; ry?: number; acesa?: boolean }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <mesh position={[0, h / 2, 0]}><boxGeometry args={[w, h, d]} /><M cor={cor} /></mesh>
    {[-w / 4, w / 4].map((x, i) => <mesh key={x} position={[x, 1.6, d / 2 + 0.01]} userData={{ semSombra: true }}><planeGeometry args={[0.9, 0.9]} /><meshToonMaterial color={acesa && i === 0 ? "#FFC870" : "#2A2E3A"} emissive={acesa && i === 0 ? "#FFB050" : "#000"} emissiveIntensity={acesa && i === 0 ? 0.9 : 0} /></mesh>)}
    <Telhado x0={-w / 2} x1={w / 2} z0={-d / 2} z1={d / 2} y0={h} alto={Math.min(1.6, d * 0.3)} cor={telha} beiral={0.3} />
  </group>
);

/** Fio caído entre dois pontos (luz, varal, telefone). */
export const Fio = ({ a, b, cai = 0.4, cor = "#141418", r = 0.01 }: { a: V3; b: V3; cai?: number; cor?: string; r?: number }) => {
  const geo = useMemo(() => {
    const pts = Array.from({ length: 9 }, (_, k) => { const t = k / 8; return new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - cai * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t); });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, r, 4);
  }, [a.join(), b.join(), cai, r]);
  return <mesh geometry={geo} userData={{ semSombra: true }}><meshBasicMaterial color={cor} /></mesh>;
};

/** Poste de concreto simples com cruzeta e luminária. */
export const PosteSimples = ({ p, aceso, h = 7.5 }: { p: V3; aceso: boolean; h?: number }) => (
  <group position={p}>
    <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[0.09, 0.15, h, 8]} /><M cor="#9A968C" /></mesh>
    <mesh position={[0, h - 0.4, 0]}><boxGeometry args={[1.4, 0.1, 0.1]} /><M cor="#8A867C" /></mesh>
    <mesh position={[0.5, h - 1.1, 0]} rotation={[0, 0, 1.2]}><cylinderGeometry args={[0.03, 0.03, 1.1, 6]} /><M cor="#55585E" /></mesh>
    <mesh position={[0.95, h - 1.35, 0]}><boxGeometry args={[0.5, 0.12, 0.25]} /><meshToonMaterial color="#3A3A40" /></mesh>
    <mesh position={[0.95, h - 1.42, 0]} userData={{ semSombra: true }}><boxGeometry args={[0.42, 0.03, 0.2]} /><meshToonMaterial color="#FFE2A8" emissive="#FFE2A8" emissiveIntensity={aceso ? 1.5 : 0} /></mesh>
    {aceso && <pointLight position={[0.95, h - 1.7, 0]} color="#FFC979" intensity={18} distance={16} decay={1.6} />}
  </group>
);

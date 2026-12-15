// Acabamento 3D: luz principal com sombra, sombras em toda a cena, contorno escuro nos personagens,
// texturas de tecido com cache e tronco torneado. Use junto com pecas.tsx (GRAD).
// No canvas: <ThreeCanvas shadows flat ...> + <Sombras /> + uma <Luz /> por lugar + hemisphereLight + luz de contorno.
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { getInputProps } from "remotion";

/** Render de qualidade máxima (PC com placa de vídeo): --props='{"qualidade":"maxima"}'. Sombras 4096 e supersampling 2x no canvas. */
export const MAXIMA = (getInputProps() as { qualidade?: string }).qualidade === "maxima";

type V3 = [number, number, number];

/** Luz principal com sombra (spot sem queda, para a exposição ficar previsível). Ex.: lustre, abajur, lua pela janela. */
export const Luz = ({ pos, alvo, intensidade, cor, angulo = 1.15 }: { pos: V3; alvo: V3; intensidade: number; cor: string; angulo?: number }) => {
  const alvoObj = useMemo(() => new THREE.Object3D(), []);
  alvoObj.position.set(...alvo);
  alvoObj.updateMatrixWorld();
  return (
    <>
      <primitive object={alvoObj} />
      <spotLight position={pos} target={alvoObj} intensity={intensidade} color={cor} angle={angulo} penumbra={0.5} decay={0} distance={0}
        castShadow shadow-mapSize-width={MAXIMA ? 4096 : 2048} shadow-mapSize-height={MAXIMA ? 4096 : 2048} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-camera-near={0.2} shadow-camera-far={12} />
    </>
  );
};

/** Dentro do canvas: tudo projeta e recebe sombra (menos as cascas de contorno). */
export const Sombras = () => {
  const cena = useThree((s) => s.scene);
  useLayoutEffect(() => {
    cena.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || o.userData.sombra) return;
      o.userData.sombra = true;
      o.castShadow = o.receiveShadow = !o.userData.contorno;
      // as mãos do POV não fazem sombra (a lanterna sai do celular, atrás delas)
      for (let p = o.parent; p; p = p.parent) if (p.userData.semSombra) { o.castShadow = false; break; }
    });
  });
  return null;
};

const CONTORNO = new THREE.MeshBasicMaterial({ color: "#1b1214", side: THREE.BackSide });
/** Contorno escuro (casca invertida) em cada malha do grupo. Marque userData={{ sem: true }} no que não leva contorno. */
export function useContorno(ref: React.RefObject<THREE.Group | null>, espessura = 1.045) {
  useLayoutEffect(() => {
    ref.current?.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || o.userData.ok || o.userData.contorno) return;
      o.userData.ok = true;
      o.castShadow = o.receiveShadow = true;
      if (o.userData.sem) return;
      const c = new THREE.Mesh(o.geometry, CONTORNO);
      c.scale.setScalar(espessura);
      c.userData.contorno = true;
      o.add(c);
    });
  });
}

// ---------- texturas de tecido (cache por chave: o render não pode variar entre quadros) ----------
const cache = new Map<string, THREE.CanvasTexture>();
export function tex(chave: string, desenhar: (c: CanvasRenderingContext2D, w: number) => void, rep: [number, number] = [1, 1], w = 256) {
  let t = cache.get(chave);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = cv.height = w;
    desenhar(cv.getContext("2d")!, w);
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...rep);
    t.anisotropy = 4;
    cache.set(chave, t);
  }
  return t;
}
const r = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const pontilhado = (c: CanvasRenderingContext2D, w: number, n: number, cor: string, tam: number) => {
  c.fillStyle = cor;
  for (let i = 0; i < n; i++) c.fillRect(r(i) * w, r(i + 999) * w, tam, tam);
};

/** Exemplos de tecido. Troque as cores pela paleta da bíblia. */
export const TECIDO = {
  veludo: (base: [number, number, number] = [92, 12, 22]) => tex("veludo" + base, (c, w) => {
    for (let x = 0; x < w; x++) { const d = 0.5 + 0.5 * Math.sin((x / w) * Math.PI * 6); c.fillStyle = `rgb(${base[0] + 48 * d},${base[1] + 10 * d},${base[2] + 12 * d})`; c.fillRect(x, 0, 1, w); }
    pontilhado(c, w, 900, "rgba(0,0,0,0.18)", 2);
  }, [2, 1]),
  pelo: (cor = "#ECE4D6") => tex("pelo" + cor, (c, w) => {
    c.fillStyle = cor; c.fillRect(0, 0, w, w);
    for (let i = 0; i < 260; i++) { c.strokeStyle = i % 3 ? "rgba(150,135,115,0.45)" : "rgba(255,255,255,0.9)"; c.lineWidth = 2; c.beginPath(); c.arc(r(i) * w, r(i + 7) * w, 5 + r(i + 3) * 6, 0.3, 2.6); c.stroke(); }
  }, [3, 1]),
  trico: (cor = "#D29B36") => tex("trico" + cor, (c, w) => {
    c.fillStyle = cor; c.fillRect(0, 0, w, w);
    for (let y = 0; y < w; y += 14) for (let x = 0; x < w; x += 14) { c.strokeStyle = "rgba(0,0,0,0.3)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 7, y + 9); c.lineTo(x + 14, y); c.stroke(); }
  }, [3, 2]),
  jeans: (cor = "#2A3550") => tex("jeans" + cor, (c, w) => {
    c.fillStyle = cor; c.fillRect(0, 0, w, w);
    for (let i = -w; i < w; i += 6) { c.strokeStyle = "rgba(120,140,190,0.25)"; c.beginPath(); c.moveTo(i, 0); c.lineTo(i + w, w); c.stroke(); }
  }, [2, 2]),
  feltro: (cor = "#2E7A3A") => tex("feltro" + cor, (c, w) => { c.fillStyle = cor; c.fillRect(0, 0, w, w); pontilhado(c, w, 1500, "rgba(0,0,0,0.16)", 2); }, [2, 2]),
  canelado: (cor = "#2B6A4C") => tex("canelado" + cor, (c, w) => { c.fillStyle = cor; c.fillRect(0, 0, w, w); for (let x = 0; x < w; x += 8) { c.fillStyle = "rgba(0,0,0,0.2)"; c.fillRect(x, 0, 3, w); } }, [3, 2]),
};

// ---------- tronco torneado ----------
/** Perfil do tronco: [raio, altura acima do quadril], em unidades de k (k = (altura − 2·raioCabeça) / 1,48). */
export type Perfil = [number, number][];
export const PERFIL_ADULTO: Perfil = [[0.15, -0.09], [0.19, 0], [0.195, 0.15], [0.2, 0.32], [0.21, 0.47], [0.19, 0.55], [0.13, 0.61], [0.07, 0.64]];
export const PERFIL_BARRIGA: Perfil = [[0.15, -0.09], [0.2, 0], [0.245, 0.13], [0.25, 0.27], [0.225, 0.42], [0.2, 0.52], [0.13, 0.6], [0.07, 0.64]];

/** Raio do tronco (em k) na altura y: prende cinto, botões e faixas à curva do corpo. */
export const raio = (P: Perfil, y: number) => {
  if (y <= P[0][1]) return P[0][0];
  for (let i = 1; i < P.length; i++) if (y <= P[i][1]) { const [r0, y0] = P[i - 1], [r1, y1] = P[i]; return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0); }
  return P[P.length - 1][0];
};
const tornos = new Map<string, THREE.LatheGeometry>();
/** Geometria do tronco (com cache). Com fatia (phiStart, phiLength) vira uma faixa na frente que acompanha a barriga. */
export const torno = (P: Perfil, k: number, fatia?: [number, number]) => {
  const chave = JSON.stringify(P) + k.toFixed(4) + (fatia ?? "");
  if (!tornos.has(chave)) {
    const pts = (fatia ? P.filter(([, y]) => y >= 0 && y <= 0.6) : P).map(([a, b]) => new THREE.Vector2(a * k, b * k));
    tornos.set(chave, fatia ? new THREE.LatheGeometry(pts, 6, fatia[0], fatia[1]) : new THREE.LatheGeometry(pts, 28));
  }
  return tornos.get(chave)!;
};

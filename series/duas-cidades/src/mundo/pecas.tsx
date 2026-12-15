// Peças básicas do mundo 3D: materiais toon, caixas, textos e texturas desenhadas em canvas.
import { useMemo } from "react";
import * as THREE from "three";

type V3 = [number, number, number];

/** Mapa de gradiente toon em 4 degraus (sombra, meio-tom, luz, brilho): dá volume sem lavar a cor. */
export const GRAD = (() => {
  const d = new Uint8Array([70, 70, 70, 255, 140, 140, 140, 255, 205, 205, 205, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 4, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

export const Caixa = ({ p, s, cor, r, emissivo, opac }: { p: V3; s: V3; cor: string; r?: V3; emissivo?: number; opac?: number }) => (
  <mesh position={p} rotation={r}>
    <boxGeometry args={s} />
    <meshToonMaterial gradientMap={GRAD} color={cor} emissive={cor} emissiveIntensity={emissivo ?? 0} transparent={opac !== undefined} opacity={opac ?? 1} />
  </mesh>
);

export const Cil = ({ p, r1, r2, h, cor, r, seg, emissivo }: { p: V3; r1: number; r2?: number; h: number; cor: string; r?: V3; seg?: number; emissivo?: number }) => (
  <mesh position={p} rotation={r}>
    <cylinderGeometry args={[r1, r2 ?? r1, h, seg ?? 20]} />
    <meshToonMaterial gradientMap={GRAD} color={cor} emissive={cor} emissiveIntensity={emissivo ?? 0} />
  </mesh>
);

export const Bola = ({ p, r, cor, s, emissivo }: { p: V3; r: number; cor: string; s?: V3; emissivo?: number }) => (
  <mesh position={p} scale={s}>
    <sphereGeometry args={[r, 20, 14]} />
    <meshToonMaterial gradientMap={GRAD} color={cor} emissive={cor} emissiveIntensity={emissivo ?? 0} />
  </mesh>
);

/** Textura desenhada num canvas (texto de placa, papel de parede, foto...). Criada uma vez por chave. */
export function useCanvas(w: number, h: number, desenhar: (c: CanvasRenderingContext2D) => void, chave: string) {
  return useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    desenhar(cv.getContext("2d")!);
    const tx = new THREE.CanvasTexture(cv);
    tx.colorSpace = THREE.SRGBColorSpace;
    tx.anisotropy = 4;
    return tx;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave]);
}

/** Plano com textura de canvas (placas, quadros, telas). */
export const Quadro = ({ p, r, w, h, tx, brilho, opac }: { p: V3; r?: V3; w: number; h: number; tx: THREE.Texture; brilho?: boolean; opac?: number }) => (
  <mesh position={p} rotation={r}>
    <planeGeometry args={[w, h]} />
    {brilho ? (
      <meshBasicMaterial map={tx} transparent opacity={opac ?? 1} toneMapped={false} />
    ) : (
      <meshToonMaterial gradientMap={GRAD} map={tx} transparent opacity={opac ?? 1} />
    )}
  </mesh>
);

/** Texto simples numa placa. */
export function usePlaca(texto: string, fundo: string, cor: string, w = 512, h = 128, fonte = "bold 72px sans-serif", borda?: string) {
  return useCanvas(w, h, (c) => {
    c.fillStyle = fundo;
    c.fillRect(0, 0, w, h);
    if (borda) {
      c.strokeStyle = borda;
      c.lineWidth = 10;
      c.strokeRect(5, 5, w - 10, h - 10);
    }
    c.fillStyle = cor;
    c.font = fonte;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(texto, w / 2, h / 2 + 4);
  }, `${texto}|${fundo}|${cor}|${w}|${h}|${fonte}|${borda}`);
}

/** Pseudo-aleatório determinístico (o render não pode variar entre quadros). */
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

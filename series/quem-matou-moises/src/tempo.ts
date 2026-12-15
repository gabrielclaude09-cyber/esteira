// Tempos do episódio: tudo sai do src/tempos.json (fonte única). A decupagem está em tempo de roteiro; mapear() leva ao tempo real.
import tempos from "./tempos.json";

export const T = tempos;
export const FPS = tempos.fps;

/** Tempo do roteiro (decupagem) -> tempo real do episódio. O mesmo do scripts/montar_tempos.py. */
export const mapear = (t: number) => {
  const m = tempos.mapa;
  for (let i = 0; i + 1 < m.length; i++) {
    const [p0, r0] = m[i], [p1, r1] = m[i + 1];
    if (p0 <= t && t <= p1 && p1 > p0) return r0 + ((t - p0) * (r1 - r0)) / (p1 - p0);
  }
  const [pu, ru] = m[m.length - 1];
  return ru + (t - pu);
};

/** Início e fim reais do plano n ("01"...). */
export const plano = (n: number) => {
  const p = tempos.planos[n - 1];
  return { ini: p.ini, fim: p.fim };
};
/** Plano em que o tempo real t está. */
export const planoEm = (t: number) => {
  const i = tempos.planos.findIndex((p) => t < p.fim);
  return (i < 0 ? tempos.planos.length - 1 : i) + 1;
};

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
/** 0 antes de a, 1 depois de b, suave no meio. */
export const entre = (t: number, a: number, b: number) => { const x = clamp((t - a) / Math.max(b - a, 1e-6)); return x * x * (3 - 2 * x); };

/** Abertura da boca (0..1) de quem fala em t: sílabas a ~7 por segundo, fecha no fim de cada palavra. Só quem fala mexe a boca. */
export const boca = (quem: string, t: number) => {
  const f = tempos.falas.find((x) => x.personagem === quem && x.ini <= t && t <= x.fim);
  if (!f) return 0;
  const w = f.palavras.find((p) => f.ini + p.ini <= t && t <= f.ini + p.fim);
  if (!w) return 0;
  const dentro = t - (f.ini + w.ini), dur = w.fim - w.ini;
  return Math.abs(Math.sin(Math.PI * 7 * dentro)) * Math.min(1, (dur - dentro) * 12) * 0.9;
};
/** Quem está falando em t (ou null). */
export const falando = (t: number) => tempos.falas.find((x) => x.ini <= t && t <= x.fim)?.personagem ?? null;

// Camadas prontas: os elencos das séries em uso, já no padrão (mesmas cores das bíblias).
// Série nova: copie um bloco, troque o arquétipo e as cores. Ver PADRAO.md.
import type { Camada } from "./Personagem";
import { ARQUETIPOS, Arq } from "./corpo";

// ---------- Noite Feliz ----------
export const NOITE_FELIZ: Camada[] = [
  { nome: "Léo (você)", arq: "protagonista", pele: "#C99272", iris: "#4A2E1E", cabelo: { cor: "#2A1D15", forma: "espetado" },
    cima: { cor: "#B8322B", tecido: "rena", estampa: "#F1E3C6", punho: "#8E2520", punhoTecido: "canelado" }, pernas: { cor: "#3E5A86", tecido: "jeans", curta: true },
    pes: { tipo: "chinelo", cor: "#1F1F24", detalhe: "#E8E2D6" }, extras: [{ tipo: "moletom", cor: "#8E2520", cor2: "#F1E3C6", cor3: "#A02A24" }], sobrancelha: "#2A1D15" },
  { nome: "Mãe (Sandra)", arq: "mae", pele: "#C08A62", iris: "#4A2E1E", cabelo: { cor: "#3B2418", forma: "rabo" },
    cima: { cor: "#2F6B4F", tecido: "canelado" }, pernas: { cor: "#2E3440" }, pes: { tipo: "chinelo", cor: "#7A4E2D", detalhe: "#7A4E2D" },
    extras: [{ tipo: "brinco_bola", cor: "#C8302C" }, { tipo: "gola_redonda", cor: "#22503A" }], labio: "#B8343C" },
  { nome: "Pai (Marcos)", arq: "pai", pele: "#B8805A", iris: "#3A2A1F", cabelo: { cor: "#2A1D15", forma: "curto" },
    cima: { cor: "#3A6FB0", tecido: "rena", estampa: "#F1E3C6", manga: "curta" }, pernas: { cor: "#C9B28A", curta: true }, pes: { tipo: "chinelo", cor: "#2A2A2E" },
    extras: [{ tipo: "camisa", cor: "#2C5689", cor2: "#F1E3C6" }, { tipo: "gorro_natal", cor: "#C8302C", cor2: "#F4F1EA" }] },
  { nome: "Nina", arq: "crianca", pele: "#C99272", iris: "#5A3A22", cabelo: { cor: "#3B2418", forma: "chiquinhas" },
    cima: { cor: "#F4F1EA", tecido: "bolinha", estampa: "#C8302C", manga: "curta" }, pernas: { cor: "pele" },
    saia: { cor: "#F4F1EA", tecido: "bolinha", estampa: "#C8302C", comp: 0.42, abre: 1.7, barra: "#FFFFFF" }, pes: { tipo: "sapatilha", cor: "#C8302C", sola: "#5A1512" },
    extras: [{ tipo: "tiara_chifre", cor: "#8A5A35", cor2: "#5C3A22" }, { tipo: "laco_costas", cor: "#C8302C" }, { tipo: "gola_redonda", cor: "#FFFFFF" }] },
  { nome: "Vó Cida", arq: "vo", pele: "#D9A47E", iris: "#5A4A3A", cabelo: { cor: "#EDEAE3", forma: "coque_vo" }, sobrancelha: "#D9D4CA",
    cima: { cor: "#5E4B6B", tecido: "bolinha", estampa: "#F1E3C6" }, pernas: { cor: "pele" }, saia: { cor: "#5E4B6B", tecido: "bolinha", estampa: "#F1E3C6", comp: 0.6, abre: 1.35 },
    pes: { tipo: "chinelo", cor: "#7A4E2D" }, extras: [{ tipo: "oculos", cor: "#8A6A3A" }, { tipo: "xale", cor: "#D9A441", cor2: "#B8862E" }] },
  { nome: "Papai Noel", arq: "gigante", pele: "#F2C4A8", iris: "#CFE9FF", cabelo: { cor: "#F4F1EA", forma: "lados" }, olho: "gelado", boca: "escondida", nariz: "vermelho", bochecha: "#E8505B",
    cima: { cor: "#7E1620", tecido: "veludo", punho: "#F4F1EA", punhoTecido: "pelo" }, pernas: { cor: "#7E1620", tecido: "veludo" },
    saia: { cor: "#7E1620", tecido: "veludo", comp: 0.36, abre: 1.3, barra: "#F4F1EA", barraTecido: "pelo" }, pes: { tipo: "bota", cor: "#141012", sola: "#0A0808" }, luvas: "#F7F5EF",
    extras: [{ tipo: "gorro_noel", cor: "#7E1620", cor2: "#F4F1EA" }, { tipo: "barba_grande", cor: "#F4F1EA" }, { tipo: "faixa_pelo", cor: "#F4F1EA" }, { tipo: "cinto", cor: "#141012", cor2: "#D8A531" }, { tipo: "gola_pelo", cor: "#F4F1EA" }, { tipo: "sino", cor: "#B07A2E" }] },
  { nome: "Ajudante", arq: "coro_pequeno", pele: "#D9C7A8", peleTecido: "pano", iris: "#141012", cabelo: { cor: "#2F7A3A", forma: "nenhum" }, olho: "botao", boca: "costurada", orelha: "pontuda", bochecha: "nenhuma",
    cima: { cor: "#2F7A3A", tecido: "feltro", punho: "#C8302C" }, pernas: { cor: "#2F7A3A", tecido: "feltro" }, saia: { cor: "#2F7A3A", tecido: "feltro", comp: 0.12, abre: 1.25 },
    pes: { tipo: "bico", cor: "#7A2A1E" }, extras: [{ tipo: "gorro_duende", cor: "#2F7A3A", cor2: "#C8302C", cor3: "#D8A531" }, { tipo: "gola_pontas", cor: "#C8302C" }, { tipo: "cinto", cor: "#3A2418", cor2: "#D8A531" }, { tipo: "botoes", cor: "#C8302C" }] },
];

// ---------- As Duas Cidades ----------
export const DUAS_CIDADES: Camada[] = [
  { nome: "Davi (você)", arq: "protagonista", pele: "#A86F4C", iris: "#3A2416", cabelo: { cor: "#1C1410", forma: "cacheado" },
    cima: { cor: "#C2562B", tecido: "feltro", punho: "#9E4321", punhoTecido: "canelado" }, pernas: { cor: "#26304A", tecido: "jeans" },
    pes: { tipo: "tenis", cor: "#F2F0EA", sola: "#C9C4BA", detalhe: "#C2562B" }, extras: [{ tipo: "moletom", cor: "#9E4321", cor2: "#F1ECE2", cor3: "#A94A24" }] },
  { nome: "Mãe (Sônia)", arq: "mae", pele: "#9C6648", iris: "#3A2416", cabelo: { cor: "#22160F", forma: "coque_alto" },
    cima: { cor: "#2B3A67", tecido: "trico", punho: "#1F2B4E" }, pernas: { cor: "#25262C" }, saia: { cor: "#2B3A67", tecido: "trico", comp: 0.36, abre: 1.28 },
    pes: { tipo: "bota", cor: "#3A2518" }, labio: "#8E3A34",
    extras: [{ tipo: "gola_alta", cor: "#1F2B4E" }, { tipo: "botoes_duplos", cor: "#C9B48A" }, { tipo: "cinto", cor: "#1F2B4E", cor2: "#C9B48A" }, { tipo: "brinco", cor: "#D8A531" }] },
  { nome: "Bento", arq: "crianca", pele: "#A86F4C", iris: "#4A2E1E", cabelo: { cor: "#1C1410", forma: "curto" },
    cima: { cor: "#F2C230", tecido: "plastico", punho: "#E9E4D4" }, pernas: { cor: "#3E5A86", tecido: "jeans" }, saia: { cor: "#F2C230", tecido: "plastico", comp: 0.42, abre: 1.5, barra: "#E9E4D4" },
    pes: { tipo: "galocha", cor: "#A8402E", sola: "#16181D" }, extras: [{ tipo: "capuz_capa", cor: "#F2C230" }, { tipo: "faixa", cor: "#E9E4D4" }, { tipo: "alamares", cor: "#3A2A14" }] },
  { nome: "Prefeito Otávio", arq: "gentil", pele: "#E2B596", iris: "#6E8FA8", cabelo: { cor: "#C9C4BA", forma: "penteado" }, sobrancelha: "#A8A296", boca: "sorriso", bochecha: "#E88A7E",
    cima: { cor: "#CDBB97", tecido: "linho", punho: "#F4F1EA" }, pernas: { cor: "#CDBB97", tecido: "linho" }, saia: { cor: "#CDBB97", tecido: "linho", comp: 0.16, abre: 1.1 },
    pes: { tipo: "sapato", cor: "#5A3A22", sola: "#2A1A10" }, luvas: "#FAF8F2",
    extras: [{ tipo: "terno", cor: "#F4F1EA", cor2: "#6B2A3A", cor3: "#B9A57E" }, { tipo: "flor_lapela", cor: "#E8556B", cor2: "#F2A541" }, { tipo: "bigode", cor: "#9E988C" }] },
  { nome: "Molhado", arq: "coro_adulto", pele: "#A3B3AE", peleTecido: "enrugada", iris: "#2A3330", cabelo: { cor: "#1A221F", forma: "colado" }, olhosPadrao: "fechado", boca: "afogada", nariz: "furos",
    cima: { cor: "#3A4743", tecido: "encharcado", punho: "#5E6A60" }, pernas: { cor: "#252D2A", tecido: "encharcado" }, saia: { cor: "#3A4743", tecido: "encharcado", comp: 0.4, abre: 1.22 },
    pes: { tipo: "sapato", cor: "#161B19", sola: "#3B4638" },
    extras: [{ tipo: "chapeu_coco", cor: "#1E2422", cor2: "#3B4638" }, { tipo: "colarinho", cor: "#5E6A60" }, { tipo: "botoes", cor: "#3B4638" }, { tipo: "algas", cor: "#1B2A22" }, { tipo: "pingos", cor: "#8FE3C8" }] },
  { nome: "Molhada", arq: "coro_adulta", pele: "#A9B8B2", peleTecido: "enrugada", iris: "#2A3330", cabelo: { cor: "#161D1A", forma: "longo_colado" }, olhosPadrao: "fechado", boca: "afogada", nariz: "furos",
    cima: { cor: "#3E484C", tecido: "encharcado", punho: "#9AA69A" }, pernas: { cor: "#3E484C", tecido: "encharcado" }, saia: { cor: "#3E484C", tecido: "encharcado", comp: 0.72, abre: 1.45 },
    pes: { tipo: "sapato", cor: "#161B19", sola: "#3B4638" },
    extras: [{ tipo: "xale", cor: "#4C5551" }, { tipo: "gola_redonda", cor: "#9AA69A" }, { tipo: "algas", cor: "#1B2A22" }, { tipo: "pingos", cor: "#8FE3C8" }] },
  { nome: "Morador", arq: "pai", pele: "#D9A47E", iris: "#4A3A2A", cabelo: { cor: "#5A3A22", forma: "curto" }, boca: "sorriso", bochecha: "#E88A7E",
    cima: { cor: "#F2A541", tecido: "canelado", manga: "curta" }, pernas: { cor: "#6B5A3A" }, pes: { tipo: "sapato", cor: "#3A2518" },
    extras: [{ tipo: "suspensorio", cor: "#6B2A3A" }, { tipo: "lenco_pescoco", cor: "#E8556B" }, { tipo: "chapeu_palha", cor: "#E2C27A", cor2: "#E8556B" }, { tipo: "cinto", cor: "#4A3A24", cor2: "#4A3A24" }] },
  { nome: "Moradora", arq: "moradora", pele: "#C99272", iris: "#3A2416", cabelo: { cor: "#2A1D15", forma: "solto" }, boca: "sorriso", bochecha: "#E88A7E",
    cima: { cor: "#E8556B", tecido: "feltro", manga: "curta" }, pernas: { cor: "pele" }, saia: { cor: "#E8556B", tecido: "feltro", comp: 0.48, abre: 1.6 },
    pes: { tipo: "sapato", cor: "#5A3A22" }, extras: [{ tipo: "avental", cor: "#F7F3EA" }, { tipo: "lenco_cabeca", cor: "#F2A541" }, { tipo: "flor_cabelo", cor: "#E8556B" }] },
];

// ---------- arquétipos "crus" (camada neutra), para a ficha do corpo ----------
const NEUTRA: Record<Arq, Partial<Camada>> = {
  protagonista: { cabelo: { cor: "#3A2E28", forma: "curto" } },
  crianca: { cabelo: { cor: "#3A2E28", forma: "curto" } },
  mae: { cabelo: { cor: "#3A2E28", forma: "coque_alto" } },
  pai: { cabelo: { cor: "#3A2E28", forma: "curto" } },
  vo: { cabelo: { cor: "#D8D4CC", forma: "coque_vo" }, saia: { cor: "#8A8F99", comp: 0.6, abre: 1.35 }, pernas: { cor: "pele" } },
  vo_homem: { cabelo: { cor: "#D8D4CC", forma: "curto" } },
  moradora: { cabelo: { cor: "#3A2E28", forma: "solto" }, saia: { cor: "#8A8F99", comp: 0.48, abre: 1.6 }, pernas: { cor: "pele" } },
  gentil: { cabelo: { cor: "#8A867E", forma: "penteado" }, boca: "sorriso" },
  gigante: { cabelo: { cor: "#D8D4CC", forma: "lados" }, olho: "gelado", iris: "#CFE9FF" },
  coro_pequeno: { cabelo: { cor: "#3A2E28", forma: "nenhum" }, olho: "botao", iris: "#141012", boca: "costurada", orelha: "pontuda", bochecha: "nenhuma" },
  coro_adulto: { cabelo: { cor: "#2A2E2C", forma: "colado" }, olhosPadrao: "fechado", boca: "afogada", nariz: "furos", pele: "#A3B3AE" },
  coro_adulta: { cabelo: { cor: "#2A2E2C", forma: "longo_colado" }, olhosPadrao: "fechado", boca: "afogada", nariz: "furos", pele: "#A3B3AE", saia: { cor: "#6E747A", comp: 0.72, abre: 1.45 } },
};
export const ARQ_CRUS: Camada[] = (Object.keys(ARQUETIPOS) as Arq[]).map((a) => ({
  nome: `${a} · ${ARQUETIPOS[a].altura.toFixed(2).replace(".", ",")} m`, arq: a, pele: "#C9A184", iris: "#3A2A1F", cabelo: { cor: "#3A2E28", forma: "curto" },
  cima: { cor: "#8A8F99" }, pernas: { cor: "#5A606B" }, pes: { tipo: "sapato", cor: "#3A3A40" }, ...NEUTRA[a],
}) as Camada);

// ---------- Quem Matou Moisés? (cores da bíblia do Gabriel, 10/12/2026) ----------
const FLA = { cor: "#C8102E", tecido: "listras" as const, estampa: "#111111" };
export const QUEM_MATOU_MOISES: Camada[] = [
  { nome: "Moisés (você) · 19", arq: "protagonista", pele: "#8D5524", iris: "#3A2416", cabelo: { cor: "#1B1B1B", forma: "nevou", cor2: "#F1E3B8" }, sobrancelha: "#1B1B1B",
    cima: { ...FLA, manga: "curta", mangaLisa: true }, pernas: { cor: "#1A1A1A", tecido: "plastico", curta: true }, pes: { tipo: "chinelo", cor: "#111111", detalhe: "#111111" },
    extras: [{ tipo: "gola_redonda", cor: "#111111" }, { tipo: "escudo", cor: "#FFFFFF", cor2: "#C8102E" }, { tipo: "cordao", cor: "#C0C0C0" }] },
  { nome: "Dona Socorro · 48", arq: "mae", pele: "#C68642", iris: "#3A2416", cabelo: { cor: "#2A1A10", forma: "coque_alto" }, labio: "#9A4A3A",
    cima: { cor: "#E8833A", tecido: "chita", estampa: "#C8102E", manga: "curta" }, pernas: { cor: "pele" },
    saia: { cor: "#E8833A", tecido: "chita", estampa: "#C8102E", comp: 0.62, abre: 1.35 }, pes: { tipo: "chinelo", cor: "#6B4A2E" },
    extras: [{ tipo: "bobes", cor: "#F48FB1" }, { tipo: "avental", cor: "#FAFAFA" }, { tipo: "pano_ombro", cor: "#FAFAFA", cor2: "#C8102E" }] },
  { nome: "Tchelo · 20", arq: "protagonista", pele: "#5C3A21", iris: "#2A1A10", cabelo: { cor: "#1B1B1B", forma: "black" },
    cima: { cor: "#111111", manga: "curta" }, pernas: { cor: "#3E5A86", tecido: "jeans", curta: true }, pes: { tipo: "chinelo", cor: "#2A2A2E" },
    extras: [{ tipo: "faixa_diagonal", cor: "#FFFFFF" }, { tipo: "bigode", cor: "#1B1B1B" }, { tipo: "avental", cor: "#7A5A3E" }, { tipo: "pano_ombro", cor: "#F2EDE2", cor2: "#3E5A86" }] },
  { nome: "Lara · 19", arq: "moradora", pele: "#7B4B2A", iris: "#2A1A10", cabelo: { cor: "#3B1F0E", forma: "trancas", cor2: "#D4AF37" }, labio: "#6E3A2A",
    cima: { cor: "#3FBFAA", manga: "curta" }, pernas: { cor: "#8FB3D9", tecido: "jeans", curta: true }, pes: { tipo: "chinelo", cor: "#F2EDE2" },
    extras: [{ tipo: "argolas", cor: "#D4AF37" }] },
  { nome: "Seu Nonato · 74", arq: "vo_homem", pele: "#6B4423", iris: "#3A2A1F", cabelo: { cor: "#E6E6E6", forma: "raspado" }, sobrancelha: "#E6E6E6",
    cima: { cor: "#F4F4F0", manga: "curta" }, pernas: { cor: "#CDBB97", tecido: "linho", curta: true }, pes: { tipo: "chinelo", cor: "#5A3A22" },
    extras: [{ tipo: "chapeu_palha", cor: "#D9B26F", cor2: "#4A6FA5" }, { tipo: "bigode", cor: "#F2F2F2" }, { tipo: "camisa_aberta", cor: "#4A6FA5", cor2: "#FFFFFF" }] },
  { nome: "Pipoca · 9", arq: "crianca", pele: "#A0663D", iris: "#2A1A10", cabelo: { cor: "#1B1B1B", forma: "raspado" },
    cima: { ...FLA, manga: "curta", mangaLisa: true }, pernas: { cor: "pele" }, saia: { ...FLA, comp: 0.4, abre: 1.3 }, pes: { tipo: "descalco", cor: "#A0663D" },
    extras: [{ tipo: "gola_redonda", cor: "#111111" }, { tipo: "escudo", cor: "#FFFFFF", cor2: "#C8102E" }, { tipo: "pochete", cor: "#F2C230" }] },
  { nome: "Dudu Mototáxi · 31", arq: "pai", pele: "#8A5A3B", iris: "#2A1A10", cabelo: { cor: "#1B1B1B", forma: "raspado" },
    cima: { cor: "#2E2E33", manga: "curta" }, pernas: { cor: "#2A3550", tecido: "jeans" }, pes: { tipo: "tenis", cor: "#E8E4DA", sola: "#2A2A2A" },
    extras: [{ tipo: "barba_curta", cor: "#1B1B1B" }, { tipo: "capacete", cor: "#111111" }, { tipo: "oculos_escuros", cor: "#3A4A6A", cor2: "#CFE0FF" }, { tipo: "colete", cor: "#FF7A00", cor2: "#FFFFFF", texto: "27" }] },
  { nome: "O Sorridente · ?", arq: "gentil", esticar: 1.1, pele: "#E8D3B5", peleTecido: "pano", iris: "#000000", olhosPadrao: "buraco", boca: "mascara", bochecha: "#E58A8A", sobrancelha: "#2A1A10",
    cabelo: { cor: "#F1E3B8", forma: "espetado" }, cima: { cor: "#C8102E", tecido: "cetim", estampa: "#111111" }, pernas: { cor: "#C8102E", tecido: "cetim", estampa: "#111111" },
    saia: { cor: "#C8102E", tecido: "cetim", estampa: "#111111", comp: 0.3, abre: 1.45 }, pes: { tipo: "sapato", cor: "#111111" }, luvas: "#FFFFFF",
    extras: [{ tipo: "gola_pontas", cor: "#111111" }] },
];

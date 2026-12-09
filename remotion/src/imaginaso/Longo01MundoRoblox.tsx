import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tl from "../../public/videos/imagina-so-longo-01-e-se-o-mundo-virasse-mxga0d2j/timeline.json";
import { COR, mola, useT } from "./Bloco";
import { Boneco3D, Brilhos, Caixa, Camera, Chinelo3D, Mundo3D, VIVO, closeRosto, tremor, type Expr } from "./Bloco3D";
import { CadeiraBalanco3D, Celular3D, Explosao3D, Meia3D, Moeda3D, Passaro3D, Porquinho3D, Roteador3D, Sofa3D } from "./Objetos3D";
import { SalaAula3D } from "./EscolaInterior3D";
import { Chave3D, Faixa3D, Flash, chavesAuto, montarFala, type Banner } from "./Camada2D";
import { Atores, type Ator, Cozinha3D, Jogo3D, Legenda169, Quarto3D, SENT, SOFA, Sala3D, cartao, passo, type V3 } from "../laemcasa/Kit";

// IMAGINA SÓ — vídeo LONGO 01 (16:9): "E se o mundo virasse Roblox? (7 dias)" (09/12/2026).
// Roteiro próprio (só a ideia geral veio de um vídeo de outro canal; piadas e final são nossos): 58 falas em diálogo
// (narrador, Davi, mãe, pai, vó, tio). Kit 16:9 da série Lá em Casa (atores com boca automática, sets, Legenda169).
// Recursos fixos de tela "de jogo": selo DIA N, barra de vida do Davi, ◈ Robux, balão de chat da mãe, contagem 60 s.
// Marca só na fala/título: nada de logo; a moeda é "◈".

const PASTA = "videos/imagina-so-longo-01-e-se-o-mundo-virasse-mxga0d2j/";
const VEL = 1.05;
const F = montarFala(tl, { vel: VEL, inicio: 0.3 });
const { S, W } = F;
const C = tl.cenas;
const PI = Math.PI;
const FIM = (k: number) => S[k] + C[k].fala / VEL;
const QUEM = C.map((c) => c.quem);
const N = C.length;
export const LONGO01_DUR = FIM(N - 1) + 1.2;

const ease = Easing.out(Easing.cubic);
const lin = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const prog = (t: number, a: number, b: number) => ease(lin(t, a, b));
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);
type Plano = { pos: V3; alvo: V3; fov?: number };
const rosto = (p: V3, dist = 3.4, lado = 0): Plano => closeRosto(p, { dist, lado });
const aberto = (x = 0, z = 0, d = 10, h = 3.4): Plano => ({ pos: [x + 0.6, h, z + d], alvo: [x, 2.2, z - 1], fov: 50 });

// ── marcos ───────────────────────────────────────────────────────────────
const SIM4 = W(4, "sim"), APERTOU = W(5, "apertou");
const MEIA = W(6, "meia");
const NOME7 = W(7, "nome");
const LENDARIO = W(9, "lendario");
const METADE = W(10, "metade");
const VOANDO = W(16, "voando");
const TELHADO = W(18, "telhado"), ANTENA = W(18, "antena");
const CHINELO = W(19, "chinelo"), EXPLODIU = W(20, "explodiu");
const VOLTA21 = W(21, "volta");
const ERRADA = W(26, "errada"), CINQ = W(27, "cinquenta");
const SEM28 = W(28, "sem");
const SETE = W(29, "sete"), DUZ = W(30, "duzentos"), ZERO = W(31, "zero");
const TRINTA = W(32, "trinta");
const CABELO = W(34, "cabelo"), OUTRO34 = W(34, "outro"), ASAS = W(34, "asas");
const PASSARINHO = W(36, "passarinho"), VIZINHO = W(36, "vizinho");
const SOL = W(39, "sol");
const ARRASTA = W(40, "arrasta");
const ROSA = W(42, "rosa"), ESCORREGA = W(42, "escorregador");
const SOME = W(45, "some");
const ANIV = W(51, "aniversario"), CACHORRO = W(51, "cachorro"), UM51 = W(51, "um");
const SOPA = W(52, "sopa");
const DIAS: [number, number][] = [[6, 1], [17, 2], [24, 3], [29, 4], [36, 5], [40, 6], [44, 7]];
const diaDe = (k: number) => DIAS.reduce((d, [kk, dd]) => (k >= kk ? dd : d), 0);

// contagem do servidor: 60 na abertura; no dia 7 desce de 60 (S44) a 10 ("Dez segundos", S51) e para em 3 no "sopa"
const contagem = (t: number) => {
  const k = cenaDe(t);
  if (k === 1 || k === 2) return 60;
  if (k < 44 || k > 52) return null;
  if (t >= SOPA - 0.05) return 3;
  return Math.max(3, Math.ceil(interpolate(t, [S[44] + 1.5, S[51], SOPA], [60, 10, 3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
};
// barra de vida do Davi e ◈ (moeda)
const vidaDavi = (t: number) => (t < METADE - 0.05 ? 100 : t < S[11] + 0.5 ? 100 - 50 * prog(t, METADE - 0.05, METADE + 0.4) : 100);
const robux = (t: number) => {
  const k = cenaDe(t);
  if (k < 29 || k > 35) return null;
  if (k === 31) return { quem: "PAI", v: t >= ZERO - 0.05 ? 0 : 7 };
  if (k === 32 || k === 33) return { quem: "VÓ", v: Math.round(30000 * prog(t, TRINTA - 0.1, TRINTA + 0.8)) };
  return { quem: "VOCÊ", v: k === 29 ? Math.round(7 * prog(t, SETE - 0.1, SETE + 0.3)) : 7 };
};

// ── posições ─────────────────────────────────────────────────────────────
const CAMA_D: V3 = [-5.4, 1.0, -2.4];          // Davi sentado na cama
const MAE_C: V3 = [0, 0, -1.0];
const DAVI_C: V3 = [-2.4, 0, 0.4];
const SOFA_D: V3 = [-0.75, 0.95, -2.4], SOFA_V: V3 = [0.75, 0.95, -2.4];
const RUA_D: V3 = [-1.8, 0, 1.0], RUA_M: V3 = [0.4, 0, 0.6], RUA_P: V3 = [2.4, 0, 0.8], RUA_V: V3 = [4.2, 0, 0.4], RUA_T: V3 = [-3.8, 0, 0.6];
const CARRO: V3 = [4.2, 0, -2.0];
const bracosCima = { bracoE: [-2.9, -0.35] as [number, number], bracoD: [-2.9, 0.35] as [number, number] };
const segura = { bracoE: [-1.4, -0.3] as [number, number], bracoD: [-1.4, 0.3] as [number, number] };
const cruzados = { bracoE: [-1.3, 0.9] as [number, number], bracoD: [-1.3, -0.9] as [number, number] };

type Local = "quarto" | "sala" | "cozinha" | "rua" | "escola" | "obby" | "noite";
type Estado = { local: Local; cam: Plano; atores: Ator[]; objs?: React.ReactNode; ceu?: "vermelho" | "escuro" };

const Carro3D: React.FC<{ pos: V3 }> = ({ pos }) => (
  <group position={pos} rotation={[0, -0.4, 0]}>
    <Caixa p={[0, 0.8, 0]} s={[3.6, 0.9, 1.8]} cor="#e0364f" contorno={0.06} />
    <Caixa p={[-0.2, 1.6, 0]} s={[2.0, 0.8, 1.7]} cor="#ff6b7a" contorno={0.05} />
    <Caixa p={[-0.2, 1.6, 0.86]} s={[1.7, 0.6, 0.04]} cor={"#9fe2ff"} contorno={0} />
    {[[-1.1, 0.95], [1.1, 0.95], [-1.1, -0.95], [1.1, -0.95]].map(([x, z], i) => <Caixa key={i} p={[x, 0.35, z]} s={[0.7, 0.7, 0.3]} cor="#33384a" contorno={0.04} />)}
  </group>
);
const Escudo: React.FC<{ t: number; pos: V3 }> = ({ t, pos }) => (
  <mesh position={[pos[0], pos[1] + 1.6, pos[2]]}>
    <sphereGeometry args={[1.9 + Math.sin(t * 6) * 0.05, 24, 18]} />
    <meshBasicMaterial color="#7fd3ff" transparent opacity={0.22} />
  </mesh>
);
const Cursor3D: React.FC<{ pos: V3; esc?: number }> = ({ pos, esc = 1 }) => (
  <group position={pos} scale={esc} rotation={[0, 0, 0.45]}>
    <Caixa p={[0, 0, 0]} s={[1.2, 2.4, 0.3]} cor="#ffffff" contorno={0.12} sombra={false} />
    <Caixa p={[0, -1.7, 0]} s={[0.5, 1.4, 0.3]} cor="#ffffff" contorno={0.1} sombra={false} />
  </group>
);
const Padaria3D: React.FC<{ pos: V3 }> = ({ pos }) => (
  <group position={pos}>
    <Caixa p={[0, 2.2, 0]} s={[4.4, 4.4, 3]} cor="#ffd9a0" contorno={0.07} />
    <Caixa p={[0, 4.7, 0]} s={[4.8, 0.6, 3.4]} cor="#c0392b" contorno={0.06} />
    <Caixa p={[0, 3.6, 1.55]} s={[3.2, 0.7, 0.1]} cor="#ffffff" contorno={0.03} />
    <Caixa p={[0, 1.2, 1.52]} s={[1.2, 2.4, 0.1]} cor={"#8a5a3c"} contorno={0.03} />
  </group>
);
const Asas: React.FC<{ k: number }> = ({ k }) => k <= 0 ? null : (
  <group position={[0, 2.6, -0.45]} scale={k}>
    {[-1, 1].map((l) => <Caixa key={l} p={[l * 1.0, 0.3, 0]} s={[1.6, 1.0, 0.12]} rot={[0, l * 0.4, l * 0.35]} cor="#ffffff" contorno={0.05} brilho="#fff6c2" forca={0.2} />)}
  </group>
);
const Professora: React.FC<{ t: number; falando: boolean }> = ({ t, falando }) => (
  <group position={[2.6, 0, -3.2]}>
    <Boneco3D tipo="mae" camisaCor="#2bb3a3" rotY={-0.3} expr="feliz" boca={falando ? 0.4 + 0.6 * Math.abs(Math.sin(t * 15)) : 0} bracoD={[-2.0 + Math.sin(t * 4) * 0.2, 0.5]} />
  </group>
);
const Plataformas: React.FC<{ t: number; cai: number }> = ({ t, cai }) => (
  <group>
    {[[-6, 1.5, "42"], [-2, 2.5, "54"], [2, 3.5, "52"], [6, 4.5, "63"]].map(([x, y, n], i) => (
      <group key={i} position={[x as number, (y as number) - (n === "52" ? cai * 6 : 0), -2]} rotation={[0, 0, n === "52" ? cai * 0.6 : 0]}>
        <Caixa s={[3, 0.5, 3]} cor={n === "52" && cai > 0 ? "#e0364f" : i % 2 ? "#3f8cff" : "#5ad35a"} contorno={0.06} />
      </group>
    ))}
    <Brilhos t={t} pos={[-2, 3.4, -2]} raio={1} />
  </group>
);

// ── estado por fala ──────────────────────────────────────────────────────
const estado = (t: number): Estado => {
  const k = cenaDe(t);
  const dv = (extra: Partial<Ator> = {}): Ator => ({ quem: "davi", pos: RUA_D, expr: "choque", ...extra });

  // gancho: acorda (0) / céu vermelho (1–2) / madrugada com o tablet (3–5)
  if (k === 0) return { local: "quarto", cam: rosto(CAMA_D, 3.6), atores: [dv({ pos: CAMA_D, ...SENT, expr: t > S[0] + 1.6 ? "choque" : "sono" })] };
  if (k === 1 || k === 2) {
    const fam: Ator[] = [dv({ expr: k === 2 ? "chorando" : "choque", ...(k === 2 ? bracosCima : {}), lagrimas: k === 2 ? 1 : 0 }),
      { quem: "mae", pos: RUA_M, expr: "choque", bracoD: [-2.7, 0.4] }, { quem: "pai", pos: RUA_P, expr: "choque" }, { quem: "avo", pos: RUA_V, expr: "feliz", segura: <Celular3D esc={1.4} /> }];
    return { local: "rua", ceu: "vermelho", cam: k === 2 ? rosto(RUA_D, 3.4, 0.2) : aberto(0.8, 0, 11), atores: fam };
  }
  if (k >= 3 && k <= 5) {
    const ap = k === 5 && t >= APERTOU - 0.1;
    return { local: "noite", cam: k === 3 ? aberto(0, -2.4, 7.5, 3.2) : rosto(SOFA_D, 3.0, 0.2),
      atores: [dv({ pos: SOFA_D, ...SENT, ...segura, expr: k === 3 ? "sono" : ap ? "maniaca" : "desconfiada", segura: <Celular3D esc={1.6} rot={[1.2, 0, 0]} /> })],
      objs: <Sofa3D pos={SOFA} esc={1.2} /> };
  }

  // DIA 1
  if (k >= 6 && k <= 9) {
    const notif = k === 6 && t >= MEIA - 0.2;
    return { local: "quarto", cam: k === 6 ? aberto(-5.4, -2.4, 7.5, 3.4) : rosto(CAMA_D, k === 8 ? 3.2 : 3.6),
      atores: [dv({ pos: CAMA_D, ...SENT, expr: k === 8 ? "furiosa" : k === 9 ? "orgulhosa" : k === 7 && t >= NOME7 ? "desconfiada" : "choque",
        ...(k === 7 ? { bracoE: [-1.6, -0.6], bracoD: [-1.6, 0.6] } : {}), ...(k === 9 ? { bracoD: [-2.6, 0.3] } : {}) })],
      objs: notif ? <Meia3D pos={[CAMA_D[0] + 0.6, 1.3 + 0.4 * prog(t, MEIA, MEIA + 0.5), CAMA_D[2] + 1.4]} esc={1.4} /> : null };
  }
  if (k === 10) {
    const p = lin(t, S[10] + 0.6, METADE);
    const pos: V3 = [-4 + 6 * p, Math.sin(p * PI) * 3.2, 0.4];
    return { local: "sala", cam: aberto(-0.5, -0.5, 10), atores: [dv({ pos, expr: t >= METADE ? "tonta" : "maniaca", ...bracosCima, amassa: undefined } as Partial<Ator>)],
      objs: <Sofa3D pos={SOFA} esc={1.2} /> };
  }
  if (k >= 11 && k <= 14) {
    const come = k === 14;
    return { local: "cozinha", cam: k === 14 ? rosto(DAVI_C, 3.4) : k === 12 ? aberto(-1, -0.4, 8.5) : rosto(MAE_C, 3.6, 0.2),
      atores: [{ quem: "mae", pos: MAE_C, expr: k === 13 ? "brava" : "feliz", bracoD: [-2.2, 0.5] }, dv({ pos: DAVI_C, rotY: 0.5, expr: come ? "tonta" : "desconfiada", ...(come ? { bracoD: [-2.5, 0.3] } : {}) })],
      objs: come && t >= S[14] + 2.2 ? <Caixa p={[DAVI_C[0] + 0.3, 2.9, DAVI_C[2] + 0.6]} s={[0.5, 0.35, 0.35]} cor="#ffe48a" contorno={0.03} /> : null };
  }
  if (k === 15 || k === 16) {
    const voa = k === 16 ? prog(t, VOANDO - 0.4, VOANDO + 0.8) : 0;
    return { local: "rua", cam: k === 16 ? { pos: [CARRO[0] - 2, 4 + voa * 6, CARRO[2] + 11], alvo: [CARRO[0], 2.5 + voa * 8, CARRO[2]], fov: 50 } : rosto(RUA_P, 3.6),
      atores: [{ quem: "pai", pos: k === 16 ? [CARRO[0], 1.0 + voa * 14, CARRO[2]] : RUA_P, rot: [0, 0, voa * 3], expr: voa > 0 ? "choque" : "orgulhosa", ...(voa > 0 ? bracosCima : { bracoD: [-2.4, 0.4] }) }],
      objs: <Carro3D pos={CARRO} /> };
  }

  // DIA 2: regras
  if (k === 17 || k === 18) {
    const p = k === 18 ? lin(t, S[18], FIM(18)) : 0;
    const h = k === 18 ? (t < TELHADO ? 2 : t < ANTENA ? 7.5 : 10) : Math.abs(Math.sin(t * 3)) * 2.5;
    const pos: V3 = [RUA_D[0] + p * 10, h + Math.abs(Math.sin(t * 5)) * 1.2, RUA_D[2] - p * 6];
    return { local: "rua", cam: k === 18 ? { pos: [pos[0] + 1, pos[1] + 2.5, pos[2] + 11], alvo: [pos[0], pos[1] + 1.5, pos[2] - 1], fov: 50 } : aberto(-1, 0, 9),
      atores: [dv({ pos, expr: "maniaca", ...bracosCima, ...passo(t, 14, 0.6) })] };
  }
  if (k === 19 || k === 20) {
    const boom = t >= EXPLODIU - 0.4;
    return { local: "sala", cam: k === 20 ? rosto([0.8, 0, 0], 4.0) : t >= CHINELO - 0.1 ? { pos: [-0.6, 1.8, 3.6], alvo: [-1.2, 0.4, 0.6], fov: 50 } : aberto(0, -0.5, 9),
      atores: [{ quem: "mae", pos: [0.8, 0, 0], rotY: -0.4, expr: k === 20 ? "furiosa" : "feliz", bracoD: k === 20 ? [-2.6, 0.4] : undefined },
        dv({ pos: [-3.2, 0, 0.6], expr: boom ? "tonta" : "choque", suor: boom ? 1 : 0, pele: boom ? "#6b5b4b" : undefined })],
      objs: <><Sofa3D pos={SOFA} esc={1.2} />{!boom && <Chinelo3D pos={[-1.2, 0.1, 0.6]} esc={1.4} brilho={0.9} />}{boom && <Explosao3D t={t} t0={EXPLODIU - 0.4} pos={[-1.2, 0.5, 0.6]} esc={1.2} />}</> };
  }
  if (k === 21 || k === 22 || k === 23) {
    const escudo = k === 21 && t >= VOLTA21 - 0.1;
    return { local: "quarto", cam: k === 23 ? rosto([2.2, 0, 0.2], 3.8) : aberto(-4.2, -2.4, 8, 3.4),
      atores: [dv({ pos: CAMA_D, ...SENT, expr: k === 23 ? "chorando" : escudo ? "orgulhosa" : "choque", lagrimas: k === 23 ? 1 : 0 }),
        ...(k === 23 ? [{ quem: "mae" as const, pos: [2.2, 0, 0.2] as V3, rotY: -0.5, expr: "desconfiada" as Expr, ...cruzados }] : [])],
      objs: escudo ? <Escudo t={t} pos={CAMA_D} /> : null };
  }

  // DIA 3: escola
  if (k === 24 || k === 25 || k === 28) {
    const bully: Ator = { quem: "fig5", pos: [-0.4, 0, 0.8], esc: 0.95, rotY: -1.0, expr: "furiosa", bracoE: [-1.5 + Math.sin(t * 9) * 0.4, -0.2], bracoD: [-1.5 - Math.sin(t * 9) * 0.4, 0.2], suor: t >= SEM28 ? 1 : 0 };
    return { local: "escola", cam: k === 28 ? aberto(-1.2, 0.6, 7.5) : k === 25 ? rosto([2.6, 0, -3.2], 4.0) : aberto(0, -1, 10),
      atores: [dv({ pos: [-2.2, 0, 1.0], rotY: k === 28 ? 0.8 : 0.3, expr: k === 28 ? (t >= SEM28 ? "orgulhosa" : "choque") : "tonta" }),
        ...(k === 28 ? [bully] : [{ quem: "fig2" as const, pos: [-4.2, 0, 0.6] as V3, rotY: 0.3, expr: "sono" as Expr }, { quem: "fig7" as const, pos: [0, 0, 1.6] as V3, rotY: 0.2, expr: "tonta" as Expr }])],
      objs: <Professora t={t} falando={k === 25} /> };
  }
  if (k === 26 || k === 27) {
    const cai = k === 27 ? prog(t, CINQ, CINQ + 0.8) : 0;
    const p = k === 26 ? lin(t, S[26], ERRADA) : 1;
    const pos: V3 = k === 27 ? [2, 4.0 - cai * 6, -2] : [-6 + p * 4, 2.0 + p * 1 + Math.abs(Math.sin(t * 5)) * 0.8, -2];
    return { local: "obby", cam: { pos: [0, 5, 14], alvo: [0, 2.5, -2], fov: 50 }, atores: [dv({ pos, expr: cai > 0 ? "chorando" : "maniaca", ...(cai > 0 ? bracosCima : {}) })],
      objs: <Plataformas t={t} cai={cai} /> };
  }

  // DIA 4: dinheiro
  if (k === 29 || k === 30) {
    return { local: "rua", cam: k === 29 ? rosto(RUA_D, 4.2, 0.3) : aberto(-0.8, 0, 9),
      atores: [dv({ expr: k === 29 ? (t >= SETE ? "chorando" : "choque") : t >= DUZ ? "chorando" : "apaixonada", lagrimas: k === 29 && t >= SETE ? 1 : 0, ...segura })],
      objs: k === 29 ? <Porquinho3D pos={[RUA_D[0] + 1.0, 1.2, RUA_D[2] + 1.0]} esc={0.5} /> : null };
  }
  if (k === 31) return { local: "sala", cam: rosto([0, 0, 0], 3.6), atores: [{ quem: "pai", pos: [0, 0, 0], expr: t >= ZERO ? "chorando" : "choque", lagrimas: t >= ZERO ? 1 : 0, ...bracosCima }], objs: <Sofa3D pos={SOFA} esc={1.2} /> };
  if (k === 32 || k === 33) {
    return { local: "sala", cam: k === 33 ? rosto([-4.6, 0, -0.6], 3.6) : aberto(-3, -0.6, 9),
      atores: [{ quem: "avo", pos: [-4.6, 0.2, -0.6], rotY: 0.4, expr: "orgulhosa", ...SENT }, { quem: "pai", pos: [-1.2, 0, 0.4], rotY: -0.7, expr: "choque" }],
      objs: <><CadeiraBalanco3D pos={[-4.6, 0, -0.8]} rotY={0.4} balanco={Math.sin(t * 2) * 0.15} /><Sofa3D pos={SOFA} esc={1.2} />
        {t >= TRINTA && Array.from({ length: 8 }, (_, i) => <Moeda3D key={i} pos={[-6 + i * 0.6, 6 - ((t * 4 + i * 0.7) % 6), -0.2 + (i % 3) * 0.4]} rot={[t * 3 + i, 0, 0]} esc={0.6} />)}</> };
  }
  if (k === 34 || k === 35) {
    const asas = k === 35 ? 1 : prog(t, ASAS - 0.1, ASAS + 0.4);
    const cabelo = k === 35 || t >= OUTRO34 ? "#ff5fa2" : t >= CABELO ? "#ffd23f" : undefined;
    return { local: "sala", cam: k === 35 ? rosto([0.4, 0, 0], 3.8) : aberto(0.4, -0.5, 8.5),
      atores: [{ quem: "mae", pos: [0.4, 0, 0], expr: "orgulhosa", bracoD: [-2.6, 0.3] }],
      objs: <><Sofa3D pos={SOFA} esc={1.2} /><group position={[0.4, 0, 0]}><Asas k={asas} />{cabelo && <Caixa p={[0, 3.62, -0.05]} s={[1.3, 0.55, 1.3]} cor={cabelo} contorno={0.05} />}</group>{asas > 0 && <Brilhos t={t} pos={[0.4, 3.2, 0]} raio={1.5} />}</> };
  }

  // DIA 5: lag
  if (k >= 36 && k <= 39) {
    const trav = k === 36;
    const escuro = k === 39 && t >= SOL - 0.05;
    return { local: "rua", ceu: escuro ? "escuro" : undefined, cam: k === 38 ? rosto(RUA_T, 3.6) : k === 37 ? aberto(-2, 0, 9) : aberto(0, 0, 11),
      atores: [dv({ expr: escuro ? "choque" : trav ? "desconfiada" : "feliz" }),
        ...(trav ? [{ quem: "fig3" as const, pos: [3.4 - ((t - S[36]) % 3) * 1.2, 0, 1.6] as V3, rotY: -PI / 2, expr: "tonta" as Expr, ...passo(-t, 10, 0.6) }] : []),
        ...(k >= 37 ? [{ quem: "tio" as const, pos: RUA_T, rotY: 0.4, expr: (escuro ? "choque" : "orgulhosa") as Expr, bracoD: [-1.6, 0.4] as [number, number] }] : [])],
      objs: <>{trav && <Passaro3D t={t >= PASSARINHO ? 0 : t} pos={[1.2, 5.5, -1]} esc={1.2} voando />}{k >= 38 && <Roteador3D t={t} pos={[RUA_T[0] + 0.9, 1.3, RUA_T[2] + 0.6]} esc={0.8} morto={escuro} />}</> };
  }

  // DIA 6: cursor
  if (k >= 40 && k <= 42) {
    const arr = k === 40 ? prog(t, ARRASTA - 0.2, ARRASTA + 1.4) : 1;
    const pad: V3 = [-6 + arr * 13, Math.sin(arr * PI) * 3, -6];
    const cur: V3 = k === 42 ? [lerp3([10, 16, -6], [0, 11, -7], prog(t, S[42], ROSA))[0], 11 + Math.sin(t * 2) * 0.3, -7] : [pad[0] - 0.4, pad[1] + 7.2, pad[2] + 0.5];
    return { local: "rua", cam: k === 41 ? rosto(RUA_D, 3.4, 0.2) : { pos: [2, 5, 18], alvo: [3, 6, -6], fov: 50 },
      atores: [dv({ expr: k === 41 ? "desconfiada" : "choque", rotY: k === 41 ? 0.3 : 0 })],
      objs: <><Padaria3D pos={pad} /><Cursor3D pos={cur} esc={1.4} />
        {k === 42 && t >= ROSA - 0.05 && <Caixa p={[0, 7.3, -7.3]} s={[18.7, 0.75, 1.65]} cor="#ff9ec4" contorno={0.08} />}</> };
  }
  if (k === 43) {
    const p = (t - S[43]) % 1.6 / 1.6;
    return { local: "sala", cam: aberto(1.6, -0.5, 9),
      atores: [{ quem: "pai", pos: [3.6 - p * 3.4, 3.2 - p * 3.0, -0.8], rot: [0, 0, 0.6], expr: "apaixonada", ...bracosCima }],
      objs: <><Sofa3D pos={SOFA} esc={1.2} /><Caixa p={[2.0, 1.6, -0.8]} s={[4.6, 0.25, 1.4]} rot={[0, 0, 0.7]} cor="#ffd23f" contorno={0.06} />
        <Caixa p={[3.9, 1.7, -0.8]} s={[0.4, 3.4, 0.4]} cor="#3f8cff" contorno={0.05} /></> };
  }

  // DIA 7: contagem
  if (k >= 44 && k <= 46) {
    const some = k === 45 ? prog(t, SOME - 0.2, SOME + 0.6) : k > 45 ? 1 : 0;
    return { local: "rua", ceu: "vermelho", cam: k === 46 ? rosto(RUA_D, 3.2) : aberto(0.6, 0, 12),
      atores: [dv({ expr: k === 46 ? "chorando" : "choque", lagrimas: k === 46 ? 1 : 0, ...(k === 46 ? bracosCima : {}) }),
        { quem: "mae", pos: RUA_M, expr: "choque" }, { quem: "pai", pos: RUA_P, expr: "choque" },
        ...(some < 1 ? [0, 1, 2].map((i) => ({ quem: `fig${i + 8}` as const, pos: [-6 + i * 5, 0, -3] as V3, esc: 0.72 * (1 - some), expr: "choque" as Expr })) : [])] };
  }
  if (k >= 47 && k <= 52) {
    const tela = k === 48;
    return { local: "sala", ceu: "vermelho", cam: k === 49 ? rosto(SOFA_D, 3.9) : k === 51 ? aberto(0, -1, 9.5) : k === 48 ? aberto(0.4, -2.2, 6.5, 3.2) : rosto(SOFA_V, 3.9, -0.2),
      atores: [
        { quem: "avo", pos: SOFA_V, ...SENT, ...segura, expr: k === 52 ? "orgulhosa" : k === 50 ? "tonta" : "feliz", segura: <Celular3D esc={1.8} rot={[1.2, 0, 0]} /> },
        dv({ pos: k === 49 || k === 46 ? SOFA_D : [-2.2, 0, -0.6], ...(k === 49 ? { ...SENT, bracoE: [-1.6, 0.6], bracoD: [-1.6, -0.6] } : {}), rotY: 0.4,
          expr: k === 52 ? "apaixonada" : k === 51 ? "chorando" : "choque", lagrimas: k === 51 ? 1 : 0 }),
        ...(k === 51 || k === 52 ? [{ quem: "mae" as const, pos: [2.6, 0, -0.4] as V3, rotY: -0.5, expr: (k === 52 ? "feliz" : "choque") as Expr, ...bracosCima },
          { quem: "pai" as const, pos: [4.2, 0, 0.2] as V3, rotY: -0.6, expr: (k === 52 ? "feliz" : "choque") as Expr, ...bracosCima }] : []),
      ],
      objs: <><Sofa3D pos={SOFA} esc={1.2} />{tela && <Brilhos t={t} pos={[SOFA_V[0], SOFA_V[1] + 2.2, SOFA_V[2] + 0.8]} raio={0.8} />}</> };
  }

  // final: tudo normal… quase
  if (k === 53) {
    return { local: "rua", cam: aberto(0.8, 0, 11), atores: [dv({ expr: "apaixonada", ...bracosCima }), { quem: "mae", pos: RUA_M, expr: "feliz" },
      { quem: "pai", pos: RUA_P, expr: "feliz", bracoD: [-2.9, 0.3] }, { quem: "avo", pos: RUA_V, expr: "orgulhosa" }] };
  }
  if (k === 54) return { local: "cozinha", cam: rosto(DAVI_C, 3.2), atores: [dv({ pos: DAVI_C, rotY: 0.5, expr: "desconfiada" })] };
  return { local: "cozinha", cam: k === 57 ? rosto(DAVI_C, 3.2) : rosto(MAE_C, 3.8, 0.2),
    atores: [{ quem: "mae", pos: MAE_C, expr: "feliz", bracoD: [-2.2, 0.5] }, dv({ pos: DAVI_C, rotY: 0.5, expr: k === 57 ? "choque" : "desconfiada" })] };
};

const TREMORES: [number, number, number][] = [[S[1], 0.5, 0.12], [APERTOU, 0.4, 0.1], [METADE, 0.3, 0.12], [VOANDO, 0.4, 0.1], [EXPLODIU - 0.4, 0.5, 0.15],
  [CINQ, 0.4, 0.1], [ZERO, 0.3, 0.08], [SOL, 0.4, 0.1], [S[44], 0.6, 0.12], [SOME, 0.4, 0.1], [SOPA, 0.4, 0.12]];

const Cena3D: React.FC = () => {
  const { t } = useT();
  const k = cenaDe(t);
  const e = estado(Math.min(t, LONGO01_DUR - 0.01));
  const tr = soma([0, 0, 0], ...TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp)));
  const falando = (q: string) => QUEM[k] === q && t < FIM(k);
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} />
      <ambientLight intensity={e.local === "noite" || e.ceu === "escuro" ? 0.35 : e.ceu === "vermelho" ? 0.6 : 0.85} color={e.ceu === "vermelho" ? "#ffb0a0" : "#ffffff"} />
      <directionalLight position={[6, 12, 8]} intensity={e.local === "noite" || e.ceu === "escuro" ? 0.4 : 1.1} castShadow shadow-mapSize={[1024, 1024]} />
      {e.local === "noite" && <pointLight position={[SOFA_D[0], 3, SOFA_D[2] + 1.6]} intensity={14} distance={6} color="#9fe2ff" />}
      {e.local === "quarto" && <Quarto3D />}
      {(e.local === "sala" || e.local === "noite") && <Sala3D />}
      {e.local === "cozinha" && <Cozinha3D t={t} pratos={4} />}
      {e.local === "rua" && <Mundo3D t={e.ceu === "escuro" ? 0 : t} />}
      {e.local === "escola" && <SalaAula3D />}
      {e.local === "obby" && <Jogo3D t={t} />}
      <Atores atores={e.atores} t={t} falando={falando} />
      {e.objs}
    </>
  );
};

// ── camada 2D ────────────────────────────────────────────────────────────
const contorno = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${COR.linha}`, paintOrder: "stroke fill" });
const popIn = (t: number, t0: number, fps: number) => Math.min(1, mola(t, t0, fps, 9, 240));

/** Céu vermelho / escuro e a madrugada (véu por cima do 3D). */
const Veu: React.FC = () => {
  const { t } = useT();
  const e = estado(Math.min(t, LONGO01_DUR - 0.01));
  if (e.ceu === "vermelho") return <AbsoluteFill style={{ background: `rgba(220,30,40,${0.16 + 0.06 * Math.sin(t * 6)})`, pointerEvents: "none" }} />;
  if (e.ceu === "escuro" || e.local === "noite") return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 40% 55%, rgba(10,15,60,0.05) 20%, rgba(10,15,60,0.7) 100%)" }} />;
  return null;
};

/** Título de abertura. */
const Abertura: React.FC = () => {
  const { t, fps } = useT();
  if (t >= S[1] - 0.1) return null;
  const p = popIn(t, 0.2, fps);
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 60 }}>
      <div style={{ transform: `scale(${0.4 + 0.6 * p}) rotate(-2deg)`, textAlign: "center", fontFamily: "Poppins", fontWeight: 900, lineHeight: 1.05 }}>
        <div style={{ fontSize: 90, color: "#ffffff", ...contorno(18) }}>E SE O MUNDO INTEIRO</div>
        <div style={{ fontSize: 130, color: COR.amarelo, ...contorno(22) }}>VIRASSE ROBLOX? 😱</div>
      </div>
    </AbsoluteFill>
  );
};

/** Selo "DIA N" fixo no canto + vinheta grande na 1ª fala de cada dia. */
const Dia: React.FC = () => {
  const { t, fps } = useT();
  const k = cenaDe(t);
  const d = diaDe(k);
  if (!d || k > 52) return null;
  const inicio = DIAS.find(([kk]) => kk === k);
  const grande = inicio && t < S[k] + 1.8 ? popIn(t, S[k], fps) * (1 - lin(t, S[k] + 1.4, S[k] + 1.8)) : 0;
  return (
    <>
      <div style={{ position: "absolute", right: 40, top: 30, ...cartao, border: `6px solid ${COR.linha}`, padding: "6px 24px", fontSize: 44, background: "#241c46", color: COR.amarelo }}>📅 DIA {d}</div>
      {grande > 0 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 200 }}>
          <div style={{ transform: `scale(${grande}) rotate(-4deg)`, fontFamily: "Poppins", fontWeight: 900, fontSize: 220, color: COR.amarelo, ...contorno(28), textShadow: `0 18px 0 ${COR.roxo}` }}>DIA {d}</div>
        </AbsoluteFill>
      )}
    </>
  );
};

/** Barra de vida + nome do Davi (dias 1–3) e ◈ moeda (dia 4). */
const Hud: React.FC = () => {
  const { t, fps } = useT();
  const k = cenaDe(t);
  const r = robux(t);
  if (r) {
    return (
      <div style={{ position: "absolute", left: 40, top: 30, ...cartao, border: `6px solid ${COR.linha}`, padding: "6px 26px", fontSize: 50, background: "#1b1b24", color: "#ffffff" }}>
        <span style={{ color: COR.amarelo }}>◈ {r.v.toLocaleString("pt-BR")}</span> <span style={{ fontSize: 34, opacity: 0.8 }}>{r.quem}</span>
      </div>
    );
  }
  if (k < 6 || k > 28) return null;
  const v = vidaDavi(t);
  const cor = v > 60 ? "#5ad35a" : COR.amarelo;
  const nome = t >= NOME7 - 0.1 ? popIn(t, NOME7 - 0.1, fps) : 0;
  return (
    <div style={{ position: "absolute", left: 40, top: 30, display: "flex", gap: 14, alignItems: "center" }}>
      <div style={{ ...cartao, border: `6px solid ${COR.linha}`, padding: "8px 18px", background: "#1b1b24", color: "#ffffff", display: "flex", gap: 12, alignItems: "center", fontSize: 36 }}>
        ❤️<div style={{ width: 260, height: 28, background: "#3a3a48", borderRadius: 10, overflow: "hidden", border: "4px solid #000" }}><div style={{ width: `${v}%`, height: "100%", background: cor }} /></div>
      </div>
      {nome > 0 && <div style={{ ...cartao, border: `6px solid ${COR.linha}`, padding: "6px 20px", fontSize: 36, transform: `scale(${nome})`, background: "#ffffff" }}>👤 Davi_Noob_2014</div>}
    </div>
  );
};

/** Barra de inventário (hotbar) com a escova lendária (fala 9). */
const Hotbar: React.FC = () => {
  const { t, fps } = useT();
  if (cenaDe(t) !== 9) return null;
  const p = popIn(t, S[9] + 0.8, fps);
  const lend = t >= LENDARIO - 0.1;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center", gap: 10, transform: `scale(${0.5 + 0.5 * p})` }}>
      {["🪥", "", "", "", "", ""].map((x, i) => (
        <div key={i} style={{ width: 96, height: 96, borderRadius: 14, background: "#1b1b24cc", border: `6px solid ${i === 0 ? (lend ? COR.amarelo : "#ffffff") : "#555"}`, display: "flex", alignItems: "center",
          justifyContent: "center", fontSize: 60, boxShadow: i === 0 && lend ? `0 0 ${30 + 10 * Math.sin(t * 8)}px ${COR.amarelo}` : "none" }}>{x}</div>
      ))}
    </div>
  );
};

/** Pop-up do tablet (falas 4–5). */
const Popup: React.FC = () => {
  const { t, fps } = useT();
  const k = cenaDe(t);
  if (k !== 4 && k !== 5) return null;
  const p = popIn(t, S[4] + 0.3, fps);
  const aperta = k === 5 && t >= APERTOU - 0.1;
  const botao = t >= SIM4 - 0.1;
  return (
    <div style={{ position: "absolute", left: 460, right: 460, top: 170, transform: `scale(${0.4 + 0.6 * p})` }}>
      <div style={{ ...cartao, padding: "24px 34px", textAlign: "center", background: "#f4f6fb" }}>
        <div style={{ fontSize: 30, color: "#7a8290", textAlign: "left" }}>⚠️ AVISO DO SISTEMA</div>
        <div style={{ fontSize: 56, margin: "14px 0 20px" }}>Transformar o mundo em jogo?</div>
        {botao && <span style={{ ...cartao, display: "inline-block", padding: "10px 40px", fontSize: 52, background: aperta ? "#2f9b2f" : "#5ad35a", color: "#ffffff",
          transform: `scale(${aperta ? 0.9 : 1 + 0.04 * Math.sin(t * 8)})` }}>✅ SIM, POR FAVOR</span>}
      </div>
    </div>
  );
};

/** Balão de chat em cima da mãe (falas 11–13 e 55–56). */
const Chat: React.FC = () => {
  const { t, fps } = useT();
  const k = cenaDe(t);
  const txt = k === 11 || k === 12 || k === 55 || k === 56 ? "Café da manhã pronto, filho!" : k === 13 ? "vem logo q o pão ta esfriano!!" : null;
  if (!txt) return null;
  const s = k === 12 ? S[11] : k === 56 ? S[55] : S[k];
  const p = popIn(t, s, fps);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", transform: `scale(${0.4 + 0.6 * p})` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "12px 34px", fontSize: 54, borderRadius: 40 }}>
        💬 <span style={{ color: "#ff5fa2" }}>Mãe:</span> {k === 13 ? <><span>vem logo q o pão ta </span><span style={{ textDecoration: "underline wavy #e0364f" }}>esfriano</span>!!</> : txt}
      </span>
    </div>
  );
};

/** Cartão de missão (fala 23), placa de preços (30), loja (34), senha (51–52), comenta (56), notificação (57). */
const Cartoes: React.FC = () => {
  const { t, fps } = useT();
  const k = cenaDe(t);
  const caixa = (s: number, filhos: React.ReactNode, top = 150, bg = "#ffffff") => (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", transform: `scale(${0.4 + 0.6 * popIn(t, s, fps)})` }}>
      <div style={{ ...cartao, padding: "18px 40px", background: bg, textAlign: "center" }}>{filhos}</div>
    </div>
  );
  if (k === 23) return caixa(S[23] + 0.2, <><div style={{ fontSize: 40, color: "#7a8290" }}>📜 NOVA MISSÃO</div><div style={{ fontSize: 62 }}>Arrumar o quarto</div>
    {t >= S[23] + 2.2 && <div style={{ fontSize: 44, color: "#e0364f" }}>Recompensa: nenhuma 😐</div>}</>);
  if (k === 30) return caixa(S[30] + 0.3, <><div style={{ fontSize: 40, color: "#7a8290" }}>🥟 BARRACA DO PASTEL</div>
    <div style={{ fontSize: 54 }}>Pastel ........ <span style={{ color: "#2f9b2f" }}>◈ 50</span></div>
    {t >= DUZ - 1.2 && <div style={{ fontSize: 54 }}>Borda recheada .. <span style={{ color: "#e0364f" }}>◈ 200</span></div>}</>, 150, "#fff6d6");
  if (k === 34) return caixa(S[34] + 0.4, <><div style={{ fontSize: 40, color: "#7a8290" }}>🛍️ LOJA DO AVATAR</div>
    <div style={{ fontSize: 50 }}>{t >= CABELO ? "💇 cabelo ✅ " : ""}{t >= OUTRO34 ? "💇 outro ✅ " : ""}{t >= ASAS ? "🪽 asas ✅" : ""}</div></>);
  if (k === 51 || k === 52) {
    const tent = [[ANIV, "aniversário"], [CACHORRO, "rex"], [UM51, "123456"]] as const;
    const atual = k === 52 && t >= SOPA - 0.1 ? "sopa" : [...tent].reverse().find(([a]) => t >= a - 0.1)?.[1] ?? "";
    const ok = atual === "sopa";
    return caixa(S[51] + 0.2, <><div style={{ fontSize: 40, color: "#7a8290" }}>🔒 DIGITE A SENHA PARA SAIR</div>
      <div style={{ fontSize: 70, marginTop: 8, padding: "6px 30px", border: `6px solid ${ok ? "#2f9b2f" : "#e0364f"}`, borderRadius: 18, minWidth: 520 }}>{atual || "▍"} {atual ? (ok ? "✅" : "❌") : ""}</div></>);
  }
  if (k === 56 && t >= S[56] + 2.2) return caixa(S[56] + 2.2, <><div style={{ fontSize: 60 }}>💬 COMENTA:</div><div style={{ fontSize: 110, background: COR.amarelo, borderRadius: 20, padding: "0 30px" }}>SENHA 🔒</div></>, 140);
  if (k === 57) return caixa(S[57] + 2.0, <div style={{ fontSize: 60 }}>🔔 1 NOVA NOTIFICAÇÃO…</div>, 150, "#ffe9a8");
  return null;
};

/** Contagem do servidor (falas 1–2 e dia 7). */
const Contagem: React.FC = () => {
  const { t, fps } = useT();
  const n = contagem(t);
  if (n === null) return null;
  const k = cenaDe(t);
  const p = popIn(t, k <= 2 ? S[1] : S[44], fps);
  const perto = k >= 51 || (k <= 2);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: k >= 51 ? 520 : 150, textAlign: "center", transform: `scale(${0.4 + 0.6 * p})` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "10px 40px", fontSize: perto ? 64 : 52, background: "#1b1b24", color: "#ffffff", border: "8px solid #e0364f" }}>
        ⚠️ SERVIDOR DESLIGA EM <span style={{ color: "#ff4d5e", fontSize: perto ? 96 : 76 }}>{n}s</span>
      </span>
    </div>
  );
};

const BANNERS: Banner[] = [
  { t0: MEIA - 0.2, t1: S[7], txt: "🎁 RECOMPENSA DIÁRIA: 1 MEIA 🧦", y: 150, tam: 70, cor: "#ffffff" },
  { t0: LENDARIO - 0.1, t1: S[10], txt: "✨ ITEM LENDÁRIO ✨", y: 150, tam: 90 },
  { t0: METADE, t1: S[11], txt: "💔 −50 DE VIDA", y: 150, tam: 90, cor: COR.vermelho },
  { t0: VOANDO - 0.3, t1: S[17], txt: "🚀 ASSENTO EJETOR", y: 150, tam: 90 },
  { t0: S[17] + 1.0, t1: S[18], txt: "REGRA 1: PULO x5", y: 150, tam: 96, cor: "#5ad35a" },
  { t0: S[19] + 0.2, t1: S[20], txt: "REGRA 2: VERMELHO = LAVA 🔥", y: 150, tam: 84, cor: COR.vermelho },
  { t0: S[21] + 0.2, t1: S[22], txt: "REGRA 3: RESPAWN NA CAMA 🛡️", y: 150, tam: 84, cor: "#7fd3ff" },
  { t0: S[22] + 0.2, t1: S[23], txt: "REGRA 4: MÃE MANDOU = MISSÃO", y: 150, tam: 84 },
  { t0: S[25], t1: S[26], txt: "🔁 “Abram a apostila”", y: 150, tam: 90, cor: "#ffffff" },
  { t0: S[26] + 0.5, t1: CINQ, txt: "📐 PROVA = PERCURSO", y: 150, tam: 90 },
  { t0: CINQ, t1: S[28], txt: "❌ 6 × 9 = 54", y: 150, tam: 110, cor: COR.vermelho },
  { t0: SEM28 - 0.1, t1: S[29], txt: "🛡️ MODO SEM DANO", y: 150, tam: 96, cor: "#7fd3ff" },
  { t0: S[33] + 0.3, t1: S[34], txt: "👵 ECONOMIZA DESDE 1980", y: 150, tam: 84 },
  { t0: S[35] + 0.3, t1: S[36], txt: "🏷️ TAVA NA PROMOÇÃO", y: 150, tam: 90, cor: COR.rosa },
  { t0: S[36] + 0.3, t1: S[37], txt: "📶 PING 999", y: 150, tam: 100, cor: COR.vermelho },
  { t0: SOL - 0.05, t1: S[40], txt: "🌑 …ops", y: 150, tam: 110, cor: "#ffffff" },
  { t0: S[41] + 0.3, t1: S[42], txt: "🖱️ ALGUÉM TÁ JOGANDO", y: 150, tam: 90, cor: "#ffffff" },
  { t0: S[48] + 0.3, t1: S[49], txt: "🖱️ O CURSOR ERA A VÓ", y: 300, tam: 96 },
  { t0: S[53] + 0.4, t1: S[54], txt: "🌱 TUDO NORMAL", y: 150, tam: 96, cor: "#5ad35a" },
];

const comOverlay = (x: number) => {
  const k = cenaDe(x);
  return BANNERS.some((b) => x >= b.t0 - 0.3 && x <= b.t1) || [0, 4, 5, 9, 11, 12, 13, 23, 30, 34, 51, 52, 55, 56, 57].includes(k) || DIAS.some(([kk]) => kk === k && x < S[kk] + 1.9);
};
const CHAVES = chavesAuto(F).filter((c, i) => i % 2 === 0 && !comOverlay(c.t)).map((c) => ({ ...c, dur: 1.4 }));

type Som = { t: number; s: string; v: number };
const SONS: Som[] = [
  { t: 0.2, s: "whoosh", v: 0.4 }, { t: S[1], s: "alarme", v: 0.35 }, { t: S[2], s: "grave", v: 0.4 }, { t: S[4] + 0.3, s: "pop", v: 0.45 }, { t: APERTOU, s: "tecla", v: 0.5 },
  { t: APERTOU + 0.3, s: "impacto", v: 0.5 }, ...DIAS.map(([kk]) => ({ t: S[kk], s: "campainha", v: 0.35 })),
  { t: MEIA, s: "plim", v: 0.45 }, { t: NOME7, s: "pop", v: 0.4 }, { t: LENDARIO, s: "aura", v: 0.45 }, { t: METADE, s: "impacto", v: 0.5 }, { t: METADE + 0.1, s: "erro", v: 0.4 },
  { t: S[11], s: "pop", v: 0.35 }, { t: S[13], s: "pop", v: 0.35 }, { t: VOANDO - 0.3, s: "whoosh", v: 0.5 },
  { t: TELHADO, s: "piu", v: 0.35 }, { t: ANTENA, s: "piu", v: 0.35 }, { t: EXPLODIU - 0.4, s: "impacto", v: 0.6 }, { t: VOLTA21, s: "aura", v: 0.4 },
  { t: S[23] + 0.2, s: "plim", v: 0.4 }, { t: CINQ, s: "erro", v: 0.5 }, { t: CINQ + 0.3, s: "whoosh", v: 0.4 }, { t: SEM28, s: "plim", v: 0.4 },
  { t: SETE, s: "grilo", v: 0.4 }, { t: DUZ, s: "contagem", v: 0.35 }, { t: ZERO, s: "erro", v: 0.45 }, { t: TRINTA, s: "plim", v: 0.5 }, { t: TRINTA + 0.2, s: "aura", v: 0.4 },
  { t: CABELO, s: "pop", v: 0.4 }, { t: OUTRO34, s: "pop", v: 0.4 }, { t: ASAS, s: "aura", v: 0.45 }, { t: PASSARINHO, s: "risco", v: 0.35 }, { t: VIZINHO, s: "risco", v: 0.35 },
  { t: SOL, s: "grave", v: 0.5 }, { t: ARRASTA, s: "whoosh", v: 0.45 }, { t: ROSA, s: "pop", v: 0.4 }, { t: ESCORREGA, s: "pop", v: 0.4 },
  { t: S[44], s: "alarme", v: 0.4 }, { t: SOME, s: "whoosh", v: 0.45 }, { t: S[48] + 0.3, s: "impacto", v: 0.45 },
  { t: ANIV, s: "erro", v: 0.4 }, { t: CACHORRO, s: "erro", v: 0.4 }, { t: UM51, s: "erro", v: 0.4 }, { t: SOPA, s: "plim", v: 0.6 }, { t: SOPA + 0.2, s: "aura", v: 0.5 },
  { t: S[55], s: "pop", v: 0.4 }, { t: S[56] + 2.2, s: "pop", v: 0.45 }, { t: S[57] + 2.0, s: "campainha", v: 0.5 },
];

export const ImaginaSoLongo01: React.FC = () => {
  const { t } = useT();
  const e = estado(Math.min(t, LONGO01_DUR - 0.01));
  const fundo = e.local === "rua" || e.local === "obby" ? VIVO.ceu : "#2a1f3d";
  return (
    <AbsoluteFill style={{ background: fundo }}>
      <ThreeCanvas width={1920} height={1080} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      <Veu />
      <Hud />
      <Dia />
      <Abertura />
      <Popup />
      <Hotbar />
      <Chat />
      <Cartoes />
      <Contagem />
      {BANNERS.map((b, i) => <Faixa3D key={i} {...b} />)}
      <Chave3D chaves={CHAVES} y={560} tam={120} />
      <Flash picos={[APERTOU, EXPLODIU - 0.4, CINQ, SOL, SOPA]} />
      <Legenda169 fala={F} fim={LONGO01_DUR} quem={QUEM} />
      {C.map((c, i) => (
        <Sequence key={i} from={Math.round(S[i] * 30)} layout="none"><Audio src={staticFile(PASTA + c.audio)} playbackRate={VEL} /></Sequence>
      ))}
      <Sequence from={Math.round(S[1] * 30)} layout="none"><Audio src={staticFile("sfx/musica.wav")} volume={0.06} loop /></Sequence>
      {SONS.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.t * 30))} layout="none"><Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.v} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};

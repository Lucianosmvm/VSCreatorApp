import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tlBruto from "../../public/videos/imagina-so-42-infinito-do-gojo-na-vida-r-mxgehod6/timeline.json";
import { COR, mola, useT } from "./Bloco";
import { Boneco3D, Brilhos, Caixa, Camera, Chinelo3D, type Expr, VIVO, closeRosto, tremor } from "./Bloco3D";
import { Bola3D, Mesa3D, Nota3D, Pizza3D, Relogio3D } from "./Objetos3D";
import { SalaAula3D } from "./EscolaInterior3D";
import { CapaTitulo, Estouro2D, LuzVivo, QuartoVivo3D } from "./KitVivo";
import { Chave3D, Legenda3D, Marca3D, chavesAuto, montarFala } from "./Camada2D";

// Imagina Só #42 — "E se você tivesse o INFINITO do Gojo na vida real?" (09/12/2026). Primeiro no formato
// "Quase Possível" (docs/imagina-so-modelo-quase-possivel.md): Short longo ~2:25, abre no clímax, "uma semana antes",
// rival + apelido + aposta, origem absurda (venda do Paraguai do tio), testes, treino, revanche, apelido troca de dono,
// rodapé "Pena que…" + pergunta. Nome do anime SÓ na fala/título: o poder é uma bolha azul genérica (nada de personagem,
// venda ou cabelo do anime desenhados). Tudo que vem na sua direção para na borda da bolha.

const PASTA = "videos/imagina-so-42-infinito-do-gojo-na-vida-r-mxgehod6/";
type CenaD = { inicio: number; dur: number; audio: string; quem: string; palavras: { w: string; t: number }[] };
const CENAS = (tlBruto as unknown as { cenas: CenaD[] }).cenas;
const longa = (w: string) => w.replace(/[^a-zA-Zà-ú]/g, "").length > 7;
const tl = { cenas: CENAS.map((c) => { const u = c.palavras[c.palavras.length - 1]; return { ...c, dur: Math.min(c.dur, u.t + (longa(u.w) ? 0.75 : 0.55)) }; }) };
const F = montarFala(tl, { vel: 1.1, inicio: 0.3 });
const { S, W } = F;
const PI = Math.PI;
const QUEM = CENAS.map((c) => c.quem);
const N = CENAS.length;

type V3 = [number, number, number];
type Tipo = "mae" | "filho" | "pai" | "avo";
type Ator = {
  tipo: Tipo; pos: V3; rotY?: number; expr?: Expr; bracoE?: [number, number]; bracoD?: [number, number]; pernaE?: number; pernaD?: number;
  boca?: number; suor?: number; lagrimas?: number; amassa?: V3; social?: boolean; camisaCor?: string; calcaCor?: string; esc?: number; oculos?: boolean; inclina?: number;
};
type Plano = { pos: V3; alvo: V3; fov?: number };
type Estado = { set: "quadra" | "casa" | "escola" | "banho"; cam: Plano; atores: Ator[]; objs?: React.ReactNode; bolha?: { c: V3; r: number }; noite?: number };

// ── marcos ───────────────────────────────────────────────────────────────
const FIM = S[N - 1] + tl.cenas[N - 1].dur / F.vel + 0.6;
export const INFINITO_DUR = FIM;
const PARA0 = W(0, "para"), CENTO0 = W(0, "cento"), GOJO = W(0, "gojo");
const CINQ1 = W(1, "cinquenta");
const SEMANA = W(2, "semana"), RECUO = W(2, "recuo");
const SETE3 = W(3, "sete"), PENEIRA3 = W(3, "peneira");
const TIA = W(4, "tia");
const DESAFIA = W(5, "desafia"), CINQ5 = W(5, "cinquenta"), ACEITA = W(5, "aceita");
const DOIS6 = W(6, "dois");
const TIO7 = W(7, "tio"), VENDA7 = W(7, "venda");
const ESQUINA = W(9, "esquina"), DORME = W(9, "dorme");
const CAI10 = W(10, "cai"), PARA10 = W(10, "para"), AZUL = W(10, "azul");
const VERSAO = W(11, "versao");
const TESTES = W(12, "testes"), CHINELO12 = W(12, "chinelo"), NUNCA = W(12, "nunca");
const ABRACO14 = W(14, "abraco"), AR14 = W(14, "ar");
const GARFO = W(16, "garfo"), COMIDA = W(16, "comida");
const FOME = W(17, "fome"), TREINA = W(17, "treina");
const LIGA18 = W(18, "liga"), DESLIGA18 = W(18, "desliga"), PIZZA = W(18, "pizza"), CHINELO18 = W(18, "chinelo"), BOLINHA = W(18, "bolinha"), BALA = W(18, "bala");
const AGUA = W(19, "agua"), SEQUINHO = W(19, "sequinho");
const TRES20 = W(20, "tres");
const SABADO = W(21, "sabado"), PENEIRA21 = W(21, "peneira");
const CHUTA22 = W(22, "chuta"), CENTO22 = W(22, "cento"), LIGA22 = W(22, "liga");
const JUIZ = W(23, "juiz"), CAIO23 = W(23, "caio");
const CHUTA24 = W(24, "chuta"), NOVO24A = W(24, "novo"), NOVO24B = W(24, "novo", 1), SETE24 = W(24, "sete");
const DESLIGA25 = W(25, "desliga"), CAEM = W(25, "caem"), MANDA = W(25, "manda"), DELE = W(25, "dele");
const ZERO26 = W(26, "zero"), DONO = W(26, "dono"), PENEIRA26 = W(26, "peneira");
const PAGA = W(27, "paga"), LIGADO = W(27, "ligado"), NOTA27 = W(27, "nota"), VENTO = W(27, "vento");
const COMENTA = W(28, "comenta");

const ease = Easing.out(Easing.cubic);
const lin = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const prog = (t: number, a: number, b: number) => ease(lin(t, a, b));
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const dist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);
const fimFala = (k: number) => { const p = tl.cenas[k].palavras; return S[k] + (p[p.length - 1].t + 0.35) / F.vel; };
const boca = (quem: string) => (t: number) => { const k = cenaDe(t); return QUEM[k] === quem && t < fimFala(k) ? 0.55 + 0.45 * Math.abs(Math.sin(t * 16)) : 0; };
const bocaMae = boca("mae"), bocaAvo = boca("avo"), bocaTio = boca("tio");

// ── bolha (o "Infinito") ─────────────────────────────────────────────────
const LIGADA: [number, number][] = [
  [PARA0 - 0.15, S[2] - 0.05], [PARA10 - 0.15, TREINA - 0.05], [LIGA18, DESLIGA18], [PIZZA - 0.3, S[20] - 0.05],
  [LIGA22, DESLIGA25], [S[27], FIM + 1],
];
const bolhaForca = (t: number) => Math.max(0, ...LIGADA.map(([a, b]) => Math.min(lin(t, a, a + 0.25), 1 - lin(t, b, b + 0.2))));
const R = 1.95;
const centroDe = (p: V3): V3 => [p[0], 1.7, p[2]];

/** objeto que vem de A em direção a B; se a bolha está ligada, para na borda dela */
const vem = (A: V3, B: V3, p: number, c: V3, ligada: boolean): V3 => {
  const P = lerp3(A, B, p);
  if (!ligada || dist(P, c) >= R || dist(A, c) < R) return P;
  let lo = 0, hi = p;
  for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (dist(lerp3(A, B, m), c) >= R) lo = m; else hi = m; }
  return lerp3(A, B, lo);
};

// ── posições ─────────────────────────────────────────────────────────────
const GOL: V3 = [0, 0, -3.6];          // você no gol
const CAIO: V3 = [0.3, 0, 1.8];        // Caio Canhão, de frente pra você
const PE_CAIO: V3 = [0.3, 0.45, 1.2];
const CARA_GOL: V3 = [0, 2.5, -3.6];
const KC: V3 = [-0.6, 0, 0.6];         // você em casa
const CARA_KC: V3 = [KC[0], 2.5, KC[2]];
const MAE: V3 = [3.0, 0, -0.9];
const TIO: V3 = [2.4, 0, 0.4];
const CAIO_COR = "#e0364f";
const cima = { bracoE: [-2.9, -0.35] as [number, number], bracoD: [-2.9, 0.35] as [number, number] };
const frente = { bracoE: [-1.5, -0.15] as [number, number], bracoD: [-1.5, 0.15] as [number, number] };
const abraco = { bracoE: [-1.4, -0.7] as [number, number], bracoD: [-1.4, 0.7] as [number, number] };
const coca = { bracoD: [-2.7, 0.9] as [number, number] };
const correndo = (t: number) => ({ pernaE: Math.sin(t * 14) * 0.8, pernaD: -Math.sin(t * 14) * 0.8, bracoE: [Math.sin(t * 14) * 0.9, -0.2] as [number, number], bracoD: [-Math.sin(t * 14) * 0.9, 0.2] as [number, number] });
const chute = (t: number, t0: number) => ({ pernaD: t >= t0 - 0.25 && t < t0 + 0.3 ? -1.3 * Math.sin(lin(t, t0 - 0.25, t0 + 0.3) * PI) : 0 });
const TORCIDA = ["#ff8a3d", "#5ad35a", "#7b4bd6", "#2bb3a3", "#ffd23f", "#ff5fa2", "#3d7bd8"];
const torcida = (t: number, pula: boolean): Ator[] => TORCIDA.map((cor, i) => ({
  tipo: i % 3 === 2 ? "mae" : "filho", pos: [-5.4 + i * 1.8, 0.8 + (pula ? Math.abs(Math.sin(t * 9 + i)) * 0.5 : 0), -7.2], rotY: 0, expr: pula ? "choque" : "feliz",
  camisaCor: cor, esc: 0.85, ...(pula ? cima : {}),
}));
const caio = (extra: Partial<Ator> = {}): Ator => ({ tipo: "filho", pos: CAIO, rotY: PI, expr: "maniaca", camisaCor: CAIO_COR, esc: 1.08, ...extra });
const voce = (pos: V3, extra: Partial<Ator> = {}): Ator => ({ tipo: "filho", pos, rotY: 0, expr: "feliz", camisaCor: "#5ad35a", ...extra });

/** bola girando */
const bola = (p: V3, t: number, k = 0) => <Bola3D key={k} pos={p} rot={[t * 9 + k, t * 4, 0]} esc={0.9} />;
/** chutes em loop passando por você (2 e 3) */
const chutesPassando = (t: number, t0: number) => {
  const f = ((t - t0) / 0.9) % 1;
  const lado = Math.floor((t - t0) / 0.9) % 2 ? 1.4 : -1.4;
  return { p: [PE_CAIO[0] + (lado - PE_CAIO[0]) * f, 0.6 + Math.sin(f * PI) * 1.2, PE_CAIO[2] + (-4.9 - PE_CAIO[2]) * f] as V3, lado, f };
};

// ── estado ───────────────────────────────────────────────────────────────
const estado = (t: number): Estado => {
  const k = cenaDe(t);
  const ligada = bolhaForca(t) > 0.5;

  // abertura no clímax e revanche: a bola para no seu nariz
  if (k <= 1 || k === 23) {
    const t0 = k === 23 ? S[22] + 0.2 : 0.15;
    const cG = centroDe(GOL);
    const b = vem(PE_CAIO, CARA_GOL, prog(t, t0, k === 23 ? S[23] + 0.6 : PARA0 + 0.1), cG, true);
    return {
      set: "quadra",
      cam: k === 23 && t >= JUIZ - 0.2 ? { pos: [3.4, 3.4, 2.4], alvo: [0.6, 2.2, -2.4], fov: 50 } : { pos: [3.8, 3.6, 2.2], alvo: [0.5, 2.1, -2.4], fov: 50 },
      atores: [
        voce(GOL, { expr: t >= PARA0 + 0.3 || k === 23 ? "orgulhosa" : "choque", ...(t < PARA0 && k < 23 ? frente : {}) }),
        caio({ expr: k === 23 ? "estrabica" : "maniaca", ...(k === 23 && t >= CAIO23 ? coca : {}) }),
        ...(k === 23 ? [{ tipo: "pai" as Tipo, pos: [2.6, 0, -1.0] as V3, rotY: -1.2, expr: "estrabica" as Expr, camisaCor: "#222222", ...(t >= JUIZ ? coca : {}) }] : []),
        ...torcida(t, false),
      ],
      objs: bola(b, t < PARA0 ? t : PARA0),
      bolha: { c: cG, r: R },
    };
  }

  // uma semana antes: tudo entra (2) e o Caio faz sete (3)
  if (k === 2 || k === 3) {
    const c = chutesPassando(t, S[2]);
    const pulo = c.lado * 0.4 * Math.sin(c.f * PI);
    return {
      set: "quadra",
      cam: { pos: [4.6, 4.2, 4.6], alvo: [0, 1.6, -2.0], fov: 50 },
      atores: [
        voce([GOL[0] + pulo * 2, 0, GOL[2]], { expr: k === 3 && t >= PENEIRA3 ? "chorando" : "choque", lagrimas: k === 3 && t >= PENEIRA3 ? 1 : 0, ...frente }),
        caio({ expr: t >= PENEIRA3 ? "maniaca" : "orgulhosa", ...chute(t, S[2] + Math.ceil((t - S[2]) / 0.9) * 0.9 - 0.9 + 0.01) }),
        ...torcida(t, false),
      ],
      objs: bola(c.p, t),
    };
  }

  // escola: todo mundo te chama de Peneira (4) e o desafio (5) e a carteira vazia (6)
  if (k >= 4 && k <= 6) {
    if (k === 4) {
      const cols = [[-2.6, 1.4], [2.6, 1.4], [-1.8, -1.0], [1.8, -1.0]];
      return {
        set: "escola",
        cam: { pos: [0.4, 3.8, 8.4], alvo: [0, 2.0, -0.4], fov: 50 },
        atores: [
          voce([0, 0, 0.4], { expr: "chorando", lagrimas: 1 }),
          ...cols.map(([x, z], i): Ator => ({ tipo: "filho", pos: [x, 0, z], rotY: Math.atan2(-x, 0.4 - z), expr: "maniaca", camisaCor: TORCIDA[i], esc: 0.92, bracoD: [-1.5, 0.1] })),
          ...(t >= TIA - 0.2 ? [{ tipo: "mae" as Tipo, pos: [3.6, 0, 0.2] as V3, rotY: -1.3, expr: "maniaca" as Expr, camisaCor: "#ffffff", bracoD: [-1.5, 0.1] as [number, number] }] : []),
        ],
      };
    }
    if (k === 5) {
      const aperto = t >= ACEITA - 0.2;
      return {
        set: "escola",
        cam: { pos: [0, 3.4, 6.6], alvo: [0, 2.2, 0.4], fov: 50 },
        atores: [
          voce([-1.0, 0, 0.4], { rotY: PI / 2, expr: "furiosa", ...(t >= DESAFIA - 0.1 ? { bracoD: [-1.5, -0.1] as [number, number] } : {}) }),
          { tipo: "filho", pos: [1.0, 0, 0.4], rotY: -PI / 2, expr: aperto ? "maniaca" : "desconfiada", camisaCor: CAIO_COR, esc: 1.08, ...(aperto ? { bracoD: [-1.5, 0.1] as [number, number] } : {}) },
        ],
      };
    }
    return {
      set: "escola",
      cam: closeRosto([0, 0, 0.4], { dist: 3.8, alto: -0.4 }),
      atores: [voce([0, 0, 0.4], { expr: t >= DOIS6 ? "chorando" : "choque", suor: 1, lagrimas: t >= DOIS6 + 0.6 ? 1 : 0 })],
    };
  }

  // o tio, a venda e a madrugada (7–11)
  if (k >= 7 && k <= 11) {
    const venda = k >= 9;
    const cK = centroDe(KC);
    const noite = k === 10 ? 1 - prog(t, AZUL - 0.4, AZUL + 0.3) * 0.6 : k === 9 && t >= DORME ? prog(t, DORME, DORME + 0.5) : k === 11 ? 0.4 : 0;
    const relA: V3 = [KC[0] + 1.6, 4.3, KC[2] + 0.4];
    const rel = k === 10 ? (t < CAI10 ? relA : vem(relA, CARA_KC, prog(t, CAI10, PARA10 + 0.1), cK, true)) : relA;
    const tioA = k === 7 ? lerp3([6.5, 0, 0.4], TIO, prog(t, S[7], TIO7 + 0.4)) : TIO;
    return {
      set: "casa",
      cam: k === 8 ? closeRosto(TIO, { rotY: -0.9, dist: 3.6, alto: -0.4 }) : k === 7 ? { pos: [1.2, 3.4, 8.2], alvo: [0.9, 2.3, 0], fov: 50 }
        : k === 9 ? closeRosto(KC, { dist: 3.8, alto: -0.4, lado: 0.2 }) : { pos: [1.8, 3.4, 6.4], alvo: [KC[0] + 0.6, 2.6, KC[2]], fov: 50 },
      atores: [
        voce(KC, { rotY: k <= 8 ? 0.7 : 0, expr: k === 10 ? (t >= PARA10 ? "choque" : "sono") : k === 11 ? "orgulhosa" : k === 9 ? "desconfiada" : "feliz" }),
        ...(k <= 8 ? [{ tipo: "pai" as Tipo, pos: tioA, rotY: -0.9, expr: "orgulhosa" as Expr, oculos: true, camisaCor: "#e0a020", calcaCor: "#5b6070", boca: bocaTio(t),
          ...(t >= VENDA7 - 0.2 ? { bracoD: [-1.6, 0.2] as [number, number] } : k === 7 ? correndo(t) : {}) }] : []),
      ],
      objs: <>
        {k === 7 && t >= VENDA7 - 0.2 && <Caixa p={[tioA[0] - 0.95, 1.95, tioA[2] + 0.75]} s={[0.9, 0.3, 0.08]} cor="#1c1c28" rot={[0, -0.9, 0]} />}
        {venda && <Caixa p={[KC[0], k === 11 ? 3.15 : 2.62, KC[2]]} s={[1.26, 0.3, 1.26]} cor="#1c1c28" contorno={0.03} />}
        {k >= 10 && <><Caixa p={[KC[0] + 1.6, 3.9, KC[2] + 0.2]} s={[1.6, 0.15, 0.8]} cor="#a86e45" contorno={0.03} /><Relogio3D pos={rel} esc={0.7} h={3.2} /></>}
        {k === 11 && <Brilhos t={t} pos={[KC[0], 2.4, KC[2]]} raio={2.1} cor="#8fd3ff" />}
      </>,
      bolha: { c: cK, r: R },
      noite,
    };
  }

  // testes em casa: chinelo (12–13), vó (14–15), almoço (16–17)
  if (k >= 12 && k <= 17) {
    const cK = centroDe(KC);
    if (k <= 13) {
      const A: V3 = [MAE[0] - 0.6, 2.7, MAE[2] + 0.5];
      const p = k === 12 ? (t < CHINELO12 ? 0 : 1 - Math.pow(1 - lin(t, CHINELO12, NUNCA + 0.3), 3)) : 1;
      const ch = vem(A, CARA_KC, p, cK, true);
      return {
        set: "casa",
        cam: k === 13 ? closeRosto(MAE, { rotY: -0.7, dist: 3.8, alto: -0.4 }) : { pos: [1.4, 3.4, 7.6], alvo: [1.0, 2.3, 0], fov: 50 },
        atores: [
          voce(KC, { rotY: 0.7, expr: t >= NUNCA ? "orgulhosa" : "choque" }),
          { tipo: "mae", pos: MAE, rotY: -0.7, expr: "furiosa", boca: bocaMae(t), bracoD: k === 12 && t >= CHINELO12 ? [-1.4, 0.4] : [-2.6, 0.5] },
        ],
        objs: <Chinelo3D pos={ch} rot={[0, -0.9, (p >= 1 ? 0 : t * 4)]} esc={1.2} />,
        bolha: { c: cK, r: R },
      };
    }
    if (k <= 15) {
      const ate = KC[0] + R + 0.65;
      const vx = k === 14 ? Math.max(ate, 4.5 - prog(t, S[14], ABRACO14 + 0.6) * 4) : ate;
      return {
        set: "casa",
        cam: k === 15 ? closeRosto([vx, 0, KC[2]], { rotY: -PI / 2 + 1.0, dist: 4.4, alto: -0.4 }) : { pos: [1.0, 3.4, 7.4], alvo: [0.8, 2.2, KC[2]], fov: 50 },
        atores: [
          voce(KC, { rotY: PI / 2 - 0.3, expr: "choque" }),
          { tipo: "avo", pos: [vx, 0, KC[2]], rotY: -PI / 2, expr: k === 15 ? "chorando" : t >= AR14 ? "tonta" : "apaixonada", boca: bocaAvo(t), lagrimas: k === 15 ? 1 : 0, ...abraco },
        ],
        bolha: { c: cK, r: R },
      };
    }
    // almoço
    const prato: V3 = [KC[0] + 2.4, 1.75, KC[2] + 0.3];
    const g = k === 16 ? vem(prato, CARA_KC, prog(t, GARFO - 0.2, COMIDA), cK, true) : prato;
    return {
      set: "casa",
      cam: k === 17 ? closeRosto(KC, { dist: 3.8, alto: -0.4, lado: 0.3 }) : { pos: [2.6, 3.4, 6.6], alvo: [KC[0] + 1.2, 2.2, KC[2]], fov: 50 },
      atores: [voce(KC, { rotY: k === 17 ? 0 : 0.9, expr: k === 17 ? (t >= TREINA ? "furiosa" : "chorando") : t >= COMIDA ? "chorando" : "feliz", suor: k === 17 ? 1 : 0, lagrimas: k === 17 && t < TREINA ? 1 : 0, ...(k === 17 && t >= TREINA ? cima : {}) })],
      objs: <>
        <Mesa3D pos={[KC[0] + 2.6, 0, KC[2] + 0.3]} esc={0.9} />
        <Caixa p={[KC[0] + 2.4, 1.62, KC[2] + 0.3]} s={[0.8, 0.06, 0.8]} cor="#ffffff" contorno={0.03} />
        <group position={g} rotation={[0, 0, 0.9]}><Caixa s={[0.08, 0.7, 0.08]} cor="#c9cfd8" contorno={0.02} /><Caixa p={[0, 0.38, 0]} s={[0.22, 0.12, 0.06]} cor="#f2c14e" contorno={0.02} /></group>
      </>,
      bolha: { c: cK, r: R },
    };
  }

  // treino: pizza entra, chinelo para, bolinha para, bala entra (18)
  if (k === 18) {
    const cK = centroDe(KC);
    const de: V3 = [KC[0] + 5, 2.6, KC[2] + 0.6];
    const passa = (t0: number, t1: number, entra: boolean) => (t < t0 || t > t1 + (entra ? 0 : 0.6) ? null : vem(de, CARA_KC, prog(t, t0, t0 + 0.7), cK, !entra));
    const pz = passa(PIZZA - 0.1, CHINELO18 - 0.3, true), ch = passa(CHINELO18 - 0.1, BOLINHA - 0.2, false), bo = passa(BOLINHA - 0.1, BALA - 0.2, false), ba = passa(BALA - 0.1, S[19], true);
    return {
      set: "casa",
      cam: { pos: [2.4, 3.3, 6.4], alvo: [KC[0] + 1.4, 2.4, KC[2]], fov: 50 },
      atores: [voce(KC, { rotY: 0.9, expr: t >= BALA + 0.4 ? "apaixonada" : t >= PIZZA + 0.6 && t < CHINELO18 ? "apaixonada" : "maniaca" })],
      objs: <>
        {pz && dist(pz, CARA_KC) > 0.5 && <Pizza3D pos={pz} esc={0.5} rot={[0.4, t * 3, 0]} />}
        {ch && <Chinelo3D pos={ch} rot={[0, -0.9, 0]} esc={1.1} />}
        {bo && <mesh position={bo}><sphereGeometry args={[0.28, 10, 8]} /><meshToonMaterial color="#ffffff" /></mesh>}
        {ba && dist(ba, CARA_KC) > 0.4 && <Caixa p={ba} s={[0.3, 0.3, 0.3]} cor="#ff5fa2" contorno={0.03} rot={[t * 5, t * 3, 0]} />}
      </>,
      bolha: { c: cK, r: R },
    };
  }

  // banho (19) e mãe sentindo o cheiro (20)
  if (k === 19 || k === 20) {
    const cK = centroDe(KC);
    const gotas: V3[] = [];
    if (k === 19) for (let i = 0; i < 26; i++) {
      const dx = ((i * 37) % 13) / 13 * 3.0 - 1.5, dz = ((i * 53) % 11) / 11 * 2.4 - 1.2;
      const y0 = 7 - (((t - S[19]) * 6 + i * 0.47) % 7);
      const h = R * R - dx * dx - (dz) * (dz);
      const topo = h > 0 && ligada ? cK[1] + Math.sqrt(h) : 0;
      gotas.push([KC[0] + dx, Math.max(y0, topo), KC[2] + dz]);
    }
    return {
      set: "banho",
      cam: k === 20 ? closeRosto(MAE, { rotY: -0.7, dist: 3.8, alto: -0.4 }) : { pos: [0.8, 3.8, 7.6], alvo: [KC[0] + 0.4, 2.6, KC[2]], fov: 50 },
      atores: [
        voce(KC, { rotY: k === 20 ? 0.7 : 0, expr: k === 20 ? "choque" : t >= SEQUINHO ? "orgulhosa" : "feliz" }),
        ...(k === 20 || t >= W(19, "percebe") - 0.3 ? [{ tipo: "mae" as Tipo, pos: MAE, rotY: -0.7, expr: "desconfiada" as Expr, boca: bocaMae(t), bracoD: [-2.3, -0.2] as [number, number], bracoE: [-0.4, -0.3] as [number, number] }] : []),
      ],
      objs: <>{gotas.map((g, i) => <Caixa key={i} p={g} s={[0.1, 0.28, 0.1]} cor="#5fc8ff" contorno={0} sombra={false} />)}
        <Caixa p={[KC[0], 7.2, KC[2]]} s={[0.8, 0.2, 0.8]} cor="#c9cfd8" contorno={0.03} /></>,
      bolha: { c: cK, r: R },
    };
  }

  // sábado: a revanche (21–22, 24–27)
  const cG = centroDe(GOL);
  if (k === 21 || k === 22) {
    const b = k === 22 && t >= CHUTA22 ? vem(PE_CAIO, CARA_GOL, prog(t, CHUTA22 + 0.1, LIGA22 + 0.5), cG, ligada) : PE_CAIO;
    return {
      set: "quadra",
      cam: k === 21 && t < W(21, "caio") ? { pos: [6, 5.2, 7], alvo: [0, 1.6, -2.2], fov: 50 } : { pos: [4.2, 3.8, 5.2], alvo: [0, 2.0, -2.4], fov: 50 },
      atores: [voce(GOL, { expr: k === 22 ? "furiosa" : "desconfiada", suor: k === 21 ? 1 : 0, ...frente }),
        caio({ ...(k === 22 ? chute(t, CHUTA22) : {}) }), ...torcida(t, k === 21 && t >= PENEIRA21 - 0.2)],
      objs: bola(b, t),
      bolha: { c: cG, r: R },
    };
  }
  if (k === 24 || k === 25) {
    const tiros = [CHUTA24, NOVO24A, NOVO24B, SETE24 - 0.6, SETE24 - 0.35, SETE24 - 0.1, SETE24 + 0.15];
    const caem = k === 25 && t >= DESLIGA25;
    const bolas = tiros.map((t0, i) => {
      const alvo: V3 = [-1.8 + i * 0.6, 2.0 + (i % 2) * 0.5, GOL[2]];
      if (k === 24) return t < t0 ? null : vem(PE_CAIO, alvo, prog(t, t0, t0 + 0.4), cG, true);
      const parada = vem(PE_CAIO, alvo, 1, cG, true);
      if (!caem) return parada;
      const chao: V3 = [parada[0] * 0.4, 0.4, GOL[2] + 1.3];
      if (i === 3 && t >= MANDA) return lerp3([0, 0.5, GOL[2] + 1.3], [0, 0.6 + Math.sin(prog(t, MANDA, DELE) * PI) * 6, 13], prog(t, MANDA, DELE));
      return lerp3(parada, chao, prog(t, DESLIGA25, CAEM + 0.3));
    });
    const longe = k === 25 && t >= MANDA - 0.2;
    return {
      set: "quadra",
      cam: longe ? { pos: [8, 6, 6], alvo: [0, 1.4, 3], fov: 50 } : { pos: [4.0, 3.4, 2.6], alvo: [0, 2.0, -2.6], fov: 50 },
      atores: [voce(GOL, { expr: k === 25 ? "maniaca" : "orgulhosa", ...(k === 25 ? chute(t, MANDA) : {}) }),
        caio({ expr: k === 25 ? "choque" : "furiosa", ...(k === 24 ? chute(t, tiros.find((x) => t >= x - 0.25 && t < x + 0.3) ?? -9) : {}) }), ...torcida(t, longe)],
      objs: <>{bolas.map((b, i) => (b ? bola(b, t, i) : null))}</>,
      bolha: { c: cG, r: R },
    };
  }
  if (k === 26) {
    return {
      set: "quadra",
      cam: t >= DONO - 0.2 ? closeRosto(CAIO, { rotY: PI, dist: 3.8, alto: -0.4 }) : { pos: [3.6, 3.6, 4.4], alvo: [0, 2.0, -1.4], fov: 50 },
      atores: [voce(GOL, { expr: "orgulhosa", ...cima }), caio({ expr: "chorando", lagrimas: 1 }), ...torcida(t, true)],
    };
  }
  // 27: ele paga, a nota para no ar e o vento leva / 28: comenta
  const mao: V3 = [CAIO[0] - 0.4, 1.9, CAIO[2] - 0.7];
  const voa = k === 27 && t >= VENTO - 0.2;
  const nota = k === 28 ? null : voa ? lerp3(vem(mao, CARA_GOL, 1, cG, true), [7, 9, 3], prog(t, VENTO - 0.2, VENTO + 1.4)) : t >= NOTA27 - 0.3 ? vem(mao, CARA_GOL, prog(t, NOTA27 - 0.3, NOTA27 + 0.4), cG, true) : mao;
  const caioP: V3 = [0.4, 0, -0.4];
  return {
    set: "quadra",
    cam: k === 28 ? closeRosto(GOL, { dist: 4.2, alto: -0.4, lado: 0.3 }) : voa ? { pos: [3.6, 3.6, 3.4], alvo: [1.6, 3.2, -1.6], fov: 50 } : { pos: [3.4, 3.2, 2.6], alvo: [0.4, 2.2, -2.2], fov: 50 },
    atores: [voce(GOL, { expr: voa ? "chorando" : t >= LIGADO ? "choque" : "orgulhosa", ...(voa ? frente : {}) }),
      ...(k === 28 ? [] : [{ tipo: "filho" as Tipo, pos: caioP, rotY: PI, camisaCor: CAIO_COR, esc: 1.08, lagrimas: voa ? 0 : 1, bracoD: t >= PAGA - 0.2 && !voa && k === 27 ? [-1.5, 0.1] as [number, number] : undefined, expr: (voa ? "maniaca" : "chorando") as Expr }])],
    objs: nota ? <Nota3D pos={k === 27 && t < NOTA27 - 0.3 ? [caioP[0] - 0.3, 1.9, caioP[2] - 0.7] : nota} esc={1.6} rot={[PI / 2, voa ? t * 6 : 0, voa ? t * 3 : 0]} /> : undefined,
    bolha: { c: cG, r: R },
  };
};

// ── cenários ─────────────────────────────────────────────────────────────
const Quadra3D: React.FC = () => (
  <group>
    <Caixa p={[0, -0.1, 3]} s={[16, 0.2, 26]} cor="#2f9e5a" contorno={0.04} />
    {[-4.8, 3, 10.8].map((z, i) => <Caixa key={i} p={[0, 0.01, z]} s={[14, 0.02, 0.12]} cor="#ffffff" contorno={0} sombra={false} />)}
    {[-6.9, 6.9].map((x, i) => <Caixa key={i} p={[x, 0.01, 3]} s={[0.12, 0.02, 26]} cor="#ffffff" contorno={0} sombra={false} />)}
    <Caixa p={[0, 0.01, -2.4]} s={[6, 0.02, 0.12]} cor="#ffffff" contorno={0} sombra={false} />
    {[-3, 3].map((x, i) => <Caixa key={i} p={[x, 0.01, -3.6]} s={[0.12, 0.02, 2.4]} cor="#ffffff" contorno={0} sombra={false} />)}
    {/* gol (você) */}
    {[-2.4, 2.4].map((x, i) => <Caixa key={i} p={[x, 1.7, -4.9]} s={[0.22, 3.4, 0.22]} cor="#ffffff" contorno={0.04} />)}
    <Caixa p={[0, 3.4, -4.9]} s={[5.0, 0.22, 0.22]} cor="#ffffff" contorno={0.04} />
    <Caixa p={[0, 1.7, -5.9]} s={[4.8, 3.3, 0.05]} cor="#dfe6ee" contorno={0.02} opacidade={0.5} />
    {/* gol do Caio, lá longe */}
    {[-2.4, 2.4].map((x, i) => <Caixa key={i} p={[x, 1.7, 13]} s={[0.22, 3.4, 0.22]} cor="#ffffff" contorno={0.04} />)}
    <Caixa p={[0, 3.4, 13]} s={[5.0, 0.22, 0.22]} cor="#ffffff" contorno={0.04} />
    {/* arquibancada + muro */}
    <Caixa p={[0, 0.4, -7.2]} s={[16, 0.8, 1.6]} cor="#7b8aa3" contorno={0.04} />
    <Caixa p={[0, 3.5, -8.4]} s={[18, 7, 0.4]} cor="#3d7bd8" contorno={0.06} />
    <Caixa p={[0, 5.6, -8.15]} s={[6, 1.2, 0.1]} cor="#ffd23f" contorno={0.04} />
  </group>
);

const Banho3D: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <QuartoVivo3D t={t} />
    <Caixa p={[KC[0], 0.08, KC[2]]} s={[3.4, 0.16, 3.0]} cor="#e8f6ff" contorno={0.03} />
    <Caixa p={[KC[0], 4, KC[2] - 1.6]} s={[3.6, 8, 0.2]} cor="#bfe6f5" contorno={0.04} />
    {Array.from({ length: 6 }, (_, i) => <Caixa key={i} p={[KC[0] - 1.5 + i * 0.6, 4, KC[2] - 1.48]} s={[0.03, 8, 0.02]} cor="#8fc7de" contorno={0} sombra={false} />)}
    <Caixa p={[KC[0], 7.5, KC[2] - 0.6]} s={[0.15, 0.15, 1.4]} cor="#c9cfd8" contorno={0.03} />
  </group>
);

const Bolha: React.FC<{ c: V3; r: number; f: number; t: number }> = ({ c, r, f, t }) => {
  if (f <= 0.01) return null;
  const s = r * (0.6 + 0.4 * f) * (1 + Math.sin(t * 5) * 0.012);
  return (
    <group position={c}>
      <mesh scale={s}><sphereGeometry args={[1, 32, 24]} /><meshBasicMaterial color="#59b8ff" transparent opacity={0.13 * f} depthWrite={false} /></mesh>
      <mesh scale={s * 1.02}><sphereGeometry args={[1, 32, 24]} /><meshBasicMaterial color="#bfe6ff" transparent opacity={0.28 * f} side={1} depthWrite={false} /></mesh>
      <mesh scale={s * 1.005} rotation={[t * 0.6, t * 0.9, 0]}><sphereGeometry args={[1, 12, 8]} /><meshBasicMaterial color="#8fd3ff" wireframe transparent opacity={0.18 * f} depthWrite={false} /></mesh>
      <pointLight color="#59b8ff" intensity={6 * f} distance={7} />
    </group>
  );
};

const Personagem: React.FC<{ a: Ator }> = ({ a }) => (
  <group position={a.pos}>
    <group scale={a.amassa ?? [1, 1, 1]}>
      <Boneco3D tipo={a.tipo} rotY={a.rotY} esc={a.esc} expr={a.expr} bracoE={a.bracoE} bracoD={a.bracoD} pernaE={a.pernaE} pernaD={a.pernaD}
        boca={a.boca} suor={a.suor} lagrimas={a.lagrimas} social={a.social} camisaCor={a.camisaCor} calcaCor={a.calcaCor} oculos={a.oculos} />
    </group>
  </group>
);

const TREMORES: [number, number, number][] = [[PARA0, 0.4, 0.12], [PENEIRA3, 0.3, 0.08], [PARA10, 0.4, 0.1], [NUNCA, 0.3, 0.06], [PENEIRA21, 0.4, 0.1],
  [LIGA22, 0.5, 0.14], [CAEM, 0.3, 0.08], [DELE, 0.5, 0.16], [ZERO26, 0.5, 0.12]];

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const tr = soma([0, 0, 0], ...TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp)));
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} />
      <LuzVivo forca={1 - (e.noite ?? 0) * 0.55} />
      {e.set === "quadra" ? <Quadra3D /> : e.set === "escola" ? <SalaAula3D /> : e.set === "banho" ? <Banho3D t={t} /> : <QuartoVivo3D t={t} />}
      {e.atores.map((a, i) => <Personagem key={i} a={a} />)}
      {e.objs}
      {e.bolha && <Bolha c={e.bolha.c} r={e.bolha.r} f={bolhaForca(t)} t={t} />}
    </>
  );
};

// ── camada 2D ────────────────────────────────────────────────────────────
const cartao: React.CSSProperties = { background: "#ffffff", border: `8px solid ${COR.linha}`, borderRadius: 30, boxShadow: "0 12px 0 rgba(0,0,0,.25)",
  fontFamily: "Poppins", fontWeight: 900, color: COR.linha };

type Card = { t0: number; t1: number; txt: string; top: number; tam?: number; bg?: string; fg?: string; rot?: number; sub?: string };
const AZUL_BG = "#2b7fe0";
const CARDS: Card[] = [
  { t0: CENTO0, t1: PARA0 + 0.4, txt: "⚽ 120 km/h", top: 330, bg: "#e0364f", fg: "#ffffff", tam: 90 },
  { t0: CINQ1 - 0.05, t1: S[2] - 0.05, txt: "💵 R$ 50", top: 330, bg: "#7bd389", tam: 120, rot: -4 },
  { t0: S[2], t1: SETE3 - 0.1, txt: "⏪ UMA SEMANA ANTES", top: 300, bg: "#241c46", fg: COR.amarelo, tam: 72, rot: -3 },
  { t0: SETE3 - 0.05, t1: S[4] - 0.05, txt: "CAIO 7 × 0 VOCÊ", top: 300, bg: "#241c46", fg: "#ffffff", tam: 72 },
  { t0: PENEIRA3 - 0.05, t1: S[4] - 0.05, txt: "🕳️ PENEIRA", top: 460, bg: COR.amarelo, tam: 110, rot: 3 },
  { t0: S[4], t1: TIA - 0.1, txt: "🕳️ PENEIRA", top: 330, bg: COR.amarelo, tam: 100, rot: -3 },
  { t0: CINQ5 - 0.05, t1: S[6] - 0.05, txt: "🤝 REVANCHE: R$ 50", top: 330, bg: "#7bd389", tam: 82, rot: -3 },
  { t0: S[6] + 0.1, t1: S[7] - 0.05, txt: "👛 R$ 2,30", top: 330, bg: "#ffffff", tam: 100, rot: 3, sub: "+ 1 figurinha repetida 🃏" },
  { t0: TIO7 - 0.1, t1: S[8] - 0.05, txt: "🇵🇾 PRESENTE DO TIO", top: 330, bg: "#e0a020", fg: "#ffffff", tam: 76, rot: -3 },
  { t0: ESQUINA - 0.6, t1: DORME, txt: "🏷️ FEITO NA ESQUINA", top: 360, bg: "#ffffff", tam: 84, rot: 4 },
  { t0: TESTES - 0.3, t1: CHINELO12, txt: "🧪 HORA DOS TESTES", top: 330, bg: "#241c46", fg: COR.amarelo, tam: 82, rot: -3 },
  { t0: FOME - 0.1, t1: TREINA - 0.1, txt: "😩 FOME", top: 330, bg: "#e0364f", fg: "#ffffff", tam: 110 },
  { t0: TREINA - 0.05, t1: S[20] - 0.05, txt: "💪 TREINO", top: 300, bg: "#241c46", fg: COR.amarelo, tam: 80, rot: -3 },
  { t0: TRES20 - 0.1, t1: S[21] - 0.05, txt: "💨 3 DIAS SEM BANHO", top: 330, bg: "#7bd389", tam: 80, rot: 3 },
  { t0: S[21], t1: PENEIRA21 - 0.1, txt: "🏆 SÁBADO • INTERCLASSE", top: 300, bg: "#241c46", fg: COR.amarelo, tam: 66, rot: -3 },
  { t0: CENTO22, t1: LIGA22 - 0.1, txt: "⚽ 120 km/h", top: 330, bg: "#e0364f", fg: "#ffffff", tam: 90 },
  { t0: SETE24 - 0.1, t1: S[25] - 0.05, txt: "⚽ × 7 PARADAS", top: 330, bg: AZUL_BG, fg: "#ffffff", tam: 90, rot: -3 },
  { t0: ZERO26 - 0.1, t1: S[27] - 0.05, txt: "VOCÊ 1 × 0 CAIO", top: 300, bg: "#241c46", fg: "#ffffff", tam: 72 },
  { t0: PENEIRA26 - 0.05, t1: S[27] - 0.05, txt: "🕳️ PENEIRA = CAIO", top: 460, bg: COR.amarelo, tam: 84, rot: 3 },
  { t0: PAGA - 0.05, t1: VENTO - 0.3, txt: "💵 R$ 50", top: 330, bg: "#7bd389", tam: 110, rot: -4 },
  { t0: COMENTA - 0.05, t1: FIM + 1, txt: "💬 COMENTA AÍ", top: 330, bg: "#ffffff", tam: 90, rot: -3, sub: "o que NÃO chegava perto de você? 🔵" },
];

const Cartoes: React.FC = () => {
  const { t, fps } = useT();
  return (
    <>
      {CARDS.filter((c) => t >= c.t0 && t < c.t1).map((c, i) => {
        const p = Math.min(1, mola(t, c.t0, fps, 9, 260));
        return (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: c.top, textAlign: "center", transform: `scale(${0.4 + 0.6 * p}) rotate(${c.rot ?? 0}deg)` }}>
            <span style={{ ...cartao, display: "inline-block", padding: "8px 40px", fontSize: c.tam ?? 90, background: c.bg ?? "#ffffff", color: c.fg ?? COR.linha }}>{c.txt}</span>
            {c.sub && <div style={{ marginTop: 14 }}><span style={{ ...cartao, display: "inline-block", padding: "6px 26px", fontSize: 50 }}>{c.sub}</span></div>}
          </div>
        );
      })}
    </>
  );
};

/** onda azul quando o Infinito liga */
const Onda: React.FC = () => {
  const { t } = useT();
  const l = LIGADA.find(([a]) => t >= a && t < a + 0.8);
  if (!l) return null;
  const r = lin(t, l[0], l[0] + 0.8);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ width: 200 + r * 2200, height: 200 + r * 2200, borderRadius: "50%", border: `${26 * (1 - r) + 4}px solid rgba(89,184,255,${1 - r})`, boxShadow: `0 0 90px rgba(89,184,255,${0.6 * (1 - r)})` }} />
    </AbsoluteFill>
  );
};

const QuemFala: React.FC = () => {
  const { t, fps } = useT();
  const k = cenaDe(t);
  const q = QUEM[k];
  if (q === "narrador" || t >= fimFala(k) + 0.4) return null;
  const p = Math.min(1, mola(t, S[k], fps, 10, 260));
  const [txt, cor] = q === "mae" ? ["👑 MÃE", "#ff5fa2"] : q === "tio" ? ["😎 TIO NANDO", "#e0a020"] : q === "avo" ? ["👵 VÓ CIDA", "#9b6bd6"] : ["🧒 VOCÊ", "#2bb3a3"];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1370, textAlign: "center", transform: `scale(${0.6 + 0.4 * p})` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "4px 26px", fontSize: 50, background: cor, color: "#ffffff" }}>{txt}</span>
    </div>
  );
};

type Est = { t0: number; t1: number; txt: string; sub?: string; cor?: string; corTxt?: string; tam?: number };
const EST: Est[] = [
  { t0: GOJO - 0.1, t1: S[1] + 0.1, txt: "∞", sub: "INFINITO", cor: AZUL_BG, corTxt: "#ffffff", tam: 220 },
  { t0: TIA - 0.05, t1: S[5] - 0.05, txt: "ATÉ A TIA", sub: "DA CANTINA 😭", cor: COR.amarelo, corTxt: "#ffffff", tam: 140 },
  { t0: VERSAO - 0.1, t1: S[12] - 0.05, txt: "∞ INFINITO", sub: "VERSÃO DE FEIRA 🛒", cor: AZUL_BG, corTxt: "#ffffff", tam: 130 },
  { t0: PENEIRA21 - 0.05, t1: S[22] - 0.05, txt: "PENEIRA!", sub: "📣📣📣", cor: "#e0364f", corTxt: "#ffffff", tam: 150 },
  { t0: DELE, t1: S[26] + 0.2, txt: "GOOOL!", sub: "⚽🔥", cor: COR.amarelo, corTxt: "#ffffff", tam: 170 },
];
const fora2D = (x: number) => x < 2.6 || EST.some((b) => x >= b.t0 - 0.2 && x < b.t1) || x >= COMENTA - 0.2;
const CHAVES = chavesAuto(F).filter((c) => c.txt.length > 1 && !/gojo/i.test(c.txt) && !fora2D(c.t)).map((c) => ({ ...c, dur: 1.2 }));

const SONS: { t: number; s: string; v: number }[] = [
  { t: 0.2, s: "whoosh", v: 0.45 }, { t: PARA0, s: "grave", v: 0.6 }, { t: PARA0 + 0.05, s: "aura", v: 0.4 }, { t: CINQ1, s: "plim", v: 0.4 },
  { t: SEMANA, s: "risco", v: 0.35 }, { t: RECUO, s: "erro", v: 0.35 }, { t: SETE3, s: "buzina", v: 0.3 }, { t: PENEIRA3, s: "impacto", v: 0.45 },
  { t: TIA, s: "pop", v: 0.4 }, { t: CINQ5, s: "plim", v: 0.4 }, { t: ACEITA, s: "martelo", v: 0.35 }, { t: DOIS6, s: "grilo", v: 0.4 },
  { t: TIO7, s: "campainha", v: 0.35 }, { t: ESQUINA, s: "erro", v: 0.35 }, { t: CAI10, s: "whoosh", v: 0.4 }, { t: PARA10, s: "grave", v: 0.55 },
  { t: AZUL, s: "aura", v: 0.45 }, { t: VERSAO, s: "pop", v: 0.4 }, { t: TESTES, s: "campainha", v: 0.3 }, { t: CHINELO12, s: "whoosh", v: 0.4 },
  { t: NUNCA, s: "grave", v: 0.4 }, { t: AR14, s: "pop", v: 0.35 }, { t: GARFO, s: "risco", v: 0.3 }, { t: FOME, s: "grilo", v: 0.35 },
  { t: TREINA, s: "impacto", v: 0.4 }, { t: LIGA18, s: "tecla", v: 0.4 }, { t: DESLIGA18, s: "tecla", v: 0.4 }, { t: PIZZA, s: "whoosh", v: 0.35 },
  { t: CHINELO18, s: "whoosh", v: 0.35 }, { t: BOLINHA, s: "whoosh", v: 0.35 }, { t: BALA, s: "pop", v: 0.4 }, { t: AGUA, s: "psssh", v: 0.3 },
  { t: TRES20, s: "erro", v: 0.4 }, { t: SABADO, s: "buzina", v: 0.35 }, { t: PENEIRA21, s: "impacto", v: 0.45 }, { t: CHUTA22, s: "impacto", v: 0.5 },
  { t: LIGA22, s: "grave", v: 0.6 }, { t: LIGA22 + 0.05, s: "aura", v: 0.45 }, { t: JUIZ, s: "piu", v: 0.35 }, { t: CHUTA24, s: "impacto", v: 0.35 },
  { t: NOVO24A, s: "impacto", v: 0.35 }, { t: NOVO24B, s: "impacto", v: 0.35 }, { t: SETE24, s: "plim", v: 0.4 }, { t: DESLIGA25, s: "tecla", v: 0.4 },
  { t: CAEM, s: "pop", v: 0.4 }, { t: MANDA, s: "impacto", v: 0.6 }, { t: DELE, s: "impacto", v: 0.6 },
  { t: DONO, s: "plim", v: 0.45 }, { t: NOTA27, s: "grave", v: 0.4 }, { t: VENTO, s: "whoosh", v: 0.5 }, { t: COMENTA, s: "pop", v: 0.45 },
];

const CAPA_T1 = 2.4;
export const ImaginaSoInfinitoGojo3D: React.FC = () => {
  const { t } = useT();
  return (
    <AbsoluteFill style={{ background: VIVO.ceu }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      <Onda />
      <Marca3D />
      {t < CAPA_T1 && <CapaTitulo t1={CAPA_T1} top={110} linhas={[{ txt: "E SE VOCÊ TIVESSE", tam: 86 }, { txt: "O INFINITO", tam: 124, cor: COR.amarelo }, { txt: "NA VIDA REAL? 🔵", tam: 96 }]} />}
      {t >= CAPA_T1 && <Cartoes />}
      {EST.map((b, i) => <Estouro2D key={i} t0={b.t0} t1={b.t1} txt={b.txt} sub={b.sub} cor={b.cor} corTxt={b.corTxt} tam={b.tam} y={420} />)}
      <Chave3D chaves={CHAVES} y={1180} tam={150} />
      <QuemFala />
      <Legenda3D fala={F} fim={FIM} top={1480} escala={0.72} />

      {CENAS.map((c, i) => (
        <Sequence key={i} from={Math.round(S[i] * 30)} layout="none"><Audio src={staticFile(PASTA + c.audio)} playbackRate={F.vel} /></Sequence>
      ))}
      <Sequence from={10} layout="none"><Audio src={staticFile("sfx/musica.wav")} volume={0.1} loop /></Sequence>
      {SONS.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.t * 30))} layout="none"><Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.v} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};

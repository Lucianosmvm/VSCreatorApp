import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tlBruto from "../../public/videos/imagina-so-41-the-world-do-dio-na-vida-r-mxgdzrpx/timeline.json";
import { COR, mola, useT } from "./Bloco";
import { Aura, Boneco3D, Brilhos, Camera, Chinelo3D, type Expr, VIVO, closeRosto, tremor } from "./Bloco3D";
import { Caderno3D } from "./Objetos3D";
import { SalaAula3D } from "./EscolaInterior3D";
import { CapaTitulo, Estouro2D, LuzVivo, QuartoVivo3D } from "./KitVivo";
import { Chave3D, Legenda3D, Marca3D, chavesAuto, montarFala } from "./Camada2D";

// Imagina Só #41 — "E se você tivesse o THE WORLD do DIO na vida real?" (09/12/2026), roteiro vivo em diálogo
// (mãe, Davi, pai, narrador). Nomes do anime SÓ na fala/título: nada do personagem nem do "espírito" desenhado.
// O poder é um efeito genérico: tela cinza (inverte por um instante ao parar), relógio parado, contador de segundos;
// no tempo parado só você se mexe. Virada: o chinelo devolvido acerta o pai. Loop: "Volta aqui, menino!".

const PASTA = "videos/imagina-so-41-the-world-do-dio-na-vida-r-mxgdzrpx/";
type CenaD = { inicio: number; dur: number; audio: string; quem: string; palavras: { w: string; t: number }[] };
const CENAS = (tlBruto as unknown as { cenas: CenaD[] }).cenas;
const longa = (w: string) => w.replace(/[^a-zA-Zà-ú]/g, "").length > 7;
const tl = { cenas: CENAS.map((c) => { const u = c.palavras[c.palavras.length - 1]; return { ...c, dur: Math.min(c.dur, u.t + (longa(u.w) ? 0.75 : 0.55)) }; }) };
const F = montarFala(tl, { vel: 1.1, inicio: 0.3 });
const { S, W } = F;
const PI = Math.PI;
const QUEM = CENAS.map((c) => c.quem);

type V3 = [number, number, number];
type Tipo = "mae" | "filho" | "pai";
type Ator = {
  tipo: Tipo; pos: V3; rotY?: number; expr?: Expr; bracoE?: [number, number]; bracoD?: [number, number]; pernaE?: number; pernaD?: number;
  boca?: number; suor?: number; lagrimas?: number; amassa?: V3; social?: boolean; camisaCor?: string; esc?: number;
};
type Plano = { pos: V3; alvo: V3; fov?: number };
type Estado = { set: "casa" | "escola"; cam: Plano; atores: Ator[]; objs?: React.ReactNode };

// ── marcos ───────────────────────────────────────────────────────────────
const VOLTA0 = W(0, "volta");
const PARE1 = W(1, "pare");
const CONGELA = W(2, "congela"), CHINELO2 = W(2, "chinelo"), WORLD = W(2, "world");
const CINCO = W(3, "cinco"), CONTA = W(3, "conta");
const PARA4 = W(4, "para"), COPIAR = W(4, "copiar"), NOME4 = W(4, "nome");
const FILA = W(5, "fila"), FRENTE = W(5, "frente"), DIRETOR = W(5, "diretor");
const NOVE = W(6, "nove"), VILAO = W(6, "vilao");
const NINGUEM = W(7, "ninguem");
const JOGOU8 = W(8, "jogou"), PAROU = W(8, "parou"), JOGOU8B = W(8, "jogou", 1);
const VOLTOU = W(9, "voltou"), ACERTOU = W(9, "acertou");
const QUEM10 = W(10, "quem");
const DOIS = W(11, "dois"), COMENTA = W(11, "comenta"), PARE11 = W(11, "pare");
const VOLTA12 = W(12, "volta");
const LOOP0 = W(12, "menino") + 0.75;
export const THE_WORLD_DUR = LOOP0 + 0.05;

const ease = Easing.out(Easing.cubic);
const lin = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const prog = (t: number, a: number, b: number) => ease(lin(t, a, b));
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);
const fimFala = (k: number) => { const p = tl.cenas[k].palavras; return S[k] + (p[p.length - 1].t + 0.35) / F.vel; };
const boca = (quem: string) => (t: number) => { const k = cenaDe(t); return QUEM[k] === quem && t < fimFala(k) ? 0.55 + 0.45 * Math.abs(Math.sin(t * 16)) : 0; };
const bocaMae = boca("mae"), bocaPai = boca("pai"), bocaDavi = boca("davi");

/** tempo parado? (só você se mexe). Devolve o instante em que parou, para congelar o resto. */
const PAUSAS: [number, number][] = [[PARE1 + 0.1, S[4] - 0.05], [PARA4 + 0.1, S[5] - 0.05], [FILA - 0.1, S[6] - 0.05], [S[6], S[7] - 0.05], [PAROU, VOLTOU - 0.05]];
const pausa = (t: number) => PAUSAS.find(([a, b]) => t >= a && t < b);
const tMundo = (t: number) => { const p = pausa(t); return p ? p[0] : t; };

// ── posições ─────────────────────────────────────────────────────────────
const MAE: V3 = [2.8, 0, -1.2];
const KID: V3 = [-1.4, 0, 0.8];
const PAI: V3 = [-4.2, 0, -0.6];
const bracosCima = { bracoE: [-2.9, -0.35] as [number, number], bracoD: [-2.9, 0.35] as [number, number] };
const cruzados = { bracoE: [-1.5, 0.9] as [number, number], bracoD: [-1.5, -0.9] as [number, number] };
const correndo = (t: number) => ({ pernaE: Math.sin(t * 14) * 0.8, pernaD: -Math.sin(t * 14) * 0.8, bracoE: [Math.sin(t * 14) * 0.9, -0.2] as [number, number], bracoD: [-Math.sin(t * 14) * 0.9, 0.2] as [number, number] });
const mao: [number, number] = [-1.6, 0.1];

/** caminho do chinelo jogado pela mãe (0 = mão dela, 1 = você) */
const chineloEm = (p: number, de: V3, para: V3): V3 => { const c = lerp3(de, para, p); return [c[0], c[1] + Math.sin(p * PI) * 1.6, c[2]]; };

// ── estado ───────────────────────────────────────────────────────────────
const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.05);
  const k = cenaDe(t);
  const tm = tMundo(t);

  if (k <= 3 || k === 12) {
    // mãe joga o chinelo → "Tempo… pare!" → você anda em volta do chinelo parado → contador 5 s
    const lanc = k === 12 ? S[12] : 0.05;
    const voo = Math.min(0.55, (tm - lanc) / 1.6);
    const chin = chineloEm(Math.max(0, voo), [MAE[0] - 0.5, 2.6, MAE[2] + 0.4], [KID[0], 2.4, KID[2]]);
    const parou = t >= PARE1 && k >= 1 && k <= 3;
    const anda = k === 2 ? prog(t, CHINELO2, WORLD) : k === 3 ? 1 : 0;
    const kidPos: V3 = parou ? lerp3(KID, [chin[0] + 0.2, 0, chin[2] + 1.4], anda) : [KID[0] - (k === 12 ? 0 : 0), 0, KID[2]];
    return {
      set: "casa",
      cam: k === 0 || k === 12 ? { pos: [0.8, 3.8, 9.6], alvo: [0.6, 2.4, -0.4], fov: 50 } : k === 1 ? closeRosto(KID, { dist: 3.6, alto: -0.5 })
        : k === 2 ? { pos: [chin[0] + 4.6, 3.4, chin[2] + 3.4], alvo: [chin[0], 2.3, chin[2] + 0.4], fov: 50 } : closeRosto(kidPos, { dist: 4.0, alto: -0.5, lado: 0.3 }),
      atores: [
        { tipo: "mae", pos: MAE, rotY: -0.6, expr: "furiosa", boca: bocaMae(t), bracoE: [-0.3, -0.5], bracoD: [-2.2 + Math.min(1, (tm - lanc) * 2) * 1.2, 0.6] },
        { tipo: "filho", pos: kidPos, rotY: parou ? (k === 3 ? 0.3 : 0.9) : -0.7, expr: parou ? (k === 3 ? "maniaca" : "orgulhosa") : k === 1 ? "furiosa" : "choque", boca: bocaDavi(t),
          ...(k === 1 && t >= PARE1 - 0.15 ? { bracoD: [-1.6, 0.2] as [number, number], bracoE: [-0.3, -0.4] as [number, number] } : parou ? { bracoE: [-0.3, -0.3] as [number, number], bracoD: [-1.2, 0.3] as [number, number] } : correndo(t)),
          amassa: k === 1 && t >= PARE1 && t < PARE1 + 0.25 ? [1.08, 1.08, 1.08] : undefined },
      ],
      objs: <Chinelo3D pos={chin} rot={[tm * 7, tm * 3, 0]} esc={1.2} />,
    };
  }

  if (k === 4 || k === 5) {
    // escola parada: cola na prova (4) e fila do lanche (5)
    if (k === 4) {
      const cola = t >= COPIAR - 0.3;
      return {
        set: "escola",
        cam: cola ? { pos: [-0.2, 4.0, 5.6], alvo: [0.2, 1.8, 0.2], fov: 50 } : { pos: [0.4, 3.6, 8], alvo: [0, 2.0, -0.6], fov: 50 },
        atores: [
          { tipo: "filho", pos: cola ? [0.3, 0, 0.3] : [-1.6, 0, 0.3], rotY: cola ? -0.8 : 0.3, expr: cola ? "maniaca" : "desconfiada", bracoD: cola ? [-1.4, 0.2] : undefined },
          { tipo: "filho", pos: [1.6, 0, 0.3], rotY: 0, expr: t >= PARA4 ? "sono" : "feliz", camisaCor: "#ff8a3d", esc: 0.95 },
          { tipo: "filho", pos: [-4.0, 0, 0.6], rotY: 0.2, expr: "feliz", camisaCor: "#5ad35a", esc: 0.9 },
        ],
        objs: <><Caderno3D pos={[1.6, 1.25, 1.1]} esc={0.9} escrita={0.7} /><Caderno3D pos={[-0.9, 1.25, 1.1]} esc={0.9} escrita={t >= NOME4 ? 0.15 : 0} /></>,
      };
    }
    const fila = [0, 1, 2, 3, 4].map((i): Ator => ({ tipo: i === 4 ? "pai" : "filho", pos: [-4 + i * 1.6, 0, -0.4], rotY: PI / 2, expr: "feliz", social: i === 4,
      camisaCor: ["#ff8a3d", "#5ad35a", "#7b4bd6", "#2bb3a3"][i], esc: i === 4 ? 1 : 0.9 }));
    const p = prog(t, FRENTE - 0.4, DIRETOR);
    return {
      set: "escola",
      cam: { pos: [0.4, 4.4, 11.5], alvo: [0.6, 2.0, -0.4], fov: 50 },
      atores: [...fila, { tipo: "filho", pos: [-6 + p * 10.2, 0, 0.6 - p * 1.0], rotY: PI / 2, expr: p > 0.9 ? "orgulhosa" : "maniaca", ...(p > 0 && p < 1 ? correndo(t) : {}) }],
    };
  }

  if (k === 6 || k === 7) {
    // treinou: 9 s, aura dourada, pose de vilão
    return {
      set: "casa",
      cam: k === 7 ? closeRosto(KID, { dist: 3.4, alto: -0.4 }) : { pos: [0.4, 3.2, 7.2], alvo: [KID[0], 2.6, KID[2]], fov: 50 },
      atores: [{ tipo: "filho", pos: KID, expr: k === 7 ? "maniaca" : t >= VILAO ? "orgulhosa" : "furiosa", boca: bocaDavi(t), ...(k === 7 || t >= VILAO ? cruzados : bracosCima), suor: k === 6 && t < NOVE ? 1 : 0 }],
      objs: <><Aura t={t} forca={k === 7 ? 1 : prog(t, NOVE, VILAO)} pos={KID} /><Brilhos t={t} pos={[KID[0], 2.8, KID[2]]} raio={1.6} cor="#ffd23f" /></>,
    };
  }

  if (k >= 8 && k <= 10) {
    // virada: mãe joga → você para o tempo e vira o chinelo → o tempo volta → acerta o pai
    const vai = k === 8 ? Math.min(0.55, Math.max(0, (tm - JOGOU8) / 1.6)) : 0;
    const virou = k >= 8 && t >= JOGOU8B - 0.1;
    const parado = chineloEm(0.55, [MAE[0] - 0.5, 2.6, MAE[2] + 0.4], [KID[0], 2.4, KID[2]]);
    const volta = k === 9 ? prog(t, VOLTOU + 0.1, ACERTOU) : k === 10 ? 1 : 0;
    const chin: V3 = k === 8 ? (virou ? parado : chineloEm(vai, [MAE[0] - 0.5, 2.6, MAE[2] + 0.4], [KID[0], 2.4, KID[2]]))
      : chineloEm(volta, parado, [PAI[0] + 0.2, 3.2, PAI[2] + 0.4]);
    const acertou = t >= ACERTOU - 0.05;
    return {
      set: "casa",
      cam: k === 10 ? closeRosto(PAI, { dist: 3.8, alto: -0.4 }) : k === 9 ? { pos: [-1.0, 3.6, 8.6], alvo: [-1.2, 2.4, -0.6], fov: 50 } : { pos: [0.6, 3.4, 8.2], alvo: [0.4, 2.4, -0.4], fov: 50 },
      atores: [
        { tipo: "mae", pos: MAE, rotY: -0.6, expr: k >= 9 ? "choque" : "furiosa", bracoE: [-0.3, -0.5], bracoD: [-2.2 + Math.min(1, Math.max(0, tm - JOGOU8) * 2) * 1.2, 0.6] },
        { tipo: "filho", pos: virou ? [parado[0] - 0.6, 0, parado[2] + 0.9] : KID, rotY: virou ? 0.9 : 0.3, expr: virou ? (k >= 9 ? "choque" : "maniaca") : "choque", bracoD: virou ? mao : undefined },
        ...(k >= 9 ? [{ tipo: "pai" as Tipo, pos: PAI, rotY: 0.6, expr: (acertou || k === 10 ? "furiosa" : "feliz") as Expr, boca: bocaPai(t),
          amassa: acertou && t < ACERTOU + 0.3 ? [1.12, 0.88, 1.12] as V3 : undefined, ...(k === 10 ? { bracoD: [-2.6, 0.3] as [number, number] } : {}) }] : []),
      ],
      objs: <>{!(acertou && k === 9) && k !== 10 && <Chinelo3D pos={chin} rot={virou ? [0, PI, 0.3] : [tm * 7, tm * 3, 0]} esc={1.2} brilho={virou && k === 8 ? 0.6 : 0} />}
        {k === 10 && <Chinelo3D pos={[PAI[0] + 0.5, 3.3, PAI[2] + 0.6]} rot={[0.3, 0, 0.5]} esc={1.1} />}</>,
    };
  }

  // 11: dois chinelos voando, você correndo entre a mãe e o pai
  const a = (t * 0.8) % 1, b = (t * 0.8 + 0.5) % 1;
  return {
    set: "casa",
    cam: { pos: [-0.6, 3.6, 9.0], alvo: [-0.6, 2.4, -0.6], fov: 50 },
    atores: [
      { tipo: "mae", pos: MAE, rotY: -0.6, expr: "furiosa", bracoD: [-2.6, 0.5] },
      { tipo: "pai", pos: PAI, rotY: 0.6, expr: "furiosa", bracoD: [-2.6, 0.5] },
      { tipo: "filho", pos: [-0.8 + Math.sin(t * 3) * 1.4, 0, 0.9], rotY: Math.cos(t * 3) > 0 ? PI / 2 : -PI / 2, expr: "choque", ...correndo(t), suor: 1 },
    ],
    objs: <><Chinelo3D pos={chineloEm(a, [MAE[0] - 0.4, 2.6, MAE[2] + 0.4], [PAI[0] + 0.4, 2.6, PAI[2] + 0.4])} rot={[t * 7, t * 3, 0]} esc={1.1} />
      <Chinelo3D pos={chineloEm(b, [PAI[0] + 0.4, 2.6, PAI[2] + 0.4], [MAE[0] - 0.4, 2.6, MAE[2] + 0.4])} rot={[t * 6, -t * 4, 0]} esc={1.1} /></>,
  };
};

const Personagem: React.FC<{ a: Ator }> = ({ a }) => (
  <group position={a.pos}>
    <group scale={a.amassa ?? [1, 1, 1]}>
      <Boneco3D tipo={a.tipo} rotY={a.rotY} esc={a.esc} expr={a.expr} bracoE={a.bracoE} bracoD={a.bracoD} pernaE={a.pernaE} pernaD={a.pernaD}
        boca={a.boca} suor={a.suor} lagrimas={a.lagrimas} social={a.social} camisaCor={a.camisaCor} />
    </group>
  </group>
);

const TREMORES: [number, number, number][] = [[0.05, 0.3, 0.06], [PARE1, 0.5, 0.14], [PARA4, 0.4, 0.1], [NOVE, 0.4, 0.08], [NINGUEM, 0.4, 0.1], [PAROU, 0.5, 0.14],
  [VOLTOU, 0.3, 0.08], [ACERTOU, 0.5, 0.16], [QUEM10, 0.3, 0.1]];

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const tr = soma([0, 0, 0], ...TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp)));
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} />
      <LuzVivo forca={1} />
      {e.set === "casa" ? <QuartoVivo3D t={tMundo(t)} /> : <SalaAula3D />}
      {e.atores.map((a, i) => <Personagem key={i} a={a} />)}
      {e.objs}
    </>
  );
};

// ── camada 2D ────────────────────────────────────────────────────────────
const cartao: React.CSSProperties = { background: "#ffffff", border: `8px solid ${COR.linha}`, borderRadius: 30, boxShadow: "0 12px 0 rgba(0,0,0,.25)",
  fontFamily: "Poppins", fontWeight: 900, color: COR.linha };
const TOPO = 470;

/** filtro do tempo parado: inverte as cores por 0,25 s e depois fica cinza */
const filtroDe = (t: number) => {
  const p = t < LOOP0 ? pausa(t) : undefined;
  if (!p) return "none";
  if (t < p[0] + 0.25) return "invert(1) hue-rotate(180deg) saturate(2)";
  return "grayscale(1) contrast(1.15) brightness(0.95) sepia(0.15)";
};

/** onda de choque saindo de você na hora de parar o tempo */
const Onda: React.FC = () => {
  const { t } = useT();
  const p = t < LOOP0 ? pausa(t) : undefined;
  if (!p || t > p[0] + 0.9) return null;
  const r = lin(t, p[0], p[0] + 0.9);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ width: 200 + r * 2400, height: 200 + r * 2400, borderRadius: "50%", border: `${30 * (1 - r) + 4}px solid rgba(255,210,63,${1 - r})`, boxShadow: `0 0 80px rgba(255,210,63,${0.6 * (1 - r)})` }} />
    </AbsoluteFill>
  );
};

/** relógio parado + contador de segundos */
const Contador: React.FC = () => {
  const { t, fps } = useT();
  if (t >= LOOP0) return null;
  const k = cenaDe(t);
  let n: number | null = null, t0 = 0;
  if (k === 3) { t0 = CINCO - 0.1; n = Math.max(1, 5 - Math.floor(Math.max(0, t - CONTA) / 0.5)); }
  else if (k === 4 && t >= PARA4) { t0 = PARA4; n = Math.max(1, 5 - Math.floor((t - PARA4) / 0.7)); }
  else if (k === 6 && t >= NOVE - 0.1) { t0 = NOVE - 0.1; n = 9; }
  if (n === null || t < t0) return null;
  const p = Math.min(1, mola(t, t0, fps, 9, 260));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: TOPO, textAlign: "center", transform: `scale(${0.4 + 0.6 * p})` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "8px 44px", fontSize: 130, background: n <= 2 ? "#e0364f" : COR.amarelo, color: n <= 2 ? "#ffffff" : COR.linha }}>⏱️ {n}s</span>
    </div>
  );
};

/** selo DIA N */
const Dia: React.FC = () => {
  const { t, fps } = useT();
  if (t >= LOOP0) return null;
  const k = cenaDe(t);
  const d = k === 4 ? 1 : k === 5 ? 2 : k === 6 ? 3 : 0;
  if (!d) return null;
  const p = Math.min(1, mola(t, S[k], fps, 9, 260));
  return (
    <div style={{ position: "absolute", left: 60, top: 300, transform: `scale(${0.5 + 0.5 * p}) rotate(-4deg)` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "6px 30px", fontSize: 70, background: "#241c46", color: COR.amarelo }}>📅 DIA {d}</span>
    </div>
  );
};

/** prova com o nome do colega (fala 4) */
const Prova: React.FC = () => {
  const { t, fps } = useT();
  if (t >= LOOP0 || cenaDe(t) !== 4 || t < COPIAR - 0.1) return null;
  const p = Math.min(1, mola(t, COPIAR - 0.1, fps, 9, 260));
  const nome = t >= NOME4 - 0.05;
  return (
    <div style={{ position: "absolute", left: 140, right: 140, top: 700, transform: `scale(${0.4 + 0.6 * p}) rotate(2deg)` }}>
      <div style={{ ...cartao, padding: "18px 30px", background: "#fffaf0" }}>
        <div style={{ fontSize: 46 }}>📝 PROVA DE MATEMÁTICA</div>
        <div style={{ fontSize: 50, marginTop: 10 }}>Nome: <span style={{ color: nome ? "#e0364f" : "#7a8290" }}>{nome ? "LUCAS 😬" : "______"}</span></div>
        <div style={{ fontSize: 40, color: "#7a8290", marginTop: 6 }}>1) ______  2) ______  3) ______</div>
      </div>
    </div>
  );
};

const Comenta: React.FC = () => {
  const { t, fps } = useT();
  if (t >= LOOP0 || cenaDe(t) !== 11 || t < COMENTA - 0.1) return null;
  const k2 = Math.min(1, mola(t, COMENTA - 0.05, fps, 9, 260));
  const b = t >= PARE11 - 0.05 ? Math.min(1, mola(t, PARE11 - 0.05, fps, 9, 300)) : 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: TOPO, textAlign: "center", transform: `scale(${0.4 + 0.6 * k2}) rotate(-3deg)` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "14px 40px", fontSize: 76 }}>💬 COMENTA:</span>
      <div style={{ marginTop: 18, transform: `scale(${0.3 + 0.7 * b})`, opacity: b }}>
        <span style={{ ...cartao, display: "inline-block", padding: "10px 50px", fontSize: 120, background: COR.amarelo }}>PARE ⏸</span>
      </div>
    </div>
  );
};

const QuemFala: React.FC = () => {
  const { t, fps } = useT();
  if (t >= LOOP0) return null;
  const k = cenaDe(t);
  const q = QUEM[k];
  if (q === "narrador" || t >= fimFala(k) + 0.4) return null;
  const p = Math.min(1, mola(t, S[k], fps, 10, 260));
  const [txt, cor] = q === "mae" ? ["👑 MÃE", "#ff5fa2"] : q === "pai" ? ["🧔 PAI", "#3d7bd8"] : ["🧒 VOCÊ", "#2bb3a3"];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1370, textAlign: "center", transform: `scale(${0.6 + 0.4 * p})` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "4px 26px", fontSize: 50, background: cor, color: "#ffffff" }}>{txt}</span>
    </div>
  );
};

type Est = { t0: number; t1: number; txt: string; sub?: string; cor?: string; corTxt?: string; tam?: number };
const EST: Est[] = [
  { t0: PARE1 + 0.1, t1: S[2] + 0.2, txt: "⏸", cor: COR.amarelo, corTxt: "#ffffff", tam: 300 },
  { t0: DIRETOR - 0.05, t1: S[6] - 0.05, txt: "ATÉ O", sub: "DIRETOR 😳", cor: COR.amarelo, corTxt: "#ffffff", tam: 150 },
  { t0: ACERTOU - 0.05, t1: S[10] + 0.4, txt: "PLOFT!", sub: "🩴", cor: "#e0364f", corTxt: "#ffffff", tam: 170 },
];
const fora2D = (x: number) => { const k = cenaDe(x); return x < 2.6 || k === 3 || k === 11 || (k === 4 && x >= PARA4) || (k === 6 && x >= NOVE - 0.3) || EST.some((b) => x >= b.t0 - 0.2 && x < b.t1); };
const CHAVES = chavesAuto(F).filter((c) => c.txt.length > 1 && !/world|dio/i.test(c.txt) && !fora2D(c.t)).map((c) => ({ ...c, dur: 1.2 }));

const SONS: { t: number; s: string; v: number }[] = [
  { t: VOLTA0, s: "whoosh", v: 0.4 }, { t: PARE1, s: "grave", v: 0.6 }, { t: PARE1 + 0.05, s: "risco", v: 0.4 }, { t: CONGELA, s: "aura", v: 0.4 },
  { t: CINCO, s: "contagem", v: 0.4 }, { t: S[4], s: "campainha", v: 0.3 }, { t: PARA4, s: "grave", v: 0.5 }, { t: COPIAR, s: "tecla", v: 0.4 }, { t: NOME4, s: "erro", v: 0.4 },
  { t: S[5], s: "campainha", v: 0.3 }, { t: FILA, s: "grave", v: 0.45 }, { t: FRENTE, s: "whoosh", v: 0.4 }, { t: DIRETOR, s: "impacto", v: 0.4 },
  { t: S[6], s: "campainha", v: 0.3 }, { t: NOVE, s: "aura", v: 0.5 }, { t: NINGUEM, s: "grave", v: 0.45 },
  { t: JOGOU8, s: "whoosh", v: 0.4 }, { t: PAROU, s: "grave", v: 0.6 }, { t: PAROU + 0.05, s: "risco", v: 0.4 }, { t: JOGOU8B, s: "pop", v: 0.45 },
  { t: VOLTOU, s: "whoosh", v: 0.5 }, { t: ACERTOU, s: "impacto", v: 0.6 }, { t: QUEM10, s: "martelo", v: 0.4 },
  { t: DOIS, s: "whoosh", v: 0.4 }, { t: COMENTA, s: "pop", v: 0.45 }, { t: PARE11, s: "plim", v: 0.45 }, { t: VOLTA12, s: "whoosh", v: 0.4 },
];

const CAPA_T1 = 2.4;
export const ImaginaSoTheWorld3D: React.FC = () => {
  const { t } = useT();
  const loop = t >= LOOP0;
  const capa = t < CAPA_T1 || loop;
  return (
    <AbsoluteFill style={{ background: VIVO.ceu }}>
      <AbsoluteFill style={{ filter: filtroDe(t) }}>
        <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
          <Cena3D />
        </ThreeCanvas>
      </AbsoluteFill>
      <Onda />
      <Marca3D />
      {capa && <CapaTitulo t1={CAPA_T1} loop0={LOOP0} top={110} linhas={[{ txt: "E SE VOCÊ TIVESSE", tam: 86 }, { txt: "O THE WORLD", tam: 120, cor: COR.amarelo }, { txt: "NA VIDA REAL? ⏸", tam: 100 }]} />}
      {!loop && <Dia />}
      {!loop && <Contador />}
      {!loop && <Prova />}
      {!loop && <Comenta />}
      {!loop && EST.map((b, i) => <Estouro2D key={i} t0={b.t0} t1={b.t1} txt={b.txt} sub={b.sub} cor={b.cor} corTxt={b.corTxt} tam={b.tam} y={420} />)}
      {!loop && <Chave3D chaves={CHAVES} y={1180} tam={150} />}
      <QuemFala />
      {!loop && <Legenda3D fala={F} fim={LOOP0} top={1480} escala={0.72} />}

      {CENAS.map((c, i) => (
        <Sequence key={i} from={Math.round(S[i] * 30)} layout="none"><Audio src={staticFile(PASTA + c.audio)} playbackRate={F.vel} /></Sequence>
      ))}
      <Sequence from={10} layout="none"><Audio src={staticFile("sfx/musica.wav")} volume={0.12} loop /></Sequence>
      {SONS.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.t * 30))} layout="none"><Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.v} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};

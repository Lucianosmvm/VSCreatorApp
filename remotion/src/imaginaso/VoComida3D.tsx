import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tlBruto from "../../public/videos/imagina-so-44-vo-nunca-para-de-te-dar-co-mxhmi3f6/timeline.json";
import { COR, mola, useT } from "./Bloco";
import { Boneco3D, Brilhos, Caixa, Camera, type Expr, Tigela3D, VIVO, closeRosto, tremor } from "./Bloco3D";
import { Cama3D, Marmita3D, Mesa3D } from "./Objetos3D";
import { PilhaPratos3D } from "./EscolaInterior3D";
import { CapaTitulo, Estouro2D, LuzVivo, QuartoVivo3D } from "./KitVivo";
import { Marca3D, montarFala } from "./Camada2D";

// Imagina Só #44 — "E se a sua VÓ nunca parasse de te dar COMIDA?" (10/12/2026). Esqueleto pergunta → problema →
// resposta: fala 1 = 3 dias na vó + mãe busca domingo + missão caber na calça; um "só que" por dia (lanche às 7h10,
// samambaia gordinha, pudim na cama); maior problema no domingo (calça não fecha, botão voa); resposta na fala 11
// (a vó já tinha uma calça 2 números maior). Você engorda a cada dia (`largura`). Loop.

const PASTA = "videos/imagina-so-44-vo-nunca-para-de-te-dar-co-mxhmi3f6/";
type CenaD = { inicio: number; dur: number; audio: string; quem: string; palavras: { w: string; t: number }[] };
const CENAS = (tlBruto as unknown as { cenas: CenaD[] }).cenas;
const longa = (w: string) => w.replace(/[^a-zA-Zà-ú]/g, "").length > 7;
const tl = { cenas: CENAS.map((c) => { const u = c.palavras[c.palavras.length - 1]; return { ...c, dur: Math.min(c.dur, u.t + (longa(u.w) ? 0.75 : 0.55)) }; }) };
const F = montarFala(tl, { vel: 1.1, inicio: 0.3 });
const { S, W } = F;
const PI = Math.PI;
const QUEM = CENAS.map((c) => c.quem);

type V3 = [number, number, number];
type Tipo = "mae" | "filho" | "pai" | "avo";
type Ator = {
  tipo: Tipo; pos: V3; rotY?: number; expr?: Expr; bracoE?: [number, number]; bracoD?: [number, number]; pernaE?: number; pernaD?: number;
  boca?: number; suor?: number; lagrimas?: number; amassa?: V3; esc?: number;
};
type Plano = { pos: V3; alvo: V3; fov?: number };
type Estado = { cam: Plano; atores: Ator[]; objs?: React.ReactNode };

// ── marcos ───────────────────────────────────────────────────────────────
const DOMINGO0 = W(0, "domingo"), MISSAO = W(0, "missao"), CALCA0 = W(0, "calca");
const POUQUINHO = W(1, "pouquinho");
const SETE2 = W(2, "sete"), DEZ = W(2, "dez"), LANCHE = W(2, "lanche");
const CHEIO = W(3, "cheio"), QUERO = W(3, "quero");
const BRACO = W(4, "braco");
const ESCONDE = W(5, "esconde"), GORDINHA = W(5, "gordinha");
const FINGE = W(6, "finge"), PUDIM6 = W(6, "pudim");
const PENSAR = W(7, "pensar");
const DOMINGO8 = W(8, "domingo"), CHEGA = W(8, "chega"), FECHA = W(8, "fecha");
const PRENDE = W(9, "prende"), ZIPER = W(9, "ziper"), VOA = W(9, "voa");
const SORRI = W(10, "sorri"), T_ARMARIO = W(10, "armario"), NUMEROS = W(10, "numeros");
const MARMITA = W(11, "marmita");
const COMENTA = W(12, "comenta"), PUDIM12 = W(12, "pudim");
const LOOP0 = W(13, "calca") + 0.75;
export const VO_COMIDA_DUR = LOOP0 + 0.05;

const ease = Easing.out(Easing.cubic);
const lin = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const prog = (t: number, a: number, b: number) => ease(lin(t, a, b));
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);
const fimFala = (k: number) => { const p = tl.cenas[k].palavras; return S[k] + (p[p.length - 1].t + 0.35) / F.vel; };
const bocaAvo = (t: number) => { const k = cenaDe(t); return QUEM[k] === "avo" && t < fimFala(k) ? 0.55 + 0.45 * Math.abs(Math.sin(t * 16)) : 0; };

/** você engorda a cada dia */
const largura = (t: number) => {
  if (t >= LOOP0) return 1;
  const k = cenaDe(t);
  if (k <= 1 || k === 13) return 1;
  if (k <= 4) return 1 + 0.12 * prog(t, S[2], LANCHE + 0.4);
  if (k === 5) return 1.12 + 0.1 * prog(t, S[5], S[6] - 0.2);
  if (k <= 7) return 1.22 + 0.12 * prog(t, PUDIM6, S[8] - 0.2);
  if (k === 9) return 1.42 + (t >= PRENDE && t < VOA ? 0.08 * Math.sin((t - PRENDE) * 30) : 0) - (t >= VOA ? 0.06 : 0);
  return 1.42;
};

// ── posições ─────────────────────────────────────────────────────────────
const KID: V3 = [-1.2, 0, 0.6];
const AVO: V3 = [1.6, 0, 0.2];
const MAE: V3 = [4.0, 0, -1.6];
const MESA: V3 = [0.3, 0, 0.7];
const VASO: V3 = [-3.4, 0, 0.2];
const CAMA: V3 = [-1.6, 0, -1.6];
const ARMARIO: V3 = [3.4, 0, -3.2];
const SALA: Plano = { pos: [0.4, 4.0, 9.0], alvo: [0.2, 2.2, -0.2], fov: 50 };
const entrega = { bracoD: [-1.5, 0.2] as [number, number], bracoE: [-1.5, -0.2] as [number, number] };
const cima = { bracoE: [-2.9, -0.35] as [number, number], bracoD: [-2.9, 0.35] as [number, number] };
const andando = (t: number) => ({ pernaE: Math.sin(t * 12) * 0.6, pernaD: -Math.sin(t * 12) * 0.6 });

const Pudim3D: React.FC<{ pos: V3; esc?: number }> = ({ pos, esc = 1 }) => (
  <group position={pos} scale={esc}>
    <Caixa s={[0.9, 0.06, 0.9]} cor="#ffffff" contorno={0.02} />
    <mesh position={[0, 0.28, 0]}><cylinderGeometry args={[0.32, 0.4, 0.5, 20]} /><meshToonMaterial color="#f2c14e" /></mesh>
    <mesh position={[0, 0.55, 0]}><cylinderGeometry args={[0.33, 0.33, 0.08, 20]} /><meshToonMaterial color="#8a4a1a" /></mesh>
  </group>
);
const Calca3D: React.FC<{ pos: V3; esc?: number; rot?: V3 }> = ({ pos, esc = 1, rot = [0, 0, 0] }) => (
  <group position={pos} scale={esc} rotation={rot}>
    <Caixa p={[0, 0.5, 0]} s={[1.2, 0.35, 0.5]} cor="#2b5fb0" contorno={0.03} />
    <Caixa p={[-0.32, -0.2, 0]} s={[0.52, 1.1, 0.48]} cor="#2b5fb0" contorno={0.03} />
    <Caixa p={[0.32, -0.2, 0]} s={[0.52, 1.1, 0.48]} cor="#2b5fb0" contorno={0.03} />
    <Caixa p={[0, 0.5, 0.26]} s={[0.1, 0.1, 0.04]} cor="#f2c14e" contorno={0.01} />
  </group>
);

// ── estado ───────────────────────────────────────────────────────────────
const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.05);
  const k = cenaDe(t);
  const w = largura(t);
  const voce = (extra: Partial<Ator>): Ator => ({ tipo: "filho", pos: KID, rotY: 0.3, expr: "feliz", amassa: [w, 1, w], ...extra });
  const avo = (extra: Partial<Ator>): Ator => ({ tipo: "avo", pos: AVO, rotY: -0.6, expr: "apaixonada", boca: bocaAvo(t), ...extra });
  const panela = (p: V3) => <Tigela3D t={t} pos={p} esc={0.9} />;

  if (k === 0 || k === 13) {
    return {
      cam: t < MISSAO - 0.1 ? closeRosto(KID, { dist: 3.8, alto: -0.4, rotY: 0.3 }) : SALA,
      atores: [voce({ expr: t >= CALCA0 - 0.2 ? "desconfiada" : "feliz", bracoD: [-0.3, 0.3] }), avo({ expr: "maniaca", ...entrega })],
      objs: <>{panela([AVO[0] - 0.6, 1.9, AVO[2] + 0.8])}<Caixa p={[KID[0] - 1.0, 0.45, KID[2]]} s={[0.9, 0.9, 0.5]} cor="#7b4bd6" contorno={0.04} /></>,
    };
  }
  if (k === 1 || k === 4 || k === 7 || k === 11) {
    const marm = k === 11 && t >= MARMITA - 0.3;
    return {
      cam: closeRosto(AVO, { rotY: -0.6, dist: 3.8, alto: -0.4 }),
      atores: [voce({ expr: k === 4 ? "choque" : k === 11 ? "chorando" : "tonta", lagrimas: k === 11 ? 1 : 0 }),
        avo({ expr: k === 7 ? "furiosa" : "apaixonada", ...(k === 1 || marm ? entrega : k === 4 ? { bracoD: [-1.5, -0.6] as [number, number] } : {}) })],
      objs: <>{k === 1 && <Tigela3D t={t} pos={[AVO[0] - 1.1, 1.35, AVO[2] + 0.5]} esc={0.55} />}{marm && <Marmita3D pos={[AVO[0] - 1.1, 1.35, AVO[2] + 0.5]} esc={0.7} />}
        {k === 7 && <Pudim3D pos={[AVO[0] - 1.1, 1.3, AVO[2] + 0.5]} esc={0.7} />}</>,
    };
  }
  if (k === 2 || k === 3) {
    const pratos = k === 2 ? 3 + Math.floor(prog(t, SETE2, LANCHE + 0.3) * 9) : 12 + Math.floor(prog(t, QUERO, S[4]) * 6);
    return {
      cam: k === 3 ? closeRosto(KID, { rotY: 0.3, dist: 4.0, alto: -0.4 }) : { pos: [0.5, 12.5, 2.2], alvo: [0.3, 1.4, 0.6], fov: 48 },
      atores: [voce({ expr: k === 3 ? (t >= QUERO ? "chorando" : "tonta") : t >= DEZ ? "choque" : "feliz", suor: k === 3 ? 1 : 0, lagrimas: k === 3 && t >= QUERO ? 1 : 0 }),
        avo({ expr: "maniaca", ...entrega })],
      objs: <><Mesa3D pos={MESA} esc={0.9} /><PilhaPratos3D pos={[MESA[0], 1.55, MESA[2]]} quantidade={pratos} esc={0.9} />{panela([AVO[0] - 0.6, 1.9, AVO[2] + 0.8])}</>,
    };
  }
  if (k === 5) {
    const gorda = 0.55 + 0.7 * prog(t, GORDINHA - 0.3, GORDINHA + 0.4);
    const feijao = t >= ESCONDE && t < W(5, "planta") + 0.3;
    return {
      cam: { pos: [-1.4, 3.6, 7.4], alvo: [-2.4, 2.0, 0.2], fov: 50 },
      atores: [voce({ pos: [-2.0, 0, 0.8], rotY: -0.9, expr: t >= GORDINHA ? "choque" : "maniaca", ...(feijao ? entrega : {}) })],
      objs: <>
        <Caixa p={[VASO[0], 0.55, VASO[2]]} s={[1.1, 1.1, 1.1]} cor="#c25a2a" contorno={0.04} />
        <mesh position={[VASO[0], 1.1 + gorda, VASO[2]]} scale={gorda}><sphereGeometry args={[1, 16, 12]} /><meshToonMaterial color="#3fae4a" /></mesh>
        {[0, 1, 2, 3, 4].map((i) => <Caixa key={i} p={[VASO[0] + Math.cos(i * 1.3) * gorda * 0.9, 1.3 + gorda * 1.6, VASO[2] + Math.sin(i * 1.3) * gorda * 0.9]} s={[0.12, 0.6, 0.3]} rot={[0.4, i, 0.5]} cor="#5ad35a" contorno={0.02} />)}
        {feijao && <Tigela3D t={t} pos={[-2.6, 1.9, 0.9]} esc={0.7} />}
        {t >= GORDINHA && <Brilhos t={t} pos={[VASO[0], 2.6, VASO[2]]} raio={1.4} cor="#8ff08f" />}
      </>,
    };
  }
  if (k === 6) {
    const vem = prog(t, PUDIM6 - 0.6, PUDIM6 + 0.3);
    return {
      cam: { pos: [0.6, 3.8, 7.6], alvo: [-0.6, 2.0, -1.0], fov: 50 },
      atores: [voce({ pos: [CAMA[0] + 0.2, 0, CAMA[2] + 1.8], rotY: 0.2, expr: t >= PUDIM6 ? "choque" : "sono" }),
        ...(t >= PUDIM6 - 0.8 ? [avo({ pos: lerp3([4.2, 0, 0.6], [0.6, 0, 0.4], vem), rotY: -1.1, ...entrega, ...(vem < 1 ? andando(t) : {}) })] : [])],
      objs: <><Cama3D pos={CAMA} esc={1.1} />{t >= PUDIM6 - 0.8 && <Pudim3D pos={soma(lerp3([4.2, 0, 0.6], [0.6, 0, 0.4], vem), [-0.7, 1.75, 0.6])} esc={1.0} />}</>,
    };
  }
  if (k === 8 || k === 9) {
    const botao = k === 9 && t >= VOA ? lin(t, VOA, VOA + 0.9) : 0;
    const puxa = k === 9 && t >= ZIPER - 0.1 && t < VOA;
    return {
      cam: k === 9 ? closeRosto(KID, { rotY: 0.3, dist: 4.4, alto: 0.2 }) : SALA,
      atores: [voce({ expr: k === 9 ? (t >= VOA ? "choque" : "furiosa") : t >= FECHA - 0.2 ? "chorando" : "desconfiada", suor: 1,
          bracoE: puxa || t >= FECHA - 0.2 ? [-0.8, -0.1] : [-0.3, -0.3], bracoD: puxa || t >= FECHA - 0.2 ? [-0.8, 0.1] : [-0.3, 0.3] }),
        { tipo: "mae", pos: MAE, rotY: -0.8, expr: t >= FECHA - 0.2 || k === 9 ? "choque" : "feliz", bracoD: [-2.6, 0.5] }, avo({ expr: "apaixonada" })],
      objs: <>
        {/* porta */}
        <Caixa p={[MAE[0] + 0.2, 2.2, MAE[2] - 0.6]} s={[2.2, 4.4, 0.2]} cor="#a86e45" contorno={0.04} />
        {botao > 0 && botao < 1 && <mesh position={[KID[0] + botao * 6, 1.6 + Math.sin(botao * PI) * 2.6, KID[2] + 0.8 + botao * 1.2]}>
          <cylinderGeometry args={[0.16, 0.16, 0.06, 16]} /><meshToonMaterial color="#f2c14e" /></mesh>}
      </>,
    };
  }
  if (k === 10) {
    const tira = prog(t, T_ARMARIO - 0.2, NUMEROS);
    return {
      cam: { pos: [1.4, 4.0, 9.2], alvo: [1.4, 2.4, -1.0], fov: 50 },
      atores: [voce({ expr: t >= NUMEROS ? "apaixonada" : "choque" }), { tipo: "mae", pos: MAE, rotY: -0.8, expr: "choque" },
        avo({ pos: [2.4, 0, -1.4], rotY: -0.9, expr: t >= SORRI ? "orgulhosa" : "feliz", ...(t >= T_ARMARIO - 0.2 ? cima : {}) })],
      objs: <>
        <Caixa p={[ARMARIO[0], 2.4, ARMARIO[2]]} s={[2.2, 4.8, 1.2]} cor="#8a5a3a" contorno={0.05} />
        <Caixa p={[ARMARIO[0] - 0.55, 2.4, ARMARIO[2] + 0.62]} s={[1.0, 4.4, 0.05]} cor="#a86e45" contorno={0.03} rot={[0, tira * 1.2, 0]} />
        {t >= T_ARMARIO - 0.2 && <Calca3D pos={lerp3([ARMARIO[0], 2.4, ARMARIO[2] + 0.6], [0.6, 2.6, -0.4], tira)} esc={1 + tira * 0.7} />}
        {t >= NUMEROS && <Brilhos t={t} pos={[0.6, 2.8, -0.4]} raio={1.6} cor="#ffd23f" />}
      </>,
    };
  }
  // 12: comenta
  return {
    cam: SALA,
    atores: [voce({ expr: "tonta", bracoD: [-1.5, 0.2] }), avo({ expr: "apaixonada", ...entrega })],
    objs: <><Marmita3D pos={[KID[0] + 0.3, 1.75, KID[2] + 0.8]} esc={1.0} /><Pudim3D pos={[AVO[0] - 0.6, 1.75, AVO[2] + 0.8]} /></>,
  };
};

const Personagem: React.FC<{ a: Ator }> = ({ a }) => (
  <group position={a.pos}>
    <group scale={a.amassa ?? [1, 1, 1]}>
      <Boneco3D tipo={a.tipo} rotY={a.rotY} esc={a.esc} expr={a.expr} bracoE={a.bracoE} bracoD={a.bracoD} pernaE={a.pernaE} pernaD={a.pernaD}
        boca={a.boca} suor={a.suor} lagrimas={a.lagrimas} />
    </group>
  </group>
);

const TREMORES: [number, number, number][] = [[POUQUINHO, 0.3, 0.06], [LANCHE, 0.3, 0.06], [GORDINHA, 0.4, 0.1], [PENSAR, 0.3, 0.08], [FECHA, 0.4, 0.1], [VOA, 0.5, 0.14], [NUMEROS, 0.4, 0.1]];

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  // visual QP: câmera sempre andando — aproxima ~7% e gira ~0,05 rad ao longo do plano
  const k = cenaDe(t);
  const ini = k === 0 && t >= MISSAO - 0.1 ? MISSAO - 0.1 : S[k];
  const fim = k + 1 < S.length ? S[k + 1] : LOOP0;
  const kk = t >= LOOP0 ? 0 : lin(t, ini, fim);
  const rel = e.cam.pos.map((v, i) => v - e.cam.alvo[i]);
  const ang = 0.05 * (kk - 0.5), c = Math.cos(ang), sn = Math.sin(ang), z = 1 - 0.07 * kk;
  const pos: V3 = [e.cam.alvo[0] + (rel[0] * c - rel[2] * sn) * z, e.cam.alvo[1] + rel[1] * z, e.cam.alvo[2] + (rel[0] * sn + rel[2] * c) * z];
  const tr = soma([0, 0, 0], ...TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp)));
  return (
    <>
      <Camera pos={soma(pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} />
      <LuzVivo forca={0.8} rosa="#ff9a5c" ciano="#7fb8ff" />
      <QuartoVivo3D t={t} />
      {e.atores.map((a, i) => <Personagem key={i} a={a} />)}
      {e.objs}
    </>
  );
};

// ── camada 2D ────────────────────────────────────────────────────────────
const cartao: React.CSSProperties = { background: "#ffffff", border: `8px solid ${COR.linha}`, borderRadius: 30, boxShadow: "0 12px 0 rgba(0,0,0,.25)",
  fontFamily: "Poppins", fontWeight: 900, color: COR.linha };
const TOPO = 330;

/** HUD pequeno fixo (canto sup. esq.): dias + relógio — no lugar dos cartões grandes */
const DIAS = ["SEX", "SÁB", "DOM"];
const HUD: React.FC = () => {
  const { t } = useT();
  if (t >= LOOP0 || t < S[2] - 0.1 || cenaDe(t) >= 12) return null;
  const k = cenaDe(t);
  const dia = k <= 4 ? 0 : k === 5 ? 1 : k <= 7 ? 2 : 3;
  const chip = (txt: string, on: boolean, feito: boolean): React.CSSProperties => ({ ...cartao, border: "4px solid #1a1a2a", borderRadius: 14,
    padding: "2px 12px", fontSize: 30, background: on ? COR.amarelo : feito ? "#ffffffcc" : "#ffffff66", color: "#1a1a2a", textDecoration: feito ? "line-through" : "none" });
  const hora = k === 2 ? (t >= DEZ - 0.1 ? "7:10" : "7:00") : null;
  return (
    <div style={{ position: "absolute", left: 36, top: 135, display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", gap: 8 }}>{DIAS.map((d, i) => <span key={d} style={chip(d, i === dia || (dia === 3 && i === 2), i < dia && !(dia === 3 && i === 2))}>{d}</span>)}</div>
      {hora && <span style={{ ...cartao, border: "4px solid #1a1a2a", borderRadius: 14, padding: "2px 14px", fontSize: 38, alignSelf: "flex-start", background: t >= DEZ - 0.1 ? "#e0364f" : "#ffffff", color: t >= DEZ - 0.1 ? "#fff" : "#1a1a2a" }}>⏰ {hora}</span>}
    </div>
  );
};

/** etiqueta pequena amarela (estilo QP), uma por vez, nunca junto de estouro */
type Tag = { t0: number; t1: number; txt: string; top: number };
const TAGS: Tag[] = [
  { t0: MISSAO - 0.1, t1: S[1] - 0.05, txt: "🎯 CABER NA CALÇA", top: 560 },
  { t0: QUERO - 0.1, t1: S[4] - 0.05, txt: "“QUERO MAIS” 👂", top: 560 },
  { t0: NUMEROS - 0.1, t1: S[11] - 0.05, txt: "+2 NÚMEROS", top: 520 },
  { t0: MARMITA - 0.1, t1: S[12] - 0.05, txt: "🍱 MARMITA", top: 980 },
];
const Etiquetas: React.FC = () => {
  const { t, fps } = useT();
  if (t >= LOOP0) return null;
  return <>{TAGS.filter((c) => t >= c.t0 && t < c.t1).map((c, i) => {
    const p = Math.min(1, mola(t, c.t0, fps, 9, 260));
    return (
      <div key={i} style={{ position: "absolute", left: 0, right: 0, top: c.top, textAlign: "center", transform: `scale(${0.5 + 0.5 * p}) rotate(-3deg)` }}>
        <span style={{ ...cartao, display: "inline-block", border: "5px solid #1a1a2a", borderRadius: 16, padding: "4px 22px", fontSize: 54, background: COR.amarelo, color: "#1a1a2a" }}>{c.txt}</span>
      </div>
    );
  })}</>;
};

/** legenda curta (estilo QP): 1–2 palavras por vez, caixa alta, branca com contorno fino */
const BLOCOS: { w: string; t: number }[] = (() => {
  const out: { w: string; t: number }[] = [];
  const ps = F.palavras.filter((p) => p.t < LOOP0);
  for (let i = 0; i < ps.length; i++) {
    const a = ps[i], b = ps[i + 1];
    const curta = (w: string) => w.replace(/[^\p{L}]/gu, "").length <= 2;
    if (b && b.k === a.k && curta(a.w) && (a.w + b.w).length <= 12 && !/[.,!?…:]$/.test(a.w)) { out.push({ w: a.w + " " + b.w, t: a.t }); i++; }
    else out.push({ w: a.w, t: a.t });
  }
  return out;
})();
const LegendaCurta: React.FC = () => {
  const { t, fps } = useT();
  if (t >= LOOP0 || t < 0.25) return null;
  let i = -1;
  BLOCOS.forEach((b, j) => { if (t >= b.t - 0.04) i = j; });
  if (i < 0) return null;
  const b = BLOCOS[i];
  if (t > fimFala(cenaDe(b.t)) + 0.25) return null;
  const p = Math.min(1, mola(t, b.t - 0.04, fps, 14, 300));
  const txt = b.w.replace(/[.,!?…:;"“”]/g, "").toUpperCase();
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: 1420, textAlign: "center", transform: `scale(${0.85 + 0.15 * p})` }}>
      <span style={{ fontFamily: "Poppins", fontWeight: 900, fontSize: 104, color: "#ffffff", WebkitTextStroke: "5px #1a1a2a", paintOrder: "stroke fill",
        textShadow: "0 6px 0 #1a1a2a", letterSpacing: 1 }}>{txt}</span>
    </div>
  );
};

/** medidor de barriga */
const Barriga: React.FC = () => {
  const { t } = useT();
  if (t >= LOOP0 || t < S[2] - 0.1 || cenaDe(t) >= 12) return null;
  const w = largura(t);
  const pct = Math.min(1, (w - 1) / 0.42);
  const cor = pct > 0.85 ? "#e0364f" : pct > 0.5 ? "#ff8a3d" : "#5ad35a";
  return (
    <div style={{ position: "absolute", right: 30, top: 135, width: 90, fontFamily: "Poppins", fontWeight: 900, textAlign: "center" }}>
      <div style={{ fontSize: 30, color: "#ffffff", textShadow: "0 3px 0 #1a1a2a" }}>👖 CALÇA</div>
      <div style={{ margin: "8px auto 0", width: 60, height: 200, borderRadius: 30, background: "#ffffff55", border: "6px solid #1a1a2a", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${pct * 100}%`, background: cor }} />
      </div>
    </div>
  );
};

const Comenta: React.FC = () => {
  const { t, fps } = useT();
  if (t >= LOOP0 || cenaDe(t) !== 12 || t < COMENTA - 0.1) return null;
  const k2 = Math.min(1, mola(t, COMENTA - 0.05, fps, 9, 260));
  const b = t >= PUDIM12 - 0.05 ? Math.min(1, mola(t, PUDIM12 - 0.05, fps, 9, 300)) : 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: TOPO + 120, textAlign: "center", transform: `scale(${0.4 + 0.6 * k2}) rotate(-3deg)` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "14px 40px", fontSize: 76 }}>💬 COMENTA:</span>
      <div style={{ marginTop: 18, transform: `scale(${0.3 + 0.7 * b})`, opacity: b }}>
        <span style={{ ...cartao, display: "inline-block", padding: "10px 50px", fontSize: 120, background: COR.amarelo }}>PUDIM 🍮</span>
      </div>
    </div>
  );
};

type Est = { t0: number; t1: number; txt: string; sub?: string; cor?: string; corTxt?: string; tam?: number };
const EST: Est[] = [
  { t0: GORDINHA - 0.05, t1: S[6] - 0.05, txt: "GORDINHA!", sub: "🪴🫘", cor: "#5ad35a", corTxt: "#ffffff", tam: 150 },
  { t0: PUDIM6 - 0.05, t1: S[7] - 0.05, txt: "PUDIM", sub: "🍮 NA CAMA", cor: COR.amarelo, corTxt: "#ffffff", tam: 160 },
  { t0: VOA - 0.05, t1: S[10] - 0.05, txt: "PLOC!", sub: "🔘 BOTÃO VOOU", cor: "#e0364f", corTxt: "#ffffff", tam: 170 },
];
const SONS: { t: number; s: string; v: number }[] = [
  { t: 0.15, s: "whoosh", v: 0.35 }, { t: DOMINGO0, s: "pop", v: 0.35 }, { t: MISSAO, s: "plim", v: 0.35 }, { t: POUQUINHO, s: "pop", v: 0.35 },
  { t: S[2], s: "campainha", v: 0.3 }, { t: DEZ, s: "alarme", v: 0.3 }, { t: LANCHE, s: "pop", v: 0.35 }, { t: CHEIO, s: "erro", v: 0.35 },
  { t: QUERO, s: "plim", v: 0.35 }, { t: BRACO, s: "pop", v: 0.35 }, { t: S[5], s: "campainha", v: 0.3 }, { t: ESCONDE, s: "whoosh", v: 0.3 },
  { t: GORDINHA, s: "impacto", v: 0.4 }, { t: S[6], s: "campainha", v: 0.3 }, { t: FINGE, s: "grilo", v: 0.3 }, { t: PUDIM6, s: "impacto", v: 0.4 },
  { t: PENSAR, s: "martelo", v: 0.35 }, { t: DOMINGO8, s: "grave", v: 0.45 }, { t: FECHA, s: "erro", v: 0.45 }, { t: PRENDE, s: "ar", v: 0.35 },
  { t: ZIPER, s: "risco", v: 0.4 }, { t: VOA, s: "impacto", v: 0.55 }, { t: VOA + 0.05, s: "whoosh", v: 0.4 }, { t: T_ARMARIO, s: "pop", v: 0.35 },
  { t: NUMEROS, s: "aura", v: 0.45 }, { t: MARMITA, s: "plim", v: 0.4 }, { t: COMENTA, s: "pop", v: 0.45 }, { t: PUDIM12, s: "plim", v: 0.45 },
  { t: S[13], s: "whoosh", v: 0.35 },
];

const CAPA_T1 = 1.5;
export const ImaginaSoVoComida3D: React.FC = () => {
  const { t } = useT();
  const loop = t >= LOOP0;
  const capa = t < CAPA_T1 || loop;
  return (
    <AbsoluteFill style={{ background: VIVO.ceu }}>
      <AbsoluteFill style={{ filter: "saturate(0.7) contrast(1.06)" }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,170,90,.10), rgba(40,20,60,.18))", pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(10,5,25,.38) 100%)", pointerEvents: "none" }} />
      </AbsoluteFill>
      <Marca3D />
      {capa && <CapaTitulo t1={CAPA_T1} loop0={LOOP0} top={110} linhas={[{ txt: "E SE A SUA VÓ", tam: 78 }, { txt: "NUNCA PARASSE DE", tam: 68 }, { txt: "TE DAR COMIDA? 👵🍝", tam: 74, cor: COR.amarelo }]} />}
      {!loop && t >= CAPA_T1 && <HUD />}
      {!loop && t >= CAPA_T1 && <Etiquetas />}
      {!loop && t >= CAPA_T1 && <Barriga />}
      {!loop && <Comenta />}
      {!loop && EST.map((b, i) => <Estouro2D key={i} t0={b.t0} t1={b.t1} txt={b.txt} sub={b.sub} cor={b.cor} corTxt={b.corTxt} tam={b.tam} y={420} />)}
      <LegendaCurta />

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

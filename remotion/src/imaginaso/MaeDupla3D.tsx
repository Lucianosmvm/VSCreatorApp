import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tlBruto from "../../public/videos/imagina-so-43-mae-na-sua-dupla-da-final--mxgjbjua/timeline.json";
import { COR, mola, useT } from "./Bloco";
import { Boneco3D, Brilhos, Caixa, Camera, Controle3D, type Expr, VIVO, closeRosto, tremor } from "./Bloco3D";
import { Sofa3D, TVJogo3D, Trofeu3D } from "./Objetos3D";
import { CapaTitulo, Estouro2D, LuzVivo, QuartoVivo3D } from "./KitVivo";
import { Chave3D, Legenda3D, Marca3D, chavesAuto, montarFala } from "./Camada2D";

// Imagina Só #43 — "E se a sua MÃE fosse a sua DUPLA na final?" (09/12/2026). Primeiro no esqueleto
// pergunta → problema → resposta (skill roteiro-vivo): fala 1 = o que quer (final) + o que atrapalha (só sobrou a mãe)
// + prazo (8 da noite); um "só que" por rodada; maior problema na virada (você cai, 1 × 1); resposta na fala 11
// (campeões); loop. Jogo genérico, nenhuma marca. A tela do jogo é uma janela 2D (`TelaJogo`).

const PASTA = "videos/imagina-so-43-mae-na-sua-dupla-da-final--mxgjbjua/";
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
type Estado = { cam: Plano; atores: Ator[]; objs?: React.ReactNode; tvDesligada?: boolean };

// ── marcos ───────────────────────────────────────────────────────────────
const MAE0 = W(0, "mae"), OITO = W(0, "oito"), FALTOU = W(0, "faltou");
const NEGOCIO = W(1, "negocio");
const CABECA = W(2, "cabeca");
const PAREDE3 = W(3, "parede"), EMPURRANDO = W(3, "empurrando");
const DEFEITO = W(4, "defeito");
const MICRO = W(5, "microfone"), MUNDO5 = W(5, "mundo");
const BANHO6 = W(6, "banho"), LASANHA = W(6, "lasanha");
const PAUSAR = W(7, "pausar"), ROUPA = W(7, "roupa");
const FINAL8 = W(8, "final"), CAI = W(8, "cai"), MELHOR = W(8, "melhor");
const CHINELO9 = W(9, "chinelo"), OLHAR = W(9, "olhar");
const TIRO = W(10, "tiro"), ACERTOU = W(10, "acertou"), CAMPEOES = W(10, "campeoes");
const DESLIGA = W(11, "desliga"), BANHO11 = W(11, "banho");
const COMENTA = W(12, "comenta"), CHINELO12 = W(12, "chinelo");
const LOOP0 = W(13, "mae") + 0.7;
export const MAE_DUPLA_DUR = LOOP0 + 0.05;

const ease = Easing.out(Easing.cubic);
const lin = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const prog = (t: number, a: number, b: number) => ease(lin(t, a, b));
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);
const fimFala = (k: number) => { const p = tl.cenas[k].palavras; return S[k] + (p[p.length - 1].t + 0.35) / F.vel; };
const bocaMae = (t: number) => { const k = cenaDe(t); return QUEM[k] === "mae" && t < fimFala(k) ? 0.55 + 0.45 * Math.abs(Math.sin(t * 16)) : 0; };

// ── posições ─────────────────────────────────────────────────────────────
const SOFA: V3 = [0, 0, -2.4];
const SENT = { pernaE: -PI / 2, pernaD: -PI / 2 };
const KID: V3 = [-0.75, 0.95, -2.2];
const MAE_S: V3 = [0.75, 0.95, -2.2];
const MAE_P: V3 = [2.0, 0, -0.6];
const TV: V3 = [-6.2, 0, -0.4];
const joga = (t: number, f = 1) => ({ bracoE: [-1.3 + Math.sin(t * 22) * 0.08 * f, -0.25] as [number, number], bracoD: [-1.3 - Math.sin(t * 19) * 0.08 * f, 0.25] as [number, number] });
const cima = { bracoE: [-2.9, -0.35] as [number, number], bracoD: [-2.9, 0.35] as [number, number] };
const ControleMao: React.FC<{ p: V3; t: number; brilho?: number; invertido?: boolean }> = ({ p, t, brilho = 0, invertido }) =>
  <Controle3D pos={[p[0], p[1] + 1.5 + Math.sin(t * 20) * 0.02, p[2] + 0.75]} rot={[0.5, 0, invertido ? PI : 0]} esc={0.7} brilho={brilho} />;
const SALA: Plano = { pos: [0.6, 4.4, 9.0], alvo: [0, 3.0, -2.0], fov: 50 };
const BAIXO: Plano = { pos: [0.4, 4.6, 9.4], alvo: [0, 5.0, -2.0], fov: 50 }; // personagens embaixo da tela do jogo

// ── estado ───────────────────────────────────────────────────────────────
const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.05);
  const k = cenaDe(t);
  const sentou = !(k === 0 && t < MAE0 - 0.35) && k !== 11;
  const maePe: V3 = k === 0 ? lerp3([4.6, 0, -0.4], MAE_P, prog(t, 0.05, MAE0 - 0.4)) : MAE_P;
  const filho = (extra: Partial<Ator>): Ator => ({ tipo: "filho", pos: KID, ...SENT, expr: "feliz", ...joga(t), ...extra });
  const mae = (extra: Partial<Ator>): Ator => sentou
    ? { tipo: "mae", pos: MAE_S, ...SENT, expr: "desconfiada", boca: bocaMae(t), ...joga(t, 0.3), ...extra }
    : { tipo: "mae", pos: maePe, rotY: -0.5, expr: "feliz", boca: bocaMae(t), pernaE: Math.sin(t * 12) * 0.6, pernaD: -Math.sin(t * 12) * 0.6, ...extra };
  const ctrl = (inv = false, b = 0) => <>{<ControleMao p={KID} t={t} brilho={0.2} />}{sentou && <ControleMao p={MAE_S} t={t} invertido={inv} brilho={b} />}</>;

  if (k <= 2) {
    return {
      cam: k === 0 ? (t < FALTOU ? closeRosto(KID, { dist: 3.8, alto: -0.4, lado: 0.2 }) : SALA) : k === 1 ? closeRosto(MAE_S, { dist: 3.6, alto: -0.4 }) : { pos: [1.4, 3.0, 3.4], alvo: [0.7, 2.3, -1.6], fov: 50 },
      atores: [filho({ expr: k === 0 ? (t >= FALTOU ? "chorando" : "desconfiada") : k === 2 ? "choque" : "estrabica", lagrimas: k === 0 && t >= FALTOU ? 1 : 0 }),
        mae({ expr: k === 2 ? "orgulhosa" : "feliz", ...(k === 1 ? { bracoD: [-1.6, 0.3] as [number, number] } : {}) })],
      objs: ctrl(k >= 1 && k <= 3, 0),
    };
  }
  if (k === 4 || k === 6) {
    return {
      cam: closeRosto(MAE_S, { dist: 3.8, alto: -0.4 }),
      atores: [filho({ expr: "choque" }), mae({ expr: k === 4 ? "furiosa" : "brava", ...(k === 6 ? { bracoD: [-2.4, 0.3] as [number, number] } : {}) })],
      objs: ctrl(k === 4),
    };
  }
  if (k === 7) {
    const levanta = t >= PAUSAR - 0.2;
    return {
      cam: BAIXO,
      atores: [filho({ expr: t >= ROUPA ? "chorando" : "choque", lagrimas: t >= ROUPA ? 1 : 0 }),
        levanta ? { tipo: "mae", pos: [1.4, 0, -1.2], rotY: -0.9, expr: "brava", bracoD: [-1.7, 0.2] } : mae({})],
      objs: <><ControleMao p={KID} t={t} />{levanta && t >= ROUPA - 0.1 && <Caixa p={[0.9, 2.0, -0.4]} s={[0.9, 0.9, 0.08]} cor="#ff8a3d" rot={[0, -0.9, 0.1]} />}</>,
    };
  }
  if (k === 8 || k === 9) {
    return {
      cam: k === 9 ? closeRosto(MAE_S, { dist: 3.8, alto: -0.4 }) : BAIXO,
      atores: [filho({ expr: t >= CAI ? "chorando" : "furiosa", lagrimas: t >= CAI ? 1 : 0, suor: 1, ...(t >= CAI ? { bracoE: [-0.3, -0.3] as [number, number], bracoD: [-0.3, 0.3] as [number, number] } : {}) }),
        mae({ expr: k === 9 ? (t >= OLHAR - 0.3 ? "sono" : "maniaca") : t >= MELHOR ? "maniaca" : "desconfiada" })],
      objs: <><ControleMao p={KID} t={t} />{t < CAI && <></>}<ControleMao p={MAE_S} t={t} brilho={0.6} /></>,
    };
  }
  if (k === 10) {
    const pulo = t >= CAMPEOES - 0.2 ? Math.abs(Math.sin((t - CAMPEOES) * 9)) * 0.5 : 0;
    return {
      cam: t < CAMPEOES ? BAIXO : SALA,
      atores: [filho({ pos: [KID[0], KID[1] + pulo, KID[2]], expr: t >= ACERTOU ? "apaixonada" : "choque", ...(t >= ACERTOU ? cima : {}) }),
        mae({ expr: t >= ACERTOU ? "orgulhosa" : "sono" })],
      objs: <><ControleMao p={MAE_S} t={t} brilho={0.8} />{t >= CAMPEOES - 0.1 && <>
        <Trofeu3D pos={[KID[0], KID[1] + 3.6 + pulo, KID[2] + 0.4]} esc={0.8} /><Brilhos t={t} pos={[0, 3.2, -2.0]} raio={2.2} cor="#ffd23f" /></>}</>,
    };
  }
  if (k === 11) {
    return {
      cam: SALA,
      atores: [filho({ expr: "choque" }), { tipo: "mae", pos: [1.6, 0, -1.0], rotY: -1.1, expr: "brava", boca: bocaMae(t), bracoD: [-1.6, 0.1] }],
      objs: <ControleMao p={KID} t={t} />,
      tvDesligada: t >= DESLIGA,
    };
  }
  // 3, 5, 12: no sofá jogando (a tela do jogo aparece em 2D)
  return {
    cam: k === 12 ? SALA : BAIXO,
    atores: [filho({ expr: k === 3 ? (t >= EMPURRANDO ? "tonta" : "choque") : k === 5 ? "choque" : "feliz", ...(k === 3 && t >= EMPURRANDO ? { bracoD: [-2.6, 0.6] as [number, number] } : {}) }),
      mae({ expr: k === 3 ? "desconfiada" : k === 5 ? "feliz" : "orgulhosa" })],
    objs: ctrl(k === 3),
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

const TREMORES: [number, number, number][] = [[FALTOU, 0.3, 0.06], [DEFEITO, 0.3, 0.08], [LASANHA, 0.3, 0.06], [CAI, 0.4, 0.1], [ACERTOU, 0.5, 0.14], [DESLIGA, 0.3, 0.08]];

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const tr = soma([0, 0, 0], ...TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp)));
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} />
      <LuzVivo forca={1} />
      <QuartoVivo3D t={t} />
      <Sofa3D pos={SOFA} esc={1.2} />
      <TVJogo3D t={t} pos={TV} rotY={PI / 2} esc={0.9} />
      {e.tvDesligada && <Caixa p={[TV[0] + 0.22, 2.34, TV[2]]} s={[0.04, 2.5, 4.3]} cor="#101018" contorno={0} />}
      {e.atores.map((a, i) => <Personagem key={i} a={a} />)}
      {e.objs}
    </>
  );
};

// ── camada 2D ────────────────────────────────────────────────────────────
const cartao: React.CSSProperties = { background: "#ffffff", border: `8px solid ${COR.linha}`, borderRadius: 30, boxShadow: "0 12px 0 rgba(0,0,0,.25)",
  fontFamily: "Poppins", fontWeight: 900, color: COR.linha };
const TOPO = 330;

/** a tela do jogo (genérica): arena, bonecos de bloco, HUD */
const Boneco2D: React.FC<{ x: number; y: number; cor: string; nome?: string; caido?: boolean; esc?: number; jitter?: number }> = ({ x, y, cor, nome, caido, esc = 1, jitter = 0 }) => (
  <div style={{ position: "absolute", left: x + jitter, top: y, transform: `scale(${esc}) rotate(${caido ? 90 : 0}deg)`, transformOrigin: "50% 100%", textAlign: "center" }}>
    {nome && !caido && <div style={{ fontFamily: "Poppins", fontWeight: 900, fontSize: 26, color: "#ffffff", marginBottom: 4, whiteSpace: "nowrap", transform: "translateX(-20%)" }}>{nome}</div>}
    <div style={{ width: 54, height: 54, background: "#f2c9a0", border: "4px solid #1a1a2a", margin: "0 auto" }} />
    <div style={{ width: 70, height: 70, background: cor, border: "4px solid #1a1a2a", margin: "0 auto" }} />
    <div style={{ width: 70, height: 40, display: "flex", justifyContent: "space-between", margin: "0 auto" }}>
      <div style={{ width: 30, height: 40, background: "#2b3a7a", border: "4px solid #1a1a2a" }} /><div style={{ width: 30, height: 40, background: "#2b3a7a", border: "4px solid #1a1a2a" }} />
    </div>
  </div>
);

const TelaJogo: React.FC = () => {
  const { t, fps } = useT();
  if (t >= LOOP0) return null;
  const k = cenaDe(t);
  const vis = k === 3 || k === 5 || k === 7 || k === 8 || (k === 9) || (k === 10 && t < CAMPEOES + 0.2);
  if (!vis) return null;
  const p = Math.min(1, mola(t, S[k], fps, 10, 240));
  const parede = k === 3;
  const finalz = k >= 8;
  const tiro = k === 10 && t >= TIRO;
  const voo = k === 9 && t >= CHINELO9 - 0.1 ? lin(t, CHINELO9 - 0.1, OLHAR + 0.3) : k === 10 ? 1 : 0;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 420, height: 560, transform: `scale(${0.6 + 0.4 * p})`, opacity: p,
      border: `10px solid ${COR.linha}`, borderRadius: 26, overflow: "hidden", background: "linear-gradient(#5fc8ff 0%, #9fe0ff 55%, #5ad35a 55%, #3fae4a 100%)", boxShadow: "0 14px 0 rgba(0,0,0,.3)" }}>
      {/* parede */}
      {parede && <div style={{ position: "absolute", right: 0, top: 120, width: 140, height: 330, background: "repeating-linear-gradient(0deg, #b05a3a 0 40px, #8a4228 40px 44px)", borderLeft: "6px solid #1a1a2a" }} />}
      {/* caixas de cenário */}
      {!parede && <><div style={{ position: "absolute", left: 360, top: 250, width: 110, height: 110, background: "#c98a5b", border: "5px solid #1a1a2a" }} />
        <div style={{ position: "absolute", left: 600, top: 220, width: 90, height: 140, background: "#8f9aaa", border: "5px solid #1a1a2a" }} /></>}
      {/* bonecos */}
      {parede && <Boneco2D x={640} y={240} cor="#ff5fa2" nome="👑 MÃE" jitter={t >= PAREDE3 ? Math.sin(t * 40) * 8 : 0} />}
      {!parede && !finalz && <><Boneco2D x={160} y={250} cor="#2bb3a3" nome="VOCÊ" /><Boneco2D x={300} y={250} cor="#ff5fa2" nome="👑 MÃE" /></>}
      {finalz && <>
        <Boneco2D x={130} y={250} cor="#2bb3a3" caido={t >= CAI} nome="VOCÊ" />
        <Boneco2D x={300} y={250} cor="#ff5fa2" nome="👑 MÃE" />
        <Boneco2D x={720} y={200} cor="#e0364f" nome="PRO_GAMER" esc={0.8} caido={tiro && t >= ACERTOU} />
      </>}
      {/* mira e chinelo voando */}
      {k === 9 && <div style={{ position: "absolute", left: 700, top: 210, fontSize: 120, opacity: 0.85 }}>⌖</div>}
      {voo > 0 && voo < 1 && <div style={{ position: "absolute", left: 340 + voo * 400, top: 260 - Math.sin(voo * PI) * 150, fontSize: 80, transform: `rotate(${voo * 900}deg)` }}>🩴</div>}
      {tiro && t < ACERTOU + 0.4 && <div style={{ position: "absolute", left: 700, top: 200, fontSize: 140 }}>💥</div>}
      {/* HUD */}
      <div style={{ position: "absolute", left: 20, top: 14, fontFamily: "Poppins", fontWeight: 900, fontSize: 40, color: "#ffffff", textShadow: "0 4px 0 #1a1a2a" }}>
        {finalz ? "🏆 FINAL • 1 × 1" : k === 3 ? "RODADA 1" : k === 5 ? "RODADA 2" : "RODADA 3"}
      </div>
      {(k === 5) && t >= MICRO - 0.1 && <div style={{ position: "absolute", right: 20, top: 14, fontFamily: "Poppins", fontWeight: 900, fontSize: 38, color: "#ffffff",
        background: "#e0364f", padding: "4px 16px", borderRadius: 14, opacity: 0.6 + 0.4 * Math.abs(Math.sin(t * 6)) }}>🎤 AO VIVO</div>}
      {k === 7 && t >= PAUSAR - 0.1 && <div style={{ position: "absolute", left: 0, right: 0, top: 210, textAlign: "center" }}>
        <span style={{ ...cartao, display: "inline-block", padding: "8px 30px", fontSize: 50 }}>⏸ PAUSAR? ❌ É ONLINE!</span></div>}
      {k === 8 && t >= CAI && <div style={{ position: "absolute", left: 0, right: 0, bottom: 30, textAlign: "center", fontFamily: "Poppins", fontWeight: 900, fontSize: 46, color: "#ffffff", textShadow: "0 4px 0 #1a1a2a" }}>💀 VOCÊ CAIU</div>}
    </div>
  );
};

/** chat do jogo rindo (fala 6) */
const Chat: React.FC = () => {
  const { t } = useT();
  if (t >= LOOP0 || cenaDe(t) !== 6) return null;
  const linhas = ["PRO_GAMER: KKKKKKK", "xX_Sniper: LASANHA? 😂", "Noob123: manda um pedaço", "PRO_GAMER: vai tomar banho kkk"];
  const n = Math.min(linhas.length, Math.floor((t - S[6]) / 0.45) + 1);
  return (
    <div style={{ position: "absolute", left: 60, top: 420, width: 640, background: "#0b1020e6", border: "6px solid #1a1a2a", borderRadius: 22, padding: "14px 20px" }}>
      <div style={{ fontFamily: "Poppins", fontWeight: 900, fontSize: 34, color: COR.amarelo }}>💬 CHAT DA PARTIDA</div>
      {linhas.slice(0, n).map((l, i) => <div key={i} style={{ fontFamily: "Poppins", fontWeight: 800, fontSize: 32, color: "#ffffff", marginTop: 4 }}>{l}</div>)}
    </div>
  );
};

type Card = { t0: number; t1: number; txt: string; tam?: number; bg?: string; fg?: string; rot?: number; sub?: string; top?: number };
const CARDS: Card[] = [
  { t0: OITO - 0.05, t1: S[1] - 0.05, txt: "⏰ 20:00 • FINAL", tam: 84, bg: "#241c46", fg: COR.amarelo, rot: -3, sub: FALTOU ? "dupla: ❌ faltou" : undefined },
  { t0: S[2], t1: S[3] - 0.05, txt: "⏰ 19:50", tam: 100, bg: "#e0364f", fg: "#ffffff", rot: 3, sub: "faltam 10 min 😰" },
  { t0: CABECA - 0.1, t1: S[3] - 0.05, txt: "🎮 DE CABEÇA PRA BAIXO", tam: 66, top: 1060, rot: -2 },
  { t0: ROUPA - 0.1, t1: S[8] - 0.05, txt: "👕 ESTENDER A ROUPA", tam: 72, top: 1060, bg: "#ff8a3d", fg: "#ffffff", rot: 3 },
  { t0: CAMPEOES - 0.05, t1: S[11] - 0.05, txt: "🏆 CAMPEÕES!", tam: 120, bg: COR.amarelo, rot: -3 },
  { t0: BANHO11 - 0.1, t1: S[12] - 0.05, txt: "🚿 VAI TOMAR BANHO", tam: 80, bg: "#5fc8ff", rot: 3 },
];
const Cartoes: React.FC = () => {
  const { t, fps } = useT();
  if (t >= LOOP0) return null;
  return <>{CARDS.filter((c) => t >= c.t0 && t < c.t1).map((c, i) => {
    const p = Math.min(1, mola(t, c.t0, fps, 9, 260));
    const sub = c.sub && (c.t0 !== OITO - 0.05 || t >= FALTOU);
    return (
      <div key={i} style={{ position: "absolute", left: 0, right: 0, top: c.top ?? TOPO, textAlign: "center", transform: `scale(${0.4 + 0.6 * p}) rotate(${c.rot ?? 0}deg)` }}>
        <span style={{ ...cartao, display: "inline-block", padding: "8px 40px", fontSize: c.tam ?? 90, background: c.bg ?? "#ffffff", color: c.fg ?? COR.linha }}>{c.txt}</span>
        {sub && <div style={{ marginTop: 14 }}><span style={{ ...cartao, display: "inline-block", padding: "6px 26px", fontSize: 50 }}>{c.sub}</span></div>}
      </div>
    );
  })}</>;
};

const Comenta: React.FC = () => {
  const { t, fps } = useT();
  if (t >= LOOP0 || cenaDe(t) !== 12 || t < COMENTA - 0.1) return null;
  const k2 = Math.min(1, mola(t, COMENTA - 0.05, fps, 9, 260));
  const b = t >= CHINELO12 - 0.05 ? Math.min(1, mola(t, CHINELO12 - 0.05, fps, 9, 300)) : 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: TOPO + 120, textAlign: "center", transform: `scale(${0.4 + 0.6 * k2}) rotate(-3deg)` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "14px 40px", fontSize: 76 }}>💬 COMENTA:</span>
      <div style={{ marginTop: 18, transform: `scale(${0.3 + 0.7 * b})`, opacity: b }}>
        <span style={{ ...cartao, display: "inline-block", padding: "10px 50px", fontSize: 120, background: COR.amarelo }}>CHINELO 🩴</span>
      </div>
    </div>
  );
};

const QuemFala: React.FC = () => {
  const { t, fps } = useT();
  if (t >= LOOP0) return null;
  const k = cenaDe(t);
  if (QUEM[k] !== "mae" || t >= fimFala(k) + 0.4) return null;
  const p = Math.min(1, mola(t, S[k], fps, 10, 260));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1370, textAlign: "center", transform: `scale(${0.6 + 0.4 * p})` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "4px 26px", fontSize: 50, background: "#ff5fa2", color: "#ffffff" }}>👑 MÃE</span>
    </div>
  );
};

type Est = { t0: number; t1: number; txt: string; sub?: string; cor?: string; corTxt?: string; tam?: number };
const EST: Est[] = [
  { t0: DEFEITO - 0.05, t1: S[5] - 0.05, txt: "DEFEITO?!", sub: "🧱", cor: "#e0364f", corTxt: "#ffffff", tam: 150 },
  { t0: ACERTOU - 0.05, t1: CAMPEOES - 0.1, txt: "ACERTOU!", sub: "🎯", cor: COR.amarelo, corTxt: "#ffffff", tam: 170 },
];
const telaVis = (x: number) => { const k = cenaDe(x); return k === 3 || k === 5 || k === 6 || k === 7 || k === 8 || k === 9 || k === 10; };
const fora2D = (x: number) => x < 2.6 || telaVis(x) || cenaDe(x) >= 12 || EST.some((b) => x >= b.t0 - 0.2 && x < b.t1);
const CHAVES = chavesAuto(F).filter((c) => c.txt.length > 1 && !fora2D(c.t)).map((c) => ({ ...c, dur: 1.2 }));

const SONS: { t: number; s: string; v: number }[] = [
  { t: 0.15, s: "whoosh", v: 0.35 }, { t: OITO, s: "alarme", v: 0.3 }, { t: FALTOU, s: "erro", v: 0.4 }, { t: NEGOCIO, s: "grilo", v: 0.3 },
  { t: S[2], s: "contagem", v: 0.3 }, { t: CABECA, s: "pop", v: 0.35 }, { t: S[3], s: "campainha", v: 0.3 }, { t: PAREDE3, s: "impacto", v: 0.35 },
  { t: EMPURRANDO, s: "martelo", v: 0.3 }, { t: DEFEITO, s: "impacto", v: 0.4 }, { t: S[5], s: "campainha", v: 0.3 }, { t: MICRO, s: "plim", v: 0.35 },
  { t: MUNDO5, s: "erro", v: 0.35 }, { t: BANHO6, s: "pop", v: 0.35 }, { t: LASANHA, s: "impacto", v: 0.35 }, { t: S[7], s: "campainha", v: 0.3 },
  { t: PAUSAR, s: "erro", v: 0.4 }, { t: ROUPA, s: "whoosh", v: 0.35 }, { t: FINAL8, s: "grave", v: 0.5 }, { t: CAI, s: "impacto", v: 0.45 },
  { t: MELHOR, s: "grave", v: 0.4 }, { t: CHINELO9, s: "whoosh", v: 0.45 }, { t: TIRO, s: "impacto", v: 0.55 }, { t: ACERTOU, s: "plim", v: 0.5 },
  { t: CAMPEOES, s: "musica", v: 0.0 }, { t: CAMPEOES, s: "aura", v: 0.45 }, { t: DESLIGA, s: "tecla", v: 0.45 }, { t: COMENTA, s: "pop", v: 0.45 },
  { t: CHINELO12, s: "plim", v: 0.45 }, { t: S[13], s: "whoosh", v: 0.35 },
].filter((s) => s.v > 0);

const CAPA_T1 = 2.4;
export const ImaginaSoMaeDupla3D: React.FC = () => {
  const { t } = useT();
  const loop = t >= LOOP0;
  const capa = t < CAPA_T1 || loop;
  return (
    <AbsoluteFill style={{ background: VIVO.ceu }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      <Marca3D />
      {capa && <CapaTitulo t1={CAPA_T1} loop0={LOOP0} top={110} linhas={[{ txt: "E SE A SUA MÃE", tam: 92 }, { txt: "FOSSE A SUA DUPLA", tam: 96, cor: COR.amarelo }, { txt: "NA FINAL? 🎮", tam: 96 }]} />}
      {!loop && t >= CAPA_T1 && <Cartoes />}
      {!loop && <TelaJogo />}
      {!loop && <Chat />}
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

import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tlBruto from "../../public/videos/imagina-so-39-mae-te-obriga-a-jogar-vide-mxg109g6/timeline.json";
import { COR, mola, useT } from "./Bloco";
import { Boneco3D, Brilhos, Camera, Controle3D, type Expr, VIVO, closeRosto, exprSeq, tremor } from "./Bloco3D";
import { Caderno3D, Livro3D, Sofa3D, TVJogo3D, Trofeu3D } from "./Objetos3D";
import { CapaTitulo, Estouro2D, LuzVivo, QuartoVivo3D } from "./KitVivo";
import { Chave3D, Flash, Legenda3D, Marca3D, chavesAuto, montarFala } from "./Camada2D";

// Imagina Só #39 — "E se a sua MÃE te OBRIGASSE a jogar videogame?" (09/12/2026), roteiro vivo em diálogo:
// narrador (voz do canal) + MÃE com a voz dela (`narrar_dialogo.py`). Regra invertida no 1º segundo, escada "Dia três",
// castigo ao contrário, virada "E aí…" (a mãe zera o jogo), linha de comentário e loop na mesma fala da abertura.
// Estrutura copiada de `MaeYoutubeV2.tsx` (corte de silêncio, boca da mãe, etiqueta "👑 MÃE").

const PASTA = "videos/imagina-so-39-mae-te-obriga-a-jogar-vide-mxg109g6/";
type CenaD = { inicio: number; dur: number; audio: string; quem: string; palavras: { w: string; t: number }[] };
const CENAS = (tlBruto as unknown as { cenas: CenaD[] }).cenas;
const longa = (w: string) => w.replace(/[^a-zA-Zà-ú]/g, "").length > 7;
const tl = { cenas: CENAS.map((c) => { const u = c.palavras[c.palavras.length - 1]; return { ...c, dur: Math.min(c.dur, u.t + (longa(u.w) ? 0.75 : 0.55)) }; }) };
const F = montarFala(tl, { vel: 1.1, inicio: 0.3 });
const { S, W } = F;
const PI = Math.PI;
const QUEM = CENAS.map((c) => c.quem);

type V3 = [number, number, number];
type Tipo = "mae" | "filho";
type Ator = {
  pos: V3; rotY?: number; expr?: Expr; bracoE?: [number, number]; bracoD?: [number, number]; pernaE?: number; pernaD?: number;
  boca?: number; rot?: V3; suor?: number; lagrimas?: number; bochecha?: number; amassa?: V3; oculos?: boolean;
};
type Plano = { pos: V3; alvo: V3; fov?: number };
type Estado = { cam: Plano; atores: { a: Ator; tipo: Tipo }[]; objs?: React.ReactNode };

// ── marcos ───────────────────────────────────────────────────────────────
const LARGA0 = W(0, "larga"), VAI0 = W(0, "vai"), AGORA = W(0, "agora");
const REGRA = W(1, "regra"), VIROU = W(1, "virou");
const PROIBIDO = W(2, "proibido"), CINCO = W(2, "cinco"), OBRIG = W(2, "obrigatorias");
const LEVANTA = W(3, "levanta"), FASE = W(3, "fase");
const SONHO = W(4, "sonho"), CALMA = W(4, "calma");
const DIA = W(5, "dia"), DEDO = W(5, "dedo"), ESTUDAR5 = W(5, "estudar");
const ESTUDAR6 = W(6, "estudar"), CASTIGO = W(6, "castigo"), MAIS6 = W(6, "mais");
const PEGOU = W(7, "pegou"), CONTROLE7 = W(7, "controle");
const ZEROU = W(8, "zerou"), SEM8 = W(8, "sem");
const VIU = W(9, "viu"), CRIEI = W(9, "criei");
const COMENTA = W(10, "comenta"), CONTROLE10 = W(10, "controle");
const LARGA11 = W(11, "larga"), VAI11 = W(11, "vai"), JOGAR11 = W(11, "jogar");
const LOOP0 = JOGAR11 + 0.75;
export const MAE_OBRIGA_DUR = LOOP0 + 0.05;

const ease = Easing.out(Easing.cubic);
const lin = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const prog = (t: number, a: number, b: number) => ease(lin(t, a, b));
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);
const fimFala = (k: number) => { const p = tl.cenas[k].palavras; return S[k] + (p[p.length - 1].t + 0.35) / F.vel; };
const bocaMae = (t: number) => { const k = cenaDe(t); return QUEM[k] === "mae" && t < fimFala(k) ? 0.55 + 0.45 * Math.abs(Math.sin(t * 16)) : 0; };

// ── posições ─────────────────────────────────────────────────────────────
const SOFA: V3 = [0, 0, -2.4];
const SENT = { pernaE: -PI / 2, pernaD: -PI / 2 };
const KID: V3 = [-0.75, 0.95, -2.2];           // filho sentado no sofá
const MAE_P: V3 = [2.3, 0, -0.9];              // mãe em pé ao lado
const MAE_S: V3 = [0.75, 0.95, -2.2];          // mãe sentada (virada)
const KID_P: V3 = [-2.4, 0, -0.7];             // filho em pé (virada)
const TV: V3 = [-6.2, 0, -0.4];
const joga = (t: number) => ({ bracoE: [-1.3 + Math.sin(t * 22) * 0.08, -0.25] as [number, number], bracoD: [-1.3 - Math.sin(t * 19) * 0.08, 0.25] as [number, number] });
const ControleMao: React.FC<{ p: V3; t: number; brilho?: number }> = ({ p, t, brilho = 0 }) =>
  <Controle3D pos={[p[0], p[1] + 1.5 + Math.sin(t * 20) * 0.02, p[2] + 0.75]} rot={[0.5, 0, 0]} esc={0.7} brilho={brilho} />;
const LivroMao: React.FC<{ p: V3 }> = ({ p }) => <Livro3D pos={[p[0], p[1] + 1.65, p[2] + 0.7]} rot={[PI / 2 - 0.35, 0, 0]} esc={0.85} cor="#d62d3a" />;
const PLANO: Plano = { pos: [1.4, 3.9, 6.6], alvo: [0.4, 2.4, -1.6], fov: 50 };
const MAE_ATOR = (t: number, extra: Partial<Ator> = {}): { a: Ator; tipo: Tipo } =>
  ({ tipo: "mae", a: { pos: MAE_P, rotY: -0.6, expr: "furiosa", boca: bocaMae(t), bracoE: [-0.3, -0.5], bracoD: [-2.2, 0.6], ...extra } });
const cruzados = { bracoE: [-1.5, 0.9] as [number, number], bracoD: [-1.5, -0.9] as [number, number] };

// ── estado ───────────────────────────────────────────────────────────────
const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.05);
  const k = cenaDe(t);
  const base = <><Sofa3D pos={SOFA} esc={1.2} /><TVJogo3D t={t} pos={TV} rotY={PI / 2} esc={0.9} /></>;

  if (k === 0 || k === 11) {
    // abertura (e loop): você lendo; a mãe arranca o livro e põe o controle na sua mão
    const larga = k === 0 ? LARGA0 : LARGA11, vai = k === 0 ? VAI0 : VAI11;
    const livro = t < vai - 0.05;
    const voa = prog(t, vai - 0.05, vai + 0.5);
    const expr: Expr = livro ? (t >= larga ? "choque" : "feliz") : k === 0 && t >= AGORA ? "apaixonada" : "choque";
    return {
      cam: t < larga - 0.05 && k === 0 ? closeRosto(KID, { dist: 3.6, alto: -0.55 }) : { pos: [0.8, 3.6, 5.6], alvo: [0.4, 2.6, -1.6], fov: 50 },
      atores: [{ tipo: "filho", a: { pos: KID, ...SENT, expr, ...(livro ? { bracoE: [-1.35, -0.25], bracoD: [-1.35, 0.25] } : joga(t)),
        amassa: t >= vai - 0.1 && t < vai + 0.25 ? [1.06, 1.1, 1.06] : undefined } },
        MAE_ATOR(t, { bracoD: livro ? [-2.0, 0.9] : [-2.6, 0.4] })],
      objs: <>{base}{livro ? <LivroMao p={KID} /> : <><ControleMao p={KID} t={t} brilho={0.3} />
        {voa < 1 && <Livro3D pos={[KID[0] - 2.5 * voa, KID[1] + 1.65 + Math.sin(voa * PI) * 2.2, KID[2] + 0.7]} rot={[voa * 9, voa * 5, 0]} esc={0.85} cor="#d62d3a" />}</>}</>,
    };
  }

  if (k === 1) {
    return {
      cam: { pos: [0.2, 3.0, 5.4], alvo: [-0.5, 2.4, -2.0], fov: 50 },
      atores: [{ tipo: "filho", a: { pos: KID, ...SENT, expr: t >= VIROU ? "estrabica" : "desconfiada", ...joga(t) } }],
      objs: <>{base}<ControleMao p={KID} t={t} /></>,
    };
  }

  if (k === 2) {
    // dever proibido → 5 horas obrigatórias
    const cad = t < CINCO - 0.1;
    return {
      cam: cad ? { pos: [-0.2, 3.3, 4.8], alvo: [-0.6, 1.9, -1.2], fov: 50 } : closeRosto(KID, { dist: 4.0, alto: -0.55 }),
      atores: [{ tipo: "filho", a: { pos: KID, ...SENT, expr: cad ? "choque" : t >= OBRIG - 0.1 ? "maniaca" : "apaixonada", ...joga(t) } }],
      objs: <>{base}<ControleMao p={KID} t={t} brilho={cad ? 0 : 0.5} /><Caderno3D pos={[-0.6, 0.06, -0.2]} rot={[0, 0.3, 0]} esc={1.2} escrita={0.4} />
        {!cad && <Brilhos t={t} pos={[KID[0], KID[1] + 2.6, KID[2]]} raio={1.2} />}</>,
    };
  }

  if (k === 3 || k === 4) {
    // a mãe, de braços cruzados: "só levanta quando passar de fase!" → "parece um sonho… calma."
    const calma = k === 4 && t >= CALMA - 0.05;
    return {
      cam: k === 3 ? PLANO : closeRosto(KID, { dist: calma ? 3.6 : 4.2, alto: -0.55, lado: 0.2 }),
      atores: [{ tipo: "filho", a: { pos: KID, ...SENT, expr: calma ? "desconfiada" : k === 4 ? "apaixonada" : t >= FASE ? "orgulhosa" : "feliz", bochecha: k === 4 && !calma ? 1 : 0, ...joga(t) } },
        ...(k === 3 ? [MAE_ATOR(t, { expr: "desconfiada", ...cruzados })] : [])],
      objs: <>{base}<ControleMao p={KID} t={t} />{k === 4 && !calma && <Brilhos t={t} pos={[KID[0], KID[1] + 2.6, KID[2]]} raio={1.3} />}</>,
    };
  }

  if (k === 5 || k === 6) {
    // dia 3: dedo não aguenta, pede pra estudar → castigo: +2h de jogo
    const pede = k === 6 || t >= ESTUDAR5 - 0.1;
    return {
      cam: k === 6 ? PLANO : t < DEDO - 0.1 ? closeRosto(KID, { dist: 3.8, alto: -0.55 }) : { pos: [-0.2, 3.4, 4.2], alvo: [-0.6, 2.3, -2.0], fov: 50 },
      atores: [{ tipo: "filho", a: { pos: KID, ...SENT, expr: k === 6 ? (t >= MAIS6 ? "chorando" : "choque") : t >= DEDO ? "chorando" : "tonta", lagrimas: k === 6 && t >= MAIS6 ? 1 : t >= DEDO && k === 5 ? 0.6 : 0, suor: 1,
        ...(pede ? { bracoE: [-2.6, -0.3], bracoD: [-2.6, 0.3] } : { bracoE: [-1.3, -0.25], bracoD: [-1.3, 0.25] }) } },
        ...(k === 6 ? [MAE_ATOR(t, { bracoD: t >= CASTIGO ? [-2.6, 0.5] : [-1.3, 0.3] })] : [])],
      objs: <>{base}{pede ? <Livro3D pos={[KID[0], KID[1] + 3.75, KID[2] + 0.6]} rot={[PI / 2 - 0.2, 0, 0]} esc={0.85} cor="#d62d3a" />
        : <ControleMao p={KID} t={t} />}</>,
    };
  }

  if (k >= 7 && k <= 9) {
    // virada: a mãe senta, de óculos, e zera o jogo
    const zerado = k >= 8 && t >= ZEROU;
    const close = (k === 7 && t >= CONTROLE7 - 0.1) || k === 9;
    const sopra = k === 9 && t >= CRIEI - 0.3;
    return {
      cam: k === 8 ? { pos: [3.6, 3.8, 4.6], alvo: [-2.2, 2.4, -1.2], fov: 50 } : close ? closeRosto(MAE_S, { dist: 4.0, alto: -0.55, lado: -0.2 }) : PLANO,
      atores: [
        { tipo: "mae", a: { pos: MAE_S, ...SENT, rotY: -0.25, oculos: true, expr: k === 9 ? "orgulhosa" : k === 8 ? (zerado ? "orgulhosa" : "maniaca") : "desconfiada", boca: bocaMae(t),
          ...(sopra ? { bracoE: [-0.3, -0.5], bracoD: [-2.5, 0.2] } : joga(t * 1.8)) } },
        { tipo: "filho", a: { pos: KID_P, rotY: 0.6, expr: k === 7 ? "desconfiada" : zerado ? (t >= SEM8 ? "choque" : "estrabica") : "desconfiada", suor: zerado ? 1 : 0, bracoE: [-0.3, -0.4], bracoD: [-0.3, 0.4] } },
      ],
      objs: <>{base}{t >= PEGOU - 0.05 && (sopra
        ? <Controle3D pos={[MAE_S[0] + 0.25, MAE_S[1] + 2.9, MAE_S[2] + 0.55]} rot={[1.2, 0, 0.3]} esc={0.7} brilho={0.6} />
        : <ControleMao p={MAE_S} t={t * 1.8} brilho={k >= 8 ? 0.7 : 0.3} />)}
        {zerado && <Trofeu3D pos={[-3.6, 0, 0.8]} esc={1.1 * Math.min(1, mola(t, ZEROU, 30, 9, 260))} rotY={t * 2} />}
        {zerado && <Brilhos t={t} pos={[MAE_S[0], MAE_S[1] + 2.8, MAE_S[2]]} raio={1.4} />}</>,
    };
  }

  // 10: comenta — os dois no sofá, a mãe de óculos jogando, você piscando pra câmera
  return {
    cam: { pos: [0.2, 3.7, 6.4], alvo: [0.0, 2.6, -2.0], fov: 50 },
    atores: [
      { tipo: "filho", a: { pos: KID, ...SENT, expr: "orgulhosa", bracoE: [-1.3, -0.25], bracoD: [-2.9, 0.2 + Math.sin(t * 10) * 0.2] } },
      { tipo: "mae", a: { pos: MAE_S, ...SENT, rotY: -0.2, oculos: true, expr: "maniaca", ...joga(t * 1.8) } },
    ],
    objs: <>{base}<ControleMao p={MAE_S} t={t * 1.8} brilho={0.5} /></>,
  };
};

const Personagem: React.FC<{ a: Ator; tipo: Tipo }> = ({ a, tipo }) => (
  <group position={a.pos} rotation={a.rot ?? [0, 0, 0]}>
    <group scale={a.amassa ?? [1, 1, 1]}>
      <Boneco3D tipo={tipo} rotY={a.rotY} expr={a.expr} bracoE={a.bracoE} bracoD={a.bracoD} pernaE={a.pernaE} pernaD={a.pernaD}
        boca={a.boca} suor={a.suor} lagrimas={a.lagrimas} bochecha={a.bochecha} oculos={a.oculos} />
    </group>
  </group>
);

const TREMORES: [number, number, number][] = [[0.05, 0.3, 0.05], [VAI0, 0.3, 0.08], [AGORA, 0.3, 0.1], [VIROU, 0.4, 0.08], [PROIBIDO, 0.3, 0.08],
  [CALMA, 0.3, 0.06], [ESTUDAR6, 0.3, 0.1], [CASTIGO, 0.3, 0.08], [ZEROU, 0.4, 0.1], [VAI11, 0.3, 0.08]];

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const tr = soma([0, 0, 0], ...TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp)));
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} />
      <LuzVivo forca={1} />
      <QuartoVivo3D t={t} />
      {e.atores.map((x, i) => <Personagem key={i} a={x.a} tipo={x.tipo} />)}
      {e.objs}
    </>
  );
};

// ── camada 2D ────────────────────────────────────────────────────────────
const cartao: React.CSSProperties = { background: "#ffffff", border: `8px solid ${COR.linha}`, borderRadius: 30, boxShadow: "0 12px 0 rgba(0,0,0,.25)",
  fontFamily: "Poppins", fontWeight: 900, color: COR.linha };
const TOPO = 470;

/** Placa "REGRAS DA CASA" que vira de cabeça pra baixo (fala 1). */
const Regras: React.FC = () => {
  const { t, fps } = useT();
  if (t >= LOOP0 || cenaDe(t) !== 1) return null;
  const entra = Math.min(1, mola(t, REGRA - 0.3, fps, 10, 240));
  const gira = prog(t, VIROU - 0.05, VIROU + 0.45);
  const virou = gira > 0.5;
  const linhas = virou ? ["✅ VIDEOGAME", "✅ 5 HORAS DE TELA", "❌ LIVRO", "❌ DEVER DE CASA"] : ["❌ VIDEOGAME", "✅ LIVRO", "✅ DEVER DE CASA", "✅ DORMIR CEDO"];
  return (
    <div style={{ position: "absolute", left: 150, right: 150, top: TOPO, transform: `perspective(1400px) scale(${0.4 + 0.6 * entra}) rotateX(${gira * 360}deg)` }}>
      <div style={{ ...cartao, padding: "18px 30px", background: "#fff6d6" }}>
        <div style={{ fontSize: 58, textAlign: "center", color: "#d62d3a" }}>📜 REGRAS DA CASA</div>
        {linhas.map((l) => <div key={l} style={{ fontSize: 50, marginTop: 6 }}>{l}</div>)}
      </div>
    </div>
  );
};

/** Cronômetro "5:00:00 OBRIGATÓRIAS" (fala 2) e "DIA 3" (fala 5). */
const Cartaz: React.FC = () => {
  const { t, fps } = useT();
  if (t >= LOOP0) return null;
  const k = cenaDe(t);
  let txt = "", sub = "", t0 = 0, cor = "#ffffff";
  if (k === 2 && t >= CINCO - 0.1) { t0 = CINCO - 0.1; txt = "⏱️ 5:00:00"; sub = t >= OBRIG - 0.1 ? "OBRIGATÓRIAS 🎮" : ""; }
  else if (k === 5) { t0 = S[5]; txt = "📅 DIA 3"; sub = t >= DEDO - 0.05 ? "👍🔥 DEDO NO LIMITE" : ""; cor = "#ffd23f"; }
  else return null;
  const p = Math.min(1, mola(t, t0, fps, 9, 260));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: TOPO, textAlign: "center", transform: `scale(${0.4 + 0.6 * p})` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "10px 44px", fontSize: 110, background: cor }}>{txt}</span>
      {sub && <div style={{ marginTop: 16 }}><span style={{ ...cartao, display: "inline-block", padding: "6px 30px", fontSize: 56, background: "#ff5fa2", color: "#ffffff" }}>{sub}</span></div>}
    </div>
  );
};

/** Tela de vitória (fala 8). */
const Zerado: React.FC = () => {
  const { t, fps } = useT();
  if (t >= LOOP0 || cenaDe(t) !== 8 || t < ZEROU - 0.05) return null;
  const p = Math.min(1, mola(t, ZEROU - 0.05, fps, 9, 260));
  const vidas = t >= SEM8 - 0.05;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: TOPO, textAlign: "center", transform: `scale(${0.4 + 0.6 * p}) rotate(-3deg)` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "12px 40px", fontSize: 96, background: COR.amarelo }}>🏆 ZERADO!</span>
      <div style={{ marginTop: 16 }}><span style={{ ...cartao, display: "inline-block", padding: "6px 30px", fontSize: 64 }}>⏱️ 10:00 {vidas ? " ❤️❤️❤️" : ""}</span></div>
    </div>
  );
};

/** Cartão do pedido de comentário (fala 10). */
const Comenta: React.FC = () => {
  const { t, fps } = useT();
  if (t >= LOOP0 || cenaDe(t) !== 10) return null;
  const k2 = Math.min(1, mola(t, COMENTA - 0.05, fps, 9, 260));
  const b = t >= CONTROLE10 - 0.05 ? Math.min(1, mola(t, CONTROLE10 - 0.05, fps, 9, 300)) : 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: TOPO, textAlign: "center", transform: `scale(${0.4 + 0.6 * k2}) rotate(-3deg)` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "14px 40px", fontSize: 76 }}>💬 COMENTA:</span>
      <div style={{ marginTop: 18, transform: `scale(${0.3 + 0.7 * b})`, opacity: b }}>
        <span style={{ ...cartao, display: "inline-block", padding: "10px 50px", fontSize: 110, background: COR.amarelo }}>CONTROLE 🎮</span>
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
  { t0: PROIBIDO - 0.05, t1: CINCO - 0.15, txt: "PROIBIDO", sub: "📚❌", cor: "#e0364f", corTxt: "#ffffff", tam: 150 },
  { t0: CASTIGO - 0.05, t1: S[7] - 0.05, txt: "CASTIGO:", sub: "+2h DE JOGO 🎮", cor: "#e0364f", corTxt: "#ffffff", tam: 150 },
];
const fora2D = (x: number) => { const k = cenaDe(x); return k === 1 || k === 10 || (k === 2 && x >= CINCO - 0.3) || k === 5 || (k === 8 && x >= ZEROU - 0.3) || k === 0 && x < 2.6 || EST.some((b) => x >= b.t0 - 0.2 && x < b.t1); };
const CHAVES = chavesAuto(F).filter((c) => c.txt.length > 1 && !fora2D(c.t)).map((c) => ({ ...c, dur: 1.2 }));

const SONS: { t: number; s: string; v: number }[] = [
  { t: 0.05, s: "pop", v: 0.3 }, { t: LARGA0, s: "whoosh", v: 0.4 }, { t: VAI0, s: "grave", v: 0.45 }, { t: AGORA, s: "martelo", v: 0.4 },
  { t: REGRA, s: "pop", v: 0.4 }, { t: VIROU, s: "whoosh", v: 0.45 }, { t: PROIBIDO, s: "erro", v: 0.45 }, { t: CINCO, s: "contagem", v: 0.35 }, { t: OBRIG, s: "plim", v: 0.4 },
  { t: LEVANTA, s: "tecla", v: 0.35 }, { t: SONHO, s: "aura", v: 0.4 }, { t: CALMA, s: "risco", v: 0.4 },
  { t: DIA, s: "campainha", v: 0.35 }, { t: DEDO, s: "erro", v: 0.35 }, { t: ESTUDAR6, s: "impacto", v: 0.45 }, { t: CASTIGO, s: "martelo", v: 0.45 },
  { t: PEGOU, s: "whoosh", v: 0.35 }, ...Array.from({ length: 6 }, (_, i) => ({ t: CONTROLE7 + 0.3 + i * 0.25, s: "tecla", v: 0.3 })),
  { t: ZEROU, s: "plim", v: 0.5 }, { t: ZEROU + 0.1, s: "aura", v: 0.4 }, { t: SEM8, s: "pop", v: 0.4 }, { t: CRIEI, s: "piu", v: 0.35 },
  { t: COMENTA, s: "pop", v: 0.45 }, { t: CONTROLE10, s: "plim", v: 0.45 }, { t: LARGA11, s: "whoosh", v: 0.4 }, { t: VAI11, s: "grave", v: 0.45 },
];

const CAPA_T1 = 2.6;
export const ImaginaSoMaeObrigaJogar3D: React.FC = () => {
  const { t } = useT();
  const loop = t >= LOOP0;
  const capa = t < CAPA_T1 || loop;
  return (
    <AbsoluteFill style={{ background: VIVO.ceu }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      <Marca3D />
      {capa && <CapaTitulo t1={CAPA_T1} loop0={LOOP0} top={110} linhas={[{ txt: "E SE A SUA MÃE", tam: 92 }, { txt: "TE OBRIGASSE", tam: 104 }, { txt: "A JOGAR? 🎮", tam: 120, cor: COR.amarelo }]} />}
      {!loop && <Regras />}
      {!loop && <Cartaz />}
      {!loop && <Zerado />}
      {!loop && <Comenta />}
      {!loop && EST.map((b, i) => <Estouro2D key={i} t0={b.t0} t1={b.t1} txt={b.txt} sub={b.sub} cor={b.cor} corTxt={b.corTxt} tam={b.tam} y={420} />)}
      {!loop && <Chave3D chaves={CHAVES} y={1180} tam={150} />}
      <QuemFala />
      {!loop && <Legenda3D fala={F} fim={LOOP0} top={1480} escala={0.72} />}
      <Flash picos={[VAI0, AGORA, VIROU, CASTIGO, ZEROU]} />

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

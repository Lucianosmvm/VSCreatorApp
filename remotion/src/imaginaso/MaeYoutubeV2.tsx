import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tlBruto from "../../public/videos/imagina-so-38-v2-mae-dona-do-youtube-dia-mxg0fv1e/timeline.json";
import { COR, mola, rampa, useT } from "./Bloco";
import { Boneco3D, Brilhos, Caixa, Camera, type Expr, Pia3D, VIVO, closeRosto, exprSeq, tremor } from "./Bloco3D";
import { Cama3D, Celular3D, Esfregao3D, Meia3D, PecaBrinquedo3D, Tenis3D, Trono3D } from "./Objetos3D";
import { CapaTitulo, Estouro2D, LuzVivo, QuartoVivo3D } from "./KitVivo";
import { Chave3D, Flash, Legenda3D, Marca3D, chavesAuto, montarFala } from "./Camada2D";

// Imagina Só #38 v2 — "mãe dona do YouTube" em DIÁLOGO (teste do roteiro vivo, 09/12/2026): narrador (voz do canal)
// conversa com quem assiste e a MÃE fala com a voz dela (Dona Rosa, `narrar_dialogo.py`). Mesma cena da v1
// (`MaeYoutube3D.tsx`): tela de player genérica no alto + reação 3D embaixo; nas falas da mãe ela aparece mexendo a boca
// e a legenda ganha a etiqueta "👑 MÃE". Linha de comentário ("Comenta banho…") antes da fala final, que fecha o loop.

const PASTA = "videos/imagina-so-38-v2-mae-dona-do-youtube-dia-mxg0fv1e/";
type CenaD = { inicio: number; dur: number; audio: string; quem: string; palavras: { w: string; t: number }[] };
const CENAS = (tlBruto as unknown as { cenas: CenaD[] }).cenas;
// corta o silêncio do fim de cada fala (o .wav continua inteiro; só a próxima entra antes)
const longa = (w: string) => w.replace(/[^a-zA-Zà-ú]/g, "").length > 7;
const tl = { cenas: CENAS.map((c) => { const u = c.palavras[c.palavras.length - 1]; return { ...c, dur: Math.min(c.dur, u.t + (longa(u.w) ? 0.75 : 0.55)) }; }) };
const F = montarFala(tl, { vel: 1.1, inicio: 0.3 });
const { S, W } = F;
const PI = Math.PI;
const QUEM = CENAS.map((c) => c.quem);

type V3 = [number, number, number];
type Tipo = "mae" | "filho" | "pai" | "avo";
type Ator = {
  pos: V3; rotY?: number; expr?: Expr; bracoE?: [number, number]; bracoD?: [number, number]; pernaE?: number; pernaD?: number;
  cabeca?: [number, number]; boca?: number; rot?: V3; coroa?: boolean; suor?: number; lagrimas?: number; bochecha?: number;
  amassa?: V3; casaco?: boolean;
};
type Plano = { pos: V3; alvo: V3; fov?: number };
type Estado = { cam: Plano; atores: { a: Ator; tipo: Tipo }[]; objs?: React.ReactNode; set: "quarto" | "escritorio" };

// ── marcos ───────────────────────────────────────────────────────────────
const ANUNCIO = W(0, "anuncio"), MIN5 = W(0, "minutos"), VAI1 = W(1, "vai"), BANHO1 = W(1, "banho"), AGORA = W(1, "agora");
const COMPROU = W(2, "comprou"), SERIO = W(2, "serio");
const PULAR3 = W(3, "pular");
const PULA4 = W(4, "pula"), QUARTO4 = W(4, "quarto"), BAGUNCA4 = W(4, "bagunca");
const DEZ = W(5, "dez"), TRAVA = W(5, "trava"), SABE5 = W(5, "sabe");
const JA = W(6, "ja"), CAMA = W(6, "cama");
const CURTIR = W(7, "curtir"), DEPOIS7 = W(7, "depois"), LAVAR = W(7, "lavar");
const ADIVINHA = W(8, "adivinha");
const FRIO = W(9, "frio"), CASACO = W(9, "casaco");
const POSTA = W(10, "posta"), EAI = W(10, "ai", 1), UMA = W(10, "uma"), VISU = W(10, "visualizacao");
const DESLIKE = W(11, "deslike"), CABELO = W(11, "cabelo");
const COMENTA = W(12, "comenta"), BANHO12 = W(12, "banho");
const VAI13 = W(13, "vai"), BANHO13 = W(13, "banho");
const LOOP0 = BANHO13 + 0.6;
export const MAE_YOUTUBE_V2_DUR = LOOP0 + 0.05;

const ease = Easing.out(Easing.cubic);
const lin = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const prog = (t: number, a: number, b: number) => ease(lin(t, a, b));
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);
const fimFala = (k: number) => { const p = tl.cenas[k].palavras; return S[k] + (p[p.length - 1].t + 0.35) / F.vel; };
/** boca da mãe mexendo enquanto a fala dela toca */
const bocaMae = (t: number) => { const k = cenaDe(t); return QUEM[k] === "mae" && t < fimFala(k) ? 0.55 + 0.45 * Math.abs(Math.sin(t * 16)) : 0; };

// ── posições ─────────────────────────────────────────────────────────────
const KID: V3 = [0, 0, 0.6];
const MAE_Q: V3 = [2.3, 0, -0.5];
const CAMA_P: V3 = [-4.2, 0, -1.6];
const PIA: V3 = [3.6, 0, -1.2];
const BAIXO = (dist = 7.2, x = 0): Plano => ({ pos: [x + 0.6, 3.0, KID[2] + dist], alvo: [x, 3.55, KID[2]], fov: 50 });
const ROSTO = (dist = 3.8, lado = 0): Plano => closeRosto(KID, { dist, alto: -0.55, lado });
const segura = { bracoE: [-1.35, -0.25] as [number, number], bracoD: [-1.35, 0.25] as [number, number] };
const CelularNaMao: React.FC<{ pos?: V3 }> = ({ pos = KID }) => <Celular3D pos={[pos[0], pos[1] + 1.55, pos[2] + 0.75]} rot={[-0.35, PI, 0]} esc={1.3} />;
const maeAtor = (t: number, extra: Partial<Ator> = {}): { a: Ator; tipo: Tipo } =>
  ({ tipo: "mae", a: { pos: MAE_Q, rotY: -0.5, coroa: true, expr: "furiosa", boca: bocaMae(t), bracoE: [-0.3, -0.5], bracoD: [-2.2, 0.6], ...extra } });

const Bagunca: React.FC<{ pos: V3; k: number }> = ({ pos, k }) => k <= 0 ? null : (
  <group position={[pos[0], pos[1] + 3.0, pos[2]]} scale={k}>
    {[[-0.35, 0.15, 0.5], [-0.1, 0.3, -0.3], [0.2, 0.22, 0.4], [0.4, 0.12, -0.6], [0, 0.35, 0.1], [-0.3, 0.1, -0.8], [0.3, 0.3, 0.9]].map(([x, h, r], i) => (
      <Caixa key={i} p={[x, h, (i % 3 - 1) * 0.2]} s={[0.16, 0.5 + h, 0.16]} rot={[0.3 * (i % 2 ? 1 : -1), 0, r]} cor="#3a2a1e" contorno={0.02} />
    ))}
  </group>
);
const BaguncaChao: React.FC = () => (
  <group>
    <Tenis3D pos={[-1.6, 0, 2.0]} rotY={0.7} /><Tenis3D pos={[1.9, 0, 1.6]} rotY={-1.2} />
    <Meia3D pos={[1.2, 0.05, 2.6]} rot={[0, 0.5, 0]} /><Meia3D pos={[-2.2, 0.05, 0.8]} rot={[0, -0.8, 0]} />
    <PecaBrinquedo3D pos={[-0.9, 0, 2.8]} /><PecaBrinquedo3D pos={[2.4, 0, 2.6]} esc={1.2} />
  </group>
);

// ── estado ───────────────────────────────────────────────────────────────
const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.05);
  const k = cenaDe(t);
  const cama = <Cama3D pos={CAMA_P} esc={1} />;

  if (k <= 1 || k === 13) {
    // o anúncio do banho; na fala da mãe ela aparece atrás, apontando
    const vai = k === 13 ? VAI13 : VAI1, banho = k === 13 ? BANHO13 : BANHO1;
    const expr: Expr = t >= banho - 0.05 ? "chorando" : k === 0 ? exprSeq(t, [[0, "choque"], [ANUNCIO, "desconfiada"], [MIN5, "choque"]]) : "choque";
    const mae = k === 1 || k === 13;
    return {
      set: "quarto",
      cam: mae ? BAIXO(7.4, 0.9) : ROSTO(t >= MIN5 - 0.1 ? 3.5 : 3.9),
      atores: [{ tipo: "filho", a: { pos: KID, expr, ...segura, suor: t >= MIN5 || k > 0 ? 0.8 : 0, lagrimas: t >= banho && mae ? 1 : 0, amassa: t >= vai - 0.1 && t < vai + 0.25 ? [1.06, 1.1, 1.06] : undefined } },
        ...(mae ? [maeAtor(t, { bracoD: [-2.0, 0.9] })] : [])],
      objs: <><CelularNaMao />{cama}</>,
    };
  }

  if (k === 2) {
    // "Sua mãe comprou o YouTube. É sério." — a mãe no trono da dona
    const gira = t < COMPROU - 0.1 ? 0.9 - prog(t, S[2], COMPROU) * 0.9 : 0;
    const M: V3 = [0, 1.0, -0.6];
    return {
      set: "escritorio",
      cam: t < COMPROU - 0.1 ? { pos: [3.4, 3.6, 6.4], alvo: [0, 2.8, -0.6], fov: 50 } : closeRosto(M, { dist: 4.6, alto: -0.5 }),
      atores: [{ tipo: "mae", a: { pos: M, rotY: gira, expr: t >= SERIO - 0.1 ? "desconfiada" : "orgulhosa", coroa: true, pernaE: -PI / 2, pernaD: -PI / 2, bracoE: [-0.4, -0.6], bracoD: [-2.6, 0.3] } }],
      objs: <><Trono3D pos={[0, 0, -0.9]} rotY={gira} esc={1.1} /><Brilhos t={t} pos={[0, 3.6, -0.6]} raio={1.3} /></>,
    };
  }

  if (k === 3 || k === 4) {
    // procura o pular → a mãe: "pula pro quarto e arruma essa bagunça!" → esfregão
    const arruma = t >= QUARTO4 - 0.05;
    const v = Math.sin(t * 14) * 0.5;
    return {
      set: "quarto",
      cam: k === 4 ? BAIXO(8.2, 0.9) : BAIXO(7.0),
      atores: [{ tipo: "filho", a: { pos: KID, expr: arruma ? "chorando" : k === 4 ? "choque" : "desconfiada", lagrimas: arruma ? 1 : 0, ...(arruma ? { bracoE: [-0.9 + v * 0.3, -0.2], bracoD: [-0.9 - v * 0.3, 0.2] } : segura) } },
        ...(k === 4 ? [maeAtor(t)] : [])],
      objs: <>{!arruma && <CelularNaMao />}{arruma && <Esfregao3D pos={[0.2 + v * 0.4, 0, KID[2] + 0.9]} rot={[0.35, 0, v * 0.3]} />}{k === 4 && <BaguncaChao />}{cama}</>,
    };
  }

  if (k === 5 || k === 6) {
    // 22h: trava → a mãe: "Já pra cama!" → você voa pra cama
    const pula = prog(t, JA - 0.1, CAMA + 0.3);
    const pos = lerp3(KID, [CAMA_P[0], 1.1, CAMA_P[2] + 0.3], pula);
    const c = prog(t, JA - 0.1, CAMA + 0.4);
    return {
      set: "quarto",
      cam: { pos: lerp3([0.6, 3.0, 7.8], [-0.8, 4.4, 10.5], c), alvo: lerp3([0, 3.55, 0.6], [-1.4, 3.0, -0.8], c), fov: 50 },
      atores: [{ tipo: "filho", a: { pos: [pos[0], pos[1] + Math.sin(pula * PI) * 1.4, pos[2]], rot: [-PI / 2 * pula, 0, 0], expr: t >= TRAVA - 0.05 ? (t >= JA ? "choque" : t >= SABE5 ? "chorando" : "furiosa") : "apaixonada", ...segura } },
        ...(k === 6 ? [maeAtor(t, { pos: [1.8, 0, -0.8], bracoD: [-2.4, 1.2] })] : [])],
      objs: <>{pula < 0.5 && <CelularNaMao pos={pos} />}{cama}</>,
    };
  }

  if (k === 7) {
    const pia = t >= LAVAR - 0.1;
    const v = Math.sin(t * 16) * 0.4;
    return {
      set: "quarto",
      cam: pia ? { pos: [PIA[0] - 4.2, 3.2, PIA[2] + 6.2], alvo: [PIA[0] - 0.8, 3.4, PIA[2]], fov: 50 } : BAIXO(7.0),
      atores: [{ tipo: "filho", a: pia ? { pos: [PIA[0] - 1.4, 0, PIA[2] + 0.4], rotY: PI / 2, expr: "chorando", lagrimas: 1, suor: 1, bracoE: [-1.2 + v, -0.2], bracoD: [-1.2 - v, 0.2] }
        : { pos: KID, expr: "desconfiada", ...segura } }],
      objs: <>{!pia && <CelularNaMao />}<Pia3D t={t} pos={PIA} pratos={12} />{cama}</>,
    };
  }

  if (k === 8 || k === 9) {
    // "adivinha quem comentou?" → a mãe: "Tá frio, filho. Põe casaco." → você de casaco
    const casaco = t >= CASACO - 0.05;
    return {
      set: "quarto",
      cam: k === 9 ? BAIXO(casaco ? 7.6 : 8.2, 0.9) : BAIXO(7.4),
      atores: [{ tipo: "filho", a: { pos: KID, expr: casaco ? "tonta" : k === 9 ? "choque" : t >= ADIVINHA ? "desconfiada" : "apaixonada", casaco, suor: casaco ? 1 : 0, ...segura,
        amassa: casaco ? [1.12, 1, 1.12] : undefined } },
        ...(k === 9 ? [maeAtor(t, { expr: "desconfiada", bracoD: [-1.3, 0.3], bracoE: [-1.3, -0.3] })] : [])],
      objs: <><CelularNaMao />{cama}</>,
    };
  }

  if (k === 10) {
    // posta o 1º vídeo (orgulhoso) → "E aí… uma visualização."
    const espera = t >= EAI - 0.1;
    return {
      set: "quarto",
      cam: ROSTO(espera ? 3.6 : 4.2, espera ? 0 : 0.3),
      atores: [{ tipo: "filho", a: { pos: KID, expr: t >= VISU ? "tonta" : espera ? "apaixonada" : "orgulhosa", bochecha: espera ? 0 : 1, ...(espera ? segura : { bracoE: [-1.35, -0.25], bracoD: [-2.8, 0.4] }) } }],
      objs: <>{espera ? <CelularNaMao /> : <Celular3D pos={[KID[0] + 0.8, 3.4, KID[2] + 0.2]} rot={[0, PI, 0.2]} esc={1.3} />}{!espera && <Brilhos t={t} pos={[0, 2.8, KID[2]]} raio={1.4} />}{cama}</>,
    };
  }

  if (k === 11) {
    // a mãe aparece: "Deslike. Esse cabelo tá uma bagunça." — o cabelo arrepia
    const cabelo = prog(t, CABELO - 0.1, CABELO + 0.3);
    return {
      set: "quarto",
      cam: t < CABELO - 0.15 ? { pos: [2.0, 3.2, 6.8], alvo: [0.8, 2.8, 0], fov: 50 } : ROSTO(3.7, -0.25),
      atores: [
        { tipo: "filho", a: { pos: KID, expr: t >= CABELO ? "chorando" : "choque", lagrimas: t >= CABELO ? 1 : 0, ...segura } },
        maeAtor(t, { pos: [1.6, 0, -0.4] }),
      ],
      objs: <><CelularNaMao /><Bagunca pos={KID} k={cabelo} />{cama}</>,
    };
  }

  // 12: "Comenta banho se a sua mãe faria igual." — você e a mãe lado a lado, você piscando pra câmera
  return {
    set: "quarto",
    cam: { pos: [1.2, 3.2, 7.6], alvo: [1.0, 3.3, 0], fov: 50 },
    atores: [
      { tipo: "filho", a: { pos: KID, expr: "orgulhosa", bracoE: [-1.35, -0.25], bracoD: [-2.9, 0.2 + Math.sin(t * 10) * 0.2] } },
      { tipo: "mae", a: { pos: MAE_Q, rotY: -0.3, coroa: true, expr: "desconfiada", bracoE: [-1.3, -0.3], bracoD: [-1.3, 0.3] } },
    ],
    objs: <><Bagunca pos={KID} k={1} />{cama}</>,
  };
};

const Personagem: React.FC<{ a: Ator; tipo: Tipo }> = ({ a, tipo }) => (
  <group position={a.pos} rotation={a.rot ?? [0, 0, 0]}>
    <group scale={a.amassa ?? [1, 1, 1]}>
      <Boneco3D tipo={tipo} rotY={a.rotY} expr={a.expr} bracoE={a.bracoE} bracoD={a.bracoD} pernaE={a.pernaE} pernaD={a.pernaD}
        cabeca={a.cabeca} boca={a.boca} coroa={a.coroa} suor={a.suor} lagrimas={a.lagrimas} bochecha={a.bochecha} casaco={a.casaco} />
    </group>
  </group>
);

const Escritorio: React.FC = () => (
  <group>
    <Caixa p={[0, -0.1, 0]} s={[20, 0.2, 16]} cor="#3a3550" contorno={0.04} />
    <Caixa p={[0, 4.5, -4.7]} s={[20, 9, 0.3]} cor="#24203a" contorno={0.06} />
    <group position={[0, 5.0, -4.5]}>
      <Caixa s={[6.4, 3.4, 0.12]} cor="#e0364f" contorno={0.06} brilho="#ff4060" forca={0.35} />
      <Caixa p={[0, 0, 0.08]} s={[1.6, 1.1, 0.04]} cor="#ffffff" contorno={0} brilho="#ffffff" forca={0.5} />
      <Caixa p={[0.12, 0, 0.12]} s={[0.5, 0.6, 0.04]} rot={[0, 0, PI / 4]} cor="#e0364f" contorno={0} />
    </group>
  </group>
);

const TREMORES: [number, number, number][] = [[0.05, 0.3, 0.06], [VAI1, 0.3, 0.08], [AGORA, 0.3, 0.1], [COMPROU, 0.3, 0.06], [PULA4, 0.3, 0.08], [QUARTO4, 0.3, 0.08],
  [JA, 0.3, 0.12], [LAVAR, 0.3, 0.06], [CASACO, 0.3, 0.08], [UMA, 0.3, 0.06], [DESLIKE, 0.4, 0.12], [CABELO, 0.3, 0.08], [VAI13, 0.3, 0.08]];

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const tr = soma([0, 0, 0], ...TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp)));
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} />
      <LuzVivo forca={1} />
      {e.set === "quarto" && <QuartoVivo3D t={t} />}
      {e.set === "escritorio" && <Escritorio />}
      {e.atores.map((x, i) => <Personagem key={i} a={x.a} tipo={x.tipo} />)}
      {e.objs}
    </>
  );
};

// ── camada 2D ────────────────────────────────────────────────────────────
const cartao: React.CSSProperties = { background: "#ffffff", border: `8px solid ${COR.linha}`, borderRadius: 30, boxShadow: "0 12px 0 rgba(0,0,0,.25)",
  fontFamily: "Poppins", fontWeight: 900, color: COR.linha };
const contorno = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${COR.linha}`, paintOrder: "stroke fill" });
const TELA_TOP = 470;

const telaVisivel = (t: number) => {
  const k = cenaDe(t);
  if (k <= 1 || k === 13) return true;
  if (k === 3) return true;
  if (k === 4) return t < BAGUNCA4 + 0.3;
  if (k === 5) return true;
  if (k === 6) return t < CAMA + 0.1;
  if (k === 7) return t < LAVAR - 0.1;
  if (k === 8 || k === 9) return true;
  return false;
};

const Botao: React.FC<{ txt: string; cor?: string; corTxt?: string; pop?: number; tam?: number }> = ({ txt, cor = "#ffffff", corTxt = COR.linha, pop = 1, tam = 40 }) => (
  <span style={{ ...cartao, display: "inline-block", padding: "6px 22px", fontSize: tam, background: cor, color: corTxt, border: `6px solid ${COR.linha}`,
    borderRadius: 18, boxShadow: "0 6px 0 rgba(0,0,0,.3)", transform: `scale(${pop})`, whiteSpace: "nowrap" }}>{txt}</span>
);

const Tela: React.FC = () => {
  const { t: t0, fps } = useT();
  const t = t0 >= LOOP0 ? 0.05 : t0;
  if (!telaVisivel(t)) return null;
  const k = cenaDe(t);
  const entra = [S[3], S[5], S[7], S[8], S[13]].find((s) => t >= s - 0.05 && t < s + 0.4);
  const pop = entra !== undefined ? 0.6 + 0.4 * Math.min(1, mola(t, entra - 0.05, fps, 10, 240)) : 1;
  const anuncio = k <= 1 || k === 13;
  const vai = k === 13 ? VAI13 : VAI1;
  const noite = k === 6;
  const fundo = anuncio ? "linear-gradient(160deg, #ffe08a, #ff9a3d)" : noite ? "#141a3a" : "linear-gradient(160deg, #6fd3ff, #7b4bd6)";
  const seg = anuncio ? (k === 13 ? 300 : Math.max(0, 300 - Math.floor(t * 0.6))) : 0;
  const relogio = `${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, "0")}`;
  const travou = (k === 5 && t >= TRAVA - 0.05) || noite;

  let centro: React.ReactNode;
  if (anuncio) {
    const k2 = t >= vai - 0.05 ? Math.min(1, mola(t, vai - 0.05, fps, 9, 260)) : 0;
    centro = <div style={{ textAlign: "center" }}>
      <div style={{ fontSize: 170, lineHeight: 1 }}>{t >= vai - 0.05 ? "👩👉🚿" : "👩⏳"}</div>
      <div style={{ fontSize: 76, color: "#ffffff", ...contorno(12), transform: `scale(${0.4 + 0.6 * k2})`, opacity: k2, whiteSpace: "nowrap" }}>VAI TOMAR BANHO!</div>
    </div>;
  } else if (k === 5 || k === 6) {
    centro = noite
      ? <div style={{ textAlign: "center", transform: `scale(${0.5 + 0.5 * Math.min(1, mola(t, JA - 0.05, fps, 9, 260))})` }}>
          <div style={{ fontSize: 150, lineHeight: 1 }}>🛏️</div>
          <div style={{ fontSize: 84, color: COR.amarelo, ...contorno(12), whiteSpace: "nowrap" }}>JÁ PRA CAMA!</div></div>
      : <div style={{ fontSize: 160, opacity: travou ? 0.35 : 1 }}>🎮</div>;
  } else if (k === 7) {
    centro = <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
      <div style={{ fontSize: 200, filter: "grayscale(0.6)" }}>👍</div>
      <div style={{ fontSize: 150, transform: `rotate(${Math.sin(t * 20) * 8}deg)` }}>🔒</div>
    </div>;
  } else if (k === 8 || k === 9) {
    // na 8 aparece um comentário "digitando…"; na fala da mãe eles se multiplicam
    const n = k === 8 ? 1 : Math.min(5, 1 + Math.floor(Math.max(0, t - S[9]) / 0.35));
    centro = <div style={{ position: "absolute", inset: 0, background: "#ffffff", padding: "18px 24px", display: "flex", flexDirection: "column", gap: 10, overflow: "hidden" }}>
      <div style={{ fontFamily: "Poppins", fontWeight: 900, fontSize: 34, color: "#7a8290" }}>💬 Comentários</div>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ fontFamily: "Poppins", fontWeight: 800, fontSize: 36, color: COR.linha, whiteSpace: "nowrap" }}>
          {k === 8 ? <><span style={{ color: "#e0364f" }}>👑 ???</span> <span style={{ color: "#7a8290" }}>digitando{".".repeat(1 + Math.floor(t * 3) % 3)}</span></>
            : <><span style={{ color: "#e0364f" }}>👑 Mãe:</span> tá frio, põe casaco 🧥</>}
        </div>
      ))}
    </div>;
  } else {
    centro = <div style={{ fontSize: 160 }}>🎬</div>;
  }

  let botao: React.ReactNode = null;
  if (anuncio) botao = <Botao txt="PULAR ❌" cor="#cfd6dd" corTxt="#7a8290" />;
  else if (k === 3) botao = <Botao txt="PULAR ⏭" pop={t >= PULAR3 - 0.05 ? 1.12 + 0.05 * Math.sin(t * 12) : 1} />;
  else if (k === 4) botao = t >= QUARTO4 - 0.05
    ? <Botao txt="🧹 ARRUMAR O QUARTO" cor={COR.amarelo} tam={46} pop={0.7 + 0.3 * Math.min(1, mola(t, QUARTO4 - 0.05, fps, 9, 260))} />
    : <Botao txt="PULAR ⏭" pop={1.15} />;
  else if (k === 7) botao = t >= DEPOIS7 - 0.05 ? <Botao txt="🍽️ LAVE A LOUÇA PRIMEIRO" cor="#4fd8ff" tam={40} /> : null;

  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: TELA_TOP, transform: `scale(${pop})`, transformOrigin: "50% 0%" }}>
      <div style={{ ...cartao, padding: 0, overflow: "hidden", border: `10px solid ${COR.linha}`, background: "#111" }}>
        <div style={{ position: "relative", height: 500, background: fundo, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {centro}
          {anuncio && <div style={{ position: "absolute", left: 18, top: 16 }}><Botao txt={`ANÚNCIO · ${relogio} ⏳`} cor={COR.amarelo} tam={34} /></div>}
          {(k === 5 || k === 6) && <div style={{ position: "absolute", left: 18, top: 16 }}><Botao txt={`🕙 ${t >= DEZ - 0.05 ? "22:00" : "21:59"}`} cor={t >= DEZ - 0.05 ? "#e0364f" : "#ffffff"} corTxt={t >= DEZ - 0.05 ? "#ffffff" : COR.linha} tam={38} /></div>}
          {k === 5 && travou && <div style={{ position: "absolute", width: 120, height: 120, borderRadius: 60, border: "16px solid #ffffff44", borderTopColor: "#ffffff", transform: `rotate(${(t * 432) % 360}deg)` }} />}
          {botao && <div style={{ position: "absolute", right: 18, bottom: 18 }}>{botao}</div>}
        </div>
        <div style={{ height: 70, background: "#1b1b24", display: "flex", alignItems: "center", gap: 20, padding: "0 24px" }}>
          <span style={{ fontSize: 40, color: "#ffffff" }}>{travou ? "⏸" : "▶"}</span>
          <div style={{ flex: 1, height: 12, borderRadius: 6, background: "#ffffff33", overflow: "hidden" }}>
            <div style={{ width: `${anuncio ? 3 : travou ? 62 : (t * 7) % 100}%`, height: "100%", background: anuncio ? COR.amarelo : "#e0364f" }} />
          </div>
        </div>
      </div>
    </div>
  );
};

/** Postando e o contador de visualizações (fala 10). */
const Postagem: React.FC = () => {
  const { t, fps } = useT();
  if (t >= LOOP0 || cenaDe(t) !== 10) return null;
  if (t < UMA - 0.1) {
    const p = Math.round(rampa(t, POSTA, EAI - 0.2, 0, 100));
    return (
      <div style={{ position: "absolute", left: 120, right: 120, top: 470 }}>
        <div style={{ ...cartao, padding: "20px 30px", textAlign: "center" }}>
          <div style={{ fontSize: 54 }}>{p >= 100 ? "✅ PUBLICADO!" : `⬆️ PUBLICANDO… ${p}%`}</div>
          <div style={{ marginTop: 14, height: 26, borderRadius: 13, background: "#e6e9ee", overflow: "hidden", border: `5px solid ${COR.linha}` }}>
            <div style={{ width: `${p}%`, height: "100%", background: "#5ad35a" }} />
          </div>
        </div>
      </div>
    );
  }
  const k2 = Math.min(1, mola(t, UMA - 0.1, fps, 9, 260));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 470, textAlign: "center", transform: `scale(${0.4 + 0.6 * k2})` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "10px 40px", fontSize: 84 }}>👁️ 1 visualização</span>
    </div>
  );
};

/** Cartão do pedido de comentário (fala 12). */
const Comenta: React.FC = () => {
  const { t, fps } = useT();
  if (t >= LOOP0 || cenaDe(t) !== 12) return null;
  const k2 = Math.min(1, mola(t, COMENTA - 0.05, fps, 9, 260));
  const b = t >= BANHO12 - 0.05 ? Math.min(1, mola(t, BANHO12 - 0.05, fps, 9, 300)) : 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 470, textAlign: "center", transform: `scale(${0.4 + 0.6 * k2}) rotate(-3deg)` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "14px 40px", fontSize: 76 }}>💬 COMENTA:</span>
      <div style={{ marginTop: 18, transform: `scale(${0.3 + 0.7 * b})`, opacity: b }}>
        <span style={{ ...cartao, display: "inline-block", padding: "10px 50px", fontSize: 120, background: COR.amarelo }}>BANHO 🚿</span>
      </div>
    </div>
  );
};

/** Etiqueta de quem fala acima da legenda: "👑 MÃE" nas falas dela. */
const QuemFala: React.FC = () => {
  const { t, fps } = useT();
  if (t >= LOOP0) return null;
  const k = cenaDe(t);
  if (QUEM[k] !== "mae" || t >= fimFala(k) + 0.4) return null;
  const p = Math.min(1, mola(t, S[k], fps, 10, 260));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1370, textAlign: "center", transform: `scale(${0.6 + 0.4 * p})` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "4px 26px", fontSize: 50, background: "#ff5fa2", color: "#ffffff", ...contorno(0) }}>👑 MÃE</span>
    </div>
  );
};

type Est = { t0: number; t1: number; txt: string; sub?: string; cor?: string; corTxt?: string; tam?: number };
const EST: Est[] = [
  { t0: DESLIKE - 0.05, t1: CABELO - 0.15, txt: "👎", cor: "#e0364f", corTxt: "#ffffff", tam: 260 },
  { t0: CABELO - 0.1, t1: S[12] - 0.05, txt: "CABELO", sub: "BAGUNÇADO 😤", cor: COR.amarelo, corTxt: "#ffffff", tam: 170 },
];
const fora2D = (x: number) => telaVisivel(x) || cenaDe(x) === 10 || cenaDe(x) === 12 || EST.some((b) => x >= b.t0 - 0.2 && x < b.t1);
const CHAVES = chavesAuto(F).filter((c) => c.txt.length > 1 && !/youtube/i.test(c.txt) && !fora2D(c.t)).map((c) => ({ ...c, dur: 1.2 }));

const SONS: { t: number; s: string; v: number }[] = [
  { t: 0.05, s: "erro", v: 0.4 }, { t: MIN5, s: "contagem", v: 0.35 }, { t: VAI1, s: "grave", v: 0.45 }, { t: AGORA, s: "martelo", v: 0.35 },
  { t: COMPROU, s: "aura", v: 0.45 }, { t: COMPROU, s: "plim", v: 0.4 }, { t: SERIO, s: "piu", v: 0.3 },
  { t: PULAR3, s: "tecla", v: 0.45 }, { t: QUARTO4, s: "erro", v: 0.45 },
  { t: DEZ, s: "campainha", v: 0.35 }, { t: TRAVA, s: "risco", v: 0.35 }, { t: JA, s: "martelo", v: 0.45 }, { t: CAMA, s: "impacto", v: 0.35 },
  { t: CURTIR, s: "tecla", v: 0.45 }, { t: CURTIR + 0.2, s: "erro", v: 0.35 }, { t: LAVAR, s: "whoosh", v: 0.35 },
  { t: ADIVINHA, s: "tecla", v: 0.35 }, ...Array.from({ length: 5 }, (_, i) => ({ t: S[9] + i * 0.35, s: "pop", v: 0.35 })), { t: CASACO, s: "pop", v: 0.5 },
  { t: POSTA, s: "whoosh", v: 0.4 }, { t: EAI - 0.2, s: "plim", v: 0.5 }, { t: UMA, s: "grilo", v: 0.4 },
  { t: DESLIKE, s: "impacto", v: 0.5 }, { t: CABELO, s: "risco", v: 0.45 },
  { t: COMENTA, s: "pop", v: 0.45 }, { t: BANHO12, s: "plim", v: 0.45 }, { t: VAI13, s: "grave", v: 0.45 },
];

const CAPA_T1 = 2.6;
export const ImaginaSoMaeYoutubeV2: React.FC = () => {
  const { t } = useT();
  const loop = t >= LOOP0;
  const capa = t < CAPA_T1 || loop;
  return (
    <AbsoluteFill style={{ background: VIVO.ceu }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      <Marca3D />
      <Tela />
      {capa && <CapaTitulo t1={CAPA_T1} loop0={LOOP0} top={110} linhas={[{ txt: "E SE A SUA MÃE", tam: 92 }, { txt: "FOSSE DONA", tam: 104 }, { txt: "DO YOUTUBE? 😱", tam: 116, cor: COR.amarelo }]} />}
      {!loop && <Postagem />}
      {!loop && <Comenta />}
      {!loop && EST.map((b, i) => <Estouro2D key={i} t0={b.t0} t1={b.t1} txt={b.txt} sub={b.sub} cor={b.cor} corTxt={b.corTxt} tam={b.tam} y={420} />)}
      {!loop && <Chave3D chaves={CHAVES} y={1180} tam={150} />}
      <QuemFala />
      {!loop && <Legenda3D fala={F} fim={LOOP0} top={1480} escala={0.72} />}
      <Flash picos={[VAI1, AGORA, COMPROU, JA, DESLIKE]} />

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

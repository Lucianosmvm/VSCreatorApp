import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tlBruto from "../../public/videos/imagina-so-40-pai-com-barra-de-vida-dial-mxg26m52/timeline.json";
import { COR, mola, useT } from "./Bloco";
import { Boneco3D, Brilhos, Camera, type Expr, VIVO, closeRosto, tremor } from "./Bloco3D";
import { PecaBrinquedo3D, Pergaminho3D, Sofa3D, Xicara3D } from "./Objetos3D";
import { CapaTitulo, LuzVivo, QuartoVivo3D } from "./KitVivo";
import { Chave3D, Flash, Legenda3D, Marca3D, chavesAuto, montarFala } from "./Camada2D";

// Imagina Só #40 — "E se você visse a BARRA DE VIDA do seu PAI?" (09/12/2026), roteiro vivo em diálogo:
// pai (Seu Jorge) + narrador + mãe. Barra de vida 2D fixa no alto (estilo HUD de jogo) que cai e sobe nas falas:
// dedinho −10, peça de brinquedo −40, café +40, cochilo +10, "a gente precisa conversar" → 1% (pai vira estátua).
// Loop: a última fala repete a primeira ("Ai! Meu dedinho!"). Estrutura de `MaeObrigaJogar3D.tsx`.

const PASTA = "videos/imagina-so-40-pai-com-barra-de-vida-dial-mxg26m52/";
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
  pos: V3; rotY?: number; expr?: Expr; bracoE?: [number, number]; bracoD?: [number, number]; pernaE?: number; pernaD?: number;
  cabeca?: [number, number]; boca?: number; rot?: V3; suor?: number; lagrimas?: number; bochecha?: number; amassa?: V3; oculos?: boolean; pedra?: boolean;
};
type Plano = { pos: V3; alvo: V3; fov?: number };
type Estado = { cam: Plano; atores: { a: Ator; tipo: Tipo }[]; objs?: React.ReactNode };

// ── marcos ───────────────────────────────────────────────────────────────
const AI0 = W(0, "ai"), DED0 = W(0, "dedinho");
const MENOS = W(1, "menos"), BARRA = W(1, "barra");
const PISA = W(2, "pisa"), PECA = W(2, "peca"), ADIVINHA = W(2, "adivinha");
const QUEM3 = W(3, "quem");
const METADE = W(4, "metade"), FOI = W(4, "foi"), SEI = W(4, "sei");
const CAFE = W(5, "cafezinho"), SOBE = W(5, "sobe");
const AHH = W(6, "ahh"), SIM6 = W(6, "sim");
const COCHILO = W(7, "cochilo"), CHEIA = W(7, "cheia"), OUTRO = W(7, "outro");
const MAE8 = W(8, "mae"), FATURA = W(8, "fatura");
const AMOR = W(9, "amor"), CONVERSAR = W(9, "conversar");
const UM10 = W(10, "um"), PISCA = W(10, "pisca");
const COMENTA = W(11, "comenta"), CAFE11 = W(11, "cafe");
const AI12 = W(12, "ai"), DED12 = W(12, "dedinho");
const LOOP0 = DED12 + 0.75;
export const PAI_VIDA_DUR = LOOP0 + 0.05;

const ease = Easing.out(Easing.cubic);
const lin = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const prog = (t: number, a: number, b: number) => ease(lin(t, a, b));
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);
const fimFala = (k: number) => { const p = tl.cenas[k].palavras; return S[k] + (p[p.length - 1].t + 0.35) / F.vel; };
const bocaDe = (quem: string) => (t: number) => { const k = cenaDe(t); return QUEM[k] === quem && t < fimFala(k) ? 0.55 + 0.45 * Math.abs(Math.sin(t * 16)) : 0; };
const bocaPai = bocaDe("pai"), bocaMae = bocaDe("mae");

// ── barra de vida ────────────────────────────────────────────────────────
const MUDA: [number, number, string][] = [
  [DED0, 90, "−10%"], [QUEM3, 50, "−40%"], [SOBE, 90, "+40% ☕"], [CHEIA, 100, "+10% 💤"], [CONVERSAR, 1, "−99%"], [COMENTA, 100, ""], [DED12, 90, "−10%"],
];
const vida = (t: number) => {
  let v = 100;
  for (const [a, alvo] of MUDA) { if (t < a) break; v = v + (alvo - v) * prog(t, a, a + 0.45); }
  return v;
};

// ── posições ─────────────────────────────────────────────────────────────
const SOFA: V3 = [0, 0, -2.6];
const PAI: V3 = [0.6, 0, 0.2];
const KID: V3 = [-2.3, 0, 0.5];
const MAE: V3 = [3.0, 0, -0.4];
const SENT = { pernaE: -PI / 2, pernaD: -PI / 2 };
const PLANO: Plano = { pos: [-0.4, 3.6, 8.0], alvo: [-0.2, 2.4, -0.4], fov: 50 };
/** pai pulando num pé só, segurando o pé */
const pulando = (t: number, base: V3, expr: Expr = "chorando"): Ator => ({
  pos: [base[0], Math.abs(Math.sin(t * 8)) * 0.35, base[2]], rot: [0, 0, Math.sin(t * 8) * 0.08], pernaE: -1.1, expr, lagrimas: 1,
  bracoE: [-2.6 + Math.sin(t * 9) * 0.4, -0.7], bracoD: [-2.6 - Math.sin(t * 9) * 0.4, 0.7],
});

// ── estado ───────────────────────────────────────────────────────────────
const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.05);
  const k = cenaDe(t);
  const sofa = <Sofa3D pos={SOFA} esc={1.2} />;
  const kid = (extra: Partial<Ator> = {}): { a: Ator; tipo: Tipo } => ({ tipo: "filho", a: { pos: KID, rotY: 0.5, oculos: true, expr: "choque", bracoE: [-0.3, -0.4], bracoD: [-0.3, 0.4], ...extra } });

  if (k === 0 || k === 12) {
    // "Ai! Meu dedinho!" — bate o dedinho no sofá e pula num pé só
    const ai = k === 0 ? AI0 : AI12;
    const pula = t >= ai - 0.05;
    return {
      cam: k === 0 && t < DED0 - 0.1 ? closeRosto(PAI, { dist: 3.9, alto: -0.4 }) : { pos: [0.2, 3.4, 7.0], alvo: [0.4, 2.4, -0.4], fov: 50 },
      atores: [{ tipo: "pai", a: { ...(pula ? pulando(t, PAI) : { pos: PAI, expr: "feliz" }), boca: bocaPai(t), amassa: t >= ai && t < ai + 0.2 ? [1.08, 0.92, 1.08] : undefined } },
        ...(k === 12 ? [kid({ expr: "desconfiada" })] : [])],
      objs: <>{sofa}</>,
    };
  }

  if (k === 1) {
    // você, de óculos, vê a barra; o pai ainda pulando
    const ve = t >= BARRA - 0.1;
    return {
      cam: ve ? closeRosto(KID, { dist: 4.0, alto: -0.5, lado: 0.3 }) : PLANO,
      atores: [{ tipo: "pai", a: pulando(t, PAI) }, kid({ expr: ve ? "maniaca" : "choque", bracoD: ve ? [-2.6, 0.3] : [-0.3, 0.4] })],
      objs: <>{sofa}</>,
    };
  }

  if (k === 2 || k === 3) {
    // o pé desce na peça → "Quem deixou isso no chão?!"
    const pe = k === 2 ? 1 - prog(t, PISA, PECA + 0.15) : 0;
    const pisou = k === 3 || t >= PECA + 0.1;
    return {
      cam: k === 2 ? { pos: [PAI[0] + 2.6, 1.9, PAI[2] + 5.2], alvo: [PAI[0] + 0.1, 0.9, PAI[2]], fov: 50 }
        : closeRosto(PAI, { dist: 4.2, alto: -0.4 }),
      atores: [{ tipo: "pai", a: k === 3 ? { ...pulando(t, PAI, "furiosa"), lagrimas: 0, boca: bocaPai(t), suor: 1 }
        : { pos: PAI, pernaD: -0.9 * pe, expr: pisou ? "choque" : "feliz", bracoE: [-0.3, -0.4], bracoD: [-0.3, 0.4] } }],
      objs: <>{sofa}{!pisou && <PecaBrinquedo3D pos={[PAI[0] + 0.25, 0, PAI[2] + 0.35]} esc={1.3} />}
        {pisou && k === 2 && <Brilhos t={t} pos={[PAI[0] + 0.25, 0.3, PAI[2] + 0.35]} raio={0.6} cor="#ff5a5a" />}</>,
    };
  }

  if (k === 4) {
    // "Foi você, né?" — você disfarça, olhando pro lado
    const disfarca = t >= FOI - 0.05;
    return {
      cam: disfarca ? closeRosto(KID, { dist: 3.7, alto: -0.5 }) : PLANO,
      atores: [{ tipo: "pai", a: { pos: PAI, rotY: -0.5, expr: "furiosa", bracoE: [-0.3, -0.5], bracoD: [-2.2, 0.6] } },
        kid({ rotY: disfarca ? 1.1 : 0.5, expr: t >= SEI ? "desconfiada" : disfarca ? "feliz" : "choque", bochecha: disfarca ? 1 : 0, suor: t >= SEI ? 1 : 0, bracoE: [-0.2, -0.3], bracoD: [-0.2, 0.3] })],
      objs: <>{sofa}</>,
    };
  }

  if (k === 5 || k === 6) {
    // cafezinho → a vida sobe → "Ahh… agora sim."
    const bebe = t >= SOBE - 0.2;
    return {
      cam: k === 6 ? closeRosto(PAI, { dist: 3.9, alto: -0.4 }) : t < CAFE - 0.1 ? PLANO : { pos: [PAI[0] + 0.5, 3.2, PAI[2] + 5.0], alvo: [PAI[0], 2.6, PAI[2]], fov: 50 },
      atores: [{ tipo: "pai", a: { pos: PAI, expr: k === 6 ? "apaixonada" : bebe ? "feliz" : "tonta", boca: bocaPai(t), bochecha: k === 6 ? 1 : 0,
        bracoE: [-0.3, -0.4], bracoD: bebe ? [-2.4, 0.5] : [-1.4, 0.3] } }],
      objs: <>{sofa}{t >= CAFE - 0.15 && <Xicara3D t={t} pos={bebe ? [PAI[0] + 0.6, 2.65, PAI[2] + 0.7] : [PAI[0] + 0.45, 1.9, PAI[2] + 0.6]} esc={0.9} />}
        {(bebe || k === 6) && <Brilhos t={t} pos={[PAI[0], 3.2, PAI[2]]} raio={1.3} />}</>,
    };
  }

  if (k === 7 || k === 8) {
    // cochilo no sofá → levanta outro homem, de óculos → a mãe chega com a fatura (comprida)
    const dorme = k === 7 && t < OUTRO - 0.1;
    const mae = k === 8 && t >= MAE8 - 0.1;
    const fat = prog(t, FATURA - 0.1, FATURA + 0.9);
    return {
      cam: dorme ? { pos: [0.4, 3.8, 4.8], alvo: [0, 2.7, -2.4], fov: 50 } : mae ? { pos: [1.4, 3.6, 7.6], alvo: [1.6, 2.4, -0.4], fov: 50 } : closeRosto(PAI, { dist: 4.0, alto: -0.4 }),
      atores: [
        { tipo: "pai", a: dorme ? { pos: [0, 0.95, -2.4], ...SENT, cabeca: [0.35, 0.3], expr: "sono", bracoE: [-0.2, -0.3], bracoD: [-0.2, 0.3] }
          : { pos: PAI, oculos: true, expr: "orgulhosa", bracoE: [-0.6, -0.9], bracoD: [-0.6, 0.9], amassa: t >= OUTRO && t < OUTRO + 0.3 ? [1.1, 1.1, 1.1] : undefined } },
        ...(mae ? [{ tipo: "mae" as Tipo, a: { pos: MAE, rotY: -0.7, expr: "desconfiada" as Expr, bracoE: [-1.4, -0.2] as [number, number], bracoD: [-1.4, 0.2] as [number, number] } }] : []),
      ],
      objs: <>{sofa}{mae && <Pergaminho3D pos={[MAE[0] - 0.25, 1.8, MAE[2] + 0.55]} rotY={-0.7} comp={0.3 + fat * 3.2} />}
        {!dorme && k === 7 && <Brilhos t={t} pos={[PAI[0], 3.2, PAI[2]]} raio={1.4} />}</>,
    };
  }

  if (k === 9 || k === 10) {
    // "Amor… a gente precisa conversar." → 1%, o pai vira estátua
    const pedra = t >= CONVERSAR + 0.1;
    return {
      cam: k === 9 ? closeRosto(MAE, { dist: 4.2, alto: -0.4, lado: 0.2 }) : closeRosto(PAI, { dist: t >= PISCA - 0.1 ? 3.6 : 4.4, alto: -0.4 }),
      atores: [
        { tipo: "pai", a: { pos: PAI, rotY: 0.4, oculos: true, expr: pedra ? "choque" : "orgulhosa", pedra, bracoE: [-0.6, -0.9], bracoD: [-0.6, 0.9] } },
        { tipo: "mae", a: { pos: MAE, rotY: -0.7, expr: "maniaca", boca: bocaMae(t), bracoE: [-1.4, -0.2], bracoD: [-1.4, 0.2] } },
      ],
      objs: <>{sofa}<Pergaminho3D pos={[MAE[0] - 0.25, 1.8, MAE[2] + 0.55]} rotY={-0.7} comp={3.5} /></>,
    };
  }

  // 11: comenta — o pai tomando café (100%), você piscando pra câmera
  return {
    cam: PLANO,
    atores: [
      { tipo: "pai", a: { pos: PAI, expr: "apaixonada", bochecha: 1, bracoE: [-0.3, -0.4], bracoD: [-2.4, 0.5] } },
      kid({ rotY: 0.2, expr: "orgulhosa", bracoD: [-2.9, 0.2 + Math.sin(t * 10) * 0.2] }),
    ],
    objs: <>{sofa}<Xicara3D t={t} pos={[PAI[0] + 0.6, 2.65, PAI[2] + 0.7]} esc={0.9} /></>,
  };
};

const Personagem: React.FC<{ a: Ator; tipo: Tipo }> = ({ a, tipo }) => (
  <group position={a.pos} rotation={a.rot ?? [0, 0, 0]}>
    <group scale={a.amassa ?? [1, 1, 1]}>
      <Boneco3D tipo={tipo} rotY={a.rotY} expr={a.expr} bracoE={a.bracoE} bracoD={a.bracoD} pernaE={a.pernaE} pernaD={a.pernaD}
        cabeca={a.cabeca} boca={a.boca} suor={a.suor} lagrimas={a.lagrimas} bochecha={a.bochecha} oculos={a.oculos} pedra={a.pedra} />
    </group>
  </group>
);

const TREMORES: [number, number, number][] = [[AI0, 0.3, 0.1], [DED0, 0.3, 0.06], [PECA, 0.4, 0.12], [QUEM3, 0.3, 0.1], [SOBE, 0.3, 0.05],
  [OUTRO, 0.3, 0.06], [CONVERSAR, 0.5, 0.12], [AI12, 0.3, 0.1]];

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
const HUD_TOP = 450;

/** Barra de vida do pai, estilo HUD de jogo, com o número e o "−X%" saltando. */
const Hud: React.FC = () => {
  const { t: t0, fps } = useT();
  const t = t0 >= LOOP0 ? 0.05 : t0;
  const v = vida(t);
  const cor = v > 60 ? "#5ad35a" : v > 25 ? COR.amarelo : "#e0364f";
  const pisca = v < 5 && Math.floor(t * 6) % 2 === 0;
  const m = [...MUDA].reverse().find(([a, , txt]) => txt && t >= a - 0.02 && t < a + 1.3);
  const pop = m ? Math.min(1, mola(t, m[0], fps, 9, 260)) : 0;
  const entra = t0 >= LOOP0 ? 1 : Math.min(1, mola(t, 0.15, fps, 10, 240));
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: HUD_TOP, transform: `scale(${0.5 + 0.5 * entra})` }}>
      <div style={{ ...cartao, padding: "12px 20px", display: "flex", alignItems: "center", gap: 16, background: "#1b1b24", color: "#ffffff" }}>
        <span style={{ fontSize: 46 }}>❤️ PAI</span>
        <div style={{ flex: 1, height: 46, borderRadius: 14, background: "#3a3a48", border: "5px solid #000", overflow: "hidden" }}>
          <div style={{ width: `${Math.max(1.5, v)}%`, height: "100%", background: pisca ? "#ffffff" : cor, boxShadow: "inset 0 -10px 0 rgba(0,0,0,.2)" }} />
        </div>
        <span style={{ fontSize: 46, width: 120, textAlign: "right", color: cor }}>{Math.round(v)}%</span>
      </div>
      {m && (
        <div style={{ position: "absolute", right: 30, top: 110 - 40 * lin(t, m[0], m[0] + 1.3), opacity: 1 - lin(t, m[0] + 0.9, m[0] + 1.3), transform: `scale(${0.4 + 0.6 * pop}) rotate(-6deg)` }}>
          <span style={{ fontFamily: "Poppins", fontWeight: 900, fontSize: 110, color: m[2].startsWith("+") ? "#5ad35a" : "#e0364f", WebkitTextStroke: `14px ${COR.linha}`, paintOrder: "stroke fill" }}>{m[2]}</span>
        </div>
      )}
    </div>
  );
};

/** Cartão do pedido de comentário (fala 11), abaixo da barra. */
const Comenta: React.FC = () => {
  const { t, fps } = useT();
  if (t >= LOOP0 || cenaDe(t) !== 11) return null;
  const k2 = Math.min(1, mola(t, COMENTA - 0.05, fps, 9, 260));
  const b = t >= CAFE11 - 0.05 ? Math.min(1, mola(t, CAFE11 - 0.05, fps, 9, 300)) : 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", transform: `scale(${0.4 + 0.6 * k2}) rotate(-3deg)` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "14px 40px", fontSize: 76 }}>💬 COMENTA:</span>
      <div style={{ marginTop: 18, transform: `scale(${0.3 + 0.7 * b})`, opacity: b }}>
        <span style={{ ...cartao, display: "inline-block", padding: "10px 50px", fontSize: 120, background: COR.amarelo }}>CAFÉ ☕</span>
      </div>
    </div>
  );
};

/** "💤" no cochilo e "FATURA" na mão da mãe. */
const Extras: React.FC = () => {
  const { t, fps } = useT();
  if (t >= LOOP0) return null;
  const k = cenaDe(t);
  if (k === 7 && t < OUTRO - 0.1) {
    return <div style={{ position: "absolute", left: 0, right: 0, top: 680, textAlign: "center", fontSize: 130, transform: `translateY(${Math.sin(t * 3) * 14}px)` }}>💤</div>;
  }
  if (k === 8 && t >= FATURA - 0.05) {
    const p = Math.min(1, mola(t, FATURA - 0.05, fps, 9, 260));
    return (
      <div style={{ position: "absolute", left: 0, right: 0, top: 660, textAlign: "center", transform: `scale(${0.4 + 0.6 * p}) rotate(4deg)` }}>
        <span style={{ ...cartao, display: "inline-block", padding: "8px 36px", fontSize: 84, background: "#ffffff", color: "#e0364f" }}>🧾 FATURA</span>
      </div>
    );
  }
  return null;
};

const QuemFala: React.FC = () => {
  const { t, fps } = useT();
  if (t >= LOOP0) return null;
  const k = cenaDe(t);
  const q = QUEM[k];
  if ((q !== "mae" && q !== "pai") || t >= fimFala(k) + 0.4) return null;
  const p = Math.min(1, mola(t, S[k], fps, 10, 260));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1370, textAlign: "center", transform: `scale(${0.6 + 0.4 * p})` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "4px 26px", fontSize: 50, background: q === "mae" ? "#ff5fa2" : "#3d7bd8", color: "#ffffff" }}>{q === "mae" ? "👑 MÃE" : "🧔 PAI"}</span>
    </div>
  );
};

const fora2D = (x: number) => { const k = cenaDe(x); return x < 2.6 || k === 11 || (k === 8 && x >= FATURA - 0.3) || MUDA.some(([a, , txt]) => txt && x >= a - 0.2 && x < a + 1.2); };
const CHAVES = chavesAuto(F).filter((c) => c.txt.length > 1 && !fora2D(c.t)).map((c) => ({ ...c, dur: 1.2 }));

const SONS: { t: number; s: string; v: number }[] = [
  { t: AI0, s: "impacto", v: 0.45 }, { t: DED0, s: "erro", v: 0.4 }, { t: MENOS, s: "pop", v: 0.3 }, { t: BARRA, s: "aura", v: 0.35 },
  { t: PISA, s: "whoosh", v: 0.3 }, { t: PECA + 0.1, s: "risco", v: 0.5 }, { t: ADIVINHA, s: "piu", v: 0.3 }, { t: QUEM3, s: "erro", v: 0.45 }, { t: QUEM3, s: "grave", v: 0.4 },
  { t: METADE, s: "contagem", v: 0.3 }, { t: FOI, s: "grilo", v: 0.35 }, { t: CAFE, s: "pop", v: 0.4 }, { t: SOBE, s: "plim", v: 0.5 }, { t: AHH, s: "aura", v: 0.35 },
  { t: COCHILO, s: "piu", v: 0.25 }, { t: CHEIA, s: "plim", v: 0.45 }, { t: OUTRO, s: "whoosh", v: 0.4 },
  { t: MAE8, s: "campainha", v: 0.35 }, { t: FATURA, s: "risco", v: 0.4 }, { t: AMOR, s: "grave", v: 0.45 }, { t: CONVERSAR, s: "impacto", v: 0.5 }, { t: CONVERSAR + 0.15, s: "erro", v: 0.4 },
  { t: UM10, s: "alarme", v: 0.3 }, { t: PISCA, s: "grilo", v: 0.35 }, { t: COMENTA, s: "pop", v: 0.45 }, { t: CAFE11, s: "plim", v: 0.45 },
  { t: AI12, s: "impacto", v: 0.45 }, { t: DED12, s: "erro", v: 0.4 },
];

const CAPA_T1 = 2.6;
export const ImaginaSoPaiBarraVida3D: React.FC = () => {
  const { t } = useT();
  const loop = t >= LOOP0;
  const capa = t < CAPA_T1 || loop;
  return (
    <AbsoluteFill style={{ background: VIVO.ceu }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      <Marca3D />
      {capa && <CapaTitulo t1={CAPA_T1} loop0={LOOP0} top={90} linhas={[{ txt: "E SE VOCÊ VISSE", tam: 88 }, { txt: "A BARRA DE VIDA", tam: 100, cor: COR.amarelo }, { txt: "DO SEU PAI? ❤️", tam: 104 }]} />}
      <Hud />
      {!loop && <Extras />}
      {!loop && <Comenta />}
      {!loop && <Chave3D chaves={CHAVES} y={1180} tam={150} />}
      <QuemFala />
      {!loop && <Legenda3D fala={F} fim={LOOP0} top={1480} escala={0.72} />}
      <Flash picos={[AI0, PECA + 0.1, QUEM3, CONVERSAR]} />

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

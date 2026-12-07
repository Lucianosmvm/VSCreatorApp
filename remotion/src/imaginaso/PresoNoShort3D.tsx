import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tl from "../../public/videos/imagina-so-33-preso-dentro-deste-short-mxdfwg73/timeline.json";
import { COR, mola, useT } from "./Bloco";
import { Boneco3D, Brilhos, Caixa, Camera, Controle3D, type Expr, closeRosto, exprSeq, tremor } from "./Bloco3D";
import { Brocolis3D, Mesa3D, Poof3D, Sofa3D } from "./Objetos3D";
import { falaBoca } from "../laemcasa/Kit";
import { CapaTitulo, Estouro2D, LuzVivo, QuartoVivo3D, Raios2D, Rastro3D, Velocidade2D } from "./KitVivo";
import { Chave3D, Flash, Legenda3D, Marca3D, chavesAuto, montarFala } from "./Camada2D";

// Imagina Só #33: "E se você ficasse PRESO dentro deste Short? ⏳" — metalinguagem: a barra de progresso anda, a legenda cai
// na cabeça, a mãe é a MODERADORA do vídeo (pause = quadro congelado, -10 s = rebobina, 2x = acelera), a saída é o 👍,
// 3-2-1… ninguém curtiu a tempo e o vídeo recomeça (o loop é a piada).

const PASTA = "videos/imagina-so-33-preso-dentro-deste-short-mxdfwg73/";
const F = montarFala(tl, { vel: 1.1, inicio: 0.3 });
const { S, W } = F;
const PI = Math.PI;

type V3 = [number, number, number];
type Tipo = "mae" | "filho";
type Ator = { pos: V3; rotY?: number; expr?: Expr; bracoE?: [number, number]; bracoD?: [number, number]; pernaE?: number; pernaD?: number;
  segura?: React.ReactNode; coroa?: boolean; suor?: number; boca?: number; rot?: V3; bochecha?: number; lagrimas?: number };
type Plano = { pos: V3; alvo: V3; fov?: number; roll?: number };
type Estado = { cam: Plano; atores: { a: Ator; tipo: Tipo }[]; objs?: React.ReactNode; palco?: boolean };

// ── marcos ───────────────────────────────────────────────────────────────
const RECOMECA = W(9, "recomeçou");
const LOOP0 = RECOMECA + 0.55;
export const SHORT_DUR = LOOP0 + 0.6;
const PAUSE: [number, number] = [W(4, "pause") - 0.05, S[5] - 0.05];
const REBOBINA: [number, number] = [W(5, "voltou"), W(5, "sofá") + 0.4];
const DOISX: [number, number] = [W(6, "2x") - 0.1, S[7] - 0.05];
const CAIU = W(2, "caiu");

const ease = Easing.out(Easing.cubic);
const lin = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const prog = (t: number, a: number, b: number) => ease(lin(t, a, b));
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const mix = (a: V3, b: V3, p: number): V3 => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p];
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);
const emTR = (t: number, [a, b]: [number, number]) => t >= a && t < b;
/** quanto do Short já passou (0..1): a barrinha vermelha */
const progresso = (t: number) => (t >= LOOP0 ? 0 : Math.min(1, t / RECOMECA));

// ── posições ──────────────────────────────────────────────────────────────
const EU: V3 = [0.2, 0, 0.8];
const MAE: V3 = [-2.4, 0, 0.2];
const SOFA: V3 = [-3.6, 0, -2.6];
const MESA: V3 = [3.0, 0, -1.6];
const EU_SOFA: V3 = [-3.0, 0, -1.3];
const EU_MESA: V3 = [3.0, 0, -3.1];
const rosto = (p: V3, rotY = 0, dist = 3.4): Plano => closeRosto(p, { rotY, dist });
const rostoMae = (p: V3, dist = 5, dx = 0): Plano => ({ pos: [p[0] + dx, 2.75, p[2] + dist], alvo: [p[0], 2.5, p[2]], fov: 44 });
const LARGO: Plano = { pos: [0, 4.4, 11], alvo: [0, 1.8, -0.6], fov: 58 };

const pessoa = (tipo: Tipo, pos: V3, o: Partial<Ator> = {}) => ({ tipo, a: { pos, rotY: 0, expr: "feliz" as Expr, ...o } });
const anda = (t: number, f = 9, amp = 0.5) => ({ pernaE: Math.sin(t * f) * amp, pernaD: -Math.sin(t * f) * amp });
const mae = (t: number, pos: V3, o: Partial<Ator> = {}) => pessoa("mae", pos, { coroa: true, segura: <Controle3D esc={0.55} rot={[0.4, 0, 0]} />, bracoD: [-1.2, 0.2], ...o });

/** barrinha de progresso deitada no chão do quarto (a versão 3D da barra do Short) */
const BarraChao: React.FC<{ t: number }> = ({ t }) => {
  const p = progresso(t);
  return (
    <group position={[0, 0.06, 2.4]}>
      <Caixa s={[12, 0.1, 0.5]} cor="#ffffff" contorno={0.04} opacidade={0.9} />
      <Caixa p={[-6 + 6 * p, 0.04, 0]} s={[Math.max(0.01, 12 * p), 0.12, 0.52]} cor="#ff2030" contorno={0.03} brilho="#ff2030" forca={0.5} />
      <Caixa p={[-6 + 12 * p, 0.12, 0]} s={[0.6, 0.3, 0.7]} cor="#ff2030" contorno={0.04} />
    </group>
  );
};
/** a "legenda" em 3D: placa branca que despenca */
const Placa: React.FC<{ t: number }> = ({ t }) => {
  const q = prog(t, CAIU - 0.25, CAIU + 0.05);
  return (
    <group position={[EU[0], 5.2 - q * 1.7, EU[2]]} rotation={[0, 0, q * 0.25]}>
      <Caixa s={[4.2, 0.9, 0.3]} cor="#ffffff" contorno={0.08} />
      {[-1.4, -0.5, 0.4, 1.3].map((x, i) => <Caixa key={i} p={[x, 0, 0.17]} s={[0.7, 0.3, 0.02]} cor={i === 1 ? COR.amarelo : COR.linha} contorno={0} sombra={false} />)}
    </group>
  );
};

// ── estado ────────────────────────────────────────────────────────────────
const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.05);
  if (emTR(t, PAUSE)) return estado(PAUSE[0] - 0.001); // ⏸ quadro congelado
  const k = cenaDe(t);
  const w = (x: string, n = 0) => W(k, x, n);

  // VOCÊ PRESO (close no quadro 0) → abre e mostra o quarto
  if (k === 0) {
    if (t < w("e")) return { cam: rosto(EU, 0, t < w("short") ? 2.8 : 3.4), atores: [pessoa("filho", EU, { expr: "choque", suor: t >= w("preso") ? 1 : 0 })] };
    return { cam: LARGO, atores: [pessoa("filho", EU, { expr: "choque", bracoE: [-2.9, -0.4], bracoD: [-2.9, 0.4] }), mae(t, MAE, { expr: "feliz", rotY: 0.4, segura: undefined, bracoD: [0, 0.12] })] };
  }
  // a barrinha anda (câmera desce até o chão) → quando chega no fim, tudo recomeça
  if (k === 1) {
    const d = prog(t, S[1], w("anda"));
    return {
      cam: { pos: [0.4, 4.2 - d * 0.8, 9.5 - d * 2.5], alvo: [0, 1.6 - d * 1.0, 1.2 + d * 0.8], fov: 56 },
      atores: [pessoa("filho", EU, { expr: t >= w("recomeça") ? "choque" : "desconfiada", rotY: 0, cabeca: undefined, ...(t >= w("quando") ? { suor: 1 } : {}) } as Partial<Ator>)],
    };
  }
  // fugir pela legenda → ela cai na sua cabeça
  if (k === 2) {
    const sobe = t < CAIU ? Math.sin(lin(t, w("fugir"), CAIU) * PI) * 1.6 : 0;
    return {
      cam: t < CAIU ? { pos: [0.6, 3.6, 8.5], alvo: [EU[0], 3.0, EU[2]], fov: 56 } : rosto(EU, 0.1, 3.6),
      atores: [pessoa("filho", [EU[0], sobe, EU[2]], { expr: t >= CAIU ? "tonta" : "furiosa", bracoE: [-2.9, -0.2], bracoD: [-2.9, 0.2], ...(t >= CAIU ? { bracoE: [0, -0.12] as [number, number], bracoD: [0, 0.12] as [number, number] } : {}) })],
      objs: <>{t < CAIU + 0.6 && <Placa t={t} />}<Poof3D t={t} t0={CAIU} pos={[EU[0], 3.6, EU[2]]} /></>,
    };
  }
  // a mãe moderadora (palco de raios)
  if (k === 3) {
    if (t < w("ela")) return { cam: { pos: [MAE[0] + 1.2, 3.4, MAE[2] + 7.5], alvo: [MAE[0] + 0.8, 1.8, MAE[2]], fov: 54 },
      atores: [mae(t, MAE, { rotY: 0.3, expr: "orgulhosa", ...anda(t) }), pessoa("filho", EU, { rotY: -0.8, expr: "choque" })] };
    return { palco: true, cam: rostoMae(MAE, 4.4 - prog(t, w("ela"), S[4]) * 0.8, 0.3), atores: [mae(t, MAE, { rotY: 0.1, expr: "maniaca", bracoD: [-1.6, 0.2] })] };
  }
  // ela apertou pause → você congelou no meio do pulo
  if (k === 4) {
    const pulo = Math.sin(lin(t, S[4], PAUSE[0] + 0.25) * PI) * 1.8;
    return { cam: { pos: [EU[0] - 0.8, 3.4, EU[2] + 7.4], alvo: [EU[0] - 1.0, 2.2, EU[2]], fov: 54 },
      atores: [pessoa("filho", [EU[0], pulo, EU[2]], { expr: "maniaca", bracoE: [-2.9, -0.5], bracoD: [-2.9, 0.5], pernaE: -0.6, pernaD: 0.4 }),
        mae(t, [MAE[0] + 0.4, 0, MAE[2]], { rotY: 0.6, expr: "orgulhosa", bracoD: [-1.8, 0.1] })] };
  }
  // voltou 10 s → você anda de costas até o sofá
  if (k === 5) {
    const p = prog(t, REBOBINA[0], REBOBINA[1] - 0.3);
    const pos = mix(EU, EU_SOFA, p);
    return { cam: { pos: [-1.4, 3.8, 8.6], alvo: [-1.4, 1.6, -0.8], fov: 56 },
      atores: [pessoa("filho", pos, { rotY: -2.3, expr: "tonta", ...(p < 1 ? anda(-t, 12, 0.6) : {}) }), mae(t, [1.8, 0, 0.2], { rotY: -0.6, expr: "orgulhosa", bracoD: [-1.8, 0.1] })],
      objs: <Sofa3D pos={SOFA} /> };
  }
  // 2x → você comeu o almoço em um segundo
  if (k === 6) {
    const come = lin(t, W(6, "comeu"), W(6, "segundo") + 0.2);
    const rapido = t >= DOISX[0];
    return { cam: t < W(6, "você") ? rostoMae(MAE, 4.6, 0.3) : { pos: [EU_MESA[0] - 0.6, 3.6, EU_MESA[2] + 6.4], alvo: [EU_MESA[0], 1.7, EU_MESA[2] + 1.0], fov: 52 },
      atores: t < W(6, "você") ? [mae(t, MAE, { expr: "maniaca", bracoD: [-1.8, 0.1] })]
        : [pessoa("filho", EU_MESA, { rotY: 0, expr: come >= 1 ? "estrabica" : "maniaca", bracoD: [-1.4 + (rapido && come < 1 ? Math.sin(t * 60) * 0.6 : 0), 0.2], bracoE: [-1.4 - (rapido && come < 1 ? Math.sin(t * 60) * 0.6 : 0), -0.2],
          rot: [0, 0, rapido && come < 1 ? Math.sin(t * 40) * 0.05 : 0] })],
      objs: <><Mesa3D pos={MESA} /><Brocolis3D pos={[MESA[0], 1.36, MESA[2] + 0.3]} esc={0.7} resto={1 - come} /></> };
  }
  // a saída: o 👍
  if (k === 7) {
    return { cam: rosto(EU, -0.3, t < w("se") ? 3.6 : 3.0), atores: [pessoa("filho", EU, { rotY: -0.3, expr: t >= w("curtir") ? "maniaca" : "choque", bracoD: t >= w("saída") ? [-2.4, 0.9] : [0, 0.12] })],
      objs: t >= w("saída") && <Brilhos t={t} pos={[EU[0] + 1.4, 3.4, EU[2]]} raio={0.6} n={6} cor="#ffd23f" /> };
  }
  // 3, 2, 1 → pulo no botão (câmera lenta)
  if (k === 8) {
    const p = lin(t, w("pulou") - 0.2, w("um") + 0.6);
    const pos: V3 = [EU[0] + p * 3.6, Math.sin(Math.min(1, p) * PI) * 2.4, EU[2] + p * 0.8];
    return { cam: t < w("pulou") - 0.2 ? rosto(EU, 0.3, 3.2) : { pos: [pos[0] - 1.2, 3.0 + pos[1] * 0.4, 8.0], alvo: [pos[0] + 0.6, 1.8 + pos[1] * 0.6, EU[2]], fov: 52 },
      atores: [pessoa("filho", t < w("pulou") - 0.2 ? EU : pos, { rotY: t < w("pulou") - 0.2 ? 0.3 : PI / 2 - 0.6, expr: t < w("pulou") ? "furiosa" : "choque", suor: 1,
        bracoE: [-2.9, -0.3], bracoD: [-2.9, 0.3], pernaE: -0.8, pernaD: 0.6 })] };
  }
  // ninguém curtiu a tempo → cai de cara; o vídeo recomeça
  const FIMP: V3 = [EU[0] + 3.6, 0.3, EU[2] + 0.8];
  return { cam: { pos: [FIMP[0] - 0.6, 2.8, FIMP[2] + 5.2], alvo: [FIMP[0], 0.9, FIMP[2]], fov: 50 },
    atores: [pessoa("filho", FIMP, { rot: [PI / 2 - 0.1, 0, 0], expr: "tonta" })], objs: <Poof3D t={t} t0={S[9]} pos={FIMP} /> };
};

const TREMORES: [number, number, number][] = [[W(0, "preso"), 0.3, 0.06], [W(1, "recomeça"), 0.3, 0.06], [CAIU, 0.4, 0.1], [W(3, "moderadora"), 0.3, 0.05],
  [W(6, "2x"), 0.3, 0.06], [W(8, "três"), 0.2, 0.04], [W(8, "dois"), 0.25, 0.05], [W(8, "um"), 0.3, 0.07], [S[9], 0.4, 0.1], [RECOMECA, 0.35, 0.08]];

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const k = cenaDe(t);
  const tr = soma([0, 0, 0], ...TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp)));
  const rastroDe = (idx: number) => (x: number) => { const a = estado(x).atores[idx]; return a ? <Boneco3D tipo={a.tipo} pos={a.a.pos} rotY={a.a.rotY} expr={a.a.expr} bracoE={a.a.bracoE} bracoD={a.a.bracoD} /> : null; };
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} roll={e.cam.roll ?? 0} />
      <LuzVivo />
      {!e.palco && <><QuartoVivo3D t={t} /><BarraChao t={t} /></>}
      {e.atores.map((x, i) => (
        <group key={i} position={x.a.pos} rotation={x.a.rot ?? [0, 0, 0]}>
          <Boneco3D tipo={x.tipo} rotY={x.a.rotY} expr={x.a.expr} bracoE={x.a.bracoE} bracoD={x.a.bracoD} pernaE={x.a.pernaE} pernaD={x.a.pernaD}
            segura={x.a.segura} coroa={x.a.coroa} suor={x.a.suor} boca={x.a.boca} bochecha={x.a.bochecha} lagrimas={x.a.lagrimas} />
        </group>
      ))}
      {e.objs}
      {k === 5 && emTR(t, REBOBINA) && <Rastro3D t={t} quadro={rastroDe(0)} n={3} passo={0.08} />}
      {k === 8 && t >= W(8, "pulou") - 0.2 && <Rastro3D t={t} quadro={rastroDe(0)} n={3} passo={0.07} />}
    </>
  );
};

// ── camada 2D: a interface do Short dentro do Short ──────────────────────
const contorno = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${COR.linha}`, paintOrder: "stroke fill" });

/** botões da direita (👍 💬 ↗) — o 👍 vira a "saída" na cena 7 */
const Botoes: React.FC = () => {
  const { t, fps } = useT();
  const k = cenaDe(t);
  const saida = t >= W(7, "saída") - 0.1 && t < LOOP0;
  const pulsa = saida ? 1.25 + Math.abs(Math.sin(t * 8)) * 0.25 : 1;
  const entra = t >= LOOP0 ? 1 : mola(t, 0.1, fps, 12, 220);
  const curtidas = 0;
  const icone = (emoji: string, txt: string, s = 1, brilha = false) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, transform: `scale(${s})` }}>
      <div style={{ width: 118, height: 118, borderRadius: 60, background: brilha ? COR.amarelo : "rgba(27,21,48,.55)", border: `6px solid ${brilha ? COR.linha : "#ffffff"}`,
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 62, boxShadow: brilha ? "0 0 40px 14px rgba(255,210,63,.8)" : "none" }}>{emoji}</div>
      <div style={{ fontFamily: "Poppins", fontWeight: 900, fontSize: 32, color: "#ffffff", ...contorno(6) }}>{txt}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", right: 26, top: 690, display: "flex", flexDirection: "column", gap: 26, transform: `translateX(${(1 - entra) * 200}px)` }}>
      {icone("👍", String(curtidas), pulsa, saida)}
      {icone("💬", "…")}
      {icone("↗️", "")}
      {saida && k >= 7 && <div style={{ position: "absolute", right: 140, top: 30, fontSize: 96, transform: `translateX(${Math.sin(t * 10) * 14}px)` }}>👉</div>}
    </div>
  );
};
/** barra de progresso + canal + cronômetro regressivo */
const Barrinha: React.FC = () => {
  const { t } = useT();
  const p = progresso(t);
  const resta = Math.max(0, Math.ceil(35 * (1 - p)));
  const fim = resta <= 3 && t < LOOP0;
  return (
    <>
      <div style={{ position: "absolute", left: 30, bottom: 70, fontFamily: "Poppins", fontWeight: 900, fontSize: 40, color: "#ffffff", ...contorno(7) }}>@imaginasoh · <span style={{ color: COR.amarelo }}>Seguir</span></div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 30, height: 16, background: "rgba(255,255,255,.55)" }}>
        <div style={{ width: `${p * 100}%`, height: "100%", background: "#ff2030", boxShadow: fim ? "0 0 26px 8px rgba(255,32,48,.9)" : "none" }} />
        <div style={{ position: "absolute", left: `calc(${p * 100}% - 18px)`, top: -10, width: 36, height: 36, borderRadius: 18, background: "#ff2030", border: `5px solid ${COR.linha}` }} />
      </div>
      <div style={{ position: "absolute", right: 30, top: 54, background: fim ? COR.vermelho : "#241c46", border: "6px solid #1b1530", borderRadius: 22, padding: "8px 22px",
        fontFamily: "Poppins", fontWeight: 900, fontSize: 40, color: fim ? "#ffffff" : COR.amarelo, transform: `scale(${fim ? 1.2 + Math.abs(Math.sin(t * 9)) * 0.15 : 1})`, transformOrigin: "100% 0%" }}>⏳ {resta}s</div>
    </>
  );
};
const Pausa: React.FC = () => {
  const { t } = useT();
  if (!emTR(t, PAUSE)) return null;
  return (
    <AbsoluteFill style={{ background: "rgba(0,0,0,.28)", alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", gap: 60, transform: `scale(${Math.min(1, (t - PAUSE[0]) / 0.12)})` }}>
        {[0, 1].map((i) => <div key={i} style={{ width: 110, height: 330, background: "#ffffff", border: `10px solid ${COR.linha}`, borderRadius: 24 }} />)}
      </div>
    </AbsoluteFill>
  );
};
const Fita: React.FC = () => {
  const { t } = useT();
  const tr: [number, number] | null = emTR(t, REBOBINA) ? REBOBINA : t >= RECOMECA && t < LOOP0 ? [RECOMECA, LOOP0] : null;
  if (!tr) return null;
  const p = lin(t, tr[0], tr[1]);
  const f = Math.floor(t * 30);
  const forca = Math.min(1, Math.sin(p * PI) * 1.6);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 14 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: (i * 137 + f * 23) % 1920, height: 10 + (i % 3) * 14,
        background: i % 2 ? "rgba(255,255,255,.55)" : "rgba(120,60,255,.35)", transform: `translateX(${((i * 53 + f * 17) % 80) - 40}px)`, opacity: forca }} />)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", fontSize: 230, opacity: forca }}>⏪</div>
    </AbsoluteFill>
  );
};

const EST: { t0: number; t1: number; txt: string; sub?: string; cor?: string; corTxt?: string; tam?: number }[] = [
  { t0: W(0, "35"), t1: W(1, "lá"), txt: "35s", sub: "⏳ e acabou", tam: 220, cor: COR.vermelho, corTxt: "#ffffff" },
  { t0: CAIU - 0.05, t1: CAIU + 0.9, txt: "POF!", sub: "🤕 legenda", tam: 200, cor: COR.amarelo, corTxt: COR.vermelho },
  { t0: W(3, "moderadora") - 0.05, t1: S[4], txt: "MODERADORA", sub: "👑🛡️", tam: 110, cor: "#ff5fa2", corTxt: "#ffffff" },
  { t0: W(5, "dez") - 0.05, t1: W(5, "você"), txt: "-10s", tam: 220, cor: "#7b4bd6", corTxt: "#ffffff" },
  { t0: W(6, "2x") - 0.05, t1: W(6, "você"), txt: "2x", sub: "⏩⏩", tam: 260, cor: "#4fd8ff" },
  { t0: W(7, "saída") - 0.05, t1: W(7, "se"), txt: "A SAÍDA!", sub: "👉 👍", tam: 150, cor: COR.verde, corTxt: "#ffffff" },
  { t0: W(8, "três") - 0.05, t1: W(8, "você"), txt: "3", tam: 280, cor: COR.amarelo },
  { t0: W(8, "dois") - 0.05, t1: W(8, "um") - 0.05, txt: "2", tam: 280, cor: "#ff8a3d" },
  { t0: W(8, "um") - 0.05, t1: S[9], txt: "1", tam: 280, cor: COR.vermelho, corTxt: "#ffffff" },
  { t0: S[9], t1: RECOMECA - 0.1, txt: "0 👍", sub: "ninguém curtiu", tam: 200, cor: "#26262e", corTxt: COR.amarelo },
];
const emEst = (x: number) => EST.some((b) => x >= b.t0 - 0.2 && x < b.t1) || emTR(x, PAUSE);
const CHAVES = chavesAuto(F).filter((c) => c.txt.length > 1 && !emEst(c.t)).map((c) => ({ ...c, dur: 1.3 }));

const SONS: { t: number; s: string; v: number }[] = [
  { t: 0.05, s: "risco", v: 0.3 }, { t: W(0, "preso"), s: "grave", v: 0.45 }, { t: W(0, "35"), s: "contagem", v: 0.35 }, { t: W(1, "recomeça"), s: "erro", v: 0.35 },
  { t: W(2, "fugir"), s: "whoosh", v: 0.35 }, { t: CAIU, s: "impacto", v: 0.55 }, { t: W(3, "mãe"), s: "aura", v: 0.4 }, { t: W(3, "moderadora"), s: "martelo", v: 0.45 },
  { t: PAUSE[0], s: "pop", v: 0.55 }, { t: REBOBINA[0], s: "whoosh", v: 0.5 }, { t: W(6, "2x"), s: "plim", v: 0.45 }, { t: W(6, "comeu"), s: "tecla", v: 0.35 },
  { t: W(7, "saída"), s: "plim", v: 0.5 }, { t: W(8, "três"), s: "contagem", v: 0.4 }, { t: W(8, "dois"), s: "contagem", v: 0.4 }, { t: W(8, "um"), s: "contagem", v: 0.45 },
  { t: W(8, "pulou"), s: "whoosh", v: 0.45 }, { t: S[9], s: "impacto", v: 0.5 }, { t: W(9, "tempo"), s: "erro", v: 0.4 }, { t: RECOMECA, s: "whoosh", v: 0.5 }, { t: LOOP0, s: "risco", v: 0.35 },
];

const CAPA_T1 = 2.6;
export const ImaginaSoPresoNoShort3D: React.FC = () => {
  const { t } = useT();
  const loop = t >= LOOP0;
  const e = estado(t);
  const k = loop ? 0 : cenaDe(t);
  const capa = t < CAPA_T1 || loop;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #7b4bd6 0%, #c3a6ff 75%)" }}>
      {e.palco && <Raios2D cor1="#ff5fa2" cor2="#ff8fc4" cy={40} />}
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      {!loop && <>
        <Velocidade2D t0={DOISX[0]} t1={DOISX[1]} />
        <Velocidade2D t0={W(8, "pulou") - 0.2} t1={S[9]} cx={70} cy={40} />
      </>}
      <Marca3D />
      <Barrinha />
      <Botoes />
      {capa && <CapaTitulo t1={CAPA_T1} loop0={LOOP0} top={300} linhas={[{ txt: "E SE VOCÊ FICASSE", tam: 76 }, { txt: "PRESO NESTE", tam: 120, cor: COR.amarelo }, { txt: "SHORT? ⏳", tam: 150, cor: COR.amarelo }]} />}
      {!loop && EST.map((b, i) => <Estouro2D key={i} t0={b.t0} t1={b.t1} txt={b.txt} sub={b.sub} cor={b.cor} corTxt={b.corTxt} tam={b.tam} y={300} />)}
      <Pausa />
      <Fita />
      {!loop && <Chave3D chaves={CHAVES} y={1180} tam={150} />}
      {!loop && <Legenda3D fala={F} fim={LOOP0} top={1480} escala={0.72} />}
      <Flash picos={[CAIU, PAUSE[0], W(8, "um"), RECOMECA]} />
      {k === 9 && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(90,40,200,0) 35%, rgba(70,20,160,.5) 100%)" }} />}

      {tl.cenas.map((c, i) => (
        <Sequence key={i} from={Math.round(S[i] * 30)} layout="none"><Audio src={staticFile(PASTA + c.audio)} playbackRate={F.vel} /></Sequence>
      ))}
      <Sequence from={10} layout="none"><Audio src={staticFile("sfx/musica.wav")} volume={0.12} loop /></Sequence>
      {SONS.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.t * 30))} layout="none"><Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.v} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
void exprSeq; void falaBoca;

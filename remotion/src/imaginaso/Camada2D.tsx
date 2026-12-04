import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { COR, mola, useT } from "./Bloco";

// Camada 2D dos vídeos 3D do Imagina Só: fala acelerada, legenda grande em blocos,
// faixas, balões, números subindo e flash.

type TimelineFala = { cenas: { dur: number; palavras: { w: string; t: number }[] }[] };
export type Palavra = { w: string; t: number; k: number };

/** tempo mínimo (s) que um bloco de legenda fica na tela antes de trocar */
export const LEGENDA_MIN = 1.0;

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w]/g, "").toLowerCase();

/** Reposiciona a narração com velocidade `vel`, começando em `inicio` (s).
 *  S[k] = início da cena k; W(k, palavra, n) = instante da n-ésima ocorrência da palavra na cena k. */
export const montarFala = (tl: TimelineFala, { vel = 1.15, inicio = 0.35 } = {}) => {
  const S: number[] = [];
  let acc = inicio;
  tl.cenas.forEach((c) => { S.push(acc); acc += c.dur / vel; });
  const palavras: Palavra[] = tl.cenas.flatMap((c, k) => c.palavras.map((p) => ({ w: p.w, t: S[k] + p.t / vel, k })));
  const W = (k: number, w: string, n = 0) => {
    let c = 0;
    for (const p of tl.cenas[k].palavras) if (norm(p.w) === norm(w) && c++ === n) return S[k] + p.t / vel;
    throw new Error(`palavra "${w}" (#${n}) não está na cena ${k}`);
  };
  // blocos de legenda = frases curtas (até 6 palavras / 26 letras, 2 linhas), quebrando em
  // pontuação e troca de cena; bloco com menos de LEGENDA_MIN s na tela é juntado ao seguinte.
  // (antes eram 1–3 palavras e trocavam a cada ~0,6 s — rápido demais para ler)
  const tam = (ids: number[]) => ids.map((j) => palavras[j].w).join(" ").length;
  const brutos: number[][] = [];
  let atual: number[] = [];
  palavras.forEach((p, i) => {
    if (atual.length && tam([...atual, i]) > 26) {
      brutos.push(atual);
      atual = [];
    }
    atual.push(i);
    const prox = palavras[i + 1];
    const fimFrase = /[.:;?!]$/.test(p.w) || (/,$/.test(p.w) && tam(atual) >= 12);
    if (fimFrase || atual.length >= 6 || !prox || prox.k !== p.k) {
      brutos.push(atual);
      atual = [];
    }
  });
  const inicioDe = (b: number[]) => palavras[b[0]].t;
  const blocos: number[][] = [];
  brutos.forEach((b, n) => {
    const ult = blocos[blocos.length - 1];
    if (ult) {
      const dur = inicioDe(b) - inicioDe(ult);
      const mesmaCena = palavras[ult[0]].k === palavras[b[0]].k;
      if (dur < LEGENDA_MIN && mesmaCena && tam([...ult, ...b]) <= 32) {
        blocos[blocos.length - 1] = [...ult, ...b];
        return;
      }
    }
    blocos.push(b);
    void n;
  });
  return { S, W, vel, palavras, blocos, fim: acc };
};
export type Fala = ReturnType<typeof montarFala>;

const contorno = (px: number) => ({ WebkitTextStroke: `${px}px ${COR.linha}`, paintOrder: "stroke fill" as const });

// ── Palavra-chave gigante (modelo Skylox, 04/12/2026) ────────────────────
// 1–2 palavras enormes e coloridas no meio da tela, trocando a cada ideia. A legenda de leitura (Legenda3D,
// use `escala={0.72}`) continua embaixo para quem assiste sem som.

export type Chave = { t: number; txt: string; cor?: string; dur?: number };
export const CORES_CHAVE = ["#ff5fa2", "#5ad35a", "#ffd23f", "#4fd8ff", "#ff8a3d"];

const PARADAS = new Set(["voce", "sua", "seu", "suas", "seus", "que", "pra", "para", "com", "uma", "um", "mas", "ela", "ele",
  "isso", "esse", "essa", "nao", "tem", "tudo", "todo", "toda", "quando", "depois", "entao", "porque", "mais", "muito", "dos", "das", "nos", "nas"]);

/** Uma palavra-chave por bloco de legenda: número se houver, senão a palavra mais longa que não seja de ligação. */
export const chavesAuto = (fala: Fala): Chave[] =>
  fala.blocos.map((b, i) => {
    const ws = b.map((j) => fala.palavras[j]);
    const limpa = (w: string) => w.replace(/[.,:;!?…"]/g, "");
    const num = ws.find((p) => /\d/.test(p.w));
    const melhor = num ?? [...ws].filter((p) => !PARADAS.has(norm(p.w)) && norm(p.w).length >= 3)
      .sort((a, c) => limpa(c.w).length - limpa(a.w).length)[0] ?? ws[0];
    return { t: melhor.t, txt: limpa(melhor.w).toUpperCase(), cor: CORES_CHAVE[i % CORES_CHAVE.length] };
  });

export const Chave3D: React.FC<{ chaves: Chave[]; y?: number; tam?: number }> = ({ chaves, y = 700, tam = 200 }) => {
  const { t, fps } = useT();
  let i = -1;
  chaves.forEach((c, k) => { if (t >= c.t - 0.04) i = k; });
  if (i < 0) return null;
  const c = chaves[i];
  const fim = c.dur != null ? c.t + c.dur : (chaves[i + 1]?.t ?? c.t + 1.4);
  if (t > fim) return null;
  const s = mola(t, c.t - 0.04, fps, 9, 320);
  const sai = interpolate(t, [fim - 0.12, fim], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const longo = c.txt.length > 8;
  return (
    <div style={{ position: "absolute", left: 20, right: 20, top: y, textAlign: "center", opacity: sai,
      transform: `scale(${0.4 + 0.6 * s}) rotate(${(i % 2 ? 1 : -1) * 3}deg)`, fontFamily: "Poppins", fontWeight: 900,
      fontSize: longo ? tam * 0.72 : tam, lineHeight: 1, color: c.cor ?? CORES_CHAVE[i % CORES_CHAVE.length], whiteSpace: "nowrap",
      textShadow: `0 14px 0 ${COR.linha}`, ...contorno(26) }}>{c.txt}</div>
  );
};

export const Legenda3D: React.FC<{ fala: Fala; fim: number; top?: number; escala?: number }> = ({ fala, fim, top = 1290, escala = 1 }) => {
  const { t } = useT();
  const { palavras, blocos } = fala;
  let atual = -1;
  blocos.forEach((b, i) => { if (t >= palavras[b[0]].t - 0.05) atual = i; });
  if (atual < 0) return null;
  const b = blocos[atual];
  const ate = atual + 1 < blocos.length ? palavras[blocos[atual + 1][0]].t : fim;
  if (t > ate + 0.3 && atual + 1 < blocos.length) return null;
  const ultima = palavras[b[b.length - 1]];
  if (t > ultima.t + 1.2) return null;
  const pop = mola(t, palavras[b[0]].t - 0.05, 30, 12, 260);
  const letras = b.map((i) => palavras[i].w).join(" ").length;
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top, textAlign: "center", transform: `scale(${0.85 + 0.15 * Math.min(1, pop)}) rotate(${(atual % 2 ? 1 : -1) * 1.5}deg)`,
      fontFamily: "Poppins", fontWeight: 900, fontSize: (letras > 18 ? 86 : letras > 11 ? 100 : 124) * escala, lineHeight: 1.12, textTransform: "uppercase", wordSpacing: "0.12em", ...contorno(20 * escala) }}>
      {b.map((i) => (
        <React.Fragment key={i}>
          <span style={{ color: t >= palavras[i].t ? COR.amarelo : "#ffffff" }}>{palavras[i].w.replace(/[.,:;!]/g, "")}</span>{" "}
        </React.Fragment>
      ))}
    </div>
  );
};

export type Banner = { t0: number; t1: number; txt: string; y: number; tam: number; cor?: string };

export const Faixa3D: React.FC<Banner> = ({ t0, t1, txt, y, tam, cor = COR.amarelo }) => {
  const { t, fps } = useT();
  if (t < t0 || t > t1) return null;
  const s = mola(t, t0, fps, 8, 220);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", transform: `scale(${0.3 + 0.7 * s}) rotate(-4deg)`,
      fontFamily: "Poppins", fontWeight: 900, fontSize: tam, color: cor, lineHeight: 1, whiteSpace: "nowrap", textShadow: `0 12px 0 ${COR.roxo}`, ...contorno(18) }}>{txt}</div>
  );
};

/** Balão de fala com texto digitado (`letra` = segundos por letra; 0 = tudo de uma vez). */
export const Balao3D: React.FC<{ t0: number; t1: number; txt: string; x: number; y: number; tam?: number; letra?: number }> = ({ t0, t1, txt, x, y, tam = 64, letra = 0 }) => {
  const { t, fps } = useT();
  if (t < t0 || t > t1) return null;
  const s = mola(t, t0, fps, 10, 240);
  const n = letra > 0 ? Math.min(txt.length, Math.floor((t - t0) / letra) + 1) : txt.length;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, 0) scale(${s})`, transformOrigin: "50% 100%" }}>
      <div style={{ background: "#ffffff", border: `8px solid ${COR.linha}`, borderRadius: 36, padding: "20px 34px", fontFamily: "Poppins", fontWeight: 900,
        fontSize: tam, color: COR.linha, whiteSpace: "nowrap", boxShadow: "0 12px 0 rgba(0,0,0,.25)" }}>
        {txt.slice(0, n)}<span style={{ opacity: 0 }}>{txt.slice(n)}</span>
      </div>
      <div style={{ position: "absolute", left: "50%", bottom: -34, width: 0, height: 0, borderLeft: "26px solid transparent", borderRight: "26px solid transparent",
        borderTop: `40px solid ${COR.linha}`, transform: "translateX(-50%)" }} />
    </div>
  );
};

/** Número/texto que sobe e some (+100 HP). */
export const Sobe3D: React.FC<{ t0: number; txt: string; x: number; y: number; cor?: string; tam?: number }> = ({ t0, txt, x, y, cor = COR.amarelo, tam = 96 }) => {
  const { t } = useT();
  const d = t - t0;
  if (d < 0 || d > 1.6) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y - d * 160, transform: `translateX(-50%) scale(${Math.min(1, d * 6)})`, opacity: d > 1.1 ? 1 - (d - 1.1) / 0.5 : 1,
      fontFamily: "Poppins", fontWeight: 900, fontSize: tam, color: cor, whiteSpace: "nowrap", ...contorno(16) }}>{txt}</div>
  );
};

/** Clarão branco nos instantes `picos`. */
export const Flash: React.FC<{ picos: number[] }> = ({ picos }) => {
  const { t } = useT();
  const o = Math.max(0, ...picos.map((p) => interpolate(t, [p - 0.02, p, p + 0.2], [0, 0.9, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  return <AbsoluteFill style={{ background: "#ffffff", opacity: o, pointerEvents: "none" }} />;
};

export const Marca3D: React.FC = () => (
  <div style={{ position: "absolute", left: 30, top: 54, background: "#241c46", border: "6px solid #1b1530", borderRadius: 22, padding: "10px 22px",
    fontFamily: "Poppins", fontWeight: 900, fontSize: 34, color: COR.amarelo, boxShadow: "0 8px 0 rgba(0,0,0,.25)" }}>💭 IMAGINA SÓ</div>
);

import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tl from "../../public/videos/la-em-casa-ep01-a-mae-admin-mx36uau2/timeline.json";
import { COR, mola, useT } from "../imaginaso/Bloco";
import { Brilhos, Camera, Caixa, Chinelo3D, Controle3D, Mundo3D, tremor } from "../imaginaso/Bloco3D";
import { Churrasqueira3D, Espeto3D, Explosao3D, CadeiraBalanco3D, Pave3D, Poof3D, Sofa3D, TVJogo3D } from "../imaginaso/Objetos3D";
import { Anel3D } from "../imaginaso/Cenarios3D";
import { Balao3D, Faixa3D, Flash, montarFala, type Banner } from "../imaginaso/Camada2D";
import { Vertical, useVertical, Atores, type Ator, Cozinha3D, Jogo3D, Legenda169, MESA_Q, Monitor3D, PORTA_Q, Quarto3D, SENT, SOFA, Sala3D, Selo, TV_SALA, cartao, passo, type V3 } from "./Kit";

// LÁ EM CASA — EP01 "A Mãe Admin" (16:9, ~2:35). Cada cena da timeline é uma fala (quem fala em `quem`).
// Termina com o chinelo vindo na câmera e volta em loop para o Davi no sofá.

const PASTA = "videos/la-em-casa-ep01-a-mae-admin-mx36uau2/";
const F = montarFala(tl, { vel: 1.0, inicio: 0.3 });
const { S, W } = F;
const C = tl.cenas;
const PI = Math.PI;
const FIM = (k: number) => S[k] + C[k].fala;
const QUEM = C.map((c) => c.quem);

const IMPACTO = FIM(2) + 1.7;           // chinelo acerta o controle
const COROA_VAI = FIM(9) + 0.1;         // coroa voa do Davi para a mãe
const FUMACA = W(11, "Calma") - 0.5;     // a fumaça sobe e ENTÃO ele diz "calma que eu resolvo"
const GRILO = FIM(21) + 0.15;
const FOGO = GRILO + 1.5;                  // a picanha pega fogo no silêncio, antes do "calma que eu resolvo"
const BOMDIA = S[27];
const KO = W(32, "menino!") + 0.1;
const SAEM = FIM(33) + 0.1;
const CARTAZ = FIM(34) + 0.1;
const RISADA = S[37];
const POOF = FIM(38) + 0.05;
const CHINELO_FIM = FIM(39) + 0.25;
const LOOP0 = FIM(39) + 1.35;
export const EP01_DUR = LOOP0 + 0.05;

const ease = Easing.out(Easing.cubic);
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const prog = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
const lin = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);
type Plano = { pos: V3; alvo: V3; fov?: number };
const lerpPlano = (a: Plano, b: Plano, q: number): Plano => ({ pos: lerp3(a.pos, b.pos, q), alvo: lerp3(a.alvo, b.alvo, q), fov: (a.fov ?? 50) + ((b.fov ?? 50) - (a.fov ?? 50)) * q });

type Local = "sala" | "quarto" | "cozinha" | "quintal" | "jogo" | "deserto";
type Estado = { local: Local; cam: Plano; atores: Ator[]; objs?: React.ReactNode; parado?: boolean };

// posições fixas
const DAVI_SOFA: V3 = [0.5, 0.02, -2.15];
const DAVI_SOFA_ROT = 0.55;
const MAO_DAVI: V3 = [DAVI_SOFA[0] + Math.sin(DAVI_SOFA_ROT) * 1.0, 1.25, DAVI_SOFA[2] + Math.cos(DAVI_SOFA_ROT) * 1.0];
const DAVI_Q: V3 = [-0.4, 0, -1.6];
const MAE_Q: V3 = [3.4, 0, -1.2];
const MONITOR: V3 = [MESA_Q[0] + 0.2, 1.23, MESA_Q[2] - 0.1];
const GRELHA: V3 = [3.2, 0, -3.4];
const PAI_Q: V3 = [2.0, 0, -1.6];
const TIO_Q: V3 = [-1.0, 0, -1.4];
const CADEIRA: V3 = [-5.6, 0, -1.2];

const jogando = (t: number) => ({ bracoE: [-1.25 + Math.sin(t * 11) * 0.06, -0.25] as [number, number], bracoD: [-1.25 - Math.sin(t * 13) * 0.06, 0.25] as [number, number] });
const controle = <Controle3D rot={[1.2, 0, 0]} pos={[-0.4, 0, 0.15]} esc={0.55} />;
const davi = (o: Partial<Ator> = {}): Ator => ({ quem: "davi", pos: DAVI_Q, rotY: 0.25, ...o });
const mae = (o: Partial<Ator> = {}): Ator => ({ quem: "mae", pos: MAE_Q, rotY: -0.5, ...o });
const bracosCruzados = { bracoE: [-1.3, 0.9] as [number, number], bracoD: [-1.3, -0.9] as [number, number] };
const apontando = { bracoD: [-1.6, 0.25] as [number, number] };
const bracosAbertos = { bracoE: [-0.3, -1.2] as [number, number], bracoD: [-0.3, 1.2] as [number, number] };
const bracosCima = { bracoE: [-2.9, -0.35] as [number, number], bracoD: [-2.9, 0.35] as [number, number] };

// jogadores figurantes
const N_FIG = 14;
const figs = (t: number, f: (i: number) => Partial<Ator>): Ator[] =>
  Array.from({ length: N_FIG }).map((_, i) => ({ quem: `fig${i}` as const, pos: [((i * 37) % 13) - 6.5, 0, -1 - ((i * 23) % 9)] as V3, rotY: Math.sin(i) * 0.4, ...passo(t + i, 6, 0.15), ...f(i) }));

const camSala: Plano = { pos: [-2.6, 4.4, 8.6], alvo: [0.8, 1.7, -1.4], fov: 48 };
const camQuarto: Plano = { pos: [0.8, 4.4, 8.8], alvo: [1.0, 1.9, -1.8], fov: 46 };
const camQuintal: Plano = { pos: [1.0, 4.6, 8.8], alvo: [1.0, 1.9, -2.4], fov: 48 };
const camJogo: Plano = { pos: [0, 4.2, 10.5], alvo: [0, 3.6, -4], fov: 56 };
const close = (p: V3, rotY: number, dist = 4.6, alt = 3.6): Plano => ({
  pos: [p[0] + Math.sin(rotY) * dist, alt, p[2] + Math.cos(rotY) * dist], alvo: [p[0], 2.3, p[2]], fov: 42,
});

const fumacaPreta = (t: number, t0: number, pos: V3, parado = false) => {
  const d = parado ? 2.2 : Math.max(0, t - t0);
  if (t < t0 && !parado) return null;
  return (
    <group position={pos}>
      {Array.from({ length: 14 }).map((_, i) => {
        const y = 1.8 + ((d * 1.3 + i * 0.37) % 5.5);
        const s = Math.min(1, d * 1.5) * (0.6 + (y - 1.8) * 0.35);
        return <Caixa key={i} p={[Math.sin(i * 2.3 + d) * (0.4 + y * 0.15), y, Math.cos(i * 1.7) * 0.6]} s={[s, s, s]} cor="#2b2b33" contorno={0} sombra={false}
          opacidade={0.9 * (1 - (y - 1.8) / 6)} />;
      })}
    </group>
  );
};
const chamas = (t: number, pos: V3, forca = 1) => (
  <group position={pos}>
    {Array.from({ length: 10 }).map((_, i) => {
      const y = 1.5 + ((t * 2.2 + i * 0.21) % 1.6) * forca;
      const s = (0.55 - (y - 1.5) * 0.25) * forca;
      return <Caixa key={i} p={[Math.sin(i * 1.9 + t * 6) * 0.6, y, Math.cos(i * 2.7) * 0.3]} s={[s, s, s]} cor={i % 3 ? "#ff8a1a" : "#ffd23f"} contorno={0}
        brilho="#ff6000" forca={0.9} sombra={false} />;
    })}
  </group>
);
const lagrimas = (t: number, base: V3) => (
  <group position={base}>
    {[-1, 1].map((l) => [0, 1, 2].map((i) => {
      const d = (t * 1.6 + i * 0.33) % 1;
      return <Caixa key={`${l}${i}`} p={[l * (0.3 + d * 0.5), 2.45 - d * 1.2, 0.55]} s={[0.1, 0.16, 0.1]} cor="#5fc8ff" contorno={0} sombra={false} />;
    }))}
  </group>
);

const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.02);
  const k = cenaDe(t);

  // ── ABERTURA ─────────────────────────────────────────────────────────────
  if (k <= 3) {
    const caiu = t >= IMPACTO;
    const voaControle = caiu ? Math.min(1, (t - IMPACTO) / 0.8) : 0;
    const d: Ator = {
      quem: "davi", pos: DAVI_SOFA, rotY: DAVI_SOFA_ROT, ...SENT,
      expr: k === 3 ? "sono" : caiu ? "medo" : "feliz",
      ...(caiu ? { bracoE: [-1.0, -0.3], bracoD: [-1.0, 0.3] } : jogando(t)),
      segura: caiu ? undefined : controle,
      cabeca: k === 1 ? [0, 0] : [0, 0],
    };
    const voando = k === 2 && t >= FIM(2) && !caiu;
    const q = lin(t, FIM(2), IMPACTO);
    const chineloPos = lerp3([-7.5, 2.6, -0.4], MAO_DAVI, q);
    const objs = (
      <>
        {voando && <Chinelo3D pos={chineloPos} rot={[q * 3, q * 9, 0.3]} esc={1.1} brilho={0.6} />}
        {caiu && k === 2 && <Chinelo3D pos={[MAO_DAVI[0] + 0.3, 0.1, MAO_DAVI[2] + 0.4]} rot={[0, 0.8, 0]} esc={1.1} />}
        {caiu && <Controle3D pos={[MAO_DAVI[0] + voaControle * 1.6, Math.max(0.2, 1.3 + voaControle * 2.2 - voaControle * voaControle * 3.3), MAO_DAVI[2] + voaControle * 1.2]} rot={[voaControle * 8, voaControle * 5, 0]} esc={0.55} />}
        {k === 3 && <Chinelo3D pos={[MAO_DAVI[0] + 0.3, 0.1, MAO_DAVI[2] + 0.4]} rot={[0, 0.8, 0]} esc={1.1} />}
        {caiu && <Brilhos t={t} pos={MAO_DAVI} raio={0.7} n={6} />}
      </>
    );
    let cam: Plano;
    if (k === 0) cam = lerpPlano(camSala, { pos: [-0.6, 3.6, 5.6], alvo: [0.6, 1.8, -1.8], fov: 46 }, prog(t, 0.3, FIM(0)));
    else if (k === 1) cam = { pos: [-0.6, 3.6, 5.6], alvo: [0.6, 1.8, -1.8], fov: 46 };
    else if (k === 2 && t < FIM(2)) cam = close(DAVI_SOFA, DAVI_SOFA_ROT, 4.2, 3.3);
    else if (k === 2 && !caiu) cam = { pos: lerp3([-3.0, 3.0, 6.0], [-0.6, 2.6, 4.6], q), alvo: lerp3(chineloPos, MAO_DAVI, 0.35), fov: 44 };
    else cam = { pos: [0.2, 3.3, 4.4], alvo: [0.6, 1.8, -1.6], fov: 44 };
    return { local: "sala", cam, atores: [d], objs };
  }

  // ── VINHETA ──────────────────────────────────────────────────────────────
  if (k === 4) {
    const q = prog(t, S[4], S[4] + 1.6);
    const corre = t < S[4] + 1.6 ? passo(t, 16, 0.8) : {};
    const choque = t >= S[4] + 1.6;
    const chega = (de: V3, ate: V3): V3 => lerp3(de, ate, q);
    return {
      local: "sala",
      cam: { pos: [0, 4.2, 9.2], alvo: [0, 1.9, -1.8], fov: 46 },
      atores: [
        { quem: "tio", pos: [0, 0.02, -2.3], rotY: 0, ...SENT, expr: "feliz", segura: <Pave3D pos={[0, 0, 0.3]} esc={0.4} />, bracoD: [-1.4, 0.2], bracoE: [-0.6, -0.2] },
        { quem: "davi", pos: chega([-9, 0, 0.6], [-2.6, 0, -0.4]), rotY: choque ? 0.6 : PI / 2, ...corre, expr: choque ? "medo" : "feliz" },
        { quem: "mae", pos: chega([-11, 0, 1.4], [-4.2, 0, 0.3]), rotY: choque ? 0.5 : PI / 2, ...corre, expr: choque ? "brava" : "feliz" },
        { quem: "pai", pos: chega([10, 0, 0.6], [2.8, 0, -0.4]), rotY: choque ? -0.6 : -PI / 2, ...corre, expr: choque ? "medo" : "feliz" },
        { quem: "avo", pos: chega([12, 0, 1.4], [4.5, 0, 0.3]), rotY: choque ? -0.5 : -PI / 2, ...corre, expr: "feliz" },
      ],
    };
  }

  // ── ATO 1: o quarto e a coroa ───────────────────────────────────────────
  if (k >= 5 && k <= 10) {
    const temCoroa = t < COROA_VAI;
    const q = lin(t, COROA_VAI, COROA_VAI + 1.0);
    const entra = prog(t, S[6] - 0.2, S[6] + 1.0);
    const maePos = k === 5 ? null : lerp3([PORTA_Q[0] - 0.6, 0, PORTA_Q[2]], MAE_Q, entra);
    const atores: Ator[] = [
      davi({
        coroa: temCoroa,
        expr: k === 9 && t > COROA_VAI + 0.6 ? "medo" : "feliz",
        ...(k === 5 ? bracosCima : k === 7 ? bracosAbertos : k === 9 ? apontando : {}),
        rotY: k === 5 ? 0.25 : 0.7,
      }),
    ];
    if (maePos) atores.push(mae({ pos: maePos, rotY: entra < 1 ? -PI / 2 : -0.7, ...(entra < 1 ? passo(t, 10, 0.5) : {}),
      coroa: !temCoroa && q >= 1, olhosBrilho: k === 10 ? 1 : 0, expr: k === 8 ? "feliz" : k === 10 ? "feliz" : "brava",
      ...(k === 6 ? bracosCruzados : k === 10 ? { bracoE: [-1.2, -0.6] as [number, number], bracoD: [-1.2, 0.6] as [number, number] } : {}) }));
    const de: V3 = [DAVI_Q[0], 3.35, DAVI_Q[2]];
    const ate: V3 = [MAE_Q[0], 3.35, MAE_Q[2]];
    const coroaPos: V3 = [de[0] + (ate[0] - de[0]) * q, de[1] + Math.sin(q * PI) * 2.2, de[2] + (ate[2] - de[2]) * q];
    const objs = (
      <>
        <Monitor3D t={t} pos={MONITOR} rotY={0.15} esc={0.9} />
        {!temCoroa && q < 1 && (
          <group position={coroaPos} rotation={[0, q * 10, 0]}>
            <Caixa s={[1.0, 0.3, 0.9]} cor={COR.amarelo} brilho="#ffb000" forca={0.5} contorno={0.04} />
            {[-0.38, 0, 0.38].map((x) => <Caixa key={x} p={[x, 0.28, 0]} s={[0.2, 0.3, 0.2]} cor={COR.amarelo} brilho="#ffb000" forca={0.5} contorno={0.035} />)}
          </group>
        )}
        {!temCoroa && q < 1 && <Brilhos t={t} pos={coroaPos} raio={0.8} n={6} />}
        {k === 10 && <Brilhos t={t} pos={[MAE_Q[0], 3.4, MAE_Q[2]]} raio={1.0} n={8} />}
      </>
    );
    let cam: Plano = camQuarto;
    if (k === 5) cam = lerpPlano({ pos: [-0.2, 3.8, 6.4], alvo: [0.2, 2.2, -1.8], fov: 46 }, camQuarto, prog(t, S[5], S[6]));
    if (k === 7) cam = close(DAVI_Q, 0.4, 4.8, 3.5);
    if (k === 8) cam = close(MAE_Q, -0.5, 4.8, 3.5);
    if (k === 9) cam = t < COROA_VAI ? close(DAVI_Q, 0.4, 5.0, 3.5) : { pos: [1.4, 4.6, 7.4], alvo: [1.4, 2.6, -1.4], fov: 46 };
    if (k === 10) cam = lerpPlano(close(MAE_Q, -0.5, 5.0, 3.6), close(MAE_Q, -0.5, 3.4, 3.2), prog(t, S[10], FIM(10)));
    return { local: "quarto", cam, atores, objs };
  }

  // ── B-plot: o churrasco do Seu Jorge ───────────────────────────────────
  if (k === 11) {
    const fum = t >= FUMACA;
    return {
      local: "quintal",
      cam: fum ? { pos: [1.8, 5.6, 10.5], alvo: [2.4, 3.2, -2.6], fov: 50 } : lerpPlano(camQuintal, close(PAI_Q, -0.2, 5.0, 3.6), prog(t, S[11], FIM(11))),
      atores: [{ quem: "pai", pos: PAI_Q, rotY: fum ? 0.2 : -0.2, expr: fum ? "medo" : "feliz", segura: <Espeto3D pos={[0, 0.6, 0.2]} esc={1.2} />, bracoD: fum ? [-2.6, 0.4] : [-1.5, 0.3] }],
      objs: fumacaPreta(t, FUMACA, GRELHA),
    };
  }

  // ── ATO 2: as regras ────────────────────────────────────────────────────
  const maeGigante = (o: Partial<Ator> = {}): Ator => ({ quem: "mae", pos: [0, 0, -12], esc: 2.8, coroa: true, expr: "brava", ...apontando, ...o });
  if (k === 12 || k === 14) {
    const fechou = k === 14 && t >= W(14, "dez") ;
    return {
      local: "jogo",
      cam: lerpPlano(camJogo, { pos: [0, 3.4, 8.5], alvo: [0, 4.4, -6], fov: 56 }, prog(t, S[k], FIM(k))),
      atores: [maeGigante(), ...figs(t, (i) => ({ rotY: PI + Math.sin(i) * 0.3, expr: fechou ? "sono" : "medo", cabeca: [-0.35, 0] }))],
    };
  }
  if (k === 13) {
    return { local: "quarto", cam: close(DAVI_Q, 0.6, 4.4, 3.4), atores: [davi({ expr: "brava", ...bracosCima, rotY: 0.6, pos: [DAVI_Q[0], Math.abs(Math.sin(t * 9)) * 0.15, DAVI_Q[2]] })],
      objs: <Monitor3D t={t} pos={MONITOR} rotY={0.15} esc={0.9} /> };
  }
  if (k >= 15 && k <= 17) {
    // a fila de jogadores lavando a louça de verdade
    const chega = prog(t, S[15] + 0.3, S[15] + 3.0);
    const fila = Array.from({ length: 10 }).map((_, i): Ator => {
      const alvo: V3 = i < 2 ? [i === 0 ? -2.2 : 2.2, 0, -2.6] : [4.4 + (i - 2) * 0.9, 0, -0.6 + (i - 2) * 0.55];
      const pos = lerp3([alvo[0] + 9, 0, alvo[2] + 2], alvo, chega);
      const lavando = i < 2 && chega >= 1;
      return { quem: `fig${i}` as const, pos, rotY: i < 2 ? PI : -PI / 2 - 0.3, avental: true,
        ...(chega < 1 ? passo(t + i, 10, 0.5) : {}), expr: "sono",
        ...(lavando ? { bracoE: [-1.2 + Math.sin(t * 9 + i) * 0.3, -0.2] as [number, number], bracoD: [-1.2 - Math.sin(t * 9 + i) * 0.3, 0.2] as [number, number] } : {}) };
    });
    const camK: Plano = k === 15 ? { pos: [4.2, 5.2, 9.6], alvo: [1.6, 1.6, -1.6], fov: 50 }
      : k === 16 ? { pos: [-1.6, 3.8, 6.2], alvo: [-4.4, 2.0, 0.2], fov: 46 } : { pos: [-7.6, 3.6, 4.8], alvo: [-5.6, 2.2, -0.4], fov: 40 };
    return {
      local: "cozinha", cam: camK,
      atores: [...fila, { quem: "davi", pos: [-4.2, 0, 0.6], rotY: 0.5, expr: "medo", ...(k === 16 ? bracosCima : {}) },
        { quem: "mae", pos: [-5.6, 0, -0.4], rotY: 0.6, coroa: true, expr: "feliz", ...bracosCruzados }],
    };
  }
  if (k === 18) {
    return {
      local: "deserto",
      cam: lerpPlano(camJogo, { pos: [2, 3.2, 7.5], alvo: [0, 2.6, -4], fov: 52 }, prog(t, S[18], FIM(18))),
      atores: [maeGigante({ casaco: true, expr: "feliz", bracoE: [-1.3, 0.9], bracoD: [-1.3, -0.9] }),
        ...figs(t, (i) => ({ casaco: true, pele: "#ff9f80", expr: "sono", cabeca: [0.25, Math.sin(t * 2 + i) * 0.2] }))],
      objs: <>{Array.from({ length: 16 }).map((_, i) => {
        const d = (t * 1.4 + i * 0.29) % 1;
        const p = [((i * 37) % 13) - 6.5, 0, -1 - ((i * 23) % 9)];
        return <Caixa key={i} p={[p[0] + 0.35, 2.3 - d * 0.9, p[2] + 0.45]} s={[0.08, 0.13, 0.08]} cor="#5fc8ff" contorno={0} sombra={false} />;
      })}</>,
    };
  }

  // quintal: tio chega
  if (k >= 19 && k <= 22) {
    const entra = prog(t, S[19] - 0.1, S[19] + 1.8);
    const tioPos = lerp3([0, 0, -6.6], TIO_Q, entra);
    const silencio = t >= GRILO && k === 21;
    const fogo = (k === 21 || k === 22) && t >= FOGO;
    const camK: Plano = k === 19 ? lerpPlano({ pos: [0, 4.2, 4.0], alvo: [0, 2.2, -5.0], fov: 46 }, camQuintal, prog(t, S[19] + 1.2, S[20]))
      : k === 20 ? close(PAI_Q, -0.4, 4.6, 3.4) : k === 21 && !silencio ? close(TIO_Q, 0.4, 4.6, 3.4)
      : k === 21 && !fogo ? lerpPlano(camQuintal, { pos: [0.6, 3.6, 6.4], alvo: [0.5, 2.2, -1.6], fov: 46 }, prog(t, GRILO, S[22]))
      : fogo ? { pos: [2.8, 4.8, 7.0], alvo: [2.6, 2.4, -2.6], fov: 48 } : close(PAI_Q, -0.3, 4.6, 3.4);
    return {
      local: "quintal", cam: camK,
      atores: [
        { quem: "pai", pos: PAI_Q, rotY: -0.4, expr: fogo ? "medo" : silencio ? "sono" : "feliz", segura: <Espeto3D pos={[0, 0.6, 0.2]} esc={1.2} />,
          bracoD: fogo ? [-2.7, 0.5] : [-1.5, 0.3], ...(fogo ? { bracoE: [-2.7, -0.5] as [number, number] } : {}) },
        { quem: "tio", pos: tioPos, rotY: entra < 1 ? 0 : 0.5, ...(entra < 1 ? passo(t, 10, 0.5) : {}),
          expr: "feliz", ...(k === 21 ? bracosAbertos : k === 19 ? { bracoD: [-2.6, 0.4] as [number, number] } : {}) },
      ],
      objs: <>{fogo && chamas(t, [GRELHA[0], 0, GRELHA[2]], 1.0 + prog(t, FOGO, FOGO + 0.4) * 0.6)}{fogo && <Explosao3D t={t} t0={FOGO} pos={[GRELHA[0], 1.6, GRELHA[2]]} esc={0.8} />}</>,
    };
  }

  // Davi corre até a vó na sala
  if (k === 23 || k === 24) {
    const q = prog(t, S[23], S[23] + 1.4);
    return {
      local: "sala",
      cam: k === 23 ? lerpPlano({ pos: [-1.0, 4.2, 8.0], alvo: [-1.5, 1.9, -0.8], fov: 46 }, { pos: [-3.4, 4.0, 6.0], alvo: [-4.6, 1.9, -0.8], fov: 44 }, q) : close(CADEIRA, 0.3, 4.8, 3.6),
      atores: [
        { quem: "avo", pos: [CADEIRA[0], 0.22, CADEIRA[2] + 0.1], rotY: 0.35, rot: [Math.sin(t * 2) * 0.08, 0, 0], ...SENT, expr: "feliz", bracoE: [-0.5, -0.25], bracoD: k === 24 ? [-1.8, 0.6] : [-0.5, 0.25] },
        { quem: "davi", pos: lerp3([3, 0, 0.8], [CADEIRA[0] + 2.0, 0, CADEIRA[2] + 1.2], q), rotY: q < 1 ? -PI / 2 : -0.9, ...(q < 1 ? passo(t, 16, 0.8) : {}), expr: "medo",
          ...(k === 23 ? bracosCima : {}) },
      ],
      objs: <group position={CADEIRA} rotation={[Math.sin(t * 2) * 0.08, 0.35, 0]}><CadeiraBalanco3D /></group>,
    };
  }

  // ── ATO 3: a vó no computador ───────────────────────────────────────────
  if (k >= 25 && k <= 27) {
    const avoPos: V3 = [MESA_Q[0] - 1.6, 0, MESA_Q[2] + 1.6];
    return {
      local: "quarto",
      cam: k === 27 ? lerpPlano(close(avoPos, 0.5, 5.0, 3.6), close(avoPos, 0.5, 3.6, 3.2), prog(t, S[27], FIM(27))) : { pos: [0.4, 4.2, 7.6], alvo: [0.4, 2.0, -1.8], fov: 46 },
      atores: [
        { quem: "avo", pos: avoPos, rotY: 0.5, expr: "feliz", ...(k === 26 ? { bracoD: [-1.3, -0.4] as [number, number] } : k === 27 ? bracosAbertos : { bracoD: [-1.9, 0.4] as [number, number] }) },
        davi({ pos: [-2.4, 0, -1.0], rotY: 0.7, expr: k === 27 ? "medo" : "feliz", ...(k === 26 ? apontando : {}) }),
      ],
      objs: <Monitor3D t={t} pos={MONITOR} rotY={-0.25} esc={0.9} />,
    };
  }
  // tudo trava (até a fumaça do churrasco)
  if (k === 28) {
    if (t < FIM(28) - 0.2) {
      return {
        local: "jogo", parado: true,
        cam: { pos: [0, 4.2, 9.5], alvo: [0, 2.4, -4], fov: 54 },
        atores: figs(0, (i) => ({ gelo: true, expr: "medo", bracoE: [-2.0 - (i % 3) * 0.3, -0.4], bracoD: [-1.0, 0.6], pernaE: (i % 2) * 0.6 - 0.3, pernaD: -(i % 2) * 0.6 + 0.3 })),
      };
    }
    return {
      local: "quintal", parado: true,
      cam: { pos: [1.8, 5.2, 9.8], alvo: [2.4, 3.0, -2.6], fov: 50 },
      atores: [{ quem: "pai", pos: PAI_Q, rotY: 0.2, gelo: true, expr: "medo", segura: <Espeto3D pos={[0, 0.6, 0.2]} esc={1.2} />, bracoD: [-2.6, 0.4] }],
      objs: fumacaPreta(t, 0, GRELHA, true),
    };
  }
  // confronto mãe × vó na arena do jogo
  if (k >= 29 && k <= 32) {
    const voa = prog(t, KO, KO + 0.9);
    const maeP: V3 = [-3.2 - voa * 9, voa * 4 * (1 - voa) * 3, 0.4];
    const camK: Plano = k === 29 ? close([-3.2, 0, 0.4], 1.0, 5.4, 3.6) : k === 30 ? close([3.2, 0, 0.4], -1.0, 5.4, 3.6)
      : k === 31 ? close([-3.2, 0, 0.4], 1.0, 5.0, 3.6) : t < KO ? lerpPlano(close([3.2, 0, 0.4], -1.0, 5.4, 3.6), close([3.2, 0, 0.4], -1.0, 3.8, 3.2), prog(t, S[32], KO))
      : { pos: [0, 4.6, 10.5], alvo: [-2, 2.6, 0], fov: 54 };
    return {
      local: "jogo",
      cam: camK,
      atores: [
        { quem: "mae", pos: maeP, rotY: PI / 2 - 0.4, rot: [0, 0, voa * 6], coroa: voa < 0.2, expr: voa > 0 ? "medo" : "brava",
          segura: voa > 0 ? undefined : <Chinelo3D pos={[0, 0, 0.2]} rot={[1.4, 0, 0]} esc={0.9} brilho={0.5} />, bracoD: [-2.4 + Math.sin(t * 4) * 0.2, 0.3] },
        { quem: "avo", pos: [3.2, 0.22, 0.5], rotY: -PI / 2 + 0.4, rot: [Math.sin(t * 2.4) * 0.08, 0, 0], ...SENT, expr: k === 32 ? "brava" : "feliz",
          bracoE: [-0.5, -0.25], bracoD: k === 32 ? [-2.0, 0.5] : [-0.5, 0.25] },
        ...figs(t, (i) => ({ pos: [Math.cos(i / N_FIG * PI * 1.1 + PI * 0.95) * 9, 0, -3.5 + Math.sin(i / N_FIG * PI * 1.1 + PI * 0.95) * 4.5] as V3, rotY: 0, expr: "feliz",
          ...(t >= KO ? bracosCima : {}) })),
      ],
      objs: (
        <>
          <group position={[3.2, 0, 0.5]} rotation={[Math.sin(t * 2.4) * 0.08, -PI / 2 + 0.4, 0]}><CadeiraBalanco3D /></group>
          <Anel3D t={t} t0={KO - 0.05} pos={[3.2, 2.2, 0.4]} dur={0.7} cor="#e7b6d6" />
          {voa > 0 && voa < 1 && (
            <group position={[maeP[0] + 4, 3.6 + voa * 4, 0.4]} rotation={[0, t * 8, 0]}>
              <Caixa s={[1.0, 0.3, 0.9]} cor={COR.amarelo} brilho="#ffb000" forca={0.5} contorno={0.04} />
            </group>
          )}
        </>
      ),
    };
  }
  // Davi recupera a coroa... e todo mundo sai
  if (k === 33 || k === 34) {
    const cai = prog(t, S[33] - 0.2, S[33] + 0.5);
    return {
      local: "quarto",
      cam: k === 33 ? close(DAVI_Q, 0.4, 5.0, 3.6) : lerpPlano({ pos: [0.8, 4.0, 6.6], alvo: [0.6, 2.2, -1.8], fov: 46 }, { pos: [0.8, 3.4, 4.8], alvo: [0.0, 2.4, -1.6], fov: 44 }, prog(t, S[34], CARTAZ)),
      atores: [davi({ coroa: cai >= 1, expr: k === 34 ? "sono" : "feliz", ...(k === 33 && t < SAEM ? bracosCima : k === 34 ? { cabeca: [0, Math.sin(t * 3) * 0.5] as [number, number] } : {}),
        pos: k === 33 && t < SAEM ? [DAVI_Q[0], Math.abs(Math.sin(t * 8)) * 0.25, DAVI_Q[2]] : DAVI_Q })],
      objs: (
        <>
          <Monitor3D t={t} pos={MONITOR} rotY={0.15} esc={0.9} />
          {cai < 1 && (
            <group position={[DAVI_Q[0], 3.35 + (1 - cai) * 5, DAVI_Q[2]]} rotation={[0, cai * 8, 0]}>
              <Caixa s={[1.0, 0.3, 0.9]} cor={COR.amarelo} brilho="#ffb000" forca={0.5} contorno={0.04} />
            </group>
          )}
          {k === 33 && <Brilhos t={t} pos={[DAVI_Q[0], 3.4, DAVI_Q[2]]} raio={1.0} n={8} />}
        </>
      ),
    };
  }

  // ── FINAL: o quintal lotado ─────────────────────────────────────────────
  const sumiram = t >= POOF;
  const pulo = (i: number) => (k === 37 && t < FIM(37) + 1.2 ? Math.abs(Math.sin(t * 9 + i)) * 0.3 : 0);
  const convidados = sumiram ? [] : Array.from({ length: 12 }).map((_, i): Ator => ({
    quem: `fig${i}` as const, pos: [-6.5 + (i % 6) * 1.7 + (i >= 6 ? 0.8 : 0) + (i % 6 >= 3 ? 3.4 : 0), pulo(i), i >= 6 ? -5.0 : -3.4] as V3, rotY: Math.sin(i) * 0.3,
    expr: "feliz", segura: i % 3 === 0 ? <Espeto3D pos={[0, 0.5, 0.2]} esc={0.9} /> : undefined, bracoD: [-1.4, 0.3],
    ...(k === 37 ? bracosCima : {}),
  }));
  const fam: Ator[] = [
    { quem: "pai", pos: [PAI_Q[0], pulo(20), PAI_Q[2]], rotY: -0.3, expr: "feliz", segura: <Espeto3D pos={[0, 0.6, 0.2]} esc={1.2} />, bracoD: [-2.4, 0.3] },
    { quem: "tio", pos: [TIO_Q[0], pulo(21), TIO_Q[2]], rotY: 0.4, expr: k >= 37 ? "sono" : "feliz", ...(k === 36 ? bracosAbertos : k === 37 ? bracosCima : {}) },
  ];
  if (k >= 38) {
    fam.push({ quem: "mae", pos: [-4.0, 0, -1.4], rotY: 0.7, coroa: true, expr: "brava", ...bracosCruzados });
  }
  const daviFinal: Ator = { quem: "davi", pos: sumiram ? [0.4, 0, 0.6] : [4.6, 0, -0.6], rotY: sumiram ? 0 : -0.6, expr: k >= 38 && sumiram ? "sono" : "feliz",
    ...(k === 37 ? bracosCima : {}), ...(sumiram ? { bracoD: [-0.9, 0.9] as [number, number] } : {}) };
  const pilha = sumiram ? (
    <group position={[1.9, 0, 0.9]}>
      {Array.from({ length: 22 }).map((_, i) => <Caixa key={i} p={[Math.sin(i * 1.3) * 0.08, 0.1 + i * 0.13, Math.cos(i * 1.1) * 0.06]} s={[1.1, 0.08, 1.1]} cor={i % 2 ? "#ffffff" : "#d6f0ff"} contorno={0.02} />)}
    </group>
  ) : null;
  // chinelo na câmera (fecha o loop)
  const cq = lin(t, FIM(39), CHINELO_FIM + 0.6);
  let cam: Plano = camQuintal;
  if (k === 35) cam = lerpPlano({ pos: [0, 7.5, 13], alvo: [0, 1.6, -1.6], fov: 52 }, close(PAI_Q, -0.3, 5.0, 3.6), prog(t, S[35], FIM(35)));
  if (k === 36) cam = close(TIO_Q, 0.4, 4.8, 3.5);
  if (k === 37) cam = { pos: [0, 5.6, 11.5], alvo: [0, 2.0, -1.4], fov: 52 };
  if (k === 38) cam = t < POOF ? close([-4.0, 0, -1.4], 0.7, 5.0, 3.6) : { pos: [0.4, 4.4, 9.4], alvo: [0.4, 2.0, 0.6], fov: 48 };
  if (k === 39) cam = lerpPlano({ pos: [1.0, 3.8, 7.0], alvo: [1.0, 2.4, 0.6], fov: 46 }, { pos: [0.9, 3.3, 5.4], alvo: [0.9, 2.5, 0.6], fov: 44 }, prog(t, S[39], FIM(39)));
  const camPos = cam.pos;
  return {
    local: "quintal", cam,
    atores: [...convidados, ...fam, daviFinal],
    objs: (
      <>
        {pilha}
        {k === 37 && t >= RISADA + 0.6 && lagrimas(t, TIO_Q)}
        {k === 38 && Array.from({ length: 12 }).map((_, i) => <Poof3D key={i} t={t} t0={POOF} pos={[-6.5 + (i % 6) * 1.7 + (i >= 6 ? 0.8 : 0) + (i % 6 >= 3 ? 3.4 : 0), 0, i >= 6 ? -5.0 : -3.4]} />)}
        {k === 39 && t >= FIM(39) && (
          <Chinelo3D pos={lerp3([-6, 3.5, -3], [camPos[0], camPos[1] - 0.1, camPos[2] - 0.6], cq)} rot={[cq * 4 + 1.2, cq * 6, 0]} esc={1.2} brilho={0.7} />
        )}
      </>
    ),
  };
};

const Set: React.FC<{ e: Estado; t: number }> = ({ e, t }) => {
  const tt = e.parado ? 3 : t;
  if (e.local === "sala") return (
    <Sala3D>
      <group position={SOFA}><Sofa3D esc={1.1} /></group>
      <TVJogo3D t={tt} pos={TV_SALA} rotY={-2.15} esc={0.75} caindo={t >= IMPACTO && t < S[5] ? 1 : 0} />
      {cenaDe(t) !== 23 && cenaDe(t) !== 24 && <group position={CADEIRA} rotation={[0, 0.35, 0]}><CadeiraBalanco3D /></group>}
    </Sala3D>
  );
  if (e.local === "quarto") return <Quarto3D />;
  if (e.local === "cozinha") return <Cozinha3D t={tt} pratos={8} />;
  if (e.local === "quintal") return (
    <group>
      <Mundo3D t={tt} />
      <Churrasqueira3D t={tt} pos={GRELHA} esc={1.1} />
      <Caixa p={[-3.4, 0.6, -4.6]} s={[3.0, 0.14, 1.4]} cor="#d49b61" contorno={0.04} />
    </group>
  );
  return <Jogo3D t={tt} deserto={e.local === "deserto"} parado={e.parado} />;
};

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const k = cenaDe(t >= LOOP0 ? 0.02 : t);
  const tr = soma(tremor(t, S[1] + 0.05, 0.6, 0.12), tremor(t, IMPACTO, 0.35, 0.18), tremor(t, KO, 0.4, 0.2), tremor(t, FOGO, 0.3, 0.12));
  const falando = (q: string) => {
    if (t >= LOOP0) return false;
    const quem = QUEM[k];
    return (quem === q || (quem === "todos" && !q.startsWith("fig"))) && t < FIM(k) && t >= S[k];
  };
  const tt = e.parado ? 3 : t;
  const interno = e.local === "sala" || e.local === "quarto" || e.local === "cozinha";
  const v = useVertical();
  // vertical: recua a câmera na mesma direção e abre o fov (o quadro em pé corta os lados)
  const camPos = v ? (e.cam.alvo.map((a, i) => a + (e.cam.pos[i] - a) * 1.5) as V3) : e.cam.pos;
  const fov = v ? Math.min(72, (e.cam.fov ?? 50) + 14) : e.cam.fov ?? 50;
  return (
    <>
      <Camera pos={soma(camPos, tr)} alvo={e.cam.alvo} fov={fov} />
      <ambientLight intensity={interno ? 0.6 : 0.5} color="#fff0e0" />
      <hemisphereLight args={["#cfefff", interno ? "#c99a6b" : "#7fbf5a", 0.6]} />
      <directionalLight position={[6, 12, 8]} intensity={1.35} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-16} />
      <Set e={e} t={t} />
      <Atores atores={e.atores} t={tt} falando={falando} />
      {e.objs}
    </>
  );
};

// ── 2D ─────────────────────────────────────────────────────────────────────
const Vinheta: React.FC = () => {
  const { t, fps } = useT();
  if (t < S[4] - 0.1 || t >= S[5] - 0.1) return null;
  const s = mola(t, S[4], fps, 9, 200);
  const sai = interpolate(t, [S[5] - 0.45, S[5] - 0.1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const v = useVertical();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 70, opacity: sai }}>
      <div style={{ transform: `scale(${s}) rotate(-3deg)`, textAlign: "center" }}>
        <div style={{ fontFamily: "Poppins", fontWeight: 900, fontSize: v ? 96 : 150, color: COR.amarelo, lineHeight: 1, WebkitTextStroke: `22px ${COR.linha}`, paintOrder: "stroke fill",
          textShadow: `0 16px 0 ${COR.roxo}` }}>🏠 LÁ EM CASA</div>
        <div style={{ marginTop: 18, display: "inline-block", ...cartao, fontSize: 44, padding: "8px 30px", background: COR.rosa, color: "#ffffff" }}>EP 01 · A MÃE ADMIN</div>
      </div>
    </AbsoluteFill>
  );
};

/** Painel do servidor no canto (quarto): dono/admin e jogadores online. */
const Servidor: React.FC = () => {
  const { t } = useT();
  const k = cenaDe(t);
  if (![5, 6, 7, 8, 9, 10, 13, 33, 34].includes(k)) return null;
  const admin = t >= COROA_VAI + 1.0 && k < 33 ? "👑 ADMIN: MÃE" : "👑 DONO: DAVI";
  const online = k >= 33 ? Math.round(1000 * (1 - lin(t, SAEM, SAEM + 1.4))) : 1000;
  const v = useVertical();
  return (
    <div style={{ position: "absolute", right: v ? 30 : 40, top: v ? 130 : 40, width: v ? 440 : 470, ...cartao, background: "#241c46", color: "#ffffff", padding: "18px 26px", fontSize: 34 }}>
      <div style={{ color: COR.amarelo, fontSize: 30 }}>🎮 SERVIDOR DO DAVI</div>
      <div style={{ marginTop: 6, color: admin.includes("MÃE") ? COR.rosa : "#7fc4ff" }}>{admin}</div>
      <div style={{ marginTop: 6, color: online > 0 ? COR.verde : COR.vermelho }}>👥 {online.toLocaleString("pt-BR")} online</div>
    </div>
  );
};

const Regra: React.FC<{ t0: number; t1: number; num: string; txt: string; titulo?: boolean }> = ({ t0, t1, num, txt, titulo }) => {
  const { t, fps } = useT();
  if (t < t0 || t >= t1) return null;
  const s = mola(t, t0, fps, 10, 220);
  const v = useVertical();
  return (
    <div style={{ position: "absolute", left: v ? 40 : 0, right: v ? 40 : 0, top: v ? 300 : 110, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${s})` }}>
      {titulo && <div style={{ ...cartao, background: COR.vermelho, color: "#ffffff", fontSize: 46, padding: "6px 28px", marginBottom: 14, transform: "rotate(-2deg)" }}>📜 NOVAS REGRAS DO SERVIDOR</div>}
      <div style={{ ...cartao, background: "#fffbe8", fontSize: v ? 50 : 58, padding: "10px 36px", transform: "rotate(1.5deg)" }}><span style={{ color: COR.rosa }}>{num}</span> {txt}</div>
    </div>
  );
};

const Hp: React.FC = () => {
  const { t } = useT();
  const k = cenaDe(t);
  if (k < 29 || k > 32) return null;
  const mae = 100 - 100 * lin(t, KO, KO + 0.3);
  const v = useVertical();
  const barra = (nome: string, v: number, cor: string, lado: "left" | "right") => (
    <div style={{ position: "absolute", top: 40, [lado]: v ? 30 : 60, width: v ? 430 : 640, fontFamily: "Poppins", fontWeight: 900 } as React.CSSProperties}>
      <div style={{ fontSize: v ? 34 : 40, color: "#ffffff", textAlign: lado, WebkitTextStroke: `10px ${COR.linha}`, paintOrder: "stroke fill" }}>{nome}</div>
      <div style={{ height: 44, background: "#241c46", border: `7px solid ${COR.linha}`, borderRadius: 14, overflow: "hidden", display: "flex", justifyContent: lado === "left" ? "flex-start" : "flex-end" }}>
        <div style={{ width: `${v}%`, background: cor }} />
      </div>
    </div>
  );
  return (
    <>
      {barra("👑 DONA ROSA", mae, COR.rosa, "left")}
      {barra("VÓ CIDA 🧶", 100, "#b48cff", "right")}
      <div style={{ position: "absolute", top: v ? 130 : 50, left: 0, right: 0, textAlign: "center", fontFamily: "Poppins", fontWeight: 900, fontSize: 64, color: COR.amarelo,
        WebkitTextStroke: `14px ${COR.linha}`, paintOrder: "stroke fill" }}>VS</div>
    </>
  );
};

const BomDia: React.FC = () => {
  const { t, fps } = useT();
  if (t < W(27, "BOM") - 0.05 || t >= S[28]) return null;
  const s = mola(t, W(27, "BOM") - 0.05, fps, 8, 220);
  const v = useVertical();
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: v ? 300 : 40 }}>
      <div style={{ transform: `scale(${s}) rotate(-3deg)`, ...cartao, background: "#fff7c2", padding: "14px 40px", textAlign: "center" }}>
        <div style={{ fontSize: v ? 76 : 120, color: "#ff8a1a", lineHeight: 1 }}>BOM DIA!!! 🌻🌻🌻</div>
        <div style={{ marginTop: 10, fontSize: 40, color: "#6b5b2a" }}>🎤 áudio ▶ ━━━━━━━━━━ 4:00</div>
      </div>
      {Array.from({ length: 14 }).map((_, i) => {
        const d = (t - W(27, "BOM")) * 300 + i * 90;
        return <div key={i} style={{ position: "absolute", left: (i * 137) % (v ? 1000 : 1880), top: (d % 1200) - 120, fontSize: 70, transform: `rotate(${d * 0.5}deg)` }}>🌻</div>;
      })}
    </AbsoluteFill>
  );
};

const Cartaz: React.FC = () => {
  const { t, fps } = useT();
  if (t < CARTAZ || t >= S[35]) return null;
  const s = mola(t, CARTAZ, fps, 10, 220);
  const v = useVertical();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: "rgba(27,21,48,.55)" }}>
      <div style={{ transform: `scale(${s}) rotate(-2deg)`, ...cartao, padding: "26px 48px", textAlign: "center", fontSize: v ? 58 : 64, maxWidth: v ? 920 : 1400 }}>
        📢 <span style={{ color: COR.vermelho }}>1.000 JOGADORES</span> FORAM COMER CHURRASCO NA CASA DO <span style={{ color: "#3a9d5d" }}>SEU JORGE</span> 🍖
      </div>
    </AbsoluteFill>
  );
};

const Escuro: React.FC = () => {
  const { t } = useT();
  const k = cenaDe(t);
  if (k !== 14) return null;
  const o = interpolate(t, [W(14, "dez"), W(14, "dez") + 0.4], [0, 0.55], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: "#0b0820", opacity: o }} />;
};

const BANNERS: Banner[] = [
  { t0: IMPACTO, t1: S[4], txt: "💀 GAME OVER", y: 70, tam: 120, cor: COR.vermelho },
  { t0: W(14, "dez") + 0.2, t1: S[15], txt: "🔒 22:00 — FECHADO (ATÉ NO JAPÃO)", y: 760, tam: 64, cor: "#ffffff" },
  { t0: GRILO, t1: FOGO, txt: "🦗 cri... cri...", y: 120, tam: 90, cor: "#ffffff" },
  { t0: FIM(22) + 0.1, t1: S[23], txt: "🔥 RESOLVIDO?", y: 90, tam: 96 },
  { t0: S[28], t1: S[29], txt: "⏳ SERVIDOR TRAVADO", y: 90, tam: 96, cor: "#bfe9ff" },
  { t0: KO, t1: S[33], txt: "💥 K.O.!", y: 200, tam: 180, cor: COR.amarelo },
  { t0: S[33] + 0.2, t1: SAEM, txt: "👑 DE VOLTA!", y: 140, tam: 90 },
  { t0: RISADA + 0.3, t1: S[38], txt: "😂 FINALMENTE RIRAM!", y: 90, tam: 90, cor: "#ffffff" },
];

type Som = { t: number; s: string; v: number; r?: number };
const SONS: Som[] = [
  { t: S[1] - 0.05, s: "impacto", v: 0.25 },
  { t: FIM(2) + 0.05, s: "whoosh", v: 0.5, r: 0.55 }, { t: IMPACTO, s: "impacto", v: 0.7 }, { t: IMPACTO + 0.05, s: "erro", v: 0.4 },
  { t: S[4], s: "whoosh", v: 0.5 }, { t: S[4] + 1.6, s: "risco", v: 0.4 },
  { t: COROA_VAI, s: "whoosh", v: 0.45 }, { t: COROA_VAI + 1.0, s: "aura", v: 0.45 }, { t: S[10] + 0.1, s: "aura", v: 0.3 },
  { t: FUMACA, s: "grave", v: 0.4 }, { t: FUMACA + 0.1, s: "erro", v: 0.3 },
  { t: S[12], s: "martelo", v: 0.5 }, { t: W(14, "dez"), s: "risco", v: 0.35 },
  { t: S[15], s: "martelo", v: 0.5 }, { t: S[15] + 0.3, s: "tecla", v: 0.2 }, { t: S[18], s: "martelo", v: 0.5 },
  { t: S[19] - 0.5, s: "campainha", v: 0.5 }, { t: GRILO, s: "grilo", v: 0.6 },
  { t: FOGO, s: "fogo", v: 0.6 }, { t: FOGO, s: "impacto", v: 0.4 },
  { t: S[23], s: "whoosh", v: 0.4 },
  ...Array.from({ length: 6 }).map((_, i) => ({ t: BOMDIA + i * 0.25, s: "pop", v: 0.35 })),
  { t: S[28], s: "erro", v: 0.4 },
  { t: S[29], s: "contagem", v: 0.3 }, { t: KO - 0.05, s: "impacto", v: 0.8 }, { t: KO + 0.2, s: "martelo", v: 0.5 },
  { t: S[33] - 0.2, s: "aura", v: 0.4 }, { t: SAEM, s: "whoosh", v: 0.45 }, { t: CARTAZ, s: "plim", v: 0.45 },
  { t: RISADA, s: "plim", v: 0.4 }, { t: POOF, s: "pop", v: 0.55 }, { t: POOF + 0.1, s: "pop", v: 0.45 },
  { t: FIM(39) + 0.05, s: "whoosh", v: 0.55 }, { t: CHINELO_FIM + 0.5, s: "impacto", v: 0.7 },
];

export const LaEmCasaEp01: React.FC = () => {
  const { t } = useT();
  const k = cenaDe(t);
  const v = useVertical();
  const interno = ["sala", "quarto", "cozinha"].includes(estado(Math.min(t, LOOP0 - 0.01)).local);
  return (
    <AbsoluteFill style={{ background: interno ? "#2a1f3d" : "linear-gradient(180deg, #4fb6ff 0%, #bfe7ff 70%)" }}>
      <ThreeCanvas width={v ? 1080 : 1920} height={v ? 1920 : 1080} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      <Escuro />
      {k > 4 && (k < 29 || k > 32) && <Selo />}
      <Vinheta />
      <Servidor />
      <Regra t0={S[12]} t1={S[13]} num="1." txt="O servidor fecha às 22h 🕙" titulo />
      <Regra t0={W(15, "dois") - 0.1} t1={S[18]} num="2." txt="Xingou no chat? Lava a louça. De verdade. 🍽️" />
      <Regra t0={W(18, "três") - 0.1} t1={S[19]} num="3." txt="Todo mundo de casaco. Tá frio. 🧥" />
      <Hp />
      <BomDia />
      <Cartaz />
      {k === 13 && <Balao3D t0={S[13] + 0.3} t1={S[14]} txt="🇯🇵 Kenji: ??? " x={v ? 600 : 1300} y={v ? 520 : 300} tam={48} letra={0.03} />}
      {BANNERS.map((b, i) => <Faixa3D key={i} {...b} {...(v ? { tam: Math.round(b.tam * 0.62), y: b.y + 260 } : {})} />)}
      <Flash picos={[IMPACTO, KO, CHINELO_FIM + 0.5]} />
      <Legenda169 fala={F} fim={LOOP0} quem={QUEM} />
      {C.map((c, i) => (
        <Sequence key={i} from={Math.round(S[i] * 30)} layout="none"><Audio src={staticFile(PASTA + c.audio)} /></Sequence>
      ))}
      <Sequence from={Math.round(S[5] * 30)} durationInFrames={Math.round((LOOP0 - S[5]) * 30)} layout="none"><Audio src={staticFile("sfx/musica.wav")} volume={0.06} loop /></Sequence>
      {SONS.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.t * 30))} layout="none"><Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.v} playbackRate={s.r ?? 1} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};

// ── Shorts verticais: trechos do episódio colados (mesma narração, sem gastar ElevenLabs) ──
const seg = (a: number, b: number): [number, number] => [a, b];
export const EP01_SHORTS: { id: string; titulo: string; trechos: [number, number][] }[] = [
  { id: "la-em-casa-ep01-short-1", titulo: "mãe admin: chinelo + novas regras", trechos: [seg(0, S[4]), seg(S[12], S[18])] },
  { id: "la-em-casa-ep01-short-2", titulo: "pavê ou pacumê", trechos: [seg(S[11], S[12]), seg(S[19], S[23]), seg(S[35], S[38])] },
  { id: "la-em-casa-ep01-short-3", titulo: "a vó trava o servidor", trechos: [seg(S[23], S[33])] },
  { id: "la-em-casa-ep01-short-4", titulo: "final da louça (loop no chinelo)", trechos: [seg(0, S[4]), seg(S[35], LOOP0)] },
];
const quadros = (tr: [number, number][]) => tr.map(([a, b]) => [Math.round(a * 30), Math.round(b * 30)] as const);
export const curtoDur = (tr: [number, number][]) => quadros(tr).reduce((s, [a, b]) => s + b - a, 0);

export const LaEmCasaEp01Short: React.FC<{ trechos: [number, number][] }> = ({ trechos }) => {
  let acc = 0;
  return (
    <Vertical.Provider value>
      <AbsoluteFill style={{ background: "#2a1f3d" }}>
        {quadros(trechos).map(([a, b], i) => {
          const de = acc;
          acc += b - a;
          return (
            <Sequence key={i} from={de} durationInFrames={b - a}>
              <Sequence from={-a}><LaEmCasaEp01 /></Sequence>
            </Sequence>
          );
        })}
      </AbsoluteFill>
    </Vertical.Provider>
  );
};

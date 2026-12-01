import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tl from "../../public/videos/la-em-casa-ep02-natal-na-casa-da-vo-mx4j3xoo/timeline.json";
import { COR, mola, useT } from "../imaginaso/Bloco";
import { Brilhos, Camera, Caixa, Chinelo3D, Mundo3D, tremor } from "../imaginaso/Bloco3D";
import { ArvoreNatal3D, CadeiraBalanco3D, Churrasqueira3D, Espeto3D, Lampada3D, Livro3D, Meia3D, Moeda3D, Pave3D, PiscaPisca3D, Sofa3D } from "../imaginaso/Objetos3D";
import { LUGARES, MesaCeia3D } from "../imaginaso/Ceia3D";
import { Faixa3D, Flash, montarFala, type Banner } from "../imaginaso/Camada2D";
import { Atores, type Ator, CorteVertical, Cozinha3D, Geladeira3D, Legenda169, SENT, SOFA, Sala3D, Selo, cartao, duracaoCorte, passo, useVertical, type V3 } from "./Kit";

// LÁ EM CASA — EP02 "Natal na casa da Vó" (16:9, ~3:07). Cada cena da timeline é uma fala (`quem`).
// História em linha reta: a vó fez UM pavê → a mãe tranca → amigo secreto → missão pavê → o tio já comeu
// metade → perseguição e árvore no chão → meia-noite, travessa vazia → "a vó sempre faz dois" → louça → chinelo (loop).

const PASTA = "videos/la-em-casa-ep02-natal-na-casa-da-vo-mx4j3xoo/";
const F = montarFala(tl, { vel: 1.0, inicio: 0.3 });
const { S, W } = F;
const C = tl.cenas;
const PI = Math.PI;
const FIM = (k: number) => S[k] + C[k].fala;
const QUEM = C.map((c) => c.quem);

const CADEADO = FIM(3) - 0.2;
const FUMACA = W(5, "Calma") - 0.5;
const ALARME = FIM(5) + 0.1;
const GRILO = FIM(10) + 0.15;
const LAMPADA = W(20, "sei!") - 0.1;
const ABRE = W(25, "Abriu!");
const VE_TIO = ABRE + 0.7;
const CORRE = FIM(28) + 0.1;
const TOMBO = CORRE + 1.7;
const LEVANTA = S[32] + 0.3;
const GIGANTE = W(38, "sempre") - 0.1;
const APONTAM = FIM(43) + 0.05;
const CHINELO_FIM = FIM(44) + 0.25;
const LOOP0 = FIM(44) + 1.35;
export const EP02_DUR = LOOP0 + 0.05;

const ease = Easing.out(Easing.cubic);
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const prog = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
const lin = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);
type Plano = { pos: V3; alvo: V3; fov?: number };
const lerpPlano = (a: Plano, b: Plano, q: number): Plano => ({ pos: lerp3(a.pos, b.pos, q), alvo: lerp3(a.alvo, b.alvo, q), fov: (a.fov ?? 50) + ((b.fov ?? 50) - (a.fov ?? 50)) * q });
const close = (p: V3, rotY: number, dist = 4.6, alt = 3.6): Plano => ({
  pos: [p[0] + Math.sin(rotY) * dist, alt, p[2] + Math.cos(rotY) * dist], alvo: [p[0], 2.3, p[2]], fov: 42,
});

type Local = "sala" | "ceia" | "cozinha" | "quintal";
type Estado = { local: Local; cam: Plano; atores: Ator[]; objs?: React.ReactNode; arvore?: { rotZ: number; enrolada?: boolean } };

// figurinos de Natal
const GORRO = { gorro: true };
const NOEL = { noel: true, gorro: true, camisaCor: "#d62d3a", calcaCor: "#b52230" };
const bracosAbertos = { bracoE: [-0.3, -1.2] as [number, number], bracoD: [-0.3, 1.2] as [number, number] };
const bracosCima = { bracoE: [-2.9, -0.35] as [number, number], bracoD: [-2.9, 0.35] as [number, number] };
const bracosCruzados = { bracoE: [-1.3, 0.9] as [number, number], bracoD: [-1.3, -0.9] as [number, number] };
const segurando = { bracoE: [-1.4, -0.35] as [number, number], bracoD: [-1.4, 0.35] as [number, number] };
const apontaDireita = { bracoD: [-1.6, 0.25] as [number, number] };

// posições fixas
const ARVORE: V3 = [5.4, 0, -3.0];
const CADEIRA: V3 = [-5.6, 0, -1.2];
const GELADEIRA: V3 = [6.2, 0, -3.3];
const GRELHA: V3 = [3.2, 0, -3.4];
const PAI_Q: V3 = [2.0, 0, -1.6];
const LUG = { davi: LUGARES.voce, mae: LUGARES.mae, pai: LUGARES.pai, avo: LUGARES.avo, tio: LUGARES.tio };
type Pes = keyof typeof LUG;
const MESA_CAM: Plano = { pos: [0.6, 8.6, 7.4], alvo: [0, 1.4, -0.2], fov: 50 };
const closeMesa = (q: Pes, dist = 5.2): Plano => {
  const p = LUG[q].pos, r = LUG[q].rotY;
  // alta: passa por cima das cabeças (e dos gorros) de quem está do outro lado da mesa
  return { pos: [p[0] + Math.sin(r) * (dist + 1.2), 5.9, p[2] + Math.cos(r) * (dist + 1.2)], alvo: [p[0], 2.6, p[2]], fov: 34 };
};

const travessa = (cheia: number, laco = false) => (
  <group>
    <Caixa p={[0, 0.06, 0]} s={[1.5, 0.12, 1.0]} cor="#bfe9ff" contorno={0.03} opacidade={0.75} />
    {cheia > 0 && ["#f2e6c8", "#b8742a", "#f2e6c8"].map((c, i) => <Caixa key={i} p={[-(1 - cheia) * 0.7, 0.2 + i * 0.16, 0]} s={[1.4 * cheia, 0.16, 0.92]} cor={c} contorno={i === 2 ? 0.03 : 0} />)}
    {laco && <Caixa p={[0, 0.25, 0.52]} s={[0.5, 0.3, 0.08]} cor={COR.vermelho} contorno={0.02} />}
  </group>
);
const pavePeq = (cheia = 1, laco = false) => <group position={[-0.35, -0.1, 0.35]} scale={0.55}>{travessa(cheia, laco)}</group>;

/** Família sentada na ceia (Davi de costas para a câmera da mesa, de frente nos closes). */
const naMesa = (o: Partial<Record<Pes, Partial<Ator>>> = {}): Ator[] =>
  (Object.keys(LUG) as Pes[]).map((q) => ({
    quem: q, pos: LUG[q].pos, rotY: LUG[q].rotY, expr: "feliz",
    extra: q === "tio" ? NOEL : GORRO, ...(o[q] ?? {}),
    ...(o[q]?.extra ? { extra: { ...(q === "tio" ? NOEL : GORRO), ...o[q]!.extra } } : {}),
  }));

const fumaca = (t: number, t0: number, pos: V3) => {
  if (t < t0) return null;
  const d = t - t0;
  return (
    <group position={pos}>
      {Array.from({ length: 14 }).map((_, i) => {
        const y = 1.8 + ((d * 1.3 + i * 0.37) % 5.5);
        const s = Math.min(1, d * 1.5) * (0.6 + (y - 1.8) * 0.35);
        return <Caixa key={i} p={[Math.sin(i * 2.3 + d) * (0.4 + y * 0.15), y, Math.cos(i * 1.7) * 0.6]} s={[s, s, s]} cor="#3a3a44" contorno={0} sombra={false} opacidade={0.9 * (1 - (y - 1.8) / 6)} />;
      })}
    </group>
  );
};

const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.02);
  const k = cenaDe(t);

  // ── ABERTURA: a vó fez UM pavê ──────────────────────────────────────────
  if (k <= 2) {
    const anda = prog(t, 0.2, 2.2);
    const avoPos = lerp3([-8.0, 0, 1.0], [-1.6, 0, 0.6], anda);
    const davi: Ator = { quem: "davi", pos: [0.2, 0.02, -2.2], rotY: -0.5, ...SENT, extra: GORRO,
      expr: k === 1 ? "medo" : "feliz", olhosBrilho: k === 2 ? 1 : 0, ...(k === 2 ? { bracoE: [-1.6, -0.3] as [number, number], bracoD: [-1.6, 0.3] as [number, number] } : {}) };
    const cam: Plano = k === 0 ? lerpPlano({ pos: [-1.0, 4.6, 9.4], alvo: [-0.5, 1.9, -1.2], fov: 48 }, { pos: [-1.6, 3.6, 5.6], alvo: [-1.6, 2.6, 0.6], fov: 44 }, prog(t, S[0] + 2.2, FIM(0)))
      : k === 1 ? close([0.2, 0, -2.2], -0.3, 4.2, 3.3) : lerpPlano(close([0.2, 0, -2.2], -0.3, 4.6, 3.4), close([0.2, 0, -2.2], -0.3, 3.2, 3.1), prog(t, S[2], FIM(2)));
    return {
      local: "sala", cam,
      atores: [
        { quem: "avo", pos: avoPos, rotY: anda < 1 ? PI / 2 : 0.3, ...(anda < 1 ? passo(t, 9, 0.4) : {}), expr: "feliz", extra: GORRO, ...segurando, segura: pavePeq(1) },
        davi,
      ],
      objs: <Brilhos t={t} pos={[avoPos[0], 2.0, avoPos[2] + 0.9]} raio={0.8} n={6} />,
    };
  }
  // a mãe tranca o pavê na geladeira
  if (k === 3) {
    const guarda = t >= S[3] + 1.0;
    return {
      local: "cozinha",
      cam: lerpPlano({ pos: [2.6, 4.2, 6.0], alvo: [5.2, 2.0, -2.6], fov: 46 }, { pos: [3.4, 3.8, 4.4], alvo: [5.6, 2.2, -2.6], fov: 44 }, prog(t, S[3], FIM(3))),
      atores: [{ quem: "mae", pos: [4.0, 0, -1.4], rotY: guarda ? -0.4 : 0.9, expr: "brava", extra: GORRO, ...(guarda ? apontaDireita : segurando), segura: guarda ? undefined : pavePeq(1) }],
      objs: <Geladeira3D pos={GELADEIRA} rotY={-0.5} abre={guarda ? 1 - prog(t, S[3] + 1.0, S[3] + 1.6) : prog(t, S[3] + 0.3, S[3] + 0.8)} cadeado={t >= CADEADO}>
        {guarda && <group position={[0, 2.08, 0.1]} scale={0.7}>{travessa(1)}</group>}
      </Geladeira3D>,
    };
  }
  // vinheta: a família de gorro na frente da árvore
  if (k === 4) {
    const q = prog(t, S[4], S[4] + 1.5);
    const corre = t < S[4] + 1.5 ? passo(t, 16, 0.8) : {};
    return {
      local: "sala",
      cam: { pos: [1.2, 4.0, 9.6], alvo: [1.6, 2.2, -1.6], fov: 46 },
      atores: [
        { quem: "davi", pos: lerp3([-9, 0, 0.6], [-1.2, 0, -0.6], q), rotY: q < 1 ? PI / 2 : 0.2, ...corre, extra: GORRO, ...(q >= 1 ? bracosCima : {}) },
        { quem: "mae", pos: lerp3([-11, 0, 1.2], [-2.8, 0, 0.0], q), rotY: q < 1 ? PI / 2 : 0.3, ...corre, extra: GORRO },
        { quem: "pai", pos: lerp3([11, 0, 0.6], [1.6, 0, -0.6], q), rotY: q < 1 ? -PI / 2 : -0.1, ...corre, extra: GORRO },
        { quem: "avo", pos: lerp3([13, 0, 1.2], [3.2, 0, 0.0], q), rotY: q < 1 ? -PI / 2 : -0.3, ...corre, extra: GORRO },
        { quem: "tio", pos: [ARVORE[0] - 0.6, 0, ARVORE[2] + 1.4], rotY: -0.4, extra: NOEL, ...bracosAbertos },
      ],
    };
  }

  // ── ATO 1: churrasco de Natal no quintal ───────────────────────────────
  if (k >= 5 && k <= 10) {
    const fum = t >= FUMACA;
    const entraTio = prog(t, S[8] - 0.2, S[8] + 1.6);
    const silencio = k === 10 && t >= GRILO;
    const atores: Ator[] = [
      { quem: "pai", pos: PAI_Q, rotY: fum ? 0.1 : -0.3, expr: k === 7 ? "sono" : fum && k <= 6 ? "medo" : "feliz", extra: GORRO,
        segura: <Espeto3D pos={[0, 0.6, 0.2]} esc={1.2} />, bracoD: fum && k <= 6 ? [-2.6, 0.4] : [-1.5, 0.3] },
    ];
    if (k >= 6) atores.push({ quem: "avo", pos: [-0.8, 0, -4.8], rotY: 0.3, expr: k === 6 ? "brava" : silencio ? "feliz" : "feliz", extra: GORRO,
      ...(k === 6 ? bracosCima : silencio ? { bracoD: [-2.4, -0.2] as [number, number] } : {}) });
    if (k >= 8) {
      atores.push({ quem: "tio", pos: lerp3([10, 0, 0.4], [-0.6, 0, -0.8], entraTio), rotY: entraTio < 1 ? -PI / 2 : 0.2, ...(entraTio < 1 ? passo(t, 10, 0.5) : {}),
        expr: "feliz", extra: NOEL, ...(k === 8 ? bracosCima : k === 10 ? bracosAbertos : {}),
        segura: <group position={[0, -0.1, 0]}><Caixa s={[0.7, 0.9, 0.7]} cor="#e8e0d0" contorno={0.03} /></group> });
      atores.push({ quem: "davi", pos: [-2.8, 0, -0.4], rotY: 0.5, expr: k === 10 && silencio ? "sono" : "feliz", extra: GORRO });
    }
    let cam: Plano = { pos: [1.0, 4.6, 8.8], alvo: [1.0, 1.9, -2.4], fov: 48 };
    if (k === 5) cam = fum ? { pos: [1.6, 5.4, 10.0], alvo: [2.2, 3.0, -2.6], fov: 50 } : lerpPlano(cam, close(PAI_Q, -0.2, 5.0, 3.6), prog(t, S[5], FUMACA));
    if (k === 6) cam = close([-0.8, 0, -4.8], 0.3, 5.2, 3.8);
    if (k === 7) cam = close(PAI_Q, -0.1, 4.6, 3.4);
    if (k === 8) cam = lerpPlano({ pos: [3.0, 4.4, 7.4], alvo: [4.0, 2.2, -0.4], fov: 46 }, { pos: [0.6, 4.4, 7.4], alvo: [0, 2.2, -0.8], fov: 46 }, entraTio);
    if (k === 9) cam = close([-2.8, 0, -0.4], 0.5, 4.6, 3.4);
    if (k === 10) cam = silencio ? lerpPlano({ pos: [-0.4, 4.6, 8.4], alvo: [-0.6, 2.0, -1.6], fov: 48 }, { pos: [-0.4, 3.8, 6.2], alvo: [-0.6, 2.2, -1.4], fov: 46 }, prog(t, GRILO, S[11]))
      : close([-0.6, 0, -0.8], 0.2, 4.6, 3.4);
    return { local: "quintal", cam, atores, objs: fumaca(t, FUMACA, GRELHA) };
  }

  // ── ATO 2: amigo secreto na ceia ───────────────────────────────────────
  if (k >= 11 && k <= 21) {
    const o: Partial<Record<Pes, Partial<Ator>>> = {};
    let cam = MESA_CAM;
    if (k === 11) { o.mae = { ...bracosAbertos }; cam = lerpPlano(MESA_CAM, closeMesa("mae", 6.4), prog(t, S[11], FIM(11))); }
    if (k === 12) { o.pai = { ...segurando, segura: <Livro3D pos={[-0.35, 0, 0.3]} rot={[1.2, 0, 0]} esc={0.9} cor="#3f8cff" /> }; o.tio = { expr: "feliz" }; cam = closeMesa("pai"); }
    if (k === 12 && t >= FIM(12)) { o.tio = { ...segurando, segura: <Livro3D pos={[-0.35, 0, 0.3]} rot={[1.2, 0, 0]} esc={0.9} cor="#3f8cff" />, expr: "feliz" }; o.pai = {}; cam = closeMesa("tio"); }
    if (k === 13) { o.avo = { ...segurando, segura: <Meia3D pos={[-0.3, 0.2, 0.3]} esc={1.6} /> }; cam = closeMesa("avo"); }
    if (k === 14) { o.mae = { expr: "medo", segura: <Meia3D pos={[0, 0.2, 0.3]} esc={1.6} />, bracoD: [-1.5, 0.3] }; cam = closeMesa("mae"); }
    if (k === 15) { o.avo = { ...bracosAbertos }; cam = closeMesa("avo"); }
    if (k === 16) { o.mae = { ...segurando, segura: <group position={[-0.35, 0, 0.3]}><Caixa s={[1.0, 0.06, 0.8]} cor="#ffffff" contorno={0.02} /><Caixa p={[0, 0.04, 0]} s={[1.0, 0.03, 0.12]} cor={COR.vermelho} contorno={0} /></group> }; cam = closeMesa("mae"); }
    if (k === 17) { o.davi = { expr: "medo", ...bracosAbertos }; cam = closeMesa("davi"); }
    if (k === 18) { o.davi = { expr: "medo", ...segurando }; cam = closeMesa("davi"); }
    if (k === 19) { o.davi = { expr: "sono", bracoD: [-1.5, 0.3], segura: <Moeda3D pos={[0, 0, 0.3]} esc={0.5} /> }; cam = closeMesa("davi", 4.4); }
    if (k === 20) { o.davi = { expr: "feliz", ...(t >= LAMPADA ? bracosCima : {}) }; cam = closeMesa("davi"); }
    if (k === 21) { o.avo = { ...bracosCima }; cam = closeMesa("avo"); }
    return {
      local: "ceia", cam, atores: naMesa(o),
      objs: k === 20 && t >= LAMPADA ? <Lampada3D pos={[LUG.davi.pos[0], 4.4 + Math.sin(t * 4) * 0.08, LUG.davi.pos[2]]} esc={1.1} /> : null,
    };
  }

  // ── ATO 3: missão pavê na cozinha ──────────────────────────────────────
  if (k >= 22 && (k < 28 || t < CORRE)) {
    const abre = k >= 25 ? prog(t, ABRE, ABRE + 0.5) : 0;
    const anda = prog(t, S[22], S[23] - 0.2);
    const daviPos: V3 = k === 22 ? lerp3([-6.5, 0, 0.8], [3.6, 0, -1.0], anda) : [4.2, 0, -1.2];
    const atores: Ator[] = [{
      quem: "davi", pos: daviPos, rotY: k === 22 ? PI / 2 - 0.3 : k >= 26 ? 1.35 : 0.9, extra: { gorro: true, disfarce: k <= 25 },
      ...(k === 22 ? { ...passo(t, 6, 0.4), bracoE: [-1.2, -0.6] as [number, number], bracoD: [-1.2, 0.6] as [number, number] } : k === 27 ? bracosAbertos : k === 25 ? bracosCima : {}),
      expr: k >= 26 ? "brava" : "feliz",
    }];
    if (k >= 24) atores.push({ quem: "avo", pos: [2.2, 0, -0.6], rotY: 0.9, expr: "feliz", extra: GORRO, bracoD: [-2.3, 0.2] });
    const tioVisto = t >= VE_TIO;
    if (tioVisto || k >= 26) atores.push({ quem: "tio", pos: [6.0, 0.02, -0.8], rotY: -0.8, ...SENT, expr: "feliz", extra: NOEL, ...segurando,
      segura: <group position={[-0.35, -0.1, 0.35]} scale={0.55}>{travessa(0.5)}</group>, boca: 0.3 });
    const correndo = k === 28 && t >= FIM(28) - 0.2;
    if (correndo) {
      atores[0] = { ...atores[0], rotY: -PI / 2, ...passo(t, 16, 0.8), pos: lerp3([4.2, 0, -1.2], [-9, 0, 0.6], prog(t, FIM(28) - 0.2, CORRE)) };
    }
    let cam: Plano = { pos: [0.4, 4.4, 8.6], alvo: [1.0, 1.9, -1.4], fov: 48 };
    if (k === 22) cam = { pos: lerp3([-3.5, 3.6, 6.4], [2.2, 3.6, 5.8], anda), alvo: daviPos.map((v, i) => (i === 1 ? 1.8 : v)) as V3, fov: 46 };
    if (k === 23) cam = close([4.2, 0, -1.2], 0.9, 4.6, 3.4);
    if (k === 24) cam = { pos: [7.0, 4.2, 3.6], alvo: [3.2, 2.2, -0.9], fov: 46 };
    if (k === 25) cam = tioVisto ? { pos: [4.2, 3.8, 4.8], alvo: [6.0, 1.6, -1.2], fov: 44 } : { pos: [2.6, 3.8, 4.6], alvo: [5.2, 2.2, -2.2], fov: 46 };
    if (k === 26) cam = close([6.0, 0, -0.8], -0.8, 4.4, 3.2);
    if (k === 27) cam = { pos: [5.0, 3.8, 4.4], alvo: [5.0, 2.1, -1.0], fov: 44 };
    if (k === 28) cam = correndo ? { pos: [0, 4.4, 8.6], alvo: [0, 1.8, -0.6], fov: 50 } : close([6.0, 0, -0.8], -0.8, 4.6, 3.4);
    if (k === 28 && t >= FIM(28) - 0.2) {
      // o tio levanta e sai correndo atrás
      atores[atores.length - 1] = { quem: "tio", pos: lerp3([6.0, 0, -0.8], [-6, 0, 0.6], prog(t, FIM(28), CORRE + 0.4)), rotY: -PI / 2, ...passo(t, 14, 0.7), extra: NOEL, expr: "feliz" };
      atores[0] = { ...atores[0], segura: <group position={[-0.35, -0.1, 0.35]} scale={0.55}>{travessa(0.5)}</group>, ...segurando, ...passo(t, 16, 0.8) };
    }
    return {
      local: "cozinha", cam, atores,
      objs: <Geladeira3D pos={GELADEIRA} rotY={-0.5} abre={abre} cadeado={k < 25 || t < ABRE}>
        {k < 26 && !tioVisto && <group position={[0, 2.08, 0.1]} scale={0.7}>{travessa(k >= 25 ? 0 : 1)}</group>}
      </Geladeira3D>,
    };
  }

  // ── a perseguição derruba a árvore ─────────────────────────────────────
  if (k >= 28 && k <= 33) {
    // k 28 aqui só se t >= CORRE (o trecho na cozinha volta acima); mantém a correria pela sala
    const q = prog(t, CORRE, TOMBO);
    const caiu = t >= TOMBO;
    const levantou = t >= LEVANTA;
    const queda = levantou ? 0 : -prog(t, TOMBO, TOMBO + 0.4) * (PI / 2 - 0.15);
    const atores: Ator[] = [
      { quem: "davi", pos: caiu ? [1.0, 0, 0.8] : lerp3([-8, 0, 0.8], [3.0, 0, 0.2], q), rotY: caiu ? -0.3 : PI / 2, ...(caiu ? {} : passo(t, 16, 0.8)),
        expr: caiu ? "medo" : "feliz", extra: GORRO, ...segurando, segura: <group position={[-0.35, -0.1, 0.35]} scale={0.55}>{travessa(0.5)}</group>,
        ...(k === 30 ? { bracoE: [-1.6, 0.6] as [number, number] } : {}) },
      { quem: "tio", pos: caiu ? [-0.8, 0, 1.0] : lerp3([-10, 0, 1.2], [1.2, 0, 0.6], q), rotY: caiu ? 0.3 : PI / 2, ...(caiu ? {} : passo(t, 14, 0.7)),
        expr: caiu ? "medo" : "feliz", extra: NOEL, ...(k === 31 ? { bracoD: [-1.6, -0.6] as [number, number] } : {}) },
    ];
    if (k >= 29) atores.push({ quem: "mae", pos: [-3.4, 0, -0.2], rotY: 0.6, expr: "brava", extra: GORRO, bracoD: [-2.5, 0.3],
      segura: <Chinelo3D pos={[0, 0, 0.2]} rot={[1.4, 0, 0]} esc={0.9} brilho={0.5} /> });
    if (k >= 32) atores.push({ quem: "pai", pos: [ARVORE[0] - 1.2, 0, ARVORE[2] + 1.2], rotY: -0.3, expr: levantou ? "medo" : "feliz", extra: GORRO, ...(levantou ? {} : bracosCima) });
    if (k >= 33) atores.push({ quem: "avo", pos: [-1.0, 0, 1.2], rotY: 0.5, expr: "feliz", extra: GORRO, bracoD: [-1.8, 0.6] });
    let cam: Plano = { pos: [0.4, 4.6, 9.8], alvo: [1.2, 2.0, -1.2], fov: 50 };
    if (k === 29) cam = close([-3.4, 0, -0.2], 0.6, 4.8, 3.6);
    if (k === 30) cam = close([1.0, 0, 0.8], -0.3, 4.6, 3.4);
    if (k === 31) cam = close([-0.8, 0, 1.0], 0.3, 4.6, 3.4);
    if (k === 32) cam = { pos: [7.6, 4.4, 4.2], alvo: [4.2, 2.6, -1.8], fov: 46 };
    if (k === 33) cam = lerpPlano({ pos: [7.6, 4.4, 4.2], alvo: [4.2, 2.6, -1.8], fov: 46 }, { pos: [6.6, 3.9, 2.6], alvo: [4.2, 2.8, -1.8], fov: 44 }, prog(t, S[33], FIM(33)));
    return {
      local: "sala", cam, atores, arvore: { rotZ: queda, enrolada: levantou },
      objs: levantou ? <PiscaPisca3D t={t} pos={[ARVORE[0] - 1.2, 0.6, ARVORE[2] + 1.2]} r={0.85} h={2.6} voltas={5} /> : null,
    };
  }

  // ── FINAL: meia-noite ──────────────────────────────────────────────────
  const o: Partial<Record<Pes, Partial<Ator>>> = {};
  let cam = MESA_CAM;
  const gigante = t >= GIGANTE;
  const todos = k === 42 && t < FIM(42) + 1.2;
  if (k === 34) { o.avo = { ...bracosCima }; cam = lerpPlano(MESA_CAM, closeMesa("avo", 6.0), prog(t, S[34] + 0.8, FIM(34))); }
  if (k === 35) { o.mae = { ...bracosAbertos }; cam = closeMesa("mae"); }
  if (k === 36) { o.davi = { ...segurando, expr: "medo", segura: pavePeq(0, true) }; cam = closeMesa("davi"); }
  if (k === 36 && t >= FIM(36)) { o.mae = { expr: "brava", ...segurando, segura: pavePeq(0, true) }; o.davi = { expr: "medo" }; cam = closeMesa("mae"); }
  if (k === 37) { o.tio = { expr: "feliz", ...bracosAbertos }; cam = closeMesa("tio", 4.6); }
  if (k === 38) { o.avo = { pos: [ARVORE[0] - 1.6, 0, ARVORE[2] + 1.6], rotY: -0.5, ...(gigante ? bracosCima : apontaDireita) }; cam = gigante ? { pos: [1.2, 5.0, 7.4], alvo: [3.6, 2.6, -1.8], fov: 48 } : closeMesa("avo"); }
  if (k === 39) { o.avo = { pos: [ARVORE[0] - 1.6, 0, ARVORE[2] + 1.6], rotY: -0.5 }; o.davi = { expr: "medo", ...bracosAbertos }; cam = closeMesa("davi"); }
  if (k === 40) { o.avo = { pos: [ARVORE[0] - 1.6, 0, ARVORE[2] + 1.6], rotY: -0.5, ...bracosAbertos }; cam = { pos: [7.8, 4.6, 3.6], alvo: [ARVORE[0] - 1.6, 2.4, ARVORE[2] + 1.6], fov: 42 }; }
  if (k === 41) { o.tio = { expr: "feliz", bracoD: [-1.8, -0.5] }; cam = closeMesa("tio"); }
  if (k === 42) { (Object.keys(LUG) as Pes[]).forEach((q) => { o[q] = { ...o[q], ...bracosCima, pos: soma(LUG[q].pos, [0, todos ? Math.abs(Math.sin(t * 9 + q.length)) * 0.3 : 0, 0]) }; }); cam = { pos: [0.6, 6.4, 9.6], alvo: [0, 1.8, -0.4], fov: 50 }; }
  if (k === 43) {
    o.mae = { expr: "brava", ...bracosCruzados };
    if (t >= APONTAM) (["mae", "pai", "avo", "tio"] as Pes[]).forEach((q) => { o[q] = { ...o[q], rotY: Math.atan2(LUG.davi.pos[0] - LUG[q].pos[0], LUG.davi.pos[2] - LUG[q].pos[2]), bracoD: [-1.6, 0.1] }; });
    cam = t < APONTAM ? closeMesa("mae") : { pos: [0.4, 5.6, 9.0], alvo: [0, 1.8, 0.8], fov: 48 };
  }
  if (k >= 38 && k !== 42) o.avo = { ...o.avo, pos: o.avo?.pos ?? LUG.avo.pos };
  if (k === 44) { o.davi = { pos: [0.4, 0, 3.2], rotY: 0, expr: "sono", bracoD: [-0.9, 0.9] }; }
  const cq = lin(t, FIM(44), CHINELO_FIM + 0.6);
  if (k === 44) cam = lerpPlano({ pos: [1.0, 3.8, 9.6], alvo: [1.0, 2.4, 3.0], fov: 46 }, { pos: [0.9, 3.3, 7.8], alvo: [0.9, 2.5, 3.0], fov: 44 }, prog(t, S[44], FIM(44)));
  const camPos = cam.pos;
  return {
    local: "ceia", cam,
    atores: naMesa(o),
    objs: (
      <>
        {gigante && k <= 41 && <group position={k === 38 ? lerp3([ARVORE[0] + 0.6, 0.2, ARVORE[2] - 0.4], [ARVORE[0] - 1.6, 2.0, ARVORE[2] + 2.6], prog(t, GIGANTE, GIGANTE + 0.8)) : [0.1, 1.45, 0.3]}>
          <Pave3D esc={k === 38 ? 1.6 : 1.1} rosto boca={0.4} />
        </group>}
        {gigante && k === 38 && <Brilhos t={t} pos={[ARVORE[0] - 1.6, 2.8, ARVORE[2] + 2.6]} raio={1.4} n={10} />}
        {k >= 42 && <Pave3D pos={[0.1, 1.45, 0.3]} esc={1.1} />}
        {k === 37 && <Caixa p={[LUG.tio.pos[0] - 0.4, 2.25, LUG.tio.pos[2] + 0.25]} s={[0.35, 0.12, 0.1]} cor="#b8742a" contorno={0} />}
        {k === 44 && (
          <group position={[1.9, 0, 3.4]}>
            {Array.from({ length: 22 }).map((_, i) => <Caixa key={i} p={[Math.sin(i * 1.3) * 0.08, 0.1 + i * 0.13, Math.cos(i * 1.1) * 0.06]} s={[1.1, 0.08, 1.1]} cor={i % 2 ? "#ffffff" : "#d6f0ff"} contorno={0.02} />)}
          </group>
        )}
        {k === 44 && t >= FIM(44) && <Chinelo3D pos={lerp3([-6, 3.5, -3], [camPos[0], camPos[1] - 0.1, camPos[2] - 0.6], cq)} rot={[cq * 4 + 1.2, cq * 6, 0]} esc={1.2} brilho={0.7} />}
      </>
    ),
  };
};

const Arvore: React.FC<{ t: number; rotZ?: number }> = ({ t, rotZ = 0 }) => (
  <group position={ARVORE} rotation={[0, 0, rotZ]}><ArvoreNatal3D t={t} esc={0.95} /></group>
);

const Set: React.FC<{ e: Estado; t: number }> = ({ e, t }) => {
  if (e.local === "sala") return (
    <Sala3D>
      <group position={SOFA}><Sofa3D esc={1.1} /></group>
      <group position={CADEIRA} rotation={[0, 0.35, 0]}><CadeiraBalanco3D /></group>
      {!e.arvore?.enrolada && <Arvore t={t} rotZ={e.arvore?.rotZ ?? 0} />}
      {e.arvore?.enrolada && <Arvore t={t} />}
    </Sala3D>
  );
  if (e.local === "ceia") return (
    <Sala3D>
      <MesaCeia3D t={t} arvore={false} vazia />
      <Arvore t={t} />
      <group position={CADEIRA} rotation={[0, 0.35, 0]}><CadeiraBalanco3D /></group>
    </Sala3D>
  );
  if (e.local === "cozinha") return <Cozinha3D t={t} pratos={6} />;
  return (
    <group>
      <Mundo3D t={t} />
      <Churrasqueira3D t={t} pos={GRELHA} esc={1.1} />
      <group position={[GRELHA[0], 1.9, GRELHA[2]]}>
        <Caixa s={[2.2, 0.25, 1.3]} cor="#ffffff" contorno={0.03} />
        <Caixa p={[0, 0.4, 0]} s={[1.6, 0.6, 0.9]} cor="#d62d3a" contorno={0.04} />
        <Caixa p={[0.6, 0.85, 0]} s={[0.3, 0.3, 0.3]} cor="#ffffff" contorno={0.02} />
      </group>
    </group>
  );
};

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const k = cenaDe(t >= LOOP0 ? 0.02 : t);
  const tr = soma(tremor(t, ALARME, 0.4, 0.1), tremor(t, TOMBO + 0.4, 0.4, 0.2), tremor(t, S[29], 0.3, 0.1));
  const falando = (q: string) => {
    if (t >= LOOP0) return false;
    const quem = QUEM[k];
    return (quem === q || (quem === "todos" && !q.startsWith("fig"))) && t < FIM(k) && t >= S[k];
  };
  const v = useVertical();
  const interno = e.local !== "quintal";
  // vertical: recua a câmera (o quadro em pé corta os lados), mas sem atravessar as paredes do set
  let camPos = v ? (e.cam.alvo.map((a, i) => a + (e.cam.pos[i] - a) * 1.5) as V3) : e.cam.pos;
  let fov = v ? Math.min(72, (e.cam.fov ?? 50) + 14) : e.cam.fov ?? 50;
  if (v && interno) {
    const preso: V3 = [Math.max(-8.1, Math.min(8.1, camPos[0])), Math.min(7.5, camPos[1]), Math.max(-4.2, camPos[2])];
    if (preso.some((x, i) => x !== camPos[i])) fov = Math.min(80, fov + 10);
    camPos = preso;
  }
  return (
    <>
      <Camera pos={soma(camPos, tr)} alvo={e.cam.alvo} fov={fov} />
      <ambientLight intensity={interno ? 0.55 : 0.5} color="#fff0e0" />
      <hemisphereLight args={["#cfefff", interno ? "#c99a6b" : "#7fbf5a", 0.6]} />
      <directionalLight position={[6, 12, 8]} intensity={1.3} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-16} />
      {interno && <pointLight position={[ARVORE[0], 3, ARVORE[2] + 1]} color="#ffd9a0" intensity={1.2} distance={9} />}
      <Set e={e} t={t} />
      <Atores atores={e.atores} t={t} falando={falando} />
      {e.objs}
    </>
  );
};

// ── 2D ─────────────────────────────────────────────────────────────────────
const Vinheta: React.FC = () => {
  const { t, fps } = useT();
  const v = useVertical();
  if (t < S[4] - 0.1 || t >= S[5] - 0.1) return null;
  const s = mola(t, S[4], fps, 9, 200);
  const sai = interpolate(t, [S[5] - 0.45, S[5] - 0.1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: v ? 260 : 60, opacity: sai }}>
      <div style={{ transform: `scale(${s}) rotate(-3deg)`, textAlign: "center" }}>
        <div style={{ fontFamily: "Poppins", fontWeight: 900, fontSize: v ? 96 : 150, color: COR.amarelo, lineHeight: 1, WebkitTextStroke: `22px ${COR.linha}`, paintOrder: "stroke fill",
          textShadow: `0 16px 0 ${COR.roxo}` }}>🏠 LÁ EM CASA</div>
        <div style={{ marginTop: 18, display: "inline-block", ...cartao, fontSize: v ? 34 : 44, padding: "8px 30px", background: "#d62d3a", color: "#ffffff" }}>🎄 EP 02 · NATAL NA CASA DA VÓ</div>
      </div>
    </AbsoluteFill>
  );
};

/** Papelzinho do amigo secreto: quem cada um tirou. */
const Papel: React.FC = () => {
  const { t, fps } = useT();
  const v = useVertical();
  const k = cenaDe(t);
  const nomes: Record<number, string> = { 12: "NANDO", 13: "ROSA", 16: "DAVI", 18: "MÃE 😱" };
  const n = nomes[k];
  if (!n) return null;
  const s = mola(t, S[k], fps, 10, 220);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: v ? 300 : 70, display: "flex", justifyContent: "center", transform: `scale(${s}) rotate(-3deg)` }}>
      <div style={{ ...cartao, background: "#fffbe8", padding: "10px 36px", textAlign: "center" }}>
        <div style={{ fontSize: 30, color: "#8a7a5a" }}>🎁 AMIGO SECRETO</div>
        <div style={{ fontSize: 72, color: COR.vermelho }}>{n}</div>
      </div>
    </div>
  );
};

const Carteira: React.FC = () => {
  const { t, fps } = useT();
  const v = useVertical();
  if (cenaDe(t) !== 19) return null;
  const s = mola(t, S[19] + 0.4, fps, 10, 220);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: v ? 320 : 90, display: "flex", justifyContent: "center", transform: `scale(${s})` }}>
      <div style={{ ...cartao, background: "#e9fbe3", padding: "10px 36px", fontSize: 64 }}>💰 R$ 2,00 + 🍬</div>
    </div>
  );
};

const Alarme: React.FC = () => {
  const { t } = useT();
  if (t < ALARME || t >= S[8]) return null;
  const o = 0.28 * (Math.sin((t - ALARME) * 12) > 0 ? 1 : 0);
  return <AbsoluteFill style={{ background: "#ff2030", opacity: o }} />;
};

const BANNERS: Banner[] = [
  { t0: CADEADO, t1: S[4], txt: "🔒 SÓ À MEIA-NOITE", y: 90, tam: 96 },
  { t0: ALARME, t1: S[7], txt: "🚨 ALARME DE INCÊNDIO", y: 90, tam: 96, cor: "#ffffff" },
  { t0: GRILO, t1: S[11], txt: "🦗 cri... cri...", y: 120, tam: 90, cor: "#ffffff" },
  { t0: S[22] + 0.2, t1: S[23], txt: "🕵️ MISSÃO PAVÊ", y: 90, tam: 100 },
  { t0: VE_TIO, t1: S[26], txt: "😱 METADE?!", y: 90, tam: 110, cor: COR.vermelho },
  { t0: TOMBO + 0.2, t1: S[29], txt: "💥 TIMBER!", y: 110, tam: 120 },
  { t0: S[34], t1: S[35], txt: "🕛 MEIA-NOITE! 🎄", y: 90, tam: 100, cor: "#ffffff" },
  { t0: FIM(36), t1: S[37], txt: "🎁 ...", y: 110, tam: 110, cor: "#ffffff" },
  { t0: GIGANTE + 0.3, t1: S[39], txt: "✨ A VÓ SEMPRE FAZ DOIS", y: 90, tam: 90 },
  { t0: S[42] + 0.3, t1: S[43], txt: "🎉 FELIZ NATAL!", y: 90, tam: 100, cor: "#ffffff" },
];

type Som = { t: number; s: string; v: number; r?: number };
const SONS: Som[] = [
  { t: 0.4, s: "aura", v: 0.35 }, { t: S[2] + 0.2, s: "aura", v: 0.3 },
  { t: S[3] + 0.3, s: "pop", v: 0.35 }, { t: CADEADO, s: "martelo", v: 0.5 },
  { t: S[4], s: "whoosh", v: 0.5 },
  { t: FUMACA, s: "grave", v: 0.4 }, { t: ALARME, s: "alarme", v: 0.5 }, { t: ALARME + 1.9, s: "alarme", v: 0.35 },
  { t: S[8] - 0.5, s: "campainha", v: 0.5 }, { t: GRILO, s: "grilo", v: 0.6 },
  { t: S[12] + 0.1, s: "pop", v: 0.4 }, { t: S[13] + 0.1, s: "pop", v: 0.4 }, { t: S[16] + 0.1, s: "pop", v: 0.4 }, { t: S[18] + 0.1, s: "risco", v: 0.45 },
  { t: S[19] + 0.4, s: "contagem", v: 0.3 }, { t: LAMPADA, s: "plim", v: 0.5 },
  { t: S[22], s: "tecla", v: 0.2 }, { t: ABRE, s: "pop", v: 0.45 }, { t: VE_TIO, s: "erro", v: 0.4 },
  { t: FIM(28), s: "whoosh", v: 0.5 }, { t: TOMBO + 0.35, s: "impacto", v: 0.75 },
  { t: S[29], s: "martelo", v: 0.4 }, { t: LEVANTA, s: "aura", v: 0.4 },
  { t: S[34], s: "plim", v: 0.5 }, { t: FIM(36), s: "erro", v: 0.35 }, { t: GIGANTE, s: "aura", v: 0.55 },
  { t: S[42], s: "plim", v: 0.45 }, { t: APONTAM, s: "risco", v: 0.4 },
  { t: FIM(44) + 0.05, s: "whoosh", v: 0.55 }, { t: CHINELO_FIM + 0.5, s: "impacto", v: 0.7 },
];

export const LaEmCasaEp02: React.FC = () => {
  const { t } = useT();
  const k = cenaDe(t);
  const v = useVertical();
  const e = estado(Math.min(t, LOOP0 - 0.01));
  return (
    <AbsoluteFill style={{ background: e.local === "quintal" ? "linear-gradient(180deg, #4fb6ff 0%, #bfe7ff 70%)" : "#2a1f3d" }}>
      <ThreeCanvas width={v ? 1080 : 1920} height={v ? 1920 : 1080} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      <Alarme />
      {k > 4 && <Selo />}
      <Vinheta />
      <Papel />
      <Carteira />
      {BANNERS.map((b, i) => <Faixa3D key={i} {...b} {...(v ? { tam: Math.round(b.tam * 0.62), y: b.y + 260 } : {})} />)}
      <Flash picos={[TOMBO + 0.35, GIGANTE, CHINELO_FIM + 0.5]} />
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

// ── Shorts verticais ──────────────────────────────────────────────────────
const seg = (a: number, b: number): [number, number] => [a, b];
export const EP02_SHORTS: { id: string; titulo: string; trechos: [number, number][] }[] = [
  { id: "la-em-casa-ep02-short-1", titulo: "amigo secreto (pano de prato = ameaça)", trechos: [seg(S[11], S[12]), seg(S[16], S[22])] },
  { id: "la-em-casa-ep02-short-2", titulo: "tio de Papai Noel", trechos: [seg(S[5], S[11])] },
  { id: "la-em-casa-ep02-short-3", titulo: "missão pavê", trechos: [seg(S[22], S[34])] },
  { id: "la-em-casa-ep02-short-4", titulo: "a vó sempre faz dois (loop)", trechos: [seg(S[35], LOOP0)] },
];
export const LaEmCasaEp02Short: React.FC<{ trechos: [number, number][] }> = ({ trechos }) => <CorteVertical trechos={trechos} Ep={LaEmCasaEp02} />;

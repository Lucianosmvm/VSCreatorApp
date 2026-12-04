import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tl from "../../public/videos/imagina-so-27-cachorro-engoliu-a-mae-mx9cwnnh/timeline.json";
import { COR, mola, rampa, useT } from "./Bloco";
import { Boneco3D, Brilhos, Caixa, Camera, Controle3D, Pia3D, Tigela3D, type Expr, VIVO, closeRosto, exprSeq, tremor } from "./Bloco3D";
import { Brocolis3D, Poof3D, Sofa3D, TV3D } from "./Objetos3D";
import { Sala3D } from "../laemcasa/Kit";
import { Chave3D, Faixa3D, Flash, Legenda3D, Marca3D, chavesAuto, montarFala, type Banner } from "./Camada2D";

// Imagina Só #27: "E se o seu CACHORRO engolisse a sua MÃE? 🐶😱" — padrão novo (modelo Skylox; versão nossa do
// "Pet swallowed your mom", 803 mil). O Bolinha engole a mãe e passa a mandar na casa com a voz dela; contador
// "🏠 ARRUMAÇÃO" fixo (0% → 100%), virada "E aí…" com saudade do abraço, espirro, abraço e loop: ele abre a boca de novo.

const PASTA = "videos/imagina-so-27-cachorro-engoliu-a-mae-mx9cwnnh/";
const F = montarFala(tl, { vel: 1.05, inicio: 0.3 });
const { S, W } = F;
const PI = Math.PI;

type V3 = [number, number, number];
type Tipo = "mae" | "filho" | "pai" | "avo";
type Ator = {
  pos: V3; rotY?: number; expr?: Expr; bracoE?: [number, number]; bracoD?: [number, number]; pernaE?: number; pernaD?: number;
  cabeca?: [number, number]; segura?: React.ReactNode; rot?: V3; coroa?: boolean; suor?: number; lagrimas?: number; bochecha?: number;
  camisaCor?: string; boneCor?: string; calcaCor?: string;
};
type Plano = { pos: V3; alvo: V3; fov?: number };

// ── marcos ───────────────────────────────────────────────────────────────
const ENGOLIU = W(0, "engoliu"), INTEIRA = W(0, "Inteira");
const REDONDO = W(1, "redondo"), VOZ = W(1, "voz"), QUEM = W(1, "quem"), BAGUNCA = W(1, "bagunça");
const FAXINA = W(2, "faxina"), BARRIGA = W(2, "barriga");
const RECUSOU = W(3, "recusou"), BROCOLIS = W(3, "brócolis");
const CARTEIRO = W(4, "carteiro"), BOMDIA = W(4, "bom");
const VIDEOGAME = W(5, "videogame"), DESLIGOU = W(5, "desligou");
const RISADA = W(6, "risada"), MANDOU = W(6, "mandou"), LOUCA = W(6, "louça");
const ARRUMADA = W(7, "arrumada");
const NOITE = W(8, "noite"), ABRACO8 = W(8, "abraço");
const COCEGAS = W(9, "cócegas"), ATCHIM = W(9, "Atchim");
const VOANDO = W(10, "voando"), ABRACO = W(10, "abraço"), APERTADO = W(10, "apertado");
const OLHOU = W(11, "olhou"), ABRIU = W(11, "abriu"), BOCA = W(11, "boca");
const LOOP0 = BOCA + 0.6;
export const CACHORRO_MAE_DUR = LOOP0 + 0.8;

const ease = Easing.out(Easing.cubic);
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const prog = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);

/** % de arrumação da casa (recurso fixo de tela) */
const arrumacao = (t: number): number => {
  if (t >= LOOP0 || t < FAXINA) return 0;
  if (t < S[3]) return Math.round(rampa(t, FAXINA, BARRIGA + 0.4, 0, 25));
  if (t < S[4]) return Math.round(rampa(t, BROCOLIS, BROCOLIS + 0.4, 25, 45));
  if (t < S[5]) return Math.round(rampa(t, BOMDIA, BOMDIA + 0.4, 45, 60));
  if (t < S[6]) return Math.round(rampa(t, DESLIGOU, DESLIGOU + 0.4, 60, 75));
  if (t < S[7]) return Math.round(rampa(t, LOUCA, LOUCA + 0.4, 75, 90));
  return Math.round(rampa(t, ARRUMADA - 0.3, ARRUMADA + 0.3, 90, 100));
};

// ── posições ──────────────────────────────────────────────────────────────
const DOG: V3 = [0, 0, 0.6];
const DOG_ESC = 1.8;
/** centro da cabeça do Bolinha (para close) */
const cabecaDog = (barriga: number): V3 => [DOG[0], DOG[1] + (1.35 + barriga * 0.35) * DOG_ESC, DOG[2] + (0.75 + barriga * 0.15) * DOG_ESC];
const DAVI: V3 = [-2.6, 0, 1.4];
const PAI: V3 = [2.6, 0, 1.0];
const PIA: V3 = [-6.2, 0, -1.8];
const NO_CHAO = -0.68;
const SENT = { pernaE: -PI / 2, pernaD: -PI / 2 };
const bracosCima = { bracoE: [-2.9, -0.35] as [number, number], bracoD: [-2.9, 0.35] as [number, number] };
const abraco = { bracoE: [-1.6, 0.6] as [number, number], bracoD: [-1.6, -0.6] as [number, number] };
const rosto = (p: V3, rotY = 0, dist = 3.6): Plano => closeRosto(p, { rotY, dist });
const closeDog = (barriga: number, dist = 3.2): Plano => {
  const c = cabecaDog(barriga);
  return { pos: [c[0], c[1] + 0.4, c[2] + dist], alvo: [c[0], c[1] - 0.1, c[2]], fov: 46 };
};

// ── o Bolinha ─────────────────────────────────────────────────────────────
const PELO = "#c98a4a", FOCINHO = "#e0b07a", ORELHA = "#8a5a3c", LINHA = "#1d1530";
/** barriga 0..1 (redondo), boca 0..1, brava = sobrancelha da mãe, dorme = olhos fechados, pata = pata da frente levantada */
const Bolinha: React.FC<{ t: number; pos?: V3; rotY?: number; barriga?: number; boca?: number; brava?: boolean; dorme?: boolean; pata?: number; treme?: number; sapato?: boolean }> =
  ({ t, pos = DOG, rotY = 0, barriga = 0, boca = 0, brava = false, dorme = false, pata = 0, treme = 0, sapato = false }) => {
  const dx = Math.sin(t * 45) * 0.05 * treme;
  const hy = 1.35 + barriga * 0.35, hz = 0.75 + barriga * 0.15;
  return (
    <group position={[pos[0] + dx, pos[1], pos[2]]} rotation={[0, rotY, 0]} scale={DOG_ESC}>
      {[[-0.3, -0.45], [0.3, -0.45], [-0.3, 0.45]].map(([x, zz], i) => <Caixa key={i} p={[x, 0.3, zz]} s={[0.22, 0.6, 0.22]} cor={PELO} contorno={0.03} />)}
      <group position={[0.3, 0.6, 0.45]} rotation={[-pata * 1.6, 0, 0]}><Caixa p={[0, -0.3, 0]} s={[0.22, 0.6, 0.22]} cor={PELO} contorno={0.03} /></group>
      <Caixa p={[0, 0.8 + barriga * 0.35, 0]} s={[0.8 + barriga * 1.0, 0.6 + barriga * 0.8, 1.4 + barriga * 0.35]} cor={PELO} contorno={0.05} />
      {barriga > 0.3 && <Caixa p={[0, 0.62 + barriga * 0.3, 0.72 + barriga * 0.18]} s={[0.5 + barriga * 0.6, 0.4 + barriga * 0.5, 0.04]} cor={FOCINHO} contorno={0} />}
      <group position={[0, hy, hz]}>
        <Caixa s={[0.75, 0.7, 0.7]} cor={PELO} contorno={0.05} />
        <Caixa p={[0, -0.12, 0.42]} s={[0.4, 0.3, 0.3]} cor={FOCINHO} contorno={0.03} />
        <Caixa p={[0, -0.02, 0.58]} s={[0.14, 0.1, 0.04]} cor={LINHA} contorno={0} />
        <Caixa p={[0, -0.26, 0.5]} s={[0.3, 0.04 + boca * 0.3, 0.12]} cor="#5a1020" contorno={0} sombra={false} />
        {boca > 0.5 && <Caixa p={[0, -0.3 - boca * 0.06, 0.53]} s={[0.14, 0.05, 0.1]} cor="#ff7a9c" contorno={0} sombra={false} />}
        {sapato && <Caixa p={[0.05, -0.28, 0.62]} s={[0.24, 0.12, 0.3]} cor="#ff5fa2" contorno={0.02} />}
        {[-1, 1].map((l) => dorme
          ? <Caixa key={l} p={[l * 0.17, 0.1, 0.36]} s={[0.14, 0.03, 0.03]} cor={LINHA} contorno={0} sombra={false} />
          : <group key={l}>
              <Caixa p={[l * 0.17, 0.12, 0.36]} s={[0.12, 0.14, 0.03]} cor="#ffffff" contorno={0.015} sombra={false} />
              <Caixa p={[l * 0.17, 0.11, 0.38]} s={[0.06, 0.08, 0.02]} cor={LINHA} contorno={0} sombra={false} />
            </group>)}
        {brava && [-1, 1].map((l) => <Caixa key={l} p={[l * 0.17, 0.25, 0.37]} s={[0.16, 0.035, 0.02]} rot={[0, 0, l * 0.45]} cor={LINHA} contorno={0} sombra={false} />)}
        {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.38, 0.3, -0.05]} s={[0.12, 0.45, 0.3]} rot={[0, 0, l * 0.3]} cor={ORELHA} contorno={0.03} />)}
      </group>
      <group position={[0, 1.0 + barriga * 0.3, -0.72 - barriga * 0.18]} rotation={[0.6, Math.sin(t * 14) * 0.6, 0]}>
        <Caixa p={[0, 0.25, 0]} s={[0.12, 0.5, 0.12]} cor={PELO} contorno={0.03} />
      </group>
    </group>
  );
};
/** bolhas de sabão subindo (faxina) */
const Bolhas: React.FC<{ t: number; t0: number; pos: V3 }> = ({ t, t0, pos }) => (
  <>
    {Array.from({ length: 10 }).map((_, i) => {
      const d = (t - t0) * 0.9 - i * 0.12;
      if (d < 0) return null;
      const y = (d * 2.2) % 3;
      return <Caixa key={i} p={[pos[0] - 1.2 + ((i * 0.83) % 2.4), pos[1] + y, pos[2] + ((i * 0.37) % 0.8)]} s={[0.22, 0.22, 0.22]} cor="#dff4ff" contorno={0.02} opacidade={0.8} sombra={false} />;
    })}
  </>
);
const Pena: React.FC<{ pos: V3; rot?: V3 }> = ({ pos, rot = [0, 0, 0] }) => (
  <group position={pos} rotation={rot}>
    <Caixa s={[0.06, 0.9, 0.06]} cor="#ffffff" contorno={0.015} />
    <Caixa p={[0, 0.2, 0]} s={[0.26, 0.5, 0.04]} cor="#ffe9f3" contorno={0.015} />
  </group>
);

type Estado = { cam: Plano; atores: { a: Ator; tipo: Tipo }[]; objs?: React.ReactNode; luz?: number };
const davi = (o: Partial<Ator> = {}): { a: Ator; tipo: Tipo } => ({ tipo: "filho", a: { pos: DAVI, rotY: 0.5, expr: "feliz", ...o } });
const pai = (o: Partial<Ator> = {}): { a: Ator; tipo: Tipo } => ({ tipo: "pai", a: { pos: PAI, rotY: -0.5, expr: "feliz", ...o } });
const CARTEIRO_P: V3 = [3.2, 0, 1.6];

const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.05);
  const k = cenaDe(t);

  // ABERTURA e LOOP: boca aberta → engoliu
  if (k === 0) {
    const gulp = prog(t, ENGOLIU, ENGOLIU + 0.35);
    if (t >= INTEIRA - 0.1) {
      return { cam: rosto(DAVI, 0.5, 3.4), atores: [davi({ expr: "choque", ...bracosCima })], objs: <Bolinha t={t} barriga={1} boca={0} /> };
    }
    return { cam: closeDog(gulp, 4.2 + gulp * 1.0), atores: [], objs: <Bolinha t={t} barriga={gulp} boca={1 - gulp} sapato={t < ENGOLIU + 0.15} treme={t >= ENGOLIU && t < ENGOLIU + 0.4 ? 1 : 0} /> };
  }
  // redondo + a voz lá de dentro
  if (k === 1) {
    const fala = t >= QUEM - 0.1;
    return {
      cam: fala ? closeDog(1, 5.0) : { pos: [0, 4.4, 9.0], alvo: [0, 1.8, 0.6], fov: 50 },
      atores: fala ? [] : [davi({ expr: exprSeq(t, [[S[1], "choque"], [VOZ, "medo"]]) }), pai({ expr: exprSeq(t, [[S[1], "choque"], [VOZ, "medo"]]) })],
      objs: <Bolinha t={t} barriga={1} brava={fala} treme={fala ? 1 : t >= VOZ ? 0.4 : 0} boca={fala ? 0.3 + 0.3 * Math.abs(Math.sin(t * 18)) : 0} />,
    };
  }
  // faxina na barriga
  if (k === 2) {
    return {
      cam: { pos: lerp3([0, 4.4, 11.0], [0, 3.8, 9.2], prog(t, S[2], S[3])), alvo: [0, 2.0, 0.8], fov: 50 },
      atores: [],
      objs: <><Bolinha t={t} barriga={1} brava treme={0.5} /><Bolhas t={t} t0={FAXINA} pos={[0, 1.6, 1.4]} />{t >= BARRIGA && <Brilhos t={t} pos={[0, 2.0, 1.4]} raio={1.6} n={10} />}</>,
    };
  }
  // recusou a ração, só come brócolis
  if (k === 3) {
    const empurra = prog(t, RECUSOU, RECUSOU + 0.5);
    const brocolis = t >= BROCOLIS - 0.3;
    return {
      cam: brocolis ? closeDog(1, 4.8) : { pos: [1.4, 4.2, 10.4], alvo: [0.8, 1.4, 1.6], fov: 50 },
      atores: [],
      objs: <>
        <Bolinha t={t} barriga={1} brava={!brocolis} boca={brocolis ? Math.abs(Math.sin(t * 10)) : 0} pata={t >= RECUSOU && !brocolis ? 1 : 0} />
        <Tigela3D t={t} pos={[0.9 + empurra * 2.2, 0.2, 3.2]} rot={[0, 0, empurra * 0.8]} />
        {brocolis && <Brocolis3D pos={[0, 1.6, 3.4]} esc={0.7} />}
      </>,
    };
  }
  // bom dia pro carteiro
  if (k === 4) {
    return {
      cam: t < BOMDIA - 0.3 ? rosto(CARTEIRO_P, -0.6, 3.6) : { pos: [1.4, 3.6, 8.0], alvo: [1.4, 1.8, 0.8], fov: 50 },
      atores: [{ tipo: "pai", a: { pos: CARTEIRO_P, rotY: -0.6, camisaCor: "#ffd23f", boneCor: "#3f8cff", calcaCor: "#2b3f8c",
        expr: exprSeq(t, [[S[4], "medo"], [BOMDIA, "choque"], [BOMDIA + 0.6, "apaixonada"]]), bracoD: [-1.3, 0.3] } }],
      objs: <Bolinha t={t} barriga={1} rotY={0.5} pata={t >= BOMDIA - 0.1 ? 0.8 + Math.sin(t * 10) * 0.15 : 0} boca={t >= BOMDIA && t < BOMDIA + 0.5 ? 0.6 : 0} />,
    };
  }
  // videogame: ele desliga a TV com a pata
  if (k === 5) {
    const desligada = t >= DESLIGOU + 0.2;
    return {
      cam: desligada ? rosto(DAVI, 0.8, 3.6) : { pos: [-0.4, 4.6, 10.4], alvo: [1.2, 1.8, 1.0], fov: 54 },
      atores: [davi({ rotY: 0.8, expr: desligada ? exprSeq(t, [[DESLIGOU + 0.2, "choque"], [DESLIGOU + 0.8, "chorando"]]) : "maniaca", lagrimas: desligada ? 0.6 : 0,
        bracoE: [-1.4, -0.2], bracoD: [-1.4, 0.2], segura: <Controle3D esc={0.6} /> })],
      objs: <>
        <TV3D t={t} pos={[5.0, 0, 0.6]} rotY={-PI / 2} esc={0.8} modo={desligada ? "desligada" : "computador"} />
        <Bolinha t={t} barriga={1} pos={[3.0, 0, 2.6]} rotY={0.9} brava pata={t >= DESLIGOU - 0.1 ? 1 : 0} />
      </>,
    };
  }
  // o pai riu… e foi lavar a louça
  if (k === 6) {
    const lavando = t >= MANDOU - 0.1;
    return {
      cam: lavando ? rosto([PIA[0] + 1.4, 0, PIA[2]], -0.5, 4.0) : rosto(PAI, -0.5, 3.8),
      atores: [lavando
        ? { tipo: "pai", a: { pos: [PIA[0] + 1.4, 0, PIA[2]], rotY: -0.9, expr: t >= LOUCA ? "chorando" : "choque", lagrimas: t >= LOUCA ? 1 : 0, bracoE: [-1.2, -0.2], bracoD: [-1.2, 0.2] } }
        : pai({ expr: exprSeq(t, [[S[6], "maniaca"], [RISADA, "feliz"]]), bracoE: [-0.4, -0.5], bracoD: [-0.4, 0.5] })],
      objs: <>{lavando && <Pia3D t={t} pos={PIA} pratos={8} />}{lavando && <Bolinha t={t} barriga={1} pos={[PIA[0] + 3.4, 0, PIA[2] + 1.6]} rotY={-1.0} brava />}</>,
    };
  }
  // a casa nunca esteve tão arrumada
  if (k === 7) {
    return {
      cam: { pos: lerp3([0, 6.4, 11], [0, 4.6, 8.4], prog(t, S[7], S[8])), alvo: [0, 1.6, 0], fov: 52 },
      atores: [davi({ expr: "choque" }), pai({ expr: "tonta" })],
      objs: <><Bolinha t={t} barriga={1} brava /><Brilhos t={t} pos={[0, 3.2, 0]} raio={3.6} n={18} /></>,
      luz: 1.05,
    };
  }
  // VIRADA: de noite, saudade do abraço
  if (k === 8) {
    const SENTADO: V3 = [-2.6, NO_CHAO, 2.4];
    return {
      cam: t < ABRACO8 - 0.2 ? { pos: [-2.0, 4.0, 10.0], alvo: [-1.0, 1.4, 1.0], fov: 52 } : rosto(SENTADO, 0.4, 3.6),
      atores: [davi({ pos: SENTADO, rotY: 0.4, ...SENT, expr: "chorando", lagrimas: t >= ABRACO8 ? 1 : 0.4, bracoE: [-0.6, 0.2], bracoD: [-0.6, -0.2] })],
      objs: <Bolinha t={t} barriga={1} dorme />,
      luz: 0.5,
    };
  }
  // cócegas no nariz… ATCHIM!
  if (k === 9) {
    const c = cabecaDog(1);
    const espirro = t >= ATCHIM - 0.05;
    return {
      cam: closeDog(1, espirro ? 5.8 : 4.6),
      atores: [davi({ pos: [-1.6, 0, c[2] + 0.6], rotY: 0.9, expr: espirro ? "choque" : "maniaca", bracoD: [-1.7, 0.6] })],
      objs: <>
        <Bolinha t={t} barriga={espirro ? 1 - prog(t, ATCHIM, ATCHIM + 0.3) : 1} dorme={!espirro && t < COCEGAS} boca={espirro ? 1 : 0} treme={t >= COCEGAS ? 0.6 : 0} />
        {!espirro && <group scale={0.6}><Pena pos={[(c[0] - 0.7) / 0.6, (c[1] - 0.3) / 0.6, (c[2] + 0.9) / 0.6]} rot={[0.4, 0, -0.9 + Math.sin(t * 16) * 0.3]} /></group>}
        <Poof3D t={t} t0={ATCHIM} pos={[c[0], c[1] - 0.2, c[2] + 1.0]} />
      </>,
      luz: 0.6,
    };
  }
  // a mãe sai voando → abraço mais apertado do mundo
  if (k === 10) {
    const v = prog(t, S[10], VOANDO + 0.5);
    const abracou = t >= ABRACO - 0.2;
    const c = cabecaDog(0);
    const voo: V3 = [c[0] + (DAVI[0] + 1.1 - c[0]) * v, Math.max(0, c[1] - 1.2 + Math.sin(v * PI) * 2.4 - v * 1.2), c[2] + (DAVI[2] - c[2]) * v];
    return {
      cam: abracou ? { pos: [DAVI[0] + 0.6, 3.0, DAVI[2] + 4.6], alvo: [DAVI[0] + 0.6, 2.2, DAVI[2]], fov: 46 } : { pos: [-1.0, 3.8, 8.6], alvo: [-1.0, 2.0, 1.2], fov: 52 },
      atores: [
        davi({ rotY: 0.9, expr: abracou ? (t >= APERTADO ? "apaixonada" : "feliz") : "choque", bochecha: abracou ? 0.6 : 0, ...(abracou ? abraco : bracosCima) }),
        { tipo: "mae", a: { pos: abracou ? [DAVI[0] + 1.1, 0, DAVI[2]] : voo, rotY: -PI / 2 - 0.2, coroa: true, rot: abracou ? [0, 0, 0] : [0, 0, -v * PI * 2],
          expr: abracou ? "apaixonada" : "maniaca", bochecha: abracou ? 0.6 : 0, ...abraco } },
      ],
      objs: <><Bolinha t={t} /><Brilhos t={t} pos={[DAVI[0] + 0.6, 3.2, DAVI[2]]} raio={1.4} n={abracou ? 12 : 0} cor="#ffb3d1" /></>,
      luz: 0.9,
    };
  }
  // ele olha pra ela de novo… e abre a boca
  const boca = prog(t, ABRIU - 0.1, BOCA + 0.2);
  return {
    cam: t < OLHOU + 0.4 ? { pos: [-1.0, 4.0, 10.0], alvo: [-1.0, 1.8, 1.0], fov: 50 } : closeDog(0, 4.2),
    atores: t < OLHOU + 0.4 ? [davi({ rotY: 0.9, expr: "apaixonada", ...abraco }),
      { tipo: "mae", a: { pos: [DAVI[0] + 1.1, 0, DAVI[2]], rotY: -PI / 2 - 0.2, coroa: true, expr: exprSeq(t, [[S[11], "apaixonada"], [OLHOU, "choque"]]), ...abraco } }] : [],
    objs: <Bolinha t={t} rotY={t < OLHOU + 0.4 ? -0.4 : 0} boca={boca} />,
  };
};

const Personagem: React.FC<{ a: Ator; tipo: Tipo }> = ({ a, tipo }) => (
  <group position={a.pos} rotation={a.rot ?? [0, 0, 0]}>
    <Boneco3D tipo={tipo} rotY={a.rotY} expr={a.expr} bracoE={a.bracoE} bracoD={a.bracoD} pernaE={a.pernaE} pernaD={a.pernaD}
      cabeca={a.cabeca} segura={a.segura} coroa={a.coroa} suor={a.suor} lagrimas={a.lagrimas} bochecha={a.bochecha}
      camisaCor={a.camisaCor} boneCor={a.boneCor} calcaCor={a.calcaCor} />
  </group>
);

const TREMORES: [number, number, number][] = [[ENGOLIU, 0.4, 0.12], [QUEM, 0.5, 0.08], [DESLIGOU, 0.3, 0.08], [ATCHIM, 0.5, 0.2], [ABRIU, 0.3, 0.08]];

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const tr = soma([0, 0, 0], ...TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp)));
  const luz = e.luz ?? 1;
  const k = t >= LOOP0 ? 0 : cenaDe(t);
  const quente = k === 10 || k === 11;
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} />
      <ambientLight intensity={VIVO.luz.ambiente * luz} color={quente ? "#ffe0ef" : k === 8 || k === 9 ? "#c8c8f0" : "#ffffff"} />
      <hemisphereLight args={["#e6f6ff", "#ffd9ec", 0.55 * luz]} />
      <directionalLight position={[6, 12, 8]} intensity={VIVO.luz.sol * luz} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} />
      <Sala3D />
      <Sofa3D pos={[0, 0, -3.4]} />
      {e.atores.map((x, i) => <Personagem key={i} a={x.a} tipo={x.tipo} />)}
      {e.objs}
    </>
  );
};

// ── camada 2D ─────────────────────────────────────────────────────────────
const cartao: React.CSSProperties = { background: "#ffffff", border: `8px solid ${COR.linha}`, borderRadius: 30, boxShadow: "0 12px 0 rgba(0,0,0,.25)",
  fontFamily: "Poppins", fontWeight: 900, color: COR.linha };
const contorno = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${COR.linha}`, paintOrder: "stroke fill" });

/** Medidor "🏠 ARRUMAÇÃO" no alto, o vídeo todo. */
const Arrumacao: React.FC = () => {
  const { t, fps } = useT();
  const n = arrumacao(t);
  const marcos = [FAXINA, BROCOLIS, BOMDIA, DESLIGOU, LOUCA, ARRUMADA, LOOP0];
  const ult = Math.max(0, ...marcos.filter((m) => t >= m));
  const pop = 1 + 0.2 * (1 - Math.min(1, mola(t, ult, fps, 9, 300)));
  const cheio = n >= 100;
  const cor = cheio ? "#ffd23f" : n >= 60 ? "#5ad35a" : n > 0 ? "#7fd3ff" : "#ffffff";
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", transform: `scale(${pop})` }}>
      <div style={{ ...cartao, padding: "10px 24px", display: "flex", alignItems: "center", gap: 18, whiteSpace: "nowrap",
        boxShadow: cheio ? "0 0 40px #ffd23f, 0 12px 0 rgba(0,0,0,.25)" : cartao.boxShadow }}>
        <span style={{ fontSize: 52 }}>🏠</span>
        <div style={{ width: 360, height: 44, borderRadius: 22, border: `6px solid ${COR.linha}`, background: "#e8e8f0", overflow: "hidden" }}>
          <div style={{ width: `${n}%`, height: "100%", background: cor }} />
        </div>
        <span style={{ fontSize: 54, minWidth: 140, textAlign: "right" }}>{n}%</span>
      </div>
    </div>
  );
};

const BANNERS: Banner[] = [
  { t0: QUEM - 0.1, t1: S[2], txt: "🗣️ VOZ DA MÃE", y: 330, tam: 96 },
  { t0: FAXINA, t1: S[3], txt: "🧽 FAXINA NA BARRIGA", y: 330, tam: 84, cor: "#7fd3ff" },
  { t0: BROCOLIS, t1: S[4], txt: "🥦 SÓ BRÓCOLIS", y: 330, tam: 96, cor: "#5ad35a" },
  { t0: BOMDIA, t1: S[5], txt: "☀️ BOM DIA, SEU CARTEIRO", y: 330, tam: 74 },
  { t0: DESLIGOU + 0.2, t1: S[6], txt: "📺 DESLIGADO", y: 330, tam: 96, cor: COR.vermelho },
  { t0: LOUCA, t1: S[7], txt: "🍽️ PAI NA LOUÇA", y: 330, tam: 92 },
  { t0: ARRUMADA, t1: S[8], txt: "✨ CASA 100% ✨", y: 330, tam: 96 },
  { t0: ATCHIM, t1: S[10], txt: "🤧 ATCHIM!", y: 330, tam: 120, cor: "#ffffff" },
  { t0: APERTADO, t1: S[11], txt: "❤️ ABRAÇO NÍVEL MÁXIMO", y: 330, tam: 78, cor: "#ff9ec4" },
];
const CHAVES = chavesAuto(F).filter((c) => c.txt.length > 1 && !BANNERS.some((b) => c.t >= b.t0 - 0.3 && c.t <= b.t1)).map((c) => ({ ...c, dur: 1.4 }));

const SONS: { t: number; s: string; v: number }[] = [
  { t: ENGOLIU, s: "impacto", v: 0.5 }, { t: INTEIRA, s: "grave", v: 0.4 },
  { t: REDONDO, s: "pop", v: 0.45 }, { t: QUEM, s: "martelo", v: 0.4 },
  { t: FAXINA, s: "aura", v: 0.35 }, { t: BARRIGA, s: "plim", v: 0.4 },
  { t: RECUSOU, s: "risco", v: 0.35 }, { t: BROCOLIS, s: "pop", v: 0.4 },
  { t: BOMDIA, s: "plim", v: 0.4 }, { t: DESLIGOU + 0.15, s: "erro", v: 0.45 },
  { t: RISADA, s: "tecla", v: 0.3 }, { t: LOUCA, s: "martelo", v: 0.4 },
  { t: ARRUMADA, s: "contagem", v: 0.45 }, { t: NOITE, s: "grave", v: 0.35 },
  { t: COCEGAS, s: "piu", v: 0.35 }, { t: ATCHIM, s: "impacto", v: 0.6 },
  { t: VOANDO, s: "whoosh", v: 0.45 }, { t: ABRACO, s: "aura", v: 0.45 },
  { t: OLHOU, s: "risco", v: 0.35 }, { t: ABRIU, s: "grave", v: 0.45 }, { t: LOOP0, s: "whoosh", v: 0.4 },
];

export const ImaginaSoCachorroMae3D: React.FC = () => {
  const { t } = useT();
  const loop = t >= LOOP0;
  const k = loop ? 0 : cenaDe(t);
  const quente = k === 10 || k === 11;
  const noite = k === 8 || k === 9;
  return (
    <AbsoluteFill style={{ background: quente ? VIVO.ceuRosa : noite ? "#3a3a6e" : VIVO.ceu }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      {quente && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(255,160,200,0) 50%, rgba(255,120,180,0.35) 100%)" }} />}
      {noite && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(30,30,80,0) 40%, rgba(30,30,80,0.45) 100%)" }} />}
      <Marca3D />
      <Arrumacao />
      {BANNERS.map((b, i) => <Faixa3D key={i} {...b} />)}
      {!loop && <Chave3D chaves={CHAVES} y={1200} tam={160} />}
      {!loop && <Legenda3D fala={F} fim={LOOP0} top={1480} escala={0.72} />}
      <Flash picos={[ATCHIM, ARRUMADA]} />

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

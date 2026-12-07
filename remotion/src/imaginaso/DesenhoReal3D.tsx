import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tl from "../../public/videos/imagina-so-28-desenho-vira-real-mxd46c39/timeline.json";
import { COR, mola, useT } from "./Bloco";
import { Boneco3D, Brilhos, Caixa, Camera, type Expr, VIVO, closeRosto, exprSeq, tremor } from "./Bloco3D";
import { Bolo3D, Explosao3D, Lapis3D, Mesa3D, Poof3D, Sofa3D } from "./Objetos3D";
import { Rua3D } from "./Cenarios3D";
import { Sala3D } from "../laemcasa/Kit";
import { Chave3D, Faixa3D, Flash, Legenda3D, Marca3D, chavesAuto, montarFala, type Banner } from "./Camada2D";

// Imagina Só #28: "E se tudo que você DESENHASSE virasse REAL? ✏️" — padrão novo (modelo Skylox). Lápis mágico:
// sorvete, skate-foguete, carro de 3 rodas do pai, gato quadrado da vó, dragão de giz sem coleira (caos), virada "E aí…"
// com a mãe pegando o lápis (borracha gigante + família no sofá) e loop: você pega o lápis de novo.
// Contador fixo "✏️ DESENHOS VIVOS". Desenhos com contorno grosso e cor forte (cara de giz de cera).

const PASTA = "videos/imagina-so-28-desenho-vira-real-mxd46c39/";
const F = montarFala(tl, { vel: 1.05, inicio: 0.3 });
const { S, W } = F;
const PI = Math.PI;

type V3 = [number, number, number];
type Tipo = "mae" | "filho" | "pai" | "avo";
type Ator = {
  pos: V3; rotY?: number; expr?: Expr; bracoE?: [number, number]; bracoD?: [number, number]; pernaE?: number; pernaD?: number;
  cabeca?: [number, number]; segura?: React.ReactNode; rot?: V3; coroa?: boolean; suor?: number; lagrimas?: number; bochecha?: number;
};
type Plano = { pos: V3; alvo: V3; fov?: number };

// ── marcos ───────────────────────────────────────────────────────────────
const DESENHA0 = W(0, "desenha"), REAL0 = W(0, "real");
const SORVETE = W(1, "sorvete"), PULOU = W(1, "pulou"), GELADINHO = W(1, "geladinho");
const SKATE = W(2, "skate"), FOGUETE = W(2, "foguete"), VOANDO2 = W(2, "voando");
const CARRO = W(3, "carro"), DESENHOU3 = W(3, "desenhou"), TRES = W(3, "três");
const GATINHO = W(4, "gatinho"), SAIU4 = W(4, "Saiu"), QUADRADO = W(4, "quadrado");
const DRAGAO = W(5, "dragão"), ESQUECEU = W(5, "esqueceu"), COLEIRA = W(5, "coleira");
const VOANDO6 = W(6, "voando"), CASA6 = W(6, "casa");
const BOLO = W(7, "bolo"), CORTINA = W(7, "cortina"), SOFA7 = W(7, "sofá"), PAI7 = W(7, "pai");
const MAE8 = W(8, "mãe"), LAPIS8 = W(8, "lápis");
const BORRACHA = W(9, "borracha"), APAGOU = W(9, "apagou"), BAGUNCA = W(9, "bagunça");
const FAMILIA = W(10, "família"), SOFA10 = W(10, "sofá");
const PEGOU = W(11, "pegou"), LAPIS11 = W(11, "lápis"), NOVO = W(11, "novo");
const LOOP0 = NOVO + 0.6;
export const DESENHO_REAL_DUR = LOOP0 + 0.8;

const ease = Easing.out(Easing.cubic);
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const prog = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);
const pop = (t: number, t0: number) => (t < t0 ? 0 : Math.min(1.15, prog(t, t0, t0 + 0.25) * 1.15) - Math.max(0, prog(t, t0 + 0.25, t0 + 0.4)) * 0.15);

/** desenhos vivos (recurso fixo de tela) */
const desenhos = (t: number): { n: number; alerta: boolean; amor: boolean } => {
  if (t >= LOOP0) return { n: 0, alerta: false, amor: false };
  if (t >= FAMILIA) return { n: 1, alerta: false, amor: true };
  if (t >= APAGOU + 0.4) return { n: 0, alerta: false, amor: false };
  const marcos = [PULOU, SKATE, DESENHOU3, SAIU4, DRAGAO];
  const n = marcos.filter((m) => t >= m).length;
  return { n, alerta: n >= 5, amor: false };
};

// ── posições ──────────────────────────────────────────────────────────────
const DAVI: V3 = [0, 0, 0.6];
const MAE: V3 = [1.6, 0, 0.4];
const VO: V3 = [-0.8, 0, 0.6];
const CALCADA: V3 = [0, 0, -2.8];
const SOFA: V3 = [0, 0, -3.0];
const NO_SOFA = 0.25;
const SENT = { pernaE: -PI / 2, pernaD: -PI / 2 };
const bracosCima = { bracoE: [-2.9, -0.35] as [number, number], bracoD: [-2.9, 0.35] as [number, number] };
const desenhando = { bracoD: [-1.5 + 0.0, 0.2] as [number, number] };
const rosto = (p: V3, rotY = 0, dist = 3.6): Plano => closeRosto(p, { rotY, dist });
const lapis = <Lapis3D esc={2.6} rot={[0.5, 0, 0]} />;

// ── desenhos (contorno grosso = giz de cera) ──────────────────────────────
const G = 0.07; // contorno de giz
const Papel: React.FC<{ pos: V3; rotY?: number; rabisco?: number }> = ({ pos, rotY = 0, rabisco = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <Caixa s={[1.3, 0.95, 0.03]} cor="#ffffff" contorno={0.03} />
    {Array.from({ length: Math.round(rabisco * 5) }).map((_, i) => (
      <Caixa key={i} p={[-0.4 + i * 0.2, -0.1 + Math.sin(i * 2) * 0.2, 0.03]} s={[0.22, 0.05, 0.01]} rot={[0, 0, i * 0.7]} cor={["#ff5fa2", "#3f8cff", "#5ad35a", "#ffd23f", "#ff8a3d"][i % 5]} contorno={0} sombra={false} />
    ))}
  </group>
);
const Sorvete: React.FC<{ pos: V3; esc?: number }> = ({ pos, esc = 1 }) => (
  <group position={pos} scale={esc}>
    <Caixa p={[0, 0, 0]} s={[0.34, 0.6, 0.34]} rot={[0, PI / 4, 0]} cor="#e0a35a" contorno={G} />
    <Caixa p={[0, 0.45, 0]} s={[0.56, 0.4, 0.56]} cor="#ff9ec4" contorno={G} />
    <Caixa p={[0, 0.82, 0]} s={[0.46, 0.36, 0.46]} cor="#fff6e0" contorno={G} />
    <Caixa p={[0, 1.08, 0]} s={[0.14, 0.14, 0.14]} cor="#e0364f" contorno={0.03} />
  </group>
);
const Skate: React.FC<{ pos: V3; t: number; rotY?: number }> = ({ pos, t, rotY = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <Caixa s={[0.7, 0.12, 1.9]} cor="#7b4bd6" contorno={G} />
    {[-0.7, 0.7].flatMap((z) => [-0.25, 0.25].map((x) => <Caixa key={`${x}${z}`} p={[x, -0.15, z]} s={[0.14, 0.16, 0.16]} cor="#ffd23f" contorno={0.03} />))}
    <Caixa p={[0, 0.25, -1.0]} s={[0.4, 0.4, 0.8]} cor="#b8c0cc" contorno={G} />
    <Caixa p={[0, 0.25, -1.55 - Math.abs(Math.sin(t * 30)) * 0.2]} s={[0.3, 0.3, 0.4 + Math.abs(Math.sin(t * 30)) * 0.3]} cor="#ff8a3d" contorno={0} sombra={false} />
    <Caixa p={[0, 0.25, -1.9]} s={[0.18, 0.18, 0.3]} cor="#ffd23f" contorno={0} sombra={false} />
  </group>
);
/** carro desenhado: 3 rodas, então manca */
const CarroGiz: React.FC<{ pos: V3; inclina?: number; esc?: number }> = ({ pos, inclina = 0, esc = 1 }) => (
  <group position={pos} rotation={[0, 0, inclina]} scale={esc}>
    <Caixa p={[0, 0.8, 0]} s={[3.0, 0.8, 1.5]} cor="#ff4d5e" contorno={G} />
    <Caixa p={[-0.2, 1.5, 0]} s={[1.6, 0.7, 1.3]} cor="#ff4d5e" contorno={G} />
    <Caixa p={[-0.2, 1.5, 0.66]} s={[1.3, 0.5, 0.02]} cor="#bfe9ff" contorno={0.03} />
    {[[-1.0, 0.76], [1.0, 0.76], [-1.0, -0.76]].map(([x, z], i) => <Caixa key={i} p={[x, 0.36, z]} s={[0.7, 0.7, 0.24]} cor="#2a2a36" contorno={0.04} />)}
  </group>
);
const GatoQuadrado: React.FC<{ pos: V3; t: number; esc?: number; rotY?: number }> = ({ pos, t, esc = 1, rotY = 0 }) => (
  <group position={pos} scale={esc} rotation={[0, rotY, 0]}>
    <Caixa p={[0, 0.5, 0]} s={[1, 1, 1]} cor="#ff8a3d" contorno={G} />
    {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.32, 1.12, 0]} s={[0.24, 0.26, 0.2]} rot={[0, 0, l * -0.3]} cor="#ff8a3d" contorno={0.04} />)}
    {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.22, 0.66, 0.51]} s={[0.14, 0.18, 0.02]} cor={COR.linha} contorno={0} sombra={false} />)}
    <Caixa p={[0, 0.46, 0.51]} s={[0.12, 0.08, 0.02]} cor="#ff5fa2" contorno={0} sombra={false} />
    {[-1, 1].flatMap((l) => [0.42, 0.36].map((y) => <Caixa key={`${l}${y}`} p={[l * 0.5, y, 0.52]} s={[0.36, 0.02, 0.01]} cor={COR.linha} contorno={0} sombra={false} />))}
    <group position={[0.4, 0.7, -0.5]} rotation={[-0.6 + Math.sin(t * 6) * 0.3, 0, 0]}><Caixa p={[0, 0.3, 0]} s={[0.14, 0.7, 0.14]} cor="#ff8a3d" contorno={0.04} /></group>
  </group>
);
/** dragão de giz de cera (frente +z) */
const Dragao: React.FC<{ pos: V3; t: number; rotY?: number; esc?: number; boca?: number; fogo?: boolean }> = ({ pos, t, rotY = 0, esc = 1, boca = 0, fogo = false }) => {
  const asa = Math.sin(t * 9) * 0.6;
  return (
    <group position={pos} rotation={[0, rotY, 0]} scale={esc}>
      <Caixa p={[0, 1.0, 0]} s={[1.2, 1.1, 1.8]} cor="#5ad35a" contorno={G} />
      <Caixa p={[0, 0.85, 0.5]} s={[0.9, 0.8, 0.9]} cor="#ffd23f" contorno={0.04} />
      {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.4, 0.3, 0.3]} s={[0.3, 0.6, 0.3]} cor="#5ad35a" contorno={0.04} />)}
      <group position={[0, 1.8, 1.0]}>
        <Caixa s={[0.9, 0.8, 0.9]} cor="#5ad35a" contorno={G} />
        <Caixa p={[0, -0.15, 0.6]} s={[0.7, 0.45 + boca * 0.3, 0.5]} cor="#5ad35a" contorno={0.05} />
        <Caixa p={[0, -0.32, 0.86]} s={[0.5, 0.04 + boca * 0.25, 0.02]} cor="#5a1020" contorno={0} sombra={false} />
        {[-1, 1].map((l) => <group key={l}>
          <Caixa p={[l * 0.22, 0.12, 0.46]} s={[0.2, 0.22, 0.02]} cor="#ffffff" contorno={0.02} sombra={false} />
          <Caixa p={[l * 0.22, 0.1, 0.48]} s={[0.1, 0.14, 0.02]} cor={COR.linha} contorno={0} sombra={false} />
          <Caixa p={[l * 0.28, 0.55, -0.1]} s={[0.14, 0.4, 0.14]} rot={[-0.4, 0, l * 0.3]} cor="#ff5fa2" contorno={0.03} />
        </group>)}
        {fogo && [0, 1, 2].map((i) => {
          const d = (t * 3 + i * 0.33) % 1;
          return <Caixa key={i} p={[Math.sin(i * 3) * 0.1, -0.3, 1.0 + d * 2.0]} s={[0.4 + d * 0.5, 0.4 + d * 0.5, 0.4 + d * 0.5]} cor={i === 0 ? "#ffd23f" : "#ff8a3d"} contorno={0} sombra={false} opacidade={1 - d} />;
        })}
      </group>
      {[-1, 1].map((l) => <group key={l} position={[l * 0.6, 1.5, -0.1]} rotation={[0, 0, l * (0.4 + asa)]}>
        <Caixa p={[l * 0.7, 0, 0]} s={[1.4, 0.08, 1.0]} cor="#ff5fa2" contorno={0.05} />
      </group>)}
      <group position={[0, 1.0, -0.9]} rotation={[-0.5 + Math.sin(t * 4) * 0.2, 0, 0]}><Caixa p={[0, 0, -0.5]} s={[0.3, 0.3, 1.1]} cor="#5ad35a" contorno={0.04} /></group>
    </group>
  );
};
const Borracha: React.FC<{ pos: V3; esc?: number; rot?: V3 }> = ({ pos, esc = 1, rot = [0, 0, 0] }) => (
  <group position={pos} scale={esc} rotation={rot}>
    <Caixa s={[2.4, 1.2, 1.1]} cor="#ff9ec4" contorno={G} />
    <Caixa p={[0.5, 0, 0]} s={[0.7, 1.24, 1.14]} cor="#3f8cff" contorno={0.04} />
  </group>
);

type Estado = { cam: Plano; atores: { a: Ator; tipo: Tipo }[]; objs?: React.ReactNode; luz?: number; rua?: boolean; desloc?: number };
const davi = (o: Partial<Ator> = {}): { a: Ator; tipo: Tipo } => ({ tipo: "filho", a: { pos: DAVI, rotY: 0, expr: "feliz", ...o } });
const PAPEL: V3 = [0.9, 1.9, 1.5];

const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.05);
  const k = cenaDe(t);

  // ABERTURA e LOOP: close com o lápis mágico brilhando
  if (k === 0 || k === 11) {
    const e = k === 0
      ? exprSeq(t, [[0, "desconfiada"], [0.45, "estrabica"], [DESENHA0, "maniaca"], [REAL0, "orgulhosa"]])
      : exprSeq(t, [[S[11], "desconfiada"], [PEGOU, "maniaca"], [NOVO, "orgulhosa"]]);
    const pega = k === 0 || t >= PEGOU - 0.1;
    return {
      cam: rosto(DAVI, 0, k === 0 && t < DESENHA0 ? 2.9 : 3.4),
      atores: [davi({ expr: e, bracoD: pega ? [-2.3, 0.1] : [0, 0.12], segura: pega ? lapis : undefined })],
      objs: pega ? <Brilhos t={t} pos={[0.55, 3.0, 1.3]} raio={0.6} n={8} /> : undefined,
    };
  }
  // sorvete pula do papel
  if (k === 1) {
    const s = pop(t, PULOU);
    return {
      cam: { pos: [0.6, 3.0, 6.0], alvo: [0.6, 2.0, 0.8], fov: 50 },
      atores: [davi({ expr: exprSeq(t, [[S[1], "desconfiada"], [PULOU, "choque"], [GELADINHO, "apaixonada"]]), ...desenhando, segura: lapis, bochecha: t >= GELADINHO ? 0.5 : 0 })],
      objs: <>
        <Papel pos={PAPEL} rotY={-0.3} rabisco={Math.min(1, (t - S[1]) * 1.4)} />
        {s > 0 && <Sorvete pos={[PAPEL[0] + 0.1, PAPEL[1] + 0.2 + s * 0.5, PAPEL[2] + 0.5]} esc={s * 0.9} />}
        <Poof3D t={t} t0={PULOU} pos={[PAPEL[0], PAPEL[1], PAPEL[2] + 0.4]} />
      </>,
    };
  }
  // skate com foguete: indo pra escola voando
  if (k === 2) {
    const voa = t >= FOGUETE - 0.1;
    const y = voa ? 1.0 + Math.sin(t * 4) * 0.15 + prog(t, FOGUETE, FOGUETE + 0.6) * 0.8 : 0.3;
    return {
      rua: true, desloc: voa ? (t - FOGUETE) * 14 : 0,
      cam: { pos: [6.0, 3.6 + y * 0.5, 4.4], alvo: [0, 2.2 + y * 0.6, -1.4], fov: 52 },
      atores: [davi({ pos: [0, y + 0.2, CALCADA[2] + 1.2], rotY: PI / 2 - 0.4, expr: exprSeq(t, [[S[2], "orgulhosa"], [FOGUETE, "choque"], [VOANDO2 - 0.3, "maniaca"]]),
        ...(t >= VOANDO2 - 0.3 ? bracosCima : { bracoE: [-0.6, -0.9] as [number, number], bracoD: [-0.6, 0.9] as [number, number] }) })],
      objs: <><Skate pos={[0, y, CALCADA[2] + 1.2]} t={t} rotY={PI / 2 - 0.4} />{voa && <Brilhos t={t} pos={[-1.6, y + 0.3, CALCADA[2] + 0.6]} raio={0.6} n={6} cor="#ffd23f" />}</>,
    };
  }
  // o carro de 3 rodas do pai
  if (k === 3) {
    const s = pop(t, DESENHOU3 + 0.4);
    const manca = t >= TRES ? 0.18 + Math.sin(t * 8) * 0.04 : 0;
    const PAI: V3 = [-2.2, 0, CALCADA[2]];
    return {
      rua: true,
      cam: t < DESENHOU3 ? rosto(PAI, 0.5, 3.8) : { pos: [0.4, 3.6, 8.6], alvo: [0.4, 1.6, -1.0], fov: 52 },
      atores: [{ tipo: "pai", a: { pos: PAI, rotY: 0.5, expr: exprSeq(t, [[S[3], "apaixonada"], [DESENHOU3, "desconfiada"], [TRES, "choque"], [TRES + 0.6, "chorando"]]),
        lagrimas: t >= TRES + 0.6 ? 0.8 : 0, ...(t < DESENHOU3 ? bracosCima : {}) } }],
      objs: <>{s > 0 && <CarroGiz pos={[2.0, 0, -0.4]} inclina={manca} esc={s} />}<Poof3D t={t} t0={DESENHOU3 + 0.4} pos={[2.0, 1.0, -0.4]} /></>,
    };
  }
  // a vó e o gato quadrado
  if (k === 4) {
    const s = pop(t, SAIU4);
    return {
      cam: t < SAIU4 ? rosto(VO, 0.3, 3.8) : { pos: [0.2, 3.0, 6.6], alvo: [0.2, 1.4, 0.8], fov: 50 },
      atores: [{ tipo: "avo", a: { pos: VO, rotY: 0.3, expr: exprSeq(t, [[S[4], "orgulhosa"], [SAIU4, "choque"], [QUADRADO, "apaixonada"]]), bochecha: t >= QUADRADO ? 0.6 : 0,
        bracoE: [-1.4, -0.3], bracoD: [-1.4, 0.3] } }],
      objs: <>{s > 0 && <GatoQuadrado pos={[1.2, 0, 1.4]} t={t} esc={s * 0.9} rotY={-0.3} />}<Poof3D t={t} t0={SAIU4} pos={[1.2, 0.6, 1.4]} />
        {t >= QUADRADO && <Brilhos t={t} pos={[1.2, 1.4, 1.4]} raio={0.7} n={6} cor="#ffb3d1" />}</>,
    };
  }
  // o dragão… sem coleira
  if (k === 5) {
    const s = pop(t, DRAGAO);
    const esqueceu = t >= ESQUECEU - 0.1;
    return {
      cam: esqueceu ? rosto(DAVI, 0, 3.4) : { pos: [0.4, 3.8, 8.0], alvo: [0.6, 2.2, -0.6], fov: 52 },
      atores: [davi({ expr: esqueceu ? exprSeq(t, [[ESQUECEU - 0.1, "desconfiada"], [COLEIRA, "choque"]]) : "maniaca", segura: lapis, ...desenhando, suor: t >= COLEIRA ? 1 : 0 })],
      objs: <>{s > 0 && <Dragao pos={[1.8, 0, -1.6]} t={t} esc={s * 1.3} rotY={-0.3} />}<Poof3D t={t} t0={DRAGAO} pos={[1.8, 1.4, -1.6]} /></>,
    };
  }
  // o dragão sai voando pela casa
  if (k === 6) {
    const a = (t - S[6]) * 1.8;
    const dp: V3 = [Math.sin(a) * 3.0, 1.6 + Math.sin(t * 3) * 0.3, -0.8 + Math.cos(a) * 1.8];
    return {
      cam: { pos: [0, 4.4, 10.6], alvo: [0, 2.6, -0.4], fov: 56 },
      atores: [
        davi({ pos: [-1.4, 0, 1.4], rotY: 0.2, expr: "choque", ...bracosCima }),
        { tipo: "pai", a: { pos: [1.8, 0, 1.6], rotY: -0.3, expr: "medo", ...bracosCima } },
      ],
      objs: <Dragao pos={dp} t={t} esc={1.1} rotY={a + PI / 2} boca={0.5} fogo={t >= CASA6 - 0.2} />,
    };
  }
  // comeu o bolo, queimou a cortina, sentou no sofá do pai
  if (k === 7) {
    const MESA: V3 = [2.6, 0, 0.4];
    const sofa = t >= SOFA7 - 0.2;
    const queimou = t >= CORTINA;
    return {
      cam: sofa ? { pos: [0.4, 3.6, 6.2], alvo: [0.0, 2.0, -2.6], fov: 52 }
        : queimou ? { pos: [-2.0, 3.6, 4.4], alvo: [-4.2, 3.0, -4.2], fov: 52 }
        : { pos: [3.0, 3.6, 6.0], alvo: [2.4, 1.8, 0.0], fov: 50 },
      atores: t >= PAI7 - 0.2 ? [{ tipo: "pai", a: { pos: [2.4, 0, -0.6], rotY: -0.7, expr: "chorando", lagrimas: 1 } }] : [],
      objs: <>
        <Mesa3D pos={MESA} esc={0.8} />
        {t < BOLO + 0.2 && <Bolo3D pos={[MESA[0], 1.05, MESA[2]]} esc={0.8} />}
        {!queimou && !sofa && <Dragao pos={[MESA[0] - 0.4, 0, MESA[2] - 1.8]} t={t} esc={1.0} rotY={0.3} boca={t >= BOLO - 0.2 && t < BOLO + 0.3 ? 1 : 0.2} />}
        {queimou && !sofa && <Dragao pos={[-2.6, 0.2, -2.6]} t={t} esc={1.0} rotY={-0.8} boca={0.8} fogo />}
        {sofa && <Dragao pos={[SOFA[0], 0.5, SOFA[2] + 0.1]} t={t} esc={1.1} boca={0.1} />}
        <Caixa p={[-5.6, 3.6, -4.4]} s={[0.8, 2.6, 0.12]} cor={queimou ? "#2a2a36" : "#ff9ec4"} contorno={0.04} />
        <Caixa p={[-2.8, 3.6, -4.4]} s={[0.8, 2.6, 0.12]} cor={queimou ? "#2a2a36" : "#ff9ec4"} contorno={0.04} />
        <Explosao3D t={t} t0={CORTINA} pos={[-4.2, 3.4, -4.0]} esc={0.8} />
      </>,
    };
  }
  // VIRADA: a mãe pega o lápis
  if (k === 8) {
    return {
      cam: { pos: [MAE[0] - 1.4, 3.0, MAE[2] + (t < LAPIS8 ? 6.0 : 5.0)], alvo: [MAE[0], 2.5, MAE[2]], fov: 46 },
      atores: [{ tipo: "mae", a: { pos: MAE, rotY: -0.3, coroa: true, expr: exprSeq(t, [[S[8], "furiosa"], [MAE8, "desconfiada"], [LAPIS8, "orgulhosa"]]),
        bracoD: t >= LAPIS8 - 0.2 ? [-2.4, 0.1] : [0, 0.12], segura: t >= LAPIS8 - 0.2 ? lapis : undefined } }],
      objs: t >= LAPIS8 ? <Brilhos t={t} pos={[MAE[0] + 0.55, 3.0, MAE[2] + 0.7]} raio={0.6} n={8} cor="#ffb3d1" /> : undefined,
      luz: 0.95,
    };
  }
  // borracha gigante apaga a bagunça
  if (k === 9) {
    const passa = prog(t, APAGOU - 0.2, BAGUNCA + 0.4);
    const bx = -3.2 + passa * 9.5;
    const dragaoEsc = 1.1 * (1 - prog(t, APAGOU, APAGOU + 0.5));
    const sb = pop(t, BORRACHA);
    return {
      cam: { pos: [0.6, 4.6, 9.6], alvo: [0.4, 2.0, -1.0], fov: 54 },
      atores: [{ tipo: "mae", a: { pos: MAE, rotY: -0.3, coroa: true, expr: t >= APAGOU ? "orgulhosa" : "furiosa", bracoD: [-2.4, 0.1], segura: lapis } }],
      objs: <>
        {dragaoEsc > 0.02 && <Dragao pos={[SOFA[0], 0.5, SOFA[2] + 0.1]} t={t} esc={dragaoEsc} boca={0.6} />}
        {sb > 0 && <Borracha pos={[bx, 1.0 + Math.abs(Math.sin(passa * PI * 3)) * 0.4, -1.2]} esc={sb * 1.2} rot={[0, 0, Math.sin(passa * PI * 6) * 0.15]} />}
        {t >= APAGOU && <Brilhos t={t} pos={[bx - 1.0, 1.6, -1.2]} raio={1.6} n={12} />}
      </>,
    };
  }
  // família inteira junta no sofá novinho
  const s = pop(t, FAMILIA - 0.1);
  const y = NO_SOFA + (1 - Math.min(1, s)) * 2;
  return {
    cam: { pos: lerp3([0, 3.6, 9.6], [0, 3.2, 8.6], prog(t, S[10], S[11])), alvo: [0, 1.8, -2.4], fov: 54 },
    atores: [
      { tipo: "avo", a: { pos: [-2.0, y, -2.6], rotY: 0.2, ...SENT, expr: "apaixonada", bochecha: 0.5 } },
      { tipo: "filho", a: { pos: [-0.7, y, -2.5], rotY: 0.1, ...SENT, expr: "feliz", bochecha: 0.5, ...bracosCima } },
      { tipo: "mae", a: { pos: [0.6, y, -2.5], rotY: -0.1, ...SENT, coroa: true, expr: "apaixonada", bochecha: 0.5 } },
      { tipo: "pai", a: { pos: [1.9, y, -2.6], rotY: -0.2, ...SENT, expr: "feliz", bochecha: 0.5 } },
    ],
    objs: <>{t >= SOFA10 - 0.2 && <Brilhos t={t} pos={[0, 3.2, -2.4]} raio={2.6} n={14} cor="#ffd23f" />}<Poof3D t={t} t0={FAMILIA - 0.1} pos={[0, 1.6, -2.4]} /></>,
    luz: 1,
  };
};

const Personagem: React.FC<{ a: Ator; tipo: Tipo }> = ({ a, tipo }) => (
  <group position={a.pos} rotation={a.rot ?? [0, 0, 0]}>
    <Boneco3D tipo={tipo} rotY={a.rotY} expr={a.expr} bracoE={a.bracoE} bracoD={a.bracoD} pernaE={a.pernaE} pernaD={a.pernaD}
      cabeca={a.cabeca} segura={a.segura} coroa={a.coroa} suor={a.suor} lagrimas={a.lagrimas} bochecha={a.bochecha} />
  </group>
);

const TREMORES: [number, number, number][] = [[REAL0, 0.3, 0.08], [TRES, 0.3, 0.08], [DRAGAO + 0.1, 0.4, 0.12], [VOANDO6, 0.5, 0.1], [CORTINA, 0.4, 0.14], [APAGOU, 0.4, 0.1]];

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const tr = soma([0, 0, 0], ...TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp)));
  const luz = e.luz ?? 1;
  const k = t >= LOOP0 ? 0 : cenaDe(t);
  const quente = k >= 8 && k <= 10;
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} />
      <ambientLight intensity={VIVO.luz.ambiente * luz} color={quente ? "#ffe0ef" : "#ffffff"} />
      <hemisphereLight args={["#e6f6ff", "#ffd9ec", 0.55 * luz]} />
      <directionalLight position={[6, 12, 8]} intensity={VIVO.luz.sol * luz} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} />
      {e.rua ? <Rua3D desloc={e.desloc ?? 0} /> : <><Sala3D /><Sofa3D pos={SOFA} esc={1.3} /></>}
      {e.atores.map((x, i) => <Personagem key={i} a={x.a} tipo={x.tipo} />)}
      {e.objs}
    </>
  );
};

// ── camada 2D ─────────────────────────────────────────────────────────────
const cartao: React.CSSProperties = { background: "#ffffff", border: `8px solid ${COR.linha}`, borderRadius: 30, boxShadow: "0 12px 0 rgba(0,0,0,.25)",
  fontFamily: "Poppins", fontWeight: 900, color: COR.linha };
const contorno = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${COR.linha}`, paintOrder: "stroke fill" });

/** Contador "✏️ DESENHOS VIVOS: n" no alto, o vídeo todo. */
const Desenhos: React.FC = () => {
  const { t, fps } = useT();
  const d = desenhos(t);
  const marcos = [PULOU, SKATE, DESENHOU3, SAIU4, DRAGAO, APAGOU + 0.4, FAMILIA, LOOP0];
  const ult = Math.max(0, ...marcos.filter((m) => t >= m));
  const p = 1 + 0.22 * (1 - Math.min(1, mola(t, ult, fps, 9, 300)));
  const bg = d.amor ? "#ff9ec4" : d.alerta ? COR.vermelho : d.n > 0 ? "#ffd23f" : "#ffffff";
  const branco = d.amor || d.alerta;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", transform: `scale(${p})` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "6px 30px", fontSize: 72, whiteSpace: "nowrap", background: bg,
        color: branco ? "#ffffff" : COR.linha, ...(branco ? contorno(9) : {}) }}>{d.amor ? "❤️" : d.alerta ? "⚠️" : "✏️"} DESENHOS VIVOS: {d.n}</span>
    </div>
  );
};

const BANNERS: Banner[] = [
  { t0: GELADINHO, t1: S[2], txt: "🍦 SAIU DO PAPEL!", y: 330, tam: 92 },
  { t0: VOANDO2, t1: S[3], txt: "🚀 ESCOLA VOANDO", y: 330, tam: 92 },
  { t0: TRES, t1: S[4], txt: "🚗 3 RODAS", y: 330, tam: 104, cor: "#ffffff" },
  { t0: QUADRADO, t1: S[5], txt: "🐱 GATO QUADRADO", y: 330, tam: 90, cor: "#ff9ec4" },
  { t0: COLEIRA, t1: S[6], txt: "⚠️ SEM COLEIRA", y: 330, tam: 96, cor: COR.vermelho },
  { t0: SOFA7, t1: S[8], txt: "🐉 DONO DO SOFÁ", y: 330, tam: 96 },
  { t0: APAGOU, t1: S[10], txt: "🧽 APAGADO!", y: 330, tam: 104, cor: "#7fd3ff" },
  { t0: SOFA10, t1: S[11], txt: "❤️ FAMÍLIA DESENHADA", y: 330, tam: 82, cor: "#ff9ec4" },
];
const CHAVES = chavesAuto(F).filter((c) => c.txt.length > 1 && !BANNERS.some((b) => c.t >= b.t0 - 0.3 && c.t <= b.t1)).map((c) => ({ ...c, dur: 1.4 }));

const SONS: { t: number; s: string; v: number }[] = [
  { t: DESENHA0, s: "tecla", v: 0.35 }, { t: REAL0, s: "plim", v: 0.5 },
  { t: PULOU, s: "pop", v: 0.5 }, { t: FOGUETE, s: "whoosh", v: 0.45 }, { t: VOANDO2, s: "aura", v: 0.35 },
  { t: DESENHOU3 + 0.4, s: "pop", v: 0.45 }, { t: TRES, s: "erro", v: 0.4 },
  { t: SAIU4, s: "pop", v: 0.45 }, { t: QUADRADO, s: "plim", v: 0.4 },
  { t: DRAGAO, s: "impacto", v: 0.5 }, { t: COLEIRA, s: "grave", v: 0.45 },
  { t: VOANDO6, s: "whoosh", v: 0.45 }, { t: BOLO, s: "pop", v: 0.4 }, { t: CORTINA, s: "impacto", v: 0.45 }, { t: SOFA7, s: "risco", v: 0.4 },
  { t: S[8], s: "aura", v: 0.35 }, { t: LAPIS8, s: "plim", v: 0.45 },
  { t: BORRACHA, s: "pop", v: 0.45 }, { t: APAGOU, s: "whoosh", v: 0.5 },
  { t: FAMILIA, s: "aura", v: 0.45 }, { t: SOFA10, s: "plim", v: 0.45 },
  { t: LAPIS11, s: "plim", v: 0.45 }, { t: LOOP0, s: "whoosh", v: 0.4 },
];

export const ImaginaSoDesenhoReal3D: React.FC = () => {
  const { t } = useT();
  const loop = t >= LOOP0;
  const k = loop ? 0 : cenaDe(t);
  const quente = k >= 8 && k <= 10;
  return (
    <AbsoluteFill style={{ background: quente ? VIVO.ceuRosa : VIVO.ceu }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      {quente && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(255,160,200,0) 50%, rgba(255,120,180,0.35) 100%)" }} />}
      <Marca3D />
      <Desenhos />
      {BANNERS.map((b, i) => <Faixa3D key={i} {...b} />)}
      {!loop && <Chave3D chaves={CHAVES} y={1200} tam={160} />}
      {!loop && <Legenda3D fala={F} fim={LOOP0} top={1480} escala={0.72} />}
      <Flash picos={[REAL0, APAGOU]} />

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

import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tl from "../../public/videos/imagina-so-30-impostor-na-familia-mxd4tl7q/timeline.json";
import { COR, mola, useT } from "./Bloco";
import { Boneco3D, Brilhos, Caixa, Camera, type Expr, VIVO, closeRosto, exprSeq, tremor } from "./Bloco3D";
import { Brocolis3D, CadeiraBalanco3D, Mesa3D, Relogio3D, Xicara3D } from "./Objetos3D";
import { Sala3D } from "../laemcasa/Kit";
import { Chave3D, Flash, Legenda3D, Marca3D, chavesAuto, montarFala } from "./Camada2D";

// Imagina Só #30: "Um da sua família é um IMPOSTOR 🤖 — você descobre quem?" — formato mistério (curiosidade + comentário).
// Cada fala deixa um da família suspeito (mãe, pai, vó, você); a impostora é a VÓ e as pistas são SÓ visuais:
// olhos vermelhos por 2 quadros no café, fumacinha na orelha, silhueta de coque na escada, cabo saindo do tricô,
// parafuso na cadeira de balanço dela e os olhos vermelhos de novo no último quadro antes do loop.
// Resposta só no comentário fixado (dia seguinte). Painel fixo: os 4 suspeitos no alto, cada um marca ⚠️ na sua cena.

const PASTA = "videos/imagina-so-30-impostor-na-familia-mxd4tl7q/";
const F = montarFala(tl, { vel: 1.05, inicio: 0.3 });
const { S, W } = F;
const PI = Math.PI;

type V3 = [number, number, number];
type Tipo = "mae" | "filho" | "pai" | "avo";
type Ator = {
  pos: V3; rotY?: number; expr?: Expr; bracoE?: [number, number]; bracoD?: [number, number]; pernaE?: number; pernaD?: number;
  cabeca?: [number, number]; segura?: React.ReactNode; rot?: V3; coroa?: boolean; suor?: number; bochecha?: number;
  olhosBrilho?: number; pele?: string;
};
type Plano = { pos: V3; alvo: V3; fov?: number };

// ── marcos ───────────────────────────────────────────────────────────────
const IMPOSTOR0 = W(0, "impostor"), QUEM0 = W(0, "quem");
const CAFE1 = W(1, "café");
const SORRIU = W(2, "sorriu"), SEGUNDA = W(2, "segunda-feira");
const BROCOLIS = W(3, "brócolis"), MAIS = W(3, "mais");
const CAFES = W(4, "cafés"), PISCOU = W(4, "piscou");
const ACORDOU = W(5, "acordou"), DESPERTADOR = W(5, "despertador");
const DESCEU = W(6, "desceu"), BARULHO = W(6, "barulho");
const TOMADA = W(7, "tomada"), LIGOU = W(7, "ligou");
const MANHA8 = W(8, "manhã"), PARAFUSO = W(8, "parafuso"), CADEIRA = W(8, "cadeira");
const OLHOU = W(9, "olhou");
const IMPOSTOR10 = W(10, "impostor");
const LOOP0 = IMPOSTOR10 + 0.7;
export const IMPOSTOR_DUR = LOOP0 + 0.6;

const ease = Easing.out(Easing.cubic);
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const prog = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);

// ── posições: família atrás da mesa do café, de frente para a câmera ──────
const MESA: V3 = [0, 0, -0.2];
const VO: V3 = [-2.7, 0, -1.3];
const MAE: V3 = [-0.9, 0, -1.3];
const PAI: V3 = [0.9, 0, -1.3];
const DAVI: V3 = [2.7, 0, -1.3];
const rosto = (p: V3, rotY = 0, dist = 3.4): Plano => closeRosto(p, { rotY, dist });
const bracosCima = { bracoE: [-2.9, -0.35] as [number, number], bracoD: [-2.9, 0.35] as [number, number] };
const TOMADA_P: V3 = [3.4, 0.7, -4.5];
const CADEIRA_P: V3 = [-4.6, 0, -1.6];
const LARGO: Plano = { pos: [0, 4.6, 10.4], alvo: [0, 2.0, -1.0], fov: 58 };

/** olhos vermelhos da vó: 2 quadros no café + o último quadro antes do loop */
const olhoVo = (t: number) => ((t >= CAFE1 + 0.3 && t < CAFE1 + 0.37) || (t >= LOOP0 - 0.12 && t < LOOP0) ? 1 : 0);

// ── objetos ───────────────────────────────────────────────────────────────
const Parafuso: React.FC<{ pos: V3; esc?: number }> = ({ pos, esc = 1 }) => (
  <group position={pos} scale={esc}>
    <Caixa s={[0.12, 0.4, 0.12]} cor="#9aa3ad" contorno={0.02} />
    <Caixa p={[0, 0.24, 0]} s={[0.3, 0.08, 0.3]} cor="#b8c0cc" contorno={0.02} />
    <Caixa p={[0, 0.29, 0]} s={[0.2, 0.02, 0.04]} cor="#3a3a48" contorno={0} sombra={false} />
    <Caixa p={[0, 0.29, 0]} s={[0.04, 0.02, 0.2]} cor="#3a3a48" contorno={0} sombra={false} />
  </group>
);
const Tomada: React.FC<{ pos: V3 }> = ({ pos }) => (
  <group position={pos}>
    <Caixa s={[0.5, 0.6, 0.06]} cor="#ffffff" contorno={0.03} />
    {[-0.1, 0.1].map((x) => <Caixa key={x} p={[x, 0, 0.04]} s={[0.06, 0.12, 0.02]} cor={COR.linha} contorno={0} sombra={false} />)}
  </group>
);
/** fumacinha saindo da orelha (pista) */
const FumacaOrelha: React.FC<{ t: number; pos: V3 }> = ({ t, pos }) => (
  <>
    {[0, 1, 2].map((i) => {
      const d = (t * 1.2 + i * 0.33) % 1;
      return <Caixa key={i} p={[pos[0] - 0.55 - d * 0.3, pos[1] + 2.6 + d * 0.7, pos[2] + 0.1]} s={[0.12 + d * 0.15, 0.12 + d * 0.15, 0.12 + d * 0.15]}
        cor="#d8d8e0" contorno={0} sombra={false} opacidade={0.85 * (1 - d)} />;
    })}
  </>
);
/** cabo do tricô até a tomada (pista) */
const Cabo: React.FC<{ a: V3; b: V3 }> = ({ a, b }) => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = Math.hypot(d[0], d[1], d[2]);
  const meio: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  return (
    <group position={meio} rotation={[Math.atan2(d[2], Math.hypot(d[0], d[1])), 0, -Math.atan2(d[0], d[1])]}>
      <mesh><cylinderGeometry args={[0.04, 0.04, L, 6]} /><meshToonMaterial color="#ff5fa2" /></mesh>
    </group>
  );
};

type Estado = { cam: Plano; atores: { a: Ator; tipo: Tipo }[]; objs?: React.ReactNode; luz?: number; noite?: boolean };
const pessoa = (tipo: Tipo, pos: V3, o: Partial<Ator> = {}): { a: Ator; tipo: Tipo } => ({ tipo, a: { pos, rotY: 0, expr: "feliz", coroa: tipo === "mae", ...o } });
const todos = (t: number, o: { vo?: Partial<Ator>; mae?: Partial<Ator>; pai?: Partial<Ator>; davi?: Partial<Ator> } = {}) => [
  pessoa("avo", VO, { olhosBrilho: olhoVo(t), ...o.vo }),
  pessoa("mae", MAE, o.mae),
  pessoa("pai", PAI, o.pai),
  pessoa("filho", DAVI, o.davi),
];
const cafeDaManha = (t: number) => <>
  <Mesa3D pos={MESA} esc={1.5} />
  {[VO, MAE, PAI, DAVI].map((p, i) => <Xicara3D key={i} t={t} pos={[p[0] + 0.5, 1.86, MESA[2] + 0.5]} esc={0.45} />)}
  <CadeiraBalanco3D pos={CADEIRA_P} rotY={0.5} />
</>;
const CLOSES: [V3, Tipo][] = [[VO, "avo"], [MAE, "mae"], [PAI, "pai"], [DAVI, "filho"]];

const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.05);
  const k = cenaDe(t);

  // ABERTURA: cortes rápidos em cada rosto
  if (k === 0) {
    if (t < QUEM0 - 0.15) {
      const i = Math.min(3, Math.floor(t / 0.62));
      const [p] = CLOSES[i];
      const e: Expr = (["desconfiada", "estrabica", "desconfiada", "choque"] as Expr[])[i];
      return { cam: rosto(p, 0, 3.0), atores: todos(t, { vo: { expr: i === 0 ? e : "feliz" }, mae: { expr: i === 1 ? e : "feliz" }, pai: { expr: i === 2 ? e : "feliz" }, davi: { expr: i === 3 ? e : "feliz" } }), objs: cafeDaManha(t) };
    }
    return { cam: LARGO, atores: todos(t, { vo: { expr: "desconfiada" }, mae: { expr: "desconfiada" }, pai: { expr: "desconfiada" }, davi: { expr: "desconfiada" } }), objs: cafeDaManha(t) };
  }
  // 7 da manhã, café (olhos vermelhos da vó por 2 quadros)
  if (k === 1) {
    return { cam: { pos: [0, 4.2, 10.0], alvo: [0, 2.2, -1.2], fov: 56 }, atores: todos(t), objs: <>{cafeDaManha(t)}<Relogio3D pos={[3.6, 3.8, -4.4]} esc={0.8} h={7} /></> };
  }
  // a mãe sorriu numa segunda-feira
  if (k === 2) {
    return { cam: rosto(MAE, 0, t < SEGUNDA ? 3.0 : 3.6), atores: todos(t, { mae: { expr: exprSeq(t, [[S[2], "feliz"], [SORRIU, "apaixonada"], [SEGUNDA, "maniaca"]]), bochecha: 0.6 } }), objs: cafeDaManha(t) };
  }
  // o pai comeu brócolis e pediu mais
  if (k === 3) {
    return {
      cam: rosto(PAI, 0, 3.4),
      atores: todos(t, { pai: { expr: exprSeq(t, [[S[3], "feliz"], [BROCOLIS, "apaixonada"], [MAIS, "maniaca"]]), ...(t >= MAIS ? bracosCima : {}) } }),
      objs: <>{cafeDaManha(t)}<Brocolis3D pos={[PAI[0], 1.9, MESA[2] + 0.4]} esc={0.6} /></>,
    };
  }
  // a vó: 3 cafés e não piscou (fumacinha na orelha)
  if (k === 4) {
    return {
      cam: rosto(VO, 0.2, t < PISCOU ? 3.6 : 2.9),
      atores: todos(t, { vo: { rotY: 0.2, expr: t >= PISCOU ? "estrabica" : "orgulhosa" } }),
      objs: <>{cafeDaManha(t)}{[0.5, 0.9, 1.3].map((x, i) => t >= CAFES - 0.3 + i * 0.15 && <Xicara3D key={i} t={t} pos={[VO[0] + x, 1.86, MESA[2] + 0.7]} esc={0.45} />)}
        {t >= PISCOU && <FumacaOrelha t={t} pos={VO} />}</>,
    };
  }
  // e você acordou antes do despertador
  if (k === 5) {
    return {
      cam: rosto(DAVI, -0.2, 3.4),
      atores: todos(t, { davi: { rotY: -0.2, expr: exprSeq(t, [[S[5], "desconfiada"], [ACORDOU, "choque"], [DESPERTADOR, "estrabica"]]) } }),
      objs: <>{cafeDaManha(t)}<Relogio3D pos={[DAVI[0] + 0.6, 1.9, MESA[2] + 0.5]} esc={0.4} h={6} /></>,
    };
  }
  // de noite: silhueta com coque descendo sem barulho
  if (k === 6) {
    const x = -5 + prog(t, DESCEU - 0.2, BARULHO + 0.4) * 6.5;
    return {
      noite: true,
      cam: { pos: [0, 3.4, 8.0], alvo: [0, 1.8, -2.0], fov: 54 },
      atores: [{ tipo: "avo", a: { pos: [x, 0, 1.8], rotY: PI / 2, expr: "sono", pele: "#1a1a2a", pernaE: Math.sin(t * 8) * 0.4, pernaD: -Math.sin(t * 8) * 0.4 } }],
      objs: <Mesa3D pos={MESA} esc={1.5} />,
      luz: 0.14,
    };
  }
  // se ligou na tomada (cabo sai do tricô)
  if (k === 7) {
    const ligado = t >= LIGOU - 0.05;
    const P: V3 = [TOMADA_P[0] - 1.6, 0, TOMADA_P[2] + 1.1];
    return {
      noite: true,
      cam: { pos: [P[0] - 0.6, 3.4, P[2] + 7.6], alvo: [P[0] + 0.9, 1.4, P[2] - 0.6], fov: 50 },
      atores: [{ tipo: "avo", a: { pos: P, rotY: PI - 0.9, expr: "sono", pele: "#1a1a2a", olhosBrilho: ligado ? 1 : 0 } }],
      objs: <>
        <Tomada pos={TOMADA_P} />
        {ligado && <><Cabo a={[P[0] + 0.1, 1.4, P[2] - 0.4]} b={[TOMADA_P[0], TOMADA_P[1], TOMADA_P[2] + 0.1]} />
          <Caixa p={[P[0] + 0.1, 1.4, P[2] - 0.45]} s={[0.4, 0.4, 0.3]} cor="#ff9ec4" contorno={0.03} />
          <Brilhos t={t} pos={[TOMADA_P[0], TOMADA_P[1] + 0.2, TOMADA_P[2] + 0.3]} raio={0.4} n={8} cor="#ffd23f" /></>}
      </>,
      luz: ligado ? 0.22 : 0.14,
    };
  }
  // de manhã: um parafuso na cadeira (de balanço, da vó)
  if (k === 8) {
    const close = t >= PARAFUSO - 0.1;
    return {
      cam: close ? { pos: [CADEIRA_P[0] + 1.2, 2.6, CADEIRA_P[2] + 2.6], alvo: [CADEIRA_P[0], 1.2, CADEIRA_P[2]], fov: 46 } : rosto(DAVI, -0.3, 3.4),
      atores: close ? [] : todos(t, { davi: { rotY: -0.3, expr: exprSeq(t, [[S[8], "sono"], [MANHA8 + 0.2, "desconfiada"]]) } }),
      objs: <>{cafeDaManha(t)}<Parafuso pos={[CADEIRA_P[0], 1.2, CADEIRA_P[2] + 0.1]} esc={close ? 1.4 : 1} />{close && <Brilhos t={t} pos={[CADEIRA_P[0], 1.6, CADEIRA_P[2] + 0.1]} raio={0.5} n={6} />}</>,
    };
  }
  // todo mundo olhou pra todo mundo
  if (k === 9) {
    const i = Math.min(3, Math.floor((t - S[9]) / 0.38));
    const [p] = CLOSES[(i + 1) % 4];
    const olhares: [number, number][] = [[0, 0.6], [0, -0.6], [0, 0.6], [0, -0.6]];
    return {
      cam: rosto(p, 0, 3.0),
      atores: todos(t, { vo: { expr: "desconfiada", cabeca: olhares[0] }, mae: { expr: "desconfiada", cabeca: olhares[1] }, pai: { expr: "desconfiada", cabeca: olhares[2] }, davi: { expr: "desconfiada", cabeca: olhares[3] } }),
      objs: cafeDaManha(t),
    };
  }
  // QUEM É O IMPOSTOR? (os 4 lado a lado; olho vermelho da vó no último quadro)
  return {
    cam: { pos: [0, 3.4, 9.6], alvo: [0, 2.4, -1.3], fov: 54 },
    atores: todos(t, { vo: { expr: "feliz" }, mae: { expr: "desconfiada" }, pai: { expr: "desconfiada" }, davi: { expr: "desconfiada" } }),
    objs: cafeDaManha(t),
  };
};

const Personagem: React.FC<{ a: Ator; tipo: Tipo }> = ({ a, tipo }) => (
  <group position={a.pos} rotation={a.rot ?? [0, 0, 0]}>
    <Boneco3D tipo={tipo} rotY={a.rotY} expr={a.expr} bracoE={a.bracoE} bracoD={a.bracoD} pernaE={a.pernaE} pernaD={a.pernaD}
      cabeca={a.cabeca} segura={a.segura} coroa={a.coroa} suor={a.suor} bochecha={a.bochecha} olhosBrilho={a.olhosBrilho} pele={a.pele} />
  </group>
);

const TREMORES: [number, number, number][] = [[IMPOSTOR0, 0.3, 0.08], [LIGOU, 0.3, 0.08], [PARAFUSO, 0.3, 0.08], [IMPOSTOR10, 0.4, 0.1]];

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const tr = soma([0, 0, 0], ...TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp)));
  const luz = e.luz ?? 1;
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} />
      <ambientLight intensity={VIVO.luz.ambiente * luz} color={e.noite ? "#8890ff" : "#ffffff"} />
      <hemisphereLight args={["#e6f6ff", "#ffd9ec", 0.55 * luz]} />
      <directionalLight position={[6, 12, 8]} intensity={VIVO.luz.sol * luz} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} />
      {e.noite && <pointLight position={[-4.2, 3.6, -3.6]} intensity={2.2} distance={9} color="#9fb8ff" />}
      <Sala3D />
      {e.atores.map((x, i) => <Personagem key={i} a={x.a} tipo={x.tipo} />)}
      {e.objs}
    </>
  );
};

// ── camada 2D ─────────────────────────────────────────────────────────────
const cartao: React.CSSProperties = { background: "#ffffff", border: `8px solid ${COR.linha}`, borderRadius: 30, boxShadow: "0 12px 0 rgba(0,0,0,.25)",
  fontFamily: "Poppins", fontWeight: 900, color: COR.linha };
const contorno = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${COR.linha}`, paintOrder: "stroke fill" });

/** Painel fixo dos 4 suspeitos; cada um ganha ⚠️ na cena em que fica suspeito. */
const SUSPEITOS: { ico: string; nome: string; t0: number }[] = [
  { ico: "👩", nome: "MÃE", t0: SORRIU },
  { ico: "👨", nome: "PAI", t0: BROCOLIS },
  { ico: "👵", nome: "VÓ", t0: PISCOU },
  { ico: "🧒", nome: "VOCÊ", t0: ACORDOU },
];
const Suspeitos: React.FC = () => {
  const { t, fps } = useT();
  const loop = t >= LOOP0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", gap: 12 }}>
      {SUSPEITOS.map((s, i) => {
        const marcado = !loop && t >= s.t0;
        const p = marcado ? 1 + 0.25 * (1 - Math.min(1, mola(t, s.t0, fps, 9, 300))) : 1;
        return (
          <div key={i} style={{ ...cartao, padding: "4px 12px", fontSize: 38, whiteSpace: "nowrap", transform: `scale(${p})`,
            background: marcado ? COR.vermelho : "#ffffff", color: marcado ? "#ffffff" : COR.linha, ...(marcado ? contorno(6) : {}) }}>
            {marcado ? "⚠️" : s.ico} {s.nome}
          </div>
        );
      })}
    </div>
  );
};
/** selo "SUSPEITO" grande, carimbado na cena de cada um */
const Selo: React.FC = () => {
  const { t, fps } = useT();
  const s = SUSPEITOS.find((x) => t >= x.t0 && t < x.t0 + 1.0);
  if (!s || t >= LOOP0) return null;
  const k = mola(t, s.t0, fps, 8, 260);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center" }}>
      <span style={{ display: "inline-block", fontFamily: "Poppins", fontWeight: 900, fontSize: 96, color: COR.vermelho, border: `10px solid ${COR.vermelho}`,
        borderRadius: 24, padding: "0 28px", background: "rgba(255,255,255,.85)", transform: `scale(${2 - k}) rotate(-8deg)`, opacity: Math.min(1, k * 1.5) }}>SUSPEITO</span>
    </div>
  );
};
/** cartão final "QUEM É?" (0,5 s, colado no loop) */
const Pergunta: React.FC = () => {
  const { t, fps } = useT();
  if (t < IMPOSTOR10 - 0.1 || t >= LOOP0) return null;
  const k = mola(t, IMPOSTOR10 - 0.1, fps, 9, 260);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center", fontFamily: "Poppins", fontWeight: 900, fontSize: 300,
      color: COR.amarelo, transform: `scale(${0.4 + 0.6 * k})`, ...contorno(18) }}>❓</div>
  );
};

const CHAVES = chavesAuto(F).filter((c) => c.txt.length > 1 && !SUSPEITOS.some((s) => c.t >= s.t0 - 0.2 && c.t < s.t0 + 1.0)).map((c) => ({ ...c, dur: 1.3 }));

const SONS: { t: number; s: string; v: number }[] = [
  ...[0, 1, 2, 3].map((i) => ({ t: 0.05 + i * 0.62, s: "tecla", v: 0.35 })),
  { t: IMPOSTOR0, s: "grave", v: 0.5 }, { t: QUEM0, s: "risco", v: 0.4 },
  { t: CAFE1 + 0.3, s: "erro", v: 0.15 },
  ...SUSPEITOS.map((s) => ({ t: s.t0, s: "martelo", v: 0.4 })),
  { t: DESCEU, s: "grave", v: 0.35 }, { t: LIGOU, s: "erro", v: 0.4 }, { t: LIGOU + 0.2, s: "plim", v: 0.3 },
  { t: PARAFUSO, s: "plim", v: 0.45 }, { t: OLHOU, s: "risco", v: 0.35 },
  { t: IMPOSTOR10, s: "impacto", v: 0.5 }, { t: LOOP0 - 0.12, s: "erro", v: 0.15 }, { t: LOOP0, s: "whoosh", v: 0.35 },
];

export const ImaginaSoImpostor3D: React.FC = () => {
  const { t } = useT();
  const loop = t >= LOOP0;
  const k = loop ? 0 : cenaDe(t);
  const noite = k === 6 || k === 7;
  return (
    <AbsoluteFill style={{ background: noite ? "#141430" : VIVO.ceu }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      {noite && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(20,20,60,0) 35%, rgba(10,10,40,0.65) 100%)" }} />}
      <Marca3D />
      <Suspeitos />
      <Selo />
      <Pergunta />
      {!loop && <Chave3D chaves={CHAVES} y={1200} tam={160} />}
      {!loop && <Legenda3D fala={F} fim={LOOP0} top={1480} escala={0.72} />}
      <Flash picos={[IMPOSTOR0]} />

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

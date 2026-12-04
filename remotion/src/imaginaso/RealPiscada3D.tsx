import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tl from "../../public/videos/imagina-so-25-1-real-por-piscada-mx98qo0q/timeline.json";
import { COR, mola, rampa, useT } from "./Bloco";
import { Boneco3D, Brilhos, Caixa, Camera, Controle3D, type Expr, VIVO, closeRosto, exprSeq, tremor } from "./Bloco3D";
import { Moeda3D, Porquinho3D } from "./Objetos3D";
import { Quarto3D } from "../laemcasa/Kit";
import { Chave3D, Faixa3D, Flash, Legenda3D, Marca3D, chavesAuto, montarFala, type Banner } from "./Camada2D";

// Imagina Só #25: "E se você ganhasse R$ 1 cada vez que PISCASSE?" — padrão novo (modelo Skylox; versão nossa do
// "1 Robux every time you blinked", 1,3 mi). Close no olho no quadro 0, contador de dinheiro fixo na tela, mãe no controle
// (regra da poupança), virada "E aí…" com cobertor e cafuné, final de vitória (meio milhão guardado) e loop no "piscou".

const PASTA = "videos/imagina-so-25-1-real-por-piscada-mx98qo0q/";
const F = montarFala(tl, { vel: 1.05, inicio: 0.3 });
const { S, W } = F;
const PI = Math.PI;

type V3 = [number, number, number];
type Tipo = "mae" | "filho";
type Ator = {
  pos: V3; rotY?: number; expr?: Expr; bracoE?: [number, number]; bracoD?: [number, number]; pernaE?: number; pernaD?: number;
  cabeca?: [number, number]; segura?: React.ReactNode; rot?: V3; coroa?: boolean; suor?: number; lagrimas?: number; bochecha?: number;
};
type Plano = { pos: V3; alvo: V3; fov?: number };

// ── marcos ───────────────────────────────────────────────────────────────
const PISCA0 = W(0, "pisca");
const LOUCO = W(1, "louco"), TREZENTOS = W(1, "300");
const VIDEOGAME = W(2, "videogame");
const MIL = W(3, "mil"), DESMAIOU = W(3, "desmaiou");
const REGRA = W(4, "regra"), METADE = W(4, "metade");
const UVA = W(5, "uva-passa");
const PROBLEMA = W(6, "problema"), NADA = W(6, "nada");
const DIA1 = W(7, "Um"), DIA2 = W(7, "Dois"), DIA3 = W(7, "Tres");
const MILHAO = W(8, "milhao"), OLHEIRA = W(8, "olheira");
const COBERTOR = W(9, "cobertor"), CAFUNE = W(9, "cafune");
const SONO = W(10, "sono");
const DORMIU = W(11, "dormiu"), MEIO = W(11, "meio");
const ABRIU = W(12, "abriu"), PISCOU = W(12, "piscou");
const LOOP0 = PISCOU + 0.55;
export const REAL_PISCADA_DUR = LOOP0 + 0.8;

const ease = Easing.out(Easing.cubic);
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const prog = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);

// ── dinheiro (recurso fixo de tela) ────────────────────────────────────────
/** total ganho até o instante t */
const total = (t: number): number => {
  if (t >= LOOP0) return 0;
  if (t < PISCA0) return 0;
  if (t < LOUCO) return 1;
  if (t < S[2]) return Math.round(rampa(t, LOUCO, TREZENTOS + 0.2, 1, 300));
  if (t < S[3]) return Math.round(rampa(t, S[2], S[3], 300, 3600));
  if (t < S[4]) return Math.round(rampa(t, S[3], MIL + 0.2, 3600, 10000));
  if (t < S[7]) return Math.round(rampa(t, S[4], S[7], 10000, 18000));
  if (t < S[8]) return Math.round(rampa(t, S[7], MILHAO - 0.2, 18000, 1000000));
  return 1000000;
};
/** blink: true = olho fechado neste instante */
const piscadas = (t: number): boolean => {
  const k = cenaDe(t);
  const perto = (t0: number) => t >= t0 - 0.02 && t < t0 + 0.11;
  if (t >= LOOP0) return false;
  if (k === 0) return perto(PISCA0);
  if (k === 1) return t >= LOUCO - 0.1 && (t * 9) % 1 < 0.45;
  if (k === 2 || k === 5 || k === 8) return (t * 3) % 1 < 0.12;
  if (k === 12) return perto(PISCOU);
  return false;
};

// ── posições ──────────────────────────────────────────────────────────────
const DAVI: V3 = [0, 0, 0.6];
const MAE: V3 = [2.0, 0, 0.0];
const CAMA: V3 = [-5.4, 0, -1.9];
const DEITADO: V3 = [-PI / 2, 0, 0];
const DAVI_CAMA: V3 = [-5.4, 1.3, 0.0];
const MAE_CAMA: V3 = [-3.9, 0.3, -1.8];
const NO_CHAO = -0.68;
const SENT = { pernaE: -PI / 2, pernaD: -PI / 2 };
const bracosCima = { bracoE: [-2.9, -0.35] as [number, number], bracoD: [-2.9, 0.35] as [number, number] };
const rosto = (p: V3, rotY = 0, dist = 3.6): Plano => closeRosto(p, { rotY, dist });

const CORES = ["#ff5fa2", "#3f8cff", "#5ad35a", "#ffd23f", "#ff8a3d", "#7b4bd6", "#00b8d4", "#e0364f"];
/** pilhas de videogame de cada cor em volta do Davi */
const Consoles: React.FC<{ n: number }> = ({ n }) => (
  <>
    {Array.from({ length: n }).map((_, i) => {
      const a = -PI * 0.85 + (i / 7) * PI * 1.7;
      const r = 2.6 + (i % 2) * 0.7;
      return (
        <group key={i} position={[Math.sin(a) * r, 0, DAVI[2] - Math.cos(a) * r * 0.7 - 0.6]} rotation={[0, -a * 0.4, 0]}>
          <Caixa p={[0, 0.25, 0]} s={[1.1, 0.5, 0.8]} cor={CORES[i % CORES.length]} contorno={0.04} />
          <Caixa p={[0, 0.52, 0.2]} s={[0.5, 0.04, 0.12]} cor="#222230" contorno={0} />
          <Controle3D pos={[0, 0.62, -0.05]} esc={0.55} />
        </group>
      );
    })}
  </>
);
/** chuva de moedas (pisca-pisca do Davi) */
const Moedas: React.FC<{ t: number; t0: number; n?: number }> = ({ t, t0, n = 14 }) => (
  <>
    {Array.from({ length: n }).map((_, i) => {
      const d = (t - t0) * 1.2 - i * 0.12;
      if (d < 0) return null;
      const y = 6 - ((d * 3.5) % 6.5);
      return <Moeda3D key={i} pos={[DAVI[0] - 2.2 + ((i * 1.37) % 4.4), y, DAVI[2] - 0.6 + ((i * 0.71) % 1.6)]} rot={[d * 6, d * 4, 0]} esc={0.55} />;
    })}
  </>
);
/** olheira: duas faixas roxas embaixo dos olhos (frente do rosto, boneco virado para +z) */
const Olheira: React.FC<{ pos: V3; forca: number }> = ({ pos, forca }) => forca <= 0 ? null : (
  <group position={pos}>
    {[-0.22, 0.22].map((x) => <Caixa key={x} p={[x, 2.38, 0.53]} s={[0.3, 0.1 + 0.12 * forca, 0.02]} cor="#6a3a8a" contorno={0} sombra={false} opacidade={0.4 + 0.5 * forca} />)}
  </group>
);

type Estado = { cam: Plano; atores: { a: Ator; tipo: Tipo }[]; objs?: React.ReactNode; luz?: number };
const davi = (o: Partial<Ator> = {}): { a: Ator; tipo: Tipo } => ({ tipo: "filho", a: { pos: DAVI, rotY: 0, expr: "feliz", ...o } });
const mae = (o: Partial<Ator> = {}): { a: Ator; tipo: Tipo } => ({ tipo: "mae", a: { pos: MAE, rotY: -0.4, coroa: true, expr: "feliz", ...o } });

const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.05);
  const k = cenaDe(t);
  const pisca = piscadas(t);
  const olho = (e: Expr): Expr => (pisca ? "sono" : e);

  // ABERTURA e LOOP: close no rosto, pisca → +R$ 1
  if (k === 0 || k === 12) {
    const e = k === 0
      ? exprSeq(t, [[0, "desconfiada"], [0.55, "estrabica"], [PISCA0 + 0.15, "choque"], [PISCA0 + 0.75, "maniaca"]])
      : exprSeq(t, [[S[12], "sono"], [ABRIU, "orgulhosa"], [PISCOU + 0.15, "maniaca"]]);
    return { cam: rosto(DAVI, 0, k === 0 && t < PISCA0 ? 2.7 : 3.2), atores: [davi({ expr: olho(e) })] };
  }
  // pisca feito louco: chuva de moedas
  if (k === 1) {
    return {
      cam: rosto(DAVI, 0, rampa(t, S[1], S[2], 3.2, 4.6)),
      atores: [davi({ expr: olho(t < LOUCO ? "choque" : "maniaca"), suor: t > TREZENTOS ? 1 : 0, ...(t > TREZENTOS ? bracosCima : {}) })],
      objs: <Moedas t={t} t0={LOUCO} />,
    };
  }
  // 1 hora: um videogame de cada cor
  if (k === 2) {
    const n = Math.min(8, Math.floor(rampa(t, S[2] + 0.3, VIDEOGAME + 0.6, 0, 8)));
    return {
      cam: { pos: lerp3([0, 5.4, 9.4], [0, 4.6, 7.6], prog(t, S[2], S[3])), alvo: [0, 1.6, -0.2], fov: 50 },
      atores: [davi({ expr: olho(exprSeq(t, [[S[2], "maniaca"], [VIDEOGAME, "apaixonada"]])), ...bracosCima, bochecha: 0.6 })],
      objs: <><Consoles n={n} /><Brilhos t={t} pos={[0, 3.6, 0.6]} raio={1.4} n={10} /></>,
    };
  }
  // 10 mil: a mãe quase desmaia
  if (k === 3) {
    const cai = prog(t, DESMAIOU - 0.05, DESMAIOU + 0.45);
    return {
      cam: rosto(MAE, -0.4, 3.9),
      atores: [mae({ expr: exprSeq(t, [[S[3], "desconfiada"], [MIL - 0.1, "choque"], [DESMAIOU, "tonta"]]), rot: [-0.9 * cai, 0, 0],
        bracoE: [-2.6 * cai, -0.6], bracoD: [-2.6 * cai, 0.6] })],
    };
  }
  // a regra: metade vai pra poupança
  if (k === 4) {
    return {
      cam: t < REGRA - 0.1 ? rosto(MAE, -0.4, 3.6) : { pos: [1.0, 3.4, 6.2], alvo: [1.0, 2.0, 0.0], fov: 48 },
      atores: [
        mae({ expr: exprSeq(t, [[S[4], "desconfiada"], [REGRA, "orgulhosa"]]), bracoD: [-2.8, 0.35], bracoE: [-1.4, -0.3],
          segura: undefined }),
        davi({ pos: [-0.8, 0, 0.8], rotY: 0.5, expr: olho(t >= METADE ? "chorando" : "choque"), lagrimas: t >= METADE ? 1 : 0 }),
      ],
      objs: t >= REGRA - 0.1 ? <><Porquinho3D pos={[MAE[0] + 1.0, 0, MAE[2] + 0.9]} rotY={-0.4} esc={0.9} /><Brilhos t={t} pos={[MAE[0] + 1.0, 1.6, MAE[2] + 0.9]} raio={0.8} n={6} /></> : undefined,
    };
  }
  // olho uva-passa
  if (k === 5) {
    return {
      cam: rosto(DAVI, 0, t < UVA - 0.1 ? 3.4 : 2.6),
      atores: [davi({ expr: olho(t < UVA - 0.1 ? "maniaca" : "estrabica"), suor: 1, bochecha: 0.7 })],
      objs: t >= UVA - 0.1 ? (
        <group position={DAVI}>{[-0.22, 0.22].map((x) => <group key={x}><Caixa p={[x, 2.55, 0.54]} s={[0.26, 0.24, 0.03]} cor="#6a2a7a" contorno={0.02} />{[-0.06, 0, 0.06].map((y) => <Caixa key={y} p={[x, 2.55 + y, 0.56]} s={[0.2, 0.018, 0.01]} cor="#3a1048" contorno={0} sombra={false} />)}</group>)}</group>
      ) : undefined,
    };
  }
  // dormindo não ganha nada
  if (k === 6) {
    const senta = t >= NADA - 0.1;
    return {
      cam: senta ? rosto([-5.4, 1.25, -1.0], 0.4, 3.8) : { pos: [-2.6, 4.6, 3.6], alvo: [-5.2, 1.4, -1.6], fov: 48 },
      atores: [{ tipo: "filho", a: senta
        ? { pos: [-5.4, 1.25, -1.0], rotY: 0.4, ...SENT, expr: "choque", bracoE: [-0.4, -1.1], bracoD: [-0.4, 1.1] }
        : { pos: DAVI_CAMA, rot: DEITADO, expr: t < PROBLEMA ? "sono" : "desconfiada" } }],
      objs: !senta ? <Caixa p={[-5.4, 1.75, -0.6]} s={[2.6, 0.2, 2.2]} cor="#3f8cff" contorno={0.04} /> : undefined,
    };
  }
  // 3 dias sem dormir: sentado no chão, olho arregalado
  if (k === 7) {
    const dia = t >= DIA3 ? 3 : t >= DIA2 ? 2 : t >= DIA1 ? 1 : 0;
    return {
      cam: rosto([0, NO_CHAO, 0.6], 0, [4.4, 4.0, 3.6, 3.2][dia]),
      atores: [davi({ pos: [0, NO_CHAO, 0.6], ...SENT, expr: (["orgulhosa", "maniaca", "estrabica", "tonta"] as Expr[])[dia], suor: dia >= 2 ? 1 : 0,
        bracoE: [-0.9, 0.5], bracoD: [-0.9, -0.5] })],
      objs: <Olheira pos={[0, NO_CHAO, 0.6]} forca={dia / 3} />,
      luz: [1, 0.6, 0.75, 0.55][dia],
    };
  }
  // 1 milhão e uma olheira até o queixo
  if (k === 8) {
    const desce = prog(t, OLHEIRA - 0.1, OLHEIRA + 0.6);
    return {
      cam: t < OLHEIRA - 0.15 ? { pos: [0, 4.0, 7.6], alvo: [0, 2.0, 0], fov: 50 } : rosto(DAVI, 0, 3.0),
      atores: [davi({ expr: olho(t < OLHEIRA - 0.15 ? "maniaca" : "tonta"), ...(t < OLHEIRA - 0.15 ? bracosCima : {}), suor: 1 })],
      objs: <>
        {t < OLHEIRA - 0.15 && <Moedas t={t} t0={S[8]} n={20} />}
        <group position={DAVI}>{[-0.22, 0.22].map((x) => <Caixa key={x} p={[x, 2.32 - desce * 0.3, 0.53]} s={[0.3, 0.14 + desce * 0.6, 0.02]} cor="#6a3a8a" contorno={0} sombra={false} opacidade={0.85} />)}</group>
      </>,
    };
  }
  // VIRADA: a mãe senta do lado, cobertor e cafuné
  if (k === 9 || k === 10) {
    const coberto = t >= COBERTOR - 0.1;
    const cafune = t >= CAFUNE - 0.1;
    return {
      cam: k === 9 ? lerpCam(t) : rosto(MAE_CAMA, -0.9, t >= SONO - 0.2 ? 3.0 : 3.6),
      atores: [
        { tipo: "filho", a: { pos: DAVI_CAMA, rot: DEITADO, expr: cafune ? "sono" : "tonta" } },
        { tipo: "mae", a: { pos: MAE_CAMA, rotY: -0.9, ...SENT, coroa: true, expr: k === 10 ? exprSeq(t, [[S[10], "orgulhosa"], [SONO - 0.2, "apaixonada"]]) : "feliz",
          bracoD: cafune && k === 9 ? [-2.2 + Math.sin(t * 6) * 0.15, -0.5] : [-0.4, 0.3], bochecha: k === 10 ? 0.5 : 0 } },
      ],
      objs: <>{coberto && <Caixa p={[-5.4, 1.75, -0.4]} s={[2.6, 0.2, 2.0]} cor="#ff9ec4" contorno={0.04} />}{k === 10 && <Brilhos t={t} pos={[-4.6, 3.0, -2.2]} raio={1.0} n={6} cor="#ffb3d1" />}</>,
      luz: 0.85,
    };
  }
  // acordou: meio milhão na poupança
  const acordou = t >= MEIO - 0.6;
  return {
    cam: acordou ? { pos: [0.4, 3.6, 6.8], alvo: [0.4, 2.0, 0], fov: 48 } : { pos: [-2.6, 4.6, 3.6], alvo: [-5.2, 1.4, -1.6], fov: 48 },
    atores: acordou
      ? [davi({ pos: [-0.8, 0, 0.6], rotY: 0.3, expr: exprSeq(t, [[MEIO - 0.6, "orgulhosa"], [MEIO, "apaixonada"]]), ...bracosCima }),
         mae({ pos: [1.6, 0, 0.2], rotY: -0.4, expr: "orgulhosa", bracoD: [-1.5, 0.3] })]
      : [{ tipo: "filho", a: { pos: DAVI_CAMA, rot: DEITADO, expr: "sono" } }],
    objs: acordou
      ? <><Porquinho3D pos={[2.8, 0, 1.0]} rotY={-0.4} esc={1.1} /><Brilhos t={t} pos={[2.8, 1.8, 1.0]} raio={1.1} n={10} cor="#ffd23f" /></>
      : <Caixa p={[-5.4, 1.75, -0.4]} s={[2.6, 0.2, 2.0]} cor="#ff9ec4" contorno={0.04} />,
    luz: acordou ? 1 : 0.8,
  };
};
// câmera da virada: do plano aberto do quarto para mãe e filho na cama
function lerpCam(t: number): Plano {
  const q = prog(t, S[9], S[9] + 2.2);
  return { pos: lerp3([0.6, 4.8, 6.4], [-3.0, 5.8, 1.6], q), alvo: lerp3([-2.0, 1.8, -1.0], [-5.0, 1.6, -2.6], q), fov: 48 };
}

const Personagem: React.FC<{ a: Ator; tipo: Tipo }> = ({ a, tipo }) => (
  <group position={a.pos} rotation={a.rot ?? [0, 0, 0]}>
    <Boneco3D tipo={tipo} rotY={a.rotY} expr={a.expr} bracoE={a.bracoE} bracoD={a.bracoD} pernaE={a.pernaE} pernaD={a.pernaD}
      cabeca={a.cabeca} segura={a.segura} coroa={a.coroa} suor={a.suor} lagrimas={a.lagrimas} bochecha={a.bochecha} />
  </group>
);

const TREMORES: [number, number, number][] = [[PISCA0, 0.3, 0.08], [DESMAIOU + 0.4, 0.4, 0.14], [NADA, 0.3, 0.1], [MILHAO, 0.4, 0.12], [PISCOU, 0.3, 0.08]];

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const tr = soma([0, 0, 0], ...TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp)));
  const luz = e.luz ?? 1;
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} />
      <ambientLight intensity={VIVO.luz.ambiente * luz} color={cenaDe(t) === 9 || cenaDe(t) === 10 ? "#ffe0ef" : "#ffffff"} />
      <hemisphereLight args={["#e6f6ff", "#ffd9ec", 0.55 * luz]} />
      <directionalLight position={[6, 12, 8]} intensity={VIVO.luz.sol * luz} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} />
      <Quarto3D />
      {e.atores.map((x, i) => <Personagem key={i} a={x.a} tipo={x.tipo} />)}
      {e.objs}
    </>
  );
};

// ── camada 2D ─────────────────────────────────────────────────────────────
const cartao: React.CSSProperties = { background: "#ffffff", border: `8px solid ${COR.linha}`, borderRadius: 30, boxShadow: "0 12px 0 rgba(0,0,0,.25)",
  fontFamily: "Poppins", fontWeight: 900, color: COR.linha };
const contorno = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${COR.linha}`, paintOrder: "stroke fill" });
const reais = (n: number) => "R$ " + n.toLocaleString("pt-BR");

/** Contador de dinheiro no alto, o vídeo todo. Depois da regra da mãe, racha em carteira + 🐷 poupança. */
const Dinheiro: React.FC = () => {
  const { t, fps } = useT();
  const n = total(t);
  const racha = t >= METADE - 0.05 && t < LOOP0;
  const pop = 1 + 0.18 * (1 - Math.min(1, mola(t, piscadas(t) ? t : PISCA0, fps, 9, 300)));
  const ouro = t >= MEIO - 0.1 && t < LOOP0;
  const sRacha = mola(t, METADE - 0.05, fps, 10, 240);
  if (!racha) {
    return (
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", transform: `scale(${pop})` }}>
        <span style={{ ...cartao, display: "inline-block", padding: "6px 34px", fontSize: 92, background: n > 0 ? "#5ad35a" : "#ffffff", color: n > 0 ? "#ffffff" : COR.linha,
          ...(n > 0 ? contorno(10) : {}) }}>💰 {reais(n)}</span>
      </div>
    );
  }
  const meio = Math.floor(n / 2);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", gap: 18, transform: `scale(${0.6 + 0.4 * sRacha})` }}>
      <span style={{ ...cartao, padding: "6px 18px", fontSize: 54, whiteSpace: "nowrap", background: "#5ad35a", color: "#ffffff", ...contorno(8) }}>💰 {reais(meio)}</span>
      <span style={{ ...cartao, padding: "6px 18px", fontSize: 54, whiteSpace: "nowrap", transform: ouro ? "scale(1.12)" : undefined, background: ouro ? "#ffd23f" : "#ff9ec4", color: "#ffffff", ...contorno(8),
        boxShadow: ouro ? "0 0 40px #ffd23f, 0 12px 0 rgba(0,0,0,.25)" : cartao.boxShadow }}>🐷 {reais(meio)}</span>
    </div>
  );
};

/** "+R$ 1" subindo a cada piscada (abertura, loucura, loop). */
const MaisUm: React.FC = () => {
  const { t } = useT();
  const marcos: number[] = [PISCA0, PISCOU];
  for (let x = LOUCO; x < S[2] - 0.2; x += 0.22) marcos.push(x);
  return (
    <>
      {marcos.map((t0, i) => {
        const d = t - t0;
        if (d < 0 || d > 1.0) return null;
        return <div key={i} style={{ position: "absolute", left: 120 + ((i * 263) % 700), top: 1180 - d * 420, fontFamily: "Poppins", fontWeight: 900,
          fontSize: i < 2 ? 130 : 80, color: COR.amarelo, opacity: d > 0.7 ? (1 - d) / 0.3 : 1, transform: `scale(${Math.min(1, d * 7)})`, ...contorno(16) }}>+R$ 1</div>;
      })}
    </>
  );
};

/** Cartões DIA 1/2/3 com sol e lua (cena 7). */
const Dias: React.FC = () => {
  const { t, fps } = useT();
  if (cenaDe(t) !== 7 || t < DIA1 - 0.1) return null;
  const marcos = [DIA1, DIA2, DIA3].filter((x) => t >= x - 0.1);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 320, display: "flex", justifyContent: "center", gap: 18 }}>
      {marcos.map((x, i) => (
        <span key={i} style={{ ...cartao, padding: "6px 22px", fontSize: 54, transform: `scale(${mola(t, x - 0.1, fps, 10, 240)}) rotate(${(i - 1) * 4}deg)`,
          background: i === marcos.length - 1 ? "#ff4d5e" : "#ffffff", color: i === marcos.length - 1 ? "#ffffff" : COR.linha }}>🌙 DIA {i + 1}</span>
      ))}
    </div>
  );
};

const BANNERS: Banner[] = [
  { t0: DESMAIOU + 0.2, t1: S[4], txt: "😵 DESMAIOU", y: 330, tam: 96, cor: "#ffffff" },
  { t0: REGRA, t1: METADE - 0.1, txt: "📜 REGRA DA MÃE", y: 330, tam: 92 },
  { t0: UVA, t1: S[6], txt: "🍇 OLHO UVA-PASSA", y: 330, tam: 90, cor: "#c39bff" },
  { t0: NADA - 0.1, t1: S[7], txt: "😴 DORMINDO = R$ 0", y: 330, tam: 88, cor: COR.vermelho },
  { t0: OLHEIRA + 0.3, t1: S[9], txt: "🐼 OLHEIRA NÍVEL MÁXIMO", y: 330, tam: 78, cor: "#c39bff" },
  { t0: MEIO, t1: S[12], txt: "🐷 MEIO MILHÃO GUARDADO!", y: 330, tam: 80 },
];
const CHAVES = chavesAuto(F).filter((c) => c.txt.length > 1 && !BANNERS.some((b) => c.t >= b.t0 - 0.3 && c.t <= b.t1)).map((c) => ({ ...c, dur: 1.4 }));

const SONS: { t: number; s: string; v: number }[] = [
  { t: PISCA0, s: "plim", v: 0.55 },
  ...Array.from({ length: 10 }).map((_, i) => ({ t: LOUCO + i * 0.22, s: "pop", v: 0.25 })),
  { t: TREZENTOS, s: "contagem", v: 0.35 }, { t: VIDEOGAME, s: "aura", v: 0.4 },
  { t: MIL, s: "plim", v: 0.45 }, { t: DESMAIOU + 0.35, s: "impacto", v: 0.5 },
  { t: REGRA, s: "martelo", v: 0.45 }, { t: METADE, s: "risco", v: 0.4 },
  { t: UVA, s: "erro", v: 0.4 }, { t: NADA, s: "grave", v: 0.45 },
  { t: DIA1, s: "tecla", v: 0.35 }, { t: DIA2, s: "tecla", v: 0.35 }, { t: DIA3, s: "alarme", v: 0.3 },
  { t: MILHAO, s: "contagem", v: 0.45 }, { t: OLHEIRA + 0.2, s: "erro", v: 0.35 },
  { t: S[9], s: "aura", v: 0.35 }, { t: COBERTOR, s: "whoosh", v: 0.3 }, { t: DORMIU, s: "piu", v: 0.3 },
  { t: MEIO, s: "plim", v: 0.55 }, { t: PISCOU, s: "plim", v: 0.55 }, { t: LOOP0, s: "whoosh", v: 0.4 },
];

export const ImaginaSoRealPiscada3D: React.FC = () => {
  const { t } = useT();
  const loop = t >= LOOP0;
  const virada = !loop && cenaDe(t) >= 9 && cenaDe(t) <= 11;
  return (
    <AbsoluteFill style={{ background: virada ? VIVO.ceuRosa : VIVO.ceu }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      {virada && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(255,160,200,0) 50%, rgba(255,120,180,0.35) 100%)" }} />}
      <Marca3D />
      <Dinheiro />
      <Dias />
      <MaisUm />
      {BANNERS.map((b, i) => <Faixa3D key={i} {...b} />)}
      {!loop && <Chave3D chaves={CHAVES} y={1200} tam={160} />}
      {!loop && <Legenda3D fala={F} fim={LOOP0} top={1480} escala={0.72} />}
      <Flash picos={[MILHAO, MEIO]} />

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

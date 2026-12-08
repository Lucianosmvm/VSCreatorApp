import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { Camera } from "../imaginaso/Bloco3D";
import tlAr from "../../public/videos/como-funciona-06-ar-condicionado-mxeu6c87/timeline.json";

// Canal "COMO FUNCIONA" #06 — ar-condicionado split por dentro, estilo raio-X.
// Loop de 12 s (o gás dá a volta o tempo todo): 1 EVAPORADOR (gás gelado puxa o calor do quarto) → 2 COMPRESSOR (espreme,
// gás ferve) → 3 CONDENSADOR (ventilador joga o calor na rua) → 4 VÁLVULA (gás se expande e gela de novo).

export const AR_DUR = 12;
const W = 1080, H = 1920;
const PI = Math.PI;
type V3 = [number, number, number];

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const lerp3 = (a: V3, b: V3, k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;

// ── etapas ───────────────────────────────────────────────────────────────
const ETAPAS = [
  { n: 1, nome: "EVAPORADOR", sub: "o gás gelado puxa o calor do ar do quarto ❄️", cor: "#5fd0ff" },
  { n: 2, nome: "COMPRESSOR", sub: "espreme o gás, que fica fervendo 🔥", cor: "#ff5a3c" },
  { n: 3, nome: "CONDENSADOR", sub: "o ventilador joga esse calor pra rua ☀️", cor: "#ffb020" },
  { n: 4, nome: "VÁLVULA", sub: "o gás se expande e gela de novo ❄️", cor: "#4dffa8" },
];
const etapa = (t: number) => { const k = Math.min(3, Math.floor(t / 3)); return { k, p: (t - k * 3) / 3 }; };

// ── cores do gás ─────────────────────────────────────────────────────────
const GELADO = "#2f7bff", FRIO = "#8fd8ff", QUENTE = "#ff4a2a", MORNO = "#ffb347";

// ── geometria ────────────────────────────────────────────────────────────
const PAREDE_X = 0.2;
const CHAO = -3.2;
const EVAP: V3 = [-2.2, 3.3, 0];      // unidade de dentro
const FORA: V3 = [2.45, -1.45, 0];    // unidade de fora
const COMP: V3 = [1.55, -2.25, 0.15];
const HELICE: V3 = [2.75, -1.15, 0.68];
const VALV: V3 = [1.05, 0.55, 0.2];

const CV = (pts: V3[], fechada = false) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), fechada, "centripetal");
// ciclo do gás em 5 trechos
const C_EVAP = CV([[-3.45, 3.75, -0.2], [-3.45, 2.95, 0], [-2.95, 2.95, 0], [-2.95, 3.65, 0], [-2.45, 3.65, 0], [-2.45, 2.95, 0],
  [-1.95, 2.95, 0], [-1.95, 3.65, 0], [-1.45, 3.65, 0], [-1.45, 2.95, 0], [-0.95, 2.95, 0], [-0.95, 3.55, 0]]);
const C_SUCCAO = CV([[-0.95, 3.55, 0], [-0.35, 3.35, 0.2], [0.6, 3.0, 0.25], [0.95, 1.2, 0.3], [1.05, -1.6, 0.35], [1.25, -2.75, 0.35], [COMP[0], -2.75, 0.4]]);
const C_RECALQUE = CV([[COMP[0], -1.7, 0.3], [COMP[0] + 0.1, -1.1, 0.1], [1.95, -0.4, -0.3]]);
const C_COND = CV([[1.95, -0.4, -0.3], [1.95, -2.4, -0.3], [2.35, -2.4, -0.3], [2.35, -0.4, -0.3], [2.75, -0.4, -0.3], [2.75, -2.4, -0.3],
  [3.15, -2.4, -0.3], [3.15, -0.4, -0.3], [3.45, -0.45, -0.2], [3.45, 0.15, 0.0], [2.4, 0.4, 0.2], [VALV[0] + 0.3, VALV[1], VALV[2]]]);
const C_VOLTA = CV([[VALV[0] - 0.3, VALV[1], VALV[2]], [0.6, 1.4, 0.0], [0.3, 2.7, -0.2], [-0.6, 3.95, -0.35], [-2.0, 3.98, -0.35], [-3.45, 3.95, -0.3], [-3.45, 3.75, -0.2]]);

// ar
const C_AR_ENTRA = CV([[-3.7, 0.2, 0.9], [-3.6, 1.8, 0.9], [-3.0, 3.6, 0.7], [-2.2, 4.0, 0.2]]);
const C_AR_SAI = CV([[-2.2, 2.65, 0.55], [-2.4, 2.0, 1.3], [-2.9, 0.9, 1.9], [-3.4, -0.4, 2.2]]);
const C_AR_RUA = CV([[HELICE[0], HELICE[1], 0.9], [HELICE[0] + 0.1, HELICE[1] + 0.2, 2.2], [HELICE[0] + 0.5, HELICE[1] + 0.7, 3.6], [HELICE[0] + 1.0, HELICE[1] + 1.4, 5.0]]);

// ── tempo ────────────────────────────────────────────────────────────────
const W_HELICE = (2 * PI * 9) / 12;      // 9 voltas: loop fecha (3 pás)
const W_TANG = (2 * PI * 15) / 12;
const VEL_GAS = 1 / 12;                  // cada trecho dá voltas inteiras em 12 s

// ── câmera ───────────────────────────────────────────────────────────────
type Q = { t: number; pos: V3; alvo: V3 };
const LARGO: Q = { t: 0, pos: [9.5, 2.2, 12.5], alvo: [0.1, 0.0, 0] };
const QUADROS: Q[] = [
  LARGO, { ...LARGO, t: 0.7 },
  { t: 1.5, pos: [-0.6, 4.4, 9.0], alvo: [-2.1, 3.2, 0] },
  { t: 2.9, pos: [-0.8, 4.3, 8.6], alvo: [-2.1, 3.2, 0] },
  { t: 3.7, pos: [-0.4, -0.7, 7.0], alvo: [1.8, -1.6, 0.2] },
  { t: 5.7, pos: [-0.2, -0.8, 6.6], alvo: [1.8, -1.6, 0.2] },
  { t: 6.5, pos: [5.6, 0.6, 10.4], alvo: [2.5, -0.6, 0.4] },
  { t: 8.7, pos: [5.4, 0.5, 10.0], alvo: [2.5, -0.6, 0.4] },
  { t: 9.4, pos: [3.2, 2.0, 7.2], alvo: [0.9, 1.2, 0] },
  { t: 10.7, pos: [3.0, 1.9, 6.9], alvo: [0.9, 1.2, 0] },
  { ...LARGO, t: 12 },
];
const camDe = (t: number, QS: Q[] = QUADROS) => {
  let i = 0;
  while (i < QS.length - 2 && t >= QS[i + 1].t) i++;
  const a = QS[i], b = QS[i + 1];
  const k = suave(lin(t, a.t, b.t));
  return { pos: lerp3(a.pos, b.pos, k), alvo: lerp3(a.alvo, b.alvo, k), fov: 46 };
};
const projetar = (t: number, p: V3, QS: Q[] = QUADROS) => {
  const c = camDe(t, QS);
  const cam = new THREE.PerspectiveCamera(c.fov, W / H, 0.1, 200);
  cam.position.set(...c.pos); cam.lookAt(...c.alvo); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(cam);
  return { x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H, atras: v.z > 1 };
};

// ── materiais ────────────────────────────────────────────────────────────
const Metal: React.FC<{ cor?: string; rug?: number; em?: string; emi?: number }> = ({ cor = "#b8c2cc", rug = 0.32, em = "#000000", emi = 0 }) =>
  <meshStandardMaterial color={cor} metalness={0.85} roughness={rug} emissive={em} emissiveIntensity={emi} />;
const Vidro: React.FC<{ cor?: string; op?: number }> = ({ cor = "#9fd8ff", op = 0.1 }) => (
  <meshPhysicalMaterial color={cor} transparent opacity={op} roughness={0.08} metalness={0.1} clearcoat={1} depthWrite={false} side={THREE.DoubleSide} />
);
const Aresta: React.FC<{ geo: THREE.BufferGeometry; cor?: string; op?: number }> = ({ geo, cor = "#7fd3ff", op = 0.5 }) => {
  const e = useMemo(() => new THREE.EdgesGeometry(geo, 25), [geo]);
  return <lineSegments geometry={e}><lineBasicMaterial color={cor} transparent opacity={op} /></lineSegments>;
};
const Brilho: React.FC<{ cor: string; forca?: number; op?: number }> = ({ cor, forca = 1, op = 1 }) => (
  <meshStandardMaterial color={cor} emissive={cor} emissiveIntensity={forca} transparent={op < 1} opacity={op} depthWrite={op >= 1} />
);

// ── peças ────────────────────────────────────────────────────────────────
const Cano: React.FC<{ curva: THREE.CatmullRomCurve3; r?: number; cor?: string; op?: number }> = ({ curva, r = 0.06, cor = "#e0a070", op = 0.2 }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(curva, 160, r, 10, false), [curva, r]);
  return <mesh geometry={geo}><Vidro cor={cor} op={op} /></mesh>;
};

/** Gás correndo num trecho, mudando de cor do começo ao fim. */
const Gas: React.FC<{ curva: THREE.CatmullRomCurve3; t: number; de: string; para: string; n: number; voltas?: number; forca?: number; tam?: number }> =
  ({ curva, t, de, para, n, voltas = 1, forca = 1, tam = 0.06 }) => {
    const c1 = new THREE.Color(de), c2 = new THREE.Color(para);
    return (
      <>
        {Array.from({ length: n }, (_, i) => {
          const s = (((i / n + t * VEL_GAS * voltas) % 1) + 1) % 1;
          const p = curva.getPointAt(s);
          const cor = "#" + c1.clone().lerp(c2, s).getHexString();
          return <mesh key={i} position={[p.x, p.y, p.z]}><sphereGeometry args={[tam, 8, 6]} /><Brilho cor={cor} forca={1.6 + forca} /></mesh>;
        })}
      </>
    );
  };

/** Ar soprando (bolinhas que somem). */
const Ar: React.FC<{ curva: THREE.CatmullRomCurve3; t: number; cor: string; n?: number; vel?: number; op?: number }> = ({ curva, t, cor, n = 14, vel = 0.5, op = 0.8 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const s = ((t * vel + i / n) % 1);
      const p = curva.getPointAt(s);
      const j = Math.sin(i * 7.7) * 0.25;
      return <mesh key={i} position={[p.x + j, p.y - j * 0.5, p.z + j]} scale={0.7 + s}><sphereGeometry args={[0.07, 8, 6]} />
        <Brilho cor={cor} forca={1.4} op={op * Math.min(1, s * 6) * (1 - s)} /></mesh>;
    })}
  </>
);

const Aletas: React.FC<{ pos: V3; n: number; passo: number; tam: [number, number, number]; eixo: "x" | "z"; cor: string; brilho?: number }> = ({ pos, n, passo, tam, eixo, cor, brilho = 0 }) => (
  <group position={pos}>
    {Array.from({ length: n }, (_, i) => {
      const d = (i - (n - 1) / 2) * passo;
      return <mesh key={i} position={eixo === "x" ? [d, 0, 0] : [0, 0, d]}><boxGeometry args={tam} /><Metal cor={cor} rug={0.4} em={cor} emi={brilho} /></mesh>;
    })}
  </group>
);

const UnidadeDentro: React.FC<{ t: number; ativo: number }> = ({ t, ativo }) => {
  const geo = useMemo(() => new THREE.BoxGeometry(3.2, 1.25, 1.0), []);
  return (
    <group>
      <group position={EVAP}>
        <mesh geometry={geo}><Vidro cor="#e8f4ff" op={0.1} /></mesh>
        <Aresta geo={geo} op={0.6} />
      </group>
      <Aletas pos={[-2.2, 3.3, 0]} n={26} passo={0.105} tam={[0.015, 0.8, 0.55]} eixo="x" cor="#a9c8e0" brilho={ativo * 0.4} />
      {/* ventilador tangencial embaixo */}
      <group position={[-2.2, 2.82, 0.3]} rotation={[W_TANG * t, 0, 0]}>
        <mesh rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.16, 0.16, 2.6, 18, 1, true]} /><Vidro cor="#c8d0da" op={0.3} /></mesh>
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * 2 * PI;
          return <mesh key={i} position={[0, Math.sin(a) * 0.15, Math.cos(a) * 0.15]} rotation={[a, 0, 0]}><boxGeometry args={[2.6, 0.02, 0.08]} /><Metal cor="#d8dee6" /></mesh>;
        })}
      </group>
      {/* aba de saída do ar */}
      <mesh position={[-2.2, 2.62, 0.48]} rotation={[0.5, 0, 0]}><boxGeometry args={[2.9, 0.04, 0.3]} /><Metal cor="#e8eef4" /></mesh>
    </group>
  );
};

const UnidadeFora: React.FC<{ t: number; comp: number; cond: number }> = ({ t, comp, cond }) => {
  const geo = useMemo(() => new THREE.BoxGeometry(2.6, 2.5, 1.3), []);
  const vib = Math.sin(t * 90) * 0.012 * (0.4 + comp);
  return (
    <group>
      <group position={FORA}>
        <mesh geometry={geo}><Vidro cor="#e8f4ff" op={0.08} /></mesh>
        <Aresta geo={geo} op={0.6} />
      </group>
      {/* grade do condensador atrás */}
      <Aletas pos={[2.55, -1.4, -0.3]} n={22} passo={0.075} tam={[0.012, 2.1, 0.3]} eixo="x" cor="#c8b090" brilho={cond * 0.35} />
      {/* compressor */}
      <group position={[COMP[0] + vib, COMP[1], COMP[2]]}>
        <mesh><cylinderGeometry args={[0.42, 0.42, 0.95, 28]} /><Metal cor="#2e4a3a" rug={0.45} em="#ff4a2a" emi={comp * 0.5} /></mesh>
        <mesh position={[0, 0.5, 0]}><sphereGeometry args={[0.42, 24, 10, 0, PI * 2, 0, PI / 2]} /><Metal cor="#2e4a3a" rug={0.45} em="#ff4a2a" emi={comp * 0.5} /></mesh>
        {comp > 0 && <pointLight position={[0, 0.4, 0.8]} intensity={comp * 6} distance={2.6} color="#ff5a3c" />}
      </group>
      {/* hélice */}
      <group position={HELICE} rotation={[0, 0, -W_HELICE * t]}>
        <mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.16, 0.16, 0.2, 18]} /><Metal cor="#3a404a" /></mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[0.35, 0, (i / 3) * 2 * PI]} position={[Math.cos((i / 3) * 2 * PI) * 0.45, Math.sin((i / 3) * 2 * PI) * 0.45, 0]}>
            <boxGeometry args={[0.72, 0.3, 0.03]} /><Metal cor="#4a5260" rug={0.4} />
          </mesh>
        ))}
      </group>
      <mesh position={HELICE} ><torusGeometry args={[0.92, 0.035, 8, 40]} /><Metal cor="#8a94a2" /></mesh>
    </group>
  );
};

const Valvula: React.FC<{ t: number; ativo: number }> = ({ t, ativo }) => (
  <group position={VALV}>
    <mesh rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.16, 0.16, 0.55, 18]} /><Metal cor="#d8a84a" em="#4dffa8" emi={ativo * 0.4} /></mesh>
    <mesh rotation={[0, 0, PI / 2]} position={[0.36, 0, 0]}><cylinderGeometry args={[0.07, 0.12, 0.18, 14]} /><Metal cor="#c08a3a" /></mesh>
    {/* geadinha saindo da válvula */}
    {ativo > 0 && Array.from({ length: 12 }, (_, i) => {
      const s = ((t * 0.9 + i / 12) % 1);
      const a = i * 2.39;
      return <mesh key={i} position={[-0.3 - s * 0.6, Math.sin(a) * (0.15 + s * 0.4), Math.cos(a) * (0.15 + s * 0.4)]}>
        <octahedronGeometry args={[0.05 + 0.03 * Math.sin(i), 0]} /><Brilho cor="#e8f8ff" forca={2} op={ativo * (1 - s)} /></mesh>;
    })}
  </group>
);

const Parede: React.FC = () => {
  const geo = useMemo(() => new THREE.BoxGeometry(0.25, 7.9, 3.0), []);
  return (
    <group position={[PAREDE_X, 0.75, -0.2]}>
      <mesh geometry={geo}><Vidro cor="#f0d8b0" op={0.09} /></mesh>
      <Aresta geo={geo} cor="#f0d8b0" op={0.35} />
    </group>
  );
};

const Cena3D: React.FC<{ t: number; tm: number; QS?: Q[] }> = ({ t, tm, QS = QUADROS }) => {
  const { k } = etapa(t);
  const c = camDe(t, QS);
  const on = (a: number, b: number) => suave(lin(t, a, a + 0.4)) * (1 - suave(lin(t, b - 0.4, b)));
  return (
    <>
      <Camera pos={c.pos} alvo={c.alvo} fov={c.fov} />
      <ambientLight intensity={0.5} />
      <hemisphereLight args={["#bfe0ff", "#1a2030", 0.7]} />
      <directionalLight position={[5, 10, 8]} intensity={2.4} />
      <directionalLight position={[-8, 4, -6]} intensity={1.4} color="#4fd8ff" />
      <directionalLight position={[8, 3, -6]} intensity={1.1} color="#ff5fa2" />
      <Parede />
      <UnidadeDentro t={tm} ativo={on(0.3, 3.2)} />
      <UnidadeFora t={tm} comp={k === 1 ? on(3.0, 6.2) : 0.15} cond={on(6.0, 9.2)} />
      <Valvula t={tm} ativo={on(9.0, 12.2)} />
      <Cano curva={C_EVAP} r={0.075} cor="#e0a070" op={0.35} />
      <Cano curva={C_SUCCAO} r={0.065} />
      <Cano curva={C_RECALQUE} r={0.06} />
      <Cano curva={C_COND} r={0.07} cor="#e0a070" op={0.35} />
      <Cano curva={C_VOLTA} r={0.045} />
      <Gas curva={C_EVAP} t={tm} de={GELADO} para={FRIO} n={26} voltas={3} forca={k === 0 ? 1 : 0} />
      <Gas curva={C_SUCCAO} t={tm} de={FRIO} para={FRIO} n={18} voltas={3} />
      <Gas curva={C_RECALQUE} t={tm} de={QUENTE} para={QUENTE} n={6} voltas={3} forca={k === 1 ? 1.2 : 0} tam={0.085} />
      <Gas curva={C_COND} t={tm} de={QUENTE} para={MORNO} n={30} voltas={3} forca={k === 2 ? 1 : 0} />
      <Gas curva={C_VOLTA} t={tm} de={GELADO} para={GELADO} n={16} voltas={3} forca={k === 3 ? 1 : 0} />
      <Ar curva={C_AR_ENTRA} t={tm} cor="#ff9a4a" op={0.75} />
      <Ar curva={C_AR_SAI} t={tm} cor="#bfefff" vel={0.55} />
      <Ar curva={C_AR_RUA} t={tm} cor="#ff6a2a" vel={0.6} op={0.8} />
      <gridHelper args={[30, 30, "#2a3a5a", "#1a2540"]} position={[0, CHAO, 0]} />
    </>
  );
};

// ── camada 2D ────────────────────────────────────────────────────────────
const FONTE = "Poppins";
const Etiqueta: React.FC<{ t: number; p: V3; txt: string; dx: number; dy: number; cor?: string; op: number; QS?: Q[] }> = ({ t, p, txt, dx, dy, cor = "#ffffff", op, QS = QUADROS }) => {
  if (op <= 0) return null;
  const a = projetar(t, p, QS);
  if (a.atras) return null;
  const larg = txt.length * 25 + 40;
  const bx = dx < 0 ? Math.max(30 + larg, a.x + dx) : Math.min(W - 30 - larg, a.x + dx);
  const by = Math.min(1340, Math.max(420, a.y + dy));
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, opacity: op }}>
        <line x1={a.x} y1={a.y} x2={bx} y2={by} stroke={cor} strokeWidth={4} />
        <circle cx={a.x} cy={a.y} r={10} fill={cor} />
      </svg>
      <div style={{ position: "absolute", left: bx, top: by, transform: `translate(${dx < 0 ? "-100%" : "0"}, -50%)`, opacity: op,
        fontFamily: FONTE, fontWeight: 800, fontSize: 40, color: "#0b1020", background: cor, padding: "6px 18px", borderRadius: 14, whiteSpace: "nowrap" }}>{txt}</div>
    </>
  );
};

type Et = { p: V3; txt: string; dx: number; dy: number; cor: string; a: number; b: number };
const etiquetasPadrao: Et[] = [
  { p: [-1.6, 4.3, 0], txt: "DENTRO 🏠", dx: -80, dy: -120, cor: "#ffffff", a: 0.1, b: 0.9 },
  { p: [2.4, 0.5, 0], txt: "LÁ FORA ☀️", dx: 60, dy: -160, cor: "#ffd23f", a: 0.1, b: 0.9 },
  { p: [-3.6, 1.6, 0.9], txt: "AR QUENTE 30°C", dx: 40, dy: -260, cor: "#ff9a4a", a: 1.0, b: 2.95 },
  { p: [-2.9, 0.9, 1.9], txt: "AR GELADO 18°C", dx: 60, dy: 200, cor: "#8fd8ff", a: 1.4, b: 2.95 },
  { p: [-2.2, 3.7, 0.3], txt: "EVAPORADOR ❄️", dx: 80, dy: -200, cor: "#5fd0ff", a: 0.9, b: 2.95 },
  { p: [COMP[0], COMP[1] + 0.6, 0.4], txt: "COMPRESSOR", dx: -120, dy: -220, cor: "#ff5a3c", a: 3.6, b: 5.9 },
  { p: [COMP[0] + 0.1, -1.2, 0.2], txt: "GÁS A 70°C 🔥", dx: 140, dy: -140, cor: "#ff4a2a", a: 4.2, b: 5.9 },
  { p: [2.55, -0.3, -0.3], txt: "CONDENSADOR", dx: -60, dy: -230, cor: "#ffb020", a: 6.4, b: 8.9 },
  { p: [HELICE[0] + 0.3, HELICE[1] + 0.4, 2.4], txt: "CALOR PRA RUA 🔥", dx: -180, dy: 230, cor: "#ff6a2a", a: 6.9, b: 8.9 },
  { p: VALV, txt: "VÁLVULA", dx: 140, dy: -220, cor: "#4dffa8", a: 9.3, b: 11.0 },
  { p: [VALV[0] - 0.5, VALV[1] + 0.3, VALV[2]], txt: "GELA NA HORA ❄️", dx: -140, dy: 220, cor: "#2f7bff", a: 9.8, b: 11.0 },
];

export const QuadroAr: React.FC<{ t: number; fala?: React.ReactNode; painel?: number; audio?: React.ReactNode; QS?: Q[];
  etiquetas?: Et[]; extra2D?: React.ReactNode; tm?: number; te?: number }> =
  ({ t, tm, te, fala, painel = 1, audio, QS = QUADROS, etiquetas = etiquetasPadrao, extra2D }) => {
    const { k, p } = etapa(t);
    const e = ETAPAS[k];
    const entra = suave(p / 0.12);
    const tj = te ?? t;
    const janela = (a: number, b: number) => suave((tj - a) / 0.25) * (1 - suave((tj - b) / 0.25));
    const rapido = k === 3 && p > 0.5;
    return (
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1c2a4a 0%, #0b1020 70%)" }}>
        <ThreeCanvas width={W} height={H} camera={{ fov: 46, position: LARGO.pos, near: 0.1, far: 200 }}>
          <Cena3D t={t} tm={tm ?? t} QS={QS} />
        </ThreeCanvas>

        {etiquetas.map((x, i) => <Etiqueta key={i} t={t} QS={QS} p={x.p} txt={x.txt} dx={x.dx} dy={x.dy} cor={x.cor} op={janela(x.a, x.b)} />)}

        <div style={{ position: "absolute", left: 30, right: 30, top: 110, textAlign: "center", fontFamily: FONTE, fontWeight: 900, lineHeight: 1.05 }}>
          <div style={{ fontSize: 66, color: "#ffffff" }}>COMO FUNCIONA O</div>
          <div style={{ fontSize: 88, color: "#ffd23f", whiteSpace: "nowrap" }}>AR-CONDICIONADO</div>
          <div style={{ fontSize: 66, color: "#ffffff" }}>POR DENTRO? ❄️</div>
        </div>

        <div style={{ position: "absolute", left: 0, right: 0, top: 1330, bottom: 0, background: "linear-gradient(to bottom, #0b102000 0%, #0b1020d9 22%, #0b1020f2 100%)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1440, textAlign: "center", fontFamily: FONTE }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 22, transform: `scale(${0.8 + 0.2 * entra})`, opacity: entra * painel }}>
            <span style={{ width: 120, height: 120, borderRadius: 60, background: e.cor, color: "#0b1020", fontWeight: 900, fontSize: 80,
              display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{e.n}</span>
            <span style={{ fontWeight: 900, fontSize: e.nome.length > 9 ? 84 : 104, color: e.cor, textShadow: `0 0 40px ${e.cor}88` }}>{e.nome}</span>
          </div>
          <div style={{ marginTop: 18, fontWeight: 700, fontSize: 44, color: "#e6eeff", opacity: entra }}>
            {fala ?? (rapido ? "o ar não cria frio: ele leva o calor pra fora 🤯" : e.sub)}
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 34, opacity: painel }}>
            {ETAPAS.map((x, i) => (
              <div key={i} style={{ width: 170, height: 16, borderRadius: 8, background: "#ffffff22", overflow: "hidden" }}>
                <div style={{ width: `${i < k ? 100 : i === k ? p * 100 : 0}%`, height: "100%", background: x.cor }} />
              </div>
            ))}
          </div>
        </div>

        <div style={{ position: "absolute", left: 36, top: 40, fontFamily: FONTE, fontWeight: 800, fontSize: 30, color: "#7fd3ff", letterSpacing: 2 }}>⚙️ COMO FUNCIONA</div>
        {extra2D}
        {audio}
      </AbsoluteFill>
    );
  };

export const ComoFuncionaAr: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <QuadroAr t={f / fps} audio={<Audio src={staticFile("sfx/ar.wav")} volume={0.6} />} />;
};

// ── versão narrada (~38 s, voz do canal, ElevenLabs v4) ───────────────────────────────────────────────
// Etapas/câmera seguem a fala (MAPA); gás, hélices e ar andam em tempo real (tm = tempo do vídeo).
const PASTA_N = "videos/como-funciona-06-ar-condicionado-mxeu6c87/";
const VEL = 1.0, INI = 0.25, CAUDA = 0.7, PAUSA = 0.35;
type Fala = { inicio: number; dur: number; audio: string; palavras: { w: string; t: number }[] };
const FALAS = (tlAr as unknown as { cenas: Fala[] }).cenas;
const SV = FALAS.map((c, i) => INI + c.inicio / VEL + i * PAUSA);
const ult = FALAS[FALAS.length - 1];
export const AR_NARRADO_DUR = SV[SV.length - 1] + ult.dur / VEL + CAUDA;
const norm = (w: string) => w.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
/** Momento (no vídeo) da n-ésima vez que a palavra é dita na fala i. */
const em = (i: number, w: string, n = 0) => SV[i] + (FALAS[i].palavras.filter((p) => norm(p.w) === w)[n]?.t ?? 0) / VEL;
const MAPA: [number, number][] = [
  [0, 0], [0.7, SV[1]], [1.3, SV[2]], [1.5, SV[3]], [2.0, em(3, "calor")], [3.0, SV[4]],
  [3.7, em(4, "compressor")], [4.3, em(4, "setenta")], [6.0, SV[5]], [6.8, em(5, "condensador")], [9.0, SV[6]],
  [9.3, em(6, "valvula")], [10.0, em(6, "gela")], [10.7, SV[7]], [11.5, SV[8]], [12, AR_NARRADO_DUR],
];
const MA = MAPA.map((m) => m[0]), MV = MAPA.map((m) => m[1]);
const mapa = (x: number, de: number[], para: number[]) => {
  let i = 0;
  while (i < de.length - 2 && x >= de[i + 1]) i++;
  return para[i] + (para[i + 1] - para[i]) * clamp((x - de[i]) / (de[i + 1] - de[i]));
};
const animDe = (tv: number) => mapa(tv, MV, MA);

const QUADROS_N: Q[] = [
  LARGO, { ...LARGO, t: 0.6 },
  { t: 0.78, pos: [0.6, 2.6, 7.8], alvo: [-2.6, 1.9, 0.8] },
  { t: 1.25, pos: [0.4, 2.5, 7.4], alvo: [-2.6, 1.9, 0.8] },
  { ...LARGO, t: 1.36 }, { ...LARGO, t: 1.46 },
  { t: 1.6, pos: [-0.6, 4.4, 9.0], alvo: [-2.1, 3.2, 0] },
  { t: 2.95, pos: [-0.8, 4.3, 8.6], alvo: [-2.1, 3.2, 0] },
  { t: 3.3, pos: [-1.0, -0.45, 8.4], alvo: [1.8, -1.45, 0.2] },
  { t: 5.85, pos: [-0.8, -0.55, 8.0], alvo: [1.8, -1.45, 0.2] },
  { t: 6.3, pos: [5.6, 0.6, 10.4], alvo: [2.5, -0.6, 0.4] },
  { t: 8.85, pos: [5.4, 0.5, 10.0], alvo: [2.5, -0.6, 0.4] },
  { t: 9.2, pos: [3.2, 2.0, 7.2], alvo: [0.9, 1.2, 0] },
  { t: 10.65, pos: [3.0, 1.9, 6.9], alvo: [0.9, 1.2, 0] },
  { t: 10.85, pos: [1.6, 5.2, 9.4], alvo: [-1.2, 3.3, 0] },
  { t: 11.4, pos: [1.4, 5.1, 9.0], alvo: [-1.2, 3.3, 0] },
  { ...LARGO, t: 11.6 }, { ...LARGO, t: 12 },
];
// janelas a/b em SEGUNDOS DO VÍDEO (te = tv)
const ETIQUETAS_N: Et[] = [
  { p: [-1.6, 4.3, 0], txt: "DENTRO 🏠", dx: -80, dy: -120, cor: "#ffffff", a: 0.3, b: SV[1] - 0.2 },
  { p: [2.4, 0.5, 0], txt: "LÁ FORA ☀️", dx: 60, dy: -160, cor: "#ffd23f", a: 0.3, b: SV[1] - 0.2 },
  { p: [-2.9, 0.9, 1.9], txt: "AR GELADO 18°C", dx: 60, dy: 200, cor: "#8fd8ff", a: em(1, "gelado") - 0.3, b: SV[2] - 0.3 },
  { p: [0.3, 2.7, -0.2], txt: "GÁS DANDO A VOLTA 🔁", dx: -60, dy: -200, cor: "#8fd8ff", a: em(2, "gas"), b: SV[3] - 0.2 },
  { p: [-2.2, 3.7, 0.3], txt: "EVAPORADOR ❄️", dx: 80, dy: -200, cor: "#5fd0ff", a: SV[3] + 0.1, b: SV[4] - 0.2 },
  { p: [-3.6, 1.6, 0.9], txt: "AR QUENTE 30°C", dx: 40, dy: -260, cor: "#ff9a4a", a: em(3, "calor") - 0.2, b: SV[4] - 0.2 },
  { p: [COMP[0], COMP[1] + 0.6, 0.4], txt: "COMPRESSOR", dx: -120, dy: -220, cor: "#ff5a3c", a: em(4, "compressor"), b: SV[5] - 0.2 },
  { p: [COMP[0] + 0.1, -1.2, 0.2], txt: "GÁS A 70°C 🔥", dx: 140, dy: -140, cor: "#ff4a2a", a: em(4, "setenta"), b: SV[5] - 0.2 },
  { p: [2.55, -0.3, -0.3], txt: "CONDENSADOR", dx: -60, dy: -230, cor: "#ffb020", a: em(5, "condensador"), b: SV[6] - 0.2 },
  { p: [HELICE[0] + 0.3, HELICE[1] + 0.4, 2.4], txt: "CALOR PRA RUA 🔥", dx: -180, dy: 230, cor: "#ff6a2a", a: em(5, "calor"), b: SV[6] - 0.2 },
  { p: VALV, txt: "VÁLVULA", dx: 140, dy: -220, cor: "#4dffa8", a: em(6, "valvula"), b: SV[7] - 0.2 },
  { p: [VALV[0] - 0.5, VALV[1] + 0.3, VALV[2]], txt: "GELA NA HORA ❄️", dx: -140, dy: 220, cor: "#2f7bff", a: em(6, "gela") - 0.1, b: SV[7] - 0.2 },
  { p: [-0.6, 3.95, -0.35], txt: "VOLTA PRO QUARTO 🔁", dx: 60, dy: 220, cor: "#8fd8ff", a: SV[7] + 0.3, b: SV[8] - 0.2 },
  { p: [HELICE[0], HELICE[1] + 0.6, 1.0], txt: "CALOR ➜ PRA FORA ☀️", dx: -200, dy: -240, cor: "#ff6a2a", a: em(8, "calor"), b: AR_NARRADO_DUR + 1 },
];

const PEDACOS = FALAS.map((c, i) => {
  const ws = c.palavras.map((p) => ({ w: p.w, t: SV[i] + p.t / VEL }));
  const troca: Record<string, string> = { setenta: "70" };
  const out = ws.map((w) => (troca[norm(w.w)] ? { ...w, w: troca[norm(w.w)] } : w));
  const ped: { w: string; t: number }[][] = [[]];
  out.forEach((w) => {
    const cur = ped[ped.length - 1];
    cur.push(w);
    if (cur.length >= 7 || (cur.length >= 3 && /[.,:…?!]$/.test(w.w))) ped.push([]);
  });
  return ped.filter((x) => x.length);
});
const LegendaFala: React.FC<{ tv: number }> = ({ tv }) => {
  let i = 0;
  while (i < SV.length - 1 && tv >= SV[i + 1]) i++;
  const ps = PEDACOS[i];
  let k = 0;
  while (k < ps.length - 1 && tv >= ps[k + 1][0].t) k++;
  const ws = ps[k];
  let atual = -1;
  ws.forEach((w, j) => { if (tv >= w.t) atual = j; });
  return (
    <div style={{ maxWidth: 980, margin: "0 auto", fontSize: 54, fontWeight: 900, lineHeight: 1.18 }}>
      {ws.map((w, j) => {
        const cor = j === atual ? "#ffd23f" : j < atual ? "#ffffff" : "#ffffff88";
        return <span key={j} style={{ color: cor, textShadow: j === atual ? `0 0 24px ${cor}88` : "none" }}>{w.w}{" "}</span>;
      })}
    </div>
  );
};

export const ComoFuncionaArNarrado: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tv = f / fps;
  const fr = (x: number) => Math.max(0, Math.round(x * fps));
  return (
    <QuadroAr t={animDe(tv)} tm={tv} te={tv} QS={QUADROS_N} etiquetas={ETIQUETAS_N}
      fala={<LegendaFala tv={tv} />} painel={suave((tv - SV[3] + 0.1) / 0.3)}
      audio={<>
        {FALAS.map((c, i) => (
          <Sequence key={i} from={fr(SV[i])} layout="none"><Audio src={staticFile(PASTA_N + c.audio)} playbackRate={VEL} /></Sequence>
        ))}
        <Audio src={staticFile("sfx/ar-narrado.wav")} volume={0.3} />
      </>} />
  );
};

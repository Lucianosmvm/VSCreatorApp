import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { Camera } from "../imaginaso/Bloco3D";
import tlCaneta from "../../public/videos/como-funciona-07-caneta-esferografica-mxf0oyfw/timeline.json";

// Canal "COMO FUNCIONA" #07 — caneta esferográfica por dentro, estilo raio-X.
// Loop de 12 s: 1 TINTA (carga cheia de tinta grossa, quase pasta) → 2 BOLINHA (esfera de metal presa na ponta)
// → 3 GIRA (a bolinha rola no papel e pinta com a tinta de dentro) → 4 AR (ar entra pelo furinho e empurra a tinta).

export const CANETA_DUR = 12;
const W = 1080, H = 1920;
const PI = Math.PI;
type V3 = [number, number, number];

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const lerp3 = (a: V3, b: V3, k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;

// ── etapas ───────────────────────────────────────────────────────────────
const ETAPAS = [
  { n: 1, nome: "TINTA", sub: "a carga é cheia de tinta grossa, quase pasta 🍯", cor: "#4f8bff" },
  { n: 2, nome: "BOLINHA", sub: "uma bolinha de metal tampa a ponta ⚪", cor: "#c8d0da" },
  { n: 3, nome: "GIRA", sub: "ela rola no papel e pinta com a tinta ✍️", cor: "#ffd23f" },
  { n: 4, nome: "AR", sub: "o ar entra por cima e empurra a tinta 💨", cor: "#4dffa8" },
];
const etapa = (t: number) => { const k = Math.min(3, Math.floor(t / 3)); return { k, p: (t - k * 3) / 3 }; };

// ── caneta (coordenadas locais: ponta em y=0, eixo Y) ─────────────────────
const PAPEL = -3.6;
const INCL = -0.35;               // caneta inclinada, topo para a direita
const R_BOLA = 0.18;
const TINTA = "#2f5bff";
const PONTA_Y0 = 0.22, PONTA_Y1 = 1.0, CARGA_Y1 = 6.6, CORPO_Y1 = 7.8;
const FURO: V3 = [0, 4.2, 0.42];

// ── tempo da escrita ─────────────────────────────────────────────────────
const escrevendo = (t: number) => suave(lin(t, 5.9, 6.3)) * (1 - suave(lin(t, 11.0, 11.4)));
const altura = (t: number) => 0.5 * (1 - suave(lin(t, 5.4, 6.0))) + 0.5 * suave(lin(t, 11.3, 11.9));
const PASSO = 1 / 240;
const TAB = (() => { const a = [0]; for (let i = 1; i <= 12 / PASSO; i++) a.push(a[i - 1] + escrevendo((i - 0.5) * PASSO) * PASSO); return a; })();
const E = (t: number) => { const x = clamp(t, 0, 12) / PASSO, i = Math.floor(x); return TAB[i] + (TAB[Math.min(i + 1, TAB.length - 1)] - TAB[i]) * (x - i); };
const E12 = TAB[TAB.length - 1];
const V_PAPEL = 0.9;
const anda = (t: number) => V_PAPEL * E(t);                 // quanto o papel já andou (= comprimento do risco)
const ONDA = (s: number) => 0.16 * Math.sin(2.4 * s);        // o risco faz onda (letra cursiva)
const GIRO_K = (() => { const a = (V_PAPEL * E12) / R_BOLA; return (Math.round(a / (2 * PI)) * 2 * PI) / a; })();
const angBola = (t: number) => (anda(t) / R_BOLA) * GIRO_K;
const topoTinta = (t: number) => 6.0 - 0.3 * (E(t) / E12) * (1 - suave(lin(t, 11.5, 12)));

const posCaneta = (t: number, off = anda(t)): V3 => [0, PAPEL + altura(t), ONDA(off)];
/** Ponto local da caneta → mundo. */
const mundo = (t: number, l: V3, off = anda(t)): V3 => {
  const c = Math.cos(INCL), s = Math.sin(INCL), p = posCaneta(t, off);
  return [p[0] + l[0] * c - l[1] * s, p[1] + l[0] * s + l[1] * c, p[2] + l[2]];
};

const CV = (pts: V3[]) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal");
const C_TINTA = CV([[0, 1.05, 0], [0, 0.7, 0], [0, 0.42, 0.02], [0.1, 0.33, 0.06], [0.17, 0.2, 0.08], [0.12, 0.06, 0.1], [0.02, 0.0, 0.1]]);
const C_AR = CV([[0, 4.2, 1.3], [0, 4.2, 0.5], [0, 4.5, 0.25], [0.05, 5.6, 0.25], [0, 6.75, 0.05], [0, 6.5, 0], [0, 6.15, 0]]);

// ── câmera ───────────────────────────────────────────────────────────────
type Q = { t: number; pos: V3; alvo: V3 };
const LARGO: Q = { t: 0, pos: [-4.6, 0.6, 19.0], alvo: [0.5, -0.6, 0] };
const QUADROS: Q[] = [
  LARGO, { ...LARGO, t: 0.6 },
  { t: 1.4, pos: [-1.8, 0.8, 6.4], alvo: [1.1, -0.3, 0] },
  { t: 2.8, pos: [-1.9, 0.6, 6.0], alvo: [1.1, -0.4, 0] },
  { t: 3.6, pos: [-0.9, -2.0, 2.9], alvo: [0.12, -2.95, 0] },
  { t: 5.3, pos: [-0.9, -2.2, 2.7], alvo: [0.12, -3.05, 0] },
  { t: 6.1, pos: [-2.0, -1.7, 5.6], alvo: [-0.5, -2.9, 0] },
  { t: 8.7, pos: [-2.6, -1.6, 5.8], alvo: [-1.1, -2.9, 0] },
  { t: 9.4, pos: [-2.6, 2.2, 8.4], alvo: [1.1, 0.6, 0] },
  { t: 10.8, pos: [-2.4, 2.0, 8.0], alvo: [1.1, 0.6, 0] },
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
/** Cilindro de vidro com contorno, de y0 a y1 (eixo Y). */
const Tubo: React.FC<{ y0: number; y1: number; r0: number; r1?: number; lados?: number; cor?: string; op?: number; aresta?: string; opA?: number }> =
  ({ y0, y1, r0, r1, lados = 28, cor = "#e8f4ff", op = 0.1, aresta = "#7fd3ff", opA = 0.55 }) => {
    const geo = useMemo(() => new THREE.CylinderGeometry(r1 ?? r0, r0, y1 - y0, lados, 1, true), [y0, y1, r0, r1, lados]);
    return (
      <group position={[0, (y0 + y1) / 2, 0]}>
        <mesh geometry={geo}><Vidro cor={cor} op={op} /></mesh>
        <Aresta geo={geo} cor={aresta} op={opA} />
      </group>
    );
  };

const Bola: React.FC<{ ang: number; brilho: number }> = ({ ang, brilho }) => (
  <group position={[0, R_BOLA, 0]} rotation={[0, 0, -ang]}>
    <mesh><sphereGeometry args={[R_BOLA, 32, 20]} /><Metal cor="#e8eef6" rug={0.3} em="#c8d8ff" emi={0.18 + brilho * 0.3} /></mesh>
    {/* pintinhas de tinta para ver a bolinha girando */}
    {Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * 2 * PI, b = (i % 2 ? 0.35 : -0.35);
      return <mesh key={i} position={[Math.cos(a) * Math.cos(b) * R_BOLA * 1.01, Math.sin(a) * Math.cos(b) * R_BOLA * 1.01, Math.sin(b) * R_BOLA * 1.01]}>
        <sphereGeometry args={[0.028, 8, 6]} /><Brilho cor={TINTA} forca={1.4} /></mesh>;
    })}
  </group>
);

const Gotas: React.FC<{ curva: THREE.CatmullRomCurve3; fase: number; n: number; cor: string; op: number; tam?: number }> = ({ curva, fase, n, cor, op, tam = 0.035 }) => {
  if (op <= 0) return null;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const s = (((i / n + fase) % 1) + 1) % 1;
        const p = curva.getPointAt(s);
        return <mesh key={i} position={[p.x, p.y, p.z]}><sphereGeometry args={[tam, 8, 6]} /><Brilho cor={cor} forca={2} op={op} /></mesh>;
      })}
    </>
  );
};

const Caneta: React.FC<{ t: number; tm: number; off: number; arIni: number }> = ({ t, tm, off, arIni }) => {
  const { k } = etapa(t);
  const on = (a: number, b: number) => suave(lin(t, a, a + 0.4)) * (1 - suave(lin(t, b - 0.4, b)));
  const topo = topoTinta(t);
  const esc = escrevendo(t);
  const ar = on(arIni, 12.2);
  const hex = useMemo(() => new THREE.CylinderGeometry(0.42, 0.42, CORPO_Y1 - 1.6, 6, 1, true), []);
  return (
    <group position={posCaneta(t, off)} rotation={[0, 0, INCL]}>
      {/* corpo sextavado de vidro */}
      <group position={[0, (1.6 + CORPO_Y1) / 2, 0]} rotation={[0, PI / 6, 0]}>
        <mesh geometry={hex}><Vidro cor="#e8f4ff" op={0.08} /></mesh>
        <Aresta geo={hex} op={0.6} />
      </group>
      <Tubo y0={0.62} y1={1.6} r0={0.24} r1={0.42} lados={6} op={0.08} />
      {/* tampinha de trás */}
      <mesh position={[0, CORPO_Y1 + 0.12, 0]}><cylinderGeometry args={[0.34, 0.36, 0.26, 24]} /><Metal cor="#2f5bff" rug={0.5} em="#2f5bff" emi={0.25} /></mesh>
      {/* furinho do corpo */}
      <mesh position={FURO}><torusGeometry args={[0.07, 0.025, 8, 20]} /><Brilho cor="#4dffa8" forca={0.4 + ar * 2} /></mesh>
      {/* carga (tubo de tinta) */}
      <Tubo y0={PONTA_Y1} y1={CARGA_Y1} r0={0.17} cor="#f4f8ff" op={0.12} aresta="#bfe4ff" opA={0.45} />
      <mesh position={[0, (PONTA_Y1 + 0.05 + topo) / 2, 0]}>
        <cylinderGeometry args={[0.135, 0.135, topo - PONTA_Y1 - 0.05, 20]} /><Brilho cor={TINTA} forca={0.5 + (k === 0 ? on(0.3, 3.2) * 0.9 : 0)} op={0.92} />
      </mesh>
      <mesh position={[0, topo + 0.02, 0]}><cylinderGeometry args={[0.135, 0.135, 0.03, 20]} /><Brilho cor="#9fc0ff" forca={1.5} /></mesh>
      {/* ponteira de latão e canal de tinta */}
      <Tubo y0={PONTA_Y0} y1={PONTA_Y1} r0={0.13} r1={0.2} lados={24} cor="#ffcf6a" op={0.28} aresta="#ffd98a" opA={0.7} />
      <mesh position={[0, (0.34 + PONTA_Y1) / 2, 0]}><cylinderGeometry args={[0.045, 0.045, PONTA_Y1 - 0.34, 10]} /><Brilho cor={TINTA} forca={0.8} /></mesh>
      <Bola ang={off === anda(t) ? angBola(t) : off / R_BOLA} brilho={k === 1 ? on(3.0, 6.0) : 0} />
      {/* tinta descendo até a bolinha (só escrevendo) */}
      <Gotas curva={C_TINTA} fase={off * 0.9} n={9} cor={TINTA} op={esc} tam={0.03} />
      {/* ar entrando pelo furinho e descendo na carga */}
      <Gotas curva={C_AR} fase={tm * 0.55} n={16} cor="#dff6ff" op={ar * 0.9} tam={0.045} />
    </group>
  );
};

const Papel: React.FC<{ off: number }> = ({ off }) => {
  return (
    <group position={[-off, PAPEL - 0.01, 0]}>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0, 0]}><planeGeometry args={[40, 7]} /><meshStandardMaterial color="#9aa8c0" roughness={0.9} transparent opacity={0.85} /></mesh>
      {[-2.4, -1.6, -0.8, 0.8, 1.6, 2.4].map((z, i) => (
        <mesh key={i} rotation={[-PI / 2, 0, 0]} position={[0, 0.005, z]}><planeGeometry args={[40, 0.03]} /><meshBasicMaterial color="#8fb0e8" /></mesh>
      ))}
      <mesh rotation={[-PI / 2, 0, 0]} position={[2, 0.006, 0]}><planeGeometry args={[0.04, 7]} /><meshBasicMaterial color="#ff8a8a" /></mesh>
    </group>
  );
};

/** O risco no papel: cada pedaço fica onde o papel estava quando a bolinha passou. */
const Risco: React.FC<{ t: number; off: number }> = ({ t, off }) => {
  const op = 1 - suave(lin(t, 11.4, 11.95));
  const geo = useMemo(() => {
    if (off < 0.03) return null;
    const n = Math.max(4, Math.ceil(off * 24));
    const pts = Array.from({ length: n + 1 }, (_, i) => { const s = (off * i) / n; return new THREE.Vector3(-(off - s), PAPEL + 0.012, ONDA(s)); });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, 0.035, 6, false);
  }, [off]);
  if (!geo || op <= 0) return null;
  return <mesh geometry={geo}><Brilho cor={TINTA} forca={0.9} op={op} /></mesh>;
};

/** Tampa da caneta, ao lado, com o furinho no topo. */
const Tampa: React.FC<{ op: number; tm: number }> = ({ op, tm }) => {
  const geo = useMemo(() => new THREE.CylinderGeometry(0.3, 0.38, 2.0, 24, 1, true), []);
  return (
    <group position={[-2.1, 1.6, -0.6]} rotation={[0, 0, 0.2]}>
      <mesh geometry={geo}><Vidro cor="#4f8bff" op={0.18 + op * 0.1} /></mesh>
      <Aresta geo={geo} cor="#8fb8ff" op={0.6} />
      <mesh position={[0, 1.05, 0]}><cylinderGeometry args={[0.3, 0.3, 0.12, 24]} /><Metal cor="#2f5bff" rug={0.5} /></mesh>
      <mesh position={[0, 1.12, 0]} rotation={[PI / 2, 0, 0]}><torusGeometry args={[0.09, 0.03, 8, 20]} /><Brilho cor="#4dffa8" forca={0.4 + op * 2} /></mesh>
      <mesh position={[0.36, 0.25, 0]}><boxGeometry args={[0.06, 1.5, 0.16]} /><Metal cor="#2f5bff" rug={0.5} /></mesh>
      {op > 0 && Array.from({ length: 10 }, (_, i) => {
        const s = (tm * 0.7 + i / 10) % 1;
        return <mesh key={i} position={[Math.sin(i * 2.3) * 0.12, -0.9 + s * 2.6, Math.cos(i * 2.3) * 0.12]}>
          <sphereGeometry args={[0.04, 8, 6]} /><Brilho cor="#dff6ff" forca={2} op={op * Math.min(1, s * 5) * (1 - s)} /></mesh>;
      })}
    </group>
  );
};

const Cena3D: React.FC<{ t: number; tm: number; QS?: Q[]; tampa?: number; off: number; arIni: number }> = ({ t, tm, QS = QUADROS, tampa = 0, off, arIni }) => {
  const c = camDe(t, QS);
  return (
    <>
      <Camera pos={c.pos} alvo={c.alvo} fov={c.fov} />
      <ambientLight intensity={0.5} />
      <hemisphereLight args={["#bfe0ff", "#1a2030", 0.7]} />
      <directionalLight position={[5, 10, 8]} intensity={2.4} />
      <directionalLight position={[-8, 4, -6]} intensity={1.4} color="#4fd8ff" />
      <directionalLight position={[8, 3, -6]} intensity={1.1} color="#ff5fa2" />
      <pointLight position={[0.3, PAPEL + 0.8, 1.0]} intensity={2.5} distance={4} color="#ffffff" />
      <Papel off={off} />
      <Risco t={t} off={off} />
      <Caneta t={t} tm={tm} off={off} arIni={arIni} />
      <Tampa op={tampa} tm={tm} />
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

/** Ponto de etiqueta: local da caneta (l) ou mundo (m), calculado na hora. */
type Et = { l?: V3; m?: V3; txt: string; dx: number; dy: number; cor: string; a: number; b: number };
const etiquetasPadrao: Et[] = [
  { l: [0, 3.6, 0.14], txt: "TINTA 🍯", dx: 120, dy: -160, cor: "#4f8bff", a: 1.0, b: 2.95 },
  { l: [0.17, 2.4, 0], txt: "CARGA", dx: 150, dy: 140, cor: "#bfe4ff", a: 1.4, b: 2.95 },
  { l: [0, R_BOLA, 0.1], txt: "BOLINHA DE METAL", dx: 60, dy: -260, cor: "#c8d0da", a: 3.7, b: 5.9 },
  { l: [0.18, 0.6, 0], txt: "PONTA", dx: 140, dy: -120, cor: "#ffd98a", a: 4.2, b: 5.9 },
  { l: [0, 0.02, 0.1], txt: "GIRA E PINTA ✍️", dx: 80, dy: 200, cor: "#ffd23f", a: 6.6, b: 8.9 },
  { l: FURO, txt: "FURINHO 💨", dx: -160, dy: -160, cor: "#4dffa8", a: 9.3, b: 11.4 },
  { l: [0, 6.15, 0], txt: "AR EMPURRA A TINTA", dx: 120, dy: -140, cor: "#dff6ff", a: 9.8, b: 11.4 },
];

export const QuadroCaneta: React.FC<{ t: number; tm?: number; te?: number; fala?: React.ReactNode; painel?: number; audio?: React.ReactNode; QS?: Q[];
  etiquetas?: Et[]; tampa?: number; extra2D?: React.ReactNode; off?: number; arIni?: number }> =
  ({ t, tm, te, fala, painel = 1, audio, QS = QUADROS, etiquetas = etiquetasPadrao, tampa = 0, extra2D, off, arIni = 9.0 }) => {
    const of = off ?? anda(t);
    const { k, p } = etapa(t);
    const e = ETAPAS[k];
    const entra = suave(p / 0.12);
    const tj = te ?? t;
    const janela = (a: number, b: number) => suave((tj - a) / 0.25) * (1 - suave((tj - b) / 0.25));
    const rapido = k === 3 && p > 0.5;
    return (
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1c2a4a 0%, #0b1020 70%)" }}>
        <ThreeCanvas width={W} height={H} camera={{ fov: 46, position: LARGO.pos, near: 0.05, far: 200 }}>
          <Cena3D t={t} tm={tm ?? t} QS={QS} tampa={tampa} off={of} arIni={arIni} />
        </ThreeCanvas>

        {etiquetas.map((x, i) => <Etiqueta key={i} t={t} QS={QS} p={x.m ?? mundo(t, x.l!, of)} txt={x.txt} dx={x.dx} dy={x.dy} cor={x.cor} op={janela(x.a, x.b)} />)}

        <div style={{ position: "absolute", left: 30, right: 30, top: 110, textAlign: "center", fontFamily: FONTE, fontWeight: 900, lineHeight: 1.05 }}>
          <div style={{ fontSize: 60, color: "#ffffff", whiteSpace: "nowrap" }}>COMO FUNCIONA A CANETA</div>
          <div style={{ fontSize: 88, color: "#ffd23f", whiteSpace: "nowrap" }}>ESFEROGRÁFICA</div>
          <div style={{ fontSize: 66, color: "#ffffff" }}>POR DENTRO? ✍️</div>
        </div>

        <div style={{ position: "absolute", left: 0, right: 0, top: 1330, bottom: 0, background: "linear-gradient(to bottom, #0b102000 0%, #0b1020d9 22%, #0b1020f2 100%)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1440, textAlign: "center", fontFamily: FONTE }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 22, transform: `scale(${0.8 + 0.2 * entra})`, opacity: entra * painel }}>
            <span style={{ width: 120, height: 120, borderRadius: 60, background: e.cor, color: "#0b1020", fontWeight: 900, fontSize: 80,
              display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{e.n}</span>
            <span style={{ fontWeight: 900, fontSize: 104, color: e.cor, textShadow: `0 0 40px ${e.cor}88` }}>{e.nome}</span>
          </div>
          <div style={{ marginTop: 18, fontWeight: 700, fontSize: 44, color: "#e6eeff", opacity: entra }}>
            {fala ?? (rapido ? "uma só caneta escreve até 2 km de linha 🤯" : e.sub)}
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

export const ComoFuncionaCaneta: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <QuadroCaneta t={f / fps} audio={<Audio src={staticFile("sfx/caneta.wav")} volume={0.6} />} />;
};

// ── versão narrada (~45 s, voz do canal, ElevenLabs v4) ───────────────────────────────────────────────
// Etapas/câmera seguem a fala (MAPA); papel, bolinha e ar andam em tempo de vídeo; etiquetas com janelas em tempo de vídeo.
const PASTA_N = "videos/como-funciona-07-caneta-esferografica-mxf0oyfw/";
const VEL = 1.1, INI = 0.25, CAUDA = 0.7;
type Fala = { inicio: number; dur: number; audio: string; palavras: { w: string; t: number }[] };
const FALAS = (tlCaneta as unknown as { cenas: Fala[] }).cenas;
const SV = FALAS.map((c) => INI + c.inicio / VEL);
const ult = FALAS[FALAS.length - 1];
export const CANETA_NARRADO_DUR = SV[SV.length - 1] + ult.dur / VEL + CAUDA;
const norm = (w: string) => w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
/** Momento (no vídeo) da n-ésima vez que a palavra é dita na fala i. */
const em = (i: number, w: string, n = 0) => SV[i] + (FALAS[i].palavras.filter((p) => norm(p.w) === w)[n]?.t ?? 0) / VEL;
const MAPA: [number, number][] = [
  [0, 0], [0.6, SV[1]], [1.8, SV[2]], [3.0, SV[3]], [3.7, em(3, "bolinha")], [5.3, SV[4]], [6.0, em(4, "rola")],
  [7.6, SV[5]], [9.0, SV[6]], [9.35, em(6, "sem")], [10.0, SV[7]], [11.0, SV[8]], [12, CANETA_NARRADO_DUR],
];
const MA = MAPA.map((m) => m[0]), MV = MAPA.map((m) => m[1]);
const mapa = (x: number, de: number[], para: number[]) => {
  let i = 0;
  while (i < de.length - 2 && x >= de[i + 1]) i++;
  return para[i] + (para[i + 1] - para[i]) * clamp((x - de[i]) / (de[i + 1] - de[i]));
};
const animDe = (tv: number) => mapa(tv, MV, MA);
// papel andando em tempo de vídeo (velocidade constante enquanto escreve)
const V_N = 0.45, PASSO_N = 1 / 120;
const TAB_N = (() => { const a = [0]; const n = Math.ceil(CANETA_NARRADO_DUR / PASSO_N); for (let i = 1; i <= n; i++) a.push(a[i - 1] + escrevendo(animDe((i - 0.5) * PASSO_N)) * PASSO_N); return a; })();
const andaN = (tv: number) => { const x = Math.max(0, tv) / PASSO_N, i = Math.min(Math.floor(x), TAB_N.length - 2); return V_N * (TAB_N[i] + (TAB_N[i + 1] - TAB_N[i]) * Math.min(1, x - i)); };

const TAMPA: V3 = [-2.1, 1.6, -0.6];
const FURO_TAMPA: V3 = [TAMPA[0] - 1.12 * Math.sin(0.2), TAMPA[1] + 1.12 * Math.cos(0.2), TAMPA[2]];
const CLOSE_TAMPA = (t: number): Q => ({ t, pos: [-3.3, 2.9, 4.6], alvo: [-2.15, 1.9, -0.6] });
const QUADROS_N: Q[] = [
  CLOSE_TAMPA(0), { ...CLOSE_TAMPA(0.5), pos: [-3.2, 2.8, 4.2] },
  { t: 0.8, pos: [-1.8, 0.8, 6.4], alvo: [1.1, -0.3, 0] },
  { t: 2.9, pos: [-1.9, 0.6, 6.0], alvo: [1.1, -0.4, 0] },
  { t: 3.25, pos: [-0.9, -2.0, 2.9], alvo: [0.12, -2.95, 0] },
  { t: 5.2, pos: [-0.9, -2.2, 2.7], alvo: [0.12, -3.05, 0] },
  { t: 5.6, pos: [-2.0, -1.7, 5.6], alvo: [-0.5, -2.9, 0] },
  { t: 7.5, pos: [-2.4, -1.6, 5.8], alvo: [-0.9, -2.9, 0] },
  { t: 7.8, pos: [-3.6, -0.8, 8.6], alvo: [-1.6, -3.0, 0] },
  { t: 8.95, pos: [-3.8, -0.8, 8.8], alvo: [-1.8, -3.0, 0] },
  { t: 9.25, pos: [-0.4, 2.8, 4.6], alvo: [1.9, 1.7, 0] },
  { t: 9.95, pos: [-0.5, 2.7, 4.4], alvo: [1.9, 1.7, 0] },
  { t: 10.15, pos: [-2.6, 2.2, 8.4], alvo: [1.1, 0.6, 0] },
  { t: 10.95, pos: [-2.4, 2.0, 8.0], alvo: [1.1, 0.6, 0] },
  CLOSE_TAMPA(11.2), { ...CLOSE_TAMPA(12), pos: [-3.2, 2.8, 4.2] },
];
const PAPEL_STROKE: V3 = [-2.2, PAPEL, 0];
// janelas a/b em SEGUNDOS DO VÍDEO
const ETIQUETAS_N: Et[] = [
  { m: FURO_TAMPA, txt: "FURINHO? 🤔", dx: 120, dy: -160, cor: "#4dffa8", a: 0.8, b: SV[1] - 0.2 },
  { l: [0, 3.6, 0.14], txt: "TINTA 🍯", dx: 120, dy: -160, cor: "#4f8bff", a: em(1, "tinta"), b: SV[3] - 0.2 },
  { l: [0, 2.2, 0.14], txt: "QUASE PASTA", dx: 140, dy: 150, cor: "#bfe4ff", a: em(1, "grossa"), b: SV[2] + 0.4 },
  { l: [0, 2.2, 0.14], txt: "NÃO ESCORRE ✅", dx: 140, dy: 150, cor: "#4dffa8", a: em(2, "grossa"), b: SV[3] - 0.2 },
  { l: [0, R_BOLA, 0.1], txt: "BOLINHA DE METAL", dx: 60, dy: -260, cor: "#c8d0da", a: em(3, "bolinha"), b: SV[4] - 0.2 },
  { l: [-0.18, R_BOLA, 0], txt: "MENOR QUE 1 mm", dx: -80, dy: 230, cor: "#ffffff", a: em(3, "menor"), b: SV[4] - 0.2 },
  { l: [0.18, 0.6, 0], txt: "ENCAIXE", dx: 140, dy: -120, cor: "#ffd98a", a: em(3, "encaixe"), b: SV[4] - 0.2 },
  { l: [0, 0.02, 0.1], txt: "GIRA E PINTA ✍️", dx: 80, dy: 200, cor: "#ffd23f", a: em(4, "rola"), b: SV[5] - 0.2 },
  { m: PAPEL_STROKE, txt: "ATÉ 2 km DE LINHA 🤯", dx: 40, dy: -330, cor: "#ffd23f", a: em(5, "dois"), b: SV[6] - 0.2 },
  { l: [0, 6.35, 0], txt: "VAZIO 😬", dx: 140, dy: -160, cor: "#ff8a8a", a: em(6, "vazio"), b: SV[7] - 0.2 },
  { l: FURO, txt: "FURINHO 💨", dx: -160, dy: -160, cor: "#4dffa8", a: em(7, "furinho"), b: SV[8] - 0.2 },
  { l: [0, 6.15, 0], txt: "AR EMPURRA A TINTA", dx: 120, dy: -140, cor: "#dff6ff", a: em(7, "empurra"), b: SV[8] - 0.2 },
  { m: FURO_TAMPA, txt: "FURO DA TAMPA ✅", dx: 120, dy: -160, cor: "#4dffa8", a: em(8, "furo"), b: CANETA_NARRADO_DUR + 1 },
  { m: [TAMPA[0], TAMPA[1] - 0.6, TAMPA[2]], txt: "O AR PASSA 💨", dx: 140, dy: 200, cor: "#dff6ff", a: em(8, "ar"), b: CANETA_NARRADO_DUR + 1 },
];

const PEDACOS = FALAS.map((c, i) => {
  const ws = c.palavras.map((p) => ({ w: p.w, t: SV[i] + p.t / VEL }));
  const troca: Record<string, string> = { dois: "2" };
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

export const ComoFuncionaCanetaNarrado: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tv = f / fps;
  const fr = (x: number) => Math.max(0, Math.round(x * fps));
  const jan = (a: number, b: number) => suave((tv - a) / 0.3) * (1 - suave((tv - b) / 0.3));
  return (
    <QuadroCaneta t={animDe(tv)} tm={tv} te={tv} off={andaN(tv)} arIni={9.35} QS={QUADROS_N} etiquetas={ETIQUETAS_N}
      tampa={jan(0.3, SV[1] - 0.2) + jan(em(8, "furo"), CANETA_NARRADO_DUR + 1)}
      fala={<LegendaFala tv={tv} />} painel={suave((tv - SV[1] + 0.1) / 0.3)}
      audio={<>
        {FALAS.map((c, i) => (
          <Sequence key={i} from={fr(SV[i])} layout="none"><Audio src={staticFile(PASTA_N + c.audio)} playbackRate={VEL} /></Sequence>
        ))}
        <Audio src={staticFile("sfx/caneta-narrado.wav")} volume={0.3} />
      </>} />
  );
};

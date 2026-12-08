import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { Camera } from "../imaginaso/Bloco3D";
import tlTurbo from "../../public/videos/como-funciona-04-turbo-mxemng72/timeline.json";

// Canal "COMO FUNCIONA" #04 — turbo por dentro, estilo raio-X do #01–#03.
// Loop de 12 s: 1 ESCAPE (gás quente do motor sopra a turbina) → 2 TURBINA (gira o compressor pelo mesmo eixo)
// → 3 COMPRESSOR (puxa ar fresco, espreme, intercooler esfria) → 4 MOTOR (mais ar = mais força) → válvula "psssh" e loop.

export const TURBO_DUR = 12;
const W = 1080, H = 1920;
const PI = Math.PI;
type V3 = [number, number, number];

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const lerp3 = (a: V3, b: V3, k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;

// ── etapas ───────────────────────────────────────────────────────────────
const ETAPAS = [
  { n: 1, nome: "ESCAPE", sub: "o gás quente do motor sopra a turbina 🔥", cor: "#ff7a3c" },
  { n: 2, nome: "TURBINA", sub: "ela gira o compressor pelo mesmo eixo", cor: "#ffd23f" },
  { n: 3, nome: "COMPRESSOR", sub: "puxa ar fresco e espreme pro motor", cor: "#5fd0ff" },
  { n: 4, nome: "MOTOR", sub: "mais ar + mais combustível = mais força 💪", cor: "#4dffa8" },
];
const etapa = (t: number) => { const k = Math.min(3, Math.floor(t / 3)); return { k, p: (t - k * 3) / 3 }; };

// ── geometria ────────────────────────────────────────────────────────────
const YT = 1.5;                  // eixo do turbo
const XT = 1.2, XC = -1.2;       // turbina (quente) e compressor (frio)
const RT = 0.62, RC = 0.74;
const MOTOR_Y = -1.8;            // centro do bloco
const PISTOES = [-1.5, -0.5, 0.5, 1.5];
const FASE = [0, PI, PI, 0];

// trilhas dos fluidos
const CV = (pts: V3[]) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
const C_ESCAPE = CV([[0.9, -0.55, -0.45], [1.25, -0.05, -0.35], [1.35, 0.35, -0.15], [XT, YT - 0.92, 0]]);
const C_SAIDA = CV([[XT + 0.45, YT, 0], [2.3, YT, -0.3], [2.8, 0.9, -1.2], [2.9, -1.0, -1.5], [2.9, -3.2, -1.6]]);
const C_ADMISSAO = CV([[-3.3, 3.1, 0], [-2.9, 2.2, 0], [-2.2, YT, 0], [XC - 0.5, YT, 0]]);
const C_PRESSAO = CV([[XC, YT + 0.95, 0], [-0.9, 2.9, 0], [-0.6, 3.75, 0], [0.2, 3.95, 0], [1.6, 3.95, 0], [2.6, 3.8, 0.2],
  [3.25, 3.0, 0.8], [3.3, 0.6, 0.9], [2.8, -0.3, 0.8], [1.8, -0.62, 0.6]]);
const VALVULA: V3 = [3.3, 2.0, 0.9];

// ── tempo: giro do turbo e do motor ─────────────────────────────────────
const W_TURBO = 5.2;
const W_MOTOR = (2 * PI * 6) / 12;
const spool = (t: number) => suave(lin(t, 0.6, 3.0)) * (1 - suave(lin(t, 11.2, 12)));
const wTurbo = (t: number) => W_TURBO * (0.3 + 0.7 * spool(t));
const ar = (t: number) => suave(lin(t, 6.0, 6.8)) * (1 - suave(lin(t, 11.3, 11.9)));
const pressao = (t: number) => suave(lin(t, 6.8, 8.0)) * (1 - suave(lin(t, 11.2, 11.6)));
const psssh = (t: number) => (t > 11.15 && t < 12 ? Math.sin(PI * lin(t, 11.15, 11.95)) : 0);

const integrar = (w: (t: number) => number, periodo: number, corr0: number) => {
  const N = 12 * 240, dt = 12 / N, acc = new Float64Array(N + 1);
  for (let i = 0; i < N; i++) acc[i + 1] = acc[i] + w((i + 0.5) * dt) * dt;
  const fim = acc[N], alvo = Math.round(fim / periodo) * periodo;
  return (t: number) => {
    const x = clamp(t / 12) * N, i = Math.floor(x), f = x - i;
    const a = acc[i] + (acc[Math.min(N, i + 1)] - acc[i]) * f;
    return a + (alvo - fim) * suave(lin(t, corr0, 12));
  };
};
const angTurbo = integrar(wTurbo, PI, 10.8);   // 10 e 12 pás: período comum π

// ── câmera ───────────────────────────────────────────────────────────────
type Q = { t: number; pos: V3; alvo: V3 };
const LARGO: Q = { t: 0, pos: [7.4, 5.2, 15.4], alvo: [0, 0.75, 0] };
const QUADROS: Q[] = [
  LARGO, { ...LARGO, t: 0.8 },
  { t: 2.2, pos: [5.6, 2.2, 8.4], alvo: [1.0, 0.2, 0] },
  { t: 2.9, pos: [5.4, 2.4, 8.0], alvo: [1.0, 0.3, 0] },
  { t: 3.7, pos: [2.2, 3.4, 6.2], alvo: [0, YT, 0] },
  { t: 5.7, pos: [1.9, 3.1, 5.8], alvo: [0, YT, 0] },
  { t: 6.6, pos: [-4.4, 4.6, 7.6], alvo: [-1.3, 2.4, 0] },
  { t: 8.6, pos: [-4.0, 4.4, 7.2], alvo: [-1.0, 2.5, 0] },
  { t: 9.6, pos: [6.6, 2.4, 10.4], alvo: [1.0, -0.2, 0] },
  { t: 10.9, pos: [6.9, 2.9, 11.0], alvo: [1.2, 0.3, 0] },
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
/** Rotor com pás torcidas (eixo X). */
const Rotor: React.FC<{ x: number; r: number; n: number; ang: number; cor: string; torce: number; brilho?: number }> = ({ x, r, n, ang, cor, torce, brilho = 0 }) => (
  <group position={[x, YT, 0]} rotation={[ang, 0, 0]}>
    <mesh rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.16, 0.24, 0.55, 18]} /><Metal cor={cor} em={cor} emi={brilho * 0.3} /></mesh>
    {Array.from({ length: n }, (_, i) => (
      <group key={i} rotation={[(i / n) * 2 * PI, 0, 0]}>
        <mesh position={[0, (r + 0.18) / 2, 0]} rotation={[0, torce, 0]}>
          <boxGeometry args={[0.46, r - 0.16, 0.035]} /><Metal cor={cor} rug={0.25} em={cor} emi={brilho * 0.35} />
        </mesh>
      </group>
    ))}
  </group>
);

/** Caracol (voluta) de vidro em volta de um rotor. */
const Caracol: React.FC<{ x: number; cor: string; raio: number }> = ({ x, cor, raio }) => {
  const geo = useMemo(() => { const g = new THREE.TorusGeometry(raio, 0.3, 14, 40); g.rotateY(PI / 2); return g; }, [raio]);
  const geoC = useMemo(() => { const g = new THREE.CylinderGeometry(raio - 0.05, raio - 0.05, 0.62, 32, 1, true); g.rotateZ(PI / 2); return g; }, [raio]);
  return (
    <group position={[x, YT, 0]}>
      <mesh geometry={geo}><Vidro cor={cor} op={0.12} /></mesh>
      <Aresta geo={geo} cor={cor} op={0.18} />
      <mesh geometry={geoC}><Vidro cor={cor} op={0.07} /></mesh>
    </group>
  );
};

const Eixo: React.FC<{ ang: number; brilho: number }> = ({ ang, brilho }) => (
  <group position={[0, YT, 0]}>
    <group rotation={[ang, 0, 0]}>
      <mesh rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.08, 0.08, XT - XC + 0.2, 14]} /><Metal cor="#d8dee6" em="#ffd23f" emi={brilho * 0.8} /></mesh>
      <mesh position={[0, 0.08, 0]}><boxGeometry args={[XT - XC - 0.5, 0.02, 0.04]} /><Brilho cor="#ffd23f" forca={0.6 + brilho * 1.5} /></mesh>
    </group>
    {/* mancal no meio (com óleo) */}
    <mesh rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.34, 0.34, 0.9, 24, 1, true]} /><Vidro cor="#c8a050" op={0.25} /></mesh>
    {[-0.46, 0.46].map((dx) => <mesh key={dx} position={[dx, 0, 0]} rotation={[0, 0, PI / 2]}><torusGeometry args={[0.34, 0.05, 8, 28]} /><Metal cor="#8a94a2" /></mesh>)}
  </group>
);

const Cano: React.FC<{ curva: THREE.CatmullRomCurve3; r?: number; cor?: string; op?: number }> = ({ curva, r = 0.2, cor = "#9fd8ff", op = 0.13 }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(curva, 80, r, 14, false), [curva, r]);
  return <mesh geometry={geo}><Vidro cor={cor} op={op} /></mesh>;
};

/** Partículas correndo numa curva. */
const Fluxo: React.FC<{ curva: THREE.CatmullRomCurve3; t: number; ativo: number; cor: string; vel?: number; n?: number; tam?: number }> =
  ({ curva, t, ativo, cor, vel = 0.4, n = 18, tam = 0.08 }) => {
    if (ativo <= 0) return null;
    return (
      <>
        {Array.from({ length: n }, (_, i) => {
          const s = ((t * vel + i / n) % 1);
          const p = curva.getPointAt(s);
          const j = Math.sin(i * 12.9898) * 0.07;
          return <mesh key={i} position={[p.x + j, p.y - j, p.z + j]}><sphereGeometry args={[tam, 8, 6]} /><Brilho cor={cor} forca={2.2} op={ativo * Math.min(1, s * 10, (1 - s) * 10)} /></mesh>;
        })}
      </>
    );
  };

/** Redemoinho dentro do caracol. */
const Giro: React.FC<{ x: number; ang: number; ativo: number; cor: string; raio: number; n?: number }> = ({ x, ang, ativo, cor, raio, n = 14 }) => {
  if (ativo <= 0) return null;
  return (
    <group position={[x, YT, 0]} rotation={[ang * 0.9, 0, 0]}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * 2 * PI;
        return <mesh key={i} position={[Math.sin(i * 3.1) * 0.15, Math.sin(a) * raio, Math.cos(a) * raio]}><sphereGeometry args={[0.075, 8, 6]} /><Brilho cor={cor} forca={2.2} op={ativo} /></mesh>;
      })}
    </group>
  );
};

const Motor: React.FC<{ t: number; forca: number }> = ({ t, forca }) => {
  const geo = useMemo(() => new THREE.BoxGeometry(4.4, 2.4, 1.9), []);
  const th = W_MOTOR * t;
  return (
    <group>
      <group position={[0, MOTOR_Y, 0]}>
        <mesh geometry={geo}><Vidro op={0.08} /></mesh>
        <Aresta geo={geo} />
      </group>
      {PISTOES.map((x, i) => {
        const y = MOTOR_Y - 0.35 + 0.32 * Math.cos(th + FASE[i]);
        const topo = Math.max(0, Math.cos(th + FASE[i]) - 0.75) * 4;
        return (
          <group key={x}>
            <mesh position={[x, MOTOR_Y + 0.15, 0]}><cylinderGeometry args={[0.38, 0.38, 1.9, 24, 1, true]} /><Vidro cor="#cfe8ff" op={0.12} /></mesh>
            <mesh position={[x, y, 0]}><cylinderGeometry args={[0.35, 0.35, 0.45, 24]} /><Metal cor="#c0c8d2" /></mesh>
            <mesh position={[x, y - 0.6, 0]}><boxGeometry args={[0.12, 0.9, 0.12]} /><Metal cor="#8a94a2" /></mesh>
            {/* explosão na câmara, mais forte com turbo */}
            {topo > 0 && (
              <>
                <mesh position={[x, MOTOR_Y + 0.85, 0]} scale={0.6 + topo * (0.3 + 0.5 * forca)}><sphereGeometry args={[0.15, 12, 8]} /><Brilho cor="#ffb347" forca={2} op={0.5 + 0.4 * topo} /></mesh>
                <pointLight position={[x, MOTOR_Y + 0.9, 0.6]} intensity={topo * (3 + forca * 9)} distance={2.6} color="#ff8a3c" />
              </>
            )}
          </group>
        );
      })}
    </group>
  );
};

const Intercooler: React.FC<{ frio: number }> = ({ frio }) => {
  const geo = useMemo(() => new THREE.BoxGeometry(2.0, 0.75, 0.5), []);
  return (
    <group position={[0.9, 3.95, 0]}>
      <mesh geometry={geo}><Vidro cor="#9fd8ff" op={0.12} /></mesh>
      <Aresta geo={geo} op={0.6} />
      {Array.from({ length: 14 }, (_, i) => (
        <mesh key={i} position={[-0.9 + i * 0.138, 0, 0]}><boxGeometry args={[0.02, 0.7, 0.46]} /><Metal cor="#a9c8e0" em="#5fd0ff" emi={frio * 0.6} /></mesh>
      ))}
    </group>
  );
};

const Filtro: React.FC = () => (
  <group position={[-3.3, 3.25, 0]} rotation={[0, 0, -0.45]}>
    <mesh><cylinderGeometry args={[0.5, 0.5, 0.7, 24]} /><meshStandardMaterial color="#b0302a" roughness={0.8} /></mesh>
    {Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * 2 * PI;
      return <mesh key={i} position={[Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5]}><boxGeometry args={[0.06, 0.66, 0.06]} /><meshStandardMaterial color="#6a1a16" /></mesh>;
    })}
    <mesh position={[0, 0.38, 0]}><cylinderGeometry args={[0.54, 0.54, 0.06, 24]} /><Metal cor="#5a6270" /></mesh>
  </group>
);

const Valvula: React.FC<{ t: number; jato: number }> = ({ t, jato }) => (
  <group position={VALVULA}>
    <mesh rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.2, 0.2, 0.5, 18]} /><Metal cor="#4a9a5a" /></mesh>
    {jato > 0 && Array.from({ length: 14 }, (_, i) => {
      const s = ((t * 2.2 + i / 14) % 1);
      const a = i * 2.4;
      return <mesh key={i} position={[0.3 + s * 1.4, Math.sin(a) * s * 0.6, Math.cos(a) * s * 0.6]} scale={0.6 + s * 1.6}>
        <sphereGeometry args={[0.09, 8, 6]} /><Brilho cor="#ffffff" forca={1.2} op={jato * (1 - s) * 0.9} /></mesh>;
    })}
  </group>
);

const Cena3D: React.FC<{ t: number; QS?: Q[]; tremor?: number }> = ({ t, QS = QUADROS, tremor = 0 }) => {
  const { k } = etapa(t);
  const c0 = camDe(t, QS);
  const c = tremor > 0 ? { ...c0, pos: c0.pos.map((v, i) => v + Math.sin(t * 900 + i * 2) * 0.12 * tremor) as V3 } : c0;
  const a = angTurbo(t);
  const sp = spool(t);
  const forca = k === 3 ? suave(lin(t, 9.0, 9.6)) * (1 - suave(lin(t, 11.2, 11.8))) : 0;
  return (
    <>
      <Camera pos={c.pos} alvo={c.alvo} fov={c.fov} />
      <ambientLight intensity={0.5} />
      <hemisphereLight args={["#bfe0ff", "#1a2030", 0.7]} />
      <directionalLight position={[5, 10, 8]} intensity={2.4} />
      <directionalLight position={[-8, 4, -6]} intensity={1.4} color="#4fd8ff" />
      <directionalLight position={[8, 3, -6]} intensity={1.1} color="#ff5fa2" />
      <Motor t={t} forca={forca} />
      {/* lado quente */}
      <Cano curva={C_ESCAPE} r={0.22} cor="#ffb08a" op={0.16} />
      <Cano curva={C_SAIDA} r={0.22} cor="#c0c8d2" op={0.1} />
      <Caracol x={XT} cor="#ff9a6a" raio={0.95} />
      <Rotor x={XT} r={RT} n={10} ang={a} cor="#d9a06a" torce={0.55} brilho={k <= 1 ? sp : 0.3} />
      <Fluxo curva={C_ESCAPE} t={t} ativo={1} cor="#ff6a2a" vel={0.55 + forca * 0.5} n={14 + Math.round(forca * 8)} />
      <Giro x={XT} ang={a} ativo={0.6 + 0.4 * sp} cor="#ff7a3c" raio={0.95} />
      <Fluxo curva={C_SAIDA} t={t} ativo={0.8} cor="#9aa4b0" vel={0.35} n={14} tam={0.07} />
      {/* eixo */}
      <Eixo ang={a} brilho={suave(lin(t, 4.4, 4.8)) * (1 - suave(lin(t, 5.8, 6.1)))} />
      {/* lado frio */}
      <Cano curva={C_ADMISSAO} r={0.26} cor="#9fd8ff" op={0.12} />
      <Cano curva={C_PRESSAO} r={0.2} cor="#7fd3ff" op={0.15} />
      <Caracol x={XC} cor="#7fd3ff" raio={1.0} />
      <Rotor x={XC} r={RC} n={12} ang={a} cor="#c8d0da" torce={-0.6} brilho={k >= 2 ? ar(t) * 0.6 : 0} />
      <Filtro />
      <Intercooler frio={pressao(t)} />
      <Valvula t={t} jato={psssh(t)} />
      <Fluxo curva={C_ADMISSAO} t={t} ativo={ar(t)} cor="#bfefff" vel={0.6} n={14} tam={0.09} />
      <Giro x={XC} ang={-a} ativo={ar(t)} cor="#5fd0ff" raio={1.0} />
      <Fluxo curva={C_PRESSAO} t={t} ativo={pressao(t)} cor="#3fb8ff" vel={0.3} n={36} tam={0.065} />
      {forca > 0 && <pointLight position={[0, MOTOR_Y + 1.6, 1.6]} intensity={forca * 5} distance={6} color="#4dffa8" />}
      <gridHelper args={[30, 30, "#2a3a5a", "#1a2540"]} position={[0, MOTOR_Y - 1.25, 0]} />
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
  const by = Math.min(1380, Math.max(400, a.y + dy));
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
  { p: [-1.5, MOTOR_Y + 1.2, 0.95], txt: "MOTOR", dx: -100, dy: 180, cor: "#ffffff", a: 0.5, b: 2.0 },
  { p: [1.3, 0.2, -0.3], txt: "GÁS QUENTE 🔥", dx: 140, dy: 160, cor: "#ff7a3c", a: 1.0, b: 2.9 },
  { p: [XT, YT + 0.7, 0.2], txt: "TURBINA", dx: 140, dy: -200, cor: "#ff9a6a", a: 1.8, b: 5.8 },
  { p: [0, YT + 0.1, 0.1], txt: "MESMO EIXO", dx: -60, dy: 230, cor: "#ffd23f", a: 3.6, b: 5.8 },
  { p: [XC, YT + 0.8, 0.2], txt: "COMPRESSOR", dx: -120, dy: -200, cor: "#5fd0ff", a: 4.2, b: 8.8 },
  { p: [-3.3, 3.25, 0.4], txt: "AR FRESCO", dx: 60, dy: -170, cor: "#bfefff", a: 6.2, b: 8.8 },
  { p: [0.9, 4.3, 0], txt: "INTERCOOLER ❄️", dx: 80, dy: -150, cor: "#5fd0ff", a: 7.3, b: 8.8 },
  { p: [0, MOTOR_Y + 0.9, 0.95], txt: "MAIS AR = MAIS FORÇA 💪", dx: -200, dy: 200, cor: "#4dffa8", a: 9.5, b: 11.0 },
  { p: VALVULA, txt: "PSSSH! 💨", dx: -160, dy: -170, cor: "#ffffff", a: 11.15, b: 11.85 },
];

export const QuadroTurbo: React.FC<{ t: number; fala?: React.ReactNode; painel?: number; audio?: React.ReactNode; QS?: Q[]; tremor?: number;
  etiquetas?: Et[]; extra2D?: React.ReactNode }> =
  ({ t, fala, painel = 1, audio, QS = QUADROS, tremor = 0, etiquetas = etiquetasPadrao, extra2D }) => {
    const { k, p } = etapa(t);
    const e = ETAPAS[k];
    const entra = suave(p / 0.12);
    const janela = (a: number, b: number) => suave((t - a) / 0.25) * (1 - suave((t - b) / 0.25));
    const rapido = k === 3 && p > 0.5;
    return (
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1c2a4a 0%, #0b1020 70%)" }}>
        <ThreeCanvas width={W} height={H} camera={{ fov: 46, position: LARGO.pos, near: 0.1, far: 200 }}>
          <Cena3D t={t} QS={QS} tremor={tremor} />
        </ThreeCanvas>

        {etiquetas.map((x, i) => <Etiqueta key={i} t={t} QS={QS} p={x.p} txt={x.txt} dx={x.dx} dy={x.dy} cor={x.cor} op={janela(x.a, x.b)} />)}

        <div style={{ position: "absolute", left: 40, right: 40, top: 110, textAlign: "center", fontFamily: FONTE, fontWeight: 900, lineHeight: 1.05 }}>
          <div style={{ fontSize: 66, color: "#ffffff" }}>COMO FUNCIONA O</div>
          <div style={{ fontSize: 120, color: "#ffd23f" }}>TURBO</div>
          <div style={{ fontSize: 66, color: "#ffffff" }}>POR DENTRO? 🌀</div>
        </div>

        <div style={{ position: "absolute", left: 0, right: 0, top: 1330, bottom: 0, background: "linear-gradient(to bottom, #0b102000 0%, #0b1020d9 22%, #0b1020f2 100%)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1440, textAlign: "center", fontFamily: FONTE }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 22, transform: `scale(${0.8 + 0.2 * entra})`, opacity: entra * painel }}>
            <span style={{ width: 120, height: 120, borderRadius: 60, background: e.cor, color: "#0b1020", fontWeight: 900, fontSize: 80,
              display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{e.n}</span>
            <span style={{ fontWeight: 900, fontSize: e.nome.length > 9 ? 88 : 104, color: e.cor, textShadow: `0 0 40px ${e.cor}88` }}>{e.nome}</span>
          </div>
          <div style={{ marginTop: 18, fontWeight: 700, fontSize: 44, color: "#e6eeff", opacity: entra }}>
            {fala ?? (rapido ? "o turbo gira até 200 mil vezes por minuto 🤯" : e.sub)}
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

export const ComoFuncionaTurbo: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <QuadroTurbo t={f / fps} audio={<>
      <Audio src={staticFile("sfx/turbo.wav")} volume={0.6} />
      <Sequence from={Math.round(6.0 * fps)} layout="none"><Audio src={staticFile("sfx/whoosh.wav")} volume={0.3} /></Sequence>
    </>} />
  );
};

// ── versão narrada (~45 s, voz do canal, ElevenLabs v4): a animação de 12 s estica para seguir as 9 falas ──────
const PASTA_N = "videos/como-funciona-04-turbo-mxemng72/";
const VEL = 1.1, INI = 0.25, CAUDA = 0.6;
type Fala = { inicio: number; dur: number; audio: string; palavras: { w: string; t: number }[] };
const FALAS = (tlTurbo as unknown as { cenas: Fala[] }).cenas;
const SV = FALAS.map((c) => INI + c.inicio / VEL);
const ult = FALAS[FALAS.length - 1];
export const TURBO_NARRADO_DUR = INI + (ult.inicio + ult.dur) / VEL + CAUDA;
const norm = (w: string) => w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const em = (i: number, w: string) => SV[i] + (FALAS[i].palavras.find((p) => norm(p.w) === w)?.t ?? 0) / VEL;
const MAPA: [number, number][] = [
  [0, 0], [0.8, SV[1]], [1.6, SV[2]], [2.4, em(2, "turbina")], [3.0, SV[3]], [4.3, SV[4]],
  [6.0, SV[5]], [6.8, em(5, "espreme")], [7.4, em(5, "intercooler")], [9.0, SV[6]], [10.1, SV[7]], [11.0, SV[8]],
  [11.15, em(8, "soltando")], [11.6, em(8, "psssh")], [12, TURBO_NARRADO_DUR],
];
const MA = MAPA.map((m) => m[0]), MV = MAPA.map((m) => m[1]);
const mapa = (x: number, de: number[], para: number[]) => {
  let i = 0;
  while (i < de.length - 2 && x >= de[i + 1]) i++;
  return para[i] + (para[i + 1] - para[i]) * clamp((x - de[i]) / (de[i + 1] - de[i]));
};
const animDe = (tv: number) => mapa(tv, MV, MA);

/** Afasta a câmera do alvo (closes mais abertos). */
const afasta = (q: Q, k: number): Q => ({ ...q, pos: q.pos.map((v, i) => q.alvo[i] + (v - q.alvo[i]) * k) as V3 });
const QUADROS_N: Q[] = ([
  LARGO,
  { t: 0.78, pos: [6.6, 4.7, 13.8], alvo: [0, 0.75, 0] },
  { t: 1.0, pos: [5.6, 2.2, 8.4], alvo: [1.0, 0.2, 0] },
  { t: 1.55, pos: [5.4, 2.1, 8.0], alvo: [1.0, 0.2, 0] },
  { t: 1.85, pos: [4.8, 2.6, 6.6], alvo: [1.2, 0.9, 0] },
  { t: 2.95, pos: [4.6, 2.5, 6.2], alvo: [1.2, 0.9, 0] },
  { t: 3.25, pos: [3.9, 2.7, 4.6], alvo: [XT, YT, 0] },
  { t: 4.25, pos: [3.6, 2.6, 4.3], alvo: [XT, YT, 0] },
  { t: 4.6, pos: [2.2, 3.4, 6.2], alvo: [0, YT, 0] },
  { t: 5.3, pos: [1.9, 3.2, 5.9], alvo: [0, YT, 0] },
  { t: 5.75, pos: [-1.6, 3.2, 5.6], alvo: [-1.0, YT, 0] },
  { t: 6.6, pos: [-4.4, 4.6, 7.6], alvo: [-1.3, 2.4, 0] },
  { t: 8.6, pos: [-4.0, 4.4, 7.2], alvo: [-1.0, 2.5, 0] },
  { t: 9.3, pos: [3.4, 0.4, 7.0], alvo: [0, -1.5, 0] },
  { t: 10.0, pos: [3.1, 0.3, 6.6], alvo: [0, -1.5, 0] },
  { t: 10.4, pos: [6.6, 2.4, 10.4], alvo: [1.0, -0.2, 0] },
  { t: 10.95, pos: [6.9, 2.6, 10.8], alvo: [1.0, 0.0, 0] },
  { t: 11.2, pos: [6.6, 3.4, 6.2], alvo: [3.0, 2.0, 0.6] },
  { t: 11.75, pos: [6.4, 3.3, 6.0], alvo: [3.0, 2.0, 0.6] },
  { ...LARGO, t: 12 },
] as Q[]).map((q, i, arr) => (i === 0 || i === arr.length - 1 ? q : afasta(q, i === 1 ? 1 : 1.38)));
const ETIQUETAS_N: Et[] = [
  { p: [-1.5, MOTOR_Y + 1.2, 0.95], txt: "MOTOR", dx: -100, dy: 180, cor: "#ffffff", a: 0.85, b: 1.6 },
  { p: [1.3, 0.2, -0.3], txt: "GÁS QUENTE 🔥", dx: 140, dy: 160, cor: "#ff7a3c", a: 1.1, b: 2.4 },
  { p: [XT, YT + 0.7, 0.2], txt: "TURBINA", dx: 140, dy: -200, cor: "#ff9a6a", a: 2.35, b: 4.3 },
  { p: [XT, YT - 0.7, 0.2], txt: "200 MIL RPM 🤯", dx: -160, dy: 230, cor: "#ffd23f", a: 3.45, b: 4.3 },
  { p: [0, YT + 0.1, 0.1], txt: "MESMO EIXO", dx: -60, dy: 230, cor: "#ffd23f", a: 4.6, b: 6.0 },
  { p: [XC, YT + 0.8, 0.2], txt: "COMPRESSOR", dx: -120, dy: -200, cor: "#5fd0ff", a: 5.55, b: 8.8 },
  { p: [-3.3, 3.25, 0.4], txt: "AR FRESCO", dx: 60, dy: -170, cor: "#bfefff", a: 6.1, b: 8.8 },
  { p: [0.9, 4.3, 0], txt: "INTERCOOLER ❄️", dx: 80, dy: -150, cor: "#5fd0ff", a: 7.4, b: 8.8 },
  { p: [0, MOTOR_Y + 0.9, 0.95], txt: "MAIS AR = MAIS FORÇA 💪", dx: -200, dy: -260, cor: "#4dffa8", a: 9.3, b: 10.1 },
  { p: [1.0, MOTOR_Y + 1.2, 0.95], txt: "PEQUENO + TURBO 🚀", dx: -120, dy: 200, cor: "#4dffa8", a: 10.3, b: 11.0 },
  { p: VALVULA, txt: "VÁLVULA", dx: -160, dy: 200, cor: "#4a9a5a", a: 11.1, b: 11.6 },
  { p: VALVULA, txt: "PSSSH! 💨", dx: -160, dy: -200, cor: "#ffffff", a: 11.55, b: 12.2 },
];

const PEDACOS = FALAS.map((c, i) => {
  const ws = c.palavras.map((p) => ({ w: p.w, t: SV[i] + p.t / VEL }));
  const out: { w: string; t: number }[] = [];
  for (let j = 0; j < ws.length; j++) {
    if (norm(ws[j].w) === "duzentas" && ws[j + 1] && norm(ws[j + 1].w) === "mil") { out.push({ w: "200 mil", t: ws[j].t }); j += 1; }
    else out.push(ws[j]);
  }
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

export const ComoFuncionaTurboNarrado: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tv = f / fps;
  const fr = (x: number) => Math.max(0, Math.round(x * fps));
  return (
    <QuadroTurbo t={animDe(tv)} QS={QUADROS_N} etiquetas={ETIQUETAS_N}
      fala={<LegendaFala tv={tv} />} painel={suave((tv - SV[1] + 0.1) / 0.3)}
      audio={<>
        {FALAS.map((c, i) => (
          <Sequence key={i} from={fr(SV[i])} layout="none"><Audio src={staticFile(PASTA_N + c.audio)} playbackRate={VEL} /></Sequence>
        ))}
        <Audio src={staticFile("sfx/turbo-narrado.wav")} volume={0.24} />
        <Sequence from={fr(em(5, "puxa"))} layout="none"><Audio src={staticFile("sfx/whoosh.wav")} volume={0.22} /></Sequence>
        <Sequence from={fr(em(8, "psssh") - 0.05)} layout="none"><Audio src={staticFile("sfx/psssh.wav")} volume={0.55} /></Sequence>
      </>} />
  );
};

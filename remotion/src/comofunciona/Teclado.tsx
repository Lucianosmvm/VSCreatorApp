import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { Camera } from "../imaginaso/Bloco3D";

// Canal "COMO FUNCIONA" #02 — teclado musical por dentro, mesmo estilo raio-X do motor (#01).
// Loop de 12 s em câmera lenta: 1 TECLA (desce e amassa a borracha) → 2 CONTATO (borracha fecha o circuito, pulso elétrico)
// → 3 PROCESSADOR (lê a nota e busca o som) → 4 ALTO-FALANTE (cone vibra, ondas de som) → tecla sobe e volta ao começo.

export const TECLADO_DUR = 12;
const W = 1080, H = 1920;
const PI = Math.PI;
type V3 = [number, number, number];

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const lerp3 = (a: V3, b: V3, k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;

// ── etapas ───────────────────────────────────────────────────────────────
const ETAPAS = [
  { n: 1, nome: "TECLA", sub: "você aperta e ela desce", cor: "#7fd3ff", t0: 0 },
  { n: 2, nome: "CONTATO", sub: "a borracha encosta e fecha o circuito ⚡", cor: "#ffd23f", t0: 3 },
  { n: 3, nome: "PROCESSADOR", sub: "o chip lê a nota e busca o som gravado", cor: "#c38bff", t0: 6 },
  { n: 4, nome: "ALTO-FALANTE", sub: "o sinal faz o cone vibrar e sai o som 🔊", cor: "#4dffa8", t0: 9 },
];
const etapa = (t: number) => { const k = Math.min(3, Math.floor(t / 3)); return { k, p: (t - k * 3) / 3 }; };

// ── geometria ────────────────────────────────────────────────────────────
const PCB_Y = 0.32;          // topo da placa
const PIVO_Y = 1.15, PIVO_Z = -1.4;
const TECLA_C = 3.0;         // comprimento da tecla branca
const XS = [-3.2, -2.3, -1.4, -0.5, 0.4]; // teclas brancas (Dó Ré Mi Fá Sol)
const APERTADA = 0;          // Dó
const PRETAS = [-2.75, -1.85, -0.05];
const DOMO_Z = 0.6;          // borracha sob a tecla
const FALANTE: V3 = [2.55, 0, 0.35];
const CHIP: V3 = [2.55, PCB_Y, -1.55];

/** Quanto a tecla está apertada (0..1): desce devagar na etapa 1, fica, sobe no fim. */
const aperto = (t: number) => suave(lin(t, 0.6, 2.6)) * (1 - suave(lin(t, 11.0, 11.7)));
const ANG_MAX = 0.1;

// ── câmera com quadros-chave (o último volta ao primeiro: loop) ──────────
type Q = { t: number; pos: V3; alvo: V3 };
const LARGO: Q = { t: 0, pos: [3.2, 12.6, 13.2], alvo: [-0.3, 0.3, -0.2] };
const QUADROS: Q[] = [
  LARGO, { ...LARGO, t: 0.9 },
  { t: 2.6, pos: [0.6, 4.6, 5.6], alvo: [-2.8, 0.8, 0.4] },
  { t: 3.5, pos: [-0.6, 1.25, 4.6], alvo: [-3.2, 0.55, 0.5] },
  { t: 5.6, pos: [-0.9, 1.1, 4.0], alvo: [-3.2, 0.5, 0.5] },
  { t: 6.15, pos: [0.2, 8.8, 7.2], alvo: [0.6, 0.4, -0.7] },
  { t: 6.8, pos: [5.4, 4.8, 0.8], alvo: [2.3, 0.4, -1.3] },
  { t: 8.6, pos: [4.9, 4.2, 0.4], alvo: [2.4, 0.4, -1.4] },
  { t: 9.5, pos: [4.8, 5.6, 6.4], alvo: [2.3, 1.2, 0.2] },
  { t: 10.8, pos: [4.4, 5.2, 5.8], alvo: [2.3, 1.2, 0.2] },
  { ...LARGO, t: 12 },
];
const camDe = (t: number) => {
  const i = Math.max(0, QUADROS.findIndex((q, j) => j < QUADROS.length - 1 && t >= q.t && t < QUADROS[j + 1].t));
  const a = QUADROS[i], b = QUADROS[Math.min(QUADROS.length - 1, i + 1)];
  const k = suave(lin(t, a.t, b.t));
  return { pos: lerp3(a.pos, b.pos, k), alvo: lerp3(a.alvo, b.alvo, k), fov: 46 };
};
const projetar = (t: number, p: V3) => {
  const c = camDe(t);
  const cam = new THREE.PerspectiveCamera(c.fov, W / H, 0.1, 200);
  cam.position.set(...c.pos); cam.lookAt(...c.alvo); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(cam);
  return { x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H, atras: v.z > 1 };
};

// ── materiais ────────────────────────────────────────────────────────────
const Metal: React.FC<{ cor?: string; rug?: number }> = ({ cor = "#b8c2cc", rug = 0.32 }) => <meshStandardMaterial color={cor} metalness={0.85} roughness={rug} />;
const Vidro: React.FC<{ cor?: string; op?: number }> = ({ cor = "#9fd8ff", op = 0.12 }) => (
  <meshPhysicalMaterial color={cor} transparent opacity={op} roughness={0.08} metalness={0.1} clearcoat={1} depthWrite={false} side={THREE.DoubleSide} />
);
const Aresta: React.FC<{ geo: THREE.BufferGeometry; cor?: string; op?: number }> = ({ geo, cor = "#7fd3ff", op = 0.5 }) => {
  const e = useMemo(() => new THREE.EdgesGeometry(geo, 25), [geo]);
  return <lineSegments geometry={e}><lineBasicMaterial color={cor} transparent opacity={op} /></lineSegments>;
};
const Brilho: React.FC<{ cor: string; forca?: number; op?: number }> = ({ cor, forca = 1, op = 1 }) => (
  <meshStandardMaterial color={cor} emissive={cor} emissiveIntensity={forca} transparent={op < 1} opacity={op} />
);

// ── peças ────────────────────────────────────────────────────────────────
const Carcaca: React.FC = () => {
  const geo = useMemo(() => new THREE.BoxGeometry(8.0, 1.5, 4.6), []);
  return (
    <group position={[0, 0.75, -0.1]}>
      <mesh geometry={geo}><Vidro op={0.08} /></mesh>
      <Aresta geo={geo} />
    </group>
  );
};

/** Placa de circuito com trilhas douradas (barramento das teclas até o chip, e do chip ao alto-falante). */
const TRILHAS: [V3, V3][] = [
  ...XS.map((x) => [[x, PCB_Y + 0.01, DOMO_Z], [x, PCB_Y + 0.01, -1.95]] as [V3, V3]),
  [[XS[0], PCB_Y + 0.01, -1.95], [CHIP[0] - 0.55, PCB_Y + 0.01, -1.95]],
  [[CHIP[0], PCB_Y + 0.01, -1.0], [CHIP[0], PCB_Y + 0.01, FALANTE[2] - 0.9]],
];
const Placa: React.FC = () => (
  <group>
    <mesh position={[0, PCB_Y - 0.07, -0.1]}><boxGeometry args={[7.8, 0.14, 4.4]} /><meshStandardMaterial color="#0f6b3a" roughness={0.6} metalness={0.1} /></mesh>
    {TRILHAS.map(([a, b], i) => {
      const c = lerp3(a, b, 0.5), dx = Math.abs(b[0] - a[0]), dz = Math.abs(b[2] - a[2]);
      return <mesh key={i} position={c}><boxGeometry args={[Math.max(0.06, dx), 0.02, Math.max(0.06, dz)]} /><Metal cor="#e8b84a" rug={0.25} /></mesh>;
    })}
    {/* pares de contato dourados sob cada borracha */}
    {XS.map((x) => [-0.12, 0.12].map((dx) => (
      <mesh key={`${x}${dx}`} position={[x + dx, PCB_Y + 0.015, DOMO_Z]}><boxGeometry args={[0.16, 0.03, 0.4]} /><Metal cor="#ffd27a" rug={0.2} /></mesh>
    )))}
    {/* componentes pequenos */}
    {[[-3.4, -1.7], [0.9, -1.75], [1.4, 1.4], [-0.9, -1.75]].map(([x, z], i) => (
      <mesh key={i} position={[x, PCB_Y + 0.08, z]}><boxGeometry args={[0.35, 0.16, 0.2]} /><meshStandardMaterial color={i % 2 ? "#2a2a33" : "#c9a46b"} roughness={0.5} /></mesh>
    ))}
  </group>
);

/** Borracha (domo) sob a tecla; `k` 0..1 = amassada. A pastilha de carbono encosta nos contatos em k=1. */
const Domo: React.FC<{ x: number; k: number; xray: number }> = ({ x, k, xray }) => {
  const alt = 0.66 * (1 - 0.32 * k);
  return (
    <group position={[x, PCB_Y, DOMO_Z]}>
      <mesh position={[0, alt / 2, 0]} scale={[1 + 0.18 * k, 1, 1 + 0.18 * k]}>
        <cylinderGeometry args={[0.22, 0.34, alt, 24, 1, true]} />
        <meshPhysicalMaterial color="#ff5a5a" transparent opacity={0.35 + 0.3 * xray} roughness={0.5} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[0, alt, 0]}><cylinderGeometry args={[0.22, 0.22, 0.06, 20]} /><meshStandardMaterial color="#ff6a6a" roughness={0.6} /></mesh>
      <mesh position={[0, 0.03 + 0.24 * (1 - k), 0]}><cylinderGeometry args={[0.14, 0.14, 0.06, 16]} /><meshStandardMaterial color="#1b1b22" roughness={0.4} /></mesh>
      <mesh position={[0, 0.06 + 0.24 * (1 - k) + 0.12, 0]}><cylinderGeometry args={[0.05, 0.05, 0.24, 8]} /><meshStandardMaterial color="#ff5a5a" /></mesh>
    </group>
  );
};

const TeclaBranca: React.FC<{ x: number; ang: number; op: number; acesa: number }> = ({ x, ang, op, acesa }) => (
  <group position={[x, PIVO_Y, PIVO_Z]} rotation={[ang, 0, 0]}>
    <mesh position={[0, 0, TECLA_C / 2]}>
      <boxGeometry args={[0.86, 0.3, TECLA_C]} />
      <meshPhysicalMaterial color="#f6f4ee" roughness={0.25} clearcoat={1} transparent={op < 1} opacity={op} depthWrite={op >= 1}
        emissive="#7fd3ff" emissiveIntensity={acesa * 0.35} />
    </mesh>
    {/* haste que empurra a borracha */}
    <mesh position={[0, -0.2, DOMO_Z - PIVO_Z]}><boxGeometry args={[0.16, 0.12, 0.16]} /><meshStandardMaterial color="#d8d8d8" /></mesh>
  </group>
);
const TeclaPreta: React.FC<{ x: number; op: number }> = ({ x, op }) => (
  <mesh position={[x, PIVO_Y + 0.3, PIVO_Z + 0.9]}>
    <boxGeometry args={[0.5, 0.32, 1.8]} />
    <meshPhysicalMaterial color="#16161c" roughness={0.2} clearcoat={1} transparent={op < 1} opacity={op} depthWrite={op >= 1} />
  </mesh>
);

const Chip: React.FC<{ t: number; ativo: number }> = ({ t, ativo }) => (
  <group position={CHIP}>
    <mesh position={[0, 0.09, 0]}><boxGeometry args={[1.1, 0.16, 1.1]} /><meshStandardMaterial color="#1b1b22" roughness={0.35} emissive="#c38bff" emissiveIntensity={ativo * (0.25 + 0.2 * Math.sin(t * 30))} /></mesh>
    {Array.from({ length: 8 }, (_, i) => [-1, 1].map((l) => (
      <React.Fragment key={`${i}${l}`}>
        <mesh position={[-0.47 + i * 0.135, 0.03, l * 0.6]}><boxGeometry args={[0.06, 0.04, 0.14]} /><Metal cor="#d0d0d0" /></mesh>
        <mesh position={[l * 0.6, 0.03, -0.47 + i * 0.135]}><boxGeometry args={[0.14, 0.04, 0.06]} /><Metal cor="#d0d0d0" /></mesh>
      </React.Fragment>
    )))}
    {/* "pensando": grade de LEDs na face de cima */}
    {Array.from({ length: 16 }, (_, i) => {
      const on = ativo > 0 && Math.sin(t * 22 + i * 1.7) > 0.2;
      return <mesh key={i} position={[-0.33 + (i % 4) * 0.22, 0.18, -0.33 + Math.floor(i / 4) * 0.22]}><boxGeometry args={[0.12, 0.01, 0.12]} />
        <Brilho cor={on ? "#c38bff" : "#2a2a3a"} forca={on ? 1.6 : 0} /></mesh>;
    })}
    {ativo > 0 && <pointLight position={[0, 0.8, 0]} intensity={ativo * 6} distance={3} color="#c38bff" />}
  </group>
);

const AltoFalante: React.FC<{ t: number; vib: number }> = ({ t, vib }) => {
  const dz = Math.sin(t * 70) * 0.05 * vib;
  return (
    <group position={FALANTE}>
      <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.45, 0.45, 0.35, 28]} /><Metal cor="#5a6270" /></mesh>
      <mesh position={[0, 0.75, 0]}><cylinderGeometry args={[0.25, 0.25, 0.2, 20]} /><Metal cor="#c08a4a" rug={0.3} /></mesh>
      <group position={[0, dz, 0]}>
        <mesh position={[0, 1.05, 0]}><cylinderGeometry args={[1.0, 0.32, 0.5, 40, 1, true]} /><meshStandardMaterial color="#26262e" roughness={0.8} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, 0.95, 0]}><sphereGeometry args={[0.26, 20, 10, 0, PI * 2, 0, PI / 2]} /><meshStandardMaterial color="#33333d" roughness={0.6} /></mesh>
      </group>
      <mesh position={[0, 1.3, 0]} rotation={[PI / 2, 0, 0]}><torusGeometry args={[1.02, 0.07, 10, 48]} /><Metal cor="#8a94a2" /></mesh>
      {vib > 0 && <pointLight position={[0, 1.6, 0]} intensity={vib * 4} distance={4} color="#4dffa8" />}
    </group>
  );
};

/** Ondas de som saindo do alto-falante (anéis subindo e abrindo). */
const Ondas: React.FC<{ t: number; ativo: number }> = ({ t, ativo }) => {
  if (ativo <= 0) return null;
  return (
    <group position={[FALANTE[0], 1.5, FALANTE[2]]}>
      {Array.from({ length: 5 }, (_, i) => {
        const f = ((t * 1.1 + i / 5) % 1);
        return (
          <mesh key={i} position={[0, f * 3.2, 0]} rotation={[PI / 2, 0, 0]} scale={0.8 + f * 2.4}>
            <torusGeometry args={[1, 0.035, 8, 64]} /><Brilho cor="#4dffa8" forca={1.4} op={ativo * (1 - f) * 0.9} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Pulso elétrico: bolinhas que correm pela trilha. */
const PULSO_A: V3[] = [[XS[APERTADA], PCB_Y + 0.06, DOMO_Z], [XS[APERTADA], PCB_Y + 0.06, -1.95], [CHIP[0] - 0.6, PCB_Y + 0.06, -1.95], [CHIP[0] - 0.55, PCB_Y + 0.1, -1.55]];
const PULSO_B: V3[] = [[CHIP[0], PCB_Y + 0.06, -1.0], [CHIP[0], PCB_Y + 0.06, FALANTE[2] - 0.6]];
const naTrilha = (pts: V3[], s: number): V3 => {
  const seg = pts.slice(1).map((b, i) => Math.hypot(b[0] - pts[i][0], b[2] - pts[i][2]));
  let d = clamp(s) * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) return lerp3(pts[i], pts[i + 1], clamp(d / seg[i])); d -= seg[i]; }
  return pts[pts.length - 1];
};
const Pulso: React.FC<{ pts: V3[]; t: number; ativo: number; cor: string; vel?: number }> = ({ pts, t, ativo, cor, vel = 0.7 }) => {
  if (ativo <= 0) return null;
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => {
        const s = ((t * vel + i / 9) % 1);
        return <mesh key={i} position={naTrilha(pts, s)}><sphereGeometry args={[0.07, 10, 8]} /><Brilho cor={cor} forca={2.2} op={ativo} /></mesh>;
      })}
    </>
  );
};

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const { k } = etapa(t);
  const c = camDe(t);
  const ap = aperto(t);
  const xray = suave(lin(t, 2.6, 3.4)) * (1 - suave(lin(t, 5.6, 6.4))); // teclas ficam transparentes pra ver a borracha
  const opT = 1 - 0.75 * xray;
  const contato = t >= 2.55 && ap > 0.95;
  const faisca = contato && t < 3.6 ? 1 - lin(t, 2.55, 3.6) : 0;
  return (
    <>
      <Camera pos={c.pos} alvo={c.alvo} fov={c.fov} />
      <ambientLight intensity={0.5} />
      <hemisphereLight args={["#bfe0ff", "#1a2030", 0.7]} />
      <directionalLight position={[5, 10, 8]} intensity={2.4} />
      <directionalLight position={[-8, 4, -6]} intensity={1.4} color="#4fd8ff" />
      <directionalLight position={[8, 3, -6]} intensity={1.1} color="#ff5fa2" />
      <Carcaca />
      <Placa />
      {XS.map((x, i) => <Domo key={x} x={x} k={i === APERTADA ? ap : 0} xray={xray} />)}
      {XS.map((x, i) => <TeclaBranca key={x} x={x} ang={i === APERTADA ? ap * ANG_MAX : 0} op={opT} acesa={i === APERTADA ? ap : 0} />)}
      {PRETAS.map((x) => <TeclaPreta key={x} x={x} op={opT} />)}
      <Chip t={t} ativo={k === 2 ? 1 : k === 1 && t > 5 ? lin(t, 5, 6) : 0} />
      <AltoFalante t={t} vib={k === 3 ? 1 - suave(lin(t, 11.2, 12)) : 0} />
      <Ondas t={t} ativo={k === 3 ? 1 - suave(lin(t, 11.2, 12)) : 0} />
      <Pulso pts={PULSO_A} t={t} ativo={k === 1 && t > 3.6 ? 1 : 0} cor="#ffd23f" />
      <Pulso pts={PULSO_B} t={t} ativo={(k === 2 && t > 7.6) || (k === 3 && t < 11) ? 1 : 0} cor="#4dffa8" vel={1.1} />
      {faisca > 0 && (
        <>
          <mesh position={[XS[APERTADA], PCB_Y + 0.08, DOMO_Z]} scale={0.6 + faisca * 1.2}><sphereGeometry args={[0.12, 12, 8]} /><meshBasicMaterial color="#fff6c2" /></mesh>
          <pointLight position={[XS[APERTADA], PCB_Y + 0.25, DOMO_Z]} intensity={faisca * 14} distance={3} color="#ffd23f" />
        </>
      )}
      <gridHelper args={[30, 30, "#2a3a5a", "#1a2540"]} position={[0, -0.05, 0]} />
    </>
  );
};

// ── camada 2D ────────────────────────────────────────────────────────────
const FONTE = "Poppins";
const Etiqueta: React.FC<{ t: number; p: V3; txt: string; dx: number; dy: number; cor?: string; op: number }> = ({ t, p, txt, dx, dy, cor = "#ffffff", op }) => {
  if (op <= 0) return null;
  const a = projetar(t, p);
  if (a.atras) return null;
  const larg = txt.length * 25 + 40;
  const bx = dx < 0 ? Math.max(30 + larg, a.x + dx) : Math.min(W - 30 - larg, a.x + dx);
  const by = Math.min(1380, Math.max(380, a.y + dy));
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

export const ComoFuncionaTeclado: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const { k, p } = etapa(t);
  const e = ETAPAS[k];
  const entra = suave(p / 0.12);
  const ap = aperto(t);
  const ang = ap * ANG_MAX;
  const frenteTecla: V3 = [XS[APERTADA], PIVO_Y + 0.15 - TECLA_C * Math.sin(ang), PIVO_Z + TECLA_C * Math.cos(ang) - 0.3];
  const janela = (a: number, b: number) => suave((t - a) / 0.25) * (1 - suave((t - b) / 0.25));
  const rapido = k === 3 && p > 0.45;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1c2a4a 0%, #0b1020 70%)" }}>
      <ThreeCanvas width={W} height={H} camera={{ fov: 46, position: LARGO.pos, near: 0.1, far: 200 }}>
        <Cena3D t={t} />
      </ThreeCanvas>

      <Etiqueta t={t} p={frenteTecla} txt="TECLA (DÓ)" dx={180} dy={-160} cor="#7fd3ff" op={janela(0.9, 2.9)} />
      <Etiqueta t={t} p={[XS[APERTADA], PCB_Y + 0.5, DOMO_Z]} txt="BORRACHA" dx={230} dy={-200} cor="#ff8a8a" op={janela(3.4, 5.7)} />
      <Etiqueta t={t} p={[XS[APERTADA] + 0.12, PCB_Y + 0.02, DOMO_Z]} txt="CONTATO ⚡" dx={230} dy={150} cor="#ffd23f" op={janela(3.8, 5.7)} />
      <Etiqueta t={t} p={[CHIP[0], CHIP[1] + 0.2, CHIP[2]]} txt="PROCESSADOR" dx={-220} dy={-200} cor="#c38bff" op={janela(6.7, 8.8)} />
      <Etiqueta t={t} p={[CHIP[0], CHIP[1] + 0.2, CHIP[2] + 0.4]} txt="NOTA: DÓ ♪" dx={-200} dy={170} cor="#ffffff" op={janela(7.4, 8.8)} />
      <Etiqueta t={t} p={[FALANTE[0] - 0.9, 1.1, FALANTE[2]]} txt="ALTO-FALANTE" dx={-220} dy={150} cor="#4dffa8" op={janela(9.5, 11.2)} />
      <Etiqueta t={t} p={[FALANTE[0], 3.2, FALANTE[2]]} txt="ONDAS DE SOM" dx={-200} dy={-140} cor="#4dffa8" op={janela(9.9, 11.2)} />

      {/* título fixo */}
      <div style={{ position: "absolute", left: 40, right: 40, top: 110, textAlign: "center", fontFamily: FONTE, fontWeight: 900, lineHeight: 1.05 }}>
        <div style={{ fontSize: 66, color: "#ffffff" }}>COMO FUNCIONA O</div>
        <div style={{ fontSize: 96, color: "#ffd23f" }}>TECLADO MUSICAL</div>
        <div style={{ fontSize: 66, color: "#ffffff" }}>POR DENTRO? 🎹</div>
      </div>

      {/* etapa atual */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1440, textAlign: "center", fontFamily: FONTE }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 22, transform: `scale(${0.8 + 0.2 * entra})`, opacity: entra }}>
          <span style={{ width: 120, height: 120, borderRadius: 60, background: e.cor, color: "#0b1020", fontWeight: 900, fontSize: 80,
            display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{e.n}</span>
          <span style={{ fontWeight: 900, fontSize: e.nome.length > 9 ? 88 : 104, color: e.cor, textShadow: `0 0 40px ${e.cor}88` }}>{e.nome}</span>
        </div>
        <div style={{ marginTop: 18, fontWeight: 700, fontSize: 44, color: "#e6eeff", opacity: entra }}>
          {rapido ? "na vida real, tudo isso leva 0,005 segundo ⚡" : e.sub}
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 34 }}>
          {ETAPAS.map((x, i) => (
            <div key={i} style={{ width: 170, height: 16, borderRadius: 8, background: "#ffffff22", overflow: "hidden" }}>
              <div style={{ width: `${i < k ? 100 : i === k ? p * 100 : 0}%`, height: "100%", background: x.cor }} />
            </div>
          ))}
        </div>
      </div>

      {/* notinhas subindo no alto-falante */}
      {k === 3 && t < 11.3 && Array.from({ length: 6 }, (_, i) => {
        const s = ((t - 9) * 0.6 + i / 6) % 1;
        const a = projetar(t, [FALANTE[0] + Math.sin(i * 2.1) * 0.8, 1.6 + s * 3.5, FALANTE[2]]);
        return <div key={i} style={{ position: "absolute", left: a.x, top: a.y, fontSize: 70, opacity: (1 - s) * (1 - lin(t, 10.9, 11.3)), color: "#4dffa8",
          transform: "translate(-50%,-50%)", textShadow: "0 0 20px #4dffa8" }}>{i % 2 ? "♪" : "♫"}</div>;
      })}

      <div style={{ position: "absolute", left: 36, top: 40, fontFamily: FONTE, fontWeight: 800, fontSize: 30, color: "#7fd3ff", letterSpacing: 2 }}>⚙️ COMO FUNCIONA</div>

      <Sequence from={Math.round(0.7 * fps)} layout="none"><Audio src={staticFile("sfx/tecla.wav")} volume={0.5} /></Sequence>
      <Sequence from={Math.round(2.55 * fps)} layout="none"><Audio src={staticFile("sfx/risco.wav")} volume={0.4} /></Sequence>
      <Sequence from={Math.round(6.0 * fps)} layout="none"><Audio src={staticFile("sfx/tecla.wav")} volume={0.25} /></Sequence>
      <Sequence from={Math.round(9.0 * fps)} layout="none"><Audio src={staticFile("sfx/nota-do.wav")} volume={0.8} /></Sequence>
    </AbsoluteFill>
  );
};

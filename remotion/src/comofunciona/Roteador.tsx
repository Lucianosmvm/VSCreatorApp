import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { Camera } from "../imaginaso/Bloco3D";
import tlRoteador from "../../public/videos/como-funciona-10-roteador-wi-fi-mxgh7mqg/timeline.json";

// Canal "COMO FUNCIONA" #10 — roteador Wi-Fi por dentro, estilo raio-X, versão narrada (~50 s).
// Gancho ("carteiro escondido") → mistério (3 aparelhos, 1 internet) → 1 CABO (pacotes com endereço entram pela porta WAN)
// → 2 PROCESSADOR (lê o endereço; NAT: 1 endereço pra rua, um número por aparelho, lista de anotações) → 3 RÁDIO
// (ondas pelas antenas) → 4 CELULAR (junta os pacotes, vídeo aparece) → virada: a lista enche, trava, desligar apaga
// → religa → volta ao close (loop). Pacote = envelope de luz; branco antes do processador, cor do aparelho depois.

const W = 1080, H = 1920;
const PI = Math.PI;
type V3 = [number, number, number];

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const lerp3 = (a: V3, b: V3, k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const jan = (t: number, a: number, b: number, f = 0.3) => suave((t - a) / f) * (1 - suave((t - b) / f));

// ── fala ─────────────────────────────────────────────────────────────────
const PASTA = "videos/como-funciona-10-roteador-wi-fi-mxgh7mqg/";
const VEL = 1.1, INI = 0.25, CAUDA = 1.0;
type Fala = { inicio: number; dur: number; audio: string; palavras: { w: string; t: number }[] };
const FALAS = (tlRoteador as unknown as { cenas: Fala[] }).cenas;
const SV = FALAS.map((c) => INI + c.inicio / VEL);
export const ROTEADOR_DUR = SV[SV.length - 1] + FALAS[FALAS.length - 1].dur / VEL + CAUDA;
const FIM = ROTEADOR_DUR;
const norm = (w: string) => w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const em = (i: number, w: string, n = 0) => SV[i] + (FALAS[i].palavras.filter((p) => norm(p.w) === w)[n]?.t ?? 0) / VEL;
const falaDe = (t: number) => { let i = 0; while (i < SV.length - 1 && t >= SV[i + 1]) i++; return i; };

// ── geometria ────────────────────────────────────────────────────────────
const CX = 5.0, CY = 0.9, CZ = 3.2, Y0 = 0.55;      // caixa do roteador (base em y=0,1)
const WAN: V3 = [-1.8, 0.75, -CZ / 2];
const CPU: V3 = [-0.6, 0.86, 0.2];
const RAM: V3 = [0.7, 0.8, -0.5];
const RADIO: V3 = [1.5, 0.82, 0.6];
const ANT_X = 2.05, ANT_Z = -1.35, ANT_H = 4.1;
const ANT_TOPO: V3 = [ANT_X, ANT_H, ANT_Z];
const CEL: V3 = [2.3, 1.6, 3.6];
const TV: V3 = [-1.2, 2.4, -6.8];
const GAME: V3 = [2.8, 0.35, -4.2];
const DEST = [CEL, TV, GAME];
const COR_DEST = ["#ff5fa2", "#ffd23f", "#4dffa8"];

// desliga / religa (virada)
const DESLIGA = em(7, "desligar");
const RELIGA = SV[8] + 0.25;
const ligado = (t: number) => 1 - suave(lin(t, DESLIGA, DESLIGA + 0.3)) * (1 - suave(lin(t, RELIGA, RELIGA + 0.6)));

// ── câmera ───────────────────────────────────────────────────────────────
type Q = { t: number; pos: V3; alvo: V3 };
const CLOSE = { pos: [4.4, 3.6, 7.6] as V3, alvo: [0, 1.5, 0] as V3 };
const ABERTO = { pos: [7.0, 8.2, 15.5] as V3, alvo: [0, 1.9, -0.6] as V3 };
const QUADROS: Q[] = [
  { t: 0, ...CLOSE }, { t: SV[1] - 0.4, pos: [4.1, 3.5, 7.2], alvo: [0, 1.5, 0] },
  { t: SV[1] + 0.5, ...ABERTO }, { t: SV[2] - 0.45, pos: [6.6, 8.0, 15.0], alvo: [0, 1.9, -0.6] },
  { t: SV[2] + 0.4, pos: [-6.2, 4.0, -7.4], alvo: [-1.6, 0.9, -1.8] }, { t: SV[3] - 0.45, pos: [-5.8, 3.8, -7.0], alvo: [-1.6, 0.9, -1.8] },
  { t: SV[3] + 0.45, pos: [-1.6, 5.8, 4.4], alvo: [-0.5, 0.8, 0.1] }, { t: SV[4] - 0.45, pos: [-1.4, 5.6, 4.2], alvo: [-0.5, 0.8, 0.1] },
  { t: SV[4] + 0.45, pos: [2.4, 5.6, 4.6], alvo: [0.5, 0.9, -0.4] }, { t: em(4, "dentro") - 0.1, pos: [2.2, 5.4, 4.4], alvo: [0.5, 0.9, -0.4] },
  { t: em(4, "dentro") + 0.6, ...ABERTO }, { t: SV[5] - 0.45, pos: [6.8, 8.0, 15.2], alvo: [0, 1.9, -0.6] },
  { t: SV[5] + 0.5, pos: [6.0, 5.2, 9.0], alvo: [1.0, 2.6, -0.8] }, { t: SV[6] - 0.45, pos: [5.6, 5.4, 8.6], alvo: [1.0, 2.7, -0.8] },
  { t: SV[6] + 0.45, pos: [6.0, 3.6, 8.6], alvo: [2.0, 1.6, 2.6] }, { t: SV[7] - 0.45, pos: [5.6, 3.4, 8.2], alvo: [2.0, 1.6, 2.8] },
  { t: SV[7] + 0.5, pos: [0.8, 6.4, 11.5], alvo: [0, 1.4, -0.4] }, { t: SV[8] + 0.2, pos: [0.6, 6.2, 11.0], alvo: [0, 1.4, -0.4] },
  { t: FIM - 0.55, ...CLOSE }, { t: FIM, ...CLOSE },
];
const camDe = (t: number) => {
  let i = 0;
  while (i < QUADROS.length - 2 && t >= QUADROS[i + 1].t) i++;
  const a = QUADROS[i], b = QUADROS[i + 1];
  const k = suave(lin(t, a.t, b.t));
  return { pos: lerp3(a.pos, b.pos, k), alvo: lerp3(a.alvo, b.alvo, k), fov: 46 };
};
const projetar = (t: number, p: V3) => {
  const c = camDe(t);
  const cam = new THREE.PerspectiveCamera(c.fov, W / H, 0.1, 300);
  cam.position.set(...c.pos); cam.lookAt(...c.alvo); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(cam);
  return { x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H, atras: v.z > 1 };
};

// ── materiais ────────────────────────────────────────────────────────────
const Metal: React.FC<{ cor?: string; rug?: number; em?: string; emi?: number }> = ({ cor = "#b8c2cc", rug = 0.32, em: e = "#000000", emi = 0 }) =>
  <meshStandardMaterial color={cor} metalness={0.85} roughness={rug} emissive={e} emissiveIntensity={emi} />;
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
const CaixaVidro: React.FC<{ p: V3; s: V3; cor?: string; op?: number; aresta?: string; opA?: number }> = ({ p, s, cor = "#e8f4ff", op = 0.09, aresta = "#7fd3ff", opA = 0.55 }) => {
  const geo = useMemo(() => new THREE.BoxGeometry(...s), [s[0], s[1], s[2]]);
  return <group position={p}><mesh geometry={geo}><Vidro cor={cor} op={op} /></mesh><Aresta geo={geo} cor={aresta} op={opA} /></group>;
};

// ── caminho dos pacotes ──────────────────────────────────────────────────
const CABO = new THREE.CatmullRomCurve3([new THREE.Vector3(-9, 0.15, -9), new THREE.Vector3(-5, 0.12, -5.5), new THREE.Vector3(-2.6, 0.3, -3.0), new THREE.Vector3(WAN[0], WAN[1], WAN[2] - 0.35)]);
type Poli = { pts: V3[]; acc: number[]; tot: number };
const poli = (pts: V3[]): Poli => {
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
  return { pts, acc, tot: acc[acc.length - 1] };
};
const ponto = (c: Poli, s: number): V3 => {
  const d = clamp(s) * c.tot;
  let i = 1;
  while (i < c.acc.length - 1 && d > c.acc[i]) i++;
  return lerp3(c.pts[i - 1], c.pts[i], clamp((d - c.acc[i - 1]) / (c.acc[i] - c.acc[i - 1] || 1)));
};
const CAMINHOS = DEST.map((d) => {
  const cabo = Array.from({ length: 9 }, (_, i) => { const v = CABO.getPointAt(i / 8); return [v.x, v.y, v.z] as V3; });
  return poli([...cabo, [WAN[0], WAN[1], WAN[2] + 0.4], [CPU[0], CPU[1] + 0.1, CPU[2]], [RADIO[0], RADIO[1] + 0.1, RADIO[2]], [ANT_X, 1.0, ANT_Z], ANT_TOPO,
    lerp3(ANT_TOPO, d, 0.5).map((v, i) => (i === 1 ? v + 1.2 : v)) as V3, d]);
});
// onde, no caminho, o pacote passa pelo processador (vira cor) e sai da antena
const S_CPU = CAMINHOS.map((c) => c.acc[10] / c.tot);
const S_ANT = CAMINHOS.map((c) => c.acc[13] / c.tot);

const Pacotes: React.FC<{ t: number }> = ({ t }) => {
  const on = ligado(t);
  if (on <= 0.02) return null;
  const n = 36;
  return <>{Array.from({ length: n }, (_, i) => {
    const d = i % 3;
    const s = (t * 0.085 + i / n) % 1;
    const p = ponto(CAMINHOS[d], s);
    const cor = s < S_CPU[d] ? "#ffffff" : COR_DEST[d];
    const voando = s > S_ANT[d];
    const op = on * Math.min(1, s * 12, (1 - s) * 10) * (voando ? 0.85 : 1);
    return (
      <group key={i} position={p} rotation={[0, t * 1.5 + i, 0]}>
        <mesh><boxGeometry args={[0.32, 0.2, 0.05]} /><Brilho cor={cor} forca={2.2} op={op} /></mesh>
        <mesh position={[0, 0.03, 0.03]} rotation={[0, 0, PI / 4]}><boxGeometry args={[0.16, 0.16, 0.01]} /><Brilho cor="#0b1020" forca={0} op={op * 0.6} /></mesh>
      </group>
    );
  })}</>;
};

/** ondas de rádio saindo das duas antenas */
const Ondas: React.FC<{ t: number }> = ({ t }) => {
  const on = ligado(t);
  const forte = 0.35 + 0.65 * suave(lin(t, em(5, "ondas") - 0.3, em(5, "ondas") + 0.4));
  if (on <= 0.02) return null;
  return <>{[-ANT_X, ANT_X].map((x, a) => Array.from({ length: 4 }, (_, j) => {
    const f = (t * 0.55 + j / 4 + a * 0.12) % 1;
    return <mesh key={`${a}_${j}`} position={[x, ANT_H - 0.3, ANT_Z]} rotation={[PI / 2, 0, 0]} scale={0.3 + f * 5}>
      <torusGeometry args={[1, 0.018, 8, 64]} /><Brilho cor="#7fd3ff" forca={2} op={on * forte * (1 - f) * 0.9} /></mesh>;
  }))}</>;
};

// ── peças ────────────────────────────────────────────────────────────────
const Chip: React.FC<{ p: V3; s: V3; cor: string; brilho: number; aleta?: boolean }> = ({ p, s, cor, brilho, aleta }) => (
  <group position={p}>
    <mesh><boxGeometry args={s} /><Metal cor="#2a2f3a" rug={0.5} em={cor} emi={brilho} /></mesh>
    <mesh position={[0, s[1] / 2 + 0.01, 0]}><boxGeometry args={[s[0] * 0.7, 0.02, s[2] * 0.7]} /><Brilho cor={cor} forca={0.3 + brilho * 2.5} /></mesh>
    {aleta && Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-s[0] / 2 + 0.08 + i * (s[0] - 0.16) / 5, s[1] / 2 + 0.16, 0]}>
      <boxGeometry args={[0.04, 0.3, s[2] * 0.9]} /><Metal cor="#c8d0da" /></mesh>)}
    {Array.from({ length: 8 }, (_, i) => [-1, 1].map((l) => <mesh key={`${i}_${l}`} position={[-s[0] / 2 + 0.06 + i * (s[0] - 0.12) / 7, -s[1] / 2 + 0.02, l * (s[2] / 2 + 0.05)]}>
      <boxGeometry args={[0.04, 0.03, 0.1]} /><Metal cor="#d8b86a" /></mesh>))}
  </group>
);

const Trilha: React.FC<{ a: V3; b: V3; cor: string; brilho: number }> = ({ a, b, cor, brilho }) => {
  const len = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const ang = Math.atan2(b[2] - a[2], b[0] - a[0]);
  return <mesh position={[(a[0] + b[0]) / 2, Y0 + 0.06, (a[2] + b[2]) / 2]} rotation={[0, -ang, 0]}><boxGeometry args={[len, 0.015, 0.06]} /><Brilho cor={cor} forca={0.2 + brilho} /></mesh>;
};

const Roteador: React.FC<{ t: number }> = ({ t }) => {
  const on = ligado(t);
  const i = falaDe(t);
  const cpuB = (i === 3 || i === 4 ? 1 : 0.3) * on * (0.7 + 0.3 * Math.sin(t * 20));
  const ramB = (i === 4 || i === 7 ? 1 : 0.25) * on;
  const ramCheia = i === 7 && t < DESLIGA ? suave(lin(t, em(7, "enche") - 0.3, em(7, "trava"))) : 0;
  const radB = (i >= 5 && i <= 6 ? 1 : 0.3) * on;
  const cabo = useMemo(() => new THREE.TubeGeometry(CABO, 60, 0.12, 10, false), []);
  return (
    <group>
      {/* carcaça de vidro */}
      <CaixaVidro p={[0, Y0, 0]} s={[CX, CY, CZ]} />
      {/* pés */}
      {[[-2.1, -1.3], [2.1, -1.3], [-2.1, 1.3], [2.1, 1.3]].map(([x, z], k) => <mesh key={k} position={[x, 0.05, z]}><boxGeometry args={[0.4, 0.1, 0.4]} /><Metal cor="#3a4250" /></mesh>)}
      {/* placa verde */}
      <mesh position={[0, Y0 + 0.02, 0]}><boxGeometry args={[CX - 0.3, 0.08, CZ - 0.3]} /><meshStandardMaterial color="#1f7a4a" metalness={0.2} roughness={0.6} /></mesh>
      {/* trilhas da placa */}
      <Trilha a={[WAN[0], 0, WAN[2] + 0.3]} b={CPU} cor="#ffffff" brilho={i === 2 ? 1.5 * on : 0.3 * on} />
      <Trilha a={CPU} b={RAM} cor="#ffd23f" brilho={ramB * 1.2} />
      <Trilha a={CPU} b={RADIO} cor="#7fd3ff" brilho={radB * 1.2} />
      <Trilha a={RADIO} b={[ANT_X, 0, ANT_Z]} cor="#7fd3ff" brilho={radB * 1.2} />
      <Trilha a={RADIO} b={[-ANT_X, 0, ANT_Z]} cor="#7fd3ff" brilho={radB * 1.2} />
      {/* chips */}
      <Chip p={CPU} s={[0.9, 0.16, 0.9]} cor="#4dffa8" brilho={cpuB} aleta />
      <Chip p={RAM} s={[0.9, 0.1, 0.45]} cor={ramCheia > 0.5 ? "#ff3d2e" : "#ffd23f"} brilho={ramB * (1 + ramCheia * 2) * (ramCheia > 0.5 ? 0.6 + 0.4 * Math.sin(t * 25) : 1)} />
      <Chip p={RADIO} s={[0.6, 0.12, 0.6]} cor="#7fd3ff" brilho={radB} />
      {/* portas atrás: WAN azul, 4 LAN amarelas, energia */}
      <group position={[0, 0.75, -CZ / 2 + 0.05]}>
        <mesh position={[WAN[0], 0, 0]}><boxGeometry args={[0.55, 0.42, 0.3]} /><Metal cor="#2b7fe0" em="#2b7fe0" emi={i === 2 ? 0.8 * on : 0.2} /></mesh>
        {[-0.9, -0.3, 0.3, 0.9].map((x, k) => <mesh key={k} position={[x, 0, 0]}><boxGeometry args={[0.5, 0.4, 0.3]} /><Metal cor="#e0a020" /></mesh>)}
        <mesh position={[1.8, 0, 0]}><cylinderGeometry args={[0.16, 0.16, 0.3, 16]} /><Metal cor="#1a1f2a" /></mesh>
      </group>
      {/* cabo de internet */}
      <mesh geometry={cabo}><meshStandardMaterial color="#2b7fe0" metalness={0.2} roughness={0.5} transparent opacity={0.55} /></mesh>
      {/* antenas */}
      {[-ANT_X, ANT_X].map((x, k) => (
        <group key={k} position={[x, Y0 + CY / 2, ANT_Z]}>
          <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.22, 0.25, 0.25, 16]} /><Metal cor="#3a4250" /></mesh>
          <mesh position={[0, (ANT_H - 1) / 2 + 0.2, 0]}><cylinderGeometry args={[0.13, 0.16, ANT_H - 1.0, 16]} /><Vidro cor="#e8f4ff" op={0.16} /></mesh>
          <mesh position={[0, (ANT_H - 1) / 2 + 0.2, 0]}><cylinderGeometry args={[0.035, 0.035, ANT_H - 1.1, 8]} /><Brilho cor="#7fd3ff" forca={0.3 + radB * 1.6} /></mesh>
        </group>
      ))}
      {/* luzinhas da frente */}
      {["#4dffa8", "#4dffa8", "#7fd3ff", "#7fd3ff"].map((c, k) => {
        const ac = t >= RELIGA ? suave(lin(t, RELIGA + k * 0.18, RELIGA + k * 0.18 + 0.1)) : on;
        const pisca = k >= 2 ? 0.6 + 0.4 * Math.abs(Math.sin(t * 9 + k)) : 1;
        return <mesh key={k} position={[-1.5 + k * 0.4, Y0 + 0.1, CZ / 2 + 0.01]}><boxGeometry args={[0.18, 0.1, 0.03]} /><Brilho cor={c} forca={ac * 2.5 * pisca} op={0.4 + 0.6 * ac} /></mesh>;
      })}
      <pointLight position={[CPU[0], 1.6, CPU[2]]} intensity={cpuB * 5} distance={3} color="#4dffa8" />
    </group>
  );
};

/** os 3 aparelhos da casa */
const Aparelhos: React.FC<{ t: number }> = ({ t }) => {
  const video = suave(lin(t, em(6, "aparece") - 0.2, em(6, "aparece") + 0.2));
  const on = ligado(t);
  return (
    <group>
      {/* celular */}
      <group position={CEL} rotation={[-0.25, 0.64, 0]}>
        <mesh><boxGeometry args={[0.75, 1.4, 0.1]} /><Metal cor="#2a2f3a" /></mesh>
        <mesh position={[0, 0, 0.055]}><boxGeometry args={[0.66, 1.26, 0.01]} /><Brilho cor={video > 0.5 ? "#ff5fa2" : "#1c2a4a"} forca={0.3 + video * 1.2} /></mesh>
        {video > 0.05 && <mesh position={[0.04, 0, 0.07]} rotation={[0, 0, -PI / 2]} scale={video}><coneGeometry args={[0.2, 0.3, 3]} /><Brilho cor="#ffffff" forca={2} /></mesh>}
      </group>
      {/* TV */}
      <group position={TV}>
        <mesh><boxGeometry args={[3.2, 1.9, 0.16]} /><Metal cor="#2a2f3a" /></mesh>
        <mesh position={[0, 0, 0.09]}><boxGeometry args={[3.0, 1.72, 0.01]} /><Brilho cor="#ffd23f" forca={0.25 + 0.35 * on} /></mesh>
        <mesh position={[0, -1.2, 0]}><boxGeometry args={[0.2, 2.2, 0.2]} /><Metal cor="#3a4250" /></mesh>
        <mesh position={[0, -2.25, 0]}><boxGeometry args={[1.4, 0.1, 0.7]} /><Metal cor="#3a4250" /></mesh>
      </group>
      {/* videogame */}
      <group position={GAME}>
        <mesh><boxGeometry args={[1.4, 0.36, 1.0]} /><Metal cor="#e8eef6" rug={0.4} /></mesh>
        <mesh position={[0, 0.19, 0.3]}><boxGeometry args={[1.0, 0.02, 0.06]} /><Brilho cor="#4dffa8" forca={0.4 + 1.2 * on} /></mesh>
      </group>
    </group>
  );
};

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const c = camDe(t);
  const on = ligado(t);
  return (
    <>
      <Camera pos={c.pos} alvo={c.alvo} fov={c.fov} />
      <ambientLight intensity={0.35 + 0.15 * on} />
      <hemisphereLight args={["#bfe0ff", "#1a2030", 0.5 + 0.2 * on]} />
      <directionalLight position={[-6, 12, 8]} intensity={1.6 + 0.6 * on} />
      <directionalLight position={[-10, 4, -6]} intensity={1.3} color="#4fd8ff" />
      <directionalLight position={[10, 3, 6]} intensity={1.0} color="#ff5fa2" />
      <gridHelper args={[60, 50, "#2a3a5a", "#1c2840"]} />
      <Roteador t={t} />
      <Aparelhos t={t} />
      <Pacotes t={t} />
      <Ondas t={t} />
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
  const by = Math.min(1310, Math.max(440, a.y + dy));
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
const ETIQUETAS: Et[] = [
  { p: [0, 1.3, 0], txt: "ROTEADOR 📶", dx: -80, dy: -300, cor: "#7fd3ff", a: em(0, "carteiro") - 0.1, b: SV[1] - 0.3 },
  { p: CEL, txt: "📱 CELULAR", dx: -60, dy: 200, cor: "#ff5fa2", a: em(1, "celular"), b: SV[2] - 0.2 },
  { p: TV, txt: "📺 TV", dx: -60, dy: -200, cor: "#ffd23f", a: em(1, "tv"), b: SV[2] - 0.2 },
  { p: GAME, txt: "🎮 VIDEOGAME", dx: 40, dy: -260, cor: "#4dffa8", a: em(1, "videogame"), b: SV[2] - 0.2 },
  { p: [-4.5, 0.15, -5.2], txt: "CABO DA INTERNET", dx: 40, dy: -250, cor: "#ffffff", a: em(2, "cabo") - 0.1, b: SV[3] - 0.2 },
  { p: [WAN[0], WAN[1], WAN[2] - 0.1], txt: "PORTA WAN 🔵", dx: -60, dy: 330, cor: "#2b7fe0", a: em(2, "porta") - 0.1, b: SV[3] - 0.2 },
  { p: [-3.0, 0.4, -3.4], txt: "✉️ PACOTE + ENDEREÇO", dx: -40, dy: -330, cor: "#ffffff", a: em(2, "pacotinhos"), b: SV[3] - 0.2 },
  { p: [CPU[0], CPU[1] + 0.3, CPU[2]], txt: "PROCESSADOR 🧠", dx: -60, dy: -300, cor: "#4dffa8", a: em(3, "processador") - 0.1, b: SV[4] - 0.2 },
  { p: [RAM[0], RAM[1] + 0.1, RAM[2]], txt: "MEMÓRIA 📒", dx: 60, dy: -300, cor: "#ffd23f", a: SV[4] + 0.1, b: em(4, "dentro") },
  { p: [WAN[0], 0.75, -2.6], txt: "🏠 1 ENDEREÇO PRA RUA", dx: -40, dy: -300, cor: "#ffffff", a: em(4, "endereco") - 0.1, b: em(4, "dentro") + 0.2 },
  { p: CEL, txt: "📱 .2", dx: -80, dy: 160, cor: "#ff5fa2", a: em(4, "numero") - 0.2, b: SV[5] - 0.2 },
  { p: TV, txt: "📺 .3", dx: -60, dy: -180, cor: "#ffd23f", a: em(4, "numero") - 0.05, b: SV[5] - 0.2 },
  { p: GAME, txt: "🎮 .4", dx: 60, dy: -220, cor: "#4dffa8", a: em(4, "numero") + 0.1, b: SV[5] - 0.2 },
  { p: [RADIO[0], RADIO[1] + 0.2, RADIO[2]], txt: "RÁDIO 📡", dx: -80, dy: 300, cor: "#7fd3ff", a: em(5, "radio") - 0.1, b: em(5, "antenas") },
  { p: [ANT_X, ANT_H - 0.5, ANT_Z], txt: "ANTENAS", dx: -60, dy: -250, cor: "#7fd3ff", a: em(5, "antenas") - 0.1, b: SV[6] - 0.2 },
  { p: [ANT_X + 2.2, ANT_H - 0.3, ANT_Z], txt: "ONDAS 2,4 / 5 GHz", dx: -100, dy: 280, cor: "#bfeaff", a: em(5, "ondas") - 0.05, b: SV[6] - 0.2 },
  { p: CEL, txt: "▶ 0,005 s ⚡", dx: -120, dy: -300, cor: "#ffd23f", a: em(6, "milesimos") - 0.1, b: SV[7] - 0.2 },
  { p: [0, Y0 + 0.1, CZ / 2], txt: "↻ RELIGOU", dx: -60, dy: 280, cor: "#4dffa8", a: RELIGA + 0.4, b: FIM - 0.7 },
];

const ETAPAS = [
  { n: 1, nome: "CABO", cor: "#ffffff", a: SV[2] },
  { n: 2, nome: "PROCESSADOR", cor: "#4dffa8", a: SV[3] },
  { n: 3, nome: "RÁDIO", cor: "#7fd3ff", a: SV[5] },
  { n: 4, nome: "CELULAR", cor: "#ff5fa2", a: SV[6] },
];

/** lista de anotações (NAT): quem pediu o quê */
const LINHAS = ["📱 .2 → vídeo", "📺 .3 → filme", "🎮 .4 → jogo", "📱 .2 → música", "📺 .3 → série", "🎮 .4 → update", "📱 .2 → foto", "📱 .2 → mensagem", "📺 .3 → futebol", "🎮 .4 → partida"];
const Anotacoes: React.FC<{ t: number }> = ({ t }) => {
  const i = falaDe(t);
  const naFala4 = i === 4 && t >= em(4, "anota") - 0.2;
  const naFala7 = i === 7;
  if (!naFala4 && !naFala7) return null;
  const op = naFala4 ? suave(lin(t, em(4, "anota") - 0.2, em(4, "anota") + 0.1)) : suave(lin(t, SV[7] + 0.1, SV[7] + 0.4));
  const n = naFala4 ? Math.min(3, Math.floor((t - em(4, "anota") + 0.3) / 0.25)) : t >= DESLIGA + 0.15 ? 0 : Math.min(LINHAS.length, 3 + Math.floor(Math.max(0, t - em(7, "lista")) / 0.22));
  const cheia = naFala7 && t >= em(7, "trava") - 0.15 && t < DESLIGA + 0.15;
  const treme = cheia ? Math.sin(t * 60) * 6 : 0;
  return (
    <div style={{ position: "absolute", left: 50 + treme, top: 450, width: 440, opacity: op, fontFamily: FONTE, background: "#0b1020e6",
      border: `5px solid ${cheia ? "#ff3d2e" : "#ffd23f"}`, borderRadius: 22, padding: "14px 20px", boxShadow: cheia ? "0 0 40px #ff3d2e88" : "none" }}>
      <div style={{ fontSize: 38, fontWeight: 900, color: cheia ? "#ff5a3d" : "#ffd23f" }}>{cheia ? "📒 CHEIA! ⚠️" : naFala7 && n === 0 ? "📒 LIMPINHA ✨" : "📒 ANOTAÇÕES"}</div>
      {LINHAS.slice(0, n).map((l, k) => <div key={k} style={{ fontSize: 32, fontWeight: 800, color: "#ffffff", marginTop: 4 }}>{l}</div>)}
    </div>
  );
};

/** véu escuro quando desliga */
const Apagado: React.FC<{ t: number }> = ({ t }) => {
  const op = (1 - ligado(t)) * 0.45;
  return op > 0.01 ? <AbsoluteFill style={{ background: "#000000", opacity: op }} /> : null;
};

// legenda: palavra falada em amarelo
const PEDACOS = FALAS.map((c, i) => {
  const ws = c.palavras.map((p) => ({ w: p.w, t: SV[i] + p.t / VEL }));
  const ped: { w: string; t: number }[][] = [[]];
  ws.forEach((w) => { const cur = ped[ped.length - 1]; cur.push(w); if (cur.length >= 7 || (cur.length >= 3 && /[.,:…?!]$/.test(w.w))) ped.push([]); });
  return ped.filter((x) => x.length);
});
const LegendaFala: React.FC<{ t: number }> = ({ t }) => {
  const i = falaDe(t);
  const ps = PEDACOS[i];
  let k = 0;
  while (k < ps.length - 1 && t >= ps[k + 1][0].t) k++;
  const ws = ps[k];
  let atual = -1;
  ws.forEach((w, j) => { if (t >= w.t) atual = j; });
  return (
    <div style={{ maxWidth: 980, margin: "0 auto", fontSize: 54, fontWeight: 900, lineHeight: 1.18 }}>
      {ws.map((w, j) => {
        const cor = j === atual ? "#ffd23f" : j < atual ? "#ffffff" : "#ffffff88";
        return <span key={j} style={{ color: cor, textShadow: j === atual ? `0 0 24px ${cor}88` : "none" }}>{w.w}{" "}</span>;
      })}
    </div>
  );
};

export const ComoFuncionaRoteador: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const fr = (x: number) => Math.max(0, Math.round(x * fps));
  const k = t < SV[2] ? -1 : Math.min(3, ETAPAS.filter((e) => t >= e.a).length - 1);
  const BONUS = { n: "↻", nome: "REINICIA", cor: "#ff8a3d", a: SV[7] };
  const e = t >= SV[7] ? BONUS : k >= 0 ? ETAPAS[k] : null;
  const entra = e ? suave((t - e.a) / 0.35) : 0;
  const prog = (i: number) => (i < k ? 1 : i === k ? clamp((t - ETAPAS[i].a) / ((ETAPAS[i + 1]?.a ?? SV[7]) - ETAPAS[i].a)) : 0);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1c2a4a 0%, #0b1020 70%)" }}>
      <ThreeCanvas width={W} height={H} camera={{ fov: 46, position: CLOSE.pos, near: 0.05, far: 300 }}>
        <Cena3D t={t} />
      </ThreeCanvas>
      <Apagado t={t} />

      {ETIQUETAS.map((x, i) => <Etiqueta key={i} t={t} p={x.p} txt={x.txt} dx={x.dx} dy={x.dy} cor={x.cor} op={jan(t, x.a, x.b, 0.25)} />)}
      <Anotacoes t={t} />

      <div style={{ position: "absolute", left: 30, right: 30, top: 110, textAlign: "center", fontFamily: FONTE, fontWeight: 900, lineHeight: 1.05 }}>
        <div style={{ fontSize: 64, color: "#ffffff", whiteSpace: "nowrap" }}>COMO FUNCIONA O</div>
        <div style={{ fontSize: 110, color: "#ffd23f", whiteSpace: "nowrap" }}>ROTEADOR</div>
        <div style={{ fontSize: 66, color: "#ffffff" }}>POR DENTRO? 📶</div>
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: 1330, bottom: 0, background: "linear-gradient(to bottom, #0b102000 0%, #0b1020d9 22%, #0b1020f2 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1440, textAlign: "center", fontFamily: FONTE }}>
        <div style={{ height: 120, display: "flex", justifyContent: "center" }}>
          {e && <div style={{ display: "inline-flex", alignItems: "center", gap: 22, transform: `scale(${0.8 + 0.2 * entra})`, opacity: entra }}>
            <span style={{ width: 120, height: 120, borderRadius: 60, background: e.cor, color: "#0b1020", fontWeight: 900, fontSize: 80,
              display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{e.n}</span>
            <span style={{ fontWeight: 900, fontSize: 96, color: e.cor, textShadow: `0 0 40px ${e.cor}88` }}>{e.nome}</span>
          </div>}
        </div>
        <div style={{ marginTop: 18 }}><LegendaFala t={t} /></div>
        <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 30, opacity: k >= 0 ? 1 : 0.35 }}>
          {ETAPAS.map((x, i) => (
            <div key={i} style={{ width: 170, height: 16, borderRadius: 8, background: "#ffffff22", overflow: "hidden" }}>
              <div style={{ width: `${prog(i) * 100}%`, height: "100%", background: x.cor }} />
            </div>
          ))}
        </div>
      </div>

      <div style={{ position: "absolute", left: 36, top: 40, fontFamily: FONTE, fontWeight: 800, fontSize: 30, color: "#7fd3ff", letterSpacing: 2 }}>⚙️ COMO FUNCIONA</div>

      {FALAS.map((c, i) => (
        <Sequence key={i} from={fr(SV[i])} layout="none"><Audio src={staticFile(PASTA + c.audio)} playbackRate={VEL} /></Sequence>
      ))}
      {[SV[1], SV[2], SV[3], SV[4], SV[5], SV[6], SV[7]].map((x, i) => (
        <Sequence key={`w${i}`} from={fr(x + 0.05)} layout="none"><Audio src={staticFile("sfx/whoosh.wav")} volume={0.22} /></Sequence>
      ))}
      {[0, 1, 2].map((j) => <Sequence key={`a${j}`} from={fr(em(4, "anota") + j * 0.25)} layout="none"><Audio src={staticFile("sfx/caneta.wav")} volume={0.25} /></Sequence>)}
      <Sequence from={fr(em(5, "ondas") - 0.1)} layout="none"><Audio src={staticFile("sfx/aura.wav")} volume={0.3} /></Sequence>
      <Sequence from={fr(em(6, "aparece"))} layout="none"><Audio src={staticFile("sfx/plim.wav")} volume={0.4} /></Sequence>
      <Sequence from={fr(em(7, "trava") - 0.1)} layout="none"><Audio src={staticFile("sfx/erro.wav")} volume={0.4} /></Sequence>
      <Sequence from={fr(DESLIGA)} layout="none"><Audio src={staticFile("sfx/grave.wav")} volume={0.45} /></Sequence>
      {[0, 1, 2, 3].map((j) => <Sequence key={`l${j}`} from={fr(RELIGA + j * 0.18)} layout="none"><Audio src={staticFile("sfx/tecla.wav")} volume={0.3} /></Sequence>)}
      <Sequence from={fr(RELIGA + 0.8)} layout="none"><Audio src={staticFile("sfx/pop.wav")} volume={0.35} /></Sequence>
    </AbsoluteFill>
  );
};

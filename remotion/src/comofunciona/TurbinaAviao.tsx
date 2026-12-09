import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { Camera } from "../imaginaso/Bloco3D";
import tlTurbina from "../../public/videos/como-funciona-09-turbina-de-aviao-mxfzagqf/timeline.json";

// Canal "COMO FUNCIONA" #09 — turbina de avião (turbofan) por dentro, estilo raio-X, só a versão narrada (~46 s).
// Gancho (300 t, "só um ventilador?") → 1 FAN (maior que um carro; o ar que dá a volta empurra) → 2 COMPRESSOR (40x)
// → 3 COMBUSTÃO (chama que nunca apaga, 1.500 °C, pás com furinhos de ar frio) → 4 TURBINA (mesmo eixo gira tudo)
// → virada: reverso no pouso → volta ao close do fan (loop). Tudo em tempo de VÍDEO, preso às palavras (`em`).

const W = 1080, H = 1920;
const PI = Math.PI;
type V3 = [number, number, number];

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const jan = (t: number, a: number, b: number, f = 0.3) => suave((t - a) / f) * (1 - suave((t - b) / f));
const interp = (x: number, xs: number[], ys: number[]) => {
  let i = 0;
  while (i < xs.length - 2 && x >= xs[i + 1]) i++;
  return lerp(ys[i], ys[i + 1], clamp((x - xs[i]) / (xs[i + 1] - xs[i])));
};

// ── fala ─────────────────────────────────────────────────────────────────
const PASTA = "videos/como-funciona-09-turbina-de-aviao-mxfzagqf/";
const VEL = 1.1, INI = 0.25, CAUDA = 1.0;
type Fala = { inicio: number; dur: number; audio: string; palavras: { w: string; t: number }[] };
const FALAS = (tlTurbina as unknown as { cenas: Fala[] }).cenas;
const SV = FALAS.map((c) => INI + c.inicio / VEL);
export const TURBINA_DUR = SV[SV.length - 1] + FALAS[FALAS.length - 1].dur / VEL + CAUDA;
const FIM = TURBINA_DUR;
const norm = (w: string) => w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const em = (i: number, w: string, n = 0) => SV[i] + (FALAS[i].palavras.filter((p) => norm(p.w) === w)[n]?.t ?? 0) / VEL;
const falaDe = (t: number) => { let i = 0; while (i < SV.length - 1 && t >= SV[i + 1]) i++; return i; };

// ── geometria (eixo do motor = X, ar entra por −X) ─────────────────────────
const Y = 2.6;                                   // altura do eixo
const X_FAN = -3.9, R_FAN = 2.05;
const X_BOCA = -4.6, X_NAC = 1.8, R_NAC = 2.25;  // carenagem externa
const X_REV = 0.4;                               // início da parte que desliza no reverso
const COMP = Array.from({ length: 8 }, (_, i) => ({ x: -2.8 + i * 0.41, r: lerp(0.95, 0.66, i / 7), cor: i < 4 ? "#a9bfd4" : "#e8eef6" }));
const TURB = [1.75, 2.15, 2.6, 3.05].map((x, i) => ({ x, r: lerp(0.78, 0.95, i / 3) }));
const X_CAMARA = 0.9;
const BLADE: V3 = [2.2, 2.75, 3.9];             // pá ampliada (lupa)
const CARRO_X = -3.0, CARRO_Z = 4.0;

// giros que fecham o loop
const FAN_P = (2 * PI) / 22;
const W_FAN = (() => { const a = 2.4 * FIM; return (Math.round(a / FAN_P) * FAN_P) / FIM; })();
const W_NUC = (() => { const a = 7.0 * FIM; return (Math.round(a / (2 * PI)) * 2 * PI) / FIM; })();
const angFan = (t: number) => W_FAN * t;
const angNuc = (t: number) => W_NUC * t;

// reverso
const ABREM = em(8, "abrem");
const rev = (t: number) => suave(lin(t, ABREM - 0.4, ABREM + 0.4)) * (1 - suave(lin(t, FIM - 0.95, FIM - 0.35)));

// ── câmera ───────────────────────────────────────────────────────────────
type Q = { t: number; pos: V3; alvo: V3 };
const CLOSE = { pos: [-10.8, 3.5, 2.8] as V3, alvo: [-3.9, 2.55, 0] as V3 };
const QUADROS: Q[] = [
  { t: 0, ...CLOSE }, { t: em(0, "e") - 0.1, pos: [-10.4, 3.4, 2.6], alvo: [-3.9, 2.55, 0] },
  { t: SV[1] - 0.15, pos: [-11.5, 6.0, 12.5], alvo: [-0.6, 2.3, 0] },
  { t: SV[1] + 0.7, pos: [-14.5, 3.0, 9.8], alvo: [-3.4, 2.0, 1.8] }, { t: SV[2] - 0.4, pos: [-14.0, 3.0, 9.4], alvo: [-3.4, 2.0, 1.8] },
  { t: SV[2] + 0.5, pos: [-5.0, 7.5, 17.5], alvo: [0.3, 2.3, 0] }, { t: SV[3] - 0.45, pos: [-4.4, 7.2, 16.8], alvo: [0.3, 2.3, 0] },
  { t: SV[3] + 0.45, pos: [-2.4, 4.6, 5.6], alvo: [-1.2, 2.6, 0] }, { t: SV[4] - 0.45, pos: [-1.9, 4.4, 5.3], alvo: [-1.0, 2.6, 0] },
  { t: SV[4] + 0.45, pos: [0.2, 4.3, 5.0], alvo: [0.9, 2.6, 0] }, { t: SV[5] - 0.45, pos: [0.5, 4.2, 4.8], alvo: [0.9, 2.6, 0] },
  { t: SV[5] + 0.45, pos: [2.0, 4.8, 9.0], alvo: [1.6, 2.9, 1.8] }, { t: SV[6] - 0.45, pos: [2.2, 4.7, 8.6], alvo: [1.7, 2.9, 2.0] },
  { t: SV[6] + 0.4, pos: [3.6, 3.5, 7.9], alvo: [2.1, 2.75, 3.9] }, { t: SV[7] - 0.45, pos: [3.5, 3.4, 7.6], alvo: [2.1, 2.75, 3.9] },
  { t: SV[7] + 0.5, pos: [8.5, 6.5, 13.5], alvo: [-0.3, 2.5, 0] }, { t: SV[8] - 0.4, pos: [8.0, 6.3, 13.0], alvo: [-0.3, 2.5, 0] },
  { t: SV[8] + 0.5, pos: [7.0, 8.0, 11.5], alvo: [-0.4, 3.0, 0] }, { t: em(8, "freio") + 0.15, pos: [6.4, 7.8, 11.0], alvo: [-0.4, 3.0, 0] },
  { t: FIM - 0.55, pos: [-6.5, 9.0, 8.0], alvo: [-3.2, 2.6, 0] },
  { t: FIM, ...CLOSE },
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

/** Casca de vidro em volta do eixo X, de x0 (raio r0) a x1 (raio r1). */
const Casca: React.FC<{ x0: number; x1: number; r0: number; r1: number; cor?: string; op?: number; aresta?: string; opA?: number; dx?: number }> =
  ({ x0, x1, r0, r1, cor = "#e8f4ff", op = 0.08, aresta = "#7fd3ff", opA = 0.35, dx = 0 }) => {
    const geo = useMemo(() => { const g = new THREE.CylinderGeometry(r1, r0, x1 - x0, 48, 1, true); g.rotateZ(-PI / 2); return g; }, [x0, x1, r0, r1]);
    return (
      <group position={[(x0 + x1) / 2 + dx, Y, 0]}>
        <mesh geometry={geo}><Vidro cor={cor} op={op} /></mesh>
        <Aresta geo={geo} cor={aresta} op={opA} />
      </group>
    );
  };

/** Rotor com pás torcidas (eixo X). */
const Rotor: React.FC<{ x: number; r0: number; r: number; n: number; ang: number; cor: string; torce: number; corda: number; esp?: number; brilho?: number; emCor?: string }> =
  ({ x, r0, r, n, ang, cor, torce, corda, esp = 0.03, brilho = 0, emCor }) => (
    <group position={[x, Y, 0]} rotation={[ang, 0, 0]}>
      <mesh rotation={[0, 0, PI / 2]}><cylinderGeometry args={[r0, r0, corda * 1.1, 24]} /><Metal cor="#8a95a5" em={emCor ?? cor} emi={brilho * 0.3} /></mesh>
      {Array.from({ length: n }, (_, i) => (
        <group key={i} rotation={[(i / n) * 2 * PI, 0, 0]}>
          <mesh position={[0, (r + r0) / 2, 0]} rotation={[0, torce, 0]}>
            <boxGeometry args={[corda, r - r0, esp]} /><Metal cor={cor} rug={0.25} em={emCor ?? cor} emi={brilho} />
          </mesh>
        </group>
      ))}
    </group>
  );

// ── fluxos ───────────────────────────────────────────────────────────────
/** Ar que dá a volta (bypass): azul; no reverso, sai pra fora e pra frente. */
const Bypass: React.FC<{ t: number; forca: number }> = ({ t, forca }) => {
  const rv = rev(t);
  const n = 70;
  return <>{Array.from({ length: n }, (_, i) => {
    const s = ((t * 0.42 + i / n) % 1);
    const a = i * 2.39996;
    const r0 = 1.5 + 0.38 * Math.sin(i * 1.7);
    const sV = 0.62; // fim do trecho dentro da carenagem
    let x: number, r: number;
    if (s < sV) { x = lerp(-6.2, X_REV + 0.4, s / sV); r = x < X_FAN ? lerp(r0 * 1.15, r0, clamp((x + 6.2) / 2.3)) : r0; }
    else {
      const u = (s - sV) / (1 - sV);
      const xn = X_REV + 0.4 + u * 4.2, rn = r0 * (1 - 0.1 * u);
      const xr = X_REV + 0.6 - u * 3.4, rr = R_NAC + 0.1 + u * 2.0;
      x = lerp(xn, xr, rv); r = lerp(rn, rr, rv);
    }
    const op = forca * Math.min(1, s * 8, (1 - s) * 6);
    return <mesh key={i} position={[x, Y + r * Math.cos(a), r * Math.sin(a)]}><sphereGeometry args={[0.075, 8, 6]} /><Brilho cor="#7fd3ff" forca={2.2} op={op} /></mesh>;
  })}</>;
};

const S_N = [0, 0.16, 0.46, 0.6, 0.74, 1];
const X_N = [-6.2, -3.1, 0.35, 1.5, 3.1, 7.6];
const corNucleo = (x: number) => {
  const c = new THREE.Color();
  if (x < -2.8) c.set("#7fd3ff");
  else if (x < 0.35) c.set("#7fd3ff").lerp(new THREE.Color("#ffffff"), (x + 2.8) / 3.15);
  else if (x < 1.5) c.set("#ffb020").lerp(new THREE.Color("#ff4d1a"), (x - 0.35) / 1.15);
  else if (x < 3.2) c.set("#ff6a2a");
  else c.set("#ff9a6a");
  return "#" + c.getHexString();
};
/** Ar do miolo: espremido no compressor, pega fogo, gira a turbina e sai. */
const Nucleo: React.FC<{ t: number; forca: number }> = ({ t, forca }) => {
  const n = 54;
  return <>{Array.from({ length: n }, (_, i) => {
    const s = ((t * 0.3 + i / n) % 1);
    const x = interp(s, S_N, X_N);
    const a = i * 2.39996;
    const rr = x < -3.1 ? lerp(0.95, 0.75, clamp((x + 6.2) / 3.1)) : x < 0.35 ? lerp(0.75, 0.55, (x + 3.1) / 3.45) : x < 3.1 ? 0.62 : lerp(0.55, 0.85, clamp((x - 3.1) / 4.5));
    const r = rr * (0.55 + 0.45 * ((i * 0.618) % 1));
    const fogo = x > 0.35 && x < 3.1;
    const op = forca * Math.min(1, s * 8, (1 - s) * 5);
    return <mesh key={i} position={[x, Y + r * Math.cos(a), r * Math.sin(a)]}><sphereGeometry args={[fogo ? 0.1 : 0.065, 8, 6]} /><Brilho cor={corNucleo(x)} forca={fogo ? 3 : 2.2} op={op} /></mesh>;
  })}</>;
};

// ── peças ────────────────────────────────────────────────────────────────
const Motor: React.FC<{ t: number }> = ({ t }) => {
  const rv = rev(t);
  const fogo = suave(lin(t, em(4, "chama") - 0.3, em(4, "chama") + 0.3));
  const fogoBase = 0.35 + 0.65 * fogo;
  const eixo = jan(t, em(7, "mesmo") - 0.3, SV[8] - 0.2);
  const fl = 0.85 + 0.15 * Math.sin(t * 31) * Math.sin(t * 17);
  const borrifa = t >= em(4, "combustivel") - 0.2 ? 1 : 0.35;
  return (
    <group>
      {/* carenagem externa (a parte de trás desliza no reverso) */}
      <Casca x0={X_BOCA} x1={X_REV} r0={R_NAC} r1={R_NAC - 0.05} op={0.07} />
      <Casca x0={X_REV} x1={X_NAC} r0={R_NAC - 0.05} r1={1.95} op={0.09} dx={rv * 1.1} aresta={rv > 0.05 ? "#ff5fa2" : "#7fd3ff"} opA={0.35 + rv * 0.4} />
      <mesh position={[X_BOCA, Y, 0]} rotation={[0, PI / 2, 0]}><torusGeometry args={[R_NAC, 0.11, 12, 60]} /><Metal cor="#c8d0da" /></mesh>
      {/* grade do reverso (aparece quando a capa desliza) */}
      {rv > 0.02 && Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * 2 * PI;
        return <mesh key={i} position={[X_REV + 0.55, Y + Math.cos(a) * 2.12, Math.sin(a) * 2.12]} rotation={[a, 0, 0]}>
          <boxGeometry args={[0.9 * rv, 0.04, 0.4]} /><Brilho cor="#ff5fa2" forca={1.2} op={rv} /></mesh>;
      })}
      {/* miolo */}
      <Casca x0={-3.25} x1={2.6} r0={1.0} r1={1.1} op={0.07} aresta="#a9e4ff" opA={0.3} />
      <Casca x0={2.6} x1={4.6} r0={1.1} r1={0.62} op={0.08} aresta="#ffb27a" opA={0.35} />
      {/* bico (spinner) */}
      <group position={[X_FAN - 0.55, Y, 0]} rotation={[angFan(t), 0, 0]}>
        <mesh rotation={[0, 0, PI / 2]}><coneGeometry args={[0.55, 1.0, 32]} /><Metal cor="#e8eef6" rug={0.25} /></mesh>
        <mesh position={[-0.05, 0.28, 0]} rotation={[0, 0, -0.5]}><boxGeometry args={[0.6, 0.04, 0.04]} /><Brilho cor="#0b1020" forca={0} /></mesh>
      </group>
      {/* fan */}
      <Rotor x={X_FAN} r0={0.55} r={R_FAN} n={22} ang={angFan(t)} cor="#c8d0da" torce={0.75} corda={0.55} esp={0.04}
        brilho={jan(t, SV[1], SV[3] - 0.2) * 0.25 + eixo * 0.3} emCor={eixo > 0.05 ? "#ffd23f" : "#7fd3ff"} />
      {/* compressor */}
      {COMP.map((c, i) => <Rotor key={i} x={c.x} r0={0.38} r={c.r} n={28} ang={angNuc(t) + i * 0.2} cor={c.cor} torce={0.8} corda={0.2}
        brilho={jan(t, SV[3], SV[4] - 0.2) * 0.25 + eixo * 0.25} emCor={eixo > 0.05 ? "#ffd23f" : "#4dffa8"} />)}
      {/* câmara de combustão: bicos de combustível + anel de fogo */}
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * 2 * PI;
        return <group key={i}>
          <mesh position={[0.4, Y + Math.cos(a) * 0.68, Math.sin(a) * 0.68]} rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.04, 0.06, 0.24, 8]} /><Metal cor="#ffd98a" /></mesh>
          {Array.from({ length: 4 }, (_, j) => {
            const f = ((t * 2.4 + j / 4 + i * 0.13) % 1);
            return <mesh key={j} position={[0.55 + f * 0.45, Y + Math.cos(a + (j - 1.5) * 0.06 * f) * 0.68, Math.sin(a + (j - 1.5) * 0.06 * f) * 0.68]}>
              <sphereGeometry args={[0.03, 6, 5]} /><Brilho cor="#ffe27a" forca={2} op={borrifa * (1 - f)} /></mesh>;
          })}
        </group>;
      })}
      <mesh position={[X_CAMARA, Y, 0]} rotation={[0, PI / 2, 0]}><torusGeometry args={[0.66, 0.16 * fl, 16, 48]} /><Brilho cor="#ff3d0a" forca={0.5 + fogoBase * 0.9 * fl} op={0.55 + 0.35 * fogoBase} /></mesh>
      <mesh position={[X_CAMARA + 0.35, Y, 0]} rotation={[0, PI / 2, 0]}><torusGeometry args={[0.64, 0.1 * fl, 12, 48]} /><Brilho cor="#ff7a10" forca={0.6 + fogoBase * 0.8} op={0.35 + 0.35 * fogoBase} /></mesh>
      <pointLight position={[X_CAMARA, Y + 0.9, 0.6]} intensity={3 + fogoBase * 8 * fl} distance={5} color="#ff8a3d" />
      {/* turbina */}
      {TURB.map((c, i) => <Rotor key={i} x={c.x} r0={0.42} r={c.r} n={30} ang={-angNuc(t) * 0.8 + i * 0.3} cor="#ffb27a" torce={-0.8} corda={0.24}
        brilho={0.25 + jan(t, em(5, "pas") - 0.3, SV[7] - 0.2) * 0.3 + eixo * 0.4} emCor={eixo > 0.05 ? "#ffd23f" : "#ff6a2a"} />)}
      {/* eixo */}
      <group position={[(X_FAN + 3.3) / 2, Y, 0]} rotation={[angNuc(t), 0, 0]}>
        <mesh rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.13, 0.13, 3.3 - X_FAN, 16]} /><Metal cor="#d8dee6" em="#ffd23f" emi={eixo * 1.4} /></mesh>
        <mesh position={[0, 0.13, 0]}><boxGeometry args={[3.3 - X_FAN - 0.4, 0.03, 0.05]} /><Brilho cor="#ffd23f" forca={0.6 + eixo * 2} /></mesh>
      </group>
      {eixo > 0.02 && Array.from({ length: 10 }, (_, i) => {
        const f = ((t * 0.9 + i / 10) % 1);
        return <mesh key={i} position={[lerp(3.0, X_FAN, f), Y + 0.22, 0.12]}><sphereGeometry args={[0.07, 8, 6]} /><Brilho cor="#ffd23f" forca={3} op={eixo * Math.min(1, f * 6, (1 - f) * 6)} /></mesh>;
      })}
      {/* jato quente saindo */}
      <mesh position={[5.6, Y, 0]} rotation={[0, 0, -PI / 2]}><coneGeometry args={[0.6, 2.2, 24, 1, true]} /><Brilho cor="#ff8a3d" forca={1} op={0.1 + 0.08 * fogoBase} /></mesh>
      {/* pilone e asa */}
      <mesh position={[0.4, Y + 2.0, 0]}><boxGeometry args={[3.4, 1.5, 0.38]} /><Vidro cor="#e8f4ff" op={0.12} /></mesh>
      <group position={[0.8, Y + 2.95, -6.5]} rotation={[0, 0.25, 0]}>
        <mesh><boxGeometry args={[5.5, 0.32, 14]} /><Vidro cor="#e8f4ff" op={0.1} /></mesh>
      </group>
    </group>
  );
};

/** Carro de comparação (fala 1). */
const Carro: React.FC<{ t: number }> = ({ t }) => {
  const k = jan(t, em(1, "maior") - 0.3, SV[2] + 0.4, 0.35);
  if (k <= 0.01) return null;
  return (
    <group position={[CARRO_X, 0, CARRO_Z]} scale={[1, k, 1]}>
      <mesh position={[0, 0.78, 0]}><boxGeometry args={[5.2, 0.85, 2.2]} /><Brilho cor="#ffd23f" forca={0.35} op={0.75} /></mesh>
      <mesh position={[0.3, 1.55, 0]}><boxGeometry args={[2.8, 0.75, 1.95]} /><Vidro cor="#ffd23f" op={0.3} /></mesh>
      {[[-1.7, 1], [1.7, 1], [-1.7, -1], [1.7, -1]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.4, z * 1.05]} rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.4, 0.4, 0.3, 20]} /><meshStandardMaterial color="#1a1f2a" /></mesh>
      ))}
    </group>
  );
};

/** Pá da turbina ampliada: furinhos soltando ar frio que forma uma capa contra o fogo. */
const PaAmpliada: React.FC<{ t: number }> = ({ t }) => {
  const k = jan(t, em(5, "pas") - 0.2, SV[7] + 0.1, 0.35);
  if (k <= 0.01) return null;
  const capa = suave(lin(t, em(6, "furinhos") - 0.2, em(6, "furinhos") + 0.6));
  const furos: V3[] = [];
  for (let c = 0; c < 3; c++) for (let r = 0; r < 7; r++) furos.push([-0.32 + c * 0.32, -0.85 + r * 0.28, 0.1]);
  return (
    <group position={BLADE} scale={k} rotation={[0, -0.25, 0]}>
      <mesh><boxGeometry args={[1.05, 2.1, 0.16]} /><Metal cor="#d9905a" rug={0.35} em="#ff5a1a" emi={0.12 + (1 - capa) * 0.3} /></mesh>
      <mesh position={[0, -1.2, 0]}><boxGeometry args={[1.3, 0.35, 0.5]} /><Metal cor="#a0784f" /></mesh>
      {furos.map((p, i) => <mesh key={i} position={p}><circleGeometry args={[0.045, 12]} /><Brilho cor={capa > 0.1 ? "#bfeaff" : "#2a1a10"} forca={capa * 2} /></mesh>)}
      {/* ar frio saindo e escorrendo pela pá */}
      {capa > 0.01 && furos.map((p, i) => [0, 1, 2].map((j) => {
        const f = ((t * 1.3 + j / 3 + i * 0.17) % 1);
        return <mesh key={`${i}_${j}`} position={[p[0] + f * 0.45, p[1] + f * 0.05, 0.12 + Math.sin(f * PI) * 0.12]}>
          <sphereGeometry args={[0.035, 6, 5]} /><Brilho cor="#8fd8ff" forca={2.4} op={capa * (1 - f)} /></mesh>;
      }))}
      {/* gás quente batendo na capa */}
      {Array.from({ length: 16 }, (_, i) => {
        const f = ((t * 0.8 + i / 16) % 1);
        const yy = -0.9 + ((i * 0.618) % 1) * 1.9;
        const zz = lerp(1.4, 0.32 + 0.3 * (1 - capa), f);
        return <mesh key={`g${i}`} position={[-0.9 + f * 0.7, yy, zz]}><sphereGeometry args={[0.06, 8, 6]} /><Brilho cor="#ff6a2a" forca={2.5} op={Math.min(1, f * 5) * (1 - f * 0.7)} /></mesh>;
      })}
      <pointLight position={[0, 0, 1.4]} intensity={2.5} distance={4} color="#ff8a3d" />
    </group>
  );
};

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const c = camDe(t);
  const i = falaDe(t);
  const bypassF = i === 2 ? 1 : i === 8 ? 1 : 0.7;
  const nucF = i === 2 ? 0.25 : 1;
  return (
    <>
      <Camera pos={c.pos} alvo={c.alvo} fov={c.fov} />
      <ambientLight intensity={0.5} />
      <hemisphereLight args={["#bfe0ff", "#1a2030", 0.7]} />
      <directionalLight position={[-6, 12, 8]} intensity={2.2} />
      <directionalLight position={[-10, 4, -6]} intensity={1.3} color="#4fd8ff" />
      <directionalLight position={[10, 3, 6]} intensity={1.0} color="#ff5fa2" />
      <group position={[0, 0, 0]}><gridHelper args={[60, 50, "#2a3a5a", "#1c2840"]} /></group>
      <Motor t={t} />
      <Bypass t={t} forca={bypassF} />
      <Nucleo t={t} forca={nucF} />
      <Carro t={t} />
      <PaAmpliada t={t} />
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
  { p: [X_FAN, Y + 1.4, 0.4], txt: "300 TONELADAS 🏋️", dx: -60, dy: -260, cor: "#ffd23f", a: em(0, "trezentas"), b: SV[1] - 0.3 },
  { p: [X_FAN, Y + 1.6, 0.6], txt: "FAN", dx: 120, dy: -220, cor: "#7fd3ff", a: em(1, "ventilador"), b: SV[2] - 0.2 },
  { p: [CARRO_X, 1.9, CARRO_Z], txt: "CARRO 🚗", dx: 80, dy: 170, cor: "#ffd23f", a: em(1, "carro"), b: SV[2] - 0.2 },
  { p: [X_NAC + 0.3, Y + 1.6, 0], txt: "~80% DO EMPURRÃO 💨", dx: -200, dy: 330, cor: "#7fd3ff", a: em(2, "volta"), b: SV[3] - 0.2 },
  { p: [-3.25, Y + 0.95, 0.4], txt: "MIOLO", dx: -40, dy: -260, cor: "#a9e4ff", a: em(2, "fogo"), b: em(2, "volta") },
  { p: [-1.6, Y + 0.85, 0.3], txt: "COMPRESSOR", dx: -60, dy: -280, cor: "#4dffa8", a: em(3, "fileiras"), b: SV[4] - 0.2 },
  { p: [0.1, Y + 0.6, 0.3], txt: "AR 40x MAIS APERTADO", dx: -80, dy: 300, cor: "#ffffff", a: em(3, "quarenta"), b: SV[4] - 0.2 },
  { p: [0.4, Y + 0.68, 0.2], txt: "COMBUSTÍVEL ⛽", dx: -120, dy: -280, cor: "#ffe27a", a: em(4, "combustivel"), b: SV[5] - 0.2 },
  { p: [X_CAMARA + 0.2, Y - 0.66, 0.3], txt: "CHAMA 🔥", dx: 80, dy: 280, cor: "#ff8a3d", a: em(4, "chama"), b: SV[5] - 0.2 },
  { p: [TURB[0].x, Y + 0.8, 0.3], txt: "PÁS DA TURBINA", dx: -100, dy: -280, cor: "#ffb27a", a: em(5, "pas"), b: SV[6] + 0.6 },
  { p: [BLADE[0] - 0.1, BLADE[1] + 0.3, BLADE[2] + 0.1], txt: "FURINHOS 🧊", dx: -120, dy: -300, cor: "#8fd8ff", a: em(6, "furinhos"), b: SV[7] - 0.2 },
  { p: [BLADE[0] + 0.3, BLADE[1] - 0.5, BLADE[2] + 0.2], txt: "CAPA DE AR FRIO", dx: -60, dy: 330, cor: "#bfeaff", a: em(6, "capa"), b: SV[7] - 0.2 },
  { p: [TURB[1].x, Y + 0.9, 0.3], txt: "TURBINA", dx: 60, dy: -260, cor: "#ffd23f", a: em(7, "turbina"), b: SV[8] - 0.2 },
  { p: [-1.0, Y, 0], txt: "MESMO EIXO ⚙️", dx: -60, dy: 300, cor: "#ffd23f", a: em(7, "eixo"), b: SV[8] - 0.2 },
  { p: [X_REV + 1.0, Y + 2.1, 0.6], txt: "REVERSO ⇦", dx: 40, dy: -260, cor: "#ff5fa2", a: em(8, "portas"), b: FIM - 0.7 },
];

const ETAPAS = [
  { n: 1, nome: "FAN", cor: "#7fd3ff", a: SV[1] },
  { n: 2, nome: "COMPRESSOR", cor: "#4dffa8", a: SV[3] },
  { n: 3, nome: "COMBUSTÃO", cor: "#ff8a3d", a: SV[4] },
  { n: 4, nome: "TURBINA", cor: "#ffd23f", a: SV[7] },
];

/** Termômetro (falas 5–6): sobe até 1.500 °C, com a marca em que as pás derreteriam. */
const Termometro: React.FC<{ t: number }> = ({ t }) => {
  const op = jan(t, SV[5] - 0.1, SV[6] + 0.2);
  if (op <= 0) return null;
  const v = 1500 * suave(lin(t, em(5, "mil") - 0.2, em(5, "graus") + 0.2));
  const top = 470, alt = 700, MAX = 1700;
  const yv = (x: number) => top + alt * (1 - x / MAX);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, opacity: op, fontFamily: FONTE }}>
      <div style={{ position: "absolute", left: 950, top, width: 54, height: alt, borderRadius: 27, background: "#ffffff22", border: "4px solid #ffffff88", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: (alt * v) / MAX, background: "linear-gradient(to top, #ffd23f, #ff3d2e)" }} />
      </div>
      <div style={{ position: "absolute", left: 930, top: yv(1300), width: 94, height: 5, background: "#ffffff" }} />
      <div style={{ position: "absolute", right: 140, top: yv(1300) - 26, fontSize: 32, fontWeight: 800, color: "#ffffff", whiteSpace: "nowrap",
        opacity: suave(lin(t, em(5, "derretem") - 0.3, em(5, "derretem"))) }}>as pás derreteriam ~1.300°C ⚠️</div>
      <div style={{ position: "absolute", right: 140, top: yv(v) - 40, fontSize: 64, fontWeight: 900, color: v > 1300 ? "#ff5a3d" : "#ffd23f", whiteSpace: "nowrap",
        textShadow: "0 0 30px #ff3d2e88" }}>{(Math.round(v / 10) * 10).toLocaleString("pt-BR")}°C</div>
    </div>
  );
};

// legenda: palavra falada em amarelo; números por extenso viram dígitos
const PEDACOS = FALAS.map((c, i) => {
  const ws = c.palavras.map((p) => ({ w: p.w, t: SV[i] + p.t / VEL }));
  const out: { w: string; t: number }[] = [];
  ws.forEach((w, j) => {
    const n = norm(w.w), pont = w.w.replace(/^[^.,:…?!]*/, "");
    if (n === "mil" && norm(ws[j + 2]?.w ?? "") === "quinhentos") return;
    if (n === "e" && norm(ws[j - 1]?.w ?? "") === "mil" && norm(ws[j + 1]?.w ?? "") === "quinhentos") return;
    const troca: Record<string, string> = { trezentas: "300", quarenta: "40", quinhentos: "1.500" };
    out.push(troca[n] ? { ...w, w: troca[n] + pont } : w);
  });
  const ped: { w: string; t: number }[][] = [[]];
  out.forEach((w) => { const cur = ped[ped.length - 1]; cur.push(w); if (cur.length >= 7 || (cur.length >= 3 && /[.,:…?!]$/.test(w.w))) ped.push([]); });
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

export const ComoFuncionaTurbinaAviao: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const fr = (x: number) => Math.max(0, Math.round(x * fps));
  const k = t < SV[1] ? -1 : Math.min(3, ETAPAS.filter((e) => t >= e.a).length - 1);
  const BONUS = { n: "⇦", nome: "VIRA FREIO", cor: "#ff5fa2", a: SV[8] };
  const e = t >= SV[8] ? BONUS : k >= 0 ? ETAPAS[k] : null;
  const entra = e ? suave((t - e.a) / 0.35) : 0;
  const prog = (i: number) => (i < k ? 1 : i === k ? clamp((t - ETAPAS[i].a) / ((ETAPAS[i + 1]?.a ?? SV[8]) - ETAPAS[i].a)) : 0);
  const calor = jan(t, em(5, "mil"), SV[6] + 0.3, 0.5) * 0.16;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1c2a4a 0%, #0b1020 70%)" }}>
      <ThreeCanvas width={W} height={H} camera={{ fov: 46, position: CLOSE.pos, near: 0.05, far: 300 }}>
        <Cena3D t={t} />
      </ThreeCanvas>
      {calor > 0 && <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, #ff3d2e00 30%, #ff3d2e 100%)", opacity: calor }} />}

      {ETIQUETAS.map((x, i) => <Etiqueta key={i} t={t} p={x.p} txt={x.txt} dx={x.dx} dy={x.dy} cor={x.cor} op={jan(t, x.a, x.b, 0.25)} />)}
      <Termometro t={t} />

      <div style={{ position: "absolute", left: 30, right: 30, top: 110, textAlign: "center", fontFamily: FONTE, fontWeight: 900, lineHeight: 1.05 }}>
        <div style={{ fontSize: 64, color: "#ffffff", whiteSpace: "nowrap" }}>COMO FUNCIONA A</div>
        <div style={{ fontSize: 88, color: "#ffd23f", whiteSpace: "nowrap" }}>TURBINA DE AVIÃO</div>
        <div style={{ fontSize: 66, color: "#ffffff" }}>POR DENTRO? ✈️🔥</div>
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
      <Audio src={staticFile("sfx/turbina-aviao-narrado.wav")} volume={0.3} />
      {[SV[1], SV[2], SV[3], SV[4], SV[6], SV[7], SV[8]].map((x, i) => (
        <Sequence key={`w${i}`} from={fr(x + 0.05)} layout="none"><Audio src={staticFile("sfx/whoosh.wav")} volume={0.22} /></Sequence>
      ))}
      <Sequence from={fr(em(4, "chama") - 0.1)} layout="none"><Audio src={staticFile("sfx/fogo.wav")} volume={0.35} /></Sequence>
      <Sequence from={fr(em(0, "trezentas"))} layout="none"><Audio src={staticFile("sfx/impacto.wav")} volume={0.3} /></Sequence>
      <Sequence from={fr(ABREM - 0.2)} layout="none"><Audio src={staticFile("sfx/psssh.wav")} volume={0.35} /></Sequence>
    </AbsoluteFill>
  );
};

export const TURBINA_ABREM = ABREM;

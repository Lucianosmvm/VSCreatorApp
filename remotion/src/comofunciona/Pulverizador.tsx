import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { Camera } from "../imaginaso/Bloco3D";
import tlPulv from "../../public/videos/como-funciona-08-controlador-do-pulveriz-mxfyqgg0/timeline.json";

// Canal "COMO FUNCIONA" #08 — o controlador do pulverizador agrícola, estilo raio-X, só a versão narrada (~43 s).
// Gancho (dose exata mesmo acelerando) → regra L/ha → mistério (acelera = planta recebe menos) → 1 VELOCIDADE (GPS)
// → 2 FLUXÔMETRO (turbina conta litros) → 3 CONTROLADOR (refaz a conta) → 4 VÁLVULA (abre/fecha) → números 12→72, 15→90
// → virada: corte de seções no que já foi pulverizado → volta ao plano aberto (loop).
// Tudo em tempo de VÍDEO: câmera, velocidade, vazão e etiquetas presas às palavras faladas (`em`).

const W = 1080, H = 1920;
const PI = Math.PI;
type V3 = [number, number, number];

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const lerp3 = (a: V3, b: V3, k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const jan = (t: number, a: number, b: number, f = 0.3) => suave((t - a) / f) * (1 - suave((t - b) / f));

// ── fala ─────────────────────────────────────────────────────────────────
const PASTA = "videos/como-funciona-08-controlador-do-pulveriz-mxfyqgg0/";
const VEL = 1.1, INI = 0.25, CAUDA = 0.9;
type Fala = { inicio: number; dur: number; audio: string; palavras: { w: string; t: number }[] };
const FALAS = (tlPulv as unknown as { cenas: Fala[] }).cenas;
const SV = FALAS.map((c) => INI + c.inicio / VEL);
export const PULVERIZADOR_DUR = SV[SV.length - 1] + FALAS[FALAS.length - 1].dur / VEL + CAUDA;
const norm = (w: string) => w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const em = (i: number, w: string, n = 0) => SV[i] + (FALAS[i].palavras.filter((p) => norm(p.w) === w)[n]?.t ?? 0) / VEL;
const falaDe = (t: number) => { let i = 0; while (i < SV.length - 1 && t >= SV[i + 1]) i++; return i; };

// ── física do vídeo: velocidade (km/h) e vazão (L/min) ─────────────────────
const DOSE = 150, BARRA = 24, K = (DOSE * BARRA) / 600; // vazão certa = 6 × velocidade
const ACELERA2 = em(2, "acelera"), ACELEROU = em(6, "acelerou"), FREOU = em(6, "freou");
const DOZE = em(7, "doze"), QUINZE = em(7, "quinze");
const vel = (t: number) => {
  if (t < SV[2]) return 12;
  if (t < SV[3]) return 12 + 3 * suave(lin(t, ACELERA2 - 0.2, ACELERA2 + 0.6));
  if (t < SV[6]) return 15 - 3 * suave(lin(t, SV[3] - 0.1, SV[3] + 0.6));
  if (t < SV[7]) return 12 + 3 * suave(lin(t, ACELEROU - 0.2, ACELEROU + 0.5)) - 5 * suave(lin(t, FREOU - 0.2, FREOU + 0.5));
  if (t < SV[8]) return 10 + 2 * suave(lin(t, SV[7] - 0.2, DOZE)) + 3 * suave(lin(t, QUINZE - 0.4, QUINZE + 0.1));
  return 15 - 3 * suave(lin(t, SV[8], SV[8] + 1.0));
};
/** No mistério (fala 2) ninguém corrige: a vazão fica em 72 e a dose cai. Do resto, o controlador segue a velocidade (com um atrasinho). */
const vazao = (t: number) => {
  if (t >= SV[2] - 0.1 && t < SV[3]) return 72;
  if (t >= SV[3] && t < SV[3] + 0.8) return 72 + (K * vel(t) - 72) * suave(lin(t, SV[3], SV[3] + 0.8));
  return K * vel(Math.max(0, t - 0.25));
};
const dose = (t: number) => (vazao(t) * 600) / (vel(t) * BARRA);
const PASSO = 1 / 60;
const integral = (f: (t: number) => number) => {
  const a = [0]; const n = Math.ceil((PULVERIZADOR_DUR + 1) / PASSO);
  for (let i = 1; i <= n; i++) a.push(a[i - 1] + f((i - 0.5) * PASSO) * PASSO);
  return (t: number) => { const x = clamp(t, 0, PULVERIZADOR_DUR + 1) / PASSO, i = Math.min(Math.floor(x), a.length - 2); return a[i] + (a[i + 1] - a[i]) * (x - i); };
};
const ANDA = integral((t) => vel(t) * 0.22); // chão andando (unidades 3D)
const GIRA = integral((t) => vazao(t) * 0.17); // turbina do fluxômetro (rad)

// ── geometria (trator anda para −z; o chão anda para +z) ──────────────────
const BOOM_Z = 4.6, BOOM_Y = 1.25, BOOM_X = 6.4;
const SECOES = [-5.33, -3.2, -1.07, 1.07, 3.2, 5.33];
const BICOS = Array.from({ length: 24 }, (_, i) => -6.1 + (i * 12.2) / 23);
const ANTENA: V3 = [0, 4.05, -1.2];
const SAT: V3 = [-2.6, 11.5, -6.5];
const ECU: V3 = [0.55, 2.55, -1.55];
const FLUX: V3 = [0, 1.25, 3.05];
const VALV: V3 = [0, 1.25, 3.95];
// faixa já pulverizada (fala 8): borda diagonal à esquerda, chega à seção −1,07 no "desliga"
const DESLIGA = em(8, "desliga");
const Z_MOLHADO = BOOM_Z - ANDA(DESLIGA) - 0.55 * SECOES[2];
const bordaMolhado = (t: number, x: number) => Z_MOLHADO + ANDA(t) + 0.55 * x;
const secaoLigada = (t: number, i: number) => !(t >= SV[8] && SECOES[i] < 0 && bordaMolhado(t, SECOES[i]) > BOOM_Z);

// ── câmera ───────────────────────────────────────────────────────────────
type Q = { t: number; pos: V3; alvo: V3 };
const LARGO = { pos: [11.5, 9.5, -12.5] as V3, alvo: [0, 1.4, 1.6] as V3 };
const QUADROS: Q[] = [
  { t: 0, ...LARGO }, { t: SV[1] - 0.6, pos: [10.5, 8.6, -11.4], alvo: [0, 1.4, 1.6] },
  { t: SV[1] + 0.2, pos: [7.5, 15, -13], alvo: [0, 0, -5.5] }, { t: SV[2] - 0.4, pos: [7.0, 14.5, -12.5], alvo: [0, 0, -5.5] },
  { t: SV[2] + 0.3, pos: [9.5, 3.4, 11.5], alvo: [0, 0.8, 4.2] }, { t: SV[3] - 0.4, pos: [8.8, 3.2, 10.8], alvo: [0, 0.8, 4.2] },
  { t: SV[3] + 0.4, pos: [28, 8.5, -2.5], alvo: [-1.3, 6.6, -3.8] }, { t: SV[4] - 0.45, pos: [27, 8.3, -2.7], alvo: [-1.3, 6.6, -3.8] },
  { t: SV[4] + 0.35, pos: [4.6, 2.7, 4.4], alvo: [0, 1.25, 3.05] }, { t: SV[5] - 0.45, pos: [4.3, 2.6, 4.2], alvo: [0, 1.25, 3.05] },
  { t: SV[5] + 0.4, pos: [3.9, 4.6, 0.9], alvo: [0.4, 2.45, -1.5] }, { t: SV[6] - 0.45, pos: [3.6, 4.4, 0.6], alvo: [0.4, 2.45, -1.5] },
  { t: SV[6] + 0.35, pos: [3.2, 2.3, 4.6], alvo: [0, 1.25, 3.95] }, { t: SV[7] - 0.45, pos: [3.0, 2.2, 4.4], alvo: [0, 1.25, 3.95] },
  { t: SV[7] + 0.35, pos: [12, 6.5, 9.5], alvo: [0, 1.0, 2.2] }, { t: SV[8] - 0.4, pos: [11.4, 6.2, 9.0], alvo: [0, 1.0, 2.2] },
  { t: SV[8] + 0.45, pos: [0.3, 23, 9.0], alvo: [0, 0, 3.0] }, { t: PULVERIZADOR_DUR - 1.0, pos: [0.3, 22, 8.6], alvo: [0, 0, 3.0] },
  { t: PULVERIZADOR_DUR, ...LARGO },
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
const Aresta: React.FC<{ geo: THREE.BufferGeometry; cor?: string; op?: number }> = ({ geo, cor = "#7fd3ff", op = 0.55 }) => {
  const e = useMemo(() => new THREE.EdgesGeometry(geo, 25), [geo]);
  return <lineSegments geometry={e}><lineBasicMaterial color={cor} transparent opacity={op} /></lineSegments>;
};
const Brilho: React.FC<{ cor: string; forca?: number; op?: number }> = ({ cor, forca = 1, op = 1 }) => (
  <meshStandardMaterial color={cor} emissive={cor} emissiveIntensity={forca} transparent={op < 1} opacity={op} depthWrite={op >= 1} />
);
/** Caixa de vidro com contorno azul. */
const CaixaVidro: React.FC<{ p: V3; s: V3; cor?: string; op?: number; aresta?: string; opA?: number }> = ({ p, s, cor = "#e8f4ff", op = 0.09, aresta = "#7fd3ff", opA = 0.6 }) => {
  const geo = useMemo(() => new THREE.BoxGeometry(...s), [s[0], s[1], s[2]]);
  return <group position={p}><mesh geometry={geo}><Vidro cor={cor} op={op} /></mesh><Aresta geo={geo} cor={aresta} op={opA} /></group>;
};
/** Cilindro de vidro com contorno; eixo `eixo`. */
const CilVidro: React.FC<{ p: V3; r: number; h: number; eixo?: "x" | "y" | "z"; cor?: string; op?: number; aresta?: string }> = ({ p, r, h, eixo = "y", cor = "#e8f4ff", op = 0.1, aresta = "#7fd3ff" }) => {
  const geo = useMemo(() => new THREE.CylinderGeometry(r, r, h, 28, 1, true), [r, h]);
  const rot: V3 = eixo === "x" ? [0, 0, PI / 2] : eixo === "z" ? [PI / 2, 0, 0] : [0, 0, 0];
  return <group position={p} rotation={rot}><mesh geometry={geo}><Vidro cor={cor} op={op} /></mesh><Aresta geo={geo} cor={aresta} op={0.55} /></group>;
};

// ── peças ────────────────────────────────────────────────────────────────
const Roda: React.FC<{ p: V3; r: number; larg: number; ang: number }> = ({ p, r, larg, ang }) => (
  <group position={p} rotation={[ang, 0, 0]}>
    <mesh rotation={[0, 0, PI / 2]}><cylinderGeometry args={[r, r, larg, 28]} /><meshStandardMaterial color="#1a1f2a" roughness={0.9} /></mesh>
    <mesh rotation={[0, 0, PI / 2]}><cylinderGeometry args={[r * 0.55, r * 0.55, larg + 0.04, 20]} /><Metal cor="#ffd23f" rug={0.4} /></mesh>
    {Array.from({ length: 8 }, (_, i) => (
      <mesh key={i} position={[0, Math.cos((i / 8) * 2 * PI) * r, Math.sin((i / 8) * 2 * PI) * r]} rotation={[(i / 8) * 2 * PI, 0, 0]}>
        <boxGeometry args={[larg + 0.02, 0.12, 0.22]} /><meshStandardMaterial color="#2a3140" roughness={0.9} />
      </mesh>
    ))}
  </group>
);

/** Partículas correndo numa curva. */
const Fluxo: React.FC<{ curva: THREE.Curve<THREE.Vector3>; fase: number; n: number; cor: string; op?: number; tam?: number }> = ({ curva, fase, n, cor, op = 1, tam = 0.06 }) => {
  if (op <= 0.01) return null;
  return <>{Array.from({ length: n }, (_, i) => {
    const s = (((i / n + fase) % 1) + 1) % 1;
    const p = curva.getPointAt(s);
    return <mesh key={i} position={[p.x, p.y, p.z]}><sphereGeometry args={[tam, 8, 6]} /><Brilho cor={cor} forca={2} op={op} /></mesh>;
  })}</>;
};
const CV = (pts: V3[]) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal");
const C_LIQ = CV([[0, 1.0, 1.6], [0, 0.95, 2.2], [0, 1.25, 2.55], [0, 1.25, 3.05], [0, 1.25, 3.95], [0, 1.25, 4.45]]);
const C_FIO_GPS = CV([ANTENA, [0.3, 3.7, -1.3], [0.5, 3.1, -1.45], ECU]);
const C_FIO_FLUX = CV([[0.32, 1.25, 3.05], [0.9, 2.2, 2.6], [1.1, 3.3, 1.0], [0.9, 3.1, -0.4], ECU]);
const C_FIO_VALV = CV([ECU, [1.3, 3.0, -0.6], [1.4, 3.4, 1.4], [0.9, 2.2, 3.5], [0.3, 1.25, 3.95]]);
const TUBOS = [C_LIQ, C_FIO_GPS, C_FIO_FLUX, C_FIO_VALV].map((c, i) => new THREE.TubeGeometry(c, 60, i === 0 ? 0.13 : 0.035, 10, false));

const Trator: React.FC<{ t: number }> = ({ t }) => {
  const a = ANDA(t);
  return (
    <group>
      {/* chassi e capô */}
      <CaixaVidro p={[0, 1.45, -3.1]} s={[1.6, 1.2, 2.6]} cor="#ffd23f" op={0.12} aresta="#ffd98a" />
      <mesh position={[0, 1.2, -3.0]}><boxGeometry args={[0.9, 0.7, 1.8]} /><Metal cor="#8a95a5" rug={0.4} /></mesh>
      {/* cabine */}
      <CaixaVidro p={[0, 2.75, -1.25]} s={[2.0, 2.0, 2.0]} op={0.08} />
      <CaixaVidro p={[0, 3.8, -1.25]} s={[2.3, 0.12, 2.3]} cor="#ffd23f" op={0.3} aresta="#ffd98a" />
      <mesh position={[0, 1.55, -1.25]}><boxGeometry args={[1.9, 0.5, 2.0]} /><Metal cor="#ffd23f" rug={0.5} em="#ffb000" emi={0.15} /></mesh>
      {/* antena GPS */}
      <mesh position={ANTENA}><sphereGeometry args={[0.22, 20, 12, 0, 2 * PI, 0, PI / 2]} /><Brilho cor="#ffffff" forca={0.6 + jan(t, SV[3], SV[4]) * 2} /></mesh>
      <Roda p={[1.25, 1.0, -1.0]} r={1.0} larg={0.6} ang={a / 1.0} />
      <Roda p={[-1.25, 1.0, -1.0]} r={1.0} larg={0.6} ang={a / 1.0} />
      <Roda p={[1.05, 0.6, -3.6]} r={0.6} larg={0.4} ang={a / 0.6} />
      <Roda p={[-1.05, 0.6, -3.6]} r={0.6} larg={0.4} ang={a / 0.6} />
      {/* tanque com o líquido azul */}
      <CilVidro p={[0, 1.7, 0.9]} r={0.85} h={2.2} eixo="x" />
      <mesh position={[0, 1.45, 0.9]} rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.6, 0.6, 2.1, 24]} /><Brilho cor="#2f7dff" forca={0.45} op={0.75} /></mesh>
      <mesh position={[0, 0.85, 0.9]}><boxGeometry args={[2.4, 0.15, 1.4]} /><Metal cor="#6b7686" /></mesh>
    </group>
  );
};

const Encanamento: React.FC<{ t: number }> = ({ t }) => {
  const q = vazao(t);
  const ab = 0.25 + (q / 100) * 0.9;
  const realce = (a: number, b: number) => jan(t, a, b);
  return (
    <group>
      <mesh geometry={TUBOS[0]}><Vidro cor="#bfe4ff" op={0.16} /></mesh>
      <Fluxo curva={C_LIQ} fase={GIRA(t) * 0.05} n={26} cor="#4f8bff" tam={0.07} />
      {/* fluxômetro: corpo de vidro + turbina girando */}
      <CilVidro p={FLUX} r={0.32} h={0.8} eixo="z" cor="#4dffa8" op={0.14 + realce(SV[4], SV[5]) * 0.12} aresta="#4dffa8" />
      <group position={FLUX} rotation={[0, 0, 0]}>
        <group rotation={[0, 0, GIRA(t)]}>
          {Array.from({ length: 6 }, (_, i) => (
            <mesh key={i} rotation={[0.5, 0, (i / 6) * 2 * PI]} position={[Math.cos((i / 6) * 2 * PI + PI / 2) * 0.13, Math.sin((i / 6) * 2 * PI + PI / 2) * 0.13, 0]}>
              <boxGeometry args={[0.07, 0.24, 0.3]} /><Metal cor="#e8eef6" em="#4dffa8" emi={0.25 + realce(SV[4], SV[5]) * 0.6} />
            </mesh>
          ))}
          <mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.06, 0.06, 0.5, 12]} /><Metal /></mesh>
        </group>
      </group>
      {/* sensor do fluxômetro (pisca a cada volta) */}
      <mesh position={[0.34, 1.25, 3.05]}><boxGeometry args={[0.1, 0.18, 0.18]} /><Brilho cor="#4dffa8" forca={Math.cos(GIRA(t) * 6) > 0.6 ? 3 : 0.4} /></mesh>
      {/* válvula: esfera com furo, gira para abrir */}
      <CilVidro p={VALV} r={0.34} h={0.6} eixo="z" cor="#ff8a3d" op={0.14 + realce(SV[6], SV[7]) * 0.12} aresta="#ffb27a" />
      <group position={VALV} rotation={[0, (1 - clamp(ab)) * (PI / 2), 0]}>
        <mesh><sphereGeometry args={[0.26, 24, 16]} /><Metal cor="#ff8a3d" rug={0.35} em="#ff8a3d" emi={0.2 + realce(SV[6], SV[7]) * 0.5} /></mesh>
        <mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.12, 0.12, 0.56, 16]} /><Brilho cor="#4f8bff" forca={1.2} /></mesh>
      </group>
      <mesh position={[0, 1.7, 3.95]}><boxGeometry args={[0.24, 0.5, 0.24]} /><Metal cor="#30384a" /></mesh>
    </group>
  );
};

const Controlador: React.FC<{ t: number }> = ({ t }) => {
  const foco = jan(t, SV[5], SV[6]);
  const vivo = t >= SV[3];
  return (
    <group>
      <CaixaVidro p={ECU} s={[0.8, 0.55, 0.5]} cor="#4dffa8" op={0.12 + foco * 0.1} aresta="#4dffa8" />
      <mesh position={ECU}><boxGeometry args={[0.66, 0.06, 0.4]} /><meshStandardMaterial color="#1f7a4a" roughness={0.6} /></mesh>
      <mesh position={[ECU[0], ECU[1] + 0.07, ECU[2]]}><boxGeometry args={[0.26, 0.06, 0.2]} /><Brilho cor="#11141c" forca={0} /></mesh>
      {Array.from({ length: 4 }, (_, i) => (
        <mesh key={i} position={[ECU[0] - 0.24 + i * 0.16, ECU[1] + 0.06, ECU[2] + 0.15]}><boxGeometry args={[0.05, 0.04, 0.05]} />
          <Brilho cor={["#ff5fa2", "#ffd23f", "#4dffa8", "#4f8bff"][i]} forca={vivo && Math.sin(t * 22 + i * 1.7) > 0 ? 3 : 0.3} /></mesh>
      ))}
      {[1, 2, 3].map((i) => <mesh key={i} geometry={TUBOS[i]}><Brilho cor={["", "#ffffff", "#4dffa8", "#ff8a3d"][i]} forca={0.35} op={0.55} /></mesh>)}
      {vivo && <>
        <Fluxo curva={C_FIO_GPS} fase={t * 1.6} n={4} cor="#ffffff" tam={0.06} />
        <Fluxo curva={C_FIO_FLUX} fase={GIRA(t) * 0.05} n={6} cor="#4dffa8" tam={0.06} />
        <Fluxo curva={C_FIO_VALV} fase={t * 1.3} n={6} cor="#ff8a3d" tam={0.06} />
      </>}
    </group>
  );
};

const Barra: React.FC<{ t: number }> = ({ t }) => {
  const q = vazao(t);
  const dens = clamp(dose(t) / DOSE, 0.3, 1.3);
  return (
    <group>
      <mesh position={[0, BOOM_Y, BOOM_Z]} rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.07, 0.07, BOOM_X * 2, 12]} /><Metal cor="#c8d0da" /></mesh>
      {[-1, 1].map((l) => <mesh key={l} position={[l * 3.2, BOOM_Y + 0.6, BOOM_Z - 0.6]} rotation={[0.6, 0, l * 1.2]}><boxGeometry args={[0.08, 0.08, 3.4]} /><Metal cor="#8a95a5" /></mesh>)}
      {BICOS.map((x, i) => {
        const sec = Math.min(5, Math.floor((x + 6.4) / (12.8 / 6)));
        const liga = secaoLigada(t, sec);
        return (
          <group key={i} position={[x, BOOM_Y - 0.12, BOOM_Z]}>
            <mesh><boxGeometry args={[0.1, 0.16, 0.1]} /><Brilho cor={liga ? "#4f8bff" : "#ff4d5e"} forca={liga ? 1.2 : 1.6} /></mesh>
            {liga && Array.from({ length: 5 }, (_, j) => {
              const f = ((t * (1.8 + q / 60) + j / 5 + i * 0.37) % 1);
              const ang = (j / 5 - 0.5) * 0.9;
              return <mesh key={j} position={[Math.sin(ang) * f * 0.55, -f * (BOOM_Y - 0.1), Math.cos(ang * 2) * f * 0.05]}>
                <sphereGeometry args={[0.045, 6, 5]} /><Brilho cor="#8fd0ff" forca={1.6} op={clamp(dens * 0.85 * (1 - f * 0.6))} /></mesh>;
            })}
          </group>
        );
      })}
    </group>
  );
};

/** Lavoura: fileiras de plantinhas andando com o chão; atrás da barra elas mostram a dose recebida. */
const Lavoura: React.FC<{ t: number }> = ({ t }) => {
  const a = ANDA(t);
  const seca = jan(t, em(2, "menos") - 0.6, SV[3] + 0.3, 0.4);
  return (
    <group>
      {Array.from({ length: 13 }, (_, r) => Array.from({ length: 26 }, (_, c) => {
        const x = -6.6 + r * 1.1;
        const z = (((c * 1.2 + a) % 31.2) + 31.2) % 31.2 - 20;
        const atras = z > BOOM_Z + 0.3;
        if (Math.abs(x) < 1.8 && z > -5 && z < BOOM_Z + 0.4) return null; // trator passa no meio das fileiras
        const cor = atras && seca > 0 ? (seca > 0.5 ? "#e0a030" : "#9bd45a") : atras ? "#5ad35a" : "#3f9a48";
        return <mesh key={`${r}_${c}`} position={[x, 0.18, z]}><boxGeometry args={[0.28, 0.36, 0.28]} /><meshStandardMaterial color={cor} emissive={cor} emissiveIntensity={0.15} roughness={0.8} /></mesh>;
      }))}
    </group>
  );
};

/** Chão: grade andando + quadrado de 1 hectare (fala 1) + faixa já pulverizada (fala 8). */
const Chao: React.FC<{ t: number }> = ({ t }) => {
  const a = ANDA(t);
  const ha = jan(t, em(1, "hectare") - 0.4, SV[2] + 0.2);
  const molha = t >= SV[8] - 0.3 ? suave(lin(t, SV[8] - 0.3, SV[8] + 0.3)) : 0;
  const geoM = useMemo(() => {
    const z0 = bordaMolhado(t, 0), s = new THREE.Shape();
    s.moveTo(0, -z0); s.lineTo(-9, -(z0 + 0.55 * -9)); s.lineTo(-9, 40); s.lineTo(0, 40); s.closePath();
    return new THREE.ShapeGeometry(s);
  }, [t]);
  return (
    <group>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, -0.01, 0]}><planeGeometry args={[80, 80]} /><meshStandardMaterial color="#141c2c" roughness={1} /></mesh>
      <group position={[0, 0, a % 1.2]}><gridHelper args={[60, 50, "#2a3a5a", "#1c2840"]} /></group>
      {ha > 0 && <group position={[0, 0.03, -9 + (a - ANDA(em(1, "hectare")))]}>
        {[[0, -3.5, 7, 0.12], [0, 3.5, 7, 0.12], [-3.5, 0, 0.12, 7], [3.5, 0, 0.12, 7]].map(([x, z, w, d], i) => (
          <mesh key={i} position={[x, 0, z]}><boxGeometry args={[w, 0.05, d]} /><Brilho cor="#ffd23f" forca={1.5} op={ha} /></mesh>
        ))}
        <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.01, 0]}><planeGeometry args={[7, 7]} /><Brilho cor="#ffd23f" forca={0.4} op={ha * 0.18} /></mesh>
      </group>}
      {molha > 0 && <mesh geometry={geoM} rotation={[-PI / 2, 0, 0]} position={[0, 0.05, 0]}><Brilho cor="#4fd8ff" forca={0.8} op={molha * 0.45} /></mesh>}
    </group>
  );
};

/** Satélite e o sinal descendo até a antena (fala 3). */
const Satelite: React.FC<{ t: number }> = ({ t }) => {
  const op = jan(t, SV[3] - 0.2, SV[4] + 0.2);
  if (op <= 0.01) return null;
  return (
    <group>
      <group position={SAT} rotation={[0.3, t * 0.3, 0.2]}>
        <mesh><boxGeometry args={[0.7, 0.7, 0.9]} /><Metal cor="#e8eef6" em="#ffd23f" emi={0.2} /></mesh>
        {[-1, 1].map((l) => <mesh key={l} position={[l * 1.3, 0, 0]}><boxGeometry args={[1.6, 0.05, 0.8]} /><Brilho cor="#2f5bff" forca={0.6} /></mesh>)}
      </group>
      {Array.from({ length: 4 }, (_, i) => {
        const f = (t * 0.9 + i / 4) % 1;
        const p = lerp3(SAT, ANTENA, f);
        return <mesh key={i} position={p} rotation={[PI / 2, 0, 0]}><torusGeometry args={[0.25 + f * 0.4, 0.035, 8, 28]} /><Brilho cor="#ffffff" forca={2} op={op * (1 - f * 0.5)} /></mesh>;
      })}
    </group>
  );
};

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const c = camDe(t);
  return (
    <>
      <Camera pos={c.pos} alvo={c.alvo} fov={c.fov} />
      <ambientLight intensity={0.55} />
      <hemisphereLight args={["#bfe0ff", "#1a2030", 0.7]} />
      <directionalLight position={[6, 12, -6]} intensity={2.4} />
      <directionalLight position={[-8, 4, 8]} intensity={1.2} color="#4fd8ff" />
      <directionalLight position={[8, 3, 8]} intensity={0.9} color="#ff5fa2" />
      <pointLight position={[0.6, 1.8, 3.5]} intensity={jan(t, SV[4], SV[7]) * 6} distance={4} color="#4dffa8" />
      <Chao t={t} />
      <Lavoura t={t} />
      <Trator t={t} />
      <Encanamento t={t} />
      <Controlador t={t} />
      <Barra t={t} />
      <Satelite t={t} />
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
  const by = Math.min(1300, Math.max(560, a.y + dy));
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
type Et = { p: V3 | ((t: number) => V3); txt: string; dx: number; dy: number; cor: string; a: number; b: number };
const ETIQUETAS: Et[] = [
  { p: [BICOS[19], BOOM_Y - 0.15, BOOM_Z], txt: "BICOS 💧", dx: -60, dy: 230, cor: "#8fd0ff", a: em(0, "borrifa"), b: SV[1] - 0.2 },
  { p: [0, 0, -9], txt: "1 HECTARE", dx: 120, dy: -200, cor: "#ffd23f", a: em(1, "hectare"), b: SV[2] - 0.2 },
  { p: [-1.1, 0.4, 7.5], txt: "MENOS PRODUTO ❌", dx: -40, dy: 240, cor: "#ff8a8a", a: em(2, "menos"), b: SV[3] - 0.2 },
  { p: ANTENA, txt: "ANTENA GPS", dx: 120, dy: 160, cor: "#ffffff", a: em(3, "gps"), b: SV[4] - 0.2 },
  { p: SAT, txt: "SATÉLITE 🛰️", dx: 90, dy: 80, cor: "#ffd23f", a: em(3, "gps") + 0.2, b: SV[4] - 0.2 },
  { p: [0, 1.48, 3.05], txt: "FLUXÔMETRO", dx: -100, dy: -230, cor: "#4dffa8", a: em(4, "cano"), b: SV[5] - 0.2 },
  { p: [0.34, 1.25, 3.05], txt: "CONTA AS VOLTAS 🔁", dx: 60, dy: 230, cor: "#ffffff", a: em(4, "volta"), b: SV[5] - 0.2 },
  { p: ECU, txt: "CONTROLADOR 🧠", dx: -80, dy: -250, cor: "#4dffa8", a: em(5, "cerebro"), b: SV[6] - 0.2 },
  { p: [ECU[0] - 0.2, ECU[1] + 0.06, ECU[2] + 0.15], txt: "CONTA 50× POR SEGUNDO", dx: -40, dy: 260, cor: "#ffd23f", a: em(5, "dezenas"), b: SV[6] - 0.2 },
  { p: VALV, txt: "VÁLVULA", dx: -100, dy: -230, cor: "#ff8a3d", a: em(6, "valvula"), b: SV[7] - 0.2 },
  { p: (t) => [-3.2, 0.1, bordaMolhado(t, -3.2) - 3], txt: "JÁ PULVERIZADO", dx: -20, dy: -220, cor: "#4fd8ff", a: em(8, "molhou"), b: PULVERIZADOR_DUR - 1.0 },
  { p: [SECOES[1], BOOM_Y, BOOM_Z], txt: "SEÇÃO DESLIGADA ⛔", dx: 40, dy: 250, cor: "#ff8a8a", a: DESLIGA + 0.3, b: PULVERIZADOR_DUR - 1.0 },
];

const ETAPAS = [
  { n: 1, nome: "VELOCIDADE", cor: "#ffffff", a: SV[3] },
  { n: 2, nome: "FLUXÔMETRO", cor: "#4dffa8", a: SV[4] },
  { n: 3, nome: "CONTROLADOR", cor: "#ffd23f", a: SV[5] },
  { n: 4, nome: "VÁLVULA", cor: "#ff8a3d", a: SV[6] },
];

/** Painel do monitor da cabine: velocidade, vazão e dose (verde quando certa, vermelha quando cai). */
const Monitor: React.FC<{ t: number }> = ({ t }) => {
  const op = suave((t - SV[1] - 0.3) / 0.4) * (1 - suave((t - (PULVERIZADOR_DUR - 0.9)) / 0.4));
  if (op <= 0) return null;
  const d = dose(t), ok = Math.abs(d - DOSE) < 6;
  const caixa = (txt: string, cor: string, txtCor = "#0b1020") => (
    <span style={{ display: "inline-block", padding: "6px 18px", borderRadius: 14, background: cor, color: txtCor, fontSize: 42, fontWeight: 900, whiteSpace: "nowrap" }}>{txt}</span>
  );
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 400, display: "flex", justifyContent: "center", gap: 12, fontFamily: FONTE, opacity: op }}>
      {caixa(`🚜 ${Math.round(vel(t))} km/h`, "#ffffff")}
      {caixa(`💧 ${Math.round(vazao(t))} L/min`, "#4dffa8")}
      {caixa(`${ok ? "✅" : "❌"} ${Math.round(d)} L/ha`, ok ? "#ffd23f" : "#ff4d5e", ok ? "#0b1020" : "#ffffff")}
    </div>
  );
};

// legenda: palavra falada em amarelo; números por extenso viram dígitos
const PEDACOS = FALAS.map((c, i) => {
  const ws = c.palavras.map((p) => ({ w: p.w, t: SV[i] + p.t / VEL }));
  const out: { w: string; t: number }[] = [];
  ws.forEach((w, j) => {
    const n = norm(w.w), pont = w.w.replace(/^[^.,:…?!]*/, "");
    if (n === "e" && norm(ws[j - 1]?.w ?? "") === "setenta" && norm(ws[j + 1]?.w ?? "") === "dois") return;
    if (n === "dois" && norm(ws[j - 2]?.w ?? "") === "setenta") return;
    const troca: Record<string, string> = { doze: "12", quinze: "15", noventa: "90", setenta: "72" };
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

export const ComoFuncionaPulverizador: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const fr = (x: number) => Math.max(0, Math.round(x * fps));
  const k = t < SV[3] ? -1 : Math.min(3, ETAPAS.filter((e) => t >= e.a).length - 1);
  const BONUS = [{ n: "✓", nome: "DOSE CERTA", cor: "#ffd23f", a: SV[7] }, { n: "✂", nome: "CORTE DE SEÇÕES", cor: "#4fd8ff", a: SV[8] }];
  const e = t >= SV[8] ? BONUS[1] : t >= SV[7] ? BONUS[0] : k >= 0 ? ETAPAS[k] : null;
  const entra = e ? suave((t - e.a) / 0.35) : 0;
  const prog = (i: number) => (i < k ? 1 : i === k ? clamp((t - ETAPAS[i].a) / ((ETAPAS[i + 1]?.a ?? SV[7]) - ETAPAS[i].a)) : 0);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1c2a4a 0%, #0b1020 70%)" }}>
      <ThreeCanvas width={W} height={H} camera={{ fov: 46, position: LARGO.pos, near: 0.05, far: 300 }}>
        <Cena3D t={t} />
      </ThreeCanvas>

      {ETIQUETAS.map((x, i) => <Etiqueta key={i} t={t} p={typeof x.p === "function" ? x.p(t) : x.p} txt={x.txt} dx={x.dx} dy={x.dy} cor={x.cor} op={jan(t, x.a, x.b, 0.25)} />)}

      <div style={{ position: "absolute", left: 30, right: 30, top: 110, textAlign: "center", fontFamily: FONTE, fontWeight: 900, lineHeight: 1.05 }}>
        <div style={{ fontSize: 64, color: "#ffffff", whiteSpace: "nowrap" }}>COMO FUNCIONA O</div>
        <div style={{ fontSize: 96, color: "#ffd23f", whiteSpace: "nowrap" }}>PULVERIZADOR</div>
        <div style={{ fontSize: 66, color: "#ffffff" }}>POR DENTRO? 🚜💧</div>
      </div>
      <Monitor t={t} />

      <div style={{ position: "absolute", left: 0, right: 0, top: 1330, bottom: 0, background: "linear-gradient(to bottom, #0b102000 0%, #0b1020d9 22%, #0b1020f2 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1440, textAlign: "center", fontFamily: FONTE }}>
        <div style={{ height: 120, display: "flex", justifyContent: "center" }}>
          {e && <div style={{ display: "inline-flex", alignItems: "center", gap: 22, transform: `scale(${0.8 + 0.2 * entra})`, opacity: entra }}>
            <span style={{ width: 120, height: 120, borderRadius: 60, background: e.cor, color: "#0b1020", fontWeight: 900, fontSize: 80,
              display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{e.n}</span>
            <span style={{ fontWeight: 900, fontSize: e.nome.length > 11 ? 74 : 96, color: e.cor, textShadow: `0 0 40px ${e.cor}88` }}>{e.nome}</span>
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
      <Audio src={staticFile("sfx/pulverizador-narrado.wav")} volume={0.35} />
      {[SV[2] + 0.1, SV[3] + 0.1, SV[4] + 0.1, SV[5] + 0.1, SV[6] + 0.1, SV[8] + 0.1].map((x, i) => (
        <Sequence key={`w${i}`} from={fr(x)} layout="none"><Audio src={staticFile("sfx/whoosh.wav")} volume={0.25} /></Sequence>
      ))}
      {[em(7, "muda"), ...[0, 1, 2].map((i) => DESLIGA + 0.3 + i * 0.25)].map((x, i) => (
        <Sequence key={`p${i}`} from={fr(x)} layout="none"><Audio src={staticFile(i === 0 ? "sfx/plim.wav" : "sfx/pop.wav")} volume={0.4} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};

// exportado para gerar o som do motor no mesmo tempo
export const VEL_PULVERIZADOR = vel;

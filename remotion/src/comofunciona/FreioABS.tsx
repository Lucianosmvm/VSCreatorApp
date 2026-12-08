import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { Camera } from "../imaginaso/Bloco3D";
import tlABS from "../../public/videos/como-funciona-05-freio-abs-mxenl8g1/timeline.json";

// Canal "COMO FUNCIONA" #05 — freio ABS por dentro, estilo raio-X do #01–#04.
// Loop de 12 s: 1 FREADA (pedal → cilindro mestre → fluido → pastilhas apertam o disco) → 2 TRAVOU (roda para, carro segue,
// derrapa; o sensor não vê mais os dentes passarem) → 3 MÓDULO ABS (válvula solta a pressão) → 4 RODA GIRA (aperta e solta
// sem parar, a roda continua girando) → pedal solta e volta ao começo.

export const ABS_DUR = 12;
const W = 1080, H = 1920;
const PI = Math.PI;
type V3 = [number, number, number];

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const lerp3 = (a: V3, b: V3, k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;

// ── etapas ───────────────────────────────────────────────────────────────
const ETAPAS = [
  { n: 1, nome: "FREADA", sub: "você pisa: o fluido aperta as pastilhas no disco", cor: "#ff5a5a" },
  { n: 2, nome: "TRAVOU", sub: "a roda para, mas o carro continua: derrapa 😱", cor: "#ffb020" },
  { n: 3, nome: "MÓDULO ABS", sub: "o sensor avisa e a válvula solta a pressão", cor: "#5fd0ff" },
  { n: 4, nome: "RODA GIRA", sub: "aperta e solta sem parar: dá pra desviar 🚗", cor: "#4dffa8" },
];
const etapa = (t: number) => { const k = Math.min(3, Math.floor(t / 3)); return { k, p: (t - k * 3) / 3 }; };

// ── geometria ────────────────────────────────────────────────────────────
const RODA: V3 = [1.0, 0, 0];
const R_PNEU = 1.6;
const CHAO = -R_PNEU;
const R_DISCO = 1.05;
const PINCA_ANG = 2.25;                       // posição da pinça no disco (ângulo, em cima à esquerda)
const PINCA: V3 = [RODA[0] + Math.cos(PINCA_ANG) * 0.86, RODA[1] + Math.sin(PINCA_ANG) * 0.86, 0];
const SENSOR: V3 = [RODA[0], RODA[1] - 0.78, 0.35];
const MODULO: V3 = [-1.7, 2.7, 0];
const MESTRE_Y = 4.7;
const PEDAL_PIVO: V3 = [-3.15, 5.55, 0.2];
const V_CARRO = 2.0;                           // velocidade da pista (16 faixas de 1,5 em 12 s: loop)
const FAIXA = 1.5;

// ── tempo ────────────────────────────────────────────────────────────────
const pedal = (t: number) => suave(lin(t, 0.6, 1.4)) * (1 - suave(lin(t, 11.2, 11.8)));
// começa soltando (pressão cai, roda gira), depois aperta: mínimo em 6,456 + n·0,625, máximo em 6,769 + n·0,625
const pulsoABS = (t: number) => (t < 6.3 || t > 11.2 ? 0 : -Math.sin(2 * PI * 1.6 * (t - 6.3)));
const absLigado = (t: number) => suave(lin(t, 6.0, 6.5)) * (1 - suave(lin(t, 11.0, 11.4)));
/** Pressão nas pastilhas (0..1). */
const pressao = (t: number) => {
  const base = suave(lin(t, 1.6, 2.2)) * (1 - suave(lin(t, 11.2, 11.7)));
  const a = absLigado(t);
  return base * (1 - a) + a * (0.55 + 0.4 * pulsoABS(t));
};
/** Giro da roda em relação ao carro (1 = rolando, 0 = travada). */
const razaoRoda = (t: number) => {
  const freando = 1 - 0.5 * suave(lin(t, 2.0, 3.0)) - 0.5 * suave(lin(t, 3.0, 3.5));
  const a = absLigado(t);
  const comABS = 0.6 - 0.3 * pulsoABS(t);
  const r = freando * (1 - a) + a * comABS;
  return r + (1 - r) * suave(lin(t, 11.2, 11.9));
};
const travada = (t: number) => (t > 3.2 && t < 6.4 ? 1 - razaoRoda(t) : 0);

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
const angRoda = integrar((t) => -(V_CARRO / R_PNEU) * razaoRoda(t), 2 * PI, 10.8);

// ── câmera ───────────────────────────────────────────────────────────────
type Q = { t: number; pos: V3; alvo: V3 };
const LARGO: Q = { t: 0, pos: [1.6, 3.4, 14.6], alvo: [-0.4, 1.6, 0] };
const QUADROS: Q[] = [
  LARGO, { ...LARGO, t: 0.6 },
  { t: 1.4, pos: [0.2, 6.0, 8.4], alvo: [-2.0, 4.2, 0] },
  { t: 2.0, pos: [0.2, 5.8, 8.2], alvo: [-1.9, 4.0, 0] },
  { t: 2.7, pos: [3.6, 2.6, 8.4], alvo: [0.6, 0.5, 0] },
  { t: 3.4, pos: [4.6, 1.8, 9.6], alvo: [0.9, -0.2, 0] },
  { t: 5.7, pos: [4.4, 1.7, 9.2], alvo: [0.9, -0.2, 0] },
  { t: 6.5, pos: [1.4, 4.4, 7.6], alvo: [-1.6, 2.6, 0] },
  { t: 8.6, pos: [1.2, 4.2, 7.2], alvo: [-1.6, 2.6, 0] },
  { t: 9.6, pos: [2.2, 3.0, 12.0], alvo: [-0.2, 1.0, 0] },
  { t: 10.9, pos: [2.0, 3.2, 12.6], alvo: [-0.3, 1.2, 0] },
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

// ── trilhas ──────────────────────────────────────────────────────────────
const CV = (pts: V3[]) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
const C_LINHA_A = CV([[-0.55, MESTRE_Y, 0], [0.0, 4.4, 0], [-0.4, 3.7, 0], [MODULO[0] + 0.3, MODULO[1] + 0.6, 0]]);
const C_LINHA_B = CV([[MODULO[0] + 0.6, MODULO[1] - 0.6, 0], [-0.7, 1.6, 0.2], [-0.2, 1.2, 0.4], [PINCA[0], PINCA[1] + 0.25, 0.4]]);
const C_FIO = CV([[SENSOR[0] - 0.1, SENSOR[1] - 0.15, 0.5], [-0.4, -1.0, 0.9], [-2.3, -0.2, 0.7], [-2.6, 1.6, 0.4], [MODULO[0] - 0.4, MODULO[1] - 0.3, 0.45]]);

// ── peças ────────────────────────────────────────────────────────────────
const Cano: React.FC<{ curva: THREE.CatmullRomCurve3; r?: number; cor?: string; op?: number }> = ({ curva, r = 0.11, cor = "#ffb0b0", op = 0.22 }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(curva, 80, r, 12, false), [curva, r]);
  return <mesh geometry={geo}><Vidro cor={cor} op={op} /></mesh>;
};
/** Partículas numa curva: `fase` avança o fluxo (e recua quando a pressão cai). */
const Fluxo: React.FC<{ curva: THREE.CatmullRomCurve3; fase: number; ativo: number; cor: string; n?: number; tam?: number }> =
  ({ curva, fase, ativo, cor, n = 16, tam = 0.07 }) => {
    if (ativo <= 0) return null;
    return (
      <>
        {Array.from({ length: n }, (_, i) => {
          const s = (((i / n + fase) % 1) + 1) % 1;
          const p = curva.getPointAt(s);
          return <mesh key={i} position={[p.x, p.y, p.z]}><sphereGeometry args={[tam, 8, 6]} /><Brilho cor={cor} forca={2.2} op={ativo} /></mesh>;
        })}
      </>
    );
  };

const Roda: React.FC<{ ang: number; trava: number; pres: number }> = ({ ang, trava, pres }) => {
  const geoPneu = useMemo(() => new THREE.TorusGeometry(R_PNEU - 0.28, 0.3, 18, 56), []);
  return (
    <group position={RODA}>
      {/* pneu e aro de vidro */}
      <mesh geometry={geoPneu}><meshPhysicalMaterial color={trava > 0.5 ? "#5a1a1a" : "#1c1c22"} transparent opacity={0.55} roughness={0.8} depthWrite={false} /></mesh>
      <Aresta geo={geoPneu} cor={trava > 0.5 ? "#ff5a5a" : "#7fd3ff"} op={0.25} />
      <group rotation={[0, 0, ang]}>
        {/* cravos do pneu, para ver o giro */}
        {Array.from({ length: 24 }, (_, i) => {
          const a = (i / 24) * 2 * PI;
          return <mesh key={i} position={[Math.cos(a) * (R_PNEU - 0.02), Math.sin(a) * (R_PNEU - 0.02), 0]} rotation={[0, 0, a]}>
            <boxGeometry args={[0.08, 0.16, 0.5]} /><meshStandardMaterial color="#2a2a33" roughness={0.9} /></mesh>;
        })}
        {/* raios do aro */}
        {Array.from({ length: 5 }, (_, i) => {
          const a = (i / 5) * 2 * PI;
          return <mesh key={i} position={[Math.cos(a) * 1.1, Math.sin(a) * 1.1, -0.3]} rotation={[0, 0, a]}>
            <boxGeometry args={[0.45, 0.14, 0.08]} /><Vidro cor="#c8d0da" op={0.35} /></mesh>;
        })}
        {/* disco de freio com furos */}
        <mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[R_DISCO, R_DISCO, 0.1, 48]} /><Metal cor="#9aa4b0" rug={0.25} em="#ff4a2a" emi={pres * 0.1} /></mesh>
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * 2 * PI;
          return <mesh key={i} position={[Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0]} rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.07, 0.07, 0.12, 10]} /><meshStandardMaterial color="#0b1020" /></mesh>;
        })}
        {/* anel dentado do sensor */}
        {Array.from({ length: 24 }, (_, i) => {
          const a = (i / 24) * 2 * PI;
          return <mesh key={i} position={[Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0.12]} rotation={[0, 0, a]}><boxGeometry args={[0.1, 0.07, 0.14]} /><Metal cor="#e8b84a" /></mesh>;
        })}
        <mesh rotation={[PI / 2, 0, 0]} position={[0, 0, 0.12]}><cylinderGeometry args={[0.45, 0.45, 0.12, 28]} /><Metal cor="#c8d0da" /></mesh>
      </group>
    </group>
  );
};

/** Pinça com duas pastilhas que apertam o disco. */
const Pinca: React.FC<{ pres: number }> = ({ pres }) => {
  const folga = 0.2 - 0.13 * pres;
  return (
    <group position={PINCA} rotation={[0, 0, PINCA_ANG - PI / 2]}>
      <mesh position={[0, 0.25, 0]}><boxGeometry args={[0.7, 0.32, 0.75]} /><Metal cor="#d23a3a" rug={0.4} /></mesh>
      {[-1, 1].map((l) => (
        <group key={l}>
          <mesh position={[0, 0, l * (0.05 + folga + 0.06)]}><boxGeometry args={[0.6, 0.42, 0.12]} /><meshStandardMaterial color="#5a4030" roughness={0.9} emissive="#ff6a2a" emissiveIntensity={pres * 0.9} /></mesh>
          <mesh position={[0, 0.05, l * 0.34]}><boxGeometry args={[0.66, 0.5, 0.07]} /><Metal cor="#d23a3a" /></mesh>
        </group>
      ))}
      {pres > 0.6 && <pointLight position={[0, 0, 0.6]} intensity={(pres - 0.6) * 6} distance={1.6} color="#ff6a2a" />}
    </group>
  );
};

const Sensor: React.FC<{ alerta: number }> = ({ alerta }) => (
  <group position={SENSOR}>
    <mesh><cylinderGeometry args={[0.1, 0.1, 0.42, 14]} /><Metal cor="#2e333b" em="#ffd23f" emi={alerta} /></mesh>
    <mesh position={[0, -0.25, 0]}><sphereGeometry args={[0.12, 12, 8]} /><Brilho cor={alerta > 0.3 ? "#ff5a5a" : "#ffd23f"} forca={1 + alerta} /></mesh>
  </group>
);

const Modulo: React.FC<{ t: number; ativo: number; valvula: number; alerta: number }> = ({ t, ativo, valvula, alerta }) => {
  const geo = useMemo(() => new THREE.BoxGeometry(1.9, 1.3, 1.0), []);
  return (
    <group position={MODULO}>
      <mesh geometry={geo}><Vidro cor="#9fd8ff" op={0.1} /></mesh>
      <Aresta geo={geo} op={0.6} />
      {/* bloco hidráulico */}
      <mesh position={[0, -0.25, 0]}><boxGeometry args={[1.6, 0.6, 0.7]} /><Metal cor="#9aa4b0" rug={0.35} /></mesh>
      {/* válvulas: o êmbolo sobe (solta) e desce (aperta) */}
      {[-0.45, 0.45].map((x, i) => (
        <group key={x} position={[x, 0.15, 0.1]}>
          <mesh><cylinderGeometry args={[0.18, 0.18, 0.5, 18, 1, true]} /><Vidro cor="#5fd0ff" op={0.25} /></mesh>
          <mesh position={[0, -0.12 + 0.22 * valvula * (i ? 1 : 0.8), 0]}><cylinderGeometry args={[0.13, 0.13, 0.22, 16]} /><Metal cor="#5fd0ff" em="#5fd0ff" emi={ativo * 0.8} /></mesh>
          <mesh position={[0, 0.3, 0]}><torusGeometry args={[0.16, 0.04, 8, 20]} /><Metal cor="#e8b84a" /></mesh>
        </group>
      ))}
      {/* bomba */}
      <mesh position={[0.75, -0.25, 0.42]} rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.2, 0.2, 0.24, 16]} /><Metal cor="#4a5260" /></mesh>
      {/* computador com LEDs */}
      <mesh position={[0, 0.5, 0]}><boxGeometry args={[1.5, 0.18, 0.8]} /><meshStandardMaterial color="#16301e" roughness={0.6} /></mesh>
      {Array.from({ length: 6 }, (_, i) => {
        const on = (ativo > 0 && Math.sin(t * 20 + i * 1.3) > 0) || (alerta > 0.3 && i % 2 === 0);
        return <mesh key={i} position={[-0.55 + i * 0.22, 0.61, 0.25]}><boxGeometry args={[0.1, 0.03, 0.1]} />
          <Brilho cor={on ? (alerta > 0.3 && !ativo ? "#ff5a5a" : "#5fd0ff") : "#2a3a3a"} forca={on ? 2 : 0} /></mesh>;
      })}
      {ativo > 0 && <pointLight position={[0, 0.9, 0.8]} intensity={ativo * 4} distance={3} color="#5fd0ff" />}
    </group>
  );
};

const PedalMestre: React.FC<{ k: number }> = ({ k }) => {
  const ang = 0.42 * k;
  const curso = 0.5 * k;
  return (
    <group>
      {/* pedal pendurado no pivô */}
      <group position={PEDAL_PIVO} rotation={[0, 0, ang]}>
        <mesh position={[0, -0.85, 0]}><boxGeometry args={[0.1, 1.7, 0.1]} /><Metal cor="#9aa4b0" /></mesh>
        <mesh position={[0.08, -1.75, 0]}><boxGeometry args={[0.2, 0.55, 0.6]} /><meshStandardMaterial color="#2a2a33" roughness={0.6} emissive="#ff5a5a" emissiveIntensity={k * 0.6} /></mesh>
        <mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.1, 0.1, 0.3, 12]} /><Metal cor="#d0d6de" /></mesh>
      </group>
      {/* haste até o cilindro mestre */}
      <mesh position={[-2.55 + curso / 2, MESTRE_Y, 0]} rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.05, 0.05, 0.7 + curso, 10]} /><Metal cor="#d0d6de" /></mesh>
      {/* cilindro mestre de vidro com êmbolo e fluido */}
      <mesh position={[-1.3, MESTRE_Y, 0]} rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.3, 0.3, 1.6, 22, 1, true]} /><Vidro cor="#ffb0b0" op={0.22} /></mesh>
      <mesh position={[-1.3 + 0.4 + curso * 0.5, MESTRE_Y, 0]} rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.24, 0.24, 0.7 - curso * 0.5, 18]} /><Brilho cor="#c0262a" forca={0.6 + k} op={0.75} /></mesh>
      <mesh position={[-2.0 + curso, MESTRE_Y, 0]} rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.26, 0.26, 0.18, 18]} /><Metal cor="#c8d0da" /></mesh>
      {/* reservatório */}
      <mesh position={[-1.3, MESTRE_Y + 0.55, 0]}><boxGeometry args={[0.7, 0.5, 0.45]} /><Vidro cor="#ffd27a" op={0.3} /></mesh>
      <mesh position={[-1.3, MESTRE_Y + 0.45, 0]}><boxGeometry args={[0.62, 0.25, 0.38]} /><Brilho cor="#c0262a" forca={0.5} op={0.6} /></mesh>
    </group>
  );
};

/** Pista andando + marca de pneu e fumaça quando a roda trava. */
const Pista: React.FC<{ t: number; trava: number; tTrava: number }> = ({ t, trava, tTrava }) => {
  const off = (V_CARRO * t) % FAIXA;
  const contato = RODA[0];
  return (
    <group>
      <mesh position={[0, CHAO - 0.03, 0]} rotation={[-PI / 2, 0, 0]}><planeGeometry args={[30, 3.6]} /><meshStandardMaterial color="#1a1f2c" roughness={0.95} /></mesh>
      {Array.from({ length: 20 }, (_, i) => {
        const x = -14 + i * FAIXA - off;
        return <mesh key={i} position={[x, CHAO - 0.02, 1.4]} rotation={[-PI / 2, 0, 0]}><planeGeometry args={[0.7, 0.12]} /><meshBasicMaterial color="#e8e8e8" /></mesh>;
      })}
      {/* marca preta: começa no contato e vai ficando para trás */}
      {tTrava > 0 && (
        <mesh position={[contato - (V_CARRO * tTrava) / 2, CHAO - 0.015, 0]} rotation={[-PI / 2, 0, 0]}>
          <planeGeometry args={[V_CARRO * tTrava, 0.5]} /><meshBasicMaterial color="#05060a" transparent opacity={0.85} />
        </mesh>
      )}
      {trava > 0.3 && Array.from({ length: 12 }, (_, i) => {
        const s = ((t * 1.6 + i / 12) % 1);
        return <mesh key={i} position={[contato - s * 2.4, CHAO + 0.15 + s * 1.0, Math.sin(i * 2.3) * 0.5]} scale={0.6 + s * 2.2}>
          <sphereGeometry args={[0.14, 8, 6]} /><meshStandardMaterial color="#c8ccd6" transparent opacity={(1 - s) * 0.55 * trava} depthWrite={false} /></mesh>;
      })}
    </group>
  );
};

const Cena3D: React.FC<{ t: number; QS?: Q[] }> = ({ t, QS = QUADROS }) => {
  const c = camDe(t, QS);
  const pd = pedal(t) + 0.06 * absLigado(t) * pulsoABS(t); // pedal treme com o ABS
  const pr = pressao(t);
  const tr = travada(t);
  const ab = absLigado(t);
  const r = razaoRoda(t);
  const tTrava = t > 3.3 && t < 6.3 ? (t - 3.3) : t >= 6.3 && t < 7.3 ? 3 * (1 - (t - 6.3)) : 0;
  const faseFluido = 0.35 * Math.min(t, 2.6) + 0.12 * pr;
  const valvula = ab * (0.5 - 0.5 * pulsoABS(t));
  // sinal do sensor: corre na velocidade dos dentes passando
  const faseSinal = t * 0.9 * r;
  return (
    <>
      <Camera pos={c.pos} alvo={c.alvo} fov={c.fov} />
      <ambientLight intensity={0.5} />
      <hemisphereLight args={["#bfe0ff", "#1a2030", 0.7]} />
      <directionalLight position={[5, 10, 8]} intensity={2.4} />
      <directionalLight position={[-8, 4, -6]} intensity={1.4} color="#4fd8ff" />
      <directionalLight position={[8, 3, -6]} intensity={1.1} color="#ff5fa2" />
      <Pista t={t} trava={tr} tTrava={Math.max(0, tTrava)} />
      <Roda ang={angRoda(t)} trava={tr} pres={pr} />
      <Pinca pres={pr} />
      <Sensor alerta={tr} />
      <PedalMestre k={pd} />
      <Modulo t={t} ativo={ab} valvula={valvula} alerta={t > 4.2 && t < 6.3 ? 1 : 0} />
      <Cano curva={C_LINHA_A} />
      <Cano curva={C_LINHA_B} />
      <Cano curva={C_FIO} r={0.04} cor="#ffd23f" op={0.35} />
      <Fluxo curva={C_LINHA_A} fase={faseFluido} ativo={pd} cor="#ff3a3a" n={16} />
      <Fluxo curva={C_LINHA_B} fase={faseFluido} ativo={suave(lin(t, 1.0, 1.4)) * (1 - suave(lin(t, 11.4, 11.9)))} cor="#ff3a3a" n={16} />
      <Fluxo curva={C_FIO} fase={faseSinal} ativo={r > 0.08 ? 1 : 0} cor="#ffd23f" n={10} tam={0.06} />
      <gridHelper args={[30, 30, "#2a3a5a", "#1a2540"]} position={[0, CHAO - 0.06, 0]} />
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
  const by = Math.min(1340, Math.max(470, a.y + dy));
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

/** Velocímetros: carro x roda (mostra a roda travando). */
const Velocimetros: React.FC<{ t: number; op: number }> = ({ t, op }) => {
  const r = razaoRoda(t);
  const roda = Math.round(80 * r);
  const trava = roda < 8;
  const linha = (rot: string, v: number, cor: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 8 }}>
      <span style={{ width: 170, fontSize: 32, fontWeight: 800, color: "#cfe0ff" }}>{rot}</span>
      <div style={{ width: 260, height: 22, borderRadius: 11, background: "#ffffff22", overflow: "hidden" }}>
        <div style={{ width: `${(v / 80) * 100}%`, height: "100%", background: cor }} />
      </div>
      <span style={{ width: 180, fontSize: 34, fontWeight: 900, color: cor, textAlign: "right", whiteSpace: "nowrap" }}>{v} km/h</span>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 395, display: "flex", justifyContent: "center", opacity: op, fontFamily: FONTE }}>
      <div style={{ background: "#0b1020cc", border: "2px solid #7fd3ff55", borderRadius: 20, padding: "12px 22px" }}>
        {linha("🚗 CARRO", 80, "#7fd3ff")}
        {linha("🛞 RODA", roda, trava ? "#ff4a4a" : "#4dffa8")}
      </div>
    </div>
  );
};

type Et = { p: V3; txt: string; dx: number; dy: number; cor: string; a: number; b: number };
const etiquetasPadrao: Et[] = [
  { p: [PEDAL_PIVO[0] + 0.4, PEDAL_PIVO[1] - 1.8, 0.3], txt: "PEDAL 🦶", dx: 80, dy: 170, cor: "#ff8a8a", a: 0.7, b: 2.2 },
  { p: [-1.3, MESTRE_Y + 0.3, 0.3], txt: "CILINDRO MESTRE", dx: 40, dy: -150, cor: "#ff5a5a", a: 1.0, b: 2.3 },
  { p: [PINCA[0], PINCA[1] + 0.3, 0.4], txt: "PASTILHAS", dx: -140, dy: -170, cor: "#ff9a6a", a: 2.3, b: 2.95 },
  { p: [RODA[0], CHAO + 0.1, 0.3], txt: "TRAVOU! 😱", dx: -160, dy: 150, cor: "#ff4a4a", a: 3.5, b: 5.2 },
  { p: SENSOR, txt: "SENSOR", dx: 160, dy: 140, cor: "#ffd23f", a: 4.1, b: 5.9 },
  { p: [MODULO[0], MODULO[1] + 0.65, 0.2], txt: "MÓDULO ABS", dx: 60, dy: -170, cor: "#5fd0ff", a: 6.3, b: 8.8 },
  { p: [MODULO[0] + 0.45, MODULO[1] + 0.15, 0.4], txt: "VÁLVULA", dx: 160, dy: 140, cor: "#5fd0ff", a: 6.8, b: 8.8 },
  { p: [PINCA[0], PINCA[1] + 0.3, 0.4], txt: "APERTA · SOLTA · APERTA", dx: -60, dy: -230, cor: "#4dffa8", a: 9.3, b: 11.0 },
];

export const QuadroABS: React.FC<{ t: number; fala?: React.ReactNode; painel?: number; audio?: React.ReactNode; QS?: Q[];
  etiquetas?: Et[]; extra2D?: React.ReactNode }> =
  ({ t, fala, painel = 1, audio, QS = QUADROS, etiquetas = etiquetasPadrao, extra2D }) => {
    const { k, p } = etapa(t);
    const e = ETAPAS[k];
    const entra = suave(p / 0.12);
    const janela = (a: number, b: number) => suave((t - a) / 0.25) * (1 - suave((t - b) / 0.25));
    const rapido = k === 3 && p > 0.5;
    return (
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1c2a4a 0%, #0b1020 70%)" }}>
        <ThreeCanvas width={W} height={H} camera={{ fov: 46, position: LARGO.pos, near: 0.1, far: 200 }}>
          <Cena3D t={t} QS={QS} />
        </ThreeCanvas>

        {etiquetas.map((x, i) => <Etiqueta key={i} t={t} QS={QS} p={x.p} txt={x.txt} dx={x.dx} dy={x.dy} cor={x.cor} op={janela(x.a, x.b)} />)}
        <Velocimetros t={t} op={suave((t - 0.3) / 0.4) * (1 - suave((t - 11.6) / 0.3)) * painel} />

        <div style={{ position: "absolute", left: 40, right: 40, top: 110, textAlign: "center", fontFamily: FONTE, fontWeight: 900, lineHeight: 1.05 }}>
          <div style={{ fontSize: 66, color: "#ffffff" }}>COMO FUNCIONA O</div>
          <div style={{ fontSize: 110, color: "#ffd23f" }}>FREIO ABS</div>
          <div style={{ fontSize: 66, color: "#ffffff" }}>POR DENTRO? 🛑</div>
        </div>

        <div style={{ position: "absolute", left: 0, right: 0, top: 1330, bottom: 0, background: "linear-gradient(to bottom, #0b102000 0%, #0b1020d9 22%, #0b1020f2 100%)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1440, textAlign: "center", fontFamily: FONTE }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 22, transform: `scale(${0.8 + 0.2 * entra})`, opacity: entra * painel }}>
            <span style={{ width: 120, height: 120, borderRadius: 60, background: e.cor, color: "#0b1020", fontWeight: 900, fontSize: 80,
              display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{e.n}</span>
            <span style={{ fontWeight: 900, fontSize: e.nome.length > 9 ? 88 : 104, color: e.cor, textShadow: `0 0 40px ${e.cor}88` }}>{e.nome}</span>
          </div>
          <div style={{ marginTop: 18, fontWeight: 700, fontSize: 44, color: "#e6eeff", opacity: entra }}>
            {fala ?? (rapido ? "o ABS pulsa o freio até 15 vezes por segundo ⚡" : e.sub)}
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

export const ComoFuncionaABS: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <QuadroABS t={f / fps} audio={<Audio src={staticFile("sfx/abs.wav")} volume={0.6} />} />;
};

// ── versão narrada (~48 s, voz do canal, ElevenLabs v4) ───────────────────────────────────────────────
const PASTA_N = "videos/como-funciona-05-freio-abs-mxenl8g1/";
const VEL = 1.1, INI = 0.25, CAUDA = 0.6;
type Fala = { inicio: number; dur: number; audio: string; palavras: { w: string; t: number }[] };
const FALAS = (tlABS as unknown as { cenas: Fala[] }).cenas;
const SV = FALAS.map((c) => INI + c.inicio / VEL);
const ult = FALAS[FALAS.length - 1];
export const ABS_NARRADO_DUR = INI + (ult.inicio + ult.dur) / VEL + CAUDA;
const norm = (w: string) => w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
/** Momento (no vídeo) da n-ésima vez que a palavra é dita na fala i. */
const em = (i: number, w: string, n = 0) => SV[i] + (FALAS[i].palavras.filter((p) => norm(p.w) === w)[n]?.t ?? 0) / VEL;
const MAPA: [number, number][] = [
  [0, 0], [0.5, SV[1]], [0.6, em(1, "pisa")], [1.4, em(1, "fluido")], [1.6, SV[2]], [1.7, em(2, "aperta")], [2.2, em(2, "disco")],
  [3.0, SV[3]], [3.5, em(3, "trava")], [4.4, SV[4]], [5.4, SV[5]], [6.0, SV[6]],
  [6.3, em(6, "solta")], [6.456, em(6, "girar")], [6.769, em(6, "aperta")], [6.78, SV[7]],
  [7.081, em(7, "solta")], [7.394, em(7, "aperta", 1)], [7.706, em(7, "solta", 1)], [9.0, SV[8]], [12, ABS_NARRADO_DUR],
];
const MA = MAPA.map((m) => m[0]), MV = MAPA.map((m) => m[1]);
const mapa = (x: number, de: number[], para: number[]) => {
  let i = 0;
  while (i < de.length - 2 && x >= de[i + 1]) i++;
  return para[i] + (para[i + 1] - para[i]) * clamp((x - de[i]) / (de[i + 1] - de[i]));
};
const animDe = (tv: number) => mapa(tv, MV, MA);

const afasta = (q: Q, k: number): Q => ({ ...q, pos: q.pos.map((v, i) => q.alvo[i] + (v - q.alvo[i]) * k) as V3 });
const QUADROS_N: Q[] = ([
  LARGO,
  { t: 0.48, pos: [1.4, 3.3, 13.2], alvo: [-0.4, 1.6, 0] },
  { t: 0.62, pos: [0.4, 6.2, 9.4], alvo: [-2.0, 4.2, 0] },
  { t: 1.55, pos: [0.3, 6.0, 9.0], alvo: [-1.9, 4.1, 0] },
  { t: 1.75, pos: [3.8, 2.8, 9.2], alvo: [0.6, 0.5, 0] },
  { t: 2.95, pos: [3.6, 2.6, 8.8], alvo: [0.6, 0.5, 0] },
  { t: 3.3, pos: [4.6, 1.8, 10.2], alvo: [0.9, -0.2, 0] },
  { t: 4.35, pos: [4.4, 1.7, 9.8], alvo: [0.9, -0.2, 0] },
  { t: 4.6, pos: [4.4, 0.2, 8.0], alvo: [0.4, -1.0, 0] },
  { t: 5.35, pos: [4.2, 0.1, 7.6], alvo: [0.4, -1.0, 0] },
  { t: 5.55, pos: [3.4, 0.4, 5.8], alvo: [SENSOR[0], SENSOR[1] + 0.2, 0] },
  { t: 5.95, pos: [3.2, 0.4, 5.5], alvo: [SENSOR[0], SENSOR[1] + 0.2, 0] },
  { t: 6.25, pos: [1.6, 4.6, 8.6], alvo: [-1.6, 2.5, 0] },
  { t: 6.79, pos: [1.5, 4.5, 8.3], alvo: [-1.6, 2.5, 0] },
  { t: 7.1, pos: [2.6, 3.4, 11.8], alvo: [-0.4, 1.3, 0] },
  { t: 8.95, pos: [2.4, 3.3, 11.4], alvo: [-0.4, 1.3, 0] },
  { t: 9.3, pos: [0.4, 6.0, 9.0], alvo: [-2.3, 4.3, 0] },
  { t: 10.6, pos: [0.3, 5.9, 8.7], alvo: [-2.3, 4.3, 0] },
  { ...LARGO, t: 11.6 },
  { ...LARGO, t: 12 },
] as Q[]).map((q) => (q.t >= 3.2 && q.t <= 6.0 ? afasta(q, q.t >= 5.5 ? 1.5 : 1.3) : q));
const ETIQUETAS_N: Et[] = [
  { p: [PEDAL_PIVO[0] + 0.4, PEDAL_PIVO[1] - 1.8, 0.3], txt: "PEDAL 🦶", dx: 80, dy: 170, cor: "#ff8a8a", a: 0.6, b: 1.6 },
  { p: [-1.3, MESTRE_Y + 0.3, 0.3], txt: "CILINDRO MESTRE", dx: 40, dy: -150, cor: "#ff5a5a", a: 0.9, b: 1.6 },
  { p: [-0.2, 4.1, 0], txt: "FLUIDO DE FREIO", dx: 60, dy: 160, cor: "#ff3a3a", a: 1.3, b: 1.7 },
  { p: [PINCA[0], PINCA[1] + 0.3, 0.4], txt: "PASTILHAS", dx: -140, dy: -170, cor: "#ff9a6a", a: 1.75, b: 3.0 },
  { p: [RODA[0] + 0.5, RODA[1] - 0.6, 0.1], txt: "DISCO", dx: 160, dy: 160, cor: "#c8d0da", a: 2.1, b: 3.0 },
  { p: [RODA[0], CHAO + 0.1, 0.3], txt: "TRAVOU! 😱", dx: -160, dy: 150, cor: "#ff4a4a", a: 3.5, b: 5.4 },
  { p: [RODA[0] - 1.5, CHAO + 0.05, 0], txt: "ARRASTANDO 💨", dx: -40, dy: -200, cor: "#ffb020", a: 4.5, b: 5.4 },
  { p: SENSOR, txt: "SENSOR", dx: 160, dy: 160, cor: "#ffd23f", a: 5.45, b: 6.0 },
  { p: [RODA[0] + 0.39, RODA[1] - 0.39, 0.2], txt: "DENTINHOS", dx: 150, dy: -170, cor: "#e8b84a", a: 5.6, b: 6.0 },
  { p: [MODULO[0], MODULO[1] + 0.65, 0.2], txt: "MÓDULO ABS", dx: 60, dy: -170, cor: "#5fd0ff", a: 6.05, b: 6.85 },
  { p: [MODULO[0] + 0.45, MODULO[1] + 0.15, 0.4], txt: "VÁLVULA", dx: 160, dy: 140, cor: "#5fd0ff", a: 6.15, b: 6.85 },
  { p: [PINCA[0], PINCA[1] + 0.3, 0.4], txt: "APERTA · SOLTA · APERTA", dx: -60, dy: -230, cor: "#4dffa8", a: 7.0, b: 9.0 },
  { p: [PEDAL_PIVO[0] + 0.4, PEDAL_PIVO[1] - 1.8, 0.3], txt: "TREMEDEIRA = ABS ✅", dx: 80, dy: 170, cor: "#4dffa8", a: 9.35, b: 10.7 },
];

const PEDACOS = FALAS.map((c, i) => {
  const ws = c.palavras.map((p) => ({ w: p.w, t: SV[i] + p.t / VEL }));
  const troca: Record<string, string> = { oitenta: "80", quinze: "15" };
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

export const ComoFuncionaABSNarrado: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tv = f / fps;
  const fr = (x: number) => Math.max(0, Math.round(x * fps));
  return (
    <QuadroABS t={animDe(tv)} QS={QUADROS_N} etiquetas={ETIQUETAS_N}
      fala={<LegendaFala tv={tv} />} painel={suave((tv - SV[1] + 0.1) / 0.3)}
      audio={<>
        {FALAS.map((c, i) => (
          <Sequence key={i} from={fr(SV[i])} layout="none"><Audio src={staticFile(PASTA_N + c.audio)} playbackRate={VEL} /></Sequence>
        ))}
        <Audio src={staticFile("sfx/abs-narrado.wav")} volume={0.3} />
      </>} />
  );
};

import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { Camera } from "../imaginaso/Bloco3D";

// Identidade do canal COMO FUNCIONA: logo (800x800) e banner do YouTube (2560x1440, área segura 1546x423 no centro).
// Mesmo estilo dos vídeos: fundo azul-noite, engrenagens de metal, peças de vidro com contorno azul, amarelo #ffd23f.

const PI = Math.PI;
type V3 = [number, number, number];
const FONTE = "Poppins";

/** Engrenagem de dentes retos no plano XY (eixo Z). Dente 0 no ângulo 0. */
const geoEngrenagem = (r: number, n: number, larg: number, furo = 0.2) => {
  const s = new THREE.Shape(), ext = Math.min(0.12, r * 0.09);
  const pts: [number, number][] = [];
  for (let j = 0; j < n; j++) {
    for (const [f, rr] of [[-0.18, r + ext], [0.18, r + ext], [0.32, r - ext], [0.68, r - ext]] as [number, number][]) {
      const a = ((j + f) / n) * 2 * PI;
      pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
    }
  }
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  const h = new THREE.Path(); h.absarc(0, 0, furo, 0, 2 * PI, true); s.holes.push(h);
  const g = new THREE.ExtrudeGeometry(s, { depth: larg, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 8 });
  g.translate(0, 0, -larg / 2);
  return g;
};

/** Engrenagem: metal (cor) ou vidro raio-X (contorno azul). */
const Engrenagem: React.FC<{ pos: V3; r: number; n: number; ang?: number; cor?: string; vidro?: boolean; larg?: number; brilho?: number; furos?: boolean }> =
  ({ pos, r, n, ang = 0, cor = "#c8d0da", vidro = false, larg = 0.4, brilho = 0, furos = true }) => {
    const geo = useMemo(() => geoEngrenagem(r, n, larg, r * 0.22), [r, n, larg]);
    const arestas = useMemo(() => new THREE.EdgesGeometry(geo, 25), [geo]);
    return (
      <group position={pos} rotation={[0, 0, ang]}>
        <mesh geometry={geo}>
          {vidro
            ? <meshPhysicalMaterial color="#9fd8ff" transparent opacity={0.14} roughness={0.08} clearcoat={1} depthWrite={false} side={THREE.DoubleSide} />
            : <meshStandardMaterial color={cor} metalness={0.85} roughness={0.28} emissive={cor} emissiveIntensity={brilho} />}
        </mesh>
        {vidro && <lineSegments geometry={arestas}><lineBasicMaterial color="#7fd3ff" transparent opacity={0.75} /></lineSegments>}
        {furos && r > 0.8 && Array.from({ length: 6 }, (_, i) => {
          const a = (i / 6) * 2 * PI, rr = r * 0.58;
          return <mesh key={i} position={[Math.cos(a) * rr, Math.sin(a) * rr, 0]} rotation={[PI / 2, 0, 0]}>
            <cylinderGeometry args={[r * 0.15, r * 0.15, larg + 0.06, 18]} /><meshStandardMaterial color="#0b1020" /></mesh>;
        })}
        {/* cubo central */}
        <mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[r * 0.3, r * 0.3, larg + 0.12, 24]} /><meshStandardMaterial color={vidro ? "#2a3a5a" : "#5a6270"} metalness={0.8} roughness={0.3} /></mesh>
      </group>
    );
  };

const Luzes: React.FC = () => (
  <>
    <ambientLight intensity={0.55} />
    <hemisphereLight args={["#bfe0ff", "#1a2030", 0.8]} />
    <directionalLight position={[5, 8, 10]} intensity={2.6} />
    <directionalLight position={[-8, 4, 4]} intensity={1.5} color="#4fd8ff" />
    <directionalLight position={[8, -3, 4]} intensity={1.2} color="#ff5fa2" />
  </>
);

/** Fagulhas de energia (bolinhas brilhando) em volta. */
const Fagulhas: React.FC<{ pts: V3[]; cor: string; tam?: number }> = ({ pts, cor, tam = 0.09 }) => (
  <>{pts.map((p, i) => <mesh key={i} position={p}><sphereGeometry args={[tam, 10, 8]} /><meshStandardMaterial color={cor} emissive={cor} emissiveIntensity={2.4} /></mesh>)}</>
);

// ── LOGO 800x800 ─────────────────────────────────────────────────────────
// Engrenagem grande de vidro (raio-X) com uma engrenagem amarela de metal dentro, encaixada numa laranja menor.
export const ComoFuncionaLogo: React.FC = () => {
  const arco = Array.from({ length: 9 }, (_, i): V3 => {
    const a = 0.5 + i * 0.25;
    return [Math.cos(a) * 3.15, Math.sin(a) * 3.15, 0.4];
  });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #1f3460 0%, #0b1020 72%)" }}>
      <ThreeCanvas width={800} height={800} camera={{ fov: 40, position: [0, 0, 10], near: 0.1, far: 100 }}>
        <Camera pos={[0.6, 0.5, 10]} alvo={[0, 0, 0]} fov={40} />
        <Luzes />
        <Engrenagem pos={[0, 0, -0.6]} r={2.85} n={22} vidro larg={0.5} furos={false} ang={0.07} />
        <Engrenagem pos={[-0.38, 0.32, 0.2]} r={1.45} n={14} cor="#ffd23f" brilho={0.18} ang={0.1} />
        <Engrenagem pos={[1.27, -1.14, 0.2]} r={0.82} n={8} cor="#ff9a3c" brilho={0.15} ang={PI / 8 + 0.3} />
        <Fagulhas pts={arco} cor="#7fd3ff" tam={0.08} />
        <pointLight position={[0, 0, 3]} intensity={8} distance={8} color="#ffd23f" />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

// ── BANNER 2560x1440 ─────────────────────────────────────────────────────
// Texto na área segura (1546x423, centro). Engrenagens e peças nas laterais (aparecem no PC e na TV).
export const ComoFuncionaBanner: React.FC = () => {
  const fluxo = (x0: number, y0: number, x1: number, y1: number, n: number): V3[] =>
    Array.from({ length: n }, (_, i) => [x0 + ((x1 - x0) * i) / (n - 1), y0 + ((y1 - y0) * i) / (n - 1) + Math.sin(i * 1.3) * 0.08, 0.6]);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, #1f3460 0%, #0b1020 70%)" }}>
      <ThreeCanvas width={2560} height={1440} camera={{ fov: 40, position: [0, 0, 22], near: 0.1, far: 200 }}>
        <Camera pos={[0, 0.4, 22]} alvo={[0, 0, 0]} fov={40} />
        <Luzes />
        {/* esquerda: trem de engrenagens */}
        <Engrenagem pos={[-12.2, 2.2, -1]} r={3.2} n={24} vidro larg={0.6} furos={false} />
        <Engrenagem pos={[-12.2, 2.2, 0]} r={1.8} n={14} cor="#ffd23f" brilho={0.15} ang={0.12} />
        <Engrenagem pos={[-9.89, 0.45, 0]} r={1.08} n={8} cor="#ff9a3c" brilho={0.12} ang={0.35} />
        <Engrenagem pos={[-13.6, -3.6, 0]} r={1.9} n={15} cor="#9fb4c8" ang={0.2} />
        <Fagulhas pts={fluxo(-15.5, -1.0, -9.6, -2.6, 9)} cor="#ff6a2a" />
        {/* direita */}
        <Engrenagem pos={[13.6, -1.6, -1]} r={3.4} n={26} vidro larg={0.6} furos={false} ang={0.1} />
        <Engrenagem pos={[13.6, -1.6, 0]} r={2.1} n={16} cor="#c8d0da" ang={0.05} />
        <Engrenagem pos={[11.36, 0.94, 0]} r={1.25} n={10} cor="#ffd23f" brilho={0.15} ang={0.4} />
        <Engrenagem pos={[15.6, 3.7, 0]} r={1.3} n={10} cor="#ff9a3c" brilho={0.12} ang={0.1} />
        <Fagulhas pts={fluxo(10.6, -4.6, 17.2, -3.2, 9)} cor="#5fd0ff" />
        <pointLight position={[-12, 2, 4]} intensity={10} distance={10} color="#ffd23f" />
        <pointLight position={[13.6, -1.2, 4]} intensity={8} distance={10} color="#7fd3ff" />
        <gridHelper args={[80, 60, "#2a3a5a", "#16203a"]} position={[0, -7.2, 0]} />
      </ThreeCanvas>

      {/* área segura: 1546x423 centralizada (top 508) */}
      <div style={{ position: "absolute", left: 507, width: 1546, top: 508, height: 423, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", fontFamily: FONTE, textAlign: "center" }}>
        <div style={{ fontWeight: 900, fontSize: 168, lineHeight: 1, letterSpacing: 2, whiteSpace: "nowrap", textShadow: "0 8px 40px #000a" }}>
          <span style={{ color: "#ffffff" }}>COMO </span><span style={{ color: "#ffd23f", textShadow: "0 0 50px #ffd23f66" }}>FUNCIONA</span>
        </div>
        <div style={{ marginTop: 18, fontWeight: 800, fontSize: 58, color: "#7fd3ff", letterSpacing: 1 }}>
          como TUDO funciona por dentro, em 3D raio-X 🔍
        </div>
      </div>
    </AbsoluteFill>
  );
};

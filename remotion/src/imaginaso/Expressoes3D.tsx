import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useT } from "./Bloco";
import { Boneco3D, Camera, type Expr, VIVO, closeRosto, exprSeq } from "./Bloco3D";
import { Chave3D } from "./Camada2D";

// Folha de referência das expressões do Boneco3D (não é vídeo do canal).
// Quadros 0–89: grade com todas as expressões. Quadros 90+: close no rosto com exprSeq (ritmo de abertura).

const TODAS: [Expr, "mae" | "filho" | "pai" | "avo"][] = [
  ["feliz", "filho"], ["brava", "mae"], ["medo", "filho"], ["sono", "pai"],
  ["choque", "filho"], ["maniaca", "mae"], ["furiosa", "mae"], ["chorando", "filho"],
  ["tonta", "pai"], ["estrabica", "filho"], ["desconfiada", "avo"], ["apaixonada", "mae"], ["orgulhosa", "filho"],
];
const ROTULO: React.CSSProperties = { position: "absolute", fontFamily: "Poppins", fontWeight: 900, fontSize: 34, color: "#fff",
  WebkitTextStroke: "8px #1b1530", paintOrder: "stroke fill", transform: "translateX(-50%)" };

export const EXPRESSOES_DUR = 6;

export const ImaginaSoExpressoes3D: React.FC = () => {
  const { t } = useT();
  const grade = t < 3;
  const COLS = 3;
  const pos = (i: number): [number, number, number] => [((i % COLS) - 1) * 1.6, -Math.floor(i / COLS) * 1.55, 0];
  const e = exprSeq(t - 3, [[0, "furiosa"], [0.7, "choque"], [1.4, "maniaca"], [2.1, "estrabica"]]);
  const cam = closeRosto([0, 0, 0]);
  return (
    <AbsoluteFill style={{ background: VIVO.ceu }}>
      <ThreeCanvas width={1080} height={1920} flat camera={{ fov: 50, position: [0, 0, 10], near: 0.1, far: 200 }}>
        <ambientLight intensity={VIVO.luz.ambiente} />
        <directionalLight position={[3, 6, 10]} intensity={VIVO.luz.sol} />
        {grade ? (
          <>
            <Camera pos={[0, -1.25, 11.5]} alvo={[0, -1.25, 0]} />
            {TODAS.map(([ex, tipo], i) => (
              <Boneco3D key={ex} tipo={tipo} expr={ex} pos={[pos(i)[0], pos(i)[1] - 2.5 + 1.0, 0]} esc={1}
                lagrimas={ex === "chorando" ? 0.8 : 0} suor={ex === "choque" ? 1 : 0} bochecha={ex === "apaixonada" ? 0.8 : 0} />
            ))}
          </>
        ) : (
          <>
            <Camera {...cam} />
            <Boneco3D tipo="mae" expr={e} coroa suor={e === "choque" ? 1 : 0} />
          </>
        )}
      </ThreeCanvas>
      {grade && TODAS.map(([ex], i) => {
        // posição aproximada do rótulo abaixo de cada cabeça
        const x = 540 + ((i % COLS) - 1) * 300;
        const y = 610 + Math.floor(i / COLS) * 292;
        return <div key={ex} style={{ ...ROTULO, left: x, top: y }}>{ex}</div>;
      })}
      {!grade && <Chave3D chaves={[{ t: 3, txt: "SUA MÃE", cor: "#ff5fa2" }, { t: 4.4, txt: "10 SEGUNDOS", cor: "#ffd23f" }]} y={1250} />}
    </AbsoluteFill>
  );
};

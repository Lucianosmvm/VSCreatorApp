import React from "react";
import * as THREE from "three";
import { C3, Caixa } from "./Bloco3D";

/** Kit de invenções domésticas do #07; extensões reutilizáveis do estilo bloco. */
export const Lapis3D: React.FC<{pos?: V3;rot?: V3;esc?:number}> = ({pos=[0,0,0],rot=[0,0,0],esc=1}) => <group position={pos} rotation={rot} scale={esc}>
 <Caixa s={[.08,.6,.08]} cor={C3.amarelo} contorno={.012}/><Caixa p={[0,-.34,0]} s={[.05,.09,.05]} cor={C3.linha} contorno={0}/><Caixa p={[0,.32,0]} s={[.09,.09,.09]} cor={C3.rosa} contorno={.01}/>
</group>;
export const Bandeja3D:React.FC<{pos?:V3;rot?:V3;esc?:number;carne?:boolean}>=({pos=[0,0,0],rot=[0,0,0],esc=1,carne=false})=><group position={pos} rotation={rot} scale={esc}>
 <Caixa s={[2.2,.09,1.3]} cor="#b5c6ce" contorno={.035}/>{[-1,1].map(l=><Caixa key={l} p={[l*1.05,.1,0]} s={[.08,.16,1.3]} cor="#dae7ea" contorno={.02}/>)}
 {carne&&<Espeto3D pos={[0,.23,0]} rot={[0,0,Math.PI/2]} esc={.65}/>}
</group>;
export const Esfregao3D:React.FC<{pos?:V3;rot?:V3;esc?:number}>=({pos=[0,0,0],rot=[0,0,0],esc=1})=><group position={pos} rotation={rot} scale={esc}>
 <Caixa p={[0,1.2,0]} s={[.08,2.4,.08]} cor="#c69158" contorno={.015}/><Caixa p={[0,.08,0]} s={[1,.12,.5]} cor="#8cd5df" contorno={.025}/>{[-2,-1,0,1,2].map(i=><Caixa key={i} p={[i*.17,.03,.15]} s={[.1,.1,.5]} cor="#d4f4ee" contorno={0}/>)}
</group>;
export const Balde3D:React.FC<{pos?:V3;esc?:number}>=({pos=[0,0,0],esc=1})=><group position={pos} scale={esc}>
 <Caixa p={[0,.35,0]} s={[.75,.7,.75]} cor="#3f8cff" contorno={.035}/><Caixa p={[0,.71,0]} s={[.65,.02,.65]} cor="#7bddf0" contorno={0}/>{[-1,1].map(l=><Caixa key={l} p={[l*.4,.65,0]} s={[.05,.4,.05]} cor="#bdcbd4" contorno={.015}/>)}<Caixa p={[0,.87,0]} s={[.8,.04,.05]} cor="#bdcbd4" contorno={.015}/>
</group>;
export const Mesa3D: React.FC<{pos?:V3;esc?:number;quebra?:number}> = ({pos=[0,0,0],esc=1,quebra=0}) => <group position={pos} scale={esc}>
 {quebra===0?<Caixa p={[0,1.22,0]} s={[2.6,.16,1.7]} cor="#d49b61"/>:[-1,1].map(l=><group key={l} position={[l*(.65+quebra*.5),1.22-quebra*.9,0]} rotation={[0,0,-l*quebra*.6]}><Caixa s={[1.28,.16,1.7]} cor="#d49b61"/></group>)}{[-1,1].flatMap(x=>[-1,1].map(z=><Caixa key={`${x}${z}`} p={[x*(1+quebra*.5), .58-quebra*.3,z*.55]} rot={[z*quebra*.6,0,-x*quebra*.5]} s={[.15,1.16,.15]} cor="#906039" contorno={.025}/>))}
</group>;

/** Roupa com o corpo invisível; sem cabeça, pele ou mãos. Mesmo uniforme do filho. */
export const UniformeVazio3D:React.FC<{t:number;pos?:V3;rotY?:number;cor?:string;calca?:string;correndo?:boolean}>=({t,pos=[0,0,0],rotY=0,cor=C3.azul,calca=C3.azulEsc,correndo=false})=><group position={pos} rotation={[0,rotY,0]}>
 <Caixa p={[0,1.42,0]} s={[1.12,1.05,.6]} cor={cor}/>
 <Caixa p={[0,1.96,0]} s={[.4,.025,.36]} cor={C3.linha} contorno={0}/>
 {[-1,1].map(l=><React.Fragment key={l}><group position={[l*.8,1.88,0]} rotation={[correndo?Math.sin(t*18)*l*.7:-.2,0,l*.2]}><Caixa p={[0,-.22,0]} s={[.42,.47,.58]} cor={cor}/><Caixa p={[0,-.47,0]} s={[.31,.02,.4]} cor={C3.linha} contorno={0}/></group><group position={[l*.28,.9,0]} rotation={[correndo?Math.sin(t*18)*l*.65:0,0,0]}><Caixa p={[0,-.45,0]} s={[.48,.9,.52]} cor={calca}/></group></React.Fragment>)}
 <Caixa p={[0,3.12,0]} s={[1.4,.17,1.1]} cor={cor}/><Caixa p={[0,3.04,.66]} s={[1.35,.1,.6]} cor={cor}/>
</group>;

export const Pote3D:React.FC<{pos?:V3;esc?:number;tampa?:number}>=({pos=[0,0,0],esc=1,tampa=0})=><group position={pos} scale={esc}>
 <Caixa p={[0,.32,0]} s={[.65,.64,.65]} cor='#a8dfe9' opacidade={.45} contorno={.025}/><Caixa p={[0,.3,0]} s={[.5,.45,.5]} cor='#79472b' contorno={.015}/><Caixa p={[0,.3,.34]} s={[.43,.26,.02]} cor='#fff0c5' contorno={.012}/>
 <group position={[tampa*4.5,.69+tampa*5.5,0]} rotation={[tampa*3,0,tampa*2]}><Caixa s={[.75,.14,.75]} cor={C3.vermelho} contorno={.025}/></group>
</group>;

/** Vaso vazio, tampa levantada; usado como destino errado do teletransporte. */
export const VasoSanitario3D:React.FC<{pos?:V3;esc?:number}>=({pos=[0,0,0],esc=1})=><group position={pos} scale={esc}>
 <Caixa p={[0,.25,0]} s={[.75,.5,1]} cor='#f8f9ff'/><Caixa p={[0,.65,.1]} s={[1.2,.3,1.6]} cor='#ffffff'/><Caixa p={[0,.82,.22]} s={[.83,.02,1]} cor='#39465b' contorno={.02}/><Caixa p={[0,.83,.22]} s={[.6,.03,.72]} cor='#79caed' contorno={0}/>
 <Caixa p={[0,1.15,-.66]} s={[1.25,1.1,.35]} cor='#ffffff'/><Caixa p={[0,1.73,-.66]} s={[.22,.06,.15]} cor='#bbcbd7' contorno={.015}/><Caixa p={[0,1.4,-.42]} s={[1.03,1.05,.08]} cor='#ecf6ff' contorno={.025}/>
</group>;
export const Caderno3D: React.FC<{pos?:V3;rot?:V3;esc?:number;escrita?:number;notaDez?:boolean}> = ({pos=[0,0,0],rot=[0,0,0],esc=1,escrita=0,notaDez=false}) => <group position={pos} rotation={rot} scale={esc}>
 <Caixa s={[1.1,.08,1.3]} cor={C3.azul} contorno={.018}/><Caixa p={[0,.05,0]} s={[1,.025,1.2]} cor="#fffaf0" contorno={0}/>
 {Array.from({length:6},(_,i)=><group key={i}><Caixa p={[0,.066,-.48+i*.18]} s={[.8,.005,.012]} cor="#b5d4ec" contorno={0}/>{escrita>i/6&&<Caixa p={[-.37+Math.min(1,(escrita-i/6)*6)*.32,.076,-.49+i*.18]} s={[Math.max(.01,Math.min(1,(escrita-i/6)*6)*.64),.009,.024]} cor="#3f496a" contorno={0}/>}</group>)}
 {notaDez&&<group position={[0,.085,-.2]}><Caixa p={[-.22,0,0]} s={[.07,.015,.36]} cor={C3.vermelho} contorno={0}/>{[-1,1].map(l=><React.Fragment key={l}><Caixa p={[.13+l*.11,0,0]} s={[.06,.015,.36]} cor={C3.vermelho} contorno={0}/><Caixa p={[.13,0,l*.15]} s={[.27,.015,.06]} cor={C3.vermelho} contorno={0}/></React.Fragment>)}</group>}
</group>;
export const Spray3D: React.FC<{pos?:V3;rot?:V3;esc?:number;t:number;ativo?:boolean}> = ({pos=[0,0,0],rot=[0,0,0],esc=1,t,ativo=false}) => <group position={pos} rotation={rot} scale={esc}>
 <Caixa s={[.35,.65,.35]} cor="#bd77ec" contorno={.025}/><Caixa p={[0,.42,0]} s={[.16,.2,.16]} cor="#ffffff" contorno={.015}/><Caixa p={[-.14,.49,0]} s={[.24,.08,.12]} cor={C3.amarelo} contorno={.01}/>
 {ativo&&Array.from({length:12},(_,i)=>{const p=(t*2+i/12)%1;return <Caixa key={i} p={[-.28-p*1.8,.45+Math.sin(i*3)*p*.25,Math.cos(i*7)*p*.3]} s={[.04+p*.06,.04+p*.06,.04+p*.06]} cor="#ffd9aa" opacidade={1-p} contorno={0}/>;})}
</group>;
export const Botao3D: React.FC<{pos?:V3;rot?:V3;esc?:number;apertado?:boolean}> = ({pos=[0,0,0],rot=[0,0,0],esc=1,apertado=false}) => <group position={pos} rotation={rot} scale={esc}>
 <Caixa s={[.6,.16,.65]} cor="#555560" contorno={.03}/><Caixa p={[0,apertado?.11:.21,0]} s={[.4,.14,.4]} cor={C3.vermelho} brilho={apertado?C3.vermelho:undefined} forca={.3} contorno={.02}/>
</group>;
export const Mochila3D: React.FC<{pos?:V3;esc?:number}> = ({pos=[0,0,0],esc=1}) => <group position={pos} scale={esc}>
 <Caixa s={[.85,1.0,.42]} cor={C3.vermelho} contorno={.035}/><Caixa p={[0,-.18,.25]} s={[.65,.4,.14]} cor="#cf3349" contorno={.02}/><Caixa p={[0,.58,0]} s={[.34,.13,.15]} cor={C3.amarelo} contorno={.015}/>
 {[-1,1].map(l=><Caixa key={l} p={[l*.29,.06,.86]} s={[.13,.8,.08]} cor={C3.vermelho} contorno={.015}/>)}
</group>;
export const Tradutor3D:React.FC<{pos?:V3;esc?:number;ativo?:boolean}>=({pos=[0,0,0],esc=1,ativo=false})=><group position={pos} scale={esc}>
 <Caixa s={[1.35,.85,.32]} cor="#f7cb57" contorno={.05}/><Caixa p={[0,.04,.18]} s={[1.1,.51,.05]} cor={ativo?'#e05662':'#7fcbe5'} brilho={ativo?'#e05662':'#7fcbe5'} forca={.2} contorno={.015}/><Caixa p={[.53,-.3,.2]} s={[.12,.09,.06]} cor={C3.linha} contorno={0}/><Caixa p={[-.5,.65,0]} s={[.05,.55,.05]} cor="#555560" contorno={.01}/>
</group>;
export const FoguetePapelao3D:React.FC<{pos?:V3;rot?:V3;esc?:number;t:number;motor?:boolean}>=({pos=[0,0,0],rot=[0,0,0],esc=1,t,motor=false})=><group position={pos} rotation={rot} scale={esc}>
 <Caixa p={[0,1.3,0]} s={[1.9,2.6,1.7]} cor="#b9824e" contorno={.06}/><Caixa p={[0,1.3,.87]} s={[.12,2.6,.025]} cor="#dfba79" contorno={0}/><Caixa p={[0,.7,.88]} s={[1.9,.12,.03]} cor="#dfba79" contorno={0}/>
 <Caixa p={[0,3,0]} s={[1.55,.5,1.4]} rot={[0,0,0]} cor="#d89b60"/><Caixa p={[0,3.42,0]} s={[.9,.36,.85]} cor="#dfae78"/><Caixa p={[0,3.72,0]} s={[.32,.23,.3]} cor="#e8bf88" contorno={.025}/>
 <Caixa p={[0,2.05,.88]} s={[1.2,.85,.04]} cor="#b7e5ff" contorno={.04}/><Caixa p={[0,2.05,.93]} s={[.12,.85,.03]} cor="#dfba79" contorno={0}/>
 {[-1,1].map(l=><Caixa key={l} p={[l*1.12,.42,0]} s={[.5,.9,1]} rot={[0,0,-l*.18]} cor="#ca7942"/>)}
 {motor&&<><Caixa p={[0,-.35,0]} s={[1.1,.7+Math.sin(t*40)*.15,1.1]} cor={C3.amarelo} brilho={C3.amarelo} contorno={.035}/><Caixa p={[0,-.94,0]} s={[.6,.6,.6]} cor="#ff7b3e" brilho="#ff7b3e" contorno={.03}/></>}
</group>;

// Objetos 3D extras do Imagina Só (#02 em diante). Paleta C3, contorno pela Caixa, sem marcas.
type V3 = [number, number, number];

/** Peças do cotidiano reutilizáveis do EP16. */
export const Cama3D:React.FC<{pos?:V3;esc?:number}>=({pos=[0,0,0],esc=1})=><group position={pos} scale={esc}>
 <Caixa p={[0,.42,0]} s={[2.8,.5,4.4]} cor='#99683e'/><Caixa p={[0,.82,0]} s={[2.7,.3,4.1]} cor='#f8f0db'/><Caixa p={[0,1.02,.65]} s={[2.75,.16,2.6]} cor='#468ce0'/><Caixa p={[0,1.08,-1.35]} s={[2,.18,1]} cor='#ffffff'/><Caixa p={[0,1.3,-2.25]} s={[2.9,1.3,.18]} cor='#99683e'/>
</group>;
export const Tenis3D:React.FC<{pos?:V3;rotY?:number}>=({pos=[0,0,0],rotY=0})=><group position={pos} rotation={[0,rotY,0]}>
 <Caixa p={[0,.12,.13]} s={[.56,.22,.95]} cor='#e8f1ff' contorno={.025}/><Caixa p={[0,.3,0]} s={[.5,.22,.6]} cor='#3f8cff' contorno={.025}/>{[-1,0,1].map(z=><Caixa key={z} p={[0,.42,z*.13]} s={[.28,.025,.05]} cor='#fffaf0' contorno={0}/>)}
</group>;
export const PecaBrinquedo3D:React.FC<{pos?:V3;esc?:number}>=({pos=[0,0,0],esc=1})=><group position={pos} scale={esc}>
 <Caixa p={[0,.12,0]} s={[.75,.24,.46]} cor='#e84b63' contorno={.025}/>{[-1,1].map(l=><Caixa key={l} p={[l*.2,.3,0]} s={[.18,.13,.2]} cor='#ff6a7b' contorno={.012}/>)}
</group>;
export const Bola3D:React.FC<{pos?:V3;rot?:V3;esc?:number}>=({pos=[0,0,0],rot=[0,0,0],esc=1})=><group position={pos} rotation={rot} scale={esc}>
 <mesh castShadow><sphereGeometry args={[.42,12,8]}/><meshToonMaterial color='#fff8e9'/></mesh><mesh><sphereGeometry args={[.46,12,8]}/><meshBasicMaterial color={C3.linha} side={THREE.BackSide}/></mesh>
 {[0,1,2,3].map(i=><group key={i} rotation={[0,i*Math.PI/2,0]}><Caixa p={[0,0,.405]} s={[.2,.23,.03]} cor={C3.linha} contorno={0}/></group>)}<Caixa p={[0,.405,0]} s={[.2,.03,.2]} cor={C3.linha} contorno={0}/>
</group>;
export const Respingo3D:React.FC<{t:number;t0:number;pos:V3;cor?:string}>=({t,t0,pos,cor='#ffae39'})=>{const d=t-t0;if(d<0||d>1)return null;return <group position={pos}>{Array.from({length:16},(_,i)=>{const a=i*2.4;return <Caixa key={i} p={[Math.cos(a)*d*1.7,.2+Math.sin(a)*d*1.6-d*d*2,.2+Math.sin(i*7)*d*.6]} s={[.12,.16,.12]} cor={cor} contorno={.012}/>;})}</group>;};

/** Trono de blocos vermelho e dourado (frente para +z). */
export const Trono3D: React.FC<{ pos?: V3; rotY?: number; esc?: number }> = ({ pos = [0, 0, 0], rotY = 0, esc = 1 }) => (
  <group position={pos} rotation={[0, rotY, 0]} scale={esc}>
    <Caixa p={[0, 0.5, 0]} s={[2.0, 1.0, 1.6]} cor="#c0392b" contorno={0.06} />
    <Caixa p={[0, 1.04, 0.1]} s={[1.7, 0.1, 1.3]} cor="#e74c3c" contorno={0.03} />
    <Caixa p={[0, 2.4, -0.7]} s={[2.0, 2.8, 0.3]} cor="#c0392b" contorno={0.06} />
    {[-1, 0, 1].map((x) => <Caixa key={x} p={[x * 0.75, 4.0, -0.7]} s={[0.4, 0.5, 0.3]} cor={C3.amarelo} brilho="#ffb000" forca={0.3} contorno={0.04} />)}
    {[-1, 1].map((l) => <Caixa key={l} p={[l * 1.05, 1.3, 0]} s={[0.3, 0.6, 1.6]} cor={C3.amarelo} contorno={0.05} />)}
  </group>
);

/** Relógio de parede gigante; `h` em horas decimais (22 = 10 em ponto). */
export const Relogio3D: React.FC<{ pos?: V3; esc?: number; h: number }> = ({ pos = [0, 0, 0], esc = 1, h }) => {
  const ah = -((h % 12) / 12) * Math.PI * 2;
  const am = -(h % 1) * Math.PI * 2;
  return (
    <group position={pos} scale={esc}>
      <Caixa s={[3, 3, 0.4]} cor="#ffffff" contorno={0.12} />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <Caixa key={i} p={[Math.sin(a) * 1.2, Math.cos(a) * 1.2, 0.22]} s={[0.14, 0.24, 0.04]} rot={[0, 0, -a]} cor={C3.linha} contorno={0} />;
      })}
      <group position={[0, 0, 0.26]} rotation={[0, 0, ah]}><Caixa p={[0, 0.4, 0]} s={[0.16, 0.8, 0.05]} cor={C3.linha} contorno={0} /></group>
      <group position={[0, 0, 0.3]} rotation={[0, 0, am]}><Caixa p={[0, 0.55, 0]} s={[0.1, 1.1, 0.05]} cor={C3.vermelho} contorno={0} /></group>
      <Caixa p={[0, 0, 0.32]} s={[0.2, 0.2, 0.05]} cor={C3.linha} contorno={0} />
    </group>
  );
};

/** Prato com brócolis; `resto` 0..1 (quanto ainda falta comer). */
export const Brocolis3D: React.FC<{ pos?: V3; esc?: number; resto?: number; chocolate?: boolean }> = ({ pos = [0, 0, 0], esc = 1, resto = 1, chocolate = false }) => (
  <group position={pos} scale={esc}>
    <Caixa s={[1.6, 0.12, 1.6]} cor="#ffffff" contorno={0.04} />
    {Array.from({ length: 7 }).map((_, i) => {
      if (i / 7 >= resto) return null;
      const a = i * 2.2;
      const r = i === 0 ? 0 : 0.45;
      return (
        <group key={i} position={[Math.cos(a) * r, 0.1, Math.sin(a) * r]}>
          <Caixa p={[0, 0.15, 0]} s={[0.12, 0.3, 0.12]} cor={chocolate ? '#80502e' : '#9ccc65'} contorno={0.02} />
          <Caixa p={[0, 0.42, 0]} s={[0.42, 0.3, 0.42]} cor={chocolate ? '#61351f' : '#2e7d32'} contorno={0.03} />
        </group>
      );
    })}
  </group>
);

/** Cadeado gigante. */
export const Cadeado3D: React.FC<{ pos?: V3; esc?: number; rot?: V3 }> = ({ pos = [0, 0, 0], esc = 1, rot = [0, 0, 0] }) => (
  <group position={pos} scale={esc} rotation={rot}>
    <Caixa s={[1.6, 1.3, 0.6]} cor={C3.amarelo} contorno={0.07} brilho="#ffb000" forca={0.2} />
    <Caixa p={[0, 0.05, 0.31]} s={[0.22, 0.4, 0.04]} cor={C3.linha} contorno={0} />
    {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.5, 1.0, 0]} s={[0.2, 0.75, 0.25]} cor="#9aa5b1" contorno={0.04} />)}
    <Caixa p={[0, 1.42, 0]} s={[1.2, 0.2, 0.25]} cor="#9aa5b1" contorno={0.04} />
  </group>
);

/** Lupa gigante (lente virada para +z). */
export const Lupa3D: React.FC<{ pos?: V3; esc?: number; rot?: V3 }> = ({ pos = [0, 0, 0], esc = 1, rot = [0, 0, 0] }) => (
  <group position={pos} scale={esc} rotation={rot}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.8, 0.14, 10, 32]} /><meshBasicMaterial color="#7a4a2a" /></mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.72, 0.72, 0.05, 32]} /><meshBasicMaterial color="#bfe9ff" transparent opacity={0.45} /></mesh>
    <Caixa p={[0.85, -0.85, 0]} s={[0.25, 1.2, 0.25]} rot={[0, 0, Math.PI / 4]} cor="#7a4a2a" contorno={0.04} />
  </group>
);

/** Livro (capa colorida, páginas brancas). */
export const Livro3D: React.FC<{ pos?: V3; rot?: V3; esc?: number; cor?: string }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], esc = 1, cor = C3.azul }) => (
  <group position={pos} rotation={rot} scale={esc}>
    <Caixa s={[0.9, 0.22, 1.2]} cor={cor} contorno={0.035} />
    <Caixa p={[0.06, 0, 0]} s={[0.82, 0.16, 1.12]} cor="#fffaf0" contorno={0} />
  </group>
);

/** Moeda dourada genérica com estrela. */
export const Moeda3D: React.FC<{ pos?: V3; rot?: V3; esc?: number }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], esc = 1 }) => (
  <group position={pos} rotation={rot} scale={esc}>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.5, 0.5, 0.14, 20]} />
      <meshToonMaterial color={C3.amarelo} emissive="#ffb000" emissiveIntensity={0.3} />
    </mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.56, 0.56, 0.1, 20]} />
      <meshBasicMaterial color={C3.linha} side={THREE.BackSide} />
    </mesh>
    <Caixa p={[0, 0, 0.08]} s={[0.26, 0.26, 0.03]} rot={[0, 0, Math.PI / 4]} cor="#fff6c2" contorno={0} />
  </group>
);

/** Fumaça de "poof": cubos brancos saindo em todas as direções a partir de `t0`. */
export const Poof3D: React.FC<{ t: number; t0: number; pos: V3 }> = ({ t, t0, pos }) => {
  const d = t - t0;
  if (d < 0 || d > 0.7) return null;
  return (
    <group position={pos}>
      {Array.from({ length: 16 }).map((_, i) => {
        const a = i * 2.39;
        const b = (i % 4) * 0.5 - 0.6;
        const r = 0.6 + d * 3;
        const s = 0.7 * (1 - d / 0.7);
        return (
          <mesh key={i} position={[Math.cos(a) * r, 1.5 + b * r, Math.sin(a) * r * 0.6]}>
            <boxGeometry args={[s, s, s]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.9} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Porquinho (cofrinho) gigante cor-de-rosa com fenda de moeda. */
export const Porquinho3D: React.FC<{ pos?: V3; esc?: number; rotY?: number }> = ({ pos = [0, 0, 0], esc = 1, rotY = 0 }) => (
  <group position={pos} scale={esc} rotation={[0, rotY, 0]}>
    <Caixa p={[0, 1.0, 0]} s={[1.6, 1.2, 1.2]} cor="#ff9ec4" contorno={0.06} />
    <Caixa p={[0, 0.95, 0.68]} s={[0.6, 0.45, 0.2]} cor="#ff7fb0" contorno={0.04} />
    {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.12, 0.95, 0.79]} s={[0.1, 0.16, 0.03]} cor="#c2185b" contorno={0} />)}
    {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.35, 1.3, 0.61]} s={[0.12, 0.16, 0.03]} cor={C3.linha} contorno={0} />)}
    {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.5, 1.72, 0.25]} s={[0.3, 0.3, 0.15]} rot={[0, 0, l * 0.4]} cor="#ff7fb0" contorno={0.04} />)}
    {[[-0.5, -0.35], [0.5, -0.35], [-0.5, 0.35], [0.5, 0.35]].map(([x, zz], i) => <Caixa key={i} p={[x, 0.22, zz]} s={[0.3, 0.44, 0.3]} cor="#ff7fb0" contorno={0.04} />)}
    <Caixa p={[0, 1.62, 0]} s={[0.5, 0.04, 0.1]} cor={C3.linha} contorno={0} />
  </group>
);

/** Pergaminho que desenrola para a frente (+z) até `comp` unidades. */
export const Pergaminho3D: React.FC<{ pos?: V3; comp: number; rotY?: number }> = ({ pos = [0, 0, 0], comp, rotY = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <Caixa p={[0, 0, 0]} s={[1.4, 0.24, 0.24]} cor="#c9a46b" contorno={0.04} />
    {comp > 0.05 && <Caixa p={[0, -0.02, comp / 2]} s={[1.2, 0.04, comp]} cor="#f6ecd2" contorno={0.03} />}
    {Array.from({ length: Math.floor(comp / 0.35) }).map((_, i) => (
      <Caixa key={i} p={[-0.1 + ((i * 37) % 5) * 0.05, 0.01, 0.3 + i * 0.35]} s={[0.8 - ((i * 13) % 4) * 0.1, 0.01, 0.06]} cor="#8a7a5a" contorno={0} sombra={false} />
    ))}
    <Caixa p={[0, 0, comp]} s={[1.4, 0.24, 0.24]} cor="#c9a46b" contorno={0.04} />
  </group>
);

/** Churrasqueira com brasa, carne e fumaça; `dourada` vira a "melhor do servidor". */
export const Churrasqueira3D: React.FC<{ t: number; pos?: V3; esc?: number; dourada?: number; carne?:boolean }> = ({ t, pos = [0, 0, 0], esc = 1, dourada = 0, carne=true }) => {
  const corpo = dourada > 0 ? C3.amarelo : "#2b2b33";
  return (
    <group position={pos} scale={esc}>
      {[[-0.8, -0.4], [0.8, -0.4], [-0.8, 0.4], [0.8, 0.4]].map(([x, zz], i) => <Caixa key={i} p={[x, 0.45, zz]} s={[0.14, 0.9, 0.14]} cor="#555560" contorno={0.03} />)}
      <Caixa p={[0, 1.15, 0]} s={[2.0, 0.5, 1.1]} cor={corpo} contorno={0.06} brilho={dourada > 0 ? "#ffb000" : undefined} forca={0.4 * dourada} />
      <Caixa p={[0, 1.41, 0]} s={[1.8, 0.04, 0.9]} cor="#ff6a1a" contorno={0} brilho="#ff4000" forca={0.8} />
      {carne&&[-0.6, -0.2, 0.2, 0.6].map((x, i) => (
        <Caixa key={x} p={[x, 1.52, (i % 2) * 0.2 - 0.1]} s={[0.3, 0.16, 0.55]} cor={i % 2 ? "#8b3a1a" : "#b5532a"} contorno={0.025} />
      ))}
      {Array.from({ length: 8 }).map((_, i) => {
        const y = 1.7 + ((t * 1.1 + i * 0.3) % 2.4);
        const s = 0.2 + (y - 1.7) * 0.12;
        return <Caixa key={i} p={[Math.sin(i * 2.3 + t) * 0.5, y, Math.cos(i * 1.7) * 0.3]} s={[s, s, s]} cor="#e8e8e8" contorno={0} opacidade={0.8 * (1 - (y - 1.7) / 2.4)} sombra={false} />;
      })}
    </group>
  );
};

/** Troféu dourado. */
export const Trofeu3D: React.FC<{ pos?: V3; esc?: number; rotY?: number }> = ({ pos = [0, 0, 0], esc = 1, rotY = 0 }) => (
  <group position={pos} scale={esc} rotation={[0, rotY, 0]}>
    <Caixa p={[0, 0.15, 0]} s={[0.9, 0.3, 0.9]} cor="#7a4a2a" contorno={0.04} />
    <Caixa p={[0, 0.5, 0]} s={[0.2, 0.4, 0.2]} cor={C3.amarelo} contorno={0.03} />
    <Caixa p={[0, 1.05, 0]} s={[0.9, 0.75, 0.9]} cor={C3.amarelo} brilho="#ffb000" forca={0.4} contorno={0.05} />
    {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.6, 1.1, 0]} s={[0.2, 0.45, 0.15]} cor={C3.amarelo} contorno={0.03} />)}
  </group>
);

/** Explosão de blocos (laranja/amarelo) a partir de `t0`. */
export const Explosao3D: React.FC<{ t: number; t0: number; pos: V3; esc?: number }> = ({ t, t0, pos, esc = 1 }) => {
  const d = t - t0;
  if (d < 0 || d > 0.6) return null;
  return (
    <group position={pos} scale={esc}>
      {Array.from({ length: 14 }).map((_, i) => {
        const a = i * 2.39, b = ((i % 5) - 2) * 0.5;
        const r = 0.3 + d * 4;
        const s = 0.6 * (1 - d / 0.6);
        return (
          <mesh key={i} position={[Math.cos(a) * r, b * r * 0.6, Math.sin(a) * r * 0.6]} rotation={[d * 5, a, 0]}>
            <boxGeometry args={[s, s, s]} />
            <meshBasicMaterial color={i % 3 === 0 ? "#fff2a0" : i % 3 === 1 ? "#ffb000" : "#ff5a1a"} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Cone de luz de holofote (de cima para baixo). */
export const Holofote3D: React.FC<{ pos: V3; altura?: number; raio?: number; op?: number }> = ({ pos, altura = 8, raio = 1.6, op = 0.25 }) => (
  <mesh position={[pos[0], pos[1] + altura / 2, pos[2]]}>
    <coneGeometry args={[raio, altura, 24, 1, true]} />
    <meshBasicMaterial color="#fff6c2" transparent opacity={op} side={THREE.DoubleSide} depthWrite={false} />
  </mesh>
);

/** Sofá de blocos (frente para +z). */
export const Sofa3D: React.FC<{ pos?: V3; esc?: number }> = ({ pos = [0, 0, 0], esc = 1 }) => (
  <group position={pos} scale={esc}>
    <Caixa p={[0, 0.45, 0]} s={[3.6, 0.9, 1.4]} cor="#6d4c9f" contorno={0.06} />
    <Caixa p={[0, 1.3, -0.55]} s={[3.6, 1.0, 0.35]} cor="#6d4c9f" contorno={0.06} />
    {[-1, 1].map((l) => <Caixa key={l} p={[l * 1.95, 0.85, 0]} s={[0.35, 0.9, 1.4]} cor="#5a3d86" contorno={0.05} />)}
  </group>
);

/** Espeto de churrasco (para voar na câmera). */
export const Espeto3D: React.FC<{ pos?: V3; rot?: V3; esc?: number }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], esc = 1 }) => (
  <group position={pos} rotation={rot} scale={esc}>
    <Caixa s={[0.08, 2.4, 0.08]} cor="#c0c0c8" contorno={0.02} />
    {[0.6, 0.15, -0.3].map((y, i) => <Caixa key={y} p={[0, y, 0]} s={[0.4, 0.36, 0.4]} cor={i === 1 ? "#d0603a" : "#8b3a1a"} contorno={0.03} />)}
  </group>
);

/** Cadeira de balanço (frente para +z); `balanco` em rad. Assento na altura 1.05. */
export const CadeiraBalanco3D: React.FC<{ pos?: V3; rotY?: number; balanco?: number }> = ({ pos = [0, 0, 0], rotY = 0, balanco = 0 }) => (
  <group position={pos} rotation={[balanco, rotY, 0]}>
    {[-0.75, 0.75].map((x) => <Caixa key={x} p={[x, 0.12, 0]} s={[0.14, 0.14, 2.2]} cor="#8a5a3c" contorno={0.03} />)}
    {[[-0.75, -0.55], [0.75, -0.55], [-0.75, 0.55], [0.75, 0.55]].map(([x, zz], i) => <Caixa key={i} p={[x, 0.6, zz]} s={[0.14, 0.9, 0.14]} cor="#a8703e" contorno={0.03} />)}
    <Caixa p={[0, 1.0, 0]} s={[1.6, 0.14, 1.3]} cor="#a8703e" contorno={0.04} />
    <Caixa p={[0, 1.12, 0.05]} s={[1.3, 0.1, 1.0]} cor="#e7b6d6" contorno={0.02} />
    <Caixa p={[0, 2.1, -0.62]} s={[1.6, 2.0, 0.14]} cor="#a8703e" contorno={0.04} />
    {[-0.4, 0, 0.4].map((x) => <Caixa key={x} p={[x, 2.1, -0.54]} s={[0.12, 1.6, 0.04]} cor="#8a5a3c" contorno={0} />)}
  </group>
);

/** Bolo de chocolate inteiro (ou só a fatia). */
export const Bolo3D: React.FC<{ pos?: V3; esc?: number; fatia?: boolean; rot?: V3 }> = ({ pos = [0, 0, 0], esc = 1, fatia = false, rot = [0, 0, 0] }) => (
  <group position={pos} scale={esc} rotation={rot}>
    {fatia ? (
      <group>
        <Caixa p={[0, 0.2, 0]} s={[0.45, 0.4, 0.6]} cor="#6b3a1f" contorno={0.03} />
        <Caixa p={[0, 0.43, 0]} s={[0.47, 0.08, 0.62]} cor="#ffffff" contorno={0.02} />
        <Caixa p={[0, 0.52, 0.1]} s={[0.12, 0.12, 0.12]} cor={C3.vermelho} contorno={0.015} />
      </group>
    ) : (
      <group>
        <Caixa p={[0, 0.05, 0]} s={[1.8, 0.1, 1.8]} cor="#ffffff" contorno={0.03} />
        <Caixa p={[0, 0.45, 0]} s={[1.4, 0.7, 1.4]} cor="#6b3a1f" contorno={0.05} />
        <Caixa p={[0, 0.84, 0]} s={[1.44, 0.1, 1.44]} cor="#ffffff" contorno={0.03} />
        {[[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4], [0, 0]].map(([x, zz], i) => <Caixa key={i} p={[x, 0.97, zz]} s={[0.18, 0.18, 0.18]} cor={C3.vermelho} contorno={0.02} />)}
      </group>
    )}
  </group>
);

/** Monstro de terror de blocos (roxo, chifres, olhos amarelos); `cobertor` + `cha` o deixam bonzinho. */
export const Monstro3D: React.FC<{ pos?: V3; esc?: number; boca?: number; cobertor?: boolean; feliz?: boolean; rotY?: number }> = ({ pos = [0, 0, 0], esc = 1, boca = 0, cobertor = false, feliz = false, rotY = 0 }) => (
  <group position={pos} scale={esc} rotation={[0, rotY, 0]}>
    {[-0.4, 0.4].map((x) => <Caixa key={x} p={[x, 0.55, 0]} s={[0.55, 1.1, 0.6]} cor="#4a2a6a" contorno={0.05} />)}
    <Caixa p={[0, 1.8, 0]} s={[1.6, 1.5, 1.0]} cor="#5b3a86" contorno={0.06} />
    {[-1, 1].map((l) => (
      <group key={l} position={[l * 1.0, 2.4, 0]} rotation={[0, 0, l * (cobertor ? -0.2 : 0.5)]}>
        <Caixa p={[0, -0.6, 0]} s={[0.45, 1.3, 0.5]} cor="#5b3a86" contorno={0.05} />
        {[-0.12, 0.12].map((zz) => <Caixa key={zz} p={[l * 0.1, -1.35, zz]} s={[0.1, 0.25, 0.1]} cor="#ffffff" contorno={0.015} />)}
      </group>
    ))}
    <Caixa p={[0, 3.1, 0]} s={[1.3, 1.1, 1.1]} cor="#5b3a86" contorno={0.06} />
    {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.5, 3.85, 0]} s={[0.18, 0.5, 0.18]} rot={[0, 0, -l * 0.35]} cor="#e7d9b0" contorno={0.03} />)}
    {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.3, 3.25, 0.56]} s={[0.26, feliz ? 0.08 : 0.2, 0.03]} cor={feliz ? C3.linha : "#ffe14d"} contorno={0} brilho={feliz ? undefined : "#ffd000"} forca={0.6} sombra={false} />)}
    <Caixa p={[0, 2.8, 0.56]} s={[0.7, 0.1 + boca * 0.35, 0.03]} cor="#2a0d1a" contorno={0} sombra={false} />
    {boca > 0.2 && [-0.2, 0, 0.2].map((x) => <Caixa key={x} p={[x, 2.95, 0.58]} s={[0.08, 0.1, 0.02]} cor="#ffffff" contorno={0} sombra={false} />)}
    {cobertor && (
      <group>
        <Caixa p={[0, 2.2, 0.05]} s={[2.1, 1.6, 1.2]} cor="#7fc8f8" contorno={0.05} />
        {[-0.6, 0, 0.6].map((x) => <Caixa key={x} p={[x, 2.2, 0.66]} s={[0.3, 1.6, 0.02]} cor="#ffffff" contorno={0} sombra={false} />)}
      </group>
    )}
  </group>
);

/** Xícara de chá com vapor. */
export const Xicara3D: React.FC<{ t: number; pos?: V3; esc?: number; rot?: V3 }> = ({ t, pos = [0, 0, 0], esc = 1, rot = [0, 0, 0] }) => (
  <group position={pos} scale={esc} rotation={rot}>
    <Caixa p={[0, 0.2, 0]} s={[0.4, 0.4, 0.4]} cor="#ffffff" contorno={0.03} />
    <Caixa p={[0.28, 0.22, 0]} s={[0.12, 0.22, 0.06]} cor="#ffffff" contorno={0.02} />
    <Caixa p={[0, 0.41, 0]} s={[0.32, 0.02, 0.32]} cor="#c47a3a" contorno={0} />
    {[0, 1].map((i) => {
      const y = 0.5 + ((t * 1.1 + i * 0.5) % 1.0);
      return <Caixa key={i} p={[(i - 0.5) * 0.12, y, 0]} s={[0.1, 0.1, 0.1]} cor="#ffffff" contorno={0} opacidade={1 - (y - 0.5)} sombra={false} />;
    })}
  </group>
);

/** TV gigante (tela para +z) com novela: tela rosa e corações. */
export const TV3D: React.FC<{ t: number; pos?: V3; esc?: number; rotY?: number; modo?:'novela'|'computador'|'desligada' }> = ({ t, pos = [0, 0, 0], esc = 1, rotY = 0, modo='novela' }) => (
  <group position={pos} scale={esc} rotation={[0, rotY, 0]}>
    <Caixa p={[0, 2.6, 0]} s={[5.2, 3.2, 0.4]} cor="#222230" contorno={0.08} />
    <Caixa p={[0, 2.6, 0.21]} s={[4.7, 2.7, 0.02]} cor={modo==='novela'?'#ff9ec4':modo==='computador'?'#9cdef6':'#171824'} contorno={0} brilho={modo==='novela'?'#ff5fa2':modo==='computador'?'#71c7e5':undefined} forca={modo==='novela'?.5:.2} sombra={false} />
    {modo==='novela'&&[-1.2, 0, 1.2].map((x, i) => (
      <Caixa key={x} p={[x, 2.4 + Math.sin(t * 3 + i) * 0.3, 0.24]} s={[0.4, 0.4, 0.02]} rot={[0, 0, Math.PI / 4]} cor={C3.vermelho} contorno={0} sombra={false} />
    ))}
    <Caixa p={[0, 0.5, 0]} s={[0.4, 1.0, 0.4]} cor="#222230" contorno={0.04} />
    <Caixa p={[0, 0.05, 0]} s={[2.0, 0.1, 0.9]} cor="#222230" contorno={0.04} />
    {modo==='computador'&&<><Caixa p={[0,2.65,.25]} s={[3.6,1.7,.02]} cor='#fff6de' contorno={.025}/><Caixa p={[0,2.2,.3]} s={[2.3,.44,.025]} cor='#7251b5' contorno={.02}/>{[-1,0,1].map(i=><Caixa key={i} p={[i*.7,2.95,.3]} s={[.5,.12,.025]} cor='#61788b' contorno={0}/>)}<Caixa p={[0,.14,1.1]} s={[3.4,.15,1.05]} cor='#4b526a' contorno={.04}/>{[-2,-1,0,1,2].flatMap(x=>[-1,0,1].map(z=><Caixa key={`${x}${z}`} p={[x*.52,.24,1.1+z*.25]} s={[.35,.04,.16]} cor='#c8d7e3' contorno={0}/>))}</>}
  </group>
);

/** Balanço de parque com pivô na travessa, para sincronizar o ator sentado. */
export const BalancoParque3D:React.FC<{pos?:V3;angulo?:number}>=({pos=[0,0,0],angulo=0})=><group position={pos}>
 {[-1,1].flatMap(x=>[-1,1].map(z=><Caixa key={`${x}${z}`} p={[x*1.8,2.1,z*.7]} s={[.18,4.3,.18]} rot={[z*.28,0,0]} cor='#d37943' contorno={.025}/>))}<Caixa p={[0,4.3,0]} s={[4.2,.24,.24]} cor='#d37943'/>
 <group position={[0,4.2,0]} rotation={[angulo,0,0]}>{[-1,1].map(l=><Caixa key={l} p={[l*.65,-1.9,0]} s={[.045,3.8,.045]} cor='#66727f' contorno={.01}/>)}<Caixa p={[0,-3.8,0]} s={[1.55,.15,1.1]} cor='#784c99' contorno={.04}/></group>
</group>;

/** Nota de dinheiro dobradinha (verde). */
export const Nota3D: React.FC<{ pos?: V3; esc?: number; rot?: V3 }> = ({ pos = [0, 0, 0], esc = 1, rot = [0, 0, 0] }) => (
  <group position={pos} scale={esc} rotation={rot}>
    <Caixa s={[0.6, 0.08, 0.36]} cor="#7bd389" contorno={0.025} />
    <Caixa p={[0, 0.05, 0]} s={[0.18, 0.02, 0.18]} cor="#2e7d32" contorno={0} />
  </group>
);

/** Celular (tela para +z). */
export const Celular3D: React.FC<{ pos?: V3; esc?: number; rot?: V3 }> = ({ pos = [0, 0, 0], esc = 1, rot = [0, 0, 0] }) => (
  <group position={pos} scale={esc} rotation={rot}>
    <Caixa s={[0.36, 0.66, 0.08]} cor="#222230" contorno={0.025} />
    <Caixa p={[0, 0, 0.045]} s={[0.3, 0.56, 0.01]} cor="#5ad35a" contorno={0} brilho="#5ad35a" forca={0.4} sombra={false} />
  </group>
);

/** Casaco dobrado nos braços (bege). */
export const Casaco3D: React.FC<{ pos?: V3; esc?: number; rot?: V3 }> = ({ pos = [0, 0, 0], esc = 1, rot = [0, 0, 0] }) => (
  <group position={pos} scale={esc} rotation={rot}>
    <Caixa s={[1.0, 0.3, 0.7]} cor="#c9a46b" contorno={0.03} />
    <Caixa p={[0.3, 0.17, 0]} s={[0.3, 0.05, 0.6]} cor="#e0364f" contorno={0.015} />
  </group>
);

/** Lousa verde com "giz" (riscos) e, opcionalmente, um ✓ grande; `cheia` 0..1 = quanto já foi escrito. */
export const Lousa3D: React.FC<{ pos?: V3; esc?: number; rotY?: number; cheia?: number; certo?: boolean }> = ({ pos = [0, 0, 0], esc = 1, rotY = 0, cheia = 0.4, certo = false }) => {
  const n = Math.floor(cheia * 14);
  return (
    <group position={pos} scale={esc} rotation={[0, rotY, 0]}>
      {[-1.4, 1.4].map((x) => <Caixa key={x} p={[x, 0.9, 0]} s={[0.14, 1.8, 0.14]} cor="#8a5a3c" contorno={0.03} />)}
      <Caixa p={[0, 2.4, 0]} s={[3.4, 2.0, 0.16]} cor="#2f5d3a" contorno={0.06} />
      <Caixa p={[0, 1.36, 0.08]} s={[3.4, 0.1, 0.2]} cor="#8a5a3c" contorno={0.03} />
      {Array.from({ length: n }).map((_, i) => (
        <Caixa key={i} p={[-1.4 + (i % 2) * 1.5 + ((i * 37) % 4) * 0.08 + 0.6, 3.15 - Math.floor(i / 2) * 0.24, 0.09]} s={[0.7 + ((i * 13) % 5) * 0.08, 0.05, 0.02]}
          cor="#f4f4f4" contorno={0} sombra={false} />
      ))}
      {certo && (
        <group position={[0.9, 2.2, 0.12]}>
          <Caixa p={[-0.25, -0.1, 0]} s={[0.14, 0.5, 0.04]} rot={[0, 0, 0.7]} cor={C3.amarelo} contorno={0.02} brilho="#ffd000" forca={0.6} />
          <Caixa p={[0.15, 0.15, 0]} s={[0.14, 0.95, 0.04]} rot={[0, 0, -0.6]} cor={C3.amarelo} contorno={0.02} brilho="#ffd000" forca={0.6} />
        </group>
      )}
    </group>
  );
};

/** Robô de blocos (frente para +z): antena piscando, olhos acesos, rodinhas. */
export const Robo3D: React.FC<{ t: number; pos?: V3; rotY?: number; esc?: number; bracos?: number; escrevendo?: boolean }> = ({ t, pos = [0, 0, 0], rotY = 0, esc = 1, bracos = 0, escrevendo = false }) => (
  <group position={pos} rotation={[0, rotY, 0]} scale={esc}>
    {[-0.4, 0.4].map((x) => <Caixa key={x} p={[x, 0.2, 0]} s={[0.3, 0.4, 0.6]} cor="#555560" contorno={0.03} />)}
    <Caixa p={[0, 1.0, 0]} s={[1.2, 1.2, 0.8]} cor="#c9d3dc" contorno={0.05} />
    <Caixa p={[0, 1.05, 0.41]} s={[0.6, 0.4, 0.03]} cor="#3f8cff" contorno={0.02} brilho="#3f8cff" forca={0.5} />
    {[-1, 1].map((l) => (
      <group key={l} position={[l * 0.75, 1.4, 0]} rotation={[escrevendo && l === 1 ? -1.65 + Math.sin(t * 18) * .05 : -1.2 + Math.sin(t * 8 + l) * 0.4 * bracos, 0, l * 0.15]}>
        <Caixa p={[0, -0.4, 0]} s={[0.24, 0.8, 0.24]} cor="#9aa5b1" contorno={0.03} />
        <Caixa p={[0, -0.85, 0]} s={[0.32, 0.16, 0.32]} cor="#555560" contorno={0.02} />
        {escrevendo && l === 1 && <Lapis3D pos={[0,-.88,0]} rot={[1.65,0,0]} esc={.8}/>}
      </group>
    ))}
    <Caixa p={[0, 2.0, 0]} s={[0.9, 0.7, 0.7]} cor="#c9d3dc" contorno={0.05} />
    {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.2, 2.05, 0.36]} s={[0.18, 0.18, 0.03]} cor="#5ad35a" contorno={0} brilho="#5ad35a" forca={0.8} sombra={false} />)}
    <Caixa p={[0, 2.55, 0]} s={[0.06, 0.4, 0.06]} cor="#555560" contorno={0} />
    <Caixa p={[0, 2.8, 0]} s={[0.16, 0.16, 0.16]} cor={Math.sin(t * 10) > 0 ? C3.vermelho : "#7a2030"} contorno={0.02} brilho={C3.vermelho} forca={Math.sin(t * 10) > 0 ? 0.8 : 0} />
  </group>
);

/** Cachorro de blocos caramelo (frente para +z); `boca` abre ao "falar", `rabo` abana. */
export const Cachorro3D: React.FC<{ t: number; pos?: V3; rotY?: number; esc?: number; boca?: number; oculos?: boolean; lapis?: boolean }> = ({ t, pos = [0, 0, 0], rotY = 0, esc = 1, boca = 0, oculos = false, lapis = false }) => (
  <group position={pos} rotation={[0, rotY, 0]} scale={esc}>
    {[[-0.3, -0.45], [0.3, -0.45], [-0.3, 0.45], [0.3, 0.45]].map(([x, zz], i) => <Caixa key={i} p={[x, 0.3, zz]} s={[0.22, 0.6, 0.22]} cor="#c98a4a" contorno={0.03} />)}
    <Caixa p={[0, 0.8, 0]} s={[0.8, 0.6, 1.4]} cor="#c98a4a" contorno={0.05} />
    <group position={[0, 1.35, 0.75]}>
      <Caixa s={[0.75, 0.7, 0.7]} cor="#c98a4a" contorno={0.05} />
      <Caixa p={[0, -0.12, 0.42]} s={[0.4, 0.3, 0.3]} cor="#e0b07a" contorno={0.03} />
      <Caixa p={[0, -0.02, 0.58]} s={[0.14, 0.1, 0.04]} cor={C3.linha} contorno={0} />
      <Caixa p={[0, -0.24, 0.58]} s={[0.22, 0.04 + boca * 0.14, 0.03]} cor="#5a1020" contorno={0} sombra={false} />
      {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.17, 0.12, 0.36]} s={[0.1, 0.12, 0.03]} cor={C3.linha} contorno={0} sombra={false} />)}
      {oculos && <>{[-1,1].map(l=><Caixa key={l} p={[l*.18,.12,.4]} s={[.3,.24,.05]} cor="#9fddf4" contorno={.025}/>)}<Caixa p={[0,.12,.43]} s={[.12,.035,.03]} cor={C3.linha} contorno={0}/></>}
      {lapis && <Lapis3D pos={[0,-.22,.65]} rot={[0,0,Math.PI/2]} esc={1.2}/>}
      {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.38, 0.3, -0.05]} s={[0.12, 0.45, 0.3]} rot={[0, 0, l * 0.3]} cor="#8a5a3c" contorno={0.03} />)}
    </group>
    <group position={[0, 1.0, -0.72]} rotation={[0.6, Math.sin(t * 14) * 0.6, 0]}>
      <Caixa p={[0, 0.25, 0]} s={[0.12, 0.5, 0.12]} cor="#c98a4a" contorno={0.03} />
    </group>
  </group>
);

/** Portal da máquina do tempo: anéis girando e centro brilhando. */
export const Portal3D: React.FC<{ t: number; pos?: V3; esc?: number; forca?: number }> = ({ t, pos = [0, 0, 0], esc = 1, forca = 1 }) => (
  <group position={pos} scale={esc * forca}>
    {[0, 1, 2].map((i) => (
      <mesh key={i} rotation={[0, 0, t * (2 + i) * (i % 2 ? -1 : 1)]}>
        <torusGeometry args={[1.6 - i * 0.35, 0.12, 8, 6 + i * 2]} />
        <meshBasicMaterial color={["#7b4bd6", "#3f8cff", "#7fd3ff"][i]} />
      </mesh>
    ))}
    <mesh><circleGeometry args={[1.0, 24]} /><meshBasicMaterial color="#e8f6ff" transparent opacity={0.6 + 0.3 * Math.sin(t * 8)} /></mesh>
  </group>
);

/** Lâmpada de ideia (acesa = brilha). */
export const Lampada3D: React.FC<{ pos?: V3; esc?: number; acesa?: boolean }> = ({ pos = [0, 0, 0], esc = 1, acesa = true }) => (
  <group position={pos} scale={esc}>
    <Caixa p={[0, 0.25, 0]} s={[0.6, 0.6, 0.6]} cor={acesa ? "#fff3a0" : "#e8e8e8"} contorno={0.04} brilho={acesa ? "#ffd000" : undefined} forca={0.9} sombra={false} />
    <Caixa p={[0, -0.15, 0]} s={[0.34, 0.24, 0.34]} cor="#9aa5b1" contorno={0.03} sombra={false} />
  </group>
);

/** Marmita com tampa e um coraçãozinho em cima. */
export const Marmita3D: React.FC<{ pos?: V3; rot?: V3; esc?: number }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], esc = 1 }) => (
  <group position={pos} rotation={rot} scale={esc}>
    <Caixa p={[0, 0.18, 0]} s={[0.9, 0.36, 0.6]} cor="#c9d3dc" contorno={0.03} />
    <Caixa p={[0, 0.4, 0]} s={[0.94, 0.08, 0.64]} cor="#3f8cff" contorno={0.02} />
    <Caixa p={[0, 0.52, 0]} s={[0.18, 0.18, 0.06]} rot={[0, 0, Math.PI / 4]} cor={C3.vermelho} contorno={0.015} />
  </group>
);

/** Pacote de salgadinho (amarelo, sem marca). */
export const Salgadinho3D: React.FC<{ pos?: V3; rot?: V3; esc?: number }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], esc = 1 }) => (
  <group position={pos} rotation={rot} scale={esc}>
    <Caixa s={[0.5, 0.7, 0.18]} cor={C3.amarelo} contorno={0.025} />
    <Caixa p={[0, 0.38, 0]} s={[0.46, 0.08, 0.12]} cor="#e0a020" contorno={0.01} />
    <Caixa p={[0, 0.02, 0.1]} s={[0.26, 0.2, 0.02]} cor="#ff8a3d" contorno={0} />
  </group>
);

/** Martelo de juiz (cabo + cabeça), para "tribunal". */
export const Martelo3D: React.FC<{ pos?: V3; rot?: V3; esc?: number }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], esc = 1 }) => (
  <group position={pos} rotation={rot} scale={esc}>
    <Caixa p={[0, 0, 0]} s={[0.12, 0.8, 0.12]} cor="#8a5a3c" contorno={0.02} />
    <Caixa p={[0, 0.45, 0]} s={[0.55, 0.28, 0.28]} cor="#6b3a1f" contorno={0.03} />
    {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.3, 0.45, 0]} s={[0.06, 0.32, 0.32]} cor={C3.amarelo} contorno={0.015} />)}
  </group>
);

/** Passarinho azul (frente para +z); `asa` 0..1 bate as asas. */
export const Passaro3D: React.FC<{ t: number; pos?: V3; esc?: number; rotY?: number; voando?: boolean }> = ({ t, pos = [0, 0, 0], esc = 1, rotY = 0, voando = false }) => (
  <group position={pos} scale={esc} rotation={[0, rotY, 0]}>
    <Caixa p={[0, 0.2, 0]} s={[0.32, 0.3, 0.42]} cor="#3f8cff" contorno={0.025} />
    <Caixa p={[0, 0.42, 0.12]} s={[0.26, 0.24, 0.24]} cor="#3f8cff" contorno={0.025} />
    <Caixa p={[0, 0.4, 0.28]} s={[0.08, 0.06, 0.12]} cor={C3.amarelo} contorno={0.01} />
    {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.08, 0.47, 0.25]} s={[0.04, 0.05, 0.02]} cor={C3.linha} contorno={0} sombra={false} />)}
    {[-1, 1].map((l) => (
      <group key={l} position={[l * 0.17, 0.25, 0]} rotation={[0, 0, l * (voando ? 0.3 + Math.sin(t * 30) * 0.8 : 0.2)]}>
        <Caixa p={[l * 0.12, 0, 0]} s={[0.24, 0.05, 0.3]} cor="#2f6fe0" contorno={0.015} />
      </group>
    ))}
    {!voando && [-1, 1].map((l) => <Caixa key={l} p={[l * 0.07, 0.02, 0.04]} s={[0.03, 0.1, 0.03]} cor={C3.amarelo} contorno={0} />)}
  </group>
);

/** Teia de aranha (cantinho): fios brancos finos. */
export const Teia3D: React.FC<{ pos?: V3; rot?: V3; esc?: number; op?: number }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], esc = 1, op = 1 }) => (
  <group position={pos} rotation={rot} scale={esc}>
    {[0, 0.4, 0.8, 1.2].map((a, i) => <Caixa key={i} p={[Math.cos(a) * 0.35, Math.sin(a) * 0.35, 0]} s={[0.7, 0.02, 0.02]} rot={[0, 0, a]} cor="#ffffff" contorno={0} opacidade={op} sombra={false} />)}
    {[0.25, 0.45].map((r) => <Caixa key={r} p={[r * 0.6, r * 0.6, 0]} s={[r * 0.9, 0.02, 0.02]} rot={[0, 0, -0.8]} cor="#ffffff" contorno={0} opacidade={op} sombra={false} />)}
  </group>
);

/** Ícone de Wi-Fi gigante (3 arcos + ponto, frente para +z). `quebra` 0..1 separa e derruba os pedaços. */
export const WifiIcone3D: React.FC<{ pos?: V3; esc?: number; quebra?: number; cor?: string }> = ({ pos = [0, 0, 0], esc = 1, quebra = 0, cor = "#3f8cff" }) => {
  const q = quebra;
  const pedacos: { r: number; a0: number; da: number; k: number }[] = [];
  [0.55, 1.05, 1.55].forEach((r, i) => [0, 1, 2].forEach((j) => pedacos.push({ r, a0: Math.PI / 4 + (j * Math.PI) / 6, da: Math.PI / 6, k: i * 3 + j })));
  return (
    <group position={pos} scale={esc}>
      <mesh position={[0, -q * 3, 0]} rotation={[0, 0, q * 2]}>
        <boxGeometry args={[0.32, 0.32, 0.2]} />
        <meshToonMaterial color={cor} />
      </mesh>
      {pedacos.map((p) => {
        const meio = p.a0 + p.da / 2;
        const dx = Math.cos(meio) * q * (1 + p.k * 0.15), dy = Math.sin(meio) * q * 0.6 - q * q * (3 + p.k * 0.3);
        return (
          <group key={p.k} position={[dx, dy, 0]} rotation={[q * p.k * 0.4, q * p.k * 0.3, q * (p.k % 2 ? 1.5 : -1.5)]}>
            <mesh rotation={[0, 0, p.a0]}>
              <torusGeometry args={[p.r, 0.14, 6, 10, p.da * 0.92]} />
              <meshToonMaterial color={cor} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/** Roteador com antenas e luzinhas piscando. */
export const Roteador3D: React.FC<{ t: number; pos?: V3; esc?: number; rotY?: number; morto?: boolean }> = ({ t, pos = [0, 0, 0], esc = 1, rotY = 0, morto = false }) => (
  <group position={pos} scale={esc} rotation={[0, rotY, 0]}>
    <Caixa p={[0, 0.15, 0]} s={[1.2, 0.3, 0.8]} cor="#2b2f3a" contorno={0.035} />
    {[-0.4, 0.4].map((x, i) => <Caixa key={x} p={[x, 0.75, -0.3]} s={[0.08, 0.9, 0.08]} rot={[0, 0, (i ? -1 : 1) * 0.2]} cor="#2b2f3a" contorno={0.02} />)}
    {[-0.35, -0.12, 0.11, 0.34].map((x, i) => {
      const acesa = !morto && Math.sin(t * (8 + i * 3) + i) > 0;
      return <Caixa key={x} p={[x, 0.2, 0.41]} s={[0.1, 0.06, 0.02]} cor={morto ? "#7a2030" : acesa ? "#5ad35a" : "#2a5a2a"} contorno={0} brilho={acesa ? "#5ad35a" : undefined} forca={0.8} sombra={false} />;
    })}
    <Caixa p={[0.5, 0.18, 0.41]} s={[0.12, 0.12, 0.04]} cor={C3.vermelho} contorno={0.015} />
  </group>
);

/** Antena de TV espinha-de-peixe num cabo. */
export const Antena3D: React.FC<{ pos?: V3; rot?: V3; esc?: number }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], esc = 1 }) => (
  <group position={pos} rotation={rot} scale={esc}>
    <Caixa p={[0, 0.9, 0]} s={[0.08, 1.8, 0.08]} cor="#9aa5b1" contorno={0.02} />
    <Caixa p={[0, 1.8, 0]} s={[0.08, 0.08, 1.6]} cor="#9aa5b1" contorno={0.02} />
    {[-0.6, -0.3, 0, 0.3, 0.6].map((z, i) => <Caixa key={z} p={[0, 1.8, z]} s={[1.1 - i * 0.12, 0.05, 0.05]} cor="#c9d3dc" contorno={0.015} />)}
  </group>
);

/** Jornal aberto grande (frente para +z), amarelado. */
export const Jornal3D: React.FC<{ pos?: V3; rot?: V3; esc?: number }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], esc = 1 }) => (
  <group position={pos} rotation={rot} scale={esc}>
    {[-0.55, 0.55].map((x, i) => <Caixa key={x} p={[x, 0, 0]} s={[1.05, 1.4, 0.03]} rot={[0, (i ? -1 : 1) * 0.12, 0]} cor="#efe4c4" contorno={0.025} />)}
    <Caixa p={[-0.55, 0.5, 0.04]} s={[0.8, 0.16, 0.01]} cor={C3.linha} contorno={0} sombra={false} />
    {Array.from({ length: 6 }).map((_, i) => (
      <Caixa key={i} p={[(i % 2 ? 0.55 : -0.55), 0.2 - Math.floor(i / 2) * 0.25, 0.04]} s={[0.8, 0.05, 0.01]} cor="#8a7a5a" contorno={0} sombra={false} />
    ))}
    <Caixa p={[0.55, 0.42, 0.04]} s={[0.5, 0.3, 0.01]} cor="#b5a98a" contorno={0} sombra={false} />
  </group>
);

/** Foto emoldurada (álbum de família). */
export const Foto3D: React.FC<{ pos?: V3; rot?: V3; esc?: number; cor?: string }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], esc = 1, cor = "#7fd3ff" }) => (
  <group position={pos} rotation={rot} scale={esc}>
    <Caixa s={[0.9, 0.75, 0.05]} cor="#ffffff" contorno={0.025} />
    <Caixa p={[0, 0.05, 0.03]} s={[0.72, 0.5, 0.01]} cor={cor} contorno={0} sombra={false} />
    {[-0.15, 0.15].map((x) => <Caixa key={x} p={[x, 0.02, 0.04]} s={[0.14, 0.24, 0.01]} cor={C3.pele} contorno={0} sombra={false} />)}
  </group>
);

/** Sanduíche (pão, alface, queijo, presunto). */
export const Sanduiche3D: React.FC<{ pos?: V3; rot?: V3; esc?: number }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], esc = 1 }) => (
  <group position={pos} rotation={rot} scale={esc}>
    <Caixa p={[0, 0, 0]} s={[0.8, 0.16, 0.6]} cor="#e0a85a" contorno={0.025} />
    <Caixa p={[0, 0.11, 0]} s={[0.86, 0.06, 0.66]} cor="#5ad35a" contorno={0} />
    <Caixa p={[0, 0.17, 0]} s={[0.82, 0.06, 0.62]} cor="#ffd23f" contorno={0} />
    <Caixa p={[0, 0.23, 0]} s={[0.8, 0.06, 0.6]} cor="#ff9ec4" contorno={0} />
    <Caixa p={[0, 0.34, 0]} s={[0.8, 0.16, 0.6]} cor="#e0a85a" contorno={0.025} />
  </group>
);

/** Árvore de Natal de blocos com estrela e bolinhas piscando; `cresce` 0..1 monta a árvore. */
export const ArvoreNatal3D: React.FC<{ t: number; pos?: V3; esc?: number; cresce?: number; acesa?: boolean }> = ({ t, pos = [0, 0, 0], esc = 1, cresce = 1, acesa = true }) => {
  const niveis = [[2.6, 0.9], [2.0, 2.0], [1.4, 3.0], [0.8, 3.9]];
  const cores = ["#ff3b3b", "#ffd23f", "#3f8cff", "#ff5fa2", "#5ad35a"];
  return (
    <group position={pos} scale={[esc, esc * Math.max(0.01, cresce), esc]}>
      <Caixa p={[0, 0.3, 0]} s={[0.5, 0.6, 0.5]} cor="#7a4a2a" contorno={0.03} />
      {niveis.map(([l, y], i) => <Caixa key={i} p={[0, y, 0]} s={[l, 1.0, l]} cor={i % 2 ? "#2e8b4a" : "#258040"} contorno={0.05} />)}
      {Array.from({ length: 14 }).map((_, i) => {
        const nv = niveis[i % 4];
        const a = i * 2.39;
        const on = acesa && Math.sin(t * 6 + i * 1.7) > -0.2;
        return <Caixa key={i} p={[Math.cos(a) * nv[0] * 0.52, nv[1] - 0.3, Math.sin(a) * nv[0] * 0.52]} s={[0.2, 0.2, 0.2]} cor={cores[i % 5]} contorno={0.015} brilho={on ? cores[i % 5] : undefined} forca={0.9} sombra={false} />;
      })}
      <group position={[0, 4.75, 0]} rotation={[0, t * 1.5, 0]}>
        <Caixa s={[0.5, 0.5, 0.12]} rot={[0, 0, Math.PI / 4]} cor={C3.amarelo} contorno={0.03} brilho={acesa ? "#ffd000" : undefined} forca={0.9} />
        <Caixa s={[0.5, 0.5, 0.12]} cor={C3.amarelo} contorno={0.03} brilho={acesa ? "#ffd000" : undefined} forca={0.9} />
      </group>
    </group>
  );
};

/** Pisca-pisca enrolado em espiral (raio `r`, altura `h`) em volta de um ponto. */
export const PiscaPisca3D: React.FC<{ t: number; pos?: V3; r?: number; h?: number; voltas?: number; acesa?: boolean }> = ({ t, pos = [0, 0, 0], r = 0.75, h = 2.6, voltas = 4, acesa = true }) => {
  const n = 36;
  const cores = ["#ff3b3b", "#ffd23f", "#5ad35a", "#3f8cff", "#ff5fa2"];
  return (
    <group position={pos}>
      {Array.from({ length: n }).map((_, i) => {
        const q = i / n, a = q * voltas * Math.PI * 2;
        const on = acesa && Math.sin(t * 8 + i) > 0;
        return (
          <group key={i}>
            <Caixa p={[Math.cos(a) * r, q * h, Math.sin(a) * r]} s={[0.07, 0.07, 0.07]} cor="#2a5a2a" contorno={0} sombra={false} />
            <Caixa p={[Math.cos(a) * (r + 0.06), q * h - 0.08, Math.sin(a) * (r + 0.06)]} s={[0.13, 0.18, 0.13]} cor={cores[i % 5]} contorno={0.01} brilho={on ? cores[i % 5] : undefined} forca={1} sombra={false} />
          </group>
        );
      })}
    </group>
  );
};

/** Meia de Natal vermelha com barra branca. */
export const Meia3D: React.FC<{ pos?: V3; rot?: V3; esc?: number }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], esc = 1 }) => (
  <group position={pos} rotation={rot} scale={esc}>
    <Caixa p={[0, 0.1, 0]} s={[0.45, 0.8, 0.25]} cor="#d62d3a" contorno={0.025} />
    <Caixa p={[0.18, -0.35, 0]} s={[0.8, 0.35, 0.25]} cor="#d62d3a" contorno={0.025} />
    <Caixa p={[0, 0.6, 0]} s={[0.55, 0.22, 0.3]} cor="#ffffff" contorno={0.02} />
  </group>
);

/** Panetone (domo dourado, faixa de papel, uvas-passas); `fatia` tira um pedaço que volta. */
export const Panetone3D: React.FC<{ pos?: V3; esc?: number; fatia?: number }> = ({ pos = [0, 0, 0], esc = 1, fatia = 0 }) => (
  <group position={pos} scale={esc}>
    <Caixa p={[0, 0.45, 0]} s={[1.2, 0.9, 1.2]} cor="#e8b04a" contorno={0.04} />
    <Caixa p={[0, 0.3, 0]} s={[1.26, 0.6, 1.26]} cor="#f2e6c8" contorno={0.03} />
    <Caixa p={[0, 1.0, 0]} s={[1.0, 0.3, 1.0]} cor="#b8742a" contorno={0.04} />
    {[[0.3, 0.6, 0.62], [-0.25, 0.75, 0.62], [0.05, 0.85, 0.62], [0.62, 0.7, 0.2], [-0.62, 0.55, -0.1]].map(([x, y, z], i) => (
      <Caixa key={i} p={[x, y, z]} s={[0.12, 0.12, 0.04]} cor="#4a2a5a" contorno={0} sombra={false} />
    ))}
    {fatia > 0 && <Caixa p={[0.3, 0.6, 0.35]} s={[0.6, 1.0, 0.6]} cor="#f6e2b0" contorno={0.02} opacidade={1 - fatia} />}
  </group>
);

/** Caixa de presente com laço; `aberta` 0..1 faz a tampa voar. */
export const Presente3D: React.FC<{ pos?: V3; esc?: number; cor?: string; aberta?: number }> = ({ pos = [0, 0, 0], esc = 1, cor = "#d62d3a", aberta = 0 }) => (
  <group position={pos} scale={esc}>
    <Caixa p={[0, 0.4, 0]} s={[0.9, 0.8, 0.9]} cor={cor} contorno={0.035} />
    <Caixa p={[0, 0.4, 0]} s={[0.18, 0.82, 0.92]} cor={C3.amarelo} contorno={0} />
    <group position={[0, 0.88 + aberta * 1.6, 0]} rotation={[aberta * 1.2, 0, aberta * 0.8]}>
      <Caixa s={[1.0, 0.16, 1.0]} cor={cor} contorno={0.03} />
      <Caixa p={[0, 0.02, 0]} s={[0.2, 0.18, 1.02]} cor={C3.amarelo} contorno={0} />
      {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.16, 0.18, 0]} s={[0.22, 0.18, 0.1]} rot={[0, 0, l * 0.5]} cor={C3.amarelo} contorno={0.015} />)}
    </group>
  </group>
);

/** Bola de Natal (enfeite) com presilha. */
export const BolaNatal3D: React.FC<{ pos?: V3; rot?: V3; esc?: number; cor?: string }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], esc = 1, cor = "#d62d3a" }) => (
  <group position={pos} rotation={rot} scale={esc}>
    <mesh><sphereGeometry args={[0.5, 16, 12]} /><meshToonMaterial color={cor} emissive={cor} emissiveIntensity={0.15} /></mesh>
    <mesh scale={1.06}><sphereGeometry args={[0.5, 16, 12]} /><meshBasicMaterial color={C3.linha} side={THREE.BackSide} /></mesh>
    <Caixa p={[0, 0.55, 0]} s={[0.2, 0.14, 0.2]} cor={C3.amarelo} contorno={0.015} />
    <Caixa p={[0.15, 0.1, 0.42]} s={[0.12, 0.12, 0.04]} cor="#ffffff" contorno={0} sombra={false} />
  </group>
);

/** Bolsa de festa (alça + fecho dourado). */
export const Bolsa3D: React.FC<{ pos?: V3; rot?: V3; esc?: number; cor?: string }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], esc = 1, cor = "#7b4bd6" }) => (
  <group position={pos} rotation={rot} scale={esc}>
    <Caixa p={[0, -0.25, 0]} s={[0.6, 0.45, 0.25]} cor={cor} contorno={0.025} />
    <Caixa p={[0, -0.05, 0.13]} s={[0.14, 0.1, 0.03]} cor={C3.amarelo} contorno={0.01} />
    {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.2, 0.12, 0]} s={[0.05, 0.35, 0.05]} rot={[0, 0, -l * 0.4]} cor={cor} contorno={0.01} />)}
  </group>
);

/** Zumbi de blocos (verde, braços pra frente, frente para +z); `passo` anima o andar. */
export const Zumbi3D: React.FC<{ t: number; pos?: V3; rotY?: number; esc?: number; passo?: number }> = ({ t, pos = [0, 0, 0], rotY = 0, esc = 1, passo = 1 }) => (
  <group position={pos} rotation={[0, rotY, Math.sin(t * 4) * 0.05]} scale={esc}>
    {[-0.28, 0.28].map((x, i) => (
      <group key={x} position={[x, 0.9, 0]} rotation={[Math.sin(t * 6 + i * PI_) * 0.4 * passo, 0, 0]}>
        <Caixa p={[0, -0.45, 0]} s={[0.46, 0.9, 0.5]} cor="#4a6b8a" contorno={0.035} />
      </group>
    ))}
    <Caixa p={[0, 1.42, 0]} s={[1.1, 1.05, 0.6]} cor="#5f7f4a" contorno={0.045} />
    <Caixa p={[0.25, 1.3, 0.31]} s={[0.3, 0.3, 0.03]} cor="#3d5a30" contorno={0} sombra={false} />
    {[-0.8, 0.8].map((x) => (
      <group key={x} position={[x, 1.85, 0]} rotation={[-1.5 + Math.sin(t * 3 + x) * 0.15, 0, 0]}>
        <Caixa p={[0, -0.45, 0]} s={[0.38, 0.9, 0.4]} cor="#7fb35f" contorno={0.035} />
      </group>
    ))}
    <group position={[0, 2.5, 0]} rotation={[0.15, Math.sin(t * 2) * 0.2, 0]}>
      <Caixa s={[1.05, 0.95, 0.95]} cor="#7fb35f" contorno={0.045} />
      {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.22, 0.08, 0.49]} s={[0.18, 0.12, 0.03]} cor="#e8f05a" contorno={0} brilho="#e8f05a" forca={0.6} sombra={false} />)}
      <Caixa p={[0, -0.25, 0.49]} s={[0.4, 0.1, 0.03]} cor="#2a3a20" contorno={0} sombra={false} />
    </group>
  </group>
);
const PI_ = Math.PI;

/** TV com tela de jogo de blocos (céu, morros, bonequinho e moeda), frente para +z. */
export const TVJogo3D: React.FC<{ t: number; pos?: V3; esc?: number; rotY?: number; caindo?: number }> = ({ t, pos = [0, 0, 0], esc = 1, rotY = 0, caindo = 0 }) => (
  <group position={pos} scale={esc} rotation={[0, rotY, 0]}>
    <Caixa p={[0, 2.6, 0]} s={[5.2, 3.2, 0.4]} cor="#222230" contorno={0.08} />
    <Caixa p={[0, 2.6, 0.21]} s={[4.7, 2.7, 0.02]} cor="#7fd3ff" contorno={0} brilho="#7fd3ff" forca={0.35} sombra={false} />
    {[[-1.6, 1.7, 1.4], [0.2, 1.75, 1.6], [1.7, 1.65, 1.2]].map(([x, y, w], i) => <Caixa key={i} p={[x, y, 0.23]} s={[w, 0.7, 0.02]} cor="#5ad35a" contorno={0} sombra={false} />)}
    <Caixa p={[-0.3 - caindo * 0.6, 2.35 - caindo * 1.0, 0.24]} s={[0.22, 0.4, 0.02]} cor="#ff5fa2" contorno={0} sombra={false} />
    <Caixa p={[1.2, 2.6 + Math.sin(t * 5) * 0.1, 0.24]} s={[0.2, 0.2, 0.02]} rot={[0, 0, Math.PI / 4]} cor={C3.amarelo} contorno={0} sombra={false} />
    <Caixa p={[0, 0.5, 0]} s={[0.4, 1.0, 0.4]} cor="#222230" contorno={0.04} />
    <Caixa p={[0, 0.05, 0]} s={[2.0, 0.1, 0.9]} cor="#222230" contorno={0.04} />
  </group>
);

/** Trenó vermelho com esquis dourados e saco de presentes (frente para +x). */
export const Treno3D: React.FC<{ pos?: V3; rot?: V3; esc?: number; saco?: boolean }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], esc = 1, saco = true }) => (
  <group position={pos} rotation={rot} scale={esc}>
    {[-0.7, 0.7].map((z) => (
      <group key={z}>
        <Caixa p={[0, 0.08, z]} s={[3.0, 0.12, 0.14]} cor={C3.amarelo} contorno={0.025} />
        <Caixa p={[1.55, 0.3, z]} s={[0.14, 0.5, 0.14]} rot={[0, 0, 0.5]} cor={C3.amarelo} contorno={0.02} />
        {[-0.8, 0.6].map((x) => <Caixa key={x} p={[x, 0.3, z]} s={[0.12, 0.4, 0.12]} cor={C3.amarelo} contorno={0.02} />)}
      </group>
    ))}
    <Caixa p={[0, 0.75, 0]} s={[2.4, 0.8, 1.6]} cor="#d62d3a" contorno={0.05} />
    <Caixa p={[-1.1, 1.3, 0]} s={[0.3, 1.0, 1.6]} cor="#d62d3a" contorno={0.04} />
    <Caixa p={[0, 1.18, 0]} s={[2.42, 0.1, 1.62]} cor={C3.amarelo} contorno={0.015} />
    {saco && <Caixa p={[-0.6, 1.7, 0]} s={[1.0, 1.0, 1.0]} cor="#8a5a3c" contorno={0.04} />}
    {saco && <Caixa p={[-0.6, 2.3, 0]} s={[0.4, 0.3, 0.4]} cor="#7a4a2a" contorno={0.03} />}
  </group>
);

/** Rena marrom com chifres e nariz (frente para +z); `come` abaixa a cabeça. */
export const Rena3D: React.FC<{ t: number; pos?: V3; rotY?: number; esc?: number; come?: number; nariz?: boolean }> = ({ t, pos = [0, 0, 0], rotY = 0, esc = 1, come = 0, nariz = false }) => (
  <group position={pos} rotation={[0, rotY, 0]} scale={esc}>
    {[[-0.35, -0.6], [0.35, -0.6], [-0.35, 0.6], [0.35, 0.6]].map(([x, z], i) => <Caixa key={i} p={[x, 0.5, z]} s={[0.22, 1.0, 0.22]} cor="#7a4a2a" contorno={0.03} />)}
    <Caixa p={[0, 1.25, 0]} s={[1.0, 0.7, 1.7]} cor="#a8703e" contorno={0.045} />
    <Caixa p={[0, 1.15, -0.9]} s={[0.15, 0.3, 0.15]} rot={[0.5, Math.sin(t * 8) * 0.4, 0]} cor="#f2e6c8" contorno={0.02} />
    <group position={[0, 1.55, 0.85]} rotation={[0.3 + come * 1.0, 0, 0]}>
      <Caixa p={[0, 0.3, 0]} s={[0.35, 0.7, 0.35]} cor="#a8703e" contorno={0.03} />
      <group position={[0, 0.7, 0.15]}>
        <Caixa s={[0.6, 0.5, 0.75]} cor="#a8703e" contorno={0.035} />
        <Caixa p={[0, -0.05, 0.42]} s={[0.22, 0.2, 0.12]} cor={nariz ? C3.vermelho : "#3a2414"} contorno={0.015} brilho={nariz ? C3.vermelho : undefined} forca={0.8} />
        {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.18, 0.08, 0.38]} s={[0.08, 0.1, 0.03]} cor={C3.linha} contorno={0} sombra={false} />)}
        {[-1, 1].map((l) => (
          <group key={l} position={[l * 0.2, 0.3, -0.1]} rotation={[0, 0, l * 0.5]}>
            <Caixa p={[0, 0.35, 0]} s={[0.08, 0.7, 0.08]} cor="#e0c89a" contorno={0.015} />
            <Caixa p={[l * 0.18, 0.45, 0]} s={[0.35, 0.07, 0.07]} cor="#e0c89a" contorno={0.012} />
          </group>
        ))}
      </group>
    </group>
  </group>
);

/** Pavê no pirex (camadas de creme e biscoito); com `rosto` vira o "tio de pavê". */
export const Pave3D: React.FC<{ pos?: V3; esc?: number; rosto?: boolean; boca?: number }> = ({ pos = [0, 0, 0], esc = 1, rosto = false, boca = 0 }) => (
  <group position={pos} scale={esc}>
    <Caixa p={[0, 0.06, 0]} s={[1.5, 0.12, 1.0]} cor="#bfe9ff" contorno={0.03} opacidade={0.7} />
    {["#f2e6c8", "#b8742a", "#f2e6c8", "#b8742a", "#fff6e6"].map((c, i) => <Caixa key={i} p={[0, 0.2 + i * 0.16, 0]} s={[1.4, 0.16, 0.92]} cor={c} contorno={i === 4 ? 0.03 : 0} />)}
    {[[-0.4, 0.2], [0.3, -0.2], [0, 0.25]].map(([x, z], i) => <Caixa key={i} p={[x, 1.0, z]} s={[0.14, 0.12, 0.14]} cor={C3.vermelho} contorno={0.01} />)}
    {rosto && (
      <group position={[0, 0.65, 0.47]}>
        {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.25, 0.12, 0]} s={[0.12, 0.16, 0.03]} cor={C3.linha} contorno={0} sombra={false} />)}
        <Caixa p={[0, -0.04, 0.01]} s={[0.4, 0.08, 0.03]} cor="#3a2414" contorno={0} sombra={false} />
        <Caixa p={[0, -0.18, 0]} s={[0.26, 0.05 + boca * 0.14, 0.03]} cor="#5a1020" contorno={0} sombra={false} />
      </group>
    )}
  </group>
);

/** Iglu de blocos de gelo envolvendo a sala (cúpula escalonada). */
export const Iglu3D: React.FC<{ pos?: V3; esc?: number }> = ({ pos = [0, 0, 0], esc = 1 }) => (
  <group position={pos} scale={esc}>
    {[[6.0, 1.2], [5.0, 1.0], [3.8, 0.9], [2.4, 0.7]].map(([w, h], i) => {
      const y = [0.6, 1.7, 2.65, 3.45][i];
      return <Caixa key={i} p={[0, y, 0]} s={[w, h, w]} cor="#e8f6ff" contorno={0.05} />;
    })}
    {[0, 1, 2, 3, 4, 5].map((i) => <Caixa key={i} p={[Math.cos(i) * 3.02, 0.6, Math.sin(i) * 3.02]} s={[0.04, 1.2, 0.04]} cor="#bcdcf0" contorno={0} sombra={false} />)}
  </group>
);

/** Ar-condicionado de parede (frente para +z). */
export const ArCondicionado3D: React.FC<{ pos?: V3; esc?: number; ligado?: boolean; t?: number }> = ({ pos = [0, 0, 0], esc = 1, ligado = false, t = 0 }) => (
  <group position={pos} scale={esc}>
    <Caixa s={[1.8, 0.6, 0.45]} cor="#f4f6fa" contorno={0.03} />
    <Caixa p={[0, -0.22, 0.24]} s={[1.6, 0.06, 0.04]} cor="#9aa5b1" contorno={0} />
    <Caixa p={[0.7, 0.15, 0.23]} s={[0.08, 0.08, 0.02]} cor={ligado ? "#5ad35a" : "#9aa5b1"} contorno={0} brilho={ligado ? "#5ad35a" : undefined} forca={0.8} />
    {ligado && [0, 1, 2].map((i) => <Caixa key={i} p={[-0.5 + i * 0.5, -0.5 - ((t * 1.5 + i * 0.3) % 1), 0.4]} s={[0.25, 0.04, 0.04]} cor="#bfe9ff" contorno={0} opacidade={0.7} sombra={false} />)}
  </group>
);

/** Pizza de bloco (deitada, frente +y): massa octogonal, queijo e calabresa. */
export const Pizza3D: React.FC<{ pos?: V3; rot?: V3; esc?: number }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], esc = 1 }) => (
  <group position={pos} rotation={rot} scale={esc}>
    {[0, Math.PI / 4].map((r) => <Caixa key={r} rot={[0, r, 0]} s={[1.1, 0.1, 1.1]} cor="#e8a85a" contorno={0.03} />)}
    {[0, Math.PI / 4].map((r) => <Caixa key={`q${r}`} p={[0, 0.06, 0]} rot={[0, r, 0]} s={[0.92, 0.04, 0.92]} cor="#ffd86b" contorno={0} />)}
    {[[0.25, 0.2], [-0.3, 0.1], [0.05, -0.32], [-0.1, 0.36], [0.33, -0.2], [-0.32, -0.25]].map(([x, z], i) => (
      <Caixa key={i} p={[x, 0.1, z]} s={[0.17, 0.04, 0.17]} cor="#d62d3a" contorno={0.012} />
    ))}
  </group>
);

import React from 'react';
import {AbsoluteFill,Audio,Sequence,staticFile,useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import tl from './MaeProfessoraV3Storyboard.json';
import {Boneco3D,Camera} from './Bloco3D';
import {Mesa3D,Caderno3D,Lapis3D,Mochila3D} from './Objetos3D';
import {CadeiraEscolar3D,SalaAula3D} from './EscolaInterior3D';
import {montarFala,Legenda3D,Marca3D} from './Camada2D';
import {useT,rampa} from './Bloco';

// Modelagem V3: mesmas funções das cinco trocas de piadas da referência,
// com diálogos próprios, família do canal e montagem de planos/contraplanos.
// Sem narração: tempos estimados para aprovação antes de nova ElevenLabs.
const F=montarFala(tl,{vel:1.05,inicio:.1}),{S,W}=F;
export const PROFESSORA_V3_PREVIA_DUR=F.fim+.2;
type V3=[number,number,number];
type Plano={pos:V3;alvo:V3;fov?:number};
type Ator=React.ComponentProps<typeof Boneco3D>&{inclina?:V3};
const cenaDe=(t:number)=>S.reduce((k,s,i)=>t>=s?i:k,0);
const suave=(t:number,a:number,b:number)=>{const q=rampa(t,a,b);return q*q*(3-2*q);};
const mistura=(a:V3,b:V3,p:number)=>a.map((v,i)=>v+(b[i]-v)*p) as V3;
const MAE:V3=[-1.5,0,-.2],FILHO:V3=[1.1,.3,.55],COLEGA:V3=[-3.9,.2,-2.7];
const ABERTO:Plano={pos:[4,4.2,13],alvo:[0,2.3,.1],fov:44};
const CLOSE_MAE:Plano={pos:[-2.7,3.5,8.6],alvo:[-1.35,2.35,-.2],fov:43};
const CLOSE_FILHO:Plano={pos:[3,3.5,8.9],alvo:[1.1,2.4,.55],fov:42};
const CLOSE_COLEGA:Plano={pos:[-5.3,3.25,6.2],alvo:[-3.9,2.4,-2.7],fov:42};
const ACHA=W(12,'orelha'),SARCASTICO=W(16,'morar');
const speaking=(t:number,k:number,a:string)=>tl.cenas[k].ator===a&&t<S[k]+tl.cenas[k].dur/1.05-.12?.25+.6*Math.abs(Math.sin(t*19)):0;

function estado(t:number){
 const k=cenaDe(t),d=t-S[k],quem=tl.cenas[k].ator;
 let cam:Plano=quem==='mae'?CLOSE_MAE:quem==='colega'?CLOSE_COLEGA:CLOSE_FILHO;
 let mae:Ator={tipo:'mae',pos:MAE,coroa:true,expr:'brava',boca:speaking(t,k,'mae'),cabeca:[.05,.25],bracoE:[-1.45,.95],bracoD:[-1.45,-.95]};
 let filho:Ator={tipo:'filho',pos:FILHO,expr:'medo',boca:speaking(t,k,'filho'),pernaE:0,pernaD:0,bracoE:[-.1,-.12],bracoD:[-.1,.12],cabeca:[0,-.35]};
 let colega:Ator={tipo:'filho',pos:COLEGA,camisaCor:'#efae43',boneCor:'#8ac958',expr:'feliz',boca:speaking(t,k,'colega'),pernaE:-Math.PI/2,pernaD:-Math.PI/2,cabeca:[0,.5],bracoE:[-.2,-.2],bracoD:[-.2,.2]};
 let mochila=false,lapisNaMao=false;
 if(k===0){filho={...filho,expr:'feliz',bracoD:[-2.2,.25],cabeca:[-.1,-.4]};cam=d<.55?ABERTO:CLOSE_FILHO;}
 if(k===1){mae={...mae,bracoE:[-1.25,-.4],bracoD:[-1.2,.5],cabeca:[.15,.3]};filho={...filho,cabeca:[.2,-.4]};if(d>2.4)cam=CLOSE_FILHO;}
 if(k===2){colega={...colega,bracoE:[-1.1,-.6],bracoD:[-1.1,.6],cabeca:[-.1,.5]};}
 if(k===3){mae={...mae,bracoD:[-1.3,.5+Math.sin(t*5)*.13],bracoE:[-1.05,-.5],cabeca:[.07,.25]};if(d>2.6)cam=ABERTO;}
 if(k===4){filho={...filho,expr:'feliz',cabeca:[-.1,.25],bracoD:[-1.1,.55]};colega={...colega,cabeca:[0,-.6]};}
 if(k===5){mae={...mae,bracoD:[-1.3,.65],cabeca:[.1,.45]};if(d>1.65)cam=CLOSE_FILHO;filho={...filho,expr:'medo',cabeca:[.2,-.4]};}
 if(k===6){colega={...colega,bracoD:[-1.45,.6],bracoE:[-1,-.3],cabeca:[-.12,.55]};}
 if(k===7){mae={...mae,bracoD:[-1.25,.45],cabeca:[.15,-.45]};if(d>1.65)cam=CLOSE_COLEGA;colega={...colega,expr:'medo',bracoE:[0,-.1],bracoD:[0,.1],boca:0,cabeca:[.2,.5]};}
 if(k===8){filho={...filho,bracoE:[-1.25,-.45],bracoD:[-1.25,.45],cabeca:[.2,Math.sin(t*4)*.25]};}
 if(k===9){mae={...mae,bracoE:[-1.45,.95],bracoD:[-1.3,.5],cabeca:[.15,.3]};}
 if(k===10){filho={...filho,cabeca:[.28,-.15+Math.sin(t*3)*.3],bracoE:[-1.4,-.4+Math.sin(t*5)*.2],bracoD:[-1.4,.4+Math.cos(t*5)*.2]};if(d>1.6)cam={pos:[3.3,5.2,9.5],alvo:[1,1.9,.75],fov:44};}
 if(k===11){
  const chega=suave(t,S[11]+1.5,S[11]+2.3);
  mae={...mae,pos:[-1.5+chega*.65,0,-.2+chega*.4],bracoD:[-1.25,.55],cabeca:[.15,.3]};
  if(d>2.8)cam=CLOSE_FILHO;
  filho={...filho,bracoE:[-1.1,-.6],bracoD:[-1.1,.6],cabeca:[-.1,-.4]};
 }
 if(k===12){
  mae={...mae,pos:[-.85,0,.2],bracoD:[-1.4,.55],cabeca:[.08,.35]};
  cam={pos:[3.6,3.7,8.2],alvo:[1,2.65,.5],fov:42};
  filho={...filho,expr:t<ACHA?'medo':'feliz',bracoD:[-1.1,.2],cabeca:[-.1,-.15]};
 }
 if(k===13){lapisNaMao=true;filho={...filho,expr:'feliz',bracoD:[-1.1,.2],segura:<Lapis3D esc={1.25}/>,bracoE:[-1.2,-.65],cabeca:[.12,-.1]};}
 if(k===14){lapisNaMao=true;mae={...mae,cabeca:[.12,.3],bracoE:[-1.45,.95],bracoD:[-1.45,-.95]};if(d>1.6)cam=CLOSE_FILHO;filho={...filho,cabeca:[.25,-.15],bracoD:[-1.1,.2],segura:<Lapis3D esc={1.25}/>};}
 if(k>=15){
  mochila=true;
  filho={...filho,pos:[1.1,0,.15],expr:'sono',inclina:[-.05,0,.03],bracoE:[-1.15,.2],bracoD:[-1.15,-.2],pernaE:Math.sin(t*7)*.08,pernaD:-Math.sin(t*7)*.08,cabeca:[.1,-.4]};
  if(k===15){cam=d<1.4?CLOSE_COLEGA:{pos:[7,4.1,3.7],alvo:[1.5,2.2,-.2],fov:46};colega={...colega,bracoD:[-1.35,.6]};}
  if(k===16){cam=d<2.1?{pos:[7,3.8,3.7],alvo:[1.4,2.3,-.1],fov:45}:CLOSE_COLEGA;filho={...filho,expr:'feliz',boca:speaking(t,k,'filho'),cabeca:[-.1,-.45]};colega={...colega,expr:'medo',boca:0,cabeca:[.16,.5]};}
  if(k===17){cam={pos:[3.4,3.7,10.3],alvo:[.45,2.2,.1],fov:44};filho={...filho,expr:'feliz',cabeca:[0,0],bracoD:[-1.25,.55]};mae={...mae,expr:'feliz',bracoE:[-1.45,.95],bracoD:[-1.45,-.95]};}
 }
 return {k,cam,mae,filho,colega,mochila,lapisNaMao};
}

const Pessoa:React.FC<{a:Ator}>=({a})=>{const {inclina=[0,0,0],pos=[0,0,0],...p}=a;return <group position={pos} rotation={inclina}><Boneco3D {...p}/></group>;};
const Cena:React.FC=()=>{
 const {t}=useT(),e=estado(t),p=e.filho.pos??FILHO,head=e.filho.cabeca??[0,0];
 return <><Camera {...e.cam}/><ambientLight intensity={.65}/><hemisphereLight args={['#e7f4ff','#dfc7a5',.65]}/>
  <directionalLight position={[5,12,8]} intensity={1.4} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12}/>
  <SalaAula3D/><Mesa3D pos={[-2,0,-2.5]}/><Caderno3D pos={[-2,1.35,-2.5]} escrita={.7}/>
  <Mesa3D pos={[1.1,0,1.65]} esc={.75}/><Caderno3D pos={[1.1,1.02,1.65]} esc={.65}/>
  <CadeiraEscolar3D pos={[1.1,0,-.5]}/><CadeiraEscolar3D pos={[-3.9,0,-2.8]}/>
  <Pessoa a={e.mae}/><Pessoa a={e.filho}/><Pessoa a={e.colega}/>
  <Boneco3D tipo='filho' pos={[4,.2,-3.5]} esc={.8} camisaCor='#9c69cf' boneCor='#ffd23f' pernaE={-Math.PI/2} pernaD={-Math.PI/2} cabeca={[0,-.4]}/>
  {e.k<=12&&!(e.k===12&&t>=ACHA+.45)&&<group position={p}><group position={[0,2.5,0]} rotation={[head[0],head[1],0]}>
   <Lapis3D pos={[.62,.23,-.02]} rot={[0,0,.15]} esc={1.25}/>
  </group></group>}
  {e.k===12&&t>=ACHA+.45&&<Lapis3D pos={mistura([p[0]+.62,p[1]+2.73,p[2]],[p[0]+1,p[1]+1.5,p[2]+.9],suave(t,ACHA+.45,ACHA+.8))} esc={1.25}/>}
  {e.mochila&&<group position={[p[0]+.45,1.5,p[2]-.85]} rotation={[0,-.2,.04]}>
   <Mochila3D esc={1.35}/>
   {Array.from({length:7},(_,i)=><Caderno3D key={i} pos={[Math.sin(i*2)*.06,.72+i*.12,0]} rot={[0,i*.08,0]} esc={.9}/>)}
  </group>}
 </>;
};

const UI:React.FC=()=>{
 const {t}=useT(),k=cenaDe(t),a=tl.cenas[k].ator;
 return <><Marca3D/>
  <div style={{position:'absolute',left:80,right:80,top:184,fontFamily:'Poppins',fontSize:55,lineHeight:1.1,fontWeight:900,color:'#ffd23f',WebkitTextStroke:'10px #1b1530',paintOrder:'stroke fill',textAlign:'center'}}>SE SUA MÃE FOSSE PROFESSORA</div>
  <div style={{position:'absolute',left:80,top:345,padding:'8px 22px',border:'5px solid #1b1530',borderRadius:17,fontFamily:'Poppins',fontSize:40,fontWeight:900,color:'white',background:a==='mae'?'#cf2d73':a==='colega'?'#996521':'#276ad4'}}>{a==='mae'?'MÃE / PROFESSORA':a==='colega'?'COLEGA':'VOCÊ'}</div>
  <Legenda3D fala={F} fim={PROFESSORA_V3_PREVIA_DUR} top={1290}/>
  <div style={{position:'absolute',left:80,right:80,bottom:100,textAlign:'center',fontFamily:'Poppins',fontSize:29,fontWeight:700,color:'#655a77'}}>PRÉVIA V3 · SEM NARRAÇÃO · TEMPOS ESTIMADOS</div>
 </>;
};
const sons=[{t:S[1]+.12,s:'risco',v:.17},{t:S[5]+.15,s:'piu',v:.19},{t:S[7]+.2,s:'risco',v:.15},{t:ACHA+.25,s:'plim',v:.24},{t:S[13]+.2,s:'pop',v:.15},{t:SARCASTICO+.4,s:'piu',v:.2}];
export const ImaginaSoProfessoraV3Previa:React.FC=()=>{
 const {fps}=useVideoConfig();return <AbsoluteFill style={{background:'#f4e7cf'}}>
  <ThreeCanvas width={1080} height={1920} shadows flat camera={{position:[4,4,12],fov:44,near:.1,far:100}}><Cena/></ThreeCanvas><UI/>
  <Audio src={staticFile('sfx/musica.wav')} volume={.035} loop/>
  {sons.map((s,i)=><Sequence key={i} from={Math.round(s.t*fps)} layout='none'><Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.v}/></Sequence>)}
 </AbsoluteFill>;
};

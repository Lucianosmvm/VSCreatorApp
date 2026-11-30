import React from 'react';
import {AbsoluteFill,Audio,Sequence,staticFile,useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import tl from './MaeProfessoraV2Storyboard.json';
import {Boneco3D,Camera,Caixa} from './Bloco3D';
import {Celular3D,Caderno3D,Mesa3D} from './Objetos3D';
import {CadeiraEscolar3D,SalaAula3D} from './EscolaInterior3D';
import {montarFala,Legenda3D,Marca3D} from './Camada2D';
import {useT,rampa,COR} from './Bloco';

// V2 aprovada como roteiro: humor de identificação e atuação; tempos ainda estimados.
const F=montarFala(tl,{vel:1.05,inicio:.1}),{S,W}=F;
export const PROFESSORA_V2_PREVIA_DUR=F.fim+.25;
type V3=[number,number,number];
type Ator=React.ComponentProps<typeof Boneco3D>&{rot?:V3};
type Plano={pos:V3;alvo:V3;fov?:number};
const idx=(t:number)=>S.reduce((k,s,i)=>t>=s?i:k,0);
const ease=(t:number,a:number,b:number)=>{const p=rampa(t,a,b);return p*p*(3-2*p);};
const fala=(t:number,k:number,ator:string)=>tl.cenas[k].ator===ator&&t<S[k]+tl.cenas[k].dur/1.05-.18?.25+.65*Math.abs(Math.sin(t*18)):0;
const BAIXAR=W(1,'baixar'),PARTIDA=W(3,'partida'),PUXA=W(5,'frente'),CHAMA=S[7]+.55,ATENDE=S[8]+.15;
const ABERTO:Plano={pos:[4.1,4.2,13.7],alvo:[0,2.35,.25],fov:44};
const FILHO_CLOSE:Plano={pos:[3.5,3.3,8.6],alvo:[1.05,2.5,.25],fov:42};
const MAE_CLOSE:Plano={pos:[-3.1,3.5,9.3],alvo:[-1.4,2.25,-.4],fov:42};
const MOBILIA=[1.05,0,1.15] as V3;
const lift=(p:V3,d:V3)=>p.map((v,i)=>v+d[i]) as V3;

function estado(t:number){
 const k=idx(t),d=t-S[k],posMesa:V3=[MOBILIA[0],0,MOBILIA[2]];
 let cam:Plano=ABERTO;
 let filho:Ator={tipo:'filho',pos:[1.05,.34,.05],expr:'medo',boca:fala(t,k,'filho'),pernaE:-Math.PI/2,pernaD:-Math.PI/2,bracoE:[-.3,-.18],bracoD:[-.3,.18]};
 let mae:Ator={tipo:'mae',pos:[-1.65,0,-.45],expr:'brava',coroa:true,boca:fala(t,k,'mae'),bracoE:[-1.45,.95],bracoD:[-1.45,-.95]};
 let esconder=0,celularFilho=false,celularMae=false,arrasto=0;
 if(k===0){
  const chega=ease(t,.45,1.15);
  mae={...mae,pos:[-.55-chega*1.1,0,-1.6+chega*1.15],bracoE:[-.2,-.2],bracoD:[-.2,.2]};
  filho={...filho,expr:'feliz',pernaE:-Math.PI/2,pernaD:-Math.PI/2,bracoE:[-2.6,-.45],bracoD:[-2.6,.45],cabeca:[-.12,.12]};
  cam=d<1.5?{pos:[3.3,4,11.5],alvo:[.35,2.05,.4],fov:46}:ABERTO;
 }
 if(k===1){
  const desce=ease(t,BAIXAR,BAIXAR+.4);
  filho={...filho,pernaE:-Math.PI/2*(1-desce),pernaD:-Math.PI/2*(1-desce),bracoE:[-.3,-.1],bracoD:[-.3,.1],cabeca:[desce*.15,-.5]};
  mae={...mae,bracoD:[-1.25,.55],cabeca:[.1,.3]};
  cam=d<1.4?ABERTO:{pos:[-3.7,3.7,10.8],alvo:[-.2,2.3,.1],fov:43};
 }
 if(k===2){
  cam=FILHO_CLOSE;filho={...filho,pernaE:0,pernaD:0,bracoE:[-1.3,-.7],bracoD:[-1.3,.7],cabeca:[-.13,-.2]};
 }
 if(k===3){
  cam=d<1.7?MAE_CLOSE:ABERTO;
  mae={...mae,bracoE:[-1.45,.95],bracoD:[-1.1,.4],cabeca:[.1,.35]};
  filho={...filho,pernaE:0,pernaD:0,bracoE:[-.05,-.12],bracoD:[-.05,.12],cabeca:[.23,-.2]};
 }
 if(k===4){
  cam=FILHO_CLOSE;filho={...filho,pernaE:0,pernaD:0,bracoD:[-2.1,.65],bracoE:[-.3,-.2],cabeca:[-.1,-.5]};
 }
 if(k===5){
  arrasto=ease(t,PUXA-.1,PUXA+.8);
  const perto:V3=[-.65*arrasto,0,-1.9*arrasto];
  filho={...filho,pos:lift([1.05,.34,.05],perto),pernaE:0,pernaD:0,cabeca:[.2,-.25],bracoE:[-1.4,-.3],bracoD:[-1.4,.3]};
  mae={...mae,pos:[-1.65,0,-.45-arrasto*.6],bracoD:[-1.3,.45],cabeca:[0,.25]};
  posMesa[0]+=-.65*arrasto;posMesa[2]+=-1.9*arrasto;
  esconder=ease(t,PUXA+.9,PUXA+1.4);
  cam=d<1.25?ABERTO:{pos:[3.8,4.8,12.7],alvo:[-.2,2.1,-.7],fov:44};
 }
 if(k>=6){
  posMesa[0]-=.65;posMesa[2]-=1.9;
  filho={...filho,pos:[.4,.34,-1.85],pernaE:0,pernaD:0,bracoE:[-.5,-.2],bracoD:[-.5,.2],cabeca:[0,-.25]};
  mae={...mae,pos:[-1.65,0,-1.05],bracoE:[-.2,-.2],bracoD:[-.2,.2]};
  celularFilho=true;
  cam={pos:[3.2,3.4,9.6],alvo:[-.25,2.2,-1.0],fov:43};
 }
 if(k===6){filho={...filho,expr:'feliz',bracoD:[-1.25,.25],segura:<Celular3D pos={[0,.08,.12]} rot={[1.25,0,0]} esc={1.4}/>};}
 if(k===7){
  cam=d<.7?MAE_CLOSE:{pos:[1.8,3.8,10.8],alvo:[-.45,2.2,-.7],fov:43};
  celularMae=t>=CHAMA;
  mae={...mae,cabeca:[.15,.25],bracoD:[-1.15,.4],segura:celularMae?<Celular3D pos={[0,.08,.12]} rot={[1.15,0,0]} esc={1.4}/>:undefined};
  filho={...filho,expr:t<CHAMA?'feliz':'medo',cabeca:[0,-.55],bracoD:[-1.3,.1],segura:<Celular3D pos={[0,.08,.12]} rot={[1.3,0,0]} esc={1.4}/>};
 }
 if(k===8){
  cam=d<1.5?{pos:[-3.5,3.6,9.3],alvo:[-1.1,2.3,-1.0],fov:42}:ABERTO;
  celularMae=true;
  // Celular à altura do ouvido, compensado no braço para não atravessar o rosto.
  mae={...mae,bracoD:[-2.55,.15],segura:<Celular3D pos={[.12,.08,.12]} rot={[2.55,0,.1]} esc={1.25}/>,cabeca:[.04,.4]};
  filho={...filho,cabeca:[.12,-.45],bracoD:[-.7,.25],segura:<Celular3D pos={[0,.08,.12]} rot={[.7,0,0]} esc={1.3}/>};
 }
 if(k===9){
  cam={pos:[2.7,3.5,9.3],alvo:[.15,2.1,-1.2],fov:43};
  esconder=ease(t,S[9]+.15,S[9]+.65);
  mae={...mae,expr:'feliz',bracoE:[-1.45,.95],bracoD:[-1.45,-.95]};
  filho={...filho,cabeca:[.1,0],bracoE:[-1.4,-.25],bracoD:[-1.4,.25]};
 }
 return {k,cam,filho,mae,posMesa,esconder,celularFilho,celularMae,arrasto};
}

const Pessoa:React.FC<{a:Ator}>=({a})=>{const {rot=[0,0,0],...p}=a;return <group rotation={rot}><Boneco3D {...p}/></group>;};
const Cena:React.FC=()=>{
 const {t}=useT(),e=estado(t),colegas=e.k>=3;
 return <><Camera {...e.cam}/><ambientLight intensity={.65}/><hemisphereLight args={['#e7f4ff','#dfc7a5',.65]}/>
  <directionalLight position={[5,12,8]} intensity={1.4} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12}/>
  <SalaAula3D/>
  <Mesa3D pos={[-2.1,0,-2.6]}/><Caderno3D pos={[-2.1,1.35,-2.6]} escrita={.8}/>
  <Pessoa a={e.mae}/><Pessoa a={e.filho}/>
  <group position={e.posMesa}><Mesa3D esc={.77}/><CadeiraEscolar3D pos={[0,0,-1.1]}/>
   <Caderno3D pos={[0,1.03,0]} esc={.7}/>
  </group>
  {e.esconder>0&&<group position={[e.filho.pos![0],1.4+e.esconder*.9,e.filho.pos![2]+.58]} rotation={[Math.PI/2,0,0]}><Caderno3D esc={.85} escrita={.4}/></group>}
  {[-3.3,3.3].map((x,i)=><group key={x} position={[x,.2,-3.5]} rotation={[0,colegas?(i?-.45:.45)*ease(t,S[3],S[3]+.5):0,0]}><Boneco3D tipo='filho' esc={.8} pernaE={-Math.PI/2} pernaD={-Math.PI/2} camisaCor={i?'#9c69cf':'#efae43'} boneCor={i?'#efae43':'#8ac958'} expr='feliz' cabeca={[0,colegas?(i?-.65:.65):0]} boca={e.k===3?.15:0}/></group>)}
  {e.k===7&&t>=CHAMA&&[-1,1].map(l=><group key={l} position={[-1.65+l*.9,2.4,-.35]} rotation={[0,0,Math.sin(t*25)*.13]}><Caixa s={[.06,.45,.06]} cor={COR.amarelo} contorno={.01}/></group>)}
 </>;
};

const contorno={WebkitTextStroke:'10px #1b1530',paintOrder:'stroke fill' as const};
const UI:React.FC=()=>{
 const {t}=useT(),k=idx(t),mae=tl.cenas[k].ator==='mae';
 return <><Marca3D/>
  <div style={{position:'absolute',left:80,top:190,fontFamily:'Poppins',fontWeight:900,fontSize:43,padding:'8px 22px',borderRadius:17,border:'5px solid #1b1530',background:mae?'#cf2d73':'#276ad4',color:'white'}}>{mae?'MÃE / PROFESSORA':'VOCÊ'}</div>
  {k===0&&<div style={{position:'absolute',left:80,right:80,top:300,fontFamily:'Poppins',fontWeight:900,fontSize:70,color:COR.amarelo,textAlign:'center',...contorno}}>SUA MÃE É A PROFESSORA</div>}
  {k===3&&t>PARTIDA-.2&&<div style={{position:'absolute',left:80,right:80,top:320,fontFamily:'Poppins',fontWeight:800,fontSize:66,color:COR.amarelo,textAlign:'center',...contorno}}>👀</div>}
  {k===7&&t>CHAMA&&<div style={{position:'absolute',left:100,right:100,top:330,border:'7px solid #1b1530',borderRadius:25,padding:'18px 25px',background:'#f7fff9',fontFamily:'Poppins',fontWeight:900,textAlign:'center',fontSize:46,color:'#1b1530'}}>📱 CELULAR DA MÃE<br/><span style={{fontSize:40,color:'#27874e'}}>SEU FILHO LIGANDO</span></div>}
  <Legenda3D fala={F} fim={PROFESSORA_V2_PREVIA_DUR} top={1290}/>
  <div style={{position:'absolute',bottom:100,left:70,right:70,fontFamily:'Poppins',fontSize:30,fontWeight:700,textAlign:'center',color:'#655a77'}}>PRÉVIA V2 · SEM NARRAÇÃO</div>
 </>;
};
const sons=[{t:BAIXAR+.3,s:'risco',v:.3},{t:PARTIDA,s:'piu',v:.3},{t:PUXA,s:'freio',v:.25},{t:CHAMA,s:'plim',v:.35},{t:CHAMA+.38,s:'plim',v:.3},{t:CHAMA+.76,s:'plim',v:.35},{t:ATENDE,s:'pop',v:.22}];
export const ImaginaSoProfessoraV2Previa:React.FC=()=>{
 const {fps}=useVideoConfig();
 return <AbsoluteFill style={{background:'#f4e7cf'}}>
  <ThreeCanvas width={1080} height={1920} shadows flat camera={{position:[4,4,13],fov:44,near:.1,far:100}}><Cena/></ThreeCanvas><UI/>
  <Audio src={staticFile('sfx/musica.wav')} volume={.06} loop/>
  {sons.map((s,i)=><Sequence key={i} from={Math.round(s.t*fps)} layout='none'><Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.v}/></Sequence>)}
 </AbsoluteFill>;
};

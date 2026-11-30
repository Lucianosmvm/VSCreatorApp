import React from 'react';
import {AbsoluteFill,Audio,Sequence,staticFile,useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import tl from '../../public/videos/imagina-so-15-superpoderes-com-defeito-mwz2iaro/timeline.json';
import {Boneco3D,Caixa,Camera,Brilhos,Mundo3D,Poeira} from './Bloco3D';
import {UniformeVazio3D,Pote3D,VasoSanitario3D,Mesa3D,Mochila3D,Caderno3D,Poof3D,Portal3D,Moeda3D} from './Objetos3D';
import {SalaAula3D,CadeiraEscolar3D} from './EscolaInterior3D';
import {Mercado3D} from './Cenarios3D';
import {montarFala,Legenda3D,Marca3D} from './Camada2D';
import {useT,rampa} from './Bloco';

const F=montarFala(tl,{vel:1.05,inicio:.1}),{S,W}=F;
export const PODERES_DUR=F.fim+.2;
const SOME=S[0]+.25,MOCHILA=W(3,'banheiro'),MUSICA=W(5,'musiquinha'),ABRE=W(6,'abrir'),QUEBRA=W(7,'mesa'),BURACO=W(7,'chão'),VENDEDOR=W(9,'invisível');
type V3=[number,number,number];
const cenaDe=(t:number)=>S.reduce((k,s,i)=>t>=s?i:k,0);
const smooth=(t:number,a:number,b:number)=>{const x=rampa(t,a,b);return x*x*(3-2*x);};
const CENA:React.FC=()=>{
 const {t}=useT(),k=cenaDe(t),d=t-S[k];
 let pos:V3=[3,4.2,11],alvo:V3=[0,2.1,0],fov=45;
 let filho:React.ComponentProps<typeof Boneco3D>={tipo:'filho',pos:[0,0,0],expr:'feliz',cabeca:[-.06,0],bracoE:[-.3,-.2],bracoD:[-.3,.2],boca:k===8&&t>=W(8,'Quero')?.2+.6*Math.abs(Math.sin(t*19)):0};
 let atores:React.ReactNode=null,objetos:React.ReactNode=null;
 let fundo:React.ReactNode=<Mundo3D t={t}/>;
 if(k<=1){
  const x=k===0?Math.sin(d*3)*.7:0;
  filho={...filho,pos:[x,Math.abs(Math.sin(t*9))*.08,0]};
  pos=d<1.2?[2.5,4.2,11]:[1.8,3.8,8.5];alvo=[0,2.2,0];
  atores=<>{k===0&&t>=SOME?<UniformeVazio3D t={t} pos={filho.pos} correndo/>:<Boneco3D {...filho} bracoE={[-1.3,-.7]} bracoD={[-1.3,.7]}/>}<Boneco3D tipo='filho' pos={[-2.8,0,-1.2]} camisaCor='#efad43' boneCor='#8ac958' expr='medo' cabeca={[.12,.5]} bracoD={[-1.1,.65]}/></>;
  objetos=<><Poof3D t={t} t0={k===0?SOME:S[1]} pos={[0,1.6,0]}/>{k===1&&<Brilhos t={t} pos={[0,2.8,0]} raio={.9}/>}</>;
 }
 if(k===2){
  fundo=<SalaAula3D/>;pos=d<1.8?[4,4.7,12]:[2.5,3.6,8.5];
  const aparece=d>.45;
  atores=aparece?<Boneco3D {...filho} bracoE={[-1.3,-.7]} bracoD={[-1.3,.7]}/>:null;
  objetos=<><Portal3D t={t} pos={[0,.1,-.7]} forca={Math.max(.1,1-d/2.3)} esc={.85}/><Poof3D t={t} t0={S[2]+.45} pos={[0,1.5,0]}/><Mochila3D pos={[2,1.1,-1]} esc={Math.max(.01,1-smooth(d,1.7,2.3))}/><Caderno3D pos={[-2,1.02,1.6]} esc={.65}/></>;
 }
 if(k===3){
  pos=d<1.9?[4,4.7,10.5]:[4.5,4.2,11];alvo=[.5,1.6,0];fov=46;
  fundo=<><Caixa p={[0,-.15,0]} s={[14,.25,14]} cor='#ddeaf0'/><Caixa p={[0,2.7,-2]} s={[12,5.4,.2]} cor='#9edfd8'/>{Array.from({length:9},(_,i)=><Caixa key={i} p={[-5+i*1.3,.001,0]} s={[.025,.01,12]} cor='#a8bdc4' contorno={0}/>)}<Caixa p={[-3,1.5,-1.6]} s={[.15,3.1,.5]} cor='#8c6747'/><Caixa p={[-3,3.1,-.2]} s={[.15,.15,3.3]} cor='#8c6747'/></>;
  const q=smooth(t,MOCHILA-.5,MOCHILA+.3);
  atores=<Boneco3D {...filho} pos={[2.1,0,-.4]} expr='medo' cabeca={[.3,-.5]} bracoD={[-1.3,.6]}/>;
  objetos=<><VasoSanitario3D pos={[-.7,0,0]} esc={1.4}/><group position={[-.7,3.9-q*2.15,.35]} rotation={[0,0,Math.sin(q*Math.PI)*.5]} scale={Math.max(.01,q)}><Mochila3D esc={1.05}/></group><Poof3D t={t} t0={MOCHILA-.25} pos={[-.7,2.6,.3]}/></>;
 }
 if(k===4||k===5){
  fundo=<SalaAula3D/>;pos=k===4&&d<1.9?[2.2,3.6,8.5]:[0,4.4,14];alvo=[0,2.1,0];fov=45;
  atores=<><Boneco3D {...filho} pos={[0,.2,.5]} expr={k===4?'feliz':'medo'} cabeca={[k===5?.2:-.15,Math.sin(t*3)*.07]} bracoE={[-1.45,.95]} bracoD={[-1.45,-.95]} pernaE={-Math.PI/2} pernaD={-Math.PI/2}/>{[-1,1].map((l,i)=><Boneco3D key={l} tipo='filho' pos={[l*2.7,.2,-.5]} pernaE={-Math.PI/2} pernaD={-Math.PI/2} camisaCor={i?'#b784df':'#f2b444'} boneCor={i?'#ed648b':'#8ac958'} cabeca={[k===5?Math.sin(t*7)*.13:0,-l*.12]} boca={k===5?.25:0} bracoD={[-1.2,.3]}/>)}</>;
  objetos=<>{[-1,0,1].map(l=><React.Fragment key={l}><Mesa3D pos={[l*2.7,0,l===0?1.6:.6]} esc={.7}/><Caderno3D pos={[l*2.7,.93,l===0?1.6:.6]} esc={.65} escrita={.7}/><CadeiraEscolar3D pos={[l*2.7,0,l===0?0:-1]}/></React.Fragment>)}{k===4&&<Brilhos t={t} pos={[0,3.2,.5]} raio={1.3}/>}</>;
 }
 if(k===6||k===7){
  const q=k===7?smooth(t,QUEBRA,QUEBRA+.6):0,queda=k===7?smooth(t,BURACO-.3,BURACO+.4):0;
  pos=k===6&&d<1.8?[2.2,3.7,8.7]:[3.5,4.6,10.6];alvo=[0,1.8,0];
  if(k===7&&queda>.4){pos=[2.8,4.8,10.5];alvo=[0,.9,.3];}
  atores=<group position={[0,-queda*1.7,0]}><Boneco3D {...filho} expr={k===7?'medo':'feliz'} boca={k===7?.7:0} bracoE={[-1.1,-.5]} bracoD={[-1.1,.5]} cabeca={[k===7?.15:-.15,0]}/></group>;
  objetos=<><Mesa3D pos={[0,0,1.3]} quebra={q}/><Pote3D pos={[1.05,1.4-queda*.7,1.1]} esc={1.1} tampa={smooth(t,ABRE,ABRE+.6)}/>{q>0&&<Poeira t={t} t0={QUEBRA} pos={[0,.6,1.2]}/>}<Caixa p={[0,.025,.1]} s={[Math.max(.01,queda*2.3),.03,Math.max(.01,queda*1.7)]} cor='#30233c' contorno={.05}/>{[-1,1].map(l=><group key={l} position={[l*1.3,.035,.7]}><Caixa s={[q*.9,.015,.06]} rot={[0,l*.5,0]} cor='#31243d' contorno={0}/><Caixa p={[l*.4,0,.2]} s={[q*.6,.015,.05]} rot={[0,-l*.4,0]} cor='#31243d' contorno={0}/></group>)}</>;
 }
 if(k>=8){
  pos=k===8&&d<1.6?[4,4.1,11]:[2.2,3.8,10];alvo=[0,2.1,.2];
  fundo=<><Caixa p={[0,-.15,0]} s={[35,.25,35]} cor='#d6d9e8'/><Mercado3D pos={[0,0,-3.8]}/></>;
  const sumiu=k===9&&t>VENDEDOR;
  atores=<><Boneco3D {...filho} pos={[-1.7,0,.3]} expr={k===8?'brava':k===9?'medo':'feliz'} cabeca={[0,.4]} bracoD={[-1.3,.6]} bracoE={[-.7,-.2]}/>{sumiu?<UniformeVazio3D t={t} pos={[1.4+Math.sin(d*3)*.15,0,-.2]} cor='#45af82' calca='#49406e' correndo/>:<Boneco3D tipo='pai' pos={[1.4,0,-.2]} camisaCor='#45af82' calcaCor='#49406e' expr='medo' cabeca={[.05,-.35]} bracoE={[-1.2,-.5]} bracoD={[-1.2,.5]}/>}</>;
  objetos=<><Poof3D t={t} t0={VENDEDOR} pos={[1.4,1.7,-.2]}/>{k===8&&<Moeda3D pos={[-1.1,1.3,1.1]} esc={.6}/>}</>;
  if(k===10){
   const q=smooth(d,1.5,3.4);pos=[2.5,4,11];
   atores=<><Boneco3D {...filho} pos={[-1.7,0,.3]} bracoD={[-1.3,.6]} bracoE={[-1.3,-.6]}/><UniformeVazio3D t={t} pos={[1.2-q*1.2,Math.abs(Math.sin(t*9))*.1,-.2+q*7]} cor='#45af82' calca='#49406e' correndo/></>;
  }
 }
 return <><Camera pos={pos} alvo={alvo} fov={fov}/><ambientLight intensity={.65}/><hemisphereLight args={['#e5f3ff','#c9af8e',.65]}/><directionalLight position={[5,12,8]} intensity={1.4} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-16}/>{fundo}{atores}{objetos}</>;
};
const UI:React.FC=()=>{const {t}=useT(),k=cenaDe(t),d=t-S[k];return <><Marca3D/>
 <div style={{position:'absolute',left:70,right:70,top:190,fontFamily:'Poppins',fontWeight:900,fontSize:65,lineHeight:1.08,color:'#ffd23f',WebkitTextStroke:'11px #1b1530',paintOrder:'stroke fill',textAlign:'center'}}>SUPERPODERES<br/>COM DEFEITO!</div>
 {k===1&&<div style={{position:'absolute',top:450,left:130,right:130,display:'flex',gap:20,justifyContent:'center'}}>{['⚡','🧠','💪'].map((x,i)=><div key={x} style={{background:'#fff4d4',border:'7px solid #1b1530',borderRadius:25,padding:'15px 30px',fontSize:80,transform:`rotate(${Math.sin(t*4+i)*8}deg)`}}>{x}</div>)}</div>}
 {k===5&&[150,465,780].map((x,i)=><div key={x} style={{position:'absolute',left:x,top:530+Math.sin(t*7)*12,width:155,padding:'12px 0',background:'white',border:'7px solid #1b1530',borderRadius:45,fontSize:73,color:i===1?'#ec4c9d':'#7854c7',textAlign:'center',fontWeight:900}}>♫</div>)}
 {k>=8&&<div style={{position:'absolute',top:365,left:260,right:260,padding:12,border:'6px solid #1b1530',borderRadius:20,background:'#7849b0',color:'white',fontFamily:'Poppins',fontWeight:900,fontSize:40,textAlign:'center'}}>LOJA DE PODERES</div>}
 {k===10&&d<1.6&&<div style={{position:'absolute',top:490,left:115,right:115,padding:20,border:'7px solid #1b1530',borderRadius:22,background:'white',fontFamily:'Poppins',fontWeight:900,fontSize:42,color:'#1b1530',textAlign:'center'}}>💬 PODER + DEFEITO</div>}
 <Legenda3D fala={F} fim={PODERES_DUR}/>
 </>;};
const sons=[{t:SOME,s:'pop'},{t:S[1],s:'whoosh'},{t:S[2]+.45,s:'aura'},{t:MOCHILA,s:'erro'},{t:S[4],s:'plim'},{t:S[5]+.1,s:'piu'},{t:S[5]+.7,s:'piu'},{t:S[5]+1.3,s:'piu'},{t:ABRE,s:'pop'},{t:QUEBRA,s:'impacto'},{t:BURACO,s:'grave'},{t:S[8],s:'risco'},{t:VENDEDOR,s:'pop'},{t:S[10]+2.4,s:'whoosh'}];
export const ImaginaSoPoderes3D:React.FC=()=>{const {fps}=useVideoConfig();return <AbsoluteFill style={{background:'#c7e7ff'}}><ThreeCanvas width={1080} height={1920} shadows flat camera={{position:[3,4,11],fov:45,near:.1,far:150}}><CENA/></ThreeCanvas><UI/>{tl.cenas.map((c,i)=><Sequence key={c.audio} from={Math.round(S[i]*fps)} layout='none'><Audio src={staticFile('videos/imagina-so-15-superpoderes-com-defeito-mwz2iaro/'+c.audio)} playbackRate={F.vel}/></Sequence>)}<Audio src={staticFile('sfx/musica.wav')} loop volume={.035}/>{sons.map((s,i)=><Sequence key={i} from={Math.max(0,Math.round(s.t*fps))} layout='none'><Audio src={staticFile(`sfx/${s.s}.wav`)} volume={.18}/></Sequence>)}</AbsoluteFill>;};

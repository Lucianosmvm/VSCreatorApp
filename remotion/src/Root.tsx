import { Composition } from "remotion";
import { Shorts } from "./Shorts";
import { TIMELINE_VAZIA, type Timeline } from "./tipos";
import { VIDEOS } from "./videos";
import { PIXELANDIA } from "./pixelandia/registro";
import { PixelandiaVideo } from "./pixelandia/Pixelandia";
import { ImaginaSoMae3D, MAE_3D_DUR } from "./imaginaso/MaeRpg3D";
import { ImaginaSoDona3D, DONA_3D_DUR } from "./imaginaso/MaeDona3D";
import { ImaginaSoPai3D, PAI_3D_DUR } from "./imaginaso/PaiRobux3D";
import { ImaginaSoVelocidade3D, VEL_3D_DUR } from "./imaginaso/Velocidade3D";
import { ImaginaSoAvo3D, AVO_3D_DUR } from "./imaginaso/Avo3D";
import { ImaginaSoQI3D, QI_3D_DUR } from "./imaginaso/QI3D";
import { ImaginaSoQIInfinito3D, QI_INFINITO_DUR } from "./imaginaso/QIInfinito3D";
import { ImaginaSoMentiras3D, MENTIRAS_DUR } from "./imaginaso/Mentiras3D";
import { ImaginaSoMaeGameplay3D, MAE_GAMEPLAY_DUR } from "./imaginaso/MaeFlorestaGameplay3D";
import { ImaginaSoUber3D, UBER_3D_DUR } from "./imaginaso/MaeUber3D";
import { ImaginaSoInternet3D, INTERNET_3D_DUR } from "./imaginaso/Internet3D";
import { ImaginaSoDinos3D, DINOS_3D_DUR } from "./imaginaso/Dinos3D";
import { ImaginaSoProfessora3D, PROFESSORA_DUR } from "./imaginaso/MaeProfessora3D";
import { ImaginaSoProfessoraV2Previa, PROFESSORA_V2_PREVIA_DUR } from "./imaginaso/MaeProfessoraV2";
import { ImaginaSoProfessoraV3Previa, PROFESSORA_V3_PREVIA_DUR } from "./imaginaso/MaeProfessoraV3";
import { ImaginaSoProfessoraV4Previa, PROFESSORA_V4_PREVIA_DUR } from "./imaginaso/MaeProfessoraV4";
import { ImaginaSoPoderes3D, PODERES_DUR } from "./imaginaso/PoderesDefeito3D";
import { ImaginaSoFuturo3D, FUTURO_DUR } from "./imaginaso/Futuro3D";
import { ImaginaSoLagPrevia, LAG_PREVIA_DUR } from "./imaginaso/Lag3D";

import { ImaginaSoLag3D, LAG_DUR } from "./imaginaso/LagNarrado3D";

const metadados = ({ props }: { props: Timeline }) => ({
  fps: props.fps,
  width: props.largura,
  height: props.altura,
  durationInFrames: Math.max(1, Math.round(props.duracao * props.fps)),
});

// Tamanho, fps e duração saem da própria timeline: o vídeo dura exatamente o
// que a narração dura.
export const Root: React.FC = () => (
  <>
  <Composition
    id="Shorts"
    component={Shorts}
    defaultProps={TIMELINE_VAZIA}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={90}
    calculateMetadata={metadados}
  />
  <Composition id="imagina-so-01-3d" component={ImaginaSoMae3D} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(MAE_3D_DUR * 30)} />
  <Composition id="imagina-so-02-3d" component={ImaginaSoDona3D} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(DONA_3D_DUR * 30)} />
  <Composition id="imagina-so-03-3d" component={ImaginaSoPai3D} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(PAI_3D_DUR * 30)} />
  <Composition id="imagina-so-04-3d" component={ImaginaSoVelocidade3D} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(VEL_3D_DUR * 30)} />
  <Composition id="imagina-so-05-3d" component={ImaginaSoAvo3D} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(AVO_3D_DUR * 30)} />
  <Composition id="imagina-so-06-3d" component={ImaginaSoQI3D} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(QI_3D_DUR * 30)} />
  <Composition id="imagina-so-07-3d" component={ImaginaSoQIInfinito3D} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(QI_INFINITO_DUR * 30)} />
  <Composition id="imagina-so-08-3d" component={ImaginaSoMentiras3D} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(MENTIRAS_DUR * 30)} />
  <Composition id="imagina-so-09-3d" component={ImaginaSoMaeGameplay3D} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(MAE_GAMEPLAY_DUR * 30)} />
  <Composition id="imagina-so-10-3d" component={ImaginaSoUber3D} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(UBER_3D_DUR * 30)} />
  <Composition id="imagina-so-11-3d" component={ImaginaSoInternet3D} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(INTERNET_3D_DUR * 30)} />
  <Composition id="imagina-so-12-3d" component={ImaginaSoDinos3D} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(DINOS_3D_DUR * 30)} />
  <Composition id="imagina-so-14-3d" component={ImaginaSoProfessora3D} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(PROFESSORA_DUR * 30)} />
  <Composition id="imagina-so-14-v2-previa" component={ImaginaSoProfessoraV2Previa} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(PROFESSORA_V2_PREVIA_DUR * 30)} />
  <Composition id="imagina-so-14-v3-previa" component={ImaginaSoProfessoraV3Previa} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(PROFESSORA_V3_PREVIA_DUR * 30)} />
  <Composition id="imagina-so-14-v4-3d" component={ImaginaSoProfessoraV4Previa} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(PROFESSORA_V4_PREVIA_DUR * 30)} />
  <Composition id="imagina-so-15-3d" component={ImaginaSoPoderes3D} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(PODERES_DUR * 30)} />
  <Composition id="imagina-so-16-3d" component={ImaginaSoFuturo3D} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(FUTURO_DUR * 30)} />
  <Composition id="imagina-so-17-previa" component={ImaginaSoLagPrevia} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(LAG_PREVIA_DUR * 30)} />
  <Composition id="imagina-so-17-3d" component={ImaginaSoLag3D} width={1080} height={1920} fps={30}
    durationInFrames={Math.ceil(LAG_DUR * 30)} />
  {VIDEOS.map((v) => (
    <Composition
      key={v.id}
      id={v.id}
      component={v.componente}
      defaultProps={v.timeline}
      width={v.timeline.largura}
      height={v.timeline.altura}
      fps={v.timeline.fps}
      durationInFrames={Math.max(1, Math.round(v.timeline.duracao * v.timeline.fps))}
    />
  ))}
  {/* Estilo "Mundo Pixelândia" (ferramentas/pixelandia/filmar.mjs) */}
  {PIXELANDIA.map((d) => (
    <Composition
      key={d.id}
      id={d.id}
      component={PixelandiaVideo}
      defaultProps={d}
      width={d.largura}
      height={d.altura}
      fps={d.fps}
      durationInFrames={Math.max(1, Math.round(d.duracao * d.fps))}
    />
  ))}
  </>
);

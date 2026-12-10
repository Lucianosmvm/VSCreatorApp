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
import { ImaginaSoMaeJoga3D, MAE_JOGA_DUR } from "./imaginaso/MaeJoga3D";
import { ImaginaSoPapaiNoel3D, NOEL_DUR } from "./imaginaso/PapaiNoel3D";
import { ImaginaSoAmigoSecreto3D, AMIGO_DUR } from "./imaginaso/AmigoSecreto3D";
import { ImaginaSoPresente3D, PRESENTE_DUR } from "./imaginaso/PresenteMagico3D";
import { LaEmCasaEp01, EP01_DUR, EP01_SHORTS, LaEmCasaEp01Short, curtoDur } from "./laemcasa/Ep01MaeAdmin";
import { LaEmCasaEp02, EP02_DUR, EP02_SHORTS, LaEmCasaEp02Short } from "./laemcasa/Ep02NatalVo";
import { LaEmCasaEp03, EP03_DUR, EP03_SHORTS, LaEmCasaEp03Short } from "./laemcasa/Ep03SemInternet";
import { duracaoCorte } from "./laemcasa/Kit";
import { ImaginaSoVoTikTok3D, VO_TIKTOK_DUR } from "./imaginaso/VoTikTok3D";
import { ImaginaSoNatal3D, NATAL_3D_DUR } from "./imaginaso/Natal3D";
import { ImaginaSoExpressoes3D, EXPRESSOES_DUR } from "./imaginaso/Expressoes3D";
import { ImaginaSoCelularDez3D, CELULAR_DEZ_DUR } from "./imaginaso/CelularDez3D";
import { ImaginaSoPararTempo3D, PARAR_TEMPO_DUR } from "./imaginaso/PararTempo3D";
import { ImaginaSoRealPiscada3D, REAL_PISCADA_DUR } from "./imaginaso/RealPiscada3D";
import { ImaginaSoMelhorAmigo3D, MELHOR_AMIGO_DUR } from "./imaginaso/MelhorAmigo3D";
import { ImaginaSoCachorroMae3D, CACHORRO_MAE_DUR } from "./imaginaso/CachorroMae3D";
import { ImaginaSoDesenhoReal3D, DESENHO_REAL_DUR } from "./imaginaso/DesenhoReal3D";
import { ImaginaSoAnoNovo3D, ANO_NOVO_DUR } from "./imaginaso/AnoNovo3D";
import { ImaginaSoImpostor3D, IMPOSTOR_DUR } from "./imaginaso/Impostor3D";
import { ImaginaSoQualPorta3D, PORTA_DUR } from "./imaginaso/QualPorta3D";
import { ImaginaSoVoltaNoTempo3D, ImaginaSoVoltaNoTempo3Dv2, VOLTA_DUR } from "./imaginaso/VoltaNoTempo3D";
import { ImaginaSoPresoNoPassado16x9, PRESO_DUR } from "./imaginaso/PresoNoPassado16x9";
import { ImaginaSoPresoNoShort3D, SHORT_DUR } from "./imaginaso/PresoNoShort3D";
import { ImaginaSoQuartoDez3D, QUARTO_DEZ_DUR } from "./imaginaso/QuartoDez3D";
import { ImaginaSoMaeMinecraft3D, MAE_MINECRAFT_DUR } from "./imaginaso/MaeMinecraft3D";
import { ImaginaSoVoarFeliz3D, VOAR_FELIZ_DUR } from "./imaginaso/VoarFeliz3D";
import { ImaginaSoNuncaParar3D, NUNCA_PARAR_DUR } from "./imaginaso/NuncaParar3D";
import { ImaginaSoMaeYoutube3D, MAE_YOUTUBE_DUR } from "./imaginaso/MaeYoutube3D";
import { ImaginaSoMaeYoutubeV2, MAE_YOUTUBE_V2_DUR } from "./imaginaso/MaeYoutubeV2";
import { ImaginaSoMaeObrigaJogar3D, MAE_OBRIGA_DUR } from "./imaginaso/MaeObrigaJogar3D";
import { ImaginaSoPaiBarraVida3D, PAI_VIDA_DUR } from "./imaginaso/PaiBarraVida3D";
import { ImaginaSoTheWorld3D, THE_WORLD_DUR } from "./imaginaso/TheWorld3D";
import { ImaginaSoInfinitoGojo3D, INFINITO_DUR } from "./imaginaso/InfinitoGojo3D";
import { ImaginaSoMaeDupla3D, MAE_DUPLA_DUR } from "./imaginaso/MaeDupla3D";
import { ImaginaSoVoComida3D, VO_COMIDA_DUR } from "./imaginaso/VoComida3D";
import { ImaginaSoLongo01, LONGO01_DUR } from "./imaginaso/Longo01MundoRoblox";
import { ComoFuncionaMotor4T, MOTOR4T_DUR } from "./comofunciona/Motor4T";
import { ComoFuncionaTeclado, TECLADO_DUR } from "./comofunciona/Teclado";
import { ComoFuncionaCambio, ComoFuncionaCambioNarrado, CAMBIO_DUR, CAMBIO_NARRADO_DUR } from "./comofunciona/Cambio";
import { ComoFuncionaTurbo, ComoFuncionaTurboNarrado, TURBO_DUR, TURBO_NARRADO_DUR } from "./comofunciona/Turbo";
import { ComoFuncionaABS, ComoFuncionaABSNarrado, ABS_DUR, ABS_NARRADO_DUR } from "./comofunciona/FreioABS";
import { ComoFuncionaLogo, ComoFuncionaBanner } from "./comofunciona/Marca";
import { ComoFuncionaCaneta, ComoFuncionaCanetaNarrado, CANETA_DUR, CANETA_NARRADO_DUR } from "./comofunciona/Caneta";
import { ComoFuncionaPulverizador, PULVERIZADOR_DUR } from "./comofunciona/Pulverizador";
import { ComoFuncionaTurbinaAviao, TURBINA_DUR } from "./comofunciona/TurbinaAviao";
import { ComoFuncionaRoteador, ROTEADOR_DUR } from "./comofunciona/Roteador";
import { ComoFuncionaAr, ComoFuncionaArNarrado, AR_DUR, AR_NARRADO_DUR } from "./comofunciona/ArCondicionado";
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
  <Composition id="imagina-so-25-3d" component={ImaginaSoRealPiscada3D} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(REAL_PISCADA_DUR * 30)} />
      <Composition id="imagina-so-26-3d" component={ImaginaSoMelhorAmigo3D} durationInFrames={Math.round(MELHOR_AMIGO_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="imagina-so-27-3d" component={ImaginaSoCachorroMae3D} durationInFrames={Math.round(CACHORRO_MAE_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="imagina-so-28-3d" component={ImaginaSoDesenhoReal3D} durationInFrames={Math.round(DESENHO_REAL_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="imagina-so-29-3d" component={ImaginaSoAnoNovo3D} durationInFrames={Math.round(ANO_NOVO_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="imagina-so-30-3d" component={ImaginaSoImpostor3D} durationInFrames={Math.round(IMPOSTOR_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="imagina-so-31-3d" component={ImaginaSoQualPorta3D} durationInFrames={Math.round(PORTA_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="imagina-so-32-3d" component={ImaginaSoVoltaNoTempo3D} durationInFrames={Math.round(VOLTA_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="imagina-so-32-3d-v2" component={ImaginaSoVoltaNoTempo3Dv2} durationInFrames={Math.round(VOLTA_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="como-funciona-02-teclado" component={ComoFuncionaTeclado} durationInFrames={Math.round(TECLADO_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="como-funciona-logo" component={ComoFuncionaLogo} durationInFrames={1} fps={30} width={800} height={800} />
      <Composition id="como-funciona-banner" component={ComoFuncionaBanner} durationInFrames={1} fps={30} width={2560} height={1440} />
      <Composition id="como-funciona-07-caneta" component={ComoFuncionaCaneta} durationInFrames={Math.round(CANETA_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="como-funciona-07-caneta-narrado" component={ComoFuncionaCanetaNarrado} durationInFrames={Math.round(CANETA_NARRADO_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="como-funciona-08-pulverizador" component={ComoFuncionaPulverizador} durationInFrames={Math.round(PULVERIZADOR_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="como-funciona-09-turbina-aviao" component={ComoFuncionaTurbinaAviao} durationInFrames={Math.round(TURBINA_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="como-funciona-10-roteador" component={ComoFuncionaRoteador} durationInFrames={Math.round(ROTEADOR_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="como-funciona-06-ar-condicionado" component={ComoFuncionaAr} durationInFrames={Math.round(AR_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="como-funciona-06-ar-condicionado-narrado" component={ComoFuncionaArNarrado} durationInFrames={Math.round(AR_NARRADO_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="como-funciona-05-abs" component={ComoFuncionaABS} durationInFrames={Math.round(ABS_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="como-funciona-05-abs-narrado" component={ComoFuncionaABSNarrado} durationInFrames={Math.round(ABS_NARRADO_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="como-funciona-04-turbo" component={ComoFuncionaTurbo} durationInFrames={Math.round(TURBO_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="como-funciona-04-turbo-narrado" component={ComoFuncionaTurboNarrado} durationInFrames={Math.round(TURBO_NARRADO_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="como-funciona-03-cambio" component={ComoFuncionaCambio} durationInFrames={Math.round(CAMBIO_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="como-funciona-03-cambio-narrado" component={ComoFuncionaCambioNarrado} durationInFrames={Math.round(CAMBIO_NARRADO_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="como-funciona-01-motor-4t" component={ComoFuncionaMotor4T} durationInFrames={Math.round(MOTOR4T_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="imagina-so-35-3d" component={ImaginaSoMaeMinecraft3D} durationInFrames={Math.round(MAE_MINECRAFT_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="imagina-so-36-3d" component={ImaginaSoVoarFeliz3D} durationInFrames={Math.round(VOAR_FELIZ_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="imagina-so-37-3d" component={ImaginaSoNuncaParar3D} durationInFrames={Math.round(NUNCA_PARAR_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="imagina-so-38-3d" component={ImaginaSoMaeYoutube3D} durationInFrames={Math.round(MAE_YOUTUBE_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="imagina-so-38-v2-3d" component={ImaginaSoMaeYoutubeV2} durationInFrames={Math.round(MAE_YOUTUBE_V2_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="imagina-so-39-3d" component={ImaginaSoMaeObrigaJogar3D} durationInFrames={Math.round(MAE_OBRIGA_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="imagina-so-40-3d" component={ImaginaSoPaiBarraVida3D} durationInFrames={Math.round(PAI_VIDA_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="imagina-so-41-3d" component={ImaginaSoTheWorld3D} durationInFrames={Math.round(THE_WORLD_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="imagina-so-42-3d" component={ImaginaSoInfinitoGojo3D} durationInFrames={Math.round(INFINITO_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="imagina-so-43-3d" component={ImaginaSoMaeDupla3D} durationInFrames={Math.round(MAE_DUPLA_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="imagina-so-44-3d" component={ImaginaSoVoComida3D} durationInFrames={Math.round(VO_COMIDA_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="imagina-so-longo-02-mundo-roblox" component={ImaginaSoLongo01} durationInFrames={Math.round(LONGO01_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="imagina-so-34-3d" component={ImaginaSoQuartoDez3D} durationInFrames={Math.round(QUARTO_DEZ_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="imagina-so-33-3d" component={ImaginaSoPresoNoShort3D} durationInFrames={Math.round(SHORT_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="imagina-so-longo-01" component={ImaginaSoPresoNoPassado16x9} durationInFrames={Math.round(PRESO_DUR * 30)} fps={30} width={1920} height={1080} />
  <Composition id="imagina-so-23-3d" component={ImaginaSoPararTempo3D} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(PARAR_TEMPO_DUR * 30)} />
  <Composition id="imagina-so-24-3d" component={ImaginaSoCelularDez3D} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(CELULAR_DEZ_DUR * 30)} />
  <Composition id="imagina-so-expressoes" component={ImaginaSoExpressoes3D} width={1080} height={1920} fps={30}
    durationInFrames={EXPRESSOES_DUR * 30} />
  <Composition id="imagina-so-18-3d" component={ImaginaSoNatal3D} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(NATAL_3D_DUR * 30)} />
  <Composition id="imagina-so-22-3d" component={ImaginaSoVoTikTok3D} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(VO_TIKTOK_DUR * 30)} />
  <Composition id="la-em-casa-ep01" component={LaEmCasaEp01} width={1920} height={1080} fps={30}
    durationInFrames={Math.round(EP01_DUR * 30)} />
  <Composition id="la-em-casa-ep03" component={LaEmCasaEp03} width={1920} height={1080} fps={30}
    durationInFrames={Math.round(EP03_DUR * 30)} />
  {EP03_SHORTS.map((c) => (
    <Composition key={c.id} id={c.id} component={LaEmCasaEp03Short} width={1080} height={1920} fps={30}
      durationInFrames={duracaoCorte(c.trechos)} defaultProps={{ trechos: c.trechos }} />
  ))}
  <Composition id="la-em-casa-ep02" component={LaEmCasaEp02} width={1920} height={1080} fps={30}
    durationInFrames={Math.round(EP02_DUR * 30)} />
  {EP02_SHORTS.map((c) => (
    <Composition key={c.id} id={c.id} component={LaEmCasaEp02Short} width={1080} height={1920} fps={30}
      durationInFrames={duracaoCorte(c.trechos)} defaultProps={{ trechos: c.trechos }} />
  ))}
  {EP01_SHORTS.map((c) => (
    <Composition key={c.id} id={c.id} component={LaEmCasaEp01Short} width={1080} height={1920} fps={30}
      durationInFrames={curtoDur(c.trechos)} defaultProps={{ trechos: c.trechos }} />
  ))}
  <Composition id="imagina-so-21-3d" component={ImaginaSoPresente3D} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(PRESENTE_DUR * 30)} />
  <Composition id="imagina-so-20-3d" component={ImaginaSoAmigoSecreto3D} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(AMIGO_DUR * 30)} />
  <Composition id="imagina-so-19-3d" component={ImaginaSoPapaiNoel3D} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(NOEL_DUR * 30)} />
  <Composition id="imagina-so-13-3d" component={ImaginaSoMaeJoga3D} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(MAE_JOGA_DUR * 30)} />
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

"""Narra o short de Ilhéria com a voz do usuário e fatia uma fala por trecho do vídeo.

Uso: python narrar_short.py <pasta do repo Ilheria>
"""
import base64, json, subprocess, sys, wave
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import narrar

SAIDA = Path(sys.argv[1]) / "Builds/Divulgacao/Short/material"
# início no vídeo (s), limite (s), fala
FALAS = [(.15, 2.4, "Esta ilha guarda um segredo."), (2.55, 4.8, "Você começa do zero."), (4.95, 7.2, "Explora cada canto."),
         (7.35, 12., "Constrói a sua casa, do seu jeito."), (12.15, 14.4, "Planta."), (14.55, 16.8, "Pesca."), (16.95, 19.2, "Se joga no mar."),
         (19.35, 21.6, "Conhece os ilhérios."), (21.75, 24., "Desce às cavernas."), (24.15, 26.4, "E luta pra sobreviver."),
         (26.7, 31.2, "Até encarar o Dragão do Núcleo!"),
         (31.7, 39.4, "Esse é Ilhéria, o jogo que eu tô criando. E eu preciso de testadores! Tem Android? Comenta: eu testo!")]

texto = narrar.SEP.join(f for _, _, f in FALAS)
d, _ = narrar.tts(narrar.chave(), narrar.VOZ_PADRAO, {"text": texto, "model_id": "eleven_v4",
                  "voice_settings": {"stability": .5, "similarity_boost": .75, "speed": 1.05}})
(SAIDA / "voz.mp3").write_bytes(base64.b64decode(d["audio_base64"]))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(SAIDA/"voz.mp3"), "-ar", "48000", "-ac", "1", str(SAIDA/"voz-inteira.wav")], check=True)
with wave.open(str(SAIDA/"voz-inteira.wav")) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float)/32768
al = d.get("alignment") or d["normalized_alignment"]
idx = narrar.indice_do_alinhamento(al["characters"], texto); ini, fim = al["character_start_times_seconds"], al["character_end_times_seconds"]
total = np.zeros(int(39.6*48000)); pos = 0; mapa = []
for t, limite, f in FALAS:
    a, b = ini[idx(pos)], fim[idx(pos + len(f) - 1)]; pos += len(f) + len(narrar.SEP)
    s = x[max(0, int((a - .04)*48000)):int((b + .12)*48000)].copy()
    r = 400; s[:r] *= np.linspace(0, 1, r); s[-4000:] *= np.linspace(1, 0, 4000)
    print(f"{t:6.2f} dur {len(s)/48000:.2f} cabe {limite - t:.2f} {'ESTOURA' if len(s)/48000 > limite - t else ''} {f}")
    i = int(t*48000); s = s[:len(total) - i]; total[i:i + len(s)] += s; mapa.append([t, round(t + len(s)/48000, 3)])
with wave.open(str(SAIDA/"voz-bruta.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(48000); w.writeframes((np.clip(total, -1, 1)*32767).astype("<i2").tobytes())
# Mixagem: a música abaixa sozinha enquanto a voz fala
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(SAIDA/"voz-bruta.wav"), "-i", str(SAIDA/"trilha.wav"), "-filter_complex",
                "[0]highpass=f=75,acompressor=threshold=-20dB:ratio=3:attack=8:release=120,loudnorm=I=-15:TP=-2:LRA=7,aresample=48000,pan=stereo|c0=c0|c1=c0,asplit[v][k];"
                "[1]volume=-4dB[m];[m][k]sidechaincompress=threshold=0.03:ratio=5:attack=25:release=320[b];"
                "[v][b]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.2:LRA=9[o]", "-map", "[o]", "-ar", "48000", str(SAIDA/"audio-final.wav")], check=True)
print("ok")

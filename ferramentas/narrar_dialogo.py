#!/usr/bin/env python3
"""
Narra um projeto em DIALOGO: cada cena e uma fala, narrada com a voz de quem fala.
Usado pela serie "LA EM CASA" (docs/serie-la-em-casa.md).

    python ferramentas/narrar_dialogo.py <id-do-projeto> [indices...]

Cada frame do projeto.json precisa de "quem" (davi, mae, pai, avo, tio, narrador, todos)
e pode ter "pausa" (segundos de silencio depois da fala, para gags sem fala).
Com indices (0-based), renarra so essas falas e reaproveita os .wav das outras.

Saida igual a do narrar.py (remotion/public/videos/<id>/timeline.json + cena_NNN.wav),
com "quem" e "pausa" em cada cena; "dur" inclui a pausa.
"""

import array
import base64
import json
import os
import re
import shutil
import sys
import tempfile
import wave

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from narrar import PROJETOS, VIDEOS, chave, tts, mp3_para_pcm, gravar_wav, indice_do_alinhamento, num  # noqa: E402

# voz e ajuste de cada personagem (vozes da biblioteca ja adicionadas a conta como "LEC - ...")
VOZES = {
    "davi": ("IGmfzACCDHYu8YfQJuVi", {"stability": 0.4, "similarity_boost": 0.75, "style": 0.3, "speed": 1.05}),
    "mae": ("mPDAoQyGzxBSkE0OAOKw", {"stability": 0.4, "similarity_boost": 0.75, "style": 0.35, "speed": 1.0}),
    "pai": ("4za2kOXGgUd57HRSQ1fn", {"stability": 0.45, "similarity_boost": 0.75, "style": 0.3, "speed": 1.0}),
    "avo": ("FrCDCQwye0euHmliGxP9", {"stability": 0.5, "similarity_boost": 0.75, "style": 0.2, "speed": 0.95}),
    "tio": ("tS45q0QcrDHqHoaWdCDR", {"stability": 0.4, "similarity_boost": 0.75, "style": 0.4, "speed": 1.0}),
    "narrador": ("BY2YHOQTNuJ2oMUKv3Kg", {"stability": 0.65, "similarity_boost": 0.75, "speed": 0.95}),
}
GAP = 0.18        # respiro entre falas
CTX = 200


def tempos_palavras(d, texto, dur):
    al = d.get("alignment") or d.get("normalized_alignment") or {}
    chars, st = al.get("characters") or [], al.get("character_start_times_seconds") or []
    palavras = texto.split()
    idx = indice_do_alinhamento(chars, texto) if chars else None
    if idx:
        tempos, dentro = [], False
        for c in range(idx(0), min(idx(len(texto)), len(chars))):
            if chars[c].isspace():
                dentro = False
            elif not dentro:
                tempos.append(st[c])
                dentro = True
        if len(tempos) == len(palavras):
            return tempos
    return [i / max(1, len(palavras)) * dur * 0.95 for i in range(len(palavras))]


def main():
    if len(sys.argv) < 2 or not re.match(r"^[a-z0-9-]{1,80}$", sys.argv[1]):
        sys.exit(__doc__)
    pid = sys.argv[1]
    so = {int(x) for x in sys.argv[2:]}
    with open(os.path.join(PROJETOS, pid, "projeto.json"), encoding="utf-8") as fh:
        proj = json.load(fh)
    frames = proj.get("frames") or []
    for i, f in enumerate(frames):
        if not (f.get("text") or "").strip():
            sys.exit("fala %d sem texto" % i)
        if (f.get("quem") or "") not in VOZES and f.get("quem") != "todos":
            sys.exit("fala %d: quem=%r (use %s, todos)" % (i, f.get("quem"), ", ".join(VOZES)))

    key = chave()
    modelo = proj.get("elModel") or "eleven_v4"
    fps = int(num(proj.get("fps"), 30, 1, 60))
    larg, alt = (int(x) for x in (proj.get("resolution") or "1920x1080").split("x"))
    destino = os.path.join(VIDEOS, pid)
    antigo = {}
    if so and os.path.isfile(os.path.join(destino, "timeline.json")):
        with open(os.path.join(destino, "timeline.json"), encoding="utf-8") as fh:
            antigo = {k: c for k, c in enumerate(json.load(fh)["cenas"])}
    else:
        shutil.rmtree(destino, ignore_errors=True)
    os.makedirs(destino, exist_ok=True)

    cenas, t = [], 0.0
    with tempfile.TemporaryDirectory() as tmp:
        for i, f in enumerate(frames):
            texto = f["text"].strip()
            quem = f["quem"]
            nome = "cena_%03d.wav" % i
            caminho = os.path.join(destino, nome)
            if so and i not in so and i in antigo and os.path.isfile(caminho):
                with wave.open(caminho, "rb") as w:
                    fala = w.getnframes() / w.getframerate()
                palavras = antigo[i]["palavras"]
            else:
                print("fala %d/%d [%s] %s" % (i + 1, len(frames), quem, texto[:50]), flush=True)
                coro = ["davi", "mae", "pai", "avo", "tio"] if quem == "todos" else [quem]
                mix, d = None, None
                for q in coro:          # "todos": a mesma fala em coro, vozes somadas
                    voz, cfg = VOZES[q]
                    corpo = {"text": texto, "model_id": modelo, "voice_settings": cfg}
                    if i > 0:
                        corpo["previous_text"] = frames[i - 1]["text"][-CTX:]
                    if i < len(frames) - 1:
                        corpo["next_text"] = frames[i + 1]["text"][:CTX]
                    r, _ = tts(key, voz, corpo)
                    if not r.get("audio_base64"):
                        sys.exit("ElevenLabs nao devolveu audio")
                    p, taxa, canais = mp3_para_pcm(base64.b64decode(r["audio_base64"]), tmp)
                    a = array.array("h", p)
                    if mix is None:
                        mix, d = [float(x) for x in a], r
                    else:
                        if len(a) > len(mix):
                            mix += [0.0] * (len(a) - len(mix))
                        for k, x in enumerate(a):
                            mix[k] += x
                g = 1.0 if len(coro) == 1 else 1.6 / len(coro)
                pcm = array.array("h", (max(-32768, min(32767, int(x * g))) for x in mix)).tobytes()
                gravar_wav(caminho, pcm, taxa, canais)
                fala = len(pcm) / (2 * canais) / taxa
                palavras = [{"w": w, "t": round(x, 3)} for w, x in zip(texto.split(), tempos_palavras(d, texto, fala))]
            pausa = float(f.get("pausa") or 0)
            dur = fala + GAP + pausa
            c = {"inicio": round(t, 3), "dur": round(dur, 3), "fala": round(fala, 3), "janela": 0,
                 "texto": texto, "quem": quem, "pausa": pausa, "palavras": palavras, "audio": nome}
            if f.get("nota"):
                c["nota"] = f["nota"]
            cenas.append(c)
            t += dur

    tl = {"fps": fps, "largura": larg, "altura": alt, "duracao": round(t, 3),
          "projeto": {"id": pid, "nome": proj.get("nome") or pid},
          "legenda": {"pos": int(num(proj.get("globalPos"), 85, 0, 100)), "estilo": "outline"},
          "cenas": cenas}
    with open(os.path.join(destino, "timeline.json"), "w", encoding="utf-8") as fh:
        json.dump(tl, fh, ensure_ascii=False, indent=1)
    print("pronto: %.1fs, %d falas" % (t, len(cenas)), flush=True)


if __name__ == "__main__":
    main()

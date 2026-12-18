"""Quatro cortes curtos de Ilhéria (9:16): recorta as tomadas do celular e monta a trilha a partir do trailer rápido.

Uso: python preparar_cortes.py <pasta do repo Ilheria>
"""
import json, re, subprocess, sys
from pathlib import Path

R = Path(sys.argv[1]) / "Builds/Divulgacao/Rapido"
BRUTO, MAT = R / "Bruto", R / "material"
SAIDA = R / "Cortes/material"; SAIDA.mkdir(parents=True, exist_ok=True)
BATIDA, ATRASO, FIM = .4, .5, 8

# corte: (batida inicial na trilha do trailer, cenas); cena: tomada, início, batidas, velocidade, título, legenda
CORTES = {
    "capivara": (12, [("m-mar", .05, 6, .82, "Dá pra cruzar|o mar", "numa CAPIVARA"), ("m-Swamp", .1, 4, 1.1, "Ela nada", "sem perder velocidade"),
                      ("m-Cherry", .6, 2, 1.2, "Tem cavalo", ""), ("m-SnowTaiga", .5, 2, 1.2, "Tem cabra", ""), ("m-mar", .9, 2, 1.1, "Qual você|escolhe?", "")]),
    "chefes": (48, [("l-dragao", 1.6, 2, 1.1, "Encara os|chefes?", ""), ("l-escorpiao", .3, 3, 1.15, "1", "Escorpião Rei"), ("l-lobo", .6, 3, 1.15, "2", "Lobo da Geada"),
                    ("l-masmorra", .3, 3, 1.15, "3", "Guardião Enferrujado"), ("l-dragao", .3, 5, 1.15, "4", "Dragão do Núcleo")]),
    "noite": (32, [("obra", .3, 5, 1.25, "Você tem|um dia", "para construir"), ("lavoura", .3, 2, 1.5, "Plante", ""),
                   ("anoitece", .1, 5, 1.3, "Aí a noite|chega", ""), ("l-espantalho", .5, 4, 1.15, "E eles|vêm", "")]),
    "biomas": (12, [("ilha", .05, 2, 1.5, "Conte os|biomas", "")] + [(f"m-{g}", .5, 1, 1.3, str(i + 1), n) for i, (g, n) in enumerate([
        ("Meadow", "Prado"), ("Cherry", "Cerejeiras"), ("Desert", "Deserto"), ("Badlands", "Cânion"), ("Savanna", "Savana"), ("Jungle", "Selva"), ("Mushroom", "Cogumelos"),
        ("Birch", "Bétulas"), ("SnowTaiga", "Neve"), ("Glacier", "Geleira"), ("Rocky", "Serra"), ("Swamp", "Pântano"), ("DarkForest", "Mata Escura")])]
        + [("m-mar", .6, 1, 1.2, "São mais|de 20!", "")]),
}
ESCURAS = ("l-masmorra", "l-dragao", "l-espantalho", "anoitece", "m-DarkForest")


def ff(*a): subprocess.run(["ffmpeg", "-v", "error", "-y", *map(str, a)], check=True, stdin=subprocess.DEVNULL)


t0 = float((BRUTO / "inicio.txt").read_text().strip()) + ATRASO
txt = (BRUTO / "marcadores.txt").read_text("utf-8-sig")
marca = lambda q: {m[2]: float(m[1]) - t0 for m in re.finditer(r"(\d{10}\.\d+).*?\[PROMO_VIDEO\] " + q + r" ([\w-]+)", txt)}
ini, fim = marca("START"), marca("END")
mapa = {}
for nome, (comeco, cenas) in CORTES.items():
    assert sum(c[2] for c in cenas) == 16, nome
    lista = []
    for i, (tomada, desloc, b, vel, titulo, sub) in enumerate(cenas):
        seg = b * BATIDA + .1
        sobra = fim[tomada] - ini[tomada] - desloc - seg * vel
        if sobra < -.25: print("curta:", nome, tomada, round(sobra, 2))
        cor = "eq=gamma=1.25:saturation=1.15" if tomada in ESCURAS else "eq=saturation=1.12:contrast=1.03"
        arq = f"{nome}-{i:02d}.mp4"
        ff("-ss", f"{ini[tomada] + desloc:.3f}", "-t", f"{min(seg * vel + .1, fim[tomada] - ini[tomada] - desloc):.3f}", "-i", BRUTO / "gravacao-android.mp4", "-an", "-vf",
           f"setpts=(PTS-STARTPTS)/{vel},fps=60,crop=iw:iw*16/9:0:(ih-iw*16/9)*{.15 if tomada.startswith('m-') else .5},scale=1080:1920:flags=lanczos,unsharp=5:5:0.4,setsar=1,{cor},tpad=stop_mode=clone:stop_duration=1",
           "-t", f"{seg:.3f}", "-c:v", "libx264", "-preset", "fast", "-crf", "14", "-pix_fmt", "yuv420p", "-g", "15", SAIDA / arq)
        lista.append({"arq": arq, "tomada": tomada, "b": b, "titulo": titulo, "sub": sub})
    mapa[nome] = lista
    # trecho do trailer + as 8 batidas finais dele (72 a 80), emendados no início do compasso
    a, b = comeco * BATIDA, (comeco + 16) * BATIDA
    extra = {"capivara": "agua_laco.wav", "noite": "fogo_laco.wav"}.get(nome)
    ff("-i", MAT / "trilha.wav", *(["-stream_loop", "-1", "-i", Path(sys.argv[1]) / "shots/sons" / extra] if extra else []), "-filter_complex",
       f"[0]atrim={a}:{b + .01},asetpts=PTS-STARTPTS,afade=t=in:d=0.01[x];[0]atrim={72 * BATIDA}:{80 * BATIDA},asetpts=PTS-STARTPTS[y];[x][y]acrossfade=d=0.01:c1=tri:c2=tri[m]"
       + (";[1]atrim=0:6.4,aresample=48000,volume=0.35,afade=t=in:d=0.1,afade=t=out:st=6:d=0.4[e];[m][e]amix=inputs=2:duration=first:normalize=0[m]".replace("[m];[1]", "[m0];[1]") if extra else "")
       + ";[m]loudnorm=I=-14:TP=-1.2:LRA=9[o]", "-map", "[o]", "-ar", "48000", "-t", (16 + FIM) * BATIDA, SAIDA / f"{nome}.wav")
(SAIDA / "fim.mp4").write_bytes((MAT / "c32.mp4").read_bytes())
for nome, lista in mapa.items(): (SAIDA / f"{nome}.json").write_text(json.dumps({"nome": nome, "cenas": lista}, ensure_ascii=False), "utf-8")
print("ok")

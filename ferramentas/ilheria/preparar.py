"""Trailer de Ilhéria: corta as cenas gravadas no celular, em 9:16 e sintetiza a trilha.

Uso: python preparar.py <pasta do repo Ilheria> [cenas] [trilha]
"""
import math, re, subprocess, sys, wave
from pathlib import Path
import numpy as np

REPO = Path(sys.argv[1])
FAZER = sys.argv[2:] or ["cenas", "trilha"]
BRUTO = REPO / "Builds/Divulgacao/Progressivo/Bruto-final"
SAIDA = REPO / "Builds/Divulgacao/Short/material"
SAIDA.mkdir(parents=True, exist_ok=True)
BATIDA = 0.6      # 100 bpm; todo corte cai numa batida
INICIO = 0.
TOTAL = 39.6

# id, tomada, início dentro da tomada, batidas
CENAS = [("gancho-chefe", "11-chefe", .75, 2), ("gancho-luta", "08-masmorra", .4, 2),
         ("ilha", "01-ilha", .5, 4), ("exploracao", "06-exploracao", .5, 4), ("abrigo", "02-abrigo", .5, 3), ("casa", "03-casa-piscina", .5, 5),
         ("plantio", "04-plantio", .5, 4), ("pesca", "05-pesca", .45, 4), ("barco", "07-barco", .5, 4), ("ilherios", "09-ilherios", .5, 4),
         ("cavernas", "10-cavernas", 1.2, 4), ("masmorra", "08-masmorra", 1.0, 4), ("chefe", "11-chefe", .5, 8)]


def cenas():
    t0 = float((BRUTO / "inicio.txt").read_text().strip())
    marcas = {m[2]: float(m[1]) - t0 for m in
              re.finditer(r"(\d{10}\.\d+).*?\[PROMO_VIDEO\] START ([\w-]+)", (BRUTO / "marcadores.txt").read_text("utf-8-sig"))}
    # O convite final usa a mesma tomada da ilha, em câmera lenta
    for nome, tomada, desloc, batidas in CENAS + [("fim", "01-ilha", .2, 8)]:
        # Só um leve ganho de gama nos subterrâneos, para o YouTube não esmagar os pretos.
        cor = ",eq=gamma=1.28:saturation=1.1" if tomada[:2] in ("08", "10", "11") else ",eq=saturation=1.08"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{marcas[tomada] + desloc:.3f}", "-i", str(BRUTO / "gravacao-android.mp4"),
                        "-t", f"{batidas * BATIDA + .3:.3f}", "-an", "-vf",
                        "fps=60,crop=ih*16/9:ih,scale=-2:1920:flags=lanczos,unsharp=5:5:0.5,setsar=1" + cor,
                        "-c:v", "libx264", "-preset", "fast", "-crf", "14", "-pix_fmt", "yuv420p", "-g", "30",
                        str(SAIDA / f"{nome}.mp4")], check=True)


# ---------------------------------------------------------------- trilha
SR = 44100


def trilha():
    n = int(TOTAL * SR)
    seco, eco = np.zeros((n, 2)), np.zeros((n, 2))
    rng = np.random.default_rng(5)
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)

    def por(x, t, vol, pan=0., molhado=.3):
        i = int(t * SR)
        x = x[:max(0, n - i)]
        st = np.stack([x * math.sqrt((1 - pan) / 2), x * math.sqrt((1 + pan) / 2)], 1) * vol * 1.414
        seco[i:i + len(x)] += st
        eco[i:i + len(x)] += st * molhado

    def env(d, ataque, solta):
        t = np.arange(int((d + solta) * SR)) / SR
        return t, np.minimum(1, t / ataque) * np.clip((d + solta - t) / solta, 0, 1)

    def marimba(t0, m, vol, pan=0.):
        t, e = env(.5, .003, .3); f = hz(m)
        por((np.sin(2*np.pi*f*t)*np.exp(-5*t) + .35*np.sin(2*np.pi*4*f*t)*np.exp(-16*t) + .12*np.sin(2*np.pi*9.2*f*t)*np.exp(-40*t))*e, t0, vol, pan, .45)

    def flauta(t0, d, m, vol, pan=0.):
        t, e = env(d, .04, .12); f = hz(m)
        ph = 2*np.pi*f*t + .05*np.clip(t - .15, 0, .3)/.3*2*np.sin(2*np.pi*5.2*t)
        por((np.sin(ph) + .28*np.sin(2*ph) + .1*np.sin(3*ph))*e, t0, vol, pan, .5)

    def chip(t0, d, m, vol, pan=0.):
        t, e = env(d, .004, .05); f = hz(m)
        x = sum(math.sin(math.pi*k*.25)/k*np.sin(2*np.pi*k*f*t) for k in range(1, 9))
        por(x*np.exp(-5*t)*e, t0, vol, pan, .35)

    def baixo(t0, d, m, vol):
        t, e = env(d, .006, .06); f = hz(m)
        por((np.sin(2*np.pi*f*t) + .35*np.sin(4*np.pi*f*t) + .15*np.sin(6*np.pi*f*t))*np.exp(-1.6*t)*e, t0, vol, 0, .03)

    def almofada(t0, d, notas, vol, ataque=.5):
        t, e = env(d, ataque, .7)
        for k, m in enumerate(notas):
            x = sum(np.sin(2*np.pi*hz(m)*(1+q)*t + k)*.5 + .12*np.sin(4*np.pi*hz(m)*(1+q)*t) for q in (-.003, .003))
            por(x*e, t0, vol/len(notas)**.5, (-.5, .5, 0, .3)[k % 4], .6)

    def bumbo(t0, vol):
        t, e = env(.2, .002, .1)
        por(np.sin(2*np.pi*(48*t + 4*(1 - np.exp(-28*t))))*np.exp(-11*t)*e, t0, vol, 0, .04)

    def ruido(t0, d, vol, corte, pan=0., queda=30, molhado=.15):
        x = rng.standard_normal(int(d*SR)); F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1/SR)
        F *= np.exp(-((np.log(np.maximum(f, 1)/corte))/.55)**2); x = np.fft.irfft(F, len(x)); x /= np.abs(x).max()
        t = np.arange(len(x))/SR
        por(x*np.exp(-queda*t)*np.minimum(1, t/.002), t0, vol, pan, molhado)

    def caixa(t0, vol):
        ruido(t0, .16, vol, 2600, .1, 24)
        t, e = env(.08, .002, .05); por(np.sin(2*np.pi*190*t)*np.exp(-30*t)*e, t0, vol*.6, 0, .1)

    def som(arquivo, t0, vol, pan=0., dur=None):
        w = wave.open(str(arquivo)); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float)/32768
        ch, sr = w.getnchannels(), w.getframerate()
        if ch == 2: x = x.reshape(-1, 2).mean(1)
        x = np.interp(np.arange(int(len(x)*SR/sr))*sr/SR, np.arange(len(x)), x)
        if dur:
            x = np.resize(x, int(dur*SR)); r = int(.35*SR)
            x[:r] *= np.linspace(0, 1, r); x[-r:] *= np.linspace(1, 0, r)
        por(x, t0, vol, pan, .1)

    C = lambda compasso, batida=0.: INICIO + (compasso*4 + batida)*BATIDA
    G, D, Em, Cc, Am, B = (43, [67, 71, 74]), (38, [66, 69, 74]), (40, [64, 67, 71]), (36, [64, 67, 72]), (45, [64, 69, 72]), (35, [63, 66, 71])

    # Gancho: um compasso tenso, virada para a superfície
    almofada(0, 2.2, [40, 52, 59, 64], .15, .02)
    for i in range(8): baixo(i*.3, .24, 40, .26); bumbo(i*.3, .42 if i % 2 == 0 else .2); chip(i*.3, .25, (64, 67, 71)[i % 3], .07, (-.4, .4)[i % 2])
    for i in range(6): caixa(1.5 + i*.15, .05 + .02*i)

    # Superfície: 8 compassos. Melodia em (batida, duração, nota)
    harm = [G, D, Em, Cc, G, Em, Cc, D]
    frases = [
        [(0, 1, 74), (1, .5, 71), (1.5, .5, 74), (2, 1.5, 79), (3.5, .5, 78)],
        [(0, 1, 76), (1, .5, 74), (1.5, .5, 69), (2, 2, 74)],
        [(0, 1, 71), (1, .5, 67), (1.5, .5, 71), (2, 1, 76), (3, 1, 74)],
        [(0, 1, 72), (1, .5, 76), (1.5, .5, 74), (2, 2, 72)],
        [(0, 1, 83), (1, .5, 79), (1.5, .5, 81), (2, 2, 83)],
        [(0, 1, 79), (1, .5, 76), (1.5, .5, 79), (2, 2, 83)],
        [(0, 1, 84), (1, .5, 83), (1.5, .5, 79), (2, 1, 76), (3, 1, 79)],
        [(0, 1, 78), (1, 1, 81), (2, 2, 74)]]
    for c, (raiz, ac) in enumerate(harm):
        fr = frases[c]; c += 1
        almofada(C(c), 2.2, [m - 12 for m in ac], .05, .15)
        for b, m in ((0, raiz), (1.5, raiz), (2, raiz + 7), (3.5, raiz + 12)): baixo(C(c, b), .5, m, .24)
        for i in range(8): chip(C(c, i/2), .2, ac[(0, 1, 2, 1)[i % 4]] + (12 if i >= 4 else 0), .040, (-.45, .45)[i % 2])
        for b, d, m in fr:
            marimba(C(c, b), m, .20, -.1)
            if c >= 2: flauta(C(c, b), d*BATIDA*.9, m, .07 if c < 5 else .085, .15)
        bumbo(C(c), .42); bumbo(C(c, 2.5), .3)
        for b in (1, 3): caixa(C(c, b), .10)
        for i in range(8): ruido(C(c, i/2), .05, .035 if i % 2 else .022, 8500, .35, 70)
    # Subterrâneo: 2 compassos de mi menor, pulso grave
    for c, (raiz, ac) in enumerate([Em, B]):
        c += 9
        almofada(C(c), 2.3, [raiz, ac[0] - 12, ac[1] - 12], .10, .4)
        for b in (0, .75, 2, 2.75) if c >= 10 else (0, 2): bumbo(C(c, b), .4)
        if c >= 10:
            for b in (1, 3): caixa(C(c, b), .12)
            for i in range(8): baixo(C(c, i/2), .22, raiz + (12 if i % 4 == 3 else 0), .20)
        for b, m in ((0, 83), (1.5, 79), (2.5, 78 if c % 2 else 76)): marimba(C(c, b), m - (0 if c < 10 else 12), .13, rng.uniform(-.6, .6))
    # Chefe: 2 compassos que crescem até o clarão
    for c, (raiz, ac) in enumerate([Em, D]):
        c += 11
        almofada(C(c), 2.3, [raiz, raiz + 12] + [m - 12 for m in ac], .13, .08)
        for i in range(8):
            baixo(C(c, i/2), .24, raiz, .25); bumbo(C(c, i/2), .42 if i % 2 == 0 else .22)
            chip(C(c, i/2), .25, ac[i % 3] + (c - 11)*12, .05 + .006*i, (-.4, .4)[i % 2])
        for b, d, m in ([(0, 1.5, 76), (1.5, .5, 78), (2, 2, 79)], [(0, 1, 81), (1, 1, 78), (2, 2, 86)])[c - 11]: flauta(C(c, b), d*BATIDA*.95, m, .14)
    for i in range(16): caixa(C(12, i/4), .03 + .009*i)
    # Título: acorde aberto e o tema em aumento
    t = C(13)
    ruido(t, 2.4, .20, 6000, 0, 2.2, .4); bumbo(t, .6)
    almofada(t, 2.3, [43, 55, 62, 67, 71], .17, .02); almofada(t + 2.4, 2.2, [36, 55, 60, 64, 67], .13, .1); almofada(t + 4.8, 3.4, [43, 55, 62, 67, 74], .13, .1)
    for m, b in ((43, 0), (36, 4), (43, 8)): baixo(t + b*BATIDA, 1.6, m, .26)
    for b, d, m in [(0, 1, 74), (1, .5, 71), (1.5, .5, 74), (2, 2, 79), (4, 1, 76), (5, .5, 74), (5.5, .5, 72), (6, 2, 76), (8, 4, 79)]:
        marimba(t + b*BATIDA, m, .2); flauta(t + b*BATIDA, d*BATIDA*.95, m, .09)
    for i, m in enumerate([67, 71, 74, 79, 83, 86]): marimba(t + 4.95 + i*.15, m, .09, (-.5, .5)[i % 2])

    # Ambiente e efeitos discretos, com os sons do próprio jogo
    inicio, t = {}, INICIO
    for nome, _, _, b in CENAS: inicio[nome] = t; t += b*BATIDA
    s = REPO / "shots/sons"
    som(s/"fogo_laco.wav", 0, .3, 0, 1.3); som(s/"ronco_caverna.wav", 0, .6)
    som(s/"agua_laco.wav", inicio["ilha"], .16, 0, 2.4); som(s/"gaivota.wav", inicio["ilha"] + .3, .24, -.5)
    som(s/"folhas.wav", inicio["exploracao"] + .4, .2, .4)
    som(s/"agua_laco.wav", inicio["pesca"], .24, 0, 4.8); som(s/"gaivota.wav", inicio["barco"] + .8, .24, .5)
    ruido(inicio["pesca"] + .12, .5, .14, 1500, 0, 9)
    for i in range(3): ruido(inicio["plantio"] + max(0, i*.86 - .1), .12, .10, 900, 0, 35)
    som(s/"ronco_caverna.wav", inicio["cavernas"] + .2, .4)
    for i in range(2): ruido(inicio["gancho-luta"] + .08 + i*.58, .18, .11, 3800, .1, 22)
    for i in range(4): ruido(inicio["masmorra"] + .06 + i*.59, .18, .09, 3800, .1, 22)
    som(s/"fogo_laco.wav", inicio["chefe"], .25, 0, 4.8); som(s/"ronco_caverna.wav", inicio["chefe"], .5)
    som(s/"agua_laco.wav", C(13), .10, 0, 7.5)
    for nome in ("exploracao", "casa", "plantio", "barco", "ilherios"):  # passagem de ar nas transições
        ruido(inicio[nome] - .16, .34, .07, 1800, 0, 6)

    atraso = int(.36*SR); m = eco.copy()
    for k in range(1, 6):
        v = eco[:-atraso*k, ::-1 if k % 2 else 1]
        m[atraso*k:] += v*.42**k
    x = seco + (m - eco)*.8
    fim = np.ones(n); r = int(2.2*SR); fim[-r:] = np.linspace(1, 0, r)**1.5
    x = np.tanh(x*fim[:, None]*1.15)
    x *= .89/np.abs(x).max()
    with wave.open(str(SAIDA/"trilha-bruta.wav"), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype("<i2").tobytes())
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(SAIDA/"trilha-bruta.wav"), "-af", "loudnorm=I=-15:TP=-1.2:LRA=11",
                    "-ar", "48000", str(SAIDA/"trilha.wav")], check=True)


for f in FAZER: globals()[f](); print(f, "ok")

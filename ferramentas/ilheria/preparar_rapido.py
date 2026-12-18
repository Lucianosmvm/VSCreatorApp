"""Trailer rápido de Ilhéria: corta as cenas verticais gravadas no celular e sintetiza a trilha (150 bpm, sem narração).

Uso: python preparar_rapido.py <pasta do repo Ilheria> [cenas] [trilha]
"""
import json, math, re, subprocess, sys, wave
from pathlib import Path
import numpy as np

REPO = Path(sys.argv[1])
FAZER = sys.argv[2:] or ["cenas", "trilha"]
BRUTO = REPO / "Builds/Divulgacao/Rapido/Bruto"
SAIDA = REPO / "Builds/Divulgacao/Rapido/material"
SAIDA.mkdir(parents=True, exist_ok=True)
BATIDA = .4            # 150 bpm; todo corte cai numa batida
ATRASO = .5            # o primeiro quadro do gravador sai depois do relógio de início
FIM_BATIDAS = 16

# tomada, início na tomada (s), batidas, velocidade, grupo
CENAS = [
    ("l-dragao", 1.6, 2, 1.1, "gancho"), ("l-escorpiao", .9, 1, 1.2, "gancho"), ("m-Desert", .3, 1, 1.3, "gancho"),
    ("explosao", 1.62, 2, 1.1, "gancho"), ("l-masmorra", .25, 1, 1.2, "gancho"), ("m-lobos", .4, 1, 1.2, "gancho"),
    ("ilha", .05, 4, 1.5, "ilha"),
    ("m-Meadow", .1, 2, 1.25, "cavalo"), ("m-Cherry", .75, 2, 1.25, "cavalo"), ("m-Desert", .5, 1, 1.3, "cavalo"), ("m-Badlands", .3, 1, 1.3, "cavalo"),
    ("m-Savanna", .6, 1, 1.3, "cavalo"), ("m-Jungle", .6, 1, 1.3, "cavalo"), ("m-Mushroom", .6, 1, 1.3, "cavalo"), ("m-Birch", .3, 1, 1.3, "cavalo"),
    ("m-SnowTaiga", .5, 2, 1.25, "cabra"), ("m-Glacier", .5, 1, 1.3, "cabra"), ("m-Rocky", .3, 1, 1.3, "cabra"),
    ("m-Swamp", .5, 1, 1.3, "capivara"), ("m-mar", .1, 3, 1.15, "capivara"),
    ("barco", .1, 2, 1.25, "barco"), ("m-lobos", .1, 4, 1.05, "lobos"),
    ("obra", .45, 5, 1.2, "obra"), ("anoitece", .1, 4, 1.5, "noite"), ("lavoura", .25, 3, 1.5, "lavoura"),
    ("l-escorpiao", .3, 2, 1.2, "luta"), ("l-lobo", .7, 2, 1.2, "luta"), ("l-espantalho", .8, 2, 1.2, "luta"), ("m-caverna", .1, 1, 1.2, "luta"),
    ("explosao", 1.55, 3, 1., "luta"), ("l-masmorra", .3, 2, 1.2, "luta"), ("l-dragao", .3, 4, 1.1, "chefe")]
TOTAL = (sum(c[2] for c in CENAS) + FIM_BATIDAS) * BATIDA


def cenas():
    t0 = float((BRUTO / "inicio.txt").read_text().strip()) + ATRASO
    marcas = {m[2]: float(m[1]) - t0 for m in
              re.finditer(r"(\d{10}\.\d+).*?\[PROMO_VIDEO\] START ([\w-]+)", (BRUTO / "marcadores.txt").read_text("utf-8-sig"))}
    mapa = []
    for i, (tomada, desloc, batidas, vel, grupo) in enumerate(CENAS + [("fim", .2, FIM_BATIDAS, .62, "fim")]):
        escura = tomada in ("explosao", "m-caverna", "l-masmorra", "l-dragao", "l-espantalho", "anoitece")
        cor = "eq=gamma=1.25:saturation=1.15" if escura else "eq=saturation=1.12:contrast=1.03"
        seg = batidas * BATIDA + .12
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{marcas[tomada] + desloc:.3f}", "-t", f"{seg * vel + .1:.3f}", "-i", str(BRUTO / "gravacao-android.mp4"),
                        "-an", "-vf", f"setpts=(PTS-STARTPTS)/{vel},fps=60,crop=iw:iw*16/9:0:(ih-iw*16/9)*{.15 if tomada.startswith('m-') else .5},scale=1080:1920:flags=lanczos,unsharp=5:5:0.4,setsar=1,{cor},tpad=stop_mode=clone:stop_duration=0.2",
                        "-t", f"{seg:.3f}", "-c:v", "libx264", "-preset", "fast", "-crf", "14", "-pix_fmt", "yuv420p", "-g", "15", str(SAIDA / f"c{i:02d}.mp4")], check=True, stdin=subprocess.DEVNULL)
        mapa.append({"id": f"c{i:02d}", "tomada": tomada, "b": batidas, "grupo": grupo})
    (SAIDA / "cenas.json").write_text(json.dumps({"cenas": mapa}, indent=1), "utf-8")


SR = 44100


def trilha():
    n = int(TOTAL * SR); seco, eco, baixos = np.zeros((n, 2)), np.zeros((n, 2)), np.zeros((n, 2)); rng = np.random.default_rng(7)
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    T = lambda b: b * BATIDA

    def por(x, t, vol, pan=0., molhado=.2, bus=None):
        i = int(t * SR); x = x[:max(0, n - i)]
        st = np.stack([x * math.sqrt((1 - pan) / 2), x * math.sqrt((1 + pan) / 2)], 1) * vol * 1.414
        (seco if bus is None else bus)[i:i + len(x)] += st; eco[i:i + len(x)] += st * molhado

    def env(d, a, s):
        t = np.arange(int((d + s) * SR)) / SR
        return t, np.minimum(1, t / a) * np.clip((d + s - t) / s, 0, 1)

    def serra(f, t, harm=14, quad=False):
        return sum(np.sin(2*np.pi*k*f*t) / k for k in range(1, harm, 2 if quad else 1) if k * f < 12000)

    def baixo(b, d, m, vol=.2):
        t, e = env(d * BATIDA, .004, .03); f = hz(m)
        por((np.sin(2*np.pi*f*t) + .45 * serra(f, t, 7)) * np.exp(-2.2*t) * e, T(b), vol, 0, .02, baixos)

    def lead(b, d, m, vol=.07, pan=0.):
        t, e = env(d * BATIDA, .004, .05)
        x = sum(serra(hz(m) * (1 + q), t, 12, True) for q in (-.004, 0, .004)) / 2
        por(x * np.exp(-1.8*t) * e, T(b), vol, pan, .4, baixos)

    def arpejo(b, m, vol=.035, pan=0.):
        t, e = env(.09, .002, .05); por(serra(hz(m), t, 9) * np.exp(-14*t) * e, T(b), vol, pan, .4, baixos)

    def acorde(b, d, notas, vol=.05):
        t, e = env(d * BATIDA, .01, .12)
        for k, m in enumerate(notas): por(sum(serra(hz(m)*(1+q), t, 8) for q in (-.005, .005)) * e, T(b), vol / len(notas)**.5, (-.6, .6, 0, .3)[k % 4], .3, baixos)

    def bumbo(b, vol=.62):
        t, e = env(.22, .001, .08); por((np.sin(2*np.pi*(46*t + 5.2*(1 - np.exp(-34*t)))) * np.exp(-9*t) + .25*np.exp(-300*t)) * e, T(b), vol, 0, .02)

    def ruido(t0, d, vol, corte, pan=0., queda=30., molhado=.1, sobe=False, larg=.55):
        x = rng.standard_normal(int(d*SR)); F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1/SR)
        F *= np.exp(-((np.log(np.maximum(f, 1)/corte))/larg)**2); x = np.fft.irfft(F, len(x)); x /= np.abs(x).max(); t = np.arange(len(x))/SR
        por(x * ((t/d)**2.4 if sobe else np.exp(-queda*t) * np.minimum(1, t/.002)), t0, vol, pan, molhado)

    def caixa(b, vol=.2):
        ruido(T(b), .18, vol, 2800, .05, 20, .22); t, e = env(.1, .001, .05); por(np.sin(2*np.pi*(185*t + 1.1*(1-np.exp(-40*t)))) * np.exp(-24*t) * e, T(b), vol*.8)

    def impacto(b, vol=.6):
        t, e = env(1.1, .001, .3); por(np.sin(2*np.pi*(34*t + 6*(1 - np.exp(-12*t)))) * np.exp(-3.2*t) * e, T(b), vol, 0, .1); ruido(T(b), 1.8, vol*.42, 5200, 0, 2.6, .4, larg=.9)

    def som(nome, t0, vol, pan=0., dur=None):
        p = REPO / "shots/sons" / nome
        if not p.exists(): print("sem som", nome); return
        w = wave.open(str(p)); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float)/32768; ch, sr = w.getnchannels(), w.getframerate()
        if ch == 2: x = x.reshape(-1, 2).mean(1)
        x = np.interp(np.arange(int(len(x)*SR/sr))*sr/SR, np.arange(len(x)), x)
        if dur: x = np.resize(x, int(dur*SR)); r = int(.08*SR); x[:r] *= np.linspace(0, 1, r); x[-r:] *= np.linspace(1, 0, r)
        por(x, t0, vol, pan, .08)

    ini, b = [], 0
    for c in CENAS: ini.append(b); b += c[2]
    FIM = b
    grupo = lambda g: ini[[c[4] for c in CENAS].index(g)]
    VI, IV, I, V = (40, [64, 67, 71]), (36, [60, 64, 67]), (43, [62, 67, 71]), (38, [62, 66, 69])   # mi menor, dó, sol, ré
    prog = [VI, IV, I, V]
    tema = [[(0, .5, 76), (.5, .5, 79), (1, .5, 83), (1.5, .5, 79), (2, .75, 81), (2.75, .25, 79), (3, 1, 78)],
            [(0, .5, 76), (.5, .5, 79), (1, .5, 84), (1.5, .5, 83), (2, 1, 79), (3, .5, 76), (3.5, .5, 79)],
            [(0, .5, 83), (.5, .5, 86), (1, .5, 83), (1.5, .5, 79), (2, .75, 83), (2.75, .25, 81), (3, 1, 79)],
            [(0, .5, 81), (.5, .5, 78), (1, .5, 81), (1.5, .5, 86), (2, 1.5, 81), (3.5, .5, 78)]]
    # Gancho: golpes secos em cada corte
    for k, c in enumerate(CENAS):
        if c[4] == "gancho": impacto(ini[k], .34); acorde(ini[k], .7, [52, 59, 64, 67], .06)
    for i in range(16): baixo(i/2, .42, 28 + (12 if i % 4 == 3 else 0), .22); bumbo(i/2, .34 if i % 2 else .55)
    for i in range(16): caixa(4 + i/4, .03 + .012*i)
    ruido(T(4), T(4), .20, 3500, 0, sobe=True, larg=.8)
    # Respiro de meia batida antes da queda
    for c in range(2, FIM // 4 + 3):
        b0 = c * 4; raiz, ac = prog[c % 4]; chefe = b0 >= grupo("chefe"); luta = b0 >= grupo("luta"); obra = grupo("obra") <= b0 < grupo("luta"); fim = b0 >= FIM
        if b0 >= FIM + 12: break
        for i in range(4):
            bumbo(b0 + i, .66)
            if luta and not fim: bumbo(b0 + i + .75, .3)
            ruido(T(b0 + i + .5), .09, .10, 8200, .25, 42)
            for q in (.25, .75): ruido(T(b0 + i + q), .04, .045, 9500, -.3, 80)
        for i in (1, 3): caixa(b0 + i, .24)
        for i in range(8): baixo(b0 + i/2 + (0 if luta and not fim else .0), .4, raiz - 12 + (12 if i % 2 else 0), .21)
        acorde(b0, 1.4, ac, .055); acorde(b0 + 1.5, 1, ac, .05); acorde(b0 + 3, .8, ac, .05)
        for i in range(16): arpejo(b0 + i/4, ac[(0, 1, 2, 1)[i % 4]] + 12 + (12 if i % 8 >= 4 else 0), .030 if not obra else .042, (-.5, .5)[i % 2])
        if not obra:
            for b1, d, m in tema[c % 4]: lead(b0 + b1, d * .92, m - (12 if luta and not chefe and not fim else 0), .062)
        else:
            for b1, d, m in tema[c % 4][::2]: lead(b0 + b1, .4, m - 12, .045, .2)
    for m in ("ilha", "cavalo", "obra", "luta", "chefe"): impacto(grupo(m), .42); ruido(T(grupo(m)) - 1.2, 1.2, .13, 3800, 0, sobe=True, larg=.8)
    for i in range(8): caixa(grupo("luta") - 2 + i/4, .05 + .016*i)
    for i in range(16): caixa(FIM - 2 + i/8, .04 + .012*i)
    ruido(T(FIM - 4), T(4), .18, 4200, 0, sobe=True, larg=.8); impacto(FIM, .7)
    impacto(FIM + 12, .55); acorde(FIM + 12, 3, [43, 55, 62, 67, 71, 74], .10); baixo(FIM + 12, 3, 31, .3)
    for i, m in enumerate([67, 71, 74, 79, 83, 86, 91]): arpejo(FIM + 12 + i/4, m, .07, (-.5, .5)[i % 2])
    # Sons do jogo: cascos, água, espada, explosão
    for k, (tomada, _, dur, _, g) in enumerate(CENAS):
        t = T(ini[k])
        if tomada.startswith("m-") and tomada != "m-mar":
            for i in range(int(dur * 4)):
                if i % 4 != 3: ruido(t + i * BATIDA / 4, .05, .16, 480, (-.2, .2)[i % 2], 60, .05)
        if tomada in ("m-mar", "barco", "ilha"): som("agua_laco.wav", t, .4, 0, T(dur))
        if tomada == "ilha": som("gaivota.wav", t + .2, .35, .4)
        if tomada == "explosao":
            ruido(t + .32, 1.2, .5, 320, 0, 4, .3, larg=1.2); ruido(t + .5, .9, .35, 500, .3, 5, .3, larg=1.2)
        if tomada.startswith("l-"):
            for i in range(dur): ruido(t + i * BATIDA + .02, .16, .20, 4200, (-.3, .3)[i % 2], 22)
        if tomada == "obra":
            for i in range(dur * 4): t2, e = env(.03, .001, .03); por(np.sin(2*np.pi*(620 + 40*(i % 3))*t2)*np.exp(-60*t2)*e, t + i*BATIDA/4, .12, (-.3, .3)[i % 2], .1)
        if tomada == "anoitece": som("fogo_laco.wav", t, .4, 0, T(dur))
        if tomada == "l-dragao": som("ronco_caverna.wav", t, .7)

    # Baixo e acordes abaixam a cada bumbo (o "bombeamento" da música eletrônica)
    fase = (np.arange(n) / SR / BATIDA) % 1; bomba = .35 + .65 * np.clip(fase / .55, 0, 1) ** 1.3; seco += baixos * bomba[:, None]
    atraso = int(.75 * BATIDA * SR); m = np.zeros_like(eco)
    for k in range(1, 5): m[atraso*k:] += eco[:-atraso*k, ::-1 if k % 2 else 1] * .40**k
    x = seco + m * .8
    fim = np.ones(n); r = int(1.2*SR); fim[-r:] = np.linspace(1, 0, r)**1.5
    x = np.tanh(x * fim[:, None] * 1.5); x *= .89/np.abs(x).max()
    with wave.open(str(SAIDA/"trilha-bruta.wav"), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype("<i2").tobytes())
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(SAIDA/"trilha-bruta.wav"), "-af", "loudnorm=I=-14:TP=-1.2:LRA=9", "-ar", "48000", str(SAIDA/"trilha.wav")], check=True, stdin=subprocess.DEVNULL)


for f in FAZER: globals()[f](); print(f, "ok", TOTAL)

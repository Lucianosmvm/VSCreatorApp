// Um still por cena (para folha de contato) com um bundle e um navegador só.
//   node stills.mjs <composição> <timeline.json> <pasta-saída> [fração=0.6] [cena|cena:segundos ...]
// Tempo de cada cena = início (fala a 1,05x, começando em 0,3 s) + fração da duração.
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const [comp, tlPath, out, frac = "0.6", ...only] = process.argv.slice(2);
const raiz = path.dirname(fileURLToPath(import.meta.url));
const VEL = Number(process.env.VEL || 1.05);
const tl = JSON.parse(fs.readFileSync(tlPath, "utf8"));
const S = []; let acc = 0.3; for (const c of tl.cenas) { S.push(acc); acc += c.dur / VEL; }
const serveUrl = await bundle({ entryPoint: path.join(raiz, "src", "index.ts") });
const browser = await openBrowser("chrome", { chromiumOptions: { gl: "angle" } });
const composition = await selectComposition({ serveUrl, id: comp, puppeteerInstance: browser });
const frames = only.length ? only.map((x) => x.includes(":") ? [x, Math.round(Number(x.split(":")[1]) * 30)] : [x, Math.round((S[+x] + (tl.cenas[+x].dur / VEL) * Number(frac)) * 30)])
  : S.map((s, i) => [String(i), Math.round((s + (tl.cenas[i].dur / VEL) * Number(frac)) * 30)]);
for (const [nome, frame] of frames) {
  try { await renderStill({ composition, serveUrl, puppeteerInstance: browser, scale: 0.3, frame, output: path.join(out, `s_${nome.replace(":", "_")}.png`), chromiumOptions: { gl: "angle" } });
  process.stdout.write(nome + " "); } catch (e) { console.log("ERRO " + nome + ": " + String(e.message).slice(0, 300)); }
}
await browser.close({ silent: true });

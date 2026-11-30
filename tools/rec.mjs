// node tools/rec.mjs <draw|city|shop> <outdir>: plays a live game at phone size and saves frames + timing (frames.txt, ffmpeg concat).
import { open, wait } from "./cdp.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
const [name, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const b = await open();
let rec = false, n = 0; const list = [];
async function loop() {
  let last = Date.now();
  while (rec) {
    const img = await b.shot(); const now = Date.now();
    if (n) list.push(`duration ${((now - last) / 1000).toFixed(3)}`);
    writeFileSync(`${out}/f${String(n).padStart(4, "0")}.jpg`, img); list.push(`file 'f${String(n).padStart(4, "0")}.jpg'`); n++; last = now;
  }
}
const start = () => { rec = true; return loop(); };
const line = (x0, y0, x1, y1, k = 14) => Array.from({ length: k + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / k, y0 + ((y1 - y0) * i) / k]);
const zig = (x0, x1, y0, y1, rows) => { const p = []; for (let r = 0; r <= rows; r++) { const y = y0 + ((y1 - y0) * r) / rows; p.push(...line(r % 2 ? x1 : x0, y, r % 2 ? x0 : x1, y, 10)); } return p; };

const jclick = (sel) => b.ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return false;e.click();return true})()`);
const jtext = (sel, txt) => b.ev(`(()=>{const e=[...document.querySelectorAll(${JSON.stringify(sel)})].find(x=>(x.innerText+' '+(x.getAttribute('aria-label')||'')).toLowerCase().includes(${JSON.stringify(txt.toLowerCase())}));if(!e)return false;e.click();return true})()`);
const SCRIPTS = {
  async draw() {
    await b.go("https://tinocokids.com/draw/"); await wait(800);
    await b.click("button.tab.art-tab"); await wait(700); await b.click("button.card:nth-of-type(2)"); await wait(1200);
    // Strokes go straight to the canvas as pointer events (what a finger produces); tools are picked by id.
    const stroke = (pts, ms) => b.ev(`(async()=>{Element.prototype.setPointerCapture=function(){};Element.prototype.releasePointerCapture=function(){};const c=document.querySelector('#canvas');const r=c.getBoundingClientRect();const P=${JSON.stringify(pts)};
      const f=(t,[x,y])=>{const X=r.left+x*r.width,Y=r.top+y*r.height;(document.elementFromPoint(X,Y)||c).dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:7,pointerType:'touch',isPrimary:true,buttons:t==='pointerup'?0:1,pressure:t==='pointerup'?0:0.5,clientX:X,clientY:Y}));};
      f('pointerdown',P[0]);for(const p of P.slice(1)){f('pointermove',p);await new Promise(z=>setTimeout(z,${ms}));}f('pointerup',P[P.length-1]);})()`);
    const pick = (id) => b.ev(`document.querySelector('#${id}')?.click()`);
    const zz = (x0, x1, y0, y1, rows) => { const p = []; for (let r = 0; r <= rows; r++) { const y = y0 + ((y1 - y0) * r) / rows; for (let k = 0; k <= 12; k++) { const t = k / 12; p.push([r % 2 ? x1 - (x1 - x0) * t : x0 + (x1 - x0) * t, y]); } } return p; };
    const OUTLINE = [[0.088, 0.675], [0.11, 0.668], [0.132, 0.661], [0.153, 0.654], [0.175, 0.647], [0.197, 0.64], [0.219, 0.633], [0.24, 0.622], [0.261, 0.61], [0.282, 0.599], [0.303, 0.588], [0.324, 0.576], [0.345, 0.565], [0.353, 0.549], [0.361, 0.533], [0.369, 0.517], [0.377, 0.502], [0.385, 0.486], [0.393, 0.47], [0.4, 0.475], [0.406, 0.481], [0.412, 0.486], [0.419, 0.491], [0.425, 0.497], [0.432, 0.502], [0.439, 0.488], [0.445, 0.475], [0.452, 0.461], [0.458, 0.447], [0.464, 0.434], [0.471, 0.42], [0.477, 0.428], [0.482, 0.437], [0.488, 0.445], [0.494, 0.453], [0.499, 0.462], [0.505, 0.47], [0.512, 0.459], [0.519, 0.449], [0.526, 0.439], [0.534, 0.428], [0.541, 0.417], [0.548, 0.407], [0.553, 0.415], [0.558, 0.423], [0.563, 0.43], [0.568, 0.438], [0.573, 0.446], [0.578, 0.454], [0.581, 0.436], [0.584, 0.417], [0.587, 0.399], [0.591, 0.381], [0.594, 0.362], [0.597, 0.344], [0.607, 0.335], [0.616, 0.327], [0.626, 0.318], [0.636, 0.309], [0.645, 0.301], [0.655, 0.292], [0.671, 0.29], [0.687, 0.288], [0.704, 0.285], [0.72, 0.283], [0.736, 0.281], [0.752, 0.279], [0.765, 0.283], [0.778, 0.287], [0.79, 0.29], [0.803, 0.294], [0.816, 0.298], [0.829, 0.302], [0.838, 0.316], [0.847, 0.33], [0.856, 0.344], [0.865, 0.358], [0.874, 0.372], [0.883, 0.386], [0.882, 0.397], [0.881, 0.407], [0.881, 0.417], [0.88, 0.428], [0.879, 0.439], [0.878, 0.449], [0.867, 0.454], [0.855, 0.46], [0.844, 0.465], [0.833, 0.47], [0.821, 0.476], [0.81, 0.481], [0.794, 0.486], [0.778, 0.491], [0.762, 0.496], [0.745, 0.502], [0.729, 0.507], [0.713, 0.512], [0.703, 0.517], [0.694, 0.523], [0.684, 0.528], [0.674, 0.533], [0.665, 0.539], [0.655, 0.544], [0.661, 0.553], [0.666, 0.561], [0.672, 0.57], [0.678, 0.579], [0.683, 0.587], [0.689, 0.596], [0.688, 0.61], [0.687, 0.624], [0.686, 0.638], [0.686, 0.652], [0.685, 0.666], [0.684, 0.68], [0.677, 0.691], [0.671, 0.701], [0.665, 0.712], [0.658, 0.722], [0.651, 0.733], [0.645, 0.743], [0.639, 0.745], [0.632, 0.746], [0.626, 0.748], [0.62, 0.75], [0.613, 0.751], [0.607, 0.753], [0.592, 0.753], [0.578, 0.753], [0.563, 0.753], [0.548, 0.753], [0.534, 0.753], [0.519, 0.753], [0.501, 0.753], [0.484, 0.753], [0.466, 0.753], [0.448, 0.753], [0.431, 0.753], [0.413, 0.753], [0.397, 0.75], [0.381, 0.748], [0.364, 0.746], [0.348, 0.743], [0.332, 0.74], [0.316, 0.738], [0.297, 0.734], [0.277, 0.729], [0.258, 0.724], [0.239, 0.72], [0.219, 0.716], [0.2, 0.711], [0.181, 0.705], [0.163, 0.699], [0.144, 0.693], [0.125, 0.687], [0.107, 0.681], [0.088, 0.675]];
    const r = start();
    await wait(900);
    await pick("rainbow"); await wait(300);
    await stroke(OUTLINE, 28);
    await pick("glitter"); await wait(300);
    await stroke([[0.66,0.38],[0.70,0.34],[0.74,0.36],[0.72,0.42],[0.67,0.42],[0.66,0.38]], 60);
    await pick("neon"); await wait(300);
    await stroke(Array.from({ length: 26 }, (_, k) => [0.12 + k * 0.03, 0.84]), 28);
    await wait(600); await b.ev(`[...document.querySelectorAll('button')].find(x=>/save/i.test(x.innerText+(x.getAttribute('aria-label')||'')))?.click()`);
    await wait(2800); rec = false; await r;
  },
  async city() {
    await b.go("https://tinocokids.com/city/"); await wait(800);
    await jclick("#go"); await wait(1200);
    const r = start();
    await wait(1000);
    for (const v of ["Bus", "Fire engine", "Ice cream", "Car", "Bus"]) { await jtext("button.cy-veh", v); await wait(1400); }
    await jclick("#daynight"); await wait(2600);
    rec = false; await r;
  },
  async shop() {
    await b.go("https://tinocokids.com/shop/"); await wait(800);
    await jclick("#go"); await wait(1500);
    const r = start();
    await wait(1000);
    const nums = { one: 1, two: 2, three: 3, four: 4, five: 5 };
    let seen = "";
    for (let c = 0; c < 3; c++) {
      let req = null;
      for (let i = 0; i < 40 && !req; i++) {
        const t = String(await b.ev(`document.body.innerText`)).toLowerCase();
        const m = t.match(/like\s+(\d|one|two|three|four|five)\s+(apple|pear|banana|orange)s?/);
        if (m && m[0] !== seen) { seen = m[0]; req = { n: nums[m[1]] || Number(m[1]), f: m[2] }; } else await wait(250);
      }
      if (!req) { console.log("no new request"); break; }
      console.log("customer", c, JSON.stringify(req));
      for (let k = 0; k < req.n; k++) { console.log(" crate", await jtext("button.sh-crate", req.f)); await wait(500); }
      await wait(300); console.log(" give", await jclick("#give")); await wait(2600);
    }
    rec = false; await r;
  },
  async penguin() {
    await b.go("https://tinocokids.com/penguin/"); await wait(800);
    await jclick("#go"); await wait(1500);
    const r = start();
    await wait(1000);
    // Follow the game's own gold hint (.hint = the right next step); first move: any allowed arrow.
    await jclick(".pg-dir.want"); await wait(900);
    for (let i = 0; i < 40; i++) {
      const pressed = await b.ev(`(()=>{const e=document.querySelector('.pg-dir.hint');if(!e)return false;const r=e.getBoundingClientRect(),o={bubbles:true,cancelable:true,pointerId:1,pointerType:'touch',isPrimary:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2};e.dispatchEvent(new PointerEvent('pointerdown',o));e.dispatchEvent(new PointerEvent('pointerup',o));e.click();return true})()`);
      if (pressed) await wait(950); else await wait(350);
      if (await b.ev(`!![...document.querySelectorAll('[class*=balloon],[class*=Balloon]')].some(x=>x.offsetWidth)`)) break;
    }
    await wait(2200); rec = false; await r;
  },
  async day() {
    await b.go("https://tinocokids.com/day/"); await wait(800);
    await jclick("#go"); await wait(1500);
    const r = start();
    await wait(1200);
    const ORDER = ["wake up", "get dressed", "have breakfast", "brush", "go to school", "play", "lunch", "come home", "bath", "dinner", "story", "go to bed", "sleep"];
    for (let k = 0; k < 7; k++) {
      const labels = await b.ev(`[...document.querySelectorAll('button.dy-card')].filter(x=>x.offsetWidth&&!x.disabled).map(x=>(x.getAttribute('aria-label')||x.innerText).toLowerCase())`);
      if (!labels?.length) { await wait(900); continue; }
      const best = labels.map((l) => [ORDER.findIndex((o) => l.includes(o)), l]).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0])[0];
      if (!best) break;
      await jtext("button.dy-card", best[1]); await wait(1100);
    }
    await wait(2200); rec = false; await r;
  },
  async farm() {
    await b.go("https://tinocokids.com/city/"); await wait(800);
    await jclick("#go"); await wait(1200);
    await jclick("button.mode"); await wait(1500); await jclick("#go"); await wait(1200);
    const r = start();
    await wait(1000);
    const n = await b.ev(`document.querySelectorAll('button.cy-veh').length`);
    for (let i = 0; i < Math.min(n, 5); i++) { await b.ev(`document.querySelectorAll('button.cy-veh')[${i}]?.click()`); await wait(1500); }
    await jclick("#daynight"); await wait(2400);
    rec = false; await r;
  },
  async detective() { await clueGame("detective", "cat"); },
  async feelings() { await clueGame("feelings", "sad"); },
};
// Detective / Feelings: glide the magnifying glass (mouse pointer moves over the scene) to each clue and rest on it.
async function clueGame(game, answer) {
  await b.go(`https://tinocokids.com/${game}/`); await wait(800);
  await jclick("#go"); await wait(1800);
  const r = start();
  await wait(1200);
  let at = null;
  for (let k = 0; k < 3; k++) {
    const g = await b.ev(`(()=>{const e=[...document.querySelectorAll('.pdt-glint')][${k}];if(!e)return null;const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}})()`);
    if (!g) break;
    const from = at || { x: g.x - 90, y: g.y + 60 };
    await b.ev(`(async()=>{const P=${JSON.stringify(Array.from({ length: 22 }, (_, i) => [from.x + ((g.x - from.x) * i) / 21, from.y + ((g.y - from.y) * i) / 21]))};
      for(const [x,y] of P){(document.elementFromPoint(x,y)||document.body).dispatchEvent(new PointerEvent('pointermove',{bubbles:true,pointerType:'mouse',pointerId:1,isPrimary:true,clientX:x,clientY:y}));await new Promise(z=>setTimeout(z,45));}})()`);
    at = g; await wait(2200);
  }
  await wait(1200);
  await b.ev(`(()=>{const e=[...document.querySelectorAll('button')].filter(x=>x.offsetWidth).find(x=>(x.innerText+' '+(x.getAttribute('aria-label')||'')).toLowerCase().includes(${JSON.stringify(answer)}));if(e){e.click();return true}return false})()`);
  await wait(3200); rec = false; await r;
}
try {
  await b.go("https://tinocokids.com/");
  await b.ev(`localStorage.setItem("pablo-lang","en");localStorage.setItem("pablo-kid","");localStorage.setItem("pablo-guide","t-rex")`);
  await SCRIPTS[name]();
  list.push(`file 'f${String(n - 1).padStart(4, "0")}.jpg'`);
  writeFileSync(`${out}/frames.txt`, list.join("\n") + "\n");
  console.log(name, n, "frames");
} finally { b.close(); }

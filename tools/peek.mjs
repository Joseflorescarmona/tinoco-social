// node tools/peek.mjs <path> <out.jpg> [selector|x,y ...]: open a live game at phone size (English, no name), press Start, save a screenshot, list buttons.
import { open, wait } from "./cdp.mjs";
import { writeFileSync } from "node:fs";
const b = await open();
try {
  await b.go("https://tinocokids.com/");
  await b.ev(`localStorage.setItem("pablo-lang","en");localStorage.setItem("pablo-kid","");localStorage.setItem("pablo-guide","t-rex")`);
  await b.go("https://tinocokids.com" + process.argv[2]);
  if (await b.center("#go")) { await b.click("#go"); await wait(1500); }
  for (const st of process.argv.slice(4)) { if (/^\d+,\d+$/.test(st)) { const [x, y] = st.split(",").map(Number); await b.tap(x, y); } else await b.click(st); await wait(1500); if (await b.center("#go")) { await b.click("#go"); await wait(1200); } }
  writeFileSync(process.argv[3], await b.shot());
  console.log(await b.ev(`[...document.querySelectorAll("button,[role=button],.lvl,.mode,canvas")].filter(e=>e.offsetWidth).slice(0,45).map(e=>{const r=e.getBoundingClientRect();return e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.split(' ').slice(0,2).join('.'):'')+' "'+(e.getAttribute('aria-label')||e.innerText||'').replace(/\\s+/g,' ').slice(0,22)+'" @'+Math.round(r.x+r.width/2)+','+Math.round(r.y+r.height/2)}).join('\\n')`));
} finally { b.close(); }

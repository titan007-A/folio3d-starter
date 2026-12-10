// Builds your portfolio page from FOLIO3D_PORTFOLIO, the code the Folio3D builder gives you
// (https://folio3d-three.vercel.app). Vercel runs this on every deploy and serves dist/.
import { inflateRawSync } from "node:zlib";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const HOME = "https://folio3d-three.vercel.app";
const raw = (process.env.FOLIO3D_PORTFOLIO || "").trim();
// The code alone, a whole long share link (the code is after the #), or a short link (/s/...), whose page has it built in.
let code = raw.includes("#") ? raw.slice(raw.indexOf("#") + 1) : raw;
if (/^https?:\/\/[^#]*\/s\/[\w-]{10}\/?$/.test(raw)) {
  try {
    const page = await (await fetch(raw, { signal: AbortSignal.timeout(15000) })).text();
    code = page.match(/FOLIO3D_CODE = "([\w-]+)"/)?.[1] || "";
  } catch { code = ""; }
}
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Same format as the share link: JSON, deflated, base64url.
const decode = (c) => JSON.parse(inflateRawSync(Buffer.from(c.replace(/-/g, "+").replace(/_/g, "/"), "base64")).toString("utf8"));

// The builder's current runtime, so the site looks exactly like the preview did. The copy in runtime/ if that fails.
async function runtime(file) {
  try {
    const res = await fetch(`${HOME}/${file}`, { signal: AbortSignal.timeout(15000) });
    if (res.ok) return await res.text();
  } catch {}
  console.warn(`Could not download ${file} from Folio3D; using the copy in runtime/.`);
  return readFileSync(new URL(`./runtime/${file}`, import.meta.url), "utf8");
}

mkdirSync("dist", { recursive: true });
let data;
try {
  if (!code) throw new Error("FOLIO3D_PORTFOLIO is empty");
  data = decode(code);
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("it is not a portfolio");
} catch (err) {
  console.error(`\nThe portfolio code could not be read (${err.message}).
In Vercel open Settings, Environment Variables, put the code from Folio3D in FOLIO3D_PORTFOLIO, and redeploy.\n`);
  writeFileSync("dist/index.html", `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Portfolio coming soon</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;font:16px/1.6 system-ui,sans-serif;background:#fffaf2;color:#1b1035}main{max-width:32rem;padding:2rem}</style></head>
<body><main><h1>This portfolio is not set up yet</h1><p>The owner of this site: in Vercel, open Settings, Environment Variables, and put your portfolio code from
<a href="${HOME}">Folio3D</a> in <code>FOLIO3D_PORTFOLIO</code>. Then redeploy.</p></main></body></html>\n`);
  process.exit(0);
}

const [css, js] = await Promise.all([runtime("site.css"), runtime("site.js")]);
const json = JSON.stringify(data).replace(/</g, "\\u003c");   // so text like </script> cannot close the tag early
const title = [data.name, data.role].filter(Boolean).join(" · ") || "Portfolio";
writeFileSync("dist/index.html", `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(data.tagline)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(data.tagline)}">
<meta property="og:image" content="${HOME}/og-share.jpg">
<meta name="twitter:card" content="summary_large_image">
<style>
${css}
</style>
<script type="importmap">{ "imports": { "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js" } }</script>
</head>
<body>
<div id="backdrop"></div>
<canvas id="scene"></canvas>
<div id="app"></div>
<script type="module">
${js.replace(/^export /gm, "")}
render(${json});
</script>
</body>
</html>
`);
console.log(`Built the portfolio of ${data.name || "(no name)"}.`);

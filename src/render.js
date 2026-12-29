// render.js — builds a self-contained HTML document from a DesignSpec.
// The spec is injected as CSS custom properties + data-attributes so the same markup renders
// very differently per layout archetype. Only the spec changes; the DOM stays stable.

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function lum(hex){const h=hex.replace('#','');const n=h.length===3?h.split('').map(c=>c+c).join(''):h;const [r,g,b]=[0,2,4].map(i=>parseInt(n.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b}
function contrast(a,b){const [l1,l2]=[lum(a),lum(b)].sort((x,y)=>y-x);return (l1+.05)/(l2+.05)}
function pickReadable(first,bg,...fallbacks){ if(contrast(first,bg)>=4.5) return first; for(const f of fallbacks){ if(f&&contrast(f,bg)>=4.5) return f;} return fallbacks[fallbacks.length-1]||first }

export function render(spec) {
  const p = spec.palette, f = spec.fonts;
  const css = `
  :root{
    --bg:${p.bg};--bg2:${p.bg2};--panel:${p.panel};--ink:${p.ink};--muted:${p.muted};--accent:${p.accent};--accent2:${p.accent2};--gold:${p.gold};--line:${p.line};--glow:${p.glow || 'transparent'};
    --r:${spec.radius}px;--density:${spec.density};--deco:${spec.deco};
    --f-display:${f.display};--f-body:${f.body};--f-ui:${f.ui};--f-mono:${f.mono};
    --grain-opacity:${spec.texture.grain ? .06 : 0};--vignette:${spec.texture.vignette ? .55 : 0};
    --me:${pickReadable(p.accent2, p.bg, p.gold, p.ink)};
  }
  *{box-sizing:border-box;margin:0}
  html,body{height:100%}
  body{background:var(--bg);color:var(--ink);font:15px/1.75 var(--f-body);overflow:hidden;position:relative}
  .ambient{position:absolute;inset:0;pointer-events:none;z-index:0}
  .app[data-layout=scroll] .ambient{background:
    radial-gradient(ellipse 60% 40% at 20% 0%,rgba(184,146,63,.10),transparent 60%),
    radial-gradient(ellipse 50% 60% at 100% 100%,rgba(63,93,78,.10),transparent 60%),
    repeating-linear-gradient(0deg,transparent 0 38px,rgba(60,50,40,.035) 38px 39px)}
  .app[data-layout=scroll] .ambient::after{content:"";position:absolute;right:6%;top:14%;width:140px;height:70%;background:linear-gradient(180deg,transparent,rgba(181,71,58,.06),transparent);border-right:1px solid rgba(181,71,58,.12);border-left:1px solid rgba(181,71,58,.12)}
  .app[data-layout=hud-edges] .ambient{background:
    linear-gradient(90deg,rgba(255,47,160,.05),transparent 30%,transparent 70%,rgba(39,230,255,.05)),
    repeating-linear-gradient(0deg,transparent 0 3px,rgba(255,255,255,.012) 3px 4px),
    radial-gradient(ellipse 80% 50% at 50% 110%,rgba(255,47,160,.10),transparent 70%)}
  .app[data-layout=hud-edges] .ambient::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 119px,rgba(255,255,255,.03) 119px 120px)}
  .app[data-layout=hud] .ambient{background:
    radial-gradient(ellipse 70% 60% at 80% 20%,rgba(88,198,255,.08),transparent 60%),
    repeating-linear-gradient(90deg,transparent 0 79px,rgba(120,170,220,.05) 79px 80px),
    repeating-linear-gradient(0deg,transparent 0 79px,rgba(120,170,220,.05) 79px 80px)}
  .app[data-layout=noir] .ambient,.app[data-layout=lantern] .ambient{background:
    radial-gradient(ellipse 50% 40% at 50% 100%,rgba(201,163,90,.10),transparent 70%),
    linear-gradient(180deg,rgba(0,0,0,.5),transparent 30%,transparent 70%,rgba(0,0,0,.6))}
  .app[data-layout=banner] .ambient{background:
    radial-gradient(ellipse 60% 30% at 50% 0%,rgba(183,137,46,.12),transparent 70%),
    radial-gradient(ellipse 40% 50% at 0% 100%,rgba(139,58,30,.08),transparent 60%),
    radial-gradient(ellipse 40% 50% at 100% 100%,rgba(60,90,58,.08),transparent 60%)}
  .app[data-layout=plaque] .ambient{background:repeating-linear-gradient(0deg,transparent 0 38px,rgba(50,40,30,.035) 38px 39px)}
  .app[data-layout=floating] .ambient{background:radial-gradient(ellipse 50% 40% at 100% 0%,rgba(217,107,123,.10),transparent 60%),radial-gradient(ellipse 50% 40% at 0% 100%,rgba(111,143,176,.10),transparent 60%)}
  body::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:var(--grain-opacity);mix-blend-mode:multiply;
    background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='.5'/></svg>")}
  body::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 45%,rgba(0,0,0,var(--vignette)) 100%)}
  .app{position:relative;z-index:1;height:100%;display:grid;gap:calc(12px * var(--density) + 8px)}
  /* ---------- layout archetypes ---------- */
  .app[data-layout=scroll]{grid-template-columns:minmax(260px,300px) 1fr;grid-template-rows:auto 1fr;padding:20px 24px}
  .app[data-layout=scroll] .head{grid-column:1/-1;writing-mode:horizontal-tb;text-align:center;padding-bottom:6px}
  .app[data-layout=scroll] .side{grid-row:2;display:flex;flex-direction:column;gap:12px}
  .app[data-layout=scroll] .main{grid-row:2;min-height:0}
  .app[data-layout=scroll] .dialog-panel{height:100%}
  .app[data-layout=banner]{grid-template-columns:1fr;grid-template-rows:auto 1fr;padding:0}
  .app[data-layout=banner] .head{padding:18px 32px;border-bottom:1px solid var(--line);background:linear-gradient(180deg,var(--bg2),transparent)}
  .app[data-layout=banner] .side{position:absolute;right:28px;top:130px;width:260px;max-height:calc(100% - 150px);overflow:auto}
  .app[data-layout=banner] .main{padding:16px 320px 24px 32px}
  .app[data-layout=hud]{grid-template-columns:1fr;grid-template-rows:1fr;padding:18px}
  .app[data-layout=hud] .head{position:absolute;left:28px;top:18px;max-width:55%}
  .app[data-layout=hud] .side{position:absolute;right:28px;bottom:28px;width:250px}
  .app[data-layout=hud] .main{height:100%;display:flex;align-items:flex-end;justify-content:center;padding:90px 290px 24px 24px}
  .app[data-layout=hud] .lines{justify-content:flex-end}
  .app[data-layout=hud-edges]{grid-template-columns:1fr;grid-template-rows:1fr}
  .app[data-layout=hud-edges] .head{position:absolute;left:0;top:0;right:0;padding:14px 22px 10px;border-left:3px solid var(--accent);background:linear-gradient(90deg,var(--glow),transparent 55%)}
  .app[data-layout=hud-edges] .head .sub{max-width:60%}
  .app[data-layout=hud-edges] .side{position:absolute;right:0;top:50%;transform:translateY(-50%);width:270px;border-right:3px solid var(--accent2)}
  .app[data-layout=hud-edges] .main{height:100%;display:flex;align-items:flex-end;justify-content:center;padding:110px 290px 24px}
  .app[data-layout=hud-edges] .lines{justify-content:flex-end;gap:18px}
  .app[data-layout=hud-edges] .line.narr{max-width:100%}
  .app[data-layout=noir]{grid-template-rows:1fr auto;grid-template-columns:1fr;place-items:center}
  .app[data-layout=noir] .head{position:absolute;top:26px;left:0;right:0;text-align:center}
  .app[data-layout=noir] .side{position:absolute;left:0;right:0;top:92px;display:flex;flex-direction:row;justify-content:center;align-items:flex-start;gap:36px;z-index:2}
  .app[data-layout=noir] .side .card.who,.app[data-layout=noir] .side .card.scene-card{display:none}
  .app[data-layout=noir] .side .card{background:transparent;border:0;padding:0}
  .app[data-layout=noir] .side .stats{flex-direction:row;gap:36px}
  .app[data-layout=noir] .stat{grid-template-columns:auto;justify-items:center;gap:2px;min-width:72px}
  .app[data-layout=noir] .stat .lb{font-size:11px;letter-spacing:.2em}
  .app[data-layout=noir] .stat .vl{font-family:var(--f-body);font-size:20px;color:var(--gold);letter-spacing:.08em}
  .app[data-layout=noir] .stat .ic{font-size:16px}
  .app[data-layout=noir] .bar{display:none}
  .app[data-layout=noir] .main{width:min(760px,90%);margin-top:40px}
  .app[data-layout=noir] .line.npc{border-left:1px solid var(--gold);padding-left:16px;margin-left:12px;text-align:left}
  .app[data-layout=noir] .line.me{text-align:right;margin-right:12px}
  .app[data-layout=noir] .line.narr{text-align:center;margin:0 auto}
  .app[data-layout=noir] .main{width:min(720px,88%);padding:0}
  .app[data-layout=floating]{grid-template-columns:minmax(250px,320px) 1fr;grid-template-rows:1fr;gap:20px;padding:24px;padding-top:84px}
  .app[data-layout=floating] .head{position:absolute;left:50%;top:18px;transform:translateX(-50%)}
  .app[data-layout=lantern]{grid-template-rows:1fr;place-items:center;padding:24px}
  .app[data-layout=lantern] .head{position:absolute;top:24px;left:0;right:0;text-align:center}
  .app[data-layout=lantern] .side{position:absolute;left:50%;transform:translateX(-50%);bottom:96px;display:flex;flex-direction:row;gap:28px;z-index:2}
  .app[data-layout=lantern] .side .card.who,.app[data-layout=lantern] .side .card.scene-card{display:none}
  .app[data-layout=lantern] .side .card{background:transparent;border:0;padding:0}
  .app[data-layout=lantern] .side .stats{flex-direction:row;gap:28px}
  .app[data-layout=lantern] .stat{grid-template-columns:auto;justify-items:center;gap:2px;min-width:64px}
  .app[data-layout=lantern] .stat .vl{font-family:var(--f-body);font-size:18px}
  .app[data-layout=lantern] .bar{display:none}
  .app[data-layout=lantern] .main{width:min(640px,90%)}
  .app[data-layout=plaque]{grid-template-columns:minmax(240px,280px) 1fr;grid-template-rows:auto 1fr;padding:0 28px 20px}
  .app[data-layout=plaque] .head{grid-column:1/-1;padding:14px 0;border-bottom:2px solid var(--line);margin-bottom:14px}
  .app[data-layout=plaque] .side{grid-row:2}
  .app[data-layout=plaque] .main{grid-row:2}
  /* ---------- header ---------- */
  .head,.side,.main{position:relative;z-index:1}
  .head h1{font:700 calc(26px + var(--deco) * 14px)/1.15 var(--f-display);letter-spacing:.08em;color:var(--ink)}
  .app[data-layout=scroll] .head h1{letter-spacing:.3em}
  .app[data-layout=hud] .head h1,.app[data-layout=hud-edges] .head h1{letter-spacing:.2em;text-transform:uppercase;font-family:var(--f-mono);font-size:15px;color:var(--accent);font-weight:600}
  .app[data-layout=hud] .head h1::before,.app[data-layout=hud-edges] .head h1::before{content:"// ";color:var(--muted)}
  .head .sub{font:400 12.5px/1.6 var(--f-ui);color:var(--muted);letter-spacing:.05em;margin-top:2px}
  .app[data-layout=banner] .head h1{font-size:calc(30px + var(--deco) * 16px)}
  .app[data-layout=banner] .head{text-align:center}
  .app[data-layout=banner] .head h1::before,.app[data-layout=banner] .head h1::after{content:"— ❖ —";display:block;font:400 11px var(--f-ui);color:var(--gold);letter-spacing:.4em;margin:2px 0}
  .app[data-layout=plaque] .head h1{font-size:22px;letter-spacing:.25em;display:flex;align-items:center;gap:16px}
  .app[data-layout=plaque] .head h1::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,var(--line),transparent)}
  /* ---------- side / stats ---------- */
  .side{display:flex;flex-direction:column;gap:10px}
  .card{background:var(--panel);border:1px solid var(--line);border-radius:var(--r);padding:14px 16px;backdrop-filter:blur(6px)}
  .app[data-layout=scroll] .card{border-radius:4px;border-left:3px solid var(--accent);background:linear-gradient(90deg,var(--panel),transparent)}
  .app[data-layout=hud] .card,.app[data-layout=hud-edges] .card{background:transparent;border:0;border-left:1px solid var(--line);border-radius:0;padding:10px 14px;backdrop-filter:none}
  .app[data-layout=noir] .card{background:transparent;border:0;padding:0;text-align:center;min-width:110px}
  .app[data-layout=lantern] .card{background:transparent;border:0;padding:0;text-align:center;min-width:110px}
  .app[data-layout=banner] .card{border-radius:10px;box-shadow:0 8px 30px -12px rgba(0,0,0,.3)}
  .card.who{display:flex;gap:12px;align-items:center}
  .app[data-layout=noir] .card.who,.app[data-layout=lantern] .card.who{display:none}
  .avatar{width:54px;height:54px;border-radius:50%;flex:none;display:grid;place-items:center;font:700 20px var(--f-display);color:var(--bg);background:radial-gradient(circle at 30% 30%,var(--gold),var(--accent));box-shadow:0 0 0 2px var(--line)}
  .app[data-layout=scroll] .avatar{border-radius:6px}
  .app[data-layout=hud] .avatar,.app[data-layout=hud-edges] .avatar{border-radius:4px;box-shadow:0 0 0 1px var(--accent)}
  .who .name{font:600 17px var(--f-display);letter-spacing:.06em}
  .who .title{font:12px var(--f-ui);color:var(--muted)}
  .app[data-layout=hud] .who .name,.app[data-layout=hud-edges] .who .name{font-family:var(--f-mono);font-size:14px;letter-spacing:.1em}
  .stats{display:flex;flex-direction:column;gap:9px}
  .app[data-layout=noir] .stats,.app[data-layout=lantern] .stats{flex-direction:row}
  .app[data-layout=hud] .stats{gap:7px}
  .stat{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:10px;font:13px var(--f-ui)}
  .app[data-layout=noir] .stat,.app[data-layout=lantern] .stat{grid-template-columns:1fr;justify-items:center;gap:4px}
  .stat .ic{width:20px;text-align:center;color:var(--c)}
  .stat .lb{color:var(--muted);letter-spacing:.06em}
  .stat .vl{font:600 13px var(--f-mono);color:var(--ink);min-width:36px;text-align:right}
  .app[data-layout=hud] .stat .vl{color:var(--c)}
  .bar{grid-column:1/-1;height:calc(6px * var(--density) + 2px);border-radius:999px;background:var(--line);overflow:hidden;position:relative}
  .app[data-layout=hud] .bar,.app[data-layout=hud-edges] .bar{height:3px;border-radius:0;background:transparent;border-top:1px dashed var(--line)}
  .bar i{display:block;height:100%;width:var(--w);background:var(--c);border-radius:inherit;transition:width .6s cubic-bezier(.2,.8,.2,1)}
  .app[data-layout=hud] .bar i,.app[data-layout=hud-edges] .bar i{border-radius:0;background:var(--c);box-shadow:0 0 8px var(--glow)}
  .app[data-layout=scroll] .bar{height:4px;border-radius:0}
  .bar.text{display:none}
  .app[data-layout=banner] .stat .ic{filter:drop-shadow(0 1px 0 rgba(0,0,0,.4))}
  .scene{display:flex;flex-wrap:wrap;gap:4px 12px;justify-content:space-between;font:12px var(--f-ui);color:var(--muted);letter-spacing:.08em}
  .scene b{color:var(--ink);font-weight:500}
  .app[data-layout=hud] .scene{font-family:var(--f-mono);text-transform:uppercase;letter-spacing:.15em}
  /* ---------- dialog ---------- */
  .main{display:flex;flex-direction:column;min-height:0}
  .dialog-panel{flex:1;display:flex;flex-direction:column;min-height:0;background:var(--panel);border:1px solid var(--line);border-radius:var(--r);backdrop-filter:blur(8px);overflow:hidden}
  .app[data-layout=hud] .dialog-panel,.app[data-layout=hud-edges] .dialog-panel{background:transparent;border:0;backdrop-filter:none;border-radius:0;justify-content:flex-end}
  .app[data-layout=noir] .dialog-panel,.app[data-layout=lantern] .dialog-panel{background:rgba(0,0,0,.35);border:0;border-top:1px solid var(--line);border-bottom:1px solid var(--line);backdrop-filter:blur(10px)}
  .app[data-layout=scroll] .dialog-panel{border-radius:4px;border:0;border-top:1px solid var(--line);border-bottom:1px solid var(--line);background:transparent;backdrop-filter:none}
  .app[data-layout=floating] .dialog-panel{box-shadow:0 20px 60px -24px rgba(0,0,0,.35)}
  .lines{flex:1;overflow:auto;padding:22px 26px;display:flex;flex-direction:column;gap:16px;scroll-behavior:smooth}
  .app[data-layout=hud] .lines,.app[data-layout=hud-edges] .lines{padding:16px 0;gap:12px}
  .app[data-layout=noir] .lines,.app[data-layout=lantern] .lines{padding:20px 28px}
  .line{max-width:78%;padding:12px 18px;border-radius:var(--r);position:relative;animation:in .45s cubic-bezier(.2,.8,.2,1) both}
  .app[data-layout=hud] .line,.app[data-layout=hud-edges] .line{max-width:70%;padding:10px 16px;border-radius:2px}
  .app[data-layout=noir] .line,.app[data-layout=lantern] .line{max-width:100%;padding:0;border-radius:0;background:none !important;text-align:center;font-size:16px}
  .app[data-layout=scroll] .line{border-radius:0;max-width:88%}
  @keyframes in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
  .line.npc{align-self:flex-start;background:linear-gradient(135deg,var(--bg2),transparent);border:1px solid var(--line);border-left:3px solid var(--accent)}
  .line.me{align-self:flex-end;background:var(--accent);color:var(--bg);border-bottom-right-radius:calc(var(--r) * .3)}
  .app[data-layout=hud] .line.me,.app[data-layout=hud-edges] .line.me{background:transparent;color:var(--me, var(--accent2));border:1px solid var(--me, var(--accent2));border-left:0;border-right:3px solid var(--me, var(--accent2))}
  .app[data-layout=noir] .line.me,.app[data-layout=lantern] .line.me{color:var(--gold);font-style:italic}
  .app[data-layout=scroll] .line.me{background:transparent;color:var(--accent2);border:1px solid var(--line);border-right:3px solid var(--accent2)}
  .line .who{display:block;font:600 11px var(--f-ui);letter-spacing:.14em;color:var(--accent);margin-bottom:4px;text-transform:uppercase}
  .line.me .who{color:inherit;opacity:.7}
  .app[data-layout=noir] .line .who,.app[data-layout=lantern] .line .who{text-align:center;color:var(--muted);margin-bottom:6px}
  .line .tx{font-size:15.5px}
  .app[data-layout=noir] .line .tx,.app[data-layout=lantern] .line .tx{font-family:var(--f-body)}
  .line.narr{align-self:center;background:none;border:0;color:var(--muted);font-style:italic;max-width:70%;text-align:center;font-size:14px;letter-spacing:.04em}
  .line.narr .tx::before{content:"〔 "}.line.narr .tx::after{content:" 〕"}
  .app[data-layout=hud] .line.narr,.app[data-layout=hud-edges] .line.narr{font-family:var(--f-mono);font-size:12px;letter-spacing:.1em;text-transform:uppercase}
  .composer{display:flex;gap:10px;padding:14px 16px;border-top:1px solid var(--line);background:rgba(0,0,0,.12)}
  .app[data-layout=hud] .composer,.app[data-layout=hud-edges] .composer,.app[data-layout=noir] .composer,.app[data-layout=lantern] .composer{background:transparent}
  .app[data-layout=scroll] .composer{border-top:1px dashed var(--line)}
  .composer input{flex:1;background:transparent;border:1px solid var(--line);border-radius:var(--r);padding:10px 14px;color:var(--ink);font:14px var(--f-body);outline:none}
  .composer input:focus{border-color:var(--accent);box-shadow:0 0 0 3px var(--glow)}
  .app[data-layout=hud] .composer input,.app[data-layout=hud-edges] .composer input{font-family:var(--f-mono);border-radius:0}
  .composer button{background:var(--accent);color:var(--bg);border:0;border-radius:var(--r);padding:0 18px;font:600 13px var(--f-ui);letter-spacing:.1em}
  .app[data-layout=hud] .composer button,.app[data-layout=hud-edges] .composer button{border-radius:0;background:transparent;color:var(--accent);border:1px solid var(--accent)}
  .app[data-layout=noir] .composer button,.app[data-layout=lantern] .composer button{background:transparent;color:var(--gold);border:1px solid var(--gold)}
  .app[data-layout=scroll] .composer button{background:var(--accent2);color:var(--bg)}
  .app[data-layout=banner] .composer button{background:var(--accent);box-shadow:inset 0 -2px 0 rgba(0,0,0,.25)}
  /* ---------- decorations ---------- */
  .deco-corners::before,.deco-corners::after{content:"";position:absolute;width:26px;height:26px;border:2px solid var(--gold);pointer-events:none}
  .app[data-layout=banner] .dialog-panel::before{left:10px;top:10px;border-right:0;border-bottom:0}
  .app[data-layout=banner] .dialog-panel::after{right:10px;top:10px;border-left:0;border-bottom:0}
  .app[data-layout=plaque] .dialog-panel::before{left:0;top:0;border-right:0;border-bottom:0}
  .app[data-layout=plaque] .dialog-panel::after{right:0;bottom:0;border-left:0;border-top:0}
  .glitch{position:relative;display:inline-block}
  .glitch::before,.glitch::after{content:attr(data-t);position:absolute;inset:0;opacity:.55}
  .glitch::before{color:var(--accent2);transform:translate(1px,0);clip-path:polygon(0 0,100% 0,100% 45%,0 45%)}
  .glitch::after{color:var(--accent);transform:translate(-1px,0);clip-path:polygon(0 55%,100% 55%,100% 100%,0 100%)}
  .brush{position:relative;padding-left:14px}
  .brush::before{content:"";position:absolute;left:0;top:50%;width:6px;height:1.4em;transform:translateY(-50%);background:linear-gradient(180deg,var(--accent),transparent);border-radius:2px}

  /* ---------- mobile: everything stacks; last so it wins the cascade ---------- */
  @media (max-width:560px){
    .app[data-layout],.app[data-layout=scroll],.app[data-layout=banner],.app[data-layout=hud],.app[data-layout=hud-edges],.app[data-layout=noir],.app[data-layout=floating],.app[data-layout=lantern],.app[data-layout=plaque]{grid-template-columns:1fr !important;grid-template-rows:auto auto 1fr !important;padding:14px !important;gap:10px !important;height:100% !important}
    .app .head,.app[data-layout] .head,.app[data-layout=scroll] .head,.app[data-layout=plaque] .head{grid-row:auto !important;grid-column:1 !important;position:static !important;transform:none !important;text-align:center !important;padding:4px 0 !important;max-width:none !important;border:0 !important;background:none !important}
    .app .head h1{font-size:24px !important;letter-spacing:.2em !important}
    .app .head .sub{max-width:none !important;font-size:12px !important;line-height:1.5 !important}
    .app .side,.app[data-layout] .side,.app[data-layout=scroll] .side,.app[data-layout=plaque] .side{grid-row:auto !important;grid-column:1 !important;position:static !important;transform:none !important;width:auto !important;max-height:none !important;overflow:visible !important;display:flex !important;flex-direction:row !important;flex-wrap:wrap;justify-content:center;gap:10px !important;border:0 !important;top:auto !important;bottom:auto !important}
    .app .side .card,.app[data-layout] .side .card{flex:1 1 100%;padding:10px 12px !important;border:1px solid var(--line) !important;border-radius:var(--r) !important;background:var(--panel) !important}
    .app .side .card.who{display:flex !important;flex:0 0 auto !important}
    .app .side .card.scene-card{display:none}
    .app .side .stats,.app[data-layout] .side .stats{flex-direction:row !important;flex-wrap:wrap;gap:6px 14px !important;justify-content:flex-start}
    .app .stat,.app[data-layout] .stat{flex:1 1 calc(50% - 8px);min-width:140px;grid-template-columns:auto 1fr auto !important;justify-items:start !important;font-size:12px !important}
    .app .stat .vl,.app[data-layout] .stat .vl{font-size:13px !important;font-family:var(--f-mono) !important;color:var(--ink) !important;text-align:right}
    .app .bar,.app[data-layout] .bar{display:block !important;height:4px !important}
    .app .main,.app[data-layout] .main,.app[data-layout=scroll] .main,.app[data-layout=plaque] .main,.app[data-layout=banner] .main{grid-row:auto !important;grid-column:1 !important;position:static !important;width:auto !important;padding:0 !important;margin:0 !important;height:auto !important;min-height:0 !important}
    .app .dialog-panel,.app[data-layout] .dialog-panel{height:calc(100vh - 330px) !important;min-height:260px !important}
    .app .lines,.app[data-layout] .lines{padding:14px 12px !important;gap:10px !important;justify-content:flex-start !important}
    .app .line,.app[data-layout] .line{max-width:92% !important;font-size:14px !important;padding:9px 12px !important}
    .app .line.narr,.app[data-layout] .line.narr{max-width:100% !important;font-size:12.5px !important}
    .app .ambient{display:none !important}
  }
  `;
  const lines = (spec.dialog || []).map((l, i) => {
    const kind = l.startsWith('[') ? 'narr' : l.startsWith('我') || l.startsWith('你') ? 'me' : 'npc';
    if (kind === 'narr') return `<div class="line narr"><span class="tx">${esc(l.replace(/^\[|\]$/g, ''))}</span></div>`;
    const [who, ...rest] = l.split(/[:：]/); const tx = rest.join(':').trim() || l;
    return `<div class="line ${kind}"><span class="who">${esc(who)}</span><span class="tx">${esc(tx)}</span></div>`;
  }).join('');
  const stats = (spec.stats || []).map(s => {
    const v = spec.statsValue?.[s.key];
    const isBar = s.max && typeof v === 'number';
    return `<div class="stat" style="--c:var(--${s.color})"><span class="ic">${s.icon}</span><span class="lb">${esc(s.label)}</span><span class="vl">${isBar ? v : esc(v ?? s.text ?? '')}</span>${isBar ? `<div class="bar" style="--w:${Math.round(v / s.max * 100)}%"><i></i></div>` : ''}</div>`;
  }).join('');
  const headTitle = spec.layout === 'hud-edges' ? `<span class="glitch" data-t="${esc(spec.title)}">${esc(spec.title)}</span>` : esc(spec.title);
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(spec.title)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;600;700;900&family=Noto+Sans+SC:wght@300;400;500;700&family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=Cinzel:wght@500;700&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
  <style>${css}</style></head><body>
  <div class="app" data-layout="${spec.layout}">
    <div class="ambient"></div>
    <header class="head"><h1 class="${spec.layout === 'scroll' ? 'brush' : ''}">${headTitle}</h1><div class="sub">${esc(spec.subtitle)}</div></header>
    <aside class="side">
      <div class="card who"><div class="avatar">${esc(spec.protagonist[0] || '旅')}</div><div><div class="name">${esc(spec.protagonist)}</div><div class="title">${esc(spec.protagonistTitle)}</div></div></div>
      <div class="card"><div class="stats">${stats}</div></div>
      <div class="card scene-card"><div class="scene"><span>⌖ <b>${esc(spec.scene.place)}</b></span><span>${esc(spec.scene.time)}</span></div></div>
    </aside>
    <main class="main"><div class="dialog-panel ${['banner','plaque'].includes(spec.layout) ? 'deco-corners' : ''}"><div class="lines">${lines || '<div class="line narr"><span class="tx">—— 对话将在此展开 ——</span></div>'}</div>
    <form class="composer" onsubmit="return false"><input placeholder="说点什么……"><button>发送</button></form></div></main>
  </div></body></html>`;
}

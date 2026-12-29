// export-st.js — convert an Atelier DesignSpec into a SillyTavern-importable theme JSON.
// ST theme schema (User Settings → UI Theme → Import): flat keys under power_user, plus custom_css.
// We map our palette onto ST's theme colour fields and write the stat-bar / message styling into custom_css.

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function toSillyTavernTheme(spec) {
  const p = spec.palette;
  const dark = isDark(p.bg);
  const theme = {
    name: `Atelier · ${spec.themeName}`,
    // ST core colour fields
    main_text_color: p.ink,
    italics_text_color: mix(p.ink, p.accent, 0.35),
    quote_text_color: mix(p.ink, p.muted, 0.4),
    blurred_text_color: p.muted,
    shadow_color: 'rgba(0,0,0,0.5)',
    chat_tint_color: p.bg,
    user_mes_blur_tint_color: p.accent,
    bot_mes_blur_tint_color: p.bg2,
    shadow_width: 1,
    font_scale: 1.0,
    blur_strength: spec.texture.vignette ? 10 : 0,
    chat_width: spec.layout === 'floating' ? 80 : spec.layout === 'lantern' || spec.layout === 'noir' ? 65 : 100,
    chat_display: spec.layout === 'hud' || spec.layout === 'hud-edges' ? 'default' : 'bubbles',
    avg_bg_prompt_darker: false,
    no_borders: spec.layout === 'hud' || spec.layout === 'hud-edges',
    waifu_mode: false,
    avatar_style: spec.layout === 'scroll' ? 'square' : spec.layout === 'hud' || spec.layout === 'hud-edges' ? 'rounded' : 'circle',
    // font
    font: spec.fonts.display,
    font_scale: spec.fonts._bodyScale || 1,
    // custom css carries what ST's schema can't express
    custom_css: buildCustomCss(spec, dark),
  };
  return JSON.stringify(theme, null, 2);
}

function isDark(hex) { const h = hex.replace('#',''); const n = h.length === 3 ? h.split('').map(c => c + c).join('') : h; const [r,g,b] = [0,2,4].map(i => parseInt(n.slice(i,i+2),16)); return (0.2126*r + 0.7152*g + 0.0722*b) < 128; }
function mix(a, b, t) { const pa = rgb(a), pb = rgb(b); return '#' + pa.map((v,i) => Math.round(v + (pb[i]-v)*t).toString(16).padStart(2,'0')).join(''); }
function rgb(hex) { const h = hex.replace('#',''); const n = h.length === 3 ? h.split('').map(c => c + c).join('') : h; return [0,2,4].map(i => parseInt(n.slice(i,i+2),16)); }

function buildCustomCss(spec, dark) {
  const p = spec.palette, f = spec.fonts, r = spec.radius;
  const grain = spec.texture.grain ? `
/* Atelier: paper grain */
#chat::before { content: ""; position: fixed; inset: 0; pointer-events: none; opacity: .05; mix-blend-mode: multiply;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='.5'/></svg>"); }` : '';
  const vig = spec.texture.vignette ? `
#chat::after { content: ""; position: fixed; inset: 0; pointer-events: none; background: radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,.5) 100%); }` : '';
  return `/* Atelier theme "${esc(spec.themeName)}" — generated for "${esc(spec.title)}" (${esc(spec.genreLabel)} / ${spec.layout}) */
/* Fonts */
#chat, .mes, .mes_text { font-family: ${f.body} !important; }
.mes_text .name, .mes .ch_name, #chat .mes .name_text { font-family: ${f.display} !important; letter-spacing: .06em; }

/* Message bubbles */
.mes { --mes-radius: ${r}px; backdrop-filter: blur(6px); }
.mes[is_user="true"] .mes_block .mes_text,
.mes[is_user="true"] { background: ${p.accent}22 !important; border-left: 3px solid ${p.accent2} !important; border-radius: ${r}px ${r}px 4px ${r}px !important; }
.mes[is_user="false"] .mes_block .mes_text,
.mes[is_user="false"] { background: ${p.bg2} !important; border-left: 3px solid ${p.accent} !important; border-radius: ${r}px ${r}px ${r}px 4px !important; }
.mes .mes_text { color: ${p.ink} !important; }
.mes[is_user="true"] .mes_text { color: ${dark ? p.ink : p.bg} !important; }

/* Narration (italic) lines */
.mes_text em, .mes_text i { color: ${p.muted}; font-style: italic; letter-spacing: .04em; }
.mes_text em::before, .mes_text i::before { content: "〔 "; }
.mes_text em::after, .mes_text i::after { content: " 〕"; }

/* Avatar */
.mes .avatar { border: 2px solid ${p.gold}; box-shadow: 0 0 0 1px ${p.line}; }

/* Status-bar hint: style <status> blocks produced by regex */
.status-bar, .stat-bar, [class*="status"] .bar { background: ${p.panel}; border: 1px solid ${p.line}; border-radius: ${r}px; font-family: ${f.mono}; color: ${p.ink}; }
.status-bar .bar-fill, .stat-bar .bar-fill { background: linear-gradient(90deg, ${p.accent}, ${p.accent2}); }
${spec.layout === 'hud' || spec.layout === 'hud-edges' ? `
/* HUD: thin lines, mono readouts */
.mes { border-radius: 2px !important; background: transparent !important; backdrop-filter: none !important; }
.mes[is_user="true"] { border: 1px solid ${p.accent2} !important; border-right-width: 3px !important; color: ${p.accent2} !important; }
.mes[is_user="false"] { border-left: 1px solid ${p.line} !important; }
.mes .mes_text { font-family: ${f.mono} !important; letter-spacing: .02em; }
#chat { background-image: repeating-linear-gradient(90deg, transparent 0 119px, ${p.line} 119px 120px), repeating-linear-gradient(0deg, transparent 0 119px, ${p.line} 119px 120px); }` : ''}
${spec.layout === 'noir' || spec.layout === 'lantern' ? `
/* Noir/Lantern: centered letterbox, no bubbles */
.mes { background: transparent !important; border: 0 !important; text-align: center; max-width: 760px; margin: 0 auto; }
.mes[is_user="true"] .mes_text { color: ${p.gold} !important; font-style: italic; }` : ''}
${spec.layout === 'scroll' ? `
/* Scroll: brush-stroke side marks, no bubble fill */
.mes { background: transparent !important; border-radius: 0 !important; }
.mes[is_user="false"] { border-left: 3px solid ${p.accent} !important; }
.mes[is_user="true"] { border-right: 3px solid ${p.accent2} !important; color: ${p.accent2} !important; }` : ''}
${grain}${vig}
/* Atelier — theme ends */`;
}

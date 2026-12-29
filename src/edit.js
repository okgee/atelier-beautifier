// edit.js — natural-language edits compiled to precise spec patches with inverse-undo.
// Design goal: an instruction can only touch the paths it names. Everything else is guaranteed unchanged,
// and the diff shown to the user is computed from the spec, not from the instruction.

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const NAMED_COLORS = { 红: '#c0392b', 朱: '#b5473a', 金: '#b7892e', 青: '#2e7d7a', 蓝: '#2f6df6', 紫: '#7a4fbf', 绿: '#3c8c5a', 白: '#f3efe6', 黑: '#141414', 灰: '#6e7682', 粉: '#d96b7b', 银: '#c9ced6', 橙: '#d9772e' };

// Intent table: regex → { paths, build(spec, m) → patch, describe }
const INTENTS = [
  // ---- typography ----
  { re: /标题[^。]*?(衬线|宋体|serif)/i, build: () => ({ patch: { 'fonts.display': '"Noto Serif SC", "EB Garamond", serif' }, why: '标题字体 → 衬线' }) },
  { re: /标题[^。]*?(无衬线|黑体|sans)/i, build: () => ({ patch: { 'fonts.display': '"Noto Sans SC", system-ui, sans-serif' }, why: '标题字体 → 无衬线' }) },
  { re: /标题[^。]*?(等宽|mono|代码)/i, build: () => ({ patch: { 'fonts.display': '"JetBrains Mono", monospace' }, why: '标题字体 → 等宽' }) },
  { re: /标题[^。]*?(大一点|放大| bigger|再大)/i, build: (s) => ({ patch: { 'fonts._titleScale': (s.fonts._titleScale || 1) * 1.2 }, why: `标题字号 ×1.2 → ${((s.fonts._titleScale || 1) * 1.2).toFixed(2)}` }) },
  { re: /标题[^。]*?(小一点|缩小|smaller|再小)/i, build: (s) => ({ patch: { 'fonts._titleScale': (s.fonts._titleScale || 1) / 1.2 }, why: `标题字号 ÷1.2 → ${((s.fonts._titleScale || 1) / 1.2).toFixed(2)}` }) },
  { re: /(正文|文字)[^。]*?(大一点|放大)/i, build: (s) => ({ patch: { 'fonts._bodyScale': (s.fonts._bodyScale || 1) * 1.12 }, why: `正文字号 ×1.12` }) },
  { re: /(正文|文字)[^。]*?(小一点|缩小)/i, build: (s) => ({ patch: { 'fonts._bodyScale': (s.fonts._bodyScale || 1) / 1.12 }, why: `正文字号 ÷1.12` }) },
  // ---- palette ----
  { re: /(强调色|主色|主色调|主题色|配色|标题色|标题颜色)[^#]*?(改成|换成|设为|改为|用|调成)\s*(#[0-9a-f]{3,6}|红|朱|金|青|蓝|紫|绿|白|黑|灰|粉|银|橙)(色)?/i,
    build: (s, m) => ({ patch: { 'palette.accent': colorOf(m[3] + (m[4] || '')) }, why: `强调色 → ${colorOf(m[3] + (m[4] || ''))}` }) },
  { re: /(背景|底色)[^#]*?(改成|换成|设为|改为|用|调成)\s*(#[0-9a-f]{3,6}|红|朱|金|青|蓝|紫|绿|白|黑|灰|粉|银|橙)(色)?/i,
    build: (s, m) => ({ patch: { 'palette.bg': colorOf(m[3] + (m[4] || '')), 'palette.panel': rgba(colorOf(m[3] + (m[4] || '')), .82) }, why: `背景 → ${colorOf(m[3] + (m[4] || ''))}` }) },
  { re: /(文字|正文)(颜色|色)[^#]*?(改成|换成|设为|改为|用|调成)\s*(#[0-9a-f]{3,6}|红|朱|金|青|蓝|紫|绿|白|黑|灰|粉|银|橙)(色)?/i,
    build: (s, m) => ({ patch: { 'palette.ink': colorOf(m[3] + (m[4] || '')) }, why: `文字色 → ${colorOf(m[3] + (m[4] || ''))}` }) },
  { re: /(换成|改成|用)\s*(深色|暗色|夜间)模式/,
    build: () => ({ patch: { 'palette.bg': '#0d0f12', 'palette.bg2': '#151821', 'palette.panel': 'rgba(22,26,34,.82)', 'palette.ink': '#e8e6e1', 'palette.muted': '#8b8f9a', 'palette.line': 'rgba(255,255,255,.12)' }, why: '切换到深色模式（5 个色值）' }) },
  { re: /(换成|改成|用)\s*(浅色|亮色|日间)模式/,
    build: () => ({ patch: { 'palette.bg': '#f6f4ee', 'palette.bg2': '#ebe6da', 'palette.panel': 'rgba(255,253,248,.86)', 'palette.ink': '#2b2a26', 'palette.muted': '#7a7468', 'palette.line': 'rgba(60,50,40,.18)' }, why: '切换到浅色模式（5 个色值）' }) },
  // ---- layout ----
  { re: /状态栏[^。]*?(顶部|上方|横排|横着)/, build: (s) => ({ patch: { layout: s.layout === 'hud-edges' ? 'hud-edges' : 'banner', 'stats._pos': 'top' }, why: '状态栏 → 顶部横排' }) },
  { re: /状态栏[^。]*?(左侧|左边|左方)/, build: () => ({ patch: { layout: 'plaque' }, why: '状态栏 → 左侧' }) },
  { re: /状态栏[^。]*?(右侧|右边|右方)/, build: () => ({ patch: { layout: 'hud' }, why: '状态栏 → 右侧' }) },
  { re: /状态栏[^。]*?(底部|下方|下边)/, build: () => ({ patch: { layout: 'lantern' }, why: '状态栏 → 底部居中' }) },
  { re: /(居中|中间)[^。]*?(对话|聊天|正文)/, build: () => ({ patch: { layout: 'lantern' }, why: '对话区 → 居中单栏' }) },
  { re: /(紧凑|密集|信息密度高)/, build: (s) => ({ patch: { density: Math.min(1, (s.density || .5) + .2) }, why: `密度 ${s.density?.toFixed(2)} → ${Math.min(1, (s.density || .5) + .2).toFixed(2)}` }) },
  { re: /(宽松|留白|疏朗|呼吸感)/, build: (s) => ({ patch: { density: Math.max(.2, (s.density || .5) - .2) }, why: `密度 ${s.density?.toFixed(2)} → ${Math.max(.2, (s.density || .5) - .2).toFixed(2)}` }) },
  // ---- stats ----
  { re: /(把|将)?\s*([\u4e00-\u9fa5]{1,4})\s*(条|值|数值|状态)?\s*(改成|设为|调到|改为|变成)\s*(\d{1,3})/, build: (s, m) => statPatch(s, m[2], m[5]) },
  { re: /(血量|生命|hp)\s*(满|加满|回满)/i, build: (s) => statPatch(s, '生命', 100) },
  { re: /(增加|加|添加)\s*(一|1)?\s*(个|条)?\s*([\u4e00-\u9fa5]{1,4})\s*(条|状态栏|数值|值|状态)/, build: (s, m) => addStat(s, m[4]) },
  { re: /(增加|加|添加)\s*(一|1)?\s*(个|条)?\s*(状态|数值|属性)\s*[:：]?\s*["「]?([\u4e00-\u9fa5]{1,4})["」]?/, build: (s, m) => addStat(s, m[5]) },
  { re: /(删掉|删除|去掉|移除)\s*([\u4e00-\u9fa5]{1,4})\s*(条|状态栏|数值)?/, build: (s, m) => removeStat(s, m[2]) },
  // ---- content ----
  { re: /标题[^。]*?(改成|换成|设为|改为)\s*["「]?(.+?)["」]?\s*(?:$|。|,|，)/, build: (s, m) => ({ patch: { title: m[2].trim() }, why: `标题文案 → 「${m[2].trim()}」` }) },
  { re: /(主角|角色名|名字)[^。]*?(改成|换成|设为|改为)\s*["「]?(.+?)["」]?\s*(?:$|。|,|，)/, build: (s, m) => ({ patch: { protagonist: m[3].trim() }, why: `主角 → ${m[3].trim()}` }) },
  { re: /(圆角)[^。]*?(大|多|更圆)/, build: () => ({ patch: { radius: 20 }, why: '圆角 → 20px' }) },
  { re: /(圆角)[^。]*?(小|直角|方|去掉)/, build: () => ({ patch: { radius: 2 }, why: '圆角 → 2px' }) },
  { re: /(去掉|关闭|不要)[^。]*?(颗粒|噪点|纹理)/, build: () => ({ patch: { 'texture.grain': false }, why: '关闭纸张颗粒' }) },
  { re: /(去掉|关闭|不要)[^。]*?(暗角|晕影)/, build: () => ({ patch: { 'texture.vignette': false }, why: '关闭暗角' }) },
];

function colorOf(tok) {
  if (!tok) return undefined;
  if (HEX.test(tok)) return tok.startsWith('#') ? tok : '#' + tok;
  const k = tok.replace(/色$/, '');
  return NAMED_COLORS[k] || NAMED_COLORS[tok] || tok;
}
function rgba(hex, a) { const h = hex.replace('#', ''); const n = h.length === 3 ? h.split('').map(c => c + c).join('') : h; const r = parseInt(n.slice(0, 2), 16), g = parseInt(n.slice(2, 4), 16), b = parseInt(n.slice(4, 6), 16); return `rgba(${r},${g},${b},${a})`; }
function findStat(s, label) { return (s.stats || []).find(x => x.label === label || x.key === label.toLowerCase() || label.includes(x.label) || x.label.includes(label)); }
function statPatch(s, label, val) {
  const st = findStat(s, label); if (!st) return null;
  const v = st.max ? Math.max(0, Math.min(st.max, Number(val))) : String(val);
  return { patch: { [`statsValue.${st.key}`]: v }, why: `${st.label} → ${v}${st.max ? '/' + st.max : ''}` };
}
function addStat(s, label) {
  if (!label) return null;
  // Deterministic key derived from the label (no Date.now: same instruction → same key, idempotent).
  const base = 'c' + [...label].map((ch) => ch.codePointAt(0).toString(36)).join('').slice(0, 8);
  let key = base; let n = 2;
  while ((s.stats || []).some((x) => x.key === key)) key = base + n++;
  const stats = [...s.stats, { key, label, icon: '◆', color: 'accent2', max: 100 }];
  return { patch: { stats, [`statsValue.${key}`]: 60 }, why: `新增状态「${label}」` };
}
function removeStat(s, label) {
  const st = findStat(s, label); if (!st) return null;
  const stats = s.stats.filter(x => x !== st);
  const patch = { stats }; const sv = { ...s.statsValue }; delete sv[st.key]; patch.statsValue = sv;
  return { patch, why: `移除状态「${st.label}」` };
}

/** Compile an instruction to { patch, why } or null. */
export function compileEdit(spec, text) {
  const t = text.trim();
  for (const it of INTENTS) { const m = t.match(it.re); if (m) { const r = it.build(spec, m); if (r && r.patch) return { ...r, input: t }; } }
  return null;
}

/** Apply a patch and return the inverse for undo. */
export function applyEdit(spec, patch) {
  const inverse = {};
  for (const [path, value] of Object.entries(patch)) {
    inverse[path] = getPath(spec, path);
    setPath(spec, path, value);
  }
  return inverse;
}
export function getPath(o, p) { return p.split('.').reduce((x, k) => (x == null ? undefined : x[k]), o); }
export function setPath(o, p, v) { const ks = p.split('.'); const last = ks.pop(); let t = o; for (const k of ks) { if (t[k] == null || typeof t[k] !== 'object') t[k] = {}; t = t[k]; } t[last] = v; }

/** Human-readable diff between two specs (shallow, by path). */
export function diffSpecs(a, b, prefix = '') {
  const out = [];
  const keys = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]);
  for (const k of keys) {
    const pa = prefix ? `${prefix}.${k}` : k; const va = a?.[k], vb = b?.[k];
    if (typeof va === 'object' && va && typeof vb === 'object' && !Array.isArray(va)) out.push(...diffSpecs(va, vb, pa));
    else if (JSON.stringify(va) !== JSON.stringify(vb)) out.push({ path: pa, from: va, to: vb });
  }
  return out;
}

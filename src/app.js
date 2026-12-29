// app.js — wires editor ↔ analyzer ↔ renderer ↔ edit engine. Keeps a full undo stack and
// shows the user exactly which spec paths each instruction touched.
import { analyze } from './design.js';
import { render } from './render.js';
import { compileEdit, applyEdit, diffSpecs } from './edit.js';
import { toSillyTavernTheme, toSillyTavernRegex } from './export-st.js';

const $ = (s) => document.querySelector(s);
let SAMPLES = {}; // loaded from ./samples.json

const state = { work: null, spec: null, undo: [], redo: [], edits: 0, undos: 0 };

function loadSample(k) { $('#json').value = JSON.stringify(SAMPLES[k], null, 2); state.work = SAMPLES[k]; }
function log(role, text, extra = '') {
  const el = document.createElement('div'); el.className = `msg ${role}`;
  el.innerHTML = `${escape(text)}${extra}`;
  $('#chat-log').appendChild(el); $('#chat-log').scrollTop = 1e9;
  return el;
}
const escape = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

function generate() {
  try { state.work = JSON.parse($('#json').value); } catch (e) { log('sys', 'JSON 解析失败：' + e.message); return; }
  state.spec = analyze(state.work); state.undo = []; state.redo = [];
  paint(); $('#theme-name').textContent = `${state.spec.themeName} · ${state.spec.genreLabel} · ${state.spec.layout}`;
  const a = state.spec;
  log('sys', `已生成「${a.title}」`);
  log('bot', `我读到的作品：${a.genreLabel}题材，玩法偏「${a.gameplay}」，情绪基调是${state.work.tone || '未注明'}。\n\n设计判断：\n· 配色「${a.themeName}」——取自${a.era}的材质感（${a.palette.bg} 底 / ${a.palette.accent} 强调）\n· 版式 ${a.layout}：${layoutWhy(a.layout)}\n· 字体 ${fontWhy(a.fonts.display)}\n· 状态栏 ${a.stats.length} 项：${a.stats.map(s => s.label).join(' / ')}\n\n现在可以告诉我改哪里，例如"把状态栏改成顶部横排"、"标题换成衬线体"、"把灵力调到 20"。`);
  showPane('chat');
}
const layoutWhy = L => ({ scroll: '竖向卷轴式，符合东方阅读流', banner: '顶部徽记横幅，重心上移', hud: '四角锚定的 HUD，信息悬浮', 'hud-edges': '出血式边栏，强化屏幕边界', noir: '信箱式居中，营造舞台感', floating: '浮动卡片，留白呼吸', lantern: '单栏居中，聚焦对话', plaque: '铭牌 + 侧栏，稳重' }[L] || L);
const fontWhy = f => f.includes('Serif SC') ? '思源宋体（衬线，古意）' : f.includes('Garamond') ? 'EB Garamond（西文衬线）' : f.includes('Mono') ? 'JetBrains Mono（等宽，机械感）' : '思源黑体（现代无衬线）';

function paint() { $('#frame').srcdoc = render(state.spec); }

function edit(text) {
  const e = compileEdit(state.spec, text);
  if (!e) { log('bot', `没听懂「${text}」。我会的：改颜色（#hex 或"红色"）、换深/浅色、标题字体、状态栏位置（顶部/左/右/底部）、改数值、加/删状态栏、改标题、主角名、圆角、去噪点/暗角、紧凑/宽松、撤回。`); return; }
  const before = JSON.parse(JSON.stringify(state.spec));
  const inv = applyEdit(state.spec, e.patch);
  state.undo.push(inv); state.redo = []; state.edits++;
  const d = diffSpecs(before, state.spec);
  log('user', text);
  log('bot', `已应用：${e.why}`, `<span class="diff">${d.map(x => `<span><span class="del">-${fmt(x.from)}</span> → +${fmt(x.to)}  <i style="color:#8b8f9a">${x.path}</i></span>`).join('')}</span>`);
  $('#theme-name').textContent = `${state.spec.themeName} · ${state.spec.genreLabel} · ${state.spec.layout}`;
  paint();
  const chips = [...Array(state.edits)].map((_, i) => `#${i + 1}`);
  $('#history').innerHTML = chips.map(c => `<button data-undo="${c}">${c}</button>`).join('') + (state.undo.length ? `<button id="undo-btn">↶ 撤回 (${state.undo.length})</button>` : '');
  $('#undo-btn')?.addEventListener('click', undo);
  $('#history').querySelectorAll('[data-undo]').forEach(b => b.title = '点击撤回到这一步之前');
}
const fmt = v => typeof v === 'object' ? JSON.stringify(v).slice(0, 40) + (JSON.stringify(v).length > 40 ? '…' : '') : String(v);

function undo(n = 1) {
  if (!state.undo.length) { log('sys', '没有可撤回的操作'); return; }
  const before = JSON.parse(JSON.stringify(state.spec));
  for (let i = 0; i < n && state.undo.length; i++) { const inv = state.undo.pop(); applyEdit(state.spec, inv); state.redos = (state.redos || []).concat(inv); }
  state.undos++;
  const d = diffSpecs(before, state.spec);
  log('bot', `已撤回 ${n} 步`, `<span class="diff">${d.map(x => `<span>恢复 <i style="color:#8b8f9a">${x.path}</i> → ${fmt(x.to)}</span>`).join('')}</span>`);
  paint(); edit.__refresh?.();
}

// ---- wiring ----
$('#tabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) showPane(b.dataset.pane); });
function showPane(k) { document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.pane === k)); document.querySelectorAll('.pane').forEach(p => p.classList.toggle('on', p.id === 'pane-' + k)); }
$('#analyze-btn').addEventListener('click', generate);
$('#export-hud-btn').addEventListener('click', () => {
  if (!state.spec) { generate(); }
  const json = toSillyTavernRegex(state.spec);
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  a.download = `atelier-${state.spec.genre}-hud.json`; a.click();
  log('sys', `已导出状态栏正则「${state.spec.themeName}」— 酒馆 → Extensions → Regex → Import；让模型每轮输出 [状态|${state.spec.stats.map(s => s.label + ':…').join('|')}]`);
});
$('#export-btn').addEventListener('click', () => {
  if (!state.spec) { generate(); }
  const json = toSillyTavernTheme(state.spec);
  const blob = new Blob([json], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = `atelier-${state.spec.genre}-${state.spec.themeName}.json`; a.click();
  log('sys', `已导出 SillyTavern 主题「${state.spec.themeName}」— 酒馆 → User Settings → UI Theme → Import`);
});
$('#analyze-btn-inline').addEventListener('click', generate);
$('#chat-form').addEventListener('submit', (e) => {
  e.preventDefault(); const t = $('#chat-in').value.trim(); if (!t) return; $('#chat-in').value = '';
  if (!state.spec) generate();
  if (/^(撤回|撤销|undo|回退)/i.test(t)) { const m = t.match(/(\d+)\s*步/); undo(m ? +m[1] : 1); return; }
  if (/^(换|重新|再)(一套|个)?(主题|生成)/.test(t)) { const keys = Object.keys(SAMPLES).filter(k => SAMPLES[k] !== state.work); loadSample(keys[Math.floor(Math.random() * keys.length)]); generate(); return; }
  edit(t);
});
document.querySelectorAll('.vs').forEach(b => b.addEventListener('click', () => { document.querySelectorAll('.vs').forEach(x => x.classList.toggle('on', x === b)); $('#frame-wrap').classList.toggle('mobile', b.dataset.w === 'mobile'); }));
// Undo count badge on the panel
const _origEdit = edit;
document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey && document.activeElement !== $('#json')) { e.preventDefault(); undo(1); } });

fetch('./samples.json').then(r => r.json()).then(j => { SAMPLES = j; loadSample('xianxia'); generate(); }).catch(e => console.error('samples load failed', e));
// expose for automated verification
window.__atelier = { state, generate, edit, undo, compile: (t) => compileEdit(state.spec, t), diffNow: (t) => { const b = JSON.parse(JSON.stringify(state.spec)); const e = compileEdit(state.spec, t); if (!e) return null; applyEdit(state.spec, e.patch); const d = diffSpecs(b, state.spec); state.undo.push(Object.fromEntries(d.map(x => [x.path, x.from]))); paint(); return d; } };

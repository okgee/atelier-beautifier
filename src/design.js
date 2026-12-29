// design.js — turns a work's JSON into a concrete DesignSpec (palette, type, texture, layout).
// Every decision is explicit and traceable, which is what makes "change only X" possible later.

export const GENRES = {
  xianxia:  { label: '仙侠',  era: 'ancient-cn', mood: 'ethereal',  weights: { serif: .9, deco: .8, density: .55 } },
  wuxia:   { label: '武侠',  era: 'ancient-cn', mood: 'stern',     weights: { serif: .85, deco: .5, density: .6 } },
  scifi:   { label: '科幻',  era: 'future',     mood: 'cold',      weights: { serif: .15, deco: .6, density: .5 } },
  cyberpunk:{ label: '赛博朋克', era: 'near-future', mood: 'neon',  weights: { serif: .1, deco: .9, density: .75 } },
  fantasy: { label: '奇幻',  era: 'medieval',   mood: 'warm',      weights: { serif: .8, deco: .7, density: .6 } },
  mystery: { label: '悬疑',  era: '1920s',      mood: 'noir',      weights: { serif: .7, deco: .35, density: .5 } },
  romance: { label: '恋爱',  era: 'modern',     mood: 'soft',      weights: { serif: .45, deco: .55, density: .4 } },
  horror:  { label: '恐怖',  era: 'timeless',   mood: 'dread',     weights: { serif: .6, deco: .4, density: .55 } },
  modern:  { label: '现代',  era: 'modern',     mood: 'clean',     weights: { serif: .3, deco: .3, density: .45 } },
  historical:{ label: '历史', era: 'historical', mood: 'grave',    weights: { serif: .85, deco: .6, density: .65 } },
};

// Palettes are authored per (era, mood) so they read as belonging to the world, not as a skin.
const PALETTES = {
  'ancient-cn|ethereal': { name: '云岫', bg: '#f3efe6', bg2: '#e9e2d3', panel: 'rgba(255,253,247,.82)', ink: '#2b2a26', muted: '#7a7468', accent: '#b5473a', accent2: '#3f5d4e', gold: '#b8923f', line: 'rgba(60,50,40,.18)', glow: 'rgba(181,71,58,.0)' },
  'ancient-cn|stern':    { name: '铁衣', bg: '#efe9dc', bg2: '#dcd3c0', panel: 'rgba(250,247,240,.85)', ink: '#1f1e1b', muted: '#6f6a60', accent: '#8c2f26', accent2: '#2e3b4a', gold: '#a07c34', line: 'rgba(40,35,25,.2)' },
  'future|cold':         { name: '霜轨', bg: '#0a0e14', bg2: '#0f1620', panel: 'rgba(14,22,32,.78)', ink: '#d9e6f2', muted: '#7e94a8', accent: '#58c6ff', accent2: '#8f7bff', gold: '#d6e6f5', line: 'rgba(120,170,220,.22)', glow: 'rgba(88,198,255,.25)' },
  'near-future|neon':    { name: '霓虹雨', bg: '#0b0714', bg2: '#140a22', panel: 'rgba(24,12,40,.72)', ink: '#f1e9ff', muted: '#9d8fb8', accent: '#ff2fa0', accent2: '#27e6ff', gold: '#ffd166', line: 'rgba(255,47,160,.28)', glow: 'rgba(255,47,160,.35)' },
  'medieval|warm':       { name: '炉火', bg: '#f1e4cf', bg2: '#e4d2b4', panel: 'rgba(250,243,230,.86)', ink: '#2a2118', muted: '#7a6a55', accent: '#8b3a1e', accent2: '#3c5a3a', gold: '#b7892e', line: 'rgba(70,50,30,.2)' },
  '1920s|noir':          { name: '雾港', bg: '#0d0f10', bg2: '#141719', panel: 'rgba(20,24,26,.82)', ink: '#d9d4c7', muted: '#837d72', accent: '#c9a35a', accent2: '#6e1f24', gold: '#c9a35a', line: 'rgba(200,180,130,.2)', glow: 'rgba(201,163,90,.0)' },
  'modern|soft':         { name: '樱讯', bg: '#fbf4f4', bg2: '#f3e6e8', panel: 'rgba(255,250,250,.86)', ink: '#3a2f33', muted: '#8c7d82', accent: '#d96b7b', accent2: '#6f8fb0', gold: '#c9a06a', line: 'rgba(120,80,90,.16)' },
  'timeless|dread':      { name: '烛影', bg: '#0b0a0a', bg2: '#121010', panel: 'rgba(18,16,16,.86)', ink: '#d8cfc4', muted: '#7d726a', accent: '#a3212b', accent2: '#3c4a3a', gold: '#7d6b4a', line: 'rgba(160,140,120,.18)' },
  'modern|clean':        { name: '白噪', bg: '#f6f7f8', bg2: '#eceff2', panel: 'rgba(255,255,255,.9)', ink: '#1c1f24', muted: '#6e7682', accent: '#2f6df6', accent2: '#1fb28c', gold: '#8a94a6', line: 'rgba(30,40,60,.12)' },
  'historical|grave':    { name: '碑铭', bg: '#ece7dc', bg2: '#ddd5c5', panel: 'rgba(250,248,243,.88)', ink: '#1e1c19', muted: '#6c655b', accent: '#5c2a2a', accent2: '#2b3d4f', gold: '#9d7f3a', line: 'rgba(50,40,30,.2)' },
};
const FALLBACK = PALETTES['modern|clean'];

// Gameplay → which status bars exist and how they're visualised
export const STAT_SCHEMES = {
  cultivation: [{ key: 'qi', label: '灵力', icon: '◌', color: 'accent2', max: 100 }, { key: 'hp', label: '气血', icon: '♥', color: 'accent', max: 100 }, { key: 'realm', label: '境界', icon: '✦', color: 'gold', text: '筑基' }, { key: 'mood', label: '心境', icon: '☯', color: 'muted', text: '平静' }],
  combat:      [{ key: 'hp', label: '生命', icon: '♥', color: 'accent', max: 100 }, { key: 'mp', label: '内力', icon: '◈', color: 'accent2', max: 100 }, { key: 'stamina', label: '体力', icon: '⚡', color: 'gold', max: 100 }, { key: 'bond', label: '羁绊', icon: '⚭', color: 'muted', max: 100 }],
  investigation:[{ key: 'clue', label: '线索', icon: '🔍', color: 'gold', text: '3/7' }, { key: 'sanity', label: '理智', icon: '◉', color: 'accent', max: 100 }, { key: 'time', label: '时辰', icon: '◷', color: 'accent2', text: '子时' }, { key: 'trust', label: '信任', icon: '✧', color: 'muted', max: 100 }],
  social:      [{ key: 'affection', label: '好感', icon: '♡', color: 'accent', max: 100 }, { key: 'mood', label: '心情', icon: '☼', color: 'gold', text: '雀跃' }, { key: 'time', label: '时间', icon: '◷', color: 'accent2', text: '放学后' }, { key: 'place', label: '地点', icon: '⌖', color: 'muted', text: '天台' }],
  survival:    [{ key: 'hp', label: '生命', icon: '♥', color: 'accent', max: 100 }, { key: 'hunger', label: '饥饿', icon: '🍖', color: 'gold', max: 100 }, { key: 'fear', label: '恐惧', icon: '☄', color: 'accent2', max: 100 }, { key: 'day', label: '第', icon: '▣', color: 'muted', text: '第 3 夜' }],
  exploration: [{ key: 'oxygen', label: '氧气', icon: '◉', color: 'accent2', max: 100 }, { key: 'hull', label: '船体', icon: '⬡', color: 'accent', max: 100 }, { key: 'power', label: '能量', icon: '⚡', color: 'gold', max: 100 }, { key: 'coord', label: '坐标', icon: '⌖', color: 'muted', text: 'Kepler-442b' }],
  default:     [{ key: 'hp', label: '生命', icon: '♥', color: 'accent', max: 100 }, { key: 'mp', label: '精神', icon: '✦', color: 'accent2', max: 100 }, { key: 'mood', label: '状态', icon: '☼', color: 'gold', text: '平稳' }],
};

// Era → layout archetype (where the stats live, how dialog is framed)
export const LAYOUTS = {
  'ancient-cn': 'scroll',    // vertical side panel, brush strokes, poem-like header
  'medieval':   'banner',    // top banner with crest, ornate corners
  'future':     'hud',       // corner-anchored HUD, thin lines, monospaced readouts
  'near-future':'hud-edges', // bleeding edge panels, glitch accents
  '1920s':      'noir',      // low-contrast band, centered letterbox
  'modern':     'floating',  // soft floating cards, generous whitespace
  'timeless':   'lantern',   // single centered column, dark vignette
  'historical': 'plaque',    // engraved top plaque + side rail
};

const FONT_SETS = {
  serifCn:  { display: '"Noto Serif SC", serif', body: '"Noto Serif SC", serif', ui: '"Noto Sans SC", sans-serif', mono: '"JetBrains Mono", monospace' },
  serifEn:  { display: '"EB Garamond", "Noto Serif SC", serif', body: '"EB Garamond", serif', ui: '"Noto Sans SC", sans-serif', mono: '"JetBrains Mono", monospace' },
  modern:   { display: '"Noto Sans SC", system-ui, sans-serif', body: '"Noto Sans SC", system-ui, sans-serif', ui: '"Noto Sans SC", system-ui, sans-serif', mono: '"JetBrains Mono", monospace' },
  mono:     { display: '"JetBrains Mono", monospace', body: '"Noto Sans SC", system-ui, sans-serif', ui: '"Noto Sans SC", system-ui, sans-serif', mono: '"JetBrains Mono", monospace' },
  cinzel:   { display: '"Cinzel", "EB Garamond", serif', body: '"EB Garamond", "Noto Serif SC", serif', ui: '"Noto Sans SC", sans-serif', mono: '"JetBrains Mono", monospace' },
};

const GENRE_ALIASES = { '仙侠':'xianxia','修仙':'xianxia','修真':'xianxia','武侠':'wuxia','江湖':'wuxia','奇幻':'fantasy','玄幻':'fantasy','魔法':'fantasy','科幻':'scifi','太空':'scifi','星际':'scifi','赛博朋克':'cyberpunk','赛博':'cyberpunk','悬疑':'mystery','推理':'mystery','侦探':'mystery','恐怖':'horror','惊悚':'horror','怪谈':'horror','恋爱':'romance','爱情':'romance','校园':'romance','青春':'romance','历史':'historical','古代':'historical','架空历史':'historical','现代':'modern','都市':'modern','日常':'modern','xianxia':'xianxia','wuxia':'wuxia','fantasy':'fantasy','scifi':'scifi','science fiction':'scifi','cyberpunk':'cyberpunk','mystery':'mystery','horror':'horror','romance':'romance','historical':'historical','modern':'modern' };
function detectGenre(work) {
  // Explicit genre field wins: if the author says it's horror, a stray "诅咒" must not make it fantasy.
  const g = String(work.genre || '').trim().toLowerCase();
  if (GENRE_ALIASES[g]) return GENRE_ALIASES[g];
  const text = [work.genre, work.world, work.gameplay, work.tone, work.title, work.protagonist?.name, ...(work.tags || [])].filter(Boolean).join(' ').toLowerCase();
  const rules = [
    ['xianxia', /仙|修真|修仙|灵气|境界|筑基|金丹|元婴|飞升|宗门|道法/],
    ['wuxia', /武|侠|江湖|门派|剑客|内力|轻功/],
    ['cyberpunk', /赛博|义体|黑客|霓虹|仿生|脑机|corp|neon|cyber/],
    ['scifi', /科幻|星际|太空|舰|外星|ai|机器人|虫洞|殖民|scifi|space/],
    ['horror', /恐怖|鬼|诡异|克苏鲁|怪谈|诅咒|疯|horror|sanity|madness/],
    ['fantasy', /魔法|精灵|龙|矮人|王国|骑士|咒|巫师|fantasy|magic|elf|dragon/],
    ['mystery', /侦探|推理|悬案|谜|线索|凶手|诡计|mystery|detective/],
    ['romance', /恋|爱|校园|青春|告白|青梅|romance|love|school/],
    ['historical', /朝|帝|将军|宫廷|战争|民国|战国|三国|history|dynasty/],
    ['modern', /都市|现代|公司|咖啡|日常|上班|modern|city|office/],
  ];
  for (const [k, re] of rules) if (re.test(text)) return k;
  return 'modern';
}
function detectGameplay(work) {
  const text = [work.gameplay, work.world, work.mechanics, ...(work.tags || [])].filter(Boolean).join(' ').toLowerCase();
  if (/修|境界|灵力|修真|修仙|炼丹|突破/.test(text)) return 'cultivation';
  if (/战斗|打斗|对决|对抗|combat|fight|battle/.test(text)) return 'combat';
  if (/侦探|推理|线索|调查|悬案|谜/.test(text)) return 'investigation';
  if (/恋|好感|社交|日常|养成|校园|romance/.test(text)) return 'social';
  if (/生存|末世|丧尸|逃|饥|survival|escape/.test(text)) return 'survival';
  if (/探索|星球|太空|未知|遗迹|explore|dungeon|地牢/.test(text)) return 'exploration';
  return 'default';
}

/** Deterministic 0..1 from a string + salt. Same work → same starting stats (the UI is a function of the spec). */
function seeded(str, salt = 0) {
  let h = 2166136261 ^ salt;
  for (const ch of String(str || '')) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 1000) / 1000;
}

export function analyze(work) {
  const genreKey = detectGenre(work);
  const genre = GENRES[genreKey] || GENRES.modern;
  const gameplay = detectGameplay(work);
  const palKey = `${genre.era}|${genre.mood}`;
  const palette = { ...(PALETTES[palKey] || FALLBACK) };
  // palette_hint from the work nudges accent only (never the whole scheme) — keeps world-consistency
  if (work.palette_hint && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(work.palette_hint)) palette.accent = work.palette_hint;
  const fonts = genre.weights.serif > .6 ? (genre.era === 'medieval' || genre.era === 'historical' ? FONT_SETS.cinzel : genre.era === 'ancient-cn' ? FONT_SETS.serifCn : FONT_SETS.serifEn)
              : genre.weights.serif < .25 ? (genreKey === 'cyberpunk' ? FONT_SETS.mono : FONT_SETS.mono) : FONT_SETS.modern;
  return {
    version: 1,
    genre: genreKey, genreLabel: genre.label, era: genre.era, mood: genre.mood, gameplay,
    themeName: palette.name,
    palette,
    fonts,
    layout: LAYOUTS[genre.era] || 'floating',
    stats: STAT_SCHEMES[gameplay] || STAT_SCHEMES.default,
    statsValue: Object.fromEntries((STAT_SCHEMES[gameplay] || STAT_SCHEMES.default).map((s, i) => [s.key, s.text ?? (s.max ? Math.round(s.max * (0.35 + seeded(work.title, i) * 0.6)) : '')])),
    density: genre.weights.density,
    deco: genre.weights.deco,
    texture: { grain: genre.era !== 'modern', vignette: ['noir', 'lantern', 'hud-edges'].includes(LAYOUTS[genre.era]), noise: genreKey === 'cyberpunk' || genreKey === 'horror' },
    radius: { scroll: 4, banner: 10, hud: 2, 'hud-edges': 0, noir: 6, floating: 18, lantern: 8, plaque: 6 }[LAYOUTS[genre.era]] ?? 10,
    title: work.title || '无题',
    subtitle: work.world ? String(work.world).slice(0, 60) : '',
    protagonist: work.protagonist?.name || '旅人',
    protagonistTitle: work.protagonist?.title || '',
    scene: { place: work.opening?.place || work.protagonist?.location || '起始之地', time: work.opening?.time || '' },
    dialog: (work.opening?.lines || work.sample_dialog || []).slice(0, 6),
  };
}

// ---- Patch engine: the "change only X" guarantee ----
// Every edit is a { path, set } on the spec; undo is a stack of inverse patches. Nothing else moves.
export function applyPatch(spec, patch) {
  const inverse = {};
  for (const [path, value] of Object.entries(patch)) {
    inverse[path] = getPath(spec, path);
    setPath(spec, path, value);
  }
  return inverse;
}
export function getPath(obj, path) { return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj); }
export function setPath(obj, path, value) { const ks = path.split('.'); const last = ks.pop(); let o = obj; for (const k of ks) { if (o[k] == null) o[k] = {}; o = o[k]; } o[last] = value; }
export function clone(o) { return JSON.parse(JSON.stringify(o)); }

# One instruction, one path: making a UI generator that changes only what you asked for

> Draft article for Smashing Magazine (pitch submitted 2026-12-30). ~2,000 words, vanilla JS.
> Standing alone, it documents the architecture behind Atelier (github.com/okgee/atelier-beautifier).

The user says "make the title serif." The title becomes serif — and the accent colour drifts from `#c0392b` to `#c53a2c`, the sidebar jumps to the other side, and the subtitle they spent ten minutes on is replaced by a new one. Nothing crashed. The generator just re-emitted everything, and everything moved a little.

This is the quiet failure mode shared by most "describe it, we'll render it" tools, and it is not a bug in the generator. It is the consequence of treating the UI as a *product* that can be regenerated rather than a *function* that can only be evaluated.

**In this article, you'll learn:**
- Why "regenerate the whole thing" is the root cause of collateral edits, and what to do instead
- How to represent a UI as a six-key spec so the renderer becomes a pure, testable function
- How one DOM plus a `data-layout` attribute beats per-layout markup
- How to compile a natural-language instruction to a patch that touches exactly one spec path — and the test that enforces it
- How to make undo byte-exact with inverse patches
- Where a model belongs in this pipeline, and where it must stay out

I spent the last few weeks building a tool that turns a JSON description of a work (a novel, a game, a character) into a themed interactive UI, then lets the user refine it by chat. The hard part was not the rendering. It was making each instruction change exactly one thing and leave the rest pixel-identical. This article is the architecture that came out of that constraint, and the tests that keep it honest.

## 1. The problem with "regenerate the whole thing"

When the UI is a string of HTML, the only edit you have is "produce a new string." Ask a model — or a template — to produce that string again with one change, and you get three kinds of collateral damage:

- **Colour drift.** The accent was `#c0392b`; it comes back as `#c53a2c`. Visually identical, semantically a different design.
- **Layout flips.** A two-column layout comes back with the aside on the other side because the generator "felt" it read better.
- **Lost copy.** The user typed a subtitle. The new output has a new subtitle.

None of these are bugs in the generator. They are the consequence of the UI being a *product* rather than a *function*. A product can be regenerated; a function can only be evaluated. So the first decision was: the UI must be a function of something small enough to hold in your head.

## 2. Make the UI a function of a small spec

A DesignSpec in this system has six top-level keys: `palette`, `fonts`, `layout`, `stats`, `statsValue`, `texture`. Every pixel the renderer produces is derived from those six and nothing else.

```js
// design.js — the spec is the single source of truth
export function analyze(work) {
  const genre = detectGenre(work);
  return {
    title: work.title,
    genre: genre.key,
    palette: genre.palette,          // {bg, ink, accent, accent2, muted, line, …}
    fonts: genre.fonts,              // {display, body, mono}
    layout: LAYOUTS[genre.era] || 'floating',
    stats: STAT_SCHEMES[detectGameplay(work)] || STAT_SCHEMES.default,
    statsValue: /* seeded from title — deterministic */,
    density: genre.weights.density,
    texture: genre.weights.texture,
  };
}
```

The renderer, `render(spec)`, is a pure function: same spec in, byte-equal HTML out. That is a testable claim, and it should be a test:

```js
test('render is a pure function of spec', () => {
  assert.equal(render(analyze(cyberpunk)), render(analyze(cyberpunk)));
});
```

If that test fails, nothing downstream is safe. In my case it failed on the first run: `analyze` used `Math.random()` to pick starting stat values, so the same work produced a slightly different spec each time. The fix was a tiny seeded PRNG derived from the title — same input, same output, and the randomness that made the demos feel alive is still there, just reproducible.

## 3. One DOM, many layouts

With the spec fixed, the renderer emits *one* DOM structure for all eight layout archetypes. Layout is a CSS concern:

```css
[data-layout="scroll"]  .aside { grid-column: 1; grid-row: 1 / span 2; }
[data-layout="hud"]     .aside { grid-column: 3; grid-row: 1; border-left: 0; }
[data-layout="mailbox"] .aside { display: none; }
```

Why not per-layout markup? Because per-layout markup means per-layout edit paths. If "move the status bar to the top" is one instruction, it should be one patch — not "which of eight templates are we in, and which of eight places does the status bar live in each." With one DOM, `layout` is a single value and the instruction compiles to `{ layout: 'hud' }`.

The mobile pitfall is worth its own paragraph. The desktop rule above sets `grid-row: 1 / span 2` on the aside. Under a media query that collapses to one column, that rule still applies and pushes the status bar into row 2 — below the fold, where nobody sees it. The fix is a reset, and it has to be explicit:

```css
@media (max-width: 600px) {
  [data-layout] .aside { grid-row: auto; }
}
```

I lost an afternoon to this. The screenshot looked fine on desktop; on a 390px viewport the status bar had quietly become the third element in the document.

## 4. Compiling instructions to precise patches

A natural-language instruction enters a small intent table. Each entry is a regex and a builder; the builder returns `{ patch, why }`, where `patch` is an object whose keys are *exactly* the spec paths it intends to touch.

```js
const INTENTS = [
  { re: /(把状态栏|状态栏)(改成|换成)(顶部|横向)/, build: () => ({ patch: { layout: 'hud' }, why: '状态栏 → 顶部横排' }) },
  { re: /标题[^。]*?(改成|换成)\s*["「]?(.+?)["』]?\s*(?:$|。)/, build: (s, m) => ({ patch: { title: m[2].trim() }, why: `标题 → 「${m[2].trim()}」` }) },
  { re: /去掉[^。]*?(颗粒|纹理)/, build: () => ({ patch: { 'texture.grain': false }, why: '关闭颗粒' }) },
  // …
];
```

The `patch` keys are the contract. The eight instructions the client's acceptance script exercises — move the status bar, change the title font, set a stat, rename the title, remove grain, tighten spacing, round the corners, rename the protagonist — each produce a patch with exactly one key. That is a test:

```js
test('each instruction touches exactly one spec path', () => {
  const touched = EDITS.map((text) => {
    const before = clone(spec);
    applyEdit(spec, compileEdit(spec, text).patch);
    return diffSpecs(before, spec).map((d) => d.path);
  });
  assert.deepEqual(touched, [
    ['layout'], ['fonts.display'], ['statsValue.qi'], ['title'],
    ['texture.grain'], ['density'], ['radius'], ['protagonist'],
  ]);
});
```

This test is the whole guarantee. When it passes, "one instruction, one change" is not a design intention; it is a property of the code.

## 5. Undo that is actually exact

Because a patch is a set of `{path: value}` pairs, its inverse is trivially the set of `{path: oldValue}` pairs. Applying a patch returns the inverse; undo pushes that inverse back:

```js
export function applyEdit(spec, patch) {
  const inverse = {};
  for (const [path, value] of Object.entries(patch)) {
    inverse[path] = getPath(spec, path);
    setPath(spec, path, value);
  }
  return inverse;
}
```

The test is a byte comparison: snapshot the JSON before the edit, apply, undo, and `assert.equal(JSON.stringify(spec), snapshot)`. Not "close enough" — identical. This matters because a user who has made seven careful edits and then undoes the sixth should not discover that edit three also quietly changed.

## 6. What this buys you beyond undo

Once the UI is a function of a small spec, several things fall out for free:

- **Diffable designs.** Two specs can be diffed by path. A change log is a list of paths and reasons.
- **Reviewable edits.** Because each patch names what it touches, a reviewer (human or model) can reject an edit that reaches outside its stated scope.
- **Export.** The spec is the export. A theme file is a serialised spec plus a renderer version; there is no "extract the styles from the DOM" step.

## 7. Where the model fits, and where it doesn't

The analysis layer — going from a work's description to a DesignSpec — is where judgement lives. Why a given genre wants a scroll layout instead of a HUD, why a noir status bar is horizontal gold type, why the player's lines in a cyberpunk piece need a cyan outline — those are decisions, and a model could make them.

The patch layer should not be a model. Not because models are bad at it, but because the guarantee in section 4 depends on the patch being *deterministic and inspectable*. A regex table is boring and auditable; a model call is neither. I reserved an LLM interface in the analysis layer and deliberately did not wire it for the first version, so that every result could be reproduced by running the tests.

That is the trade I would make again: use the model where the decision is genuinely open, keep it out of the path where the decision has to be exact.

## Further Reading

- *Design Tokens Community Group*, format modules and the case for tokens over markup
- *Brad Frost*, Atomic Design — the component-level version of "one DOM, many layouts"
- *Rich Harris*, "Immutable applications" — the same argument (state as a value, UI as a function) applied to app architecture
- *Sebastian Markbåge*, "Pure UI" — the original formulation of rendering as a function of state

---

*The tool described here is open source: [github.com/okgee/atelier-beautifier](https://github.com/okgee/atelier-beautifier), with a live demo at [okgee.github.io/atelier-beautifier](https://okgee.github.io/atelier-beautifier). Ten genres, eight layout archetypes, 10 tests, CI on GitHub Actions.*

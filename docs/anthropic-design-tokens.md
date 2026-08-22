# The "Anthropic Aesthetic" — Design Token Spec

Research basis: extracted directly from **anthropic.com's live production stylesheet**
(`https://cdn.prod.website-files.com/67ce28cfec624e2b733f8a52/css/ant-brand.shared.12b4f6b4d.min.css`)
and homepage HTML in Feb 2026. All hex values marked `[EXACT]` are Anthropic's own
published `--swatch--*` variables. Dark mode values are **[APPROXIMATION]** — claude.ai
was not inspectable (Cloudflare challenge) and Anthropic publishes no dark-mode tokens.
Web search tooling was unavailable in this session; facts come from first-party source code.

---

## A) Token block

```css
/* ============================================================
   ANTHROPIC-STYLE TOKENS — Light (default)
   Palette names/hexes match Anthropic's own --swatch-- tokens:
   ivory, slate, cloud, clay, kraft, oat, olive, cactus, sky,
   heather, fig, coral.
   ============================================================ */
:root {
  /* --- Core palette [EXACT] -------------------------------- */
  --an-ivory-light:   #faf9f5;  /* primary page background        */
  --an-ivory-medium:  #f0eee6;  /* signature warm cream, section bg */
  --an-ivory-dark:    #e8e6dc;  /* pressed / deeper surface       */
  --an-slate-dark:    #141413;  /* near-black ink, primary text   */
  --an-slate-medium:  #3d3d3a;  /* strong secondary text          */
  --an-slate-light:   #5e5d59;  /* muted text, link hover         */
  --an-cloud-dark:    #87867f;  /* captions, disabled             */
  --an-cloud-medium:  #b0aea5;  /* "agate" fine print             */
  --an-cloud-light:   #d1cfc5;  /* hairline borders on cream      */

  /* Accents [EXACT] */
  --an-clay:          #d97757;  /* THE Claude terracotta          */
  --an-accent-deep:   #c6613f;  /* darker clay — hovers, AA text  */
  --an-kraft:         #d4a27f;
  --an-manilla:       #ebdbbc;
  --an-oat:           #e3dacc;
  --an-olive:         #788c5d;
  --an-cactus:        #bcd1ca;
  --an-sky:           #6a9bcc;
  --an-heather:       #cbcadb;
  --an-fig:           #c46686;
  --an-coral:         #ebcece;

  /* --- Semantic roles (mirrors their --_color-theme--*) ----- */
  --bg:               var(--an-ivory-light);
  --bg-section:       var(--an-ivory-medium);
  --bg-raised:        #ffffff;              /* cards sit WHITE on cream */
  --bg-hover:         var(--an-ivory-dark);
  --ink:              var(--an-slate-dark);
  --ink-secondary:    var(--an-slate-medium);
  --ink-muted:        var(--an-slate-light);
  --ink-faint:        var(--an-cloud-dark);
  --border-hairline:  rgba(20, 20, 19, 0.10);  /* their slate-faded-10 */
  --border-strong:    rgba(20, 20, 19, 0.20);  /* their slate-faded-20 */
  --accent:           var(--an-clay);
  --accent-hover:     var(--an-accent-deep);
  --accent-soft:      var(--an-oat);       /* tint fills behind accent */
  --on-accent:        #ffffff;

  /* --- Typography ------------------------------------------- */
  --font-serif: "Source Serif 4", Georgia, serif;  /* ≈ Anthropic Serif/Tiempos */
  --font-sans: "Archivo", Arial, sans-serif;        /* ≈ Anthropic Sans/Styrene */
  --font-mono: "JetBrains Mono", monospace;         /* actually used by them    */

  /* --- Spacing (their scale, rem-based) --------------------- */
  --space-1: 0.25rem;  --space-2: 0.5rem;   --space-3: 0.75rem;
  --space-4: 1rem;     --space-5: 1.5rem;   --space-6: 2rem;
  --space-7: 2.5rem;   --space-8: 3rem;     --space-9: 4rem;
  --space-10: 5rem;    --space-11: 6rem;    --space-12: 10rem;

  /* Section rhythm [EXACT]: extra-sm 2 / sm 4 / main 10 / lg 14rem */
  --section-gap: 10rem;

  /* --- Layout [EXACT] --------------------------------------- */
  --container-max: 89.5rem;      /* 1432px site width */
  --container-narrow: 56.25rem;  /* 900px prose width */
  --page-margin: 64px;
  --gutter: 2rem;

  /* --- Radius [EXACT] --------------------------------------- */
  --radius-small: 0.25rem;   /* tiny elements            */
  --radius-main: 0.5rem;     /* buttons                  */
  --radius-large: 1rem;      /* cards                    */
  --radius-xl: 1.5rem;       /* hero panels              */
  --radius-pill: 100vw;      /* chips/tags/pill buttons  */

  /* --- Border & shadow -------------------------------------- */
  --border-width: 1px;                     /* hairline always */
  --shadow-card: 0 2px 2px rgba(0,0,0,.02),
                 0 4px 4px rgba(0,0,0,.02),
                 0 16px 24px rgba(0,0,0,.04);   /* [EXACT] their shadow */

  /* --- Motion ------------------------------------------------ */
  --dur-fast: 200ms;                       /* nearly all they use */
  --ease: ease;
}

/* ============================================================
   DARK MODE — [APPROXIMATION]
   Strategy: invert value, keep hue & warmth. Cream becomes deep
   warm charcoal (NOT blue-grey); clay stays but brightens ~7% so
   it holds contrast on dark; ink becomes warm off-white.
   ============================================================ */
@media (prefers-color-scheme: dark) {
  :root {
    --bg:              #1f1e1b;
    --bg-section:      #262521;
    --bg-raised:       #30302b;
    --bg-hover:        #38372f;
    --ink:             #faf9f5;
    --ink-secondary:   #d1cfc5;   /* cloud-light reused */
    --ink-muted:       #b0aea5;   /* cloud-medium reused */
    --ink-faint:       #87867f;   /* cloud-dark reused */
    --border-hairline: rgba(250, 249, 245, 0.12);
    --border-strong:   rgba(250, 249, 245, 0.22);
    --accent:          #e08a6c;
    --accent-hover:    #ebdbbc;
    --accent-soft:     rgba(224, 138, 108, 0.14);
    --shadow-card: none;          /* elevation via lighter surface only */
  }
}
/* If you toggle manually with a class, mirror the block under `.dark { … }`. */
```

---

## B) Typography spec

**What Anthropic actually uses** `[EXACT]`: three custom faces loaded on anthropic.com —
**Anthropic Serif**, **Anthropic Sans**, **Anthropic Mono** (with JetBrains Mono as a
loaded fallback mono). Notably, their *body/paragraph* font variable points at the
**serif** (`--_typography---font--paragraph-text: "Anthropic Serif", Georgia`),
while UI details/buttons use the sans. A legacy pill on the site still specifies
**Tiempos Text** — confirming the documented Styrene + Tiempos pairing era.
Weights used: 300/400/500/600/700. Letter-spacing: 0, −0.005em, −0.02em (tighter as size grows).

**Free approximations** (Google Fonts):
| Role | Anthropic face | Free stand-in | Why |
|---|---|---|---|
| Display + prose | Anthropic Serif / Tiempos | **Source Serif 4** | Same transitional, bookish warmth; excellent italics |
| Alt display | — | Newsreader (optical sizes) | More editorial if you want drama |
| UI/body sans | Anthropic Sans / Styrene | **Archivo** | Grotesque skeleton closest to Styrene's blunt geometry |
| Alt sans | — | Work Sans / Inter | Softer / more neutral |
| Mono | JetBrains Mono | JetBrains Mono | It IS free; they load it themselves |

**Weights**: serif headings 400–600 (never bold-black — their serif runs regular/semibold);
sans UI labels 400/500/700 available, prefer 500; body serif 400; muted meta 400.

**Type scale** (derived from their exact rem steps, tuned for a portfolio):

```css
--text-display: clamp(2.75rem, 5vw + 1rem, 4.5rem);  /* their xl–xxl band */
  font: 400 var(--font-serif); line-height: 1.05; letter-spacing: -0.02em;
--text-h2: 3rem;    /* serif 400 */  line-height: 1.1;   letter-spacing: -0.02em;
--text-h3: 2rem;    /* serif 400 */  line-height: 1.1;   letter-spacing: -0.01em;
--text-h4: 1.5rem;  /* serif 400 */  line-height: 1.3;
--text-body: 1.25rem;   /* serif 400 */ line-height: 1.4;  /* their default! */
--text-body-lg: 1.5rem; /* serif 400 */ line-height: 1.5;  /* intro lede */
--text-ui: 1rem;        /* sans 500  */ line-height: 1;     /* buttons, nav */
--text-detail: 0.875rem;/* sans 400  */ line-height: 1.4;  /* captions */
--text-mono: 1.125rem;  /* mono 400  */ line-height: 1.5;
```

---

## C) Component recipes

**Card** — white surface floating on cream; hairline + feather shadow, big radius.
```css
.card {
  background: var(--bg-raised);
  border: 1px solid var(--border-hairline);
  border-radius: var(--radius-large);          /* 1rem; hero panels 1.5rem */
  box-shadow: var(--shadow-card);
  padding: var(--space-6);
  transition: background-color var(--dur-fast) var(--ease),
              border-color var(--dur-fast) var(--ease);
}
.card:hover { border-color: var(--border-strong); }
```

**Button** — three tiers exactly as theirs: primary filled **slate** (not orange!),
secondary outline, tertiary ghost. Pills optional; their default button is `radius-main`.
```css
.btn-primary {
  background: var(--ink); color: var(--bg);
  border: 1px solid var(--ink);
  border-radius: var(--radius-main);           /* swap to var(--radius-pill) for pills */
  padding: 0.5rem 1rem; min-height: 2.25rem;
  font: 500 1rem var(--font-sans); letter-spacing: 0.005em;
  transition: background-color .2s, color .2s, border-color .2s;
}
.btn-primary:hover { background: var(--ink-secondary); border-color: var(--ink-secondary); }

.btn-secondary {
  background: transparent; color: var(--ink);
  border: 1px solid var(--ink);
  border-radius: var(--radius-main); padding: 0.5rem 1rem;
  font: 500 1rem var(--font-sans);
}
.btn-secondary:hover { background: var(--ink); color: var(--bg); }
/* Accent button: reserve for ONE primary CTA per page:
   background: var(--accent); color:#fff; hover -> var(--accent-hover) */
```

**Tag / chip** `[EXACT structure]` — outline pill, currentColor border, tight vertical padding.
```css
.chip {
  display: inline-flex; align-items: center;
  padding: 0.25rem 1rem;                        /* theirs: 0.125–0.375rem × 1rem */
  border: 1px solid var(--ink);
  border-radius: var(--radius-pill);
  font: 400 1rem var(--font-serif);
}
.chip--tinted { background: var(--accent-soft); border-color: transparent; }
```

**Section heading** — kicker + serif display, generous air below.
```html
<p class="kicker">Selected Work</p>             <!-- sans 500, 0.875rem, uppercase
                                                     optional, color: ink-muted -->
<h2 class="section-heading">Writing</h2>
```
```css
.section-heading {
  font: 400 3rem/1.1 var(--font-serif);
  letter-spacing: -0.02em; color: var(--ink);
  max-width: var(--container-narrow);
  margin-bottom: var(--space-8);
}
```

**Page layout** — alternating cream fields, narrow prose column.
```css
.page    { background: var(--bg); }
.section { padding-block: var(--section-gap); }          /* 10rem rhythm */
.section--alt { background: var(--bg-section); }         /* ivory-medium band */
.container  { max-width: var(--container-max); margin-inline: auto; padding-inline: var(--gutter); }
.prose      { max-width: 34rem; font: 400 1.25rem/1.4 var(--font-serif); }
```

---

## D) What makes it feel expensive — principles

1. **Warm neutrals do the talking.** The palette is essentially 3 creams × 3 slates; every "color" moment is rare. Never introduce a hue that isn't in the earth-tone family.
2. **The accent (clay `#d97757`) is scarce by design.** On anthropic.com it appears in CTAs and tiny highlights only — primary buttons are *slate black*. One orange element per viewport, maximum.
3. **Serif is the voice, sans is the interface.** Headings and even body prose run in the serif at regular weight; the sans handles buttons, labels, metadata. Bold serif is almost never used — 400/600 only.
4. **Hairlines over shadows.** Borders are 1px at ~10% ink opacity; when shadows appear they're triple-layered and barely perceptible (≤4% alpha). Elevation comes from a white card sitting on cream, not from drop-shadow drama.
5. **Layer by temperature, not darkness.** Surfaces step ivory-light → ivory-medium → ivory-dark → white. Sections alternate background bands instead of drawing dividers.
6. **Oversized radii signal friendliness without cuteness.** Cards 1rem+, panels 1.5rem, chips fully-round; buttons stay restrained at 0.5rem.
7. **Whitespace is structural.** Section gaps of 10rem+ (their `--section-space--main`) and a 900px prose measure inside a 1432px canvas make pages breathe.
8. **Motion is invisible until you look.** ~200ms ease transitions on color/background/border only; no bouncy transforms, no parallax circus. Hover states darken by one step, never jump.
9. **Fine print stays elegant.** Muted text uses warm grey-green tones (cloud/slate families), never pure grey, never below 0.75rem.
10. **Texture lives in the type, not filters.** No noise/grain overlays found in their CSS — the tactile quality comes from paper-warm backgrounds and bookish serif setting. If you want texture, add ≤3% opacity grain; but restraint is the actual signature.
```

---

### Sources
- anthropic.com homepage HTML (inline styles, cookie banner: `#141413`, `#f0eee6`, `#d97757`, `radius: 24px/12px`)
- anthropic.com production stylesheet: `https://cdn.prod.website-files.com/67ce28cfec624e2b733f8a52/css/ant-brand.shared.12b4f6b4d.min.css` — all `--swatch--*`, `--_color-theme--*`, spacing/radius/type tokens quoted above
- `https://www.anthropic.com` (font-face declarations for Anthropic Serif/Sans/Mono, JetBrains Mono fallback; `Tiempos Text` in legacy chip rule)
- claude.ai: inaccessible (Cloudflare managed challenge) — its UI colors are NOT covered by exact data here

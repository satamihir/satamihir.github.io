# Mihir's World — portfolio

A single-page portfolio where the whole site is viewed *through* a pair of sunglasses.
No framework, no build step, no dependencies.

## Run it locally

```bash
python3 "mihir-portfolio/serve.py"
```

Then open http://localhost:4321

## Files

| File | What it is |
|---|---|
| `index.html` | All content — the résumé lives here, in markup |
| `styles.css` | Theming (`:root[data-theme]`), layout, the lens chrome |
| `main.js` | Scroll choreography, theme + recruiter mode, email reveal |
| `assets/Mihir-Sata-Resume.pdf` | The downloadable résumé |
| `serve.py` | Local static server for previewing |

## How the intro works

`#intro` is a 320vh tall scroll spacer with a `position: sticky` stage inside it.

The glasses are a rendered SVG — gradient acetate, gradient glass, a bevel where the
glass meets the rim, a specular sweep blurred by an `feGaussianBlur`, and a highlight
running the top of the brow. There is no stroke-on animation; on load the whole thing
simply resolves out of a blur (`@keyframes settle`).

**Both lens openings are real apertures.** Each one scales about *its own* centre
(`.side-l` origin `370 356`, `.side-r` origin `830 356`), so as they grow they converge
without being told to: the inner edges meet at about **1.64x** and from there the two
holes overlap into a single field of view. JS sets `--s` and `--dy` on the `.mask`
element; those custom properties inherit everywhere, including into the `<mask>` that
punches `.cover`, so the glass, the frame and the aperture stay locked together.

The frame is drawn twice, each copy clipped to its own half of the screen. That is what
makes the nose bridge remove itself: once the apertures pass the centre line, the bridge
geometry falls outside its own clip and disappears with no extra bookkeeping.

Scroll position 0 -> 1 across the spacer drives:

1. **0.00 -> 0.16** — the cold-open type lifts away.
2. **0.08 -> 0.30** — the opaque backdrop lifts.
3. **0.14 -> 0.42** — the blue glass clears (`--tint-o`).
4. **0.20 -> 1.00** — both lenses come at you, `pow(4.6, t)`.
5. **0.46 -> 0.72** — the frame is past your eyes: it defocuses and fades out.
6. **0.78 -> 0.95** — the remaining mask fades, handing off to the page.

The defocus blur is skipped under 760px wide.

## Editing the content

Everything is plain HTML in `index.html`. Sections are marked with comment banners
(`─── TRAJECTORY ───` etc.).

Nothing on the page is a fixed-height box, so adding content grows the layout instead of
breaking it:

- **A job** — copy an `<article class="tl-item">`. The timeline spine and the light that
  fills it are measured from the container, so they extend on their own.
- **A project** — copy an `<article class="card">`. The grid is
  `repeat(auto-fit, minmax(320px, 1fr))`, so a 5th card starts a new row by itself.
  (Verified: 5 cards flow to 3 rows on desktop, 1 per row on mobile.)
- **An "also built" entry** — copy an `<li>` inside `.side-list`. It is a wrapping flex
  row, so entries reflow to a new line rather than overflowing.
- **A skill** — add a `<span>` inside the relevant `.chips`.

## Vertical rhythm

Section padding is `clamp(4.5rem, 8vw, 7rem)` rather than a fixed value, so the spacing
between sections scales with the viewport — roughly 76px on a laptop, 64px on a phone,
112px on a large display. It used to be a flat `12rem` (192px a side, 384px between any
two sections), which left a lot of dead space under short sections. If you want the page
airier or tighter, that one `clamp()` on `.section` controls the whole document.

## Theming and type

Both palettes are lifted off the glasses themselves — the acetate greys, the glass navy
and the pale steel of the specular highlight. There is no warm colour anywhere on the
page; `--accent` is the same blue that lights the lens. Dark = tinted lenses,
light = clear. The choice persists in `localStorage`.

Type is a two-face system from one superfamily. **IBM Plex Mono** (`--mono`) is the
default and carries the voice: every heading, name, date, label, section number, tech
chip, button and URL. **IBM Plex Sans** (`--sans`) is used *only* for running prose —
`.lede`, `.sec-sub`, `.pillar p`, `.tl-points li`, `.card p:not(.card-tag)`,
`.side-note` — because mono is tiring over a long paragraph. That single rule sits at
the top of `styles.css`; delete it and the site is 100% mono again.
The cold-open line is typed a character at a time by `typeLine()` in `main.js` with an
uneven cadence and a pause on the full stops; the block caret next to it is CSS
(`@keyframes blink`). To change the line, edit `LINE` in `main.js` and the matching
`aria-label` on `.cold-line` in `index.html`.

## Recruiter mode

`body.plain` skips the intro, drops the lens chrome, disables all scroll animation and
tightens spacing. It's also applied automatically when the visitor has
`prefers-reduced-motion: reduce` set.

## Deploying

It's static — drag the folder into Netlify, or:

```bash
npx vercel deploy --prod mihir-portfolio
```

For GitHub Pages, push the folder contents to a repo and enable Pages on the root.

## Before you publish

- The phone number from the résumé PDF is **not** on the page — only the LinkedIn
  profile and an email that is assembled in JS and revealed on click, to keep
  scrapers off it. Add the phone to the contact section if you want it public.
- `assets/Mihir-Sata-Resume.pdf` is the file recruiters download. Replace it in place
  whenever you update the résumé; the filename is referenced twice in `index.html`.

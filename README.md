# Mihir Sata — portfolio

Live at **[satamihir.github.io](https://satamihir.github.io)**

A single-page portfolio viewed *through* a pair of sunglasses — scroll and they come
to your face, turn, and open into the site.

## Stack

Plain HTML, CSS and vanilla JavaScript. No framework, no bundler, nothing to
`npm install`. The sunglasses are hand-authored inline SVG — not an icon library, not
an exported illustration. Fonts (IBM Plex Mono / IBM Plex Sans) load from Google
Fonts; everything else is self-contained. Hosted on GitHub Pages, served as static
files straight from `main` — no server, no database, no build step.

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
| `robots.txt`, `.nojekyll`, `_headers` | Deploy config — see [Deploying](#deploying) |

## How the intro works

`#intro` is a 320vh tall scroll spacer with a `position: sticky` stage inside it.
Scroll position 0 → 1 across that spacer drives everything:

1. **0.00 → 0.15** — the cold-open type lifts away.
2. **0.06 → 0.26** — the glasses turn from facing you to facing away, once, and
   stay there.
3. **0.20 → 0.44** — the opaque backdrop lifts.
4. **0.26 → 0.54** — the blue glass clears (`--tint-o`).
5. **0.40 → 1.00** — both lenses grow about their own centres and merge into one
   aperture around 1.64×, revealing the page behind them.
6. **0.70 → 0.90** — the frame defocuses and fades — it has passed your eyes.
7. **0.92 → 0.99** — the remaining mask fades, handing off to the page.

The glasses are a rendered SVG — gradient acetate, gradient glass, a bevel where the
glass meets the rim, a specular sweep blurred by `feGaussianBlur`. Both lens openings
are real apertures: each scales about its *own* centre (`.side-l` origin `370 356`,
`.side-r` origin `830 356`), so they converge without being told to. The frame is
drawn twice, each copy clipped to its own half of the screen — that's what makes the
nose bridge remove itself as the apertures cross the centre line.

The defocus blur is skipped under 760px wide.

## Editing the content

Everything is plain HTML in `index.html`, in comment-banner sections
(`─── TRAJECTORY ───` etc). Nothing on the page is a fixed-height box, so adding
content grows the layout instead of breaking it:

- **A job** — copy an `<article class="tl-item">`.
- **A project** — copy an `<article class="card">`. The grid is
  `repeat(auto-fit, minmax(320px, 1fr))`, so a 5th card starts its own row.
- **An "also built" entry** — copy an `<li>` inside `.side-list`.
- **A skill** — add a `<span>` inside the relevant `.chips`.

## Vertical rhythm

Section padding is `clamp(4.5rem, 8vw, 7rem)`, not a fixed value, so spacing scales
with the viewport instead of leaving dead space under short sections. One `clamp()`
on `.section` controls the whole document.

## Theming and type

Both palettes are lifted off the glasses themselves — the acetate greys, the glass
navy, the pale steel of the specular highlight. `--accent` is the same blue that
lights the lens. Dark = tinted lenses, light = clear; the choice persists in
`localStorage`.

Type is two faces from one superfamily: **IBM Plex Mono** (`--mono`) carries every
heading, label, date and button; **IBM Plex Sans** (`--sans`) is used only for
running prose, because mono is tiring over a long paragraph. The cold-open line is
typed a character at a time by `typeLine()` in `main.js`, with a block caret in CSS.

## Recruiter mode

`body.plain` skips the intro, drops the lens chrome, and disables scroll animation.
Applied automatically when the visitor has `prefers-reduced-motion: reduce` set.

## Deploying

Live on **GitHub Pages**, deployed from `main` / `/ (root)`. To push an update:

```bash
git add -A && git commit -m "your message" && git push
```

Pages rebuilds automatically within a minute or two.

- `.nojekyll` — Pages runs Jekyll by default, which deletes any file starting with
  `_` (including `_headers`). This file turns that off, so files serve verbatim.
- `robots.txt` — keeps the résumé PDF out of Google/Bing search results (it contains
  a phone number that isn't published anywhere else on the site).
- `_headers` — a real `noindex` header for the PDF. Inert on GitHub Pages, which
  can't send custom headers, but takes effect immediately if this ever moves to
  Netlify or Cloudflare Pages.

To deploy elsewhere instead, the whole folder is static — drag it into
[Netlify Drop](https://app.netlify.com/drop), or `npx vercel deploy --prod`.

## Privacy

The phone number from the résumé PDF is not printed anywhere else on the page —
contact is LinkedIn, or an email address assembled in JS and only revealed on
click, to keep it off scraper lists. `robots.txt` keeps the PDF itself out of search
indexes; anyone who clicks *Download résumé* still gets it, by design.

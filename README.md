# Renaissance (working name)

Static site for an AI transformation and integration partner. HTML, CSS and vanilla scripts. The only build step is the 3D hero bundle.

**Working name.** The brand is being renamed. "Renaissance" is a stand-in, with "The AI Renaissance" as its tagline. Change `brandName` in `js/config.js` to swap it in the nav, footer and privacy page. Then search-replace "Renaissance" in the `<title>` and meta tags of `index.html`, `es/index.html` and `privacy.html`.

## Run locally

```bash
python3 -m http.server 5173
```

Open http://127.0.0.1:5173/ and http://127.0.0.1:5173/es/

## Build the hero scene

The marble bust and silk are a Three.js scene in `src/hero-scene.js`. It is bundled to `assets/js/hero-scene.min.js`, and that bundle is committed. Rebuild after any change to the source:

```bash
npm install
npm run build:scene
```

If WebGL is not available, the page still works. It shows the type, a soft CSS glow and every control. With `prefers-reduced-motion`, the scene renders one still frame. Smooth scroll, scroll animations, film grain and spinning seals are all off.

## Design: "Marble & Night"

- Reference: a dark, cinematic luxury layout. Giant split headline, the subject lit from above, callouts pinned to the subject, a round CTA over black silk, a gold accent.
- Theme: a Renaissance marble bust (craft, proportion, rebirth) meets AI.
- Colour: obsidian `#08080A`, bone `#ECE6DA`, one gold accent `#D6B26A`. Tokens are at the top of `styles.css`.
- Type: Cormorant Garamond (display) and Jost (interface). Both are self-hosted in `assets/fonts/v2/` under the SIL Open Font License.
- Motion: Lenis smooth scroll, GSAP + ScrollTrigger (both vendored in `assets/vendor/`), and one ease curve.
  - Hero: the bust turns toward the cursor, and scrolling dollies the camera in. Gold seams (kintsugi-style, with light pulsing along them) grow up the marble once it loads.
  - Commissions: the section pins, and four example builds scroll sideways while their line drawings draw themselves. On mobile they stack.
  - Method: the geometry draws itself as you scroll.
  - Manifesto: the words light up with scroll position.
- Bust model: Lee Perry-Smith head scan by Infinite-Realities, CC BY 3.0, credited in the footer. It stands in for a custom-made bust. The raw file is in `design/source/bust/`.
- Stone: `src/stone.js` paints polished marble, raw chiselled stone (below the chest) and the gold seams in 3D from position. It needs no UVs or textures, so any model works.

## Replacing the bust

See `docs/custom-bust.md` for the concept, the AI prompts, the sculptor brief and the swap-in steps. In short:

```bash
npm run bust -- design/source/bust/<new-model>.glb
```

This cleans and compresses the model to `assets/models/bust.glb`. The scene loads plain, Draco and meshopt GLBs.

## Copy

The English and Spanish pages say the same thing. Spanish uses usted. Do not add stats, testimonials, prices or client names until they are real. The 24-hour reply time and the two included revision rounds are carried over from the previous site.

## Config and placeholders

Cal.com URLs, WhatsApp, email, socials and the form endpoint live only in `js/config.js` (`window.VELOX_CONFIG`). The pages point at those keys with `data-config`. Elements that still hold placeholder values carry `data-placeholder="P##"`.

The launch gate fails until every `PLACEHOLDER` value and `data-placeholder` attribute is gone:

```bash
npm run check:placeholders
```

Forms show their thank-you text only after the POST returns a 2xx status. If it does not, they show an error with the email fallback. Run `npm test` to check this.

## Ship

Publish `index.html`, `es/`, `privacy.html`, `styles.css`, `favicon.svg`, `robots.txt`, `js/` and `assets/`. Leave out `src/`, `design/`, `docs/`, `scripts/` and `node_modules/`. Add a sitemap once the new domain is known. `design/` holds the previous brand's source material, kept for history only.

# Generated assets

Every AI-generated asset on the site, with the exact prompt, so it can be regenerated in the same style.

## Hero key art (2026-11-05)

- Model: Higgsfield `gpt_image_2_5`, quality high, 2k, 16:9, 2 variants (2.75 credits each)
- Reference image: a frame at 6.5 s of the previous hero video
- Kept: job `2bd8258f-ed6b-432e-9c1c-7d85f5ef5def` (variant A, more headroom). Rejected: `ce57a589-ae07-4caf-a55d-39cc8e52ae75`
- Output: 2688×1520 PNG. Downscaled to `assets/hero/poster.webp` and `poster.avif` (1280×720)

> Cinematic key art, 16:9. The exact same humanoid robot as the reference image: glossy black-chrome armor plates, molten amber light glowing through thin cracks and seams, dark visor face, holding the same professional cinema camera at chest height. Composition: the robot stands in the RIGHT third of the frame, three-quarter view turned slightly toward the left, framed from mid-thigh up, head near the top third. The LEFT 50% of the frame is deep, nearly black obsidian negative space with only faint warm haze, kept clean for large headline typography. Lighting: low-key, single warm amber rim light from behind right, soft cool-grey fill, glossy specular highlights on the chrome. Atmosphere: thin layers of volumetric smoke, a few tiny glowing amber embers floating in the air, subtle film grain, shallow depth of field, anamorphic lens. Palette: obsidian black #0C0B0A, bone white highlights, molten amber #FF9A2E. No text, no logos, no fire explosions, no lens flare streaks.

## Hero loop (2026-11-05)

- Model: Higgsfield `minimax_h3`, 2K, 16:9, 8 s, 2 variants (16 credits each)
- Start image = end image = the kept key art job above
- Kept: job `68e0d9f7-ddf4-4e7c-94af-4753ae7a0dc7`. Rejected (near-identical): `cfc54e49-65c6-4d2c-9c21-27639dd74c2a`
- Post: `motion-assets/scripts/loop_check.py --fix --blend 6` (best cut frame 187 → 0, verdict seamless), then encoded to `assets/hero/hero-{1080,720}.{mp4,webm}` (H.264 CRF 27/26, VP9 CRF 38/40, no audio)

> Seamless looping cinematic shot. Locked-off camera with an extremely slow, barely perceptible drift; no cuts, no zoom jumps. The black-chrome robot stays in place on the right holding the cinema camera; it breathes subtly, slowly turns its head a few degrees toward the viewer, then back to the original pose by the end. The molten amber seams on its armor slowly pulse brighter and dimmer like glowing lava. Tiny amber embers float upward continuously through the frame, warm smoke drifts slowly from right to left. The left half of the frame stays dark and empty. Constant, even motion throughout; no slowing down at the end. The last frame matches the first frame exactly. No text, no explosions, no lens flares, no new objects.

## 3D robot source image (2026-11-05)

- Model: Higgsfield `gpt_image_2_5`, quality high, 2k, 3:4, 1 variant (2.75 credits)
- Reference image: the hero key art job `2bd8258f-ed6b-432e-9c1c-7d85f5ef5def`
- Kept: job `bb302c66-4780-4738-b1c1-9a50fd037888`

> Full-body product turntable reference of the exact same humanoid robot as the reference image: glossy black-chrome armor plates with thin molten-amber glowing seams, dark visor face, holding the same compact professional cinema camera in both hands at chest height. Show the ENTIRE figure from head to feet, centered, standing straight in a relaxed neutral pose, feet slightly apart, front three-quarter view. Plain seamless neutral mid-grey studio background, soft even diffuse lighting from all sides, no harsh shadows, no rim light, no smoke, no embers, no floor reflections. Clean, sharp, high detail, orthographic-like product photo for 3D reconstruction. No text.

## 3D robot model (2026-11-05)

- Model: Higgsfield `tripo_h3_1_image_to_3d`, texture + PBR, texture and geometry quality "detailed", face limit 120,000 (18 credits)
- Input: the source image job above
- Kept: job `8a6528d7-b0e7-4b0b-916a-aad437333cd2` (17.3 MB GLB, 115k triangles, three 4K textures)
- Post: `gltf-transform optimize --compress quantize --texture-compress webp --texture-size 2048 --simplify-ratio 0.6 --simplify-error 0.0005` → `assets/3d/robot.glb` (1.98 MB, 69k triangles)
- Desktop build: `gltf-transform optimize --compress quantize --texture-compress webp --texture-size 4096 --simplify false` → `assets/3d/robot-hd.glb` (3.72 MB, 115k triangles, 4K textures)

Total spent for the robot direction: 58.25 credits.

## Redesign: brain point cloud (2026-11-08)

- Source image: `gpt_image_2_5`, high, 2k, 1:1 (2.75 credits). Job `145b0a4d-2bcd-4d25-af46-a5bd6739ea22`.

> Studio product photo of a single anatomical human brain sculpture, the complete brain including cerebrum, cerebellum and brain stem, seen from a three-quarter side view, smooth matte white clay material with clearly defined gyri and sulci folds, centered and fully in frame with generous margin, isolated on a plain seamless neutral mid-grey background, soft even diffuse lighting, no shadows on the background, no stand, no text, sharp focus, high detail, for 3D reconstruction.

- 3D: `tripo_h3_1_image_to_3d`, geometry only, detailed (12 credits). Job `1227a672-5207-4894-9bc5-dbe9183efd49` (54 MB GLB, 1.9M triangles).
- Post: 30,000 surface points sampled by triangle area, with normals, quantized to int16/int8, then saved as `assets/3d/brain-points.bin` (263 KB). Layout: uint32 count, then int16 xyz × count, then int8 normal xyz × count.

## Redesign: spec portfolio stills (2026-11-08)

`gpt_image_2_5`, high, 2k, 4:5 except the listing (16:9), 2.75 credits each. Every prompt starts with the same style preamble:

> Cinematic editorial photograph, warm molten-amber key light, deep black shadows, lifted blacks, subtle film grain, 35mm lens, shallow depth of field, Miami, premium and restrained, no text, no logos.

| File (`assets/work/`) | Job | Subject |
| --- | --- | --- |
| `cafe-brand-film` | `14b18ffd-5948-4952-ab25-932e5c1f9713` | barista pouring latte art, walnut counter, steam in side light |
| `boutique-landing` | `29646ac0-dd41-44b4-89e2-e66c272c57ca` | laptop on travertine in a dim boutique showing a fashion landing page |
| `clinic-booking` | `4f36f5a7-2577-45e0-b447-f9c772807cf1` | phone with a booking confirmation in an upscale clinic waiting room |
| `listing-film` | `57b6e1ce-824c-4d8f-8502-7c29e3bc37ac` | Brickell penthouse interior at blue hour |
| `food-reel` | `d3cde5fb-1bff-42bb-9b5f-1c28a49f8330` | seared fish, charred citrus, torch flame and sparks |
| `retail-website` | `05d1b8be-2730-4ded-b544-6cf19c856ccb` | phone on folded tees showing a product page |
| `listing-waterfront` | `78703f2d-4cee-4135-9e88-bfe71ae52798` | waterfront residence at dusk, infinity pool, Biscayne Bay skyline |

Encoded to WebP (q78) and AVIF (q55), 1100px wide (listing 1600px).

Redesign spend: 34 credits.

## Upgrade: motion clips from the spec stills (2026-11-13)

`grok_video_v15_lite`, 5 s, 720p, start image = the matching still job above (5 credits each, 35 total). Each prompt asked for a slow cinematic move and subtle natural motion, with no cuts, text or sound.

| File (`assets/work/`) | Job | Motion |
| --- | --- | --- |
| `cafe-brand-film` | `9fb92328-ce48-4c0e-bfc9-411161dbdf1f` | push-in, latte art blooms, steam rises |
| `boutique-landing` | `3d05c15e-eaa7-4205-b3c0-a12ae569837b` | sideways dolly past the laptop |
| `clinic-booking` | `4c031f10-f288-4afd-815e-f5bb2d9d7161` | push-in, check mark glows |
| `listing-film` | `88c83221-8050-4584-8c23-5ed084d3dc97` | glide toward the windows at blue hour |
| `food-reel` | `66377eac-1d7e-48a9-86e4-bdec623ff319` | torch flame, sparks and smoke |
| `retail-website` | `bd937620-a3f0-4960-b306-0a80ca7127bd` | slow arc around the phone |
| `listing-waterfront` | `07960f68-f00d-44db-a0c1-d2ff2434452b` | drift toward the pool and bay |

- **Card loops:** each clip is trimmed so its last 0.6 s crossfades into its start, then encoded to H.264 MP4 (CRF 27) and VP9 WebM (CRF 40) with the audio removed.
- **Showreel:** `reel.mp4` / `reel.webm` is 15 s of 2.6 s middle slices, center-cropped to 16:9 at 1280×720 and joined with 0.5 s crossfades. The order is waterfront, café, food, penthouse, boutique, clinic, retail. `reel-poster.jpg` is its frame at 1.2 s.

Upgrade spend: 35 credits. Running total for the redesign: 69 of 100.

## Share image (2026-11-13)

`assets/og.jpg` (1200×630) is rendered from the live hero. To regenerate it while the local server runs:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --use-angle=metal --hide-scrollbars --force-device-scale-factor=2 --window-size=1200,630 --virtual-time-budget=5000 --screenshot=og.png "http://localhost:5173/?og"
```

Then scale `og.png` to 1200×630 JPEG.

## Proof and UGC round (Nov 19, 2026)

Model `gpt_image_2_5`. "Before" stills are medium quality, 2k, 4:5, made from the matching ad still as a reference. UGC stills are high quality, 2k, 9:16. Clips are `grok_video_v15_lite`, 5 s, 720p, with the still as the start image. Every prompt asked for no text, captions, logos or watermark. The caption hooks on the site are HTML, so they are translated with the page.

| File (`assets/work/`) | Job | What it is |
| --- | --- | --- |
| `cafe-before` | `ce002656-2781-48c1-9515-9d97ccb09f8f` | smartphone snapshot of the café pour, flat overhead light, busy counter |
| `food-before` | `fd532046-6d62-42d3-a46d-977b4551bdcd` | smartphone snapshot of the fish plate on a steel kitchen counter |
| `ugc-serum` | still `fdc06a65-e24e-4cc1-95d3-44afc87d492a`, clip `e476ea89-8451-4bf9-a4b1-27c651defee6` | creator selfie with an amber serum bottle, bathroom window light |
| `ugc-gym` | still `ac09287f-858a-4b85-a8d6-1009b4f588b8`, clip `f1a217fd-8652-4371-b79e-7d1cddd47d70` | member selfie after a workout, sunlit industrial gym |
| `ugc-coffee` | still `02dd23fc-a6f7-4d5c-9b9d-131706fcefb3`, clip `cafb1bf2-baac-42d1-8054-dae5da9101dc` | point-of-view unboxing of a black coffee bag with a gold sticker |
| `ugc-founder` | still `c9aa25f8-a814-453e-9e4d-e39ccc7bdeb1`, clip `5f3e9eff-60b2-4216-abbc-c4c100571672` | ceramics studio owner talking at her workbench |

- **Not used:** a boutique "before" (`12fe4535-416a-4769-b2cb-a118ba34041c`), a boutique ad still (`60b726bd-1d3d-427b-8ce9-7eb46453632b`) and its clip (`d6a0c2b8-9970-4b5e-aac5-ab7cc1ca66e5`). The boutique piece was dropped for the UGC set.
- **Stills:** encoded with Pillow to WebP (q78) and AVIF (q55), 1100×1375 for the before/after, 720×1280 for UGC.
- **Loops:** same crossfade method as the card loops (the last 0.6 s fades into the start), with the audio removed. `ugc-gym` is scaled to 576 px wide and encoded at a higher CRF because its busy background made the file large.
- **Spend this round:** about 39.75 credits.

## Listing film, "The Reveal" (Nov 19, 2026)

A spec listing ad for realtors. One fictional bayfront house, cut into a 24.5-second vertical film in English and Spanish. Stills are `gpt_image_2_5`, high quality, 2k, 9:16. The hero aerial was made first, and every other still used it as an image reference so the house stays the same. Clips are `kling3_0`, Pro mode, 5 s, silent, 9:16, using the still as the start image.

| Shot | Still job | Clip job | Move |
| --- | --- | --- | --- |
| Aerial (hero) | `595d061e-317c-4fcd-9af6-ade24199da11` | `6fa2a35b-d415-4268-86b6-3a85a1cc2dda` | drone descent toward the pool |
| Gold wireframe twin | `acd0b9c1-4f0f-42af-92f9-7dc28e8f7504` | `221956be-48cb-41d8-be07-87178312ec62` | morph: start = wireframe, end = aerial still |
| Entry / living | `6e7d0f57-d7f4-4528-a59d-816ea8c064b3` | `e3b7b6a0-6578-4fd5-8cea-f1e73d17d153` | glide through the pivot door |
| Kitchen | `922fbee9-b68e-4f94-9690-7be157d8bd86` | `2c531757-cb65-4ad4-b8b3-9bbf11740371` | lateral slide along the island |
| Primary suite | `87fb8458-e442-4e5d-80d6-775ef5155624` | `5d7d1647-4953-4e84-9a3d-7d5b379b7156` | push-in, curtains billow |
| Pool deck | `49e784e9-e741-4272-a3e9-d27cb5d10959` | `d9302c0e-891c-4e34-bf4a-e1b8bbe53047` | low glide over the water |

- **Edit:** the morph opens the film, then drone, entry, kitchen, suite and pool. The morph plays in reverse to close on the wireframe, which holds for the "Book a private showing" card. Crossfades are 0.35 s. The text cards are PNGs set in Geist and Instrument Serif (from `assets/fonts`, converted to TTF) and overlaid with ffmpeg, because this ffmpeg build has no drawtext.
- **Files:** `listing-reveal` (EN) and `listing-reveal-es` (ES) are the full films at 720×1280, opened in the viewer. `listing-reveal-loop` is a text-free 9.4 s boomerang of the morph at 576 px wide, the in-card loop. The `listing-reveal` WebP/AVIF is the aerial still, used as the poster. The 1080p masters are in `exports/`, which is git-ignored and never deployed.
- **Spend:** 6 stills × 2.75 + 6 clips × 7.5 = 61.5 credits.

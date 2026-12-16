# Custom bust: brief, prompts and swap-in steps

The hero currently uses a stand-in head scan (Lee Perry-Smith by Infinite-Realities, CC BY 3.0). This doc covers how to replace it with a bust the brand owns.

## 1. The concept: "Non finito"

A Renaissance marble bust that is only partly carved:

- The face is finished and polished.
- The shoulders and chest turn into rough, chisel-marked stone, as if the figure is still emerging from the block. This is Michelangelo's *non finito*.
- The gold kintsugi seams in the hero run through both the finished and the raw stone.

What it says: a business mid-transformation. Classical craft, with intelligence running through it.

**Look**

- **Face:** idealised and ageless, not a portrait of any real person.
- **Pose:** head turned 10–15° to the viewer's left, gaze slightly down, calm and contemplative.
- **Hair:** short sculpted curls, or close-cropped. No helmet, no laurel; keep it quiet.
- **Lower half:** a rough-hewn block from mid-chest down, with visible point-chisel and claw-chisel marks. The finished area breaks into the raw stone along an irregular line, not a straight one.
- **Material:** white Carrara marble. The hero shader paints the marble, raw stone and gold itself, so the model needs no textures.

**Avoid:** Michelangelo's *David* or any recognisable statue, a real person's face, cracks modelled into the geometry (the gold seams are a shader effect), and a pedestal or plinth.

## 2. Option A: AI-generated (fast, ~$20–60 in credits)

### Step 1: concept stills (Higgsfield `generate_image` or any image model)

Generate 4–6 images and pick one. Use the main prompt first, then the variants.

**Main prompt**

> Museum photograph of a Renaissance marble portrait bust, "non finito" style: an idealised, ageless face carved in polished white Carrara marble, short sculpted curls, head turned slightly to the left, eyes gently downcast. Below the collarbones the figure dissolves into a rough unfinished block of raw marble with visible point-chisel and claw-chisel marks; the boundary between polished and raw stone is irregular. Single hard overhead spotlight, pure black background, three-quarter view, centred, full bust and block visible, no pedestal, no text. Photorealistic, 85mm, high detail.

**Variants**

- Swap "idealised, ageless face" for "an idealised young woman in the manner of a 15th-century Florentine portrait bust, hair in a low braided coil".
- Add "the block is taller, the figure emerges from it only from the shoulders up" for a more dramatic version.
- For a cleaner image-to-3D result, generate a second image of the chosen bust: "same bust, front view, neutral even studio light, plain grey background".

### Step 2: image to 3D

Use either service:

- **Higgsfield `generate_3d`** with the chosen still, preferably the front view on grey.
- **Meshy image-to-3D**, through a Meshy account with an API key. Settings: realistic, high polycount, symmetry off, no texture needed.

Download the result as GLB.

### Step 3: prepare and drop in

See section 4.

## 3. Option C: a 3D sculptor (best quality, ~$500–2,500)

Send the brief below with the chosen concept still attached.

> **Brief: Renaissance "non finito" marble bust for a website hero**
>
> - **Deliverable:** one sculpted digital bust, delivered as GLB, plus the ZBrush or Blender source and a high-res OBJ for physical 3D printing later.
> - **Concept:** see the attached image. Idealised, ageless face; head turned 10–15° to the viewer's left; gaze slightly down. From mid-chest down the bust is an unfinished marble block with chisel marks, and the boundary between finished and raw stone is irregular. Original face only: no real person, no recognisable statue.
> - **Web model spec:** a single mesh, Y-up, facing +Z, in real-world proportions. 100k–150k triangles, clean manifold geometry, no textures or materials needed.
> - **Also deliver:** a 1M+ triangle version for print and future renders.
> - **Rights:** a full transfer of copyright and all usage rights to the client, including commercial, merchandise and print use.
> - **Milestones:** (1) clay blockout screenshots for approval, (2) detailed sculpt, (3) final files.

Where to find someone: Upwork or Fiverr Pro (search "ZBrush bust sculptor"), ArtStation (look for classical sculpture portfolios), or Sketchfab artists who sell busts.

## 4. Swap-in steps (any source)

1. Put the raw download in `design/source/bust/`.
2. Run the pipeline:
   ```bash
   npm run bust -- design/source/bust/<file>.glb
   ```
   This bakes transforms, strips textures and materials, welds the mesh and simplifies it to 150k triangles. It then centres the model, compresses it, and writes `assets/models/bust.glb`. It fails if the result is over 2 MB; re-run with a lower `--tris`.
3. Reload the page. The hero scales any model to the same height and centres it, so no code changes are needed. If the model faces the wrong way, set `data-model-yaw` (radians, e.g. `3.1416`) on the `.hero` section in `index.html` and `es/index.html`. `data-model-height` changes its size.
4. Fine-tuning, if needed, in `src/hero-scene.js`, then run `npm run build:scene`:
   - **Callout positions:** the `anchors[...].local.set(...)` lines.
   - **Where raw stone starts:** `uRoughY0` and `uRoughY1`.
   - **Silk height:** `silk.position`. Only needed if the new model has a flat cut that shows.
5. Update the footer credit in both pages.

## 5. What is already done

- **Model-independent marble.** The marble, raw stone and gold seams are painted in 3D from position (`src/stone.js`), so any model works without UVs or textures.
- **Non finito in the shader.** Below the chest, the current bust already turns to raw, chiselled stone along a ragged line.
- **Compression support.** Draco and meshopt models both load. The decoder files are in `assets/vendor/draco/`.
- **`scripts/prepare-bust.mjs`.** On the current scan it took the model from 0.40 MB to 0.06 MB.

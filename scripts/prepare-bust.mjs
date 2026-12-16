#!/usr/bin/env node
/* Turn any raw bust model (Meshy, Higgsfield, a sculptor, a museum scan) into
   the hero's model: one compressed GLB under the size budget.

   Usage:
     node scripts/prepare-bust.mjs <input.glb|.gltf> [output.glb] [--tris 150000] [--budget 2]

   Steps: bake transforms, drop textures/materials/UVs/normals (the hero paints
   its own stone and rebuilds normals), weld, simplify to a triangle target,
   centre, then meshopt-compress. The scene decodes meshopt and Draco. */
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { flatten, join, weld, simplify, center, prune, dedup, meshopt } from "@gltf-transform/functions";
import { MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
import { statSync } from "node:fs";

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  if (i === -1) return fallback;
  const v = Number(args[i + 1]);
  args.splice(i, 2);
  return v;
};
const targetTris = flag("--tris", 150000);
const budgetMB = flag("--budget", 2);
const [input, output = "assets/models/bust.glb"] = args;
if (!input) {
  console.error("Usage: node scripts/prepare-bust.mjs <input.glb> [output.glb] [--tris 150000] [--budget 2]");
  process.exit(1);
}

const countTris = (doc) => {
  let t = 0;
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      const idx = prim.getIndices();
      t += (idx ? idx.getCount() : prim.getAttribute("POSITION").getCount()) / 3;
    }
  }
  return Math.round(t);
};

await MeshoptEncoder.ready;
await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.encoder": MeshoptEncoder });
const doc = await io.read(input);
const before = countTris(doc);

/* Strip what the hero does not use. */
for (const tex of doc.getRoot().listTextures()) tex.dispose();
for (const mesh of doc.getRoot().listMeshes()) {
  for (const prim of mesh.listPrimitives()) {
    for (const sem of prim.listSemantics()) if (sem !== "POSITION") prim.setAttribute(sem, null);
    prim.setMaterial(null);
  }
}
for (const mat of doc.getRoot().listMaterials()) mat.dispose();
for (const anim of doc.getRoot().listAnimations()) anim.dispose();
for (const skin of doc.getRoot().listSkins()) skin.dispose();

await doc.transform(
  flatten(),
  join(),
  dedup(),
  weld(),
  prune()
);
const mid = countTris(doc);
const ratio = Math.min(1, targetTris / Math.max(1, mid));
if (ratio < 1) await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio, error: 0.0008 }));
await doc.transform(center({ pivot: "center" }), prune(), meshopt({ encoder: MeshoptEncoder, level: "high" }));

await io.write(output, doc);
const inMB = statSync(input).size / 1e6;
const outMB = statSync(output).size / 1e6;
console.log(`triangles: ${before.toLocaleString()} -> ${countTris(doc).toLocaleString()}`);
console.log(`size:      ${inMB.toFixed(2)} MB -> ${outMB.toFixed(2)} MB (budget ${budgetMB} MB)`);
console.log(`wrote ${output}`);
if (outMB > budgetMB) {
  console.error(`Over budget. Re-run with a lower --tris (try ${Math.round(targetTris * budgetMB / outMB * 0.9)}).`);
  process.exit(2);
}

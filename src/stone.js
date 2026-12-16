/* Stone for the hero bust: one material for polished marble, rough-hewn
   "non finito" stone and gold kintsugi seams. Everything is computed from
   object-space position (a solid 3D texture), so any model works: no UVs,
   no texture files. */
import { MeshPhysicalMaterial, Color } from "three";

const GLSL_NOISE = `
  float sHash(vec3 p){ p = fract(p*0.3183099 + 0.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  float sNoise(vec3 x){
    vec3 i = floor(x); vec3 f = fract(x); f = f*f*(3.0-2.0*f);
    return mix(mix(mix(sHash(i), sHash(i+vec3(1,0,0)), f.x), mix(sHash(i+vec3(0,1,0)), sHash(i+vec3(1,1,0)), f.x), f.y),
               mix(mix(sHash(i+vec3(0,0,1)), sHash(i+vec3(1,0,1)), f.x), mix(sHash(i+vec3(0,1,1)), sHash(i+vec3(1,1,1)), f.x), f.y), f.z);
  }
  float sFbm(vec3 p){ return 0.55*sNoise(p) + 0.3*sNoise(p*2.1+3.7) + 0.15*sNoise(p*4.3+9.1); }
  float sTurb(vec3 p){ float t = 0.0; float a = 1.0; for (int i = 0; i < 4; i++){ t += abs(sNoise(p) - 0.5)*a; p *= 2.03; a *= 0.5; } return t; }
  vec3 stonePerturb(vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDir){
    vec3 vSigmaX = normalize(dFdx(surf_pos)); vec3 vSigmaY = normalize(dFdy(surf_pos));
    vec3 R1 = cross(vSigmaY, surf_norm); vec3 R2 = cross(surf_norm, vSigmaX);
    float fDet = dot(vSigmaX, R1) * faceDir;
    vec3 vGrad = sign(fDet) * (dHdxy.x * R1 + dHdxy.y * R2);
    return normalize(abs(fDet) * surf_norm - vGrad);
  }
`;

/* shared: { uTime, uReveal, uGlow, uRoughY0, uRoughY1 } uniforms shared by every stone material.
   roughAll: 1 makes the whole surface raw stone; 0 roughens only below uRoughY1. */
export function makeStone(shared, roughAll = 0) {
  const mat = new MeshPhysicalMaterial({
    color: 0xf1ece4, roughness: 0.4, metalness: 0,
    clearcoat: 0.35, clearcoatRoughness: 0.35,
    sheen: 0.4, sheenColor: new Color(0xfff4e6), sheenRoughness: 0.6
  });
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared, { uRoughAll: { value: roughAll } });
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vStoneP;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvStoneP = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
        uniform float uTime; uniform float uReveal; uniform float uGlow;
        uniform float uRoughY0; uniform float uRoughY1; uniform float uRoughAll;
        varying vec3 vStoneP;
        ${GLSL_NOISE}`)
      .replace("#include <map_fragment>", `#include <map_fragment>
        vec3 sp = vStoneP;
        /* where the stone is still raw: everything on the block, the lower bust on a ragged line */
        float ragged = (sFbm(sp*1.8 + 5.0) - 0.5) * 0.9;
        float rough = max(uRoughAll, 1.0 - smoothstep(uRoughY0, uRoughY1, sp.y + ragged));

        /* marble: turbulent veins in solid 3D */
        float veinT = sTurb(sp*1.1 + vec3(2.0, 0.0, 7.0));
        float vein = pow(abs(sin(sp.x*0.9 + sp.y*0.55 + sp.z*0.3 + veinT*5.5)), 0.18);
        float mottled = 0.95 + (sNoise(sp*6.0) - 0.5)*0.08;
        vec3 marbleCol = diffuseColor.rgb * mottled * (0.8 + 0.2*vein);
        /* raw stone: chalkier, slightly warmer and darker, with grain */
        vec3 rawCol = diffuseColor.rgb * vec3(0.74, 0.71, 0.66) * (0.8 + 0.3*sNoise(sp*16.0)) * (0.85 + 0.2*sNoise(sp*3.0));
        diffuseColor.rgb = mix(marbleCol, rawCol, rough);

        /* gold seams, growing upward with uReveal */
        float sN = sFbm(sp*1.5 + vec3(4.0, 1.0, 2.0));
        float sN2 = sFbm(sp*2.4 + vec3(11.0, 7.0, 3.0));
        float sW = fwidth(sN)*1.4 + 0.006;
        float sW2 = fwidth(sN2)*1.0 + 0.003;
        float seam = max(1.0 - smoothstep(0.0, sW, abs(sN - 0.5)),
                         (1.0 - smoothstep(0.0, sW2, abs(sN2 - 0.52))) * smoothstep(0.42, 0.6, sN));
        float front = mix(-3.2, 2.2, uReveal);
        seam *= 1.0 - smoothstep(front - 0.35, front, sp.y);
        vec3 sGold = vec3(0.86, 0.66, 0.30);
        diffuseColor.rgb = mix(diffuseColor.rgb, sGold, seam);
      `)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(mix(roughnessFactor, 0.85, rough), 0.22, seam);")
      .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 1.0, seam);")
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        /* chisel marks: streaky, directional bumps on the raw stone */
        float chisel = sNoise(vec3(sp.x*3.0 + sp.y*9.0, sp.y*2.0, sp.z*3.0 + sp.y*9.0)) * 0.6
                     + sFbm(sp*7.0) * 0.4;
        vec2 dH = vec2(dFdx(chisel), dFdy(chisel)) * (rough * (1.0 - seam)) * 4.5;
        normal = stonePerturb(-vViewPosition, normal, dH, faceDirection);
      `)
      .replace("#include <lights_physical_fragment>", "#include <lights_physical_fragment>\nmaterial.clearcoat *= 1.0 - rough;\n#ifdef USE_SHEEN\nmaterial.sheenColor *= 1.0 - rough;\n#endif")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float pulse = pow(0.5 + 0.5*sin(sN*90.0 - uTime*1.8 + sp.y*2.0), 6.0);
        float edge = (1.0 - smoothstep(front - 0.35, front, sp.y)) * smoothstep(front - 0.5, front - 0.05, sp.y);
        totalEmissiveRadiance += sGold * seam * (0.35 + pulse*(1.2 + uGlow) + edge*2.5);
      `);
  };
  return mat;
}

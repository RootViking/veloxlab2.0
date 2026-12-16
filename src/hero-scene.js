/* Hero scene: a marble bust under a single overhead light, with black silk
   moving in front of it. Bundled to /assets/js/hero-scene.min.js by
   `npm run build:scene`. The page works without it (CSS fallback). */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, ACESFilmicToneMapping, SRGBColorSpace,
  PMREMGenerator, MeshPhysicalMaterial, SpotLight, DirectionalLight, AmbientLight,
  PlaneGeometry, Mesh, Vector3, Vector2, BufferGeometry,
  Float32BufferAttribute, Points, ShaderMaterial, AdditiveBlending, ConeGeometry,
  DoubleSide, Clock, MathUtils, Group, Box3, BufferAttribute
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { makeStone } from "./stone.js";

const canvas = document.querySelector("[data-hero-canvas]");
const hero = document.querySelector("[data-hero]");

if (canvas && hero) init();

function webglOK() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch (e) {
    return false;
  }
}

function init() {
  if (!webglOK()) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = window.matchMedia("(max-width: 760px)").matches;

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.75));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.22;

  const camera = new PerspectiveCamera(small ? 34 : 26, 1, 0.1, 100);
  const camBase = new Vector3(0, 0.35, small ? 11.5 : 10.5);
  camera.position.copy(camBase);
  const lookTarget = new Vector3(0, 0.25, 0);

  /* Light: one hard overhead key (the hangar lamp), a warm gold rim from
     behind right, a faint cool fill from the left. No bare point lights. */
  const key = new SpotLight(0xfff3e2, 260, 30, 0.27, 0.6, 1.6);
  key.position.set(0.4, 9, 1.2);
  key.target.position.set(0, 0.3, 0);
  scene.add(key, key.target);

  const rim = new DirectionalLight(0xe7b866, 1.8);
  rim.position.set(4.5, 2.2, -4);
  scene.add(rim);

  const fill = new DirectionalLight(0x9fb0c8, 0.32);
  fill.position.set(-6, 1, 4);
  scene.add(fill);
  scene.add(new AmbientLight(0xffffff, 0.04));

  /* Volumetric beam: an additive cone with a soft vertical falloff. */
  const beamMat = new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
    uniforms: { uTime: { value: 0 }, uStrength: { value: small ? 0.08 : 0.1 } },
    vertexShader: `
      varying float vH; varying vec3 vN; varying vec3 vV;
      void main(){
        vH = uv.y;
        vec4 mv = modelViewMatrix * vec4(position,1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uTime; uniform float uStrength;
      varying float vH; varying vec3 vN; varying vec3 vV;
      void main(){
        float edge = pow(abs(dot(vN, vV)), 2.2);
        float fall = smoothstep(0.0, 0.85, vH) * (0.75 + 0.25*sin(uTime*0.6 + vH*6.0));
        vec3 c = vec3(1.0,0.95,0.86) * edge * fall * uStrength; gl_FragColor = vec4(c, max(c.r, max(c.g, c.b)));
      }`
  });
  const beam = new Mesh(new ConeGeometry(2.1, 9, 48, 1, true), beamMat);
  beam.position.set(0.25, 4.3, 0.4);
  scene.add(beam);

  /* Floor glow pool under the bust. */
  const poolMat = new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
    fragmentShader: `varying vec2 vUv; void main(){ float d=distance(vUv,vec2(0.5)); float a=smoothstep(0.5,0.0,d); vec3 c=vec3(0.85,0.8,0.72)*a*a*0.18; gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));} `
  });
  const pool = new Mesh(new PlaneGeometry(9, 4), poolMat);
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(0.2, -2.15, 0.2);
  scene.add(pool);

  /* Dust motes drifting through the beam. */
  const DUST = small ? 220 : 520;
  const dustPos = new Float32Array(DUST * 3);
  const dustSeed = new Float32Array(DUST);
  for (let i = 0; i < DUST; i++) {
    const r = Math.sqrt(Math.random()) * 2.2;
    const a = Math.random() * Math.PI * 2;
    dustPos[i * 3] = Math.cos(a) * r + 0.2;
    dustPos[i * 3 + 1] = Math.random() * 7 - 2;
    dustPos[i * 3 + 2] = Math.sin(a) * r * 0.8 + 0.4;
    dustSeed[i] = Math.random();
  }
  const dustGeo = new BufferGeometry();
  dustGeo.setAttribute("position", new Float32BufferAttribute(dustPos, 3));
  dustGeo.setAttribute("seed", new Float32BufferAttribute(dustSeed, 1));
  const dustMat = new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPR: { value: renderer.getPixelRatio() } },
    vertexShader: `
      attribute float seed; uniform float uTime; uniform float uPR; varying float vA;
      void main(){
        vec3 p = position;
        p.y = mod(p.y + uTime*(0.05+seed*0.08) + 2.0, 7.0) - 2.0;
        p.x += sin(uTime*0.3 + seed*30.0)*0.15;
        p.z += cos(uTime*0.25 + seed*20.0)*0.15;
        vec4 mv = modelViewMatrix*vec4(p,1.0);
        gl_PointSize = (1.2 + seed*2.4) * uPR * (8.0 / -mv.z);
        float beam = 1.0 - smoothstep(0.4, 2.4, length(p.xz - vec2(0.2,0.4)));
        vA = beam * (0.35 + 0.65*fract(seed*7.3)) * smoothstep(-2.0,-0.5,p.y) * (1.0 - smoothstep(3.5,5.0,p.y));
        gl_Position = projectionMatrix*mv;
      }`,
    fragmentShader: `
      varying float vA;
      void main(){
        float d = length(gl_PointCoord-0.5);
        float a = smoothstep(0.5,0.0,d);
        vec3 c = vec3(1.0,0.86,0.6)*a*vA*0.9; gl_FragColor = vec4(c, max(c.r, max(c.g, c.b)));
      }`
  });
  const dust = new Points(dustGeo, dustMat);
  scene.add(dust);

  /* Black silk: a dense plane, displaced in the vertex shader with normals
     rebuilt by finite differences, on a satin (sheen + clearcoat) material. */
  const silkUniforms = { uTime: { value: 0 }, uScroll: { value: 0 } };
  const silkMat = new MeshPhysicalMaterial({
    color: 0x020203, roughness: 0.24, metalness: 0.0,
    sheen: 0.0, envMapIntensity: 1.0, sheenRoughness: 0.25,
    clearcoat: 1.0, clearcoatRoughness: 0.05, side: DoubleSide, transparent: true
  });
  silkMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = silkUniforms.uTime;
    shader.uniforms.uScroll = silkUniforms.uScroll;
    const fn = `
      uniform float uTime; uniform float uScroll;
      float silkH(vec2 p){
        float t = uTime*0.22 + uScroll*1.4;
        float h = 0.0;
        h += 0.38*sin(p.x*0.34 + t + p.y*0.22);
        h += 0.26*sin(p.x*0.78 - t*1.2 + p.y*0.55 + 1.7);
        h += 0.06*sin(p.x*1.7 + t*1.5 - p.y*0.9);
        h += 0.14*sin(p.y*2.1 + p.x*0.45 - t*0.8);
        h += 0.03*p.x*p.x;                 /* lift at the sides */
        h += 0.36*exp(-p.x*p.x*0.14);        /* lift under the bust so its cut never shows */
        return h * smoothstep(-3.6, -1.2, p.y);
      }
    `;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\n" + fn)
      .replace("#include <beginnormal_vertex>", `
        float e = 0.04;
        vec2 sp = position.xz;
        float h0 = silkH(sp);
        float hx = silkH(sp + vec2(e,0.0));
        float hz = silkH(sp + vec2(0.0,e));
        vec3 objectNormal = normalize(vec3(-(hx-h0)/e, 1.0, -(hz-h0)/e));
        #ifdef USE_TANGENT
          vec3 objectTangent = vec3(1.0,0.0,0.0);
        #endif
      `)
      .replace("#include <begin_vertex>", "vec3 transformed = vec3(position.x, position.y + h0, position.z); vSilkZ = position.z;")
      .replace("void main() {", "varying float vSilkZ;\nvoid main() {");
    shader.fragmentShader = shader.fragmentShader
      .replace("void main() {", "varying float vSilkZ;\nvoid main() {")
      .replace("#include <dithering_fragment>", "#include <dithering_fragment>\n gl_FragColor.a *= smoothstep(-3.4, -1.6, vSilkZ);");
  };
  const silkGeo = new PlaneGeometry(28, 7, small ? 180 : 320, small ? 50 : 90);
  silkGeo.rotateX(-Math.PI / 2);
  const silk = new Mesh(silkGeo, silkMat);
  silk.position.set(0, -1.52, 2.6);
  silk.rotation.x = 0.22;
  scene.add(silk);

  /* Stone: polished marble on the figure, raw chiselled stone on the block
     and the lower bust, gold seams through both (see stone.js). */
  const seamUniforms = {
    uTime: { value: 0 }, uReveal: { value: reduce ? 1 : 0 }, uGlow: { value: 0 },
    uRoughY0: { value: -9 }, uRoughY1: { value: -8 }
  };
  const marble = makeStone(seamUniforms, 0);

  const clock = new Clock();
  const bust = new Group();
  scene.add(bust);

  /* Anchors the DOM callouts follow (in bust-local space). */
  const anchors = [
    { el: document.querySelector('[data-anchor="crown"]'), local: new Vector3(0.05, 1.55, 0.2) },
    { el: document.querySelector('[data-anchor="jaw"]'), local: new Vector3(-0.55, -0.4, 0.55) }
  ].filter((a) => a.el);

  /* Any GLB works: plain, Draco or meshopt-compressed. Node transforms are
     baked into the geometry, which is centred and scaled to a fixed height,
     so a new model needs no code changes. Optional per-model tweaks live in
     data attributes on the hero: data-model-yaw (radians) and
     data-model-height (scene units). */
  const draco = new DRACOLoader().setDecoderPath("/assets/vendor/draco/");
  const loader = new GLTFLoader().setDRACOLoader(draco).setMeshoptDecoder(MeshoptDecoder);
  const yaw = parseFloat(hero.getAttribute("data-model-yaw") || "0");
  const H = parseFloat(hero.getAttribute("data-model-height") || "3.0");

  /* A host that cannot serve .glb files may hand the model over as bytes in
     window.__HERO_MODEL (an ArrayBuffer) instead of a URL. */
  const loadModel = (onLoad) => {
    const inline = window.__HERO_MODEL;
    if (inline) loader.parse(inline, "", onLoad);
    else loader.load(hero.getAttribute("data-model") || "/assets/models/bust.glb", onLoad);
  };
  loadModel((gltf) => {
    gltf.scene.updateMatrixWorld(true);
    const geos = [];
    gltf.scene.traverse((o) => {
      if (!o.isMesh) return;
      const g = o.geometry.clone();
      /* Compressed models store quantized positions; unpack to floats before
         baking transforms, or scaling would clamp them. */
      const p = g.attributes.position;
      if (p.normalized || !(p.array instanceof Float32Array)) {
        const f = new Float32Array(p.count * 3);
        for (let i = 0; i < p.count; i++) { f[i * 3] = p.getX(i); f[i * 3 + 1] = p.getY(i); f[i * 3 + 2] = p.getZ(i); }
        g.setAttribute("position", new BufferAttribute(f, 3));
      }
      g.deleteAttribute("normal");
      g.applyMatrix4(o.matrixWorld);
      ["uv", "uv1", "color", "tangent"].forEach((k) => g.deleteAttribute(k));
      geos.push(g);
    });
    if (!geos.length) return;
    const box = new Box3();
    geos.forEach((g) => { if (yaw) g.rotateY(yaw); g.computeBoundingBox(); box.union(g.boundingBox); });
    const c = box.getCenter(new Vector3());
    const k = H / box.getSize(new Vector3()).y;
    geos.forEach((g) => {
      g.translate(-c.x, -c.y, -c.z);
      g.scale(k, k, k);
      g.computeVertexNormals();
      bust.add(new Mesh(g, marble));
    });
    const dims = box.getSize(new Vector3()).multiplyScalar(k);
    const bottom = -H / 2;

    /* Non finito: polished face, raw chiselled stone toward the chest, on a
       ragged line, so the figure reads as still emerging from the block. */
    seamUniforms.uRoughY0.value = bottom + H * 0.08;
    seamUniforms.uRoughY1.value = bottom + H * 0.5;

    bust.position.set(0.1, 0.32, 0);
    anchors[0] && anchors[0].local.set(dims.x * 0.12, H * 0.42, dims.z * 0.12);
    anchors[1] && anchors[1].local.set(-dims.x * 0.2, -H * 0.16, dims.z * 0.22);
    hero.classList.add("is-3d");
    loadedAt = clock.getElapsedTime();
    if (reduce) render(0);
  });

  /* Size */
  const size = new Vector2();
  function resize() {
    const r = canvas.getBoundingClientRect();
    if (r.width === size.x && r.height === size.y) return;
    size.set(r.width, r.height);
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    const narrow = camera.aspect < 0.8;
    camera.fov = narrow ? 40 : 26;
    camBase.z = narrow ? 12.5 : 10.5;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", () => { resize(); if (reduce) render(0); });

  /* Input: the bust turns toward the cursor; scroll pushes the camera in. */
  const pointer = new Vector2();
  const eased = new Vector2();
  let scrollP = 0;
  let scrollEased = 0;
  if (!reduce && window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener("pointermove", (e) => {
      pointer.set(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5);
    }, { passive: true });
  }
  window.addEventListener("hero:progress", (e) => { scrollP = e.detail; });

  const tmp = new Vector3();
  function placeAnchors() {
    const w = size.x, h = size.y;
    anchors.forEach((a) => {
      tmp.copy(a.local);
      bust.localToWorld(tmp);
      tmp.project(camera);
      const x = (tmp.x * 0.5 + 0.5) * w;
      const y = (-tmp.y * 0.5 + 0.5) * h;
      a.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    });
  }

  let loadedAt = -1;
  let visible = true;
  new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; }, { threshold: 0 }).observe(hero);

  function render(t) {
    eased.lerp(pointer, 0.045);
    scrollEased = MathUtils.lerp(scrollEased, scrollP, 0.08);

    bust.rotation.y = -0.38 + eased.x * 0.55 + scrollEased * 0.9 + Math.sin(t * 0.18) * 0.04;
    bust.rotation.x = eased.y * 0.12 - scrollEased * 0.1;
    bust.position.y = 0.32 + Math.sin(t * 0.5) * 0.035 + scrollEased * 0.4;

    camera.position.set(
      camBase.x - eased.x * 0.5,
      camBase.y - eased.y * 0.25 + scrollEased * 0.4,
      camBase.z - scrollEased * 2.6
    );
    camera.lookAt(lookTarget);

    silkUniforms.uTime.value = t;
    seamUniforms.uTime.value = t;
    if (!reduce && loadedAt >= 0) {
      const r = MathUtils.clamp((t - loadedAt - 0.8) / 3.2, 0, 1);
      seamUniforms.uReveal.value = 1 - Math.pow(1 - r, 3);
    }
    seamUniforms.uGlow.value = scrollEased * 2.0;
    silkUniforms.uScroll.value = scrollEased;
    beamMat.uniforms.uTime.value = t;
    dustMat.uniforms.uTime.value = t;

    renderer.render(scene, camera);
    placeAnchors();
  }

  if (reduce) {
    render(0);
    return;
  }
  renderer.setAnimationLoop(() => {
    if (!visible || document.hidden) return;
    resize();
    render(clock.getElapsedTime());
  });
}

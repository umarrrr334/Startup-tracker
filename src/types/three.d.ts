declare module "three" {
  export * from "three/build/three.module.js";
}

declare module "three/examples/jsm/controls/OrbitControls.js" {
  export { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
}

declare module "three/examples/jsm/postprocessing/EffectComposer.js" {
  export { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
}

declare module "three/examples/jsm/postprocessing/RenderPass.js" {
  export { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
}

declare module "three/examples/jsm/postprocessing/UnrealBloomPass.js" {
  export { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
}

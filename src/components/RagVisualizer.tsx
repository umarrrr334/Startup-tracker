"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

type Mode = "cosmos" | "galaxy" | "tunnel" | "storm" | "grid";

interface Orbiter {
  mesh: any;
  radius: number;
  speed: number;
  offset: number;
}

export default function RagVisualizer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fps, setFps] = useState(60);
  const [mode, setMode] = useState<Mode>("cosmos");
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [accentColor, setAccentColor] = useState("#c9a84c");
  const [particleCount, setParticleCount] = useState(6000);

  const sceneRef = useRef<any>(null);
  const cameraRef = useRef<any>(null);
  const rendererRef = useRef<any>(null);
  const controlsRef = useRef<any>(null);
  const composerRef = useRef<any>(null);
  const bloomRef = useRef<any>(null);
  const particlesRef = useRef<any>(null);
  const mainObjRef = useRef<any>(null);
  const extrasRef = useRef<any[]>([]);
  const orbitersRef = useRef<Orbiter[]>([]);
  const ringsRef = useRef<any[]>([]);
  const starsRef = useRef<any>(null);
  const clockRef = useRef(0);
  const modeTimeRef = useRef(0);
  const runningRef = useRef(false);
  const modeRef = useRef(mode);
  const pausedRef = useRef(paused);
  const speedRef = useRef(speed);
  const accentColorRef = useRef(accentColor);

  modeRef.current = mode;
  pausedRef.current = paused;
  speedRef.current = speed;
  accentColorRef.current = accentColor;

  const createParticles = useCallback((count = 6000) => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (particlesRef.current) {
      scene.remove(particlesRef.current);
      particlesRef.current.geometry.dispose();
      const mat = particlesRef.current.material;
      if (Array.isArray(mat)) mat.forEach(m => m.dispose());
      else mat.dispose();
    }

    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const r = Math.pow(Math.random(), 0.4) * 30;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      const c = new THREE.Color(accentColorRef.current);
      c.lerp(new THREE.Color(0x8888ff), Math.random() * 0.5);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.12,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    const pts = new THREE.Points(geo, mat);
    scene.add(pts);
    particlesRef.current = pts;
    setParticleCount(count);
  }, []);

  const createMainObject = useCallback(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (mainObjRef.current) {
      scene.remove(mainObjRef.current);
      mainObjRef.current.geometry.dispose();
      mainObjRef.current.material.dispose();
    }
    extrasRef.current.forEach(obj => { scene.remove(obj); obj.geometry.dispose(); obj.material.dispose(); });
    extrasRef.current = [];

    const geo = new THREE.TorusKnotGeometry(1.8, 0.6, 150, 20);
    const mat = new THREE.MeshPhysicalMaterial({
      color: accentColorRef.current,
      metalness: 0.2,
      roughness: 0.3,
      emissive: accentColorRef.current,
      emissiveIntensity: 0.1,
      transparent: true,
      opacity: 0.9,
      clearcoat: 0.2,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = 0.3;
    scene.add(mesh);
    mainObjRef.current = mesh;

    const wmat = new THREE.MeshPhysicalMaterial({
      color: accentColorRef.current,
      wireframe: true,
      transparent: true,
      opacity: 0.06,
    });
    const wmesh = new THREE.Mesh(geo.clone(), wmat);
    wmesh.position.y = 0.3;
    wmesh.scale.set(1.06, 1.06, 1.06);
    scene.add(wmesh);
    extrasRef.current.push(wmesh);
  }, []);

  const createOrbiters = useCallback(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    orbitersRef.current.forEach(o => scene.remove(o.mesh));
    ringsRef.current.forEach(r => scene.remove(r));
    orbitersRef.current = [];
    ringsRef.current = [];

    for (let i = 0; i < 7; i++) {
      const size = 0.12 + Math.random() * 0.18;
      const geo = new THREE.SphereGeometry(size, 12, 12);
      const mat = new THREE.MeshPhysicalMaterial({
        color: accentColorRef.current,
        emissive: accentColorRef.current,
        emissiveIntensity: 0.2,
        metalness: 0.7,
        roughness: 0.1,
      });
      const mesh = new THREE.Mesh(geo, mat);
      const radius = 3 + Math.random() * 1.5;
      const spd = 0.25 + Math.random() * 0.35;
      const offset = Math.random() * Math.PI * 2;
      mesh.position.set(radius, 0, 0);
      scene.add(mesh);

      const rgeo = new THREE.RingGeometry(radius - 0.015, radius + 0.015, 48);
      const rmat = new THREE.MeshBasicMaterial({
        color: accentColorRef.current,
        transparent: true,
        opacity: 0.04,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(rgeo, rmat);
      ring.rotation.x = Math.PI / 2;
      scene.add(ring);
      ringsRef.current.push(ring);
      orbitersRef.current.push({ mesh, radius, speed: spd, offset });
    }
  }, []);

  const applyMode = useCallback(() => {
    const pts = particlesRef.current;
    if (!pts) return;
    const pos = (pts.geometry as any).attributes.position.array as Float32Array;
    const count = pos.length / 3;
    const mt = modeTimeRef.current;
    const m = modeRef.current;
    let cols: number, x: number, z: number;

    for (let i = 0; i < count; i++) {
      const t = i / count;

      switch (m) {
        case "cosmos": {
          const radius = Math.pow(t, 0.3) * 30;
          const theta = i * 0.008 + mt * 0.015;
          const phi = Math.acos(2 * t - 1);
          pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
          pos[i * 3 + 1] = radius * Math.cos(phi) + Math.sin(mt * 0.2 + i * 0.001) * 1.5;
          pos[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
          break;
        }
        case "galaxy": {
          const radius = Math.pow(t, 0.35) * 28;
          const angle = t * 12 + mt * (0.15 + t * 0.25);
          const height = Math.sin(t * 18 + mt) * (1 - t) * 2.5;
          pos[i * 3] = Math.cos(angle) * radius + Math.sin(mt * 0.4 + i * 0.01) * 0.4;
          pos[i * 3 + 1] = height * (1 - t * 0.4);
          pos[i * 3 + 2] = Math.sin(angle) * radius + Math.cos(mt * 0.4 + i * 0.01) * 0.4;
          break;
        }
        case "tunnel": {
          const radius = 1.8 + Math.sin(t * 18 + mt) * 1.2;
          const angle = t * 25 + mt * 0.4;
          const zz = (t - 0.5) * 35 + Math.sin(mt + i * 0.004) * 1.5;
          pos[i * 3] = Math.cos(angle) * radius;
          pos[i * 3 + 1] = Math.sin(angle) * radius;
          pos[i * 3 + 2] = zz;
          break;
        }
        case "storm": {
          const radius = Math.pow(t, 0.25) * 22;
          const angle = t * 6 + mt * (0.4 + t);
          const turb = Math.sin(t * 40 + mt * 2.5) * 1.8 * (1 - t);
          pos[i * 3] = Math.cos(angle) * radius + turb;
          pos[i * 3 + 1] = Math.sin(t * 12 + mt * 1.5) * (1 + t * 1.5) * 1.5;
          pos[i * 3 + 2] = Math.sin(angle) * radius + Math.cos(t * 25 + mt * 1.5) * 1.5;
          break;
        }
        case "grid": {
          cols = 80;
          x = ((i % cols) / cols - 0.5) * 22;
          z = (Math.floor(i / cols) / Math.floor(count / cols) - 0.5) * 22;
          const wave = Math.sin(x * 0.35 + mt) * Math.cos(z * 0.35 + mt * 0.6) * 2.5;
          pos[i * 3] = x + Math.sin(mt * 0.15 + i * 0.01) * 0.2;
          pos[i * 3 + 1] = wave + Math.sin(mt * 0.4 + i * 0.015) * 0.4;
          pos[i * 3 + 2] = z + Math.cos(mt * 0.15 + i * 0.01) * 0.2;
          break;
        }
      }
    }
    (pts.geometry as any).attributes.position.needsUpdate = true;
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const w = container.clientWidth;
    const h = container.clientHeight;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, w / h, 0.1, 200);
    camera.position.set(0, 5, 18);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    container.appendChild(renderer.domElement);

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.25, 0.15, 0.05);
    composer.addPass(bloom);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.6;
    controls.minDistance = 4;
    controls.maxDistance = 40;

    scene.add(new THREE.AmbientLight(0x222244, 0.4));
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(5, 10, 5);
    scene.add(dirLight);

    sceneRef.current = scene;
    cameraRef.current = camera;
    rendererRef.current = renderer;
    controlsRef.current = controls;
    composerRef.current = composer;
    bloomRef.current = bloom;

    createParticles(6000);
    createMainObject();
    createOrbiters();

    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(3000 * 3);
    for (let i = 0; i < 3000 * 3; i++) starPos[i] = (Math.random() - 0.5) * 200;
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xffffff, size: 0.04, transparent: true, opacity: 0.5, sizeAttenuation: true,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);
    starsRef.current = stars;

    let lastTime = performance.now();
    let frameCount = 0;
    let fpsTime = 0;

    const animate = (time: number) => {
      requestAnimationFrame(animate);
      const delta = (time - lastTime) / 1000;
      lastTime = time;

      frameCount++;
      if (time - fpsTime > 1000) { setFps(frameCount); frameCount = 0; fpsTime = time; }

      if (!pausedRef.current && mainObjRef.current) {
        clockRef.current += delta * speedRef.current;
        modeTimeRef.current += delta * speedRef.current;

        mainObjRef.current.rotation.x += delta * 0.25 * speedRef.current;
        mainObjRef.current.rotation.y += delta * 0.4 * speedRef.current;

        extrasRef.current.forEach(obj => {
          obj.rotation.x += delta * 0.3 * speedRef.current;
          obj.rotation.y += delta * 0.45 * speedRef.current;
        });

        orbitersRef.current.forEach((orb, i) => {
          const angle = orb.offset + modeTimeRef.current * orb.speed * speedRef.current;
          orb.mesh.position.x = Math.cos(angle) * orb.radius;
          orb.mesh.position.z = Math.sin(angle) * orb.radius;
          orb.mesh.position.y = Math.sin(modeTimeRef.current * 0.4 + i) * 1.2;
          orb.mesh.rotation.x += delta * 1.5 * speedRef.current;
          orb.mesh.rotation.y += delta * 2 * speedRef.current;
        });

        ringsRef.current.forEach((ring, i) => {
          const scale = 1 + Math.sin(modeTimeRef.current * (0.4 + i * 0.1)) * 0.015;
          ring.scale.set(scale, scale, scale);
          (ring.material as any).opacity = 0.025 + Math.sin(modeTimeRef.current + i) * 0.015;
        });

        applyMode();
      }

      controls.update();
      composer.render();
    };

    requestAnimationFrame(animate);

    const onResize = () => {
      if (!containerRef.current) return;
      const cw = containerRef.current.clientWidth;
      const ch = containerRef.current.clientHeight;
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
      composer.setSize(cw, ch);
    };
    window.addEventListener("resize", onResize);

    runningRef.current = true;

    return () => {
      window.removeEventListener("resize", onResize);
      runningRef.current = false;
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    modeTimeRef.current = 0;
    if (controlsRef.current) controlsRef.current.autoRotate = mode !== "grid";
    const scene = sceneRef.current;
    if (particlesRef.current && scene) {
      scene.remove(particlesRef.current);
      particlesRef.current.geometry.dispose();
      const mat = particlesRef.current.material;
      if (Array.isArray(mat)) mat.forEach(m => m.dispose());
      else mat.dispose();
      particlesRef.current = null;
    }
    createParticles(6000);
  }, [mode, accentColor, createParticles]);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (mainObjRef.current) {
      scene.remove(mainObjRef.current);
      mainObjRef.current.geometry.dispose();
      mainObjRef.current.material.dispose();
      mainObjRef.current = null;
    }
    extrasRef.current.forEach(obj => {
      scene.remove(obj);
      obj.geometry.dispose();
      obj.material.dispose();
    });
    extrasRef.current = [];
    orbitersRef.current.forEach(o => scene.remove(o.mesh));
    ringsRef.current.forEach(r => scene.remove(r));
    orbitersRef.current = [];
    ringsRef.current = [];
    createMainObject();
    createOrbiters();
  }, [accentColor, createMainObject, createOrbiters]);

  const colorOptions = ["#c9a84c", "#3b82f6", "#ec4899", "#10b981", "#f97316", "#8b5cf6"];

  return (
    <div className="border border-border bg-[#0f0e0c] text-foreground font-mono relative overflow-hidden">
      <div ref={containerRef} className="w-full h-[400px] sm:h-[500px] relative cursor-grab active:cursor-grabbing">
        <div className="absolute top-4 left-4 z-20 space-y-1.5 bg-black/60 backdrop-blur-md p-3 border border-border/40 rounded">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-accent uppercase tracking-widest text-[10px] font-bold">3D Engine Active</span>
          </div>
          <p className="text-muted text-[9px]">FPS: <span className="text-foreground">{fps}</span></p>
          <p className="text-muted text-[9px]">Particles: <span className="text-foreground">{particleCount.toLocaleString()}</span></p>
          <p className="text-muted text-[9px]">Drag to rotate · Scroll to zoom</p>
        </div>

        <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-wrap gap-2 items-center justify-between bg-black/60 backdrop-blur-md p-2.5 border border-border/40 rounded">
          <div className="flex flex-wrap gap-1">
            {(["cosmos", "galaxy", "tunnel", "storm", "grid"] as const).map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-2.5 py-1 text-[9px] uppercase tracking-wider border rounded transition-colors ${
                  mode === m
                    ? "bg-accent text-background border-accent"
                    : "bg-transparent border-border/40 text-muted hover:border-accent/50 hover:text-accent"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            {colorOptions.map(c => (
              <button
                key={c}
                onClick={() => setAccentColor(c)}
                className={`w-4 h-4 rounded-full border transition-transform hover:scale-125 ${
                  accentColor === c ? "border-white scale-125" : "border-transparent"
                }`}
                style={{ background: c }}
              />
            ))}
          </div>
        </div>

        <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
          <button
            onClick={() => setPaused(!paused)}
            className="bg-black/60 backdrop-blur-md border border-border/40 rounded px-3 py-1.5 text-[10px] hover:border-accent/50 transition-colors"
          >
            {paused ? "▶ Resume" : "⏸ Pause"}
          </button>
          <div className="bg-black/60 backdrop-blur-md border border-border/40 rounded px-3 py-1.5 flex items-center gap-2">
            <span className="text-[9px] text-muted">Speed</span>
            <input
              type="range"
              min="0"
              max="200"
              value={speed * 100}
              onChange={e => setSpeed(Number(e.target.value) / 100)}
              className="w-16 h-1 accent-accent"
            />
            <span className="text-[9px] text-foreground w-6 text-right">{speed.toFixed(1)}x</span>
          </div>
        </div>
      </div>
    </div>
  );
}
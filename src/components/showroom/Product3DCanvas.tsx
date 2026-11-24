"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { useReducedMotion } from "motion/react";
import type { ProductHotspot, ProductModelType } from "@/data/products";
import { buildPlaceholderEquipment } from "./buildPlaceholderEquipment";

export type CameraPreset = "iso" | "front" | "side" | "top";

const CAMERA_PRESETS: Record<CameraPreset, [number, number, number]> = {
  iso: [2.35, 1.65, 2.55],
  front: [0, 0.95, 3.1],
  side: [3.15, 1.0, 0.05],
  top: [0.05, 3.4, 0.75],
};

interface ProjectedHotspot extends ProductHotspot {
  x: number;
  y: number;
  visible: boolean;
}

export function Product3DCanvas({
  modelType,
  hotspots = [],
  height = "clamp(320px, 52vw, 450px)",
  isFullscreen = false,
  onToggleFullscreen,
  showCaption = true,
}: {
  modelType: ProductModelType;
  hotspots?: ProductHotspot[];
  height?: string;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  showCaption?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const [preset, setPreset] = useState<CameraPreset>("iso");
  const [autoRotate, setAutoRotate] = useState<boolean>(!prefersReducedMotion);
  const [showHotspots, setShowHotspots] = useState<boolean>(false);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [projectedPins, setProjectedPins] = useState<ProjectedHotspot[]>([]);
  const [webglError, setWebglError] = useState<string | null>(null);

  // Refs synced into the animation loop without tearing down WebGL context
  const autoRotateRef = useRef(autoRotate);
  const showHotspotsRef = useRef(showHotspots);
  const hotspotsRef = useRef(hotspots);
  const desiredCamPosRef = useRef<THREE.Vector3 | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  useEffect(() => {
    showHotspotsRef.current = showHotspots;
    if (!showHotspots) {
      setActiveHotspotId(null);
      setProjectedPins([]);
    }
  }, [showHotspots]);

  useEffect(() => {
    hotspotsRef.current = hotspots;
    setActiveHotspotId(null);
  }, [hotspots]);

  useEffect(() => {
    if (prefersReducedMotion) {
      setAutoRotate(false);
    }
  }, [prefersReducedMotion]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglError("Interactive 3D view is unavailable on this device or browser.");
      return;
    }

    setWebglError(null);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const canvas = renderer.domElement;
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.touchAction = "none";
    canvas.style.cursor = "grab";
    container.innerHTML = "";
    container.appendChild(canvas);

    const scene = new THREE.Scene();

    const initialW = container.clientWidth || 600;
    const initialH = container.clientHeight || 420;
    const aspect = initialW / initialH;
    const portraitScale = aspect < 0.95 ? 1.24 : 1;

    const camera = new THREE.PerspectiveCamera(36, aspect, 0.1, 50);
    camera.position.set(
      CAMERA_PRESETS.iso[0] * portraitScale,
      CAMERA_PRESETS.iso[1] * portraitScale,
      CAMERA_PRESETS.iso[2] * portraitScale
    );
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(0, 0.52, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 1.6;
    controls.maxDistance = 6.2;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minPolarAngle = 0.18;
    controls.autoRotate = autoRotateRef.current;
    controls.autoRotateSpeed = 1.1;
    controls.update();
    controlsRef.current = controls;

    const onStartInteract = () => {
      desiredCamPosRef.current = null;
      canvas.style.cursor = "grabbing";
    };
    const onEndInteract = () => {
      canvas.style.cursor = "grab";
    };
    controls.addEventListener("start", onStartInteract);
    controls.addEventListener("end", onEndInteract);

    // Clinical studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xd8e2e8, 1.35);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
    keyLight.position.set(4, 6.5, 4.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -2.5;
    keyLight.shadow.camera.right = 2.5;
    keyLight.shadow.camera.top = 2.5;
    keyLight.shadow.camera.bottom = -2.5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd9e8f5, 0.9);
    rimLight.position.set(-4, 3.5, -3.5);
    scene.add(rimLight);

    // Subtle circular studio pedestal + shadow catcher
    const pedestalRing = new THREE.Mesh(
      new THREE.RingGeometry(1.16, 1.2, 64),
      new THREE.MeshBasicMaterial({
        color: 0xd9e0e3,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      })
    );
    pedestalRing.rotation.x = -Math.PI / 2;
    pedestalRing.position.y = 0.002;
    scene.add(pedestalRing);

    const shadowFloor = new THREE.Mesh(
      new THREE.CircleGeometry(1.6, 48),
      new THREE.ShadowMaterial({ opacity: 0.14 })
    );
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    // Build selected placeholder equipment model
    const built = buildPlaceholderEquipment(modelType);
    scene.add(built.group);

    // Resize observer for fluid mobile/tablet/desktop adaptation
    const resize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const clock = new THREE.Clock();
    const tmpVec = new THREE.Vector3();
    let frameId = 0;
    let lastPinSync = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (built.update && !prefersReducedMotion) {
        built.update(elapsed);
      }

      if (desiredCamPosRef.current) {
        camera.position.lerp(desiredCamPosRef.current, 0.1);
        if (camera.position.distanceTo(desiredCamPosRef.current) < 0.02) {
          camera.position.copy(desiredCamPosRef.current);
          desiredCamPosRef.current = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      // Update projected 2D coordinates for hotspots at ~30fps when enabled
      if (showHotspotsRef.current && hotspotsRef.current.length > 0 && elapsed - lastPinSync > 0.03) {
        lastPinSync = elapsed;
        const w = container.clientWidth;
        const h = container.clientHeight;
        const nextPins: ProjectedHotspot[] = hotspotsRef.current.map((hs) => {
          tmpVec.set(hs.position[0], hs.position[1], hs.position[2]).project(camera);
          return {
            ...hs,
            x: (tmpVec.x * 0.5 + 0.5) * w,
            y: (-tmpVec.y * 0.5 + 0.5) * h,
            visible: tmpVec.z < 1,
          };
        });
        setProjectedPins(nextPins);
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      ro.disconnect();
      controls.removeEventListener("start", onStartInteract);
      controls.removeEventListener("end", onEndInteract);
      controls.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((mat) => mat.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
      controlsRef.current = null;
      cameraRef.current = null;
    };
  }, [modelType, prefersReducedMotion]);

  const applyPreset = (nextPreset: CameraPreset) => {
    setPreset(nextPreset);
    const base = CAMERA_PRESETS[nextPreset];
    const w = containerRef.current?.clientWidth || 600;
    const h = containerRef.current?.clientHeight || 420;
    const portraitScale = w / h < 0.95 ? 1.24 : 1;
    desiredCamPosRef.current = new THREE.Vector3(
      base[0] * portraitScale,
      base[1] * portraitScale,
      base[2] * portraitScale
    );
  };

  const adjustZoom = (factor: number) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    desiredCamPosRef.current = null;
    const offset = cam.position.clone().sub(ctrl.target);
    const nextLen = THREE.MathUtils.clamp(offset.length() * factor, ctrl.minDistance, ctrl.maxDistance);
    offset.setLength(nextLen);
    cam.position.copy(ctrl.target).add(offset);
    ctrl.update();
  };

  const activeHotspot = projectedPins.find((p) => p.id === activeHotspotId) || null;

  return (
    <div
      className={`viewer3d-stage ${isFullscreen ? "viewer3d-stage-full" : ""}`}
      style={{ height: isFullscreen ? "100%" : height }}
    >
      {/* Top status bar */}
      <div className="viewer3d-top-bar">
        <span className="viewer3d-badge t-caption">3D PLACEHOLDER MODEL</span>
        <div className="viewer3d-top-actions">
          <button
            type="button"
            className="viewer3d-icon-btn"
            onClick={() => adjustZoom(0.84)}
            aria-label="Zoom in"
            title="Zoom in"
          >
            +
          </button>
          <button
            type="button"
            className="viewer3d-icon-btn"
            onClick={() => adjustZoom(1.18)}
            aria-label="Zoom out"
            title="Zoom out"
          >
            &minus;
          </button>
          {onToggleFullscreen && (
            <button
              type="button"
              className="viewer3d-pill-btn t-caption"
              onClick={onToggleFullscreen}
              aria-label={isFullscreen ? "Exit fullscreen 3D view" : "Open fullscreen 3D showroom"}
            >
              {isFullscreen ? "Close" : "Fullscreen"}
            </button>
          )}
        </div>
      </div>

      {/* Three.js Canvas Mount */}
      {webglError ? (
        <div className="viewer3d-fallback">
          <p className="t-label text-navy">3D Preview Unavailable</p>
          <p className="t-caption text-slate">{webglError}</p>
        </div>
      ) : (
        <div ref={containerRef} className="viewer3d-canvas-host" />
      )}

      {/* Projected 3D Callout Pins */}
      {showHotspots &&
        projectedPins.map(
          (pin, idx) =>
            pin.visible && (
              <button
                key={pin.id}
                type="button"
                className={`viewer3d-pin ${activeHotspotId === pin.id ? "viewer3d-pin-active" : ""}`}
                style={{ left: `${pin.x}px`, top: `${pin.y}px` }}
                onClick={() => setActiveHotspotId(activeHotspotId === pin.id ? null : pin.id)}
                aria-label={pin.title}
              >
                {idx + 1}
              </button>
            )
        )}

      {/* Active Hotspot Popover */}
      {activeHotspot && (
        <div className="viewer3d-hotspot-card" role="dialog" aria-label={activeHotspot.title}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
            <p className="t-label text-navy">{activeHotspot.title}</p>
            <button
              type="button"
              onClick={() => setActiveHotspotId(null)}
              aria-label="Close callout"
              style={{
                background: "none",
                border: "none",
                color: "var(--bioluce-slate)",
                cursor: "pointer",
                fontSize: 16,
                padding: 4,
              }}
            >
              &times;
            </button>
          </div>
          <p className="t-caption text-slate">{activeHotspot.detail}</p>
        </div>
      )}

      {/* Bottom Responsive Controls Dock */}
      <div className="viewer3d-bottom-dock">
        <div className="viewer3d-controls-scroll">
          {(["iso", "front", "side", "top"] as CameraPreset[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => applyPreset(p)}
              aria-pressed={preset === p}
              className={`viewer3d-pill-btn t-caption ${preset === p ? "viewer3d-pill-active" : ""}`}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            aria-pressed={autoRotate}
            className={`viewer3d-pill-btn t-caption ${autoRotate ? "viewer3d-pill-active" : ""}`}
          >
            {autoRotate ? "Spin: On" : "Spin: Off"}
          </button>
          {hotspots.length > 0 && (
            <button
              type="button"
              onClick={() => setShowHotspots((v) => !v)}
              aria-pressed={showHotspots}
              className={`viewer3d-pill-btn t-caption ${showHotspots ? "viewer3d-pill-active" : ""}`}
            >
              {showHotspots ? "Callouts: On" : "Callouts"}
            </button>
          )}
          <button
            type="button"
            onClick={() => applyPreset("iso")}
            className="viewer3d-pill-btn t-caption"
          >
            Reset
          </button>
        </div>
        {showCaption && (
          <p className="viewer3d-hint t-caption text-slate">
            Drag to rotate 360&deg; &bull; Pinch or scroll to zoom &bull; Representative 3D placeholder
          </p>
        )}
      </div>
    </div>
  );
}

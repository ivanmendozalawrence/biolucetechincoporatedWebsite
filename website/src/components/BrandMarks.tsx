import React from "react";
import { FloatingHelix } from "@/components/motion/MotionPrimitives";

/**
 * Approved final horizontal logo lockup (Node 16:398 / 30:339).
 * Uses exact root SVG dimensions for every traced contour layer.
 */
export function BioluceHorizontalLogo() {
  return (
    <div
      style={{ position: "relative", width: 230, height: 60.694, flexShrink: 0 }}
      data-node-id="30:339"
      data-name="Bioluce / Horizontal logo"
    >
      <div style={{ position: "absolute", left: 0, top: -0.45, width: 84.69, height: 61.593 }}>
        <img
          src="/assets/figma/1e9c2.svg"
          alt=""
          width={84.69}
          height={60.694}
          style={{ position: "absolute", left: 0, top: 0.45, display: "block" }}
        />
        <img
          src="/assets/figma/5e57f.svg"
          alt=""
          width={84.69}
          height={60.694}
          style={{ position: "absolute", left: 0, top: 0.45, display: "block" }}
        />
        <img
          src="/assets/figma/89a48.svg"
          alt=""
          width={84.69}
          height={60.694}
          style={{ position: "absolute", left: 0, top: 0.45, display: "block" }}
        />
      </div>
      <img
        src="/assets/figma/0364f.svg"
        alt="Bioluce"
        width={124.223}
        height={21.345}
        style={{ position: "absolute", left: 93.95, top: 5.01, display: "block" }}
      />
      <img
        src="/assets/figma/48a92.svg"
        alt="Tech Incorporated"
        width={125.272}
        height={9.098}
        style={{ position: "absolute", left: 93.95, top: 31.32, display: "block" }}
      />
      <img
        src="/assets/figma/a84f3.svg"
        alt="Medical supplies & laboratory equipment"
        width={124.922}
        height={6.998}
        style={{ position: "absolute", left: 93.95, top: 46.35, display: "block" }}
      />
    </div>
  );
}

/**
 * Approved footer wordmark lockup (Node 30:377, 230 x 39.521).
 */
export function BioluceFooterWordmark() {
  return (
    <div style={{ width: 230, height: 39.521, flexShrink: 0 }} data-node-id="30:377" data-name="Bioluce / Wordmark">
      <img
        src="/assets/figma/36918.svg"
        alt="Bioluce"
        width={230}
        height={39.521}
        style={{ display: "block" }}
      />
    </div>
  );
}

/**
 * Small Bioluce emblem badge (Node 35:3105, 42 x 30.545).
 */
export function BioluceSmallEmblem() {
  return (
    <div
      style={{ position: "relative", width: 42, height: 30.545 }}
      data-node-id="35:3105"
      data-name="Bioluce / Emblem"
    >
      <img
        src="/assets/figma/caf74.svg"
        alt=""
        width={42}
        height={30.1}
        style={{ position: "absolute", left: 0, top: 0.22, display: "block" }}
      />
      <img
        src="/assets/figma/855fd.svg"
        alt=""
        width={42}
        height={30.1}
        style={{ position: "absolute", left: 0, top: 0.22, display: "block" }}
      />
      <img
        src="/assets/figma/f5f59.svg"
        alt=""
        width={42}
        height={30.1}
        style={{ position: "absolute", left: 0, top: 0.22, display: "block" }}
      />
    </div>
  );
}

/**
 * Catalogue editorial hero DNA emblem (Node 35:3892, 150 x 109.091, opacity 0.16).
 */
export function CatalogueHeroDna() {
  return (
    <FloatingHelix
      style={{ position: "relative", width: 150, height: 109.091, opacity: 0.16, flexShrink: 0 }}
    >
      <img
        src="/assets/figma/6ac73.svg"
        alt=""
        width={150}
        height={107.5}
        style={{ position: "absolute", left: 0, top: 0.8, display: "block" }}
      />
    </FloatingHelix>
  );
}

/**
 * Representative product bottle & box visual placeholder used across Hero & Equipment cards.
 */
export function ProductVisualPlaceholder({
  variant = "hero",
  surface = "white",
  showBackdrop = false,
  showEmblem = false,
}: {
  variant?: "hero" | "card";
  surface?: "white" | "mist";
  showBackdrop?: boolean;
  showEmblem?: boolean;
}) {
  const isHero = variant === "hero";
  return (
    <div
      className={`placeholder-box ${surface === "white" ? "bg-white" : "bg-mist"} ${
        isHero ? "placeholder-box-hero" : "placeholder-box-card"
      }`}
    >
      {showBackdrop && (
        <div
          className="backdrop-center"
          style={{ width: 400, height: 400, top: "calc(50% - 13px)" }}
        >
          <img src="/assets/figma/2090c.svg" alt="" width={400} height={400} style={{ display: "block" }} />
        </div>
      )}
      {showEmblem && (
        <div style={{ position: "absolute", right: 24, top: 24, zIndex: 3 }}>
          <BioluceSmallEmblem />
        </div>
      )}
      <FloatingHelix
        style={{
          position: "relative",
          width: "100%",
          maxWidth: isHero ? 380 : 220,
          height: isHero ? "clamp(190px, 34vw, 290px)" : 174,
          flexShrink: 0,
          zIndex: 2,
        }}
      >
        <img
          src="/assets/figma/8fb53.png"
          alt="Representative bottle and box, not actual equipment"
          style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }}
        />
      </FloatingHelix>
      <div className="placeholder-caption-block">
        <p className="t-label text-slate">PRODUCT PLACEHOLDER</p>
        <p className="t-caption text-slate">Representative visual, not actual equipment.</p>
      </div>
    </div>
  );
}

/**
 * Circular DNA backdrop + helix watermark placeholder used for Laboratory, Resource, Portrait, and News visuals.
 * Keeps static centering transform on outer `.backdrop-center` wrapper and Motion float on inner `FloatingHelix`.
 */
export function DnaVisualPlaceholder({
  label,
  height = 450,
  backdropSize = 240,
  topOffsetPx = -20,
}: {
  label: string;
  height?: number;
  backdropSize?: 180 | 200 | 220 | 240;
  topOffsetPx?: number;
}) {
  const backdropSrcMap: Record<180 | 200 | 220 | 240, string> = {
    180: "/assets/figma/b4db3.svg",
    200: "/assets/figma/21061.svg",
    220: "/assets/figma/cc2d5.svg",
    240: "/assets/figma/a8a8e.svg",
  };

  return (
    <div className="placeholder-box bg-mist" style={{ height }}>
      <div
        className="backdrop-center"
        style={{
          width: backdropSize,
          height: backdropSize,
          top: `calc(50% + ${topOffsetPx}px)`,
        }}
      >
        <img
          src={backdropSrcMap[backdropSize]}
          alt=""
          width={backdropSize}
          height={backdropSize}
          style={{ display: "block" }}
        />
      </div>
      <FloatingHelix
        style={{
          position: "relative",
          width: 160,
          height: 116.364,
          opacity: 0.12,
          flexShrink: 0,
          zIndex: 2,
        }}
      >
        <img
          src="/assets/figma/0a325.svg"
          alt=""
          width={160}
          height={114.667}
          style={{ position: "absolute", left: 0, top: 0.85, display: "block" }}
        />
      </FloatingHelix>
      <div className="placeholder-caption-block">
        <p className="t-label text-slate">{label}</p>
      </div>
    </div>
  );
}

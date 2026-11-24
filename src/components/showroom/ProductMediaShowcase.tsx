"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { BioluceProduct } from "@/data/products";
import { BIOLUCE_EASE } from "@/components/motion/MotionPrimitives";
import { DnaVisualPlaceholder } from "@/components/BrandMarks";

function ViewParamSync({ onView3d }: { onView3d: () => void }) {
  const searchParams = useSearchParams();
  const view = searchParams.get("view");
  useEffect(() => {
    if (view === "3d") {
      onView3d();
    }
  }, [view, onView3d]);
  return null;
}

const Product3DCanvas = dynamic(
  () => import("./Product3DCanvas").then((mod) => mod.Product3DCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="viewer3d-loading">
        <p className="t-label text-navy">Loading 3D Showroom...</p>
        <p className="t-caption text-slate">Preparing interactive 3D placeholder model</p>
      </div>
    ),
  }
);

export function ProductMediaShowcase({
  product,
  initialMode = "images",
}: {
  product: BioluceProduct;
  initialMode?: "images" | "3d";
}) {
  const [mode, setMode] = useState<"images" | "3d">(initialMode);
  const [selectedSlideIdx, setSelectedSlideIdx] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const activeSlide = product.gallery[selectedSlideIdx] || product.gallery[0];

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isFullscreen]);

  return (
    <>
      <Suspense fallback={null}>
        <ViewParamSync onView3d={() => setMode("3d")} />
      </Suspense>
      <div className="product-media-shell" data-name="Product media & 3D showroom switcher">
        {/* Mode Switcher Bar */}
        <div className="media-mode-header">
          <div className="media-segmented" role="tablist" aria-label="Product view mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "images"}
              onClick={() => setMode("images")}
              className={`media-tab-btn t-label ${mode === "images" ? "media-tab-active" : ""}`}
            >
              Images ({product.gallery.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "3d"}
              onClick={() => setMode("3d")}
              className={`media-tab-btn t-label ${mode === "3d" ? "media-tab-active" : ""}`}
            >
              3D View
            </button>
          </div>
          {mode === "images" ? (
            <button
              type="button"
              onClick={() => setMode("3d")}
              className="media-quick-3d t-caption"
            >
              Launch 3D View &rarr;
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsFullscreen(true)}
              className="media-quick-3d t-caption"
            >
              Expand Showroom &rarr;
            </button>
          )}
        </div>

        {/* Viewport Area */}
        <AnimatePresence mode="wait">
          {mode === "images" ? (
            <motion.div
              key={`images-${activeSlide.id}`}
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
              transition={{ duration: 0.22, ease: BIOLUCE_EASE }}
              className="stack-16"
            >
              {activeSlide.kind === "product" ? (
                <div className="placeholder-box bg-white media-stage-card">
                  <div className="product-img-frame">
                    <img
                      src="/assets/figma/8fb53.png"
                      alt={`${product.title} — ${activeSlide.label} placeholder`}
                      style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }}
                    />
                  </div>
                  <div className="placeholder-caption-block">
                    <p className="t-label text-slate">{activeSlide.badge}</p>
                    <p className="t-caption text-slate">{activeSlide.caption}</p>
                  </div>
                </div>
              ) : (
                <DnaVisualPlaceholder
                  label={activeSlide.label}
                  height={360}
                  backdropSize={220}
                  topOffsetPx={-16}
                />
              )}

              {/* Thumbnail selector strip */}
              <div className="media-thumbs-grid" role="list" aria-label="Product placeholder angles">
                {product.gallery.map((slide, idx) => {
                  const isSelected = idx === selectedSlideIdx;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setSelectedSlideIdx(idx)}
                      aria-pressed={isSelected}
                      className={`media-thumb-btn ${isSelected ? "media-thumb-active" : ""}`}
                    >
                      <span className="media-thumb-preview">
                        {slide.kind === "product" ? (
                          <img
                            src="/assets/figma/8fb53.png"
                            alt=""
                            style={{ width: 42, height: 32, objectFit: "contain", display: "block" }}
                          />
                        ) : (
                          <img
                            src="/assets/figma/0a325.svg"
                            alt=""
                            width={42}
                            height={30}
                            style={{ opacity: 0.35, display: "block" }}
                          />
                        )}
                      </span>
                      <span className="t-caption">{slide.label}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="3d-stage"
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
              transition={{ duration: 0.25, ease: BIOLUCE_EASE }}
            >
              <Product3DCanvas
                modelType={product.slug}
                hotspots={product.hotspots}
                height="clamp(340px, 54vw, 450px)"
                onToggleFullscreen={() => setIsFullscreen(true)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Responsive Fullscreen 3D Showroom Modal (Mobile, Tablet & Desktop) */}
      <AnimatePresence>
        {isFullscreen && (
          <motion.div
            className="showroom-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={`${product.title} 3D Showroom`}
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            <div className="showroom-modal-shell">
              <div className="showroom-modal-header">
                <div style={{ minWidth: 0 }}>
                  <p className="t-caption text-slate">{product.subcategory.toUpperCase()}</p>
                  <h2 className="t-h2 text-navy" style={{ fontSize: "clamp(20px, 3vw, 28px)" }}>
                    {product.title} &mdash; 3D Showroom
                  </h2>
                </div>
                <div className="row-wrap-12">
                  <Link
                    href={`/contact?product=${encodeURIComponent(product.title)}`}
                    className="btn btn-primary"
                    onClick={() => setIsFullscreen(false)}
                  >
                    Request quotation
                  </Link>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setIsFullscreen(false)}
                  >
                    Close
                  </button>
                </div>
              </div>

              <div className="showroom-modal-body">
                <Product3DCanvas
                  modelType={product.slug}
                  hotspots={product.hotspots}
                  isFullscreen
                  onToggleFullscreen={() => setIsFullscreen(false)}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

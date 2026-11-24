"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { RevealSection } from "@/components/motion/MotionPrimitives";
import { BIOLUCE_PRODUCTS, type ProductModelType } from "@/data/products";

const Product3DCanvas = dynamic(
  () => import("@/components/showroom/Product3DCanvas").then((mod) => mod.Product3DCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="viewer3d-loading" style={{ minHeight: 420 }}>
        <p className="t-label text-navy">Loading 3D Showroom...</p>
        <p className="t-caption text-slate">Preparing interactive 3D equipment stage</p>
      </div>
    ),
  }
);

function ShowroomQuerySync({ onSelect }: { onSelect: (slug: ProductModelType) => void }) {
  const searchParams = useSearchParams();
  const slug = searchParams.get("product");
  useEffect(() => {
    if (slug && BIOLUCE_PRODUCTS.some((p) => p.slug === slug)) {
      onSelect(slug as ProductModelType);
    }
  }, [slug, onSelect]);
  return null;
}

export function ShowroomClient() {
  const [selectedSlug, setSelectedSlug] = useState<ProductModelType>("chemistry-analyzer");
  const [isFullscreen, setIsFullscreen] = useState(false);

  const selectedProduct =
    BIOLUCE_PRODUCTS.find((p) => p.slug === selectedSlug) || BIOLUCE_PRODUCTS[0];

  useEffect(() => {
    if (!isFullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [isFullscreen]);

  return (
    <>
      <Suspense fallback={null}>
        <ShowroomQuerySync onSelect={setSelectedSlug} />
      </Suspense>

      {/* Hero */}
      <RevealSection className="section-band bg-mist py-72" dataName="3D Showroom hero">
        <div className="section-inner stack-20">
          <p className="t-label text-slate">INTERACTIVE 3D SHOWROOM</p>
          <h1 className="t-display text-navy">Explore laboratory equipment in 3D</h1>
          <p className="t-body-lg text-slate" style={{ maxWidth: 820 }}>
            Inspect representative 3D placeholder models from every angle on desktop, tablet, or
            mobile. Select any instrument below to rotate, zoom, or view full product specifications.
          </p>
        </div>
      </RevealSection>

      {/* Interactive Showroom Workspace */}
      <RevealSection className="section-band bg-white py-72" dataName="3D Showroom studio">
        <div className="section-inner showroom-layout">
          {/* Product Selector Rail (vertical on desktop, horizontal swipeable strip on mobile/tablet) */}
          <aside className="showroom-rail" aria-label="Select equipment for 3D preview">
            <p className="t-label text-slate showroom-rail-title">EQUIPMENT PLACEHOLDERS (6)</p>
            <div className="showroom-rail-list">
              {BIOLUCE_PRODUCTS.map((item) => {
                const isActive = item.slug === selectedProduct.slug;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => setSelectedSlug(item.slug)}
                    aria-pressed={isActive}
                    className={`showroom-rail-item ${isActive ? "showroom-rail-item-active" : ""}`}
                  >
                    <span className="t-caption" style={{ opacity: isActive ? 0.85 : 0.7 }}>
                      {item.id} &bull; {item.subcategory}
                    </span>
                    <span className="t-label" style={{ fontWeight: 600 }}>
                      {item.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Main 3D Stage + Active Product Summary */}
          <div className="stack-24" style={{ minWidth: 0 }}>
            <Product3DCanvas
              modelType={selectedProduct.slug}
              hotspots={selectedProduct.hotspots}
              height="clamp(360px, 56vw, 540px)"
              onToggleFullscreen={() => setIsFullscreen(true)}
            />

            <div className="card card-r24 card-mist showroom-summary-bar">
              <div className="stack-8" style={{ minWidth: 0 }}>
                <p className="t-label text-slate">{selectedProduct.subcategory.toUpperCase()}</p>
                <h2 className="t-h2 text-navy">{selectedProduct.title}</h2>
                <p className="t-body text-slate">{selectedProduct.heroDescription}</p>
              </div>
              <div className="row-wrap-12" style={{ flexShrink: 0 }}>
                <Link
                  href={`/catalogue/${selectedProduct.slug}`}
                  className="btn btn-primary"
                >
                  View product details
                </Link>
                <Link
                  href={`/contact?product=${encodeURIComponent(selectedProduct.title)}`}
                  className="btn btn-outline"
                >
                  Request quotation
                </Link>
              </div>
            </div>
          </div>
        </div>
      </RevealSection>

      {/* Fullscreen Showroom Modal */}
      {isFullscreen && (
        <div
          className="showroom-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedProduct.title} Fullscreen 3D Showroom`}
        >
          <div className="showroom-modal-shell">
            <div className="showroom-modal-header">
              <div style={{ minWidth: 0 }}>
                <p className="t-caption text-slate">{selectedProduct.subcategory.toUpperCase()}</p>
                <h2 className="t-h2 text-navy" style={{ fontSize: "clamp(20px, 3vw, 28px)" }}>
                  {selectedProduct.title} &mdash; 3D Showroom
                </h2>
              </div>
              <div className="row-wrap-12">
                <Link
                  href={`/catalogue/${selectedProduct.slug}`}
                  className="btn btn-primary"
                  onClick={() => setIsFullscreen(false)}
                >
                  View product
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
                modelType={selectedProduct.slug}
                hotspots={selectedProduct.hotspots}
                isFullscreen
                onToggleFullscreen={() => setIsFullscreen(false)}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

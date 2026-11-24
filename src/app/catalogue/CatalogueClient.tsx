"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { RevealSection, StaggerGrid, StaggerItem } from "@/components/motion/MotionPrimitives";
import { CatalogueHeroDna, ProductVisualPlaceholder } from "@/components/BrandMarks";
import { BIOLUCE_PRODUCTS } from "@/data/products";

const FILTER_CHIPS = [
  "All products",
  "Instruments",
  "Reagents",
  "Rapid tests",
  "ELISA",
  "Consumables",
];

function CategoryParamSync({ onSync }: { onSync: (cat: string) => void }) {
  const searchParams = useSearchParams();
  const cat = searchParams.get("category");
  useEffect(() => {
    if (cat && FILTER_CHIPS.includes(cat)) {
      onSync(cat);
    }
  }, [cat, onSync]);
  return null;
}

export function CatalogueClient() {
  const [activeChip, setActiveChip] = useState<string>("All products");
  const [query, setQuery] = useState("");

  const filtered = BIOLUCE_PRODUCTS.filter((item) => {
    const matchesCategory =
      activeChip === "All products" || item.categoryTag === activeChip;
    const q = query.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.subcategory.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  return (
    <>
      <Suspense fallback={null}>
        <CategoryParamSync onSync={setActiveChip} />
      </Suspense>

      {/* Hero */}
      <RevealSection className="section-band bg-mist py-80" dataNodeId="35:3886" dataName="Hero">
        <div
          className="section-inner catalogue-hero-row"
        >
          <div className="stack-24" style={{ flex: "1 1 auto", alignItems: "flex-start" }}>
            <p className="t-label text-slate">PRODUCTS &amp; SUPPORT / CATALOGUE</p>
            <h1 className="t-display text-navy">Equipment catalogue</h1>
            <p className="t-body-lg text-slate">
              Browse categories and explore product placeholders in 2D or interactive 3D.
            </p>
            <Link href="/showroom" className="btn btn-primary">
              Open 3D Showroom
            </Link>
          </div>
          <CatalogueHeroDna />
        </div>
      </RevealSection>

      {/* Category Filters */}
      <RevealSection
        className="section-band bg-white py-72"
        dataNodeId="35:3893"
        dataName="Category filters"
      >
        <div className="section-inner stack-40">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search product placeholders"
            aria-label="Search product placeholders"
            className="search-input"
          />
          <div className="row-wrap-12">
            {FILTER_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setActiveChip(chip)}
                aria-pressed={activeChip === chip}
                className={`chip ${activeChip === chip ? "chip-active" : ""}`}
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* Equipment Catalogue Grid */}
      <RevealSection
        className="section-band bg-mist py-80"
        dataNodeId="35:3909"
        dataName="Equipment catalogue grid"
      >
        <div className="section-inner stack-40">
          <div className="stack-16">
            <p className="t-label text-slate">CATALOGUE PLACEHOLDERS</p>
            <h2 className="t-h1 text-navy">Browse laboratory equipment</h2>
            <p className="t-body-lg text-slate">
              Products, models, specifications and availability are placeholders and require
              confirmation.
            </p>
          </div>
          {filtered.length > 0 ? (
            <StaggerGrid className="grid-3">
              {filtered.map((item) => (
                <StaggerItem key={item.id} interactive>
                  <div className="card card-r20 catalogue-product-card">
                    <Link href={`/catalogue/${item.slug}`} style={{ width: "100%" }}>
                      <ProductVisualPlaceholder variant="card" surface="mist" />
                    </Link>
                    <p className="t-label text-slate" style={{ minHeight: 32 }}>
                      {item.subcategory}
                    </p>
                    <Link href={`/catalogue/${item.slug}`}>
                      <h3 className="t-h2 text-navy" style={{ minHeight: 72 }}>
                        {item.title}
                      </h3>
                    </Link>
                    <p className="t-body text-slate">{item.shortDescription}</p>
                    <div className="catalogue-card-actions">
                      <Link href={`/catalogue/${item.slug}`} className="arrow-cta text-navy">
                        View product &rarr;
                      </Link>
                      <Link
                        href={`/catalogue/${item.slug}?view=3d`}
                        className="viewer3d-card-pill t-caption"
                      >
                        3D View
                      </Link>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          ) : (
            <div className="card card-r24" style={{ padding: 40, alignItems: "flex-start" }}>
              <p className="t-label text-slate">NO MATCHING PLACEHOLDERS</p>
              <h3 className="t-h2 text-navy">No placeholders match this filter yet</h3>
              <p className="t-body text-slate">
                Approved reagent, test kit and consumable entries will be added. Reset filters or
                contact Bioluce for product enquiries.
              </p>
              <div className="row-wrap-12">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    setActiveChip("All products");
                    setQuery("");
                  }}
                >
                  Reset filters
                </button>
                <Link href="/contact" className="btn btn-primary">
                  Talk to Bioluce
                </Link>
              </div>
            </div>
          )}
        </div>
      </RevealSection>
    </>
  );
}

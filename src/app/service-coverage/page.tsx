"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  PageTransition,
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";
import { ClosingEnquiry } from "@/components/SiteChrome";

const REGION_CHIPS = [
  "All regions",
  "Region placeholder 01",
  "Region placeholder 02",
  "Region placeholder 03",
];

const LOCATIONS = Array.from({ length: 13 }, (_, idx) => {
  const num = String(idx + 1).padStart(2, "0");
  const regionIndex = (idx % 3) + 1;
  return {
    id: num,
    title: `Service location ${num}`,
    regionGroup: `Region placeholder 0${regionIndex}`,
  };
});

export default function ServiceCoveragePage() {
  const [activeRegion, setActiveRegion] = useState("All regions");

  const filtered = LOCATIONS.filter(
    (loc) => activeRegion === "All regions" || loc.regionGroup === activeRegion
  );

  return (
    <PageTransition>
      <div data-node-id="35:4650" data-name="13 · Service coverage — Bioluce website">
        {/* Hero */}
        <RevealSection className="section-band bg-mist py-80" dataNodeId="35:4652" dataName="Hero">
          <div className="section-inner stack-24">
            <p className="t-label text-slate">BIOLUCE SUPPORT</p>
            <h1 className="t-display text-navy">Service coverage</h1>
            <p className="t-body-lg text-slate" style={{ maxWidth: 860 }}>
              Service locations and regional support details will be added here.
            </p>
          </div>
        </RevealSection>

        {/* Region Filters */}
        <RevealSection
          className="section-band bg-white py-72"
          dataNodeId="35:4657"
          dataName="Region filters"
        >
          <div className="section-inner stack-40">
            <p className="t-label text-slate">FILTER BY REGION</p>
            <div className="row-wrap-12">
              {REGION_CHIPS.map((region) => (
                <button
                  key={region}
                  type="button"
                  onClick={() => setActiveRegion(region)}
                  aria-pressed={activeRegion === region}
                  className={`chip ${activeRegion === region ? "chip-active" : ""}`}
                >
                  {region}
                </button>
              ))}
            </div>
          </div>
        </RevealSection>

        {/* Office Directory */}
        <RevealSection
          className="section-band bg-mist py-80"
          dataNodeId="35:4668"
          dataName="Office directory"
        >
          <div className="section-inner stack-40">
            <div className="stack-16">
              <p className="t-label text-slate">REGIONAL INFORMATION</p>
              <h2 className="t-h1 text-navy">Service location directory</h2>
            </div>

            <StaggerGrid className="grid-3" dataNodeId="35:4672">
              {filtered.map((loc) => (
                <StaggerItem key={loc.id} interactive>
                  <Link
                    href={`/contact?interest=${encodeURIComponent(loc.title)}`}
                    className="card card-r24-p24"
                    style={{ gap: 12 }}
                  >
                    <p className="t-label text-slate">PLACEHOLDER</p>
                    <h3 className="t-h2 text-navy">{loc.title}</h3>
                    <p className="t-label text-slate">Region to be confirmed</p>
                    <p className="t-body text-slate">
                      Address and support details to be provided.
                    </p>
                    <span className="arrow-cta text-navy">View location &rarr;</span>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGrid>

            <p className="t-body text-slate">
              Coverage and location information require confirmation.
            </p>
          </div>
        </RevealSection>

        <ClosingEnquiry />
      </div>
    </PageTransition>
  );
}

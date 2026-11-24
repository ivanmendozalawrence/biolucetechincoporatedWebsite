import React from "react";
import Link from "next/link";
import {
  PageTransition,
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";
import { DnaVisualPlaceholder } from "@/components/BrandMarks";
import { ClosingEnquiry } from "@/components/SiteChrome";
import { PartnerPlaceholderBand } from "@/components/PageSections";

const SECTORS = [
  {
    num: "01",
    title: "Hospital laboratories",
    description: "Sector requirements and product details to be provided.",
    cta: "Explore sector  →",
    href: "/sectors/hospital-laboratories",
  },
  {
    num: "02",
    title: "Diagnostic centers",
    description: "Sector requirements and product details to be provided.",
    cta: "Explore sector  →",
    href: "/sectors/hospital-laboratories",
  },
  {
    num: "03",
    title: "Clinics & healthcare facilities",
    description: "Sector requirements and product details to be provided.",
    cta: "Explore sector  →",
    href: "/sectors/hospital-laboratories",
  },
  {
    num: "04",
    title: "Research laboratories",
    description: "Sector requirements and product details to be provided.",
    cta: "Explore sector  →",
    href: "/sectors/hospital-laboratories",
  },
  {
    num: "05",
    title: "Medical distributors",
    description: "Sector requirements and product details to be provided.",
    cta: "Explore sector  →",
    href: "/contact",
  },
  {
    num: "06",
    title: "Not sure where to start?",
    description: "Sector requirements and product details to be provided.",
    cta: "Request a quote  →",
    href: "/contact",
  },
];

export default function HealthcareSectorsPage() {
  return (
    <PageTransition>
      <div data-node-id="35:3597" data-name="04 · Healthcare sectors — Bioluce website">
        {/* Hero */}
        <RevealSection className="section-band bg-mist py-80" dataNodeId="35:3599" dataName="Hero">
          <div className="section-inner split-64">
            <div className="stack-24">
              <p className="t-label text-slate">HEALTHCARE SECTORS</p>
              <h1 className="t-display text-navy">Equipment for every healthcare setting</h1>
              <p className="t-body-lg text-slate">
                Explore product categories by healthcare setting and share your requirements with
                Bioluce.
              </p>
              <div className="row-wrap-12">
                <Link href="/contact" className="btn btn-primary">
                  Talk to Bioluce
                </Link>
                <Link href="/products" className="btn btn-outline">
                  View products
                </Link>
              </div>
            </div>
            <DnaVisualPlaceholder
              label="Healthcare setting image placeholder"
              height={450}
              backdropSize={240}
              topOffsetPx={-20}
            />
          </div>
        </RevealSection>

        {/* Partner Placeholders */}
        <PartnerPlaceholderBand
          eyebrow="PARTNER PLACEHOLDERS"
          footnote="Approved partner logos to be provided."
          dataNodeId="35:3614"
        />

        {/* Healthcare Sector Directory */}
        <RevealSection
          className="section-band bg-mist py-80"
          dataNodeId="35:3626"
          dataName="Healthcare sector directory"
        >
          <div className="section-inner stack-40">
            <div className="stack-16">
              <p className="t-label text-slate">HEALTHCARE SETTINGS</p>
              <h2 className="t-h1 text-navy">Explore healthcare sectors</h2>
              <p className="t-body-lg text-slate">
                Choose a setting to begin your enquiry. Sector details to be provided.
              </p>
            </div>
            <StaggerGrid className="grid-2">
              {SECTORS.map((sec) => (
                <StaggerItem key={sec.num} interactive>
                  <Link href={sec.href} className="card card-r24">
                    <p className="t-label text-slate">{sec.num}</p>
                    <h3 className="t-h2 text-navy" style={{ minHeight: 72 }}>
                      {sec.title}
                    </h3>
                    <p className="t-body text-slate">{sec.description}</p>
                    <span className="arrow-cta text-navy">{sec.cta}</span>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </RevealSection>

        <ClosingEnquiry />
      </div>
    </PageTransition>
  );
}

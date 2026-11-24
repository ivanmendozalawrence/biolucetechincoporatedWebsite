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
import { CopyArticleLinkButton, NewsletterForm } from "@/components/InteractiveBlocks";

const TOC_LINKS = [
  { label: "Lab requirements", href: "#lab-requirements" },
  { label: "Testing workflow", href: "#testing-workflow" },
  { label: "Equipment selection", href: "#equipment-selection" },
  { label: "Product comparison", href: "#product-comparison" },
  { label: "Training & maintenance", href: "#training-maintenance" },
  { label: "Getting started", href: "#getting-started" },
];

const CONSIDERATIONS = [
  "Selection consideration 01",
  "Selection consideration 02",
  "Selection consideration 03",
  "Selection consideration 04",
];

const RELATED_RESOURCES = [
  {
    categoryLabel: "Laboratory practice",
    title: "Resource placeholder 02",
    cta: "Read resource  →",
  },
  {
    categoryLabel: "Product training webinar",
    title: "Resource placeholder 03",
    cta: "Watch webinar  →",
  },
  {
    categoryLabel: "Laboratory practice",
    title: "Resource placeholder 04",
    cta: "Read resource  →",
  },
];

export default function LaboratoryEquipmentGuidePage() {
  return (
    <PageTransition>
      <div data-node-id="35:4229" data-name="09 · Laboratory equipment guide — Bioluce website">
        {/* Hero */}
        <RevealSection className="section-band bg-white py-80" dataNodeId="35:4231" dataName="Hero">
          <div className="section-inner stack-32">
            <div className="stack-24" style={{ maxWidth: 1000 }}>
              <p className="t-label text-slate">LABORATORY EQUIPMENT / ARTICLE</p>
              <h1 className="t-display text-navy">A guide to laboratory equipment selection</h1>
              <p className="t-label text-slate">
                Publication date to be provided &bull; Author information to be added
              </p>
            </div>
            <DnaVisualPlaceholder
              label="Resource image placeholder"
              height={480}
              backdropSize={240}
              topOffsetPx={-20}
            />
          </div>
        </RevealSection>

        {/* Article Body */}
        <RevealSection
          className="section-band bg-white py-80"
          dataNodeId="35:4240"
          dataName="Article body"
        >
          <div className="section-inner article-layout">
            {/* Sidebar */}
            <aside className="stack-40" data-node-id="35:4242">
              <div className="stack-20">
                <h2 className="t-h2 text-navy">On this page</h2>
                {TOC_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className="t-label text-slate"
                    style={{ transition: "color 0.2s ease" }}
                  >
                    {item.label}
                  </a>
                ))}
              </div>

              <div className="bg-mist stack-16" style={{ padding: 24, borderRadius: 24 }}>
                <h3 className="t-h2 text-navy">Stay informed</h3>
                <NewsletterForm variant="sidebar" />
              </div>

              <div className="stack-12" style={{ alignItems: "flex-start" }}>
                <p className="t-caption text-slate">SHARE THIS ARTICLE</p>
                <CopyArticleLinkButton />
              </div>
            </aside>

            {/* Content */}
            <article className="stack-40" data-node-id="35:4262">
              <div className="bg-mist stack-16" style={{ padding: 32, borderRadius: 24 }}>
                <h2 className="t-h2 text-navy">Key takeaways</h2>
                <p className="t-label text-navy">Article content placeholder</p>
                <p className="t-body text-slate">Approved points to be added.</p>
              </div>

              <div id="lab-requirements" className="stack-16">
                <h2 className="t-h2 text-navy">Understanding laboratory requirements</h2>
                <p className="t-body text-slate">
                  Approved guidance on laboratory requirements will be added here.
                </p>
              </div>

              <div id="testing-workflow" className="stack-16">
                <h2 className="t-h2 text-navy">Planning your testing workflow</h2>
                <p className="t-body text-slate">
                  Approved guidance on testing workflow will be added here.
                </p>
              </div>

              <div id="equipment-selection" className="stack-16">
                <h2 className="t-h2 text-navy">Four equipment selection considerations</h2>
                <div className="stack-16">
                  {CONSIDERATIONS.map((c) => (
                    <div key={c} style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                      <span className="t-body text-slate">&bull;</span>
                      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                        <p className="t-body text-navy">{c}</p>
                        <p className="t-body text-slate">Details to be provided</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div id="product-comparison" className="stack-16">
                <h2 className="t-h2 text-navy">Comparing instruments and product categories</h2>
                <p className="t-body text-slate">
                  Approved instrument and product category comparison content will be added here.
                </p>
              </div>

              <div id="training-maintenance" className="stack-16">
                <h2 className="t-h2 text-navy">Installation, training &amp; maintenance</h2>
                <p className="t-body text-slate">
                  Approved installation, training and maintenance guidance will be added here.
                </p>
              </div>

              <div id="getting-started" className="stack-16">
                <h2 className="t-h2 text-navy">What to do first</h2>
                <p className="t-body text-slate">
                  Approved getting-started guidance will be added here.
                </p>
              </div>

              <div className="stack-16" style={{ alignItems: "flex-start" }}>
                <h2 className="t-h2 text-navy">Next step</h2>
                <p className="t-body text-slate">
                  Approved next-step guidance will be added here.
                </p>
                <Link href="/contact" className="btn btn-primary">
                  Contact our team
                </Link>
              </div>
            </article>
          </div>
        </RevealSection>

        {/* Written By */}
        <RevealSection
          className="section-band bg-mist py-72"
          dataNodeId="35:4310"
          dataName="Written by"
        >
          <div className="section-inner">
            <div className="bg-white stack-16" style={{ padding: 40, borderRadius: 24 }}>
              <p className="t-label text-slate">WRITTEN BY</p>
              <h2 className="t-h2 text-navy">Author information to be added</h2>
              <p className="t-body text-slate">Name, role and biography to be provided.</p>
            </div>
          </div>
        </RevealSection>

        {/* Related Products */}
        <RevealSection
          className="section-band bg-white py-80"
          dataNodeId="35:4315"
          dataName="Laboratory product information"
        >
          <div className="section-inner stack-40">
            <h2 className="t-h1 text-navy">Related products</h2>
            <StaggerGrid className="grid-2">
              <StaggerItem interactive>
                <Link href="/catalogue?category=Instruments" className="card card-r24-p24" style={{ gap: 24 }}>
                  <DnaVisualPlaceholder
                    label="Product image placeholder"
                    height={280}
                    backdropSize={240}
                    topOffsetPx={-20}
                  />
                  <h3 className="t-h2 text-navy">Laboratory instruments</h3>
                  <p className="t-body text-slate">Product category details to be provided.</p>
                  <span className="arrow-cta text-navy">Explore products &rarr;</span>
                </Link>
              </StaggerItem>
              <StaggerItem interactive>
                <Link href="/products/clinical-chemistry" className="card card-r24-p24" style={{ gap: 24 }}>
                  <DnaVisualPlaceholder
                    label="Product image placeholder"
                    height={280}
                    backdropSize={240}
                    topOffsetPx={-20}
                  />
                  <h3 className="t-h2 text-navy">Clinical chemistry</h3>
                  <p className="t-body text-slate">Product category details to be provided.</p>
                  <span className="arrow-cta text-navy">Explore products &rarr;</span>
                </Link>
              </StaggerItem>
            </StaggerGrid>
          </div>
        </RevealSection>

        {/* Related Resources */}
        <RevealSection
          className="section-band bg-white py-80"
          dataNodeId="35:4335"
          dataName="Related resources"
        >
          <div className="section-inner stack-40">
            <h2 className="t-h1 text-navy">Related resources</h2>
            <StaggerGrid className="grid-3">
              {RELATED_RESOURCES.map((res) => (
                <StaggerItem key={res.title} interactive>
                  <Link href="/resources" className="stack-20" style={{ height: "100%" }}>
                    <DnaVisualPlaceholder
                      label="Resource image placeholder"
                      height={240}
                      backdropSize={200}
                      topOffsetPx={-20}
                    />
                    <p className="t-label text-slate">{res.categoryLabel}</p>
                    <div style={{ minHeight: 72 }}>
                      <h3 className="t-h2 text-navy">{res.title}</h3>
                    </div>
                    <p className="t-body text-slate">Resource details to be added.</p>
                    <p className="t-caption text-slate">[Publication date]</p>
                    <span className="arrow-cta text-navy">{res.cta}</span>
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

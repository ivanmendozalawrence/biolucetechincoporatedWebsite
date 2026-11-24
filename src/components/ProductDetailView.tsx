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
import { ProductMediaShowcase } from "@/components/showroom/ProductMediaShowcase";
import type { BioluceProduct } from "@/data/products";

const RELATED_CATEGORIES = [
  {
    title: "Laboratory instruments",
    description: "Category information to be provided.",
    cta: "Explore category  →",
    href: "/catalogue?category=Instruments",
  },
  {
    title: "Clinical chemistry",
    description: "Category information to be provided.",
    cta: "Explore category  →",
    href: "/products/clinical-chemistry",
  },
  {
    title: "Product consultation",
    description: "Consultation details to be provided.",
    cta: "Explore consultation  →",
    href: "/contact",
  },
];

export function ProductDetailView({ product }: { product: BioluceProduct }) {
  return (
    <PageTransition>
      <div data-node-id="35:3973" data-name={`Product detail — ${product.title}`}>
        {/* Hero with Product Info + Interactive Photo Gallery & 3D Showroom Switcher */}
        <RevealSection className="section-band bg-mist py-80" dataNodeId="35:3975" dataName="Hero">
          <div className="section-inner split-64">
            <div className="stack-24">
              <p className="t-label text-slate">{product.eyebrow}</p>
              <h1 className="t-display text-navy">{product.title}</h1>
              <p className="t-body-lg text-slate">{product.heroDescription}</p>
              <div className="row-wrap-12">
                <Link
                  href={`/contact?product=${encodeURIComponent(product.title)}`}
                  className="btn btn-primary"
                >
                  Request quotation
                </Link>
                <Link href="/catalogue" className="btn btn-outline">
                  Back to catalogue
                </Link>
                <Link href={`/showroom?product=${product.slug}`} className="btn btn-outline">
                  Open 3D showroom
                </Link>
              </div>
            </div>
            <ProductMediaShowcase product={product} />
          </div>
        </RevealSection>

        {/* Product Overview */}
        <RevealSection
          className="section-band bg-white py-80"
          dataNodeId="35:3990"
          dataName="Product overview"
        >
          <div className="section-inner">
            <StaggerGrid className="grid-3">
              <StaggerItem>
                <div className="card">
                  <h2 className="t-h2 text-navy">Product category</h2>
                  <p className="t-body text-slate" style={{ minHeight: 48 }}>
                    {product.categoryDisplay}
                  </p>
                </div>
              </StaggerItem>
              <StaggerItem>
                <div className="card">
                  <h2 className="t-h2 text-navy">Product overview</h2>
                  <p className="t-body text-slate" style={{ minHeight: 48 }}>
                    {product.overviewNote}
                  </p>
                </div>
              </StaggerItem>
              <StaggerItem>
                <div className="card">
                  <h2 className="t-h2 text-navy">Related categories</h2>
                  <p className="t-body text-slate" style={{ minHeight: 48 }}>
                    {product.relatedNote}
                  </p>
                </div>
              </StaggerItem>
            </StaggerGrid>
          </div>
        </RevealSection>

        {/* Applications */}
        <RevealSection
          className="section-band bg-mist py-80"
          dataNodeId="35:4002"
          dataName="Applications"
        >
          <div className="section-inner stack-40">
            <div className="stack-16">
              <p className="t-label text-slate">APPLICATIONS PLACEHOLDER</p>
              <h2 className="t-h1 text-navy">Applications</h2>
              <p className="t-body-lg text-slate">
                Approved application information to be provided.
              </p>
            </div>
            <div
              className="bg-white split-64-start"
              style={{ borderRadius: 24, padding: 32 }}
              data-node-id="35:4007"
            >
              <div className="stack-12">
                <p className="t-label text-slate">PRODUCT INFORMATION PENDING</p>
                <h3 className="t-h2 text-navy">Intended applications to be confirmed</h3>
              </div>
              <div className="stack-12">
                <p className="t-body-lg text-slate">
                  Application details, intended use and suitability require approved product
                  information.
                </p>
                <p className="t-body text-slate">
                  No application claims are shown in this placeholder.
                </p>
              </div>
            </div>
          </div>
        </RevealSection>

        {/* Features & Workflow */}
        <RevealSection
          className="section-band bg-white py-80"
          dataNodeId="35:4014"
          dataName="Features & workflow"
        >
          <div className="section-inner split-64">
            <DnaVisualPlaceholder
              label="Workflow image placeholder"
              height={468}
              backdropSize={240}
              topOffsetPx={-20}
            />
            <div className="stack-28">
              <p className="t-label text-slate">FEATURE INFORMATION PENDING</p>
              <h2 className="t-h1 text-navy">Features &amp; workflow</h2>
              <div className="stack-8">
                <h3 className="t-h2 text-navy">Key details to be provided</h3>
                <p className="t-body text-slate">Approved feature descriptions to be provided.</p>
              </div>
              <div className="stack-8">
                <h3 className="t-h2 text-navy">Workflow details to be provided</h3>
                <p className="t-body text-slate">
                  Operation, setup and workflow information require confirmation.
                </p>
              </div>
            </div>
          </div>
        </RevealSection>

        {/* Specifications */}
        <RevealSection
          className="section-band bg-mist py-80"
          dataNodeId="35:4029"
          dataName="Specifications"
        >
          <div className="section-inner stack-40">
            <div className="stack-16">
              <p className="t-label text-slate">TECHNICAL INFORMATION PLACEHOLDER</p>
              <h2 className="t-h1 text-navy">Specifications</h2>
              <p className="t-body-lg text-slate">
                All values require approved product information.
              </p>
            </div>
            <div className="spec-table" data-node-id="35:4034">
              {product.specs.map((row) => (
                <div key={row.label} className="spec-row">
                  <p className="t-label text-navy">{row.label}</p>
                  <p className="t-body text-slate">{row.value}</p>
                </div>
              ))}
            </div>
          </div>
        </RevealSection>

        {/* At a Glance */}
        <RevealSection
          className="section-band bg-navy py-72"
          dataNodeId="35:4053"
          dataName="At a glance"
        >
          <div className="section-inner stack-40">
            <h2 className="t-h1 text-white">At a glance</h2>
            <StaggerGrid className="grid-3">
              {product.glanceMetrics.map((m) => (
                <StaggerItem key={m.title}>
                  <div className="card card-borderless" style={{ gap: 16 }}>
                    <p className="t-display text-navy">&mdash;</p>
                    <h3 className="t-h2 text-navy">{m.title}</h3>
                    <p className="t-body text-slate">{m.value}</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
            <p className="t-body text-white">Specifications require approved product information.</p>
          </div>
        </RevealSection>

        {/* Related Categories */}
        <RevealSection
          className="section-band bg-white py-80"
          dataNodeId="35:4069"
          dataName="Laboratory product information"
        >
          <div className="section-inner stack-40">
            <div className="stack-16">
              <p className="t-label text-slate">EXPLORE MORE</p>
              <h2 className="t-h1 text-navy">Related categories</h2>
            </div>
            <StaggerGrid className="grid-3">
              {RELATED_CATEGORIES.map((cat) => (
                <StaggerItem key={cat.title} interactive>
                  <Link href={cat.href} className="card card-mist">
                    <h3 className="t-h2 text-navy" style={{ minHeight: 72 }}>
                      {cat.title}
                    </h3>
                    <p className="t-body text-slate" style={{ minHeight: 48 }}>
                      {cat.description}
                    </p>
                    <span className="arrow-cta text-navy">{cat.cta}</span>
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

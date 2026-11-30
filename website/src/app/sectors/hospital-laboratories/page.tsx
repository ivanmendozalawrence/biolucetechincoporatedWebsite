import React from "react";
import Link from "next/link";
import {
  PageTransition,
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";
import { ProductVisualPlaceholder, DnaVisualPlaceholder } from "@/components/BrandMarks";
import { ClosingEnquiry } from "@/components/SiteChrome";
import { PartnerPlaceholderBand, CustomerStoriesBand } from "@/components/PageSections";
import { InlineEnquiryForm, NeedsChipSelector } from "@/components/InteractiveBlocks";

const REQUIREMENTS = [
  {
    num: "01",
    title: "Equipment selection",
    description: "Equipment selection details to be provided.",
  },
  {
    num: "02",
    title: "Reagent supply",
    description: "Reagent supply details to be provided.",
  },
  {
    num: "03",
    title: "Equipment maintenance",
    description: "Equipment maintenance details to be provided.",
  },
];

const HOSPITAL_PRODUCTS = [
  {
    title: "Clinical chemistry",
    cta: "Explore category  →",
    href: "/products/clinical-chemistry",
  },
  {
    title: "Laboratory instruments",
    cta: "Explore category  →",
    href: "/catalogue?category=Instruments",
  },
  {
    title: "Rapid test kits",
    cta: "Explore category  →",
    href: "/catalogue?category=Rapid%20tests",
  },
  {
    title: "Serology reagents",
    cta: "Explore category  →",
    href: "/catalogue?category=Reagents",
  },
  {
    title: "ELISA test kits",
    cta: "Explore category  →",
    href: "/catalogue?category=ELISA",
  },
  {
    title: "Product consultation",
    cta: "Explore consultation  →",
    href: "/contact",
  },
];

const OUTCOMES = [
  {
    num: "01",
    title: "Product documentation",
    description: "Product documentation details to be provided.",
  },
  {
    num: "02",
    title: "Workflow planning",
    description: "Workflow planning details to be provided.",
  },
  {
    num: "03",
    title: "Installation support",
    description: "Installation support details to be provided.",
  },
  {
    num: "04",
    title: "User training",
    description: "User training details to be provided.",
  },
];

const STARTING_POINTS = [
  { num: "01", title: "New laboratory setup" },
  { num: "02", title: "Equipment upgrade" },
  { num: "03", title: "Reagents & consumables" },
];

export default function HospitalLaboratoriesPage() {
  return (
    <PageTransition>
      <div data-node-id="35:3667" data-name="05 · Hospital laboratories — Bioluce website">
        {/* Hero */}
        <RevealSection className="section-band bg-mist py-80" dataNodeId="35:3669" dataName="Hero">
          <div className="section-inner split-64">
            <div className="stack-24">
              <p className="t-label text-slate">HOSPITAL LABORATORIES</p>
              <h1 className="t-display text-navy">Medical equipment for hospital laboratories</h1>
              <p className="t-body-lg text-slate">
                Explore laboratory equipment categories and share your hospital laboratory
                requirements with Bioluce. Product and service details to be provided.
              </p>
              <div>
                <Link href="#enquiry" className="btn btn-primary">
                  Talk to Bioluce
                </Link>
              </div>
            </div>
            <DnaVisualPlaceholder
              label="Hospital laboratory image placeholder"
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
          dataNodeId="35:3682"
        />

        {/* Plan Your Hospital Laboratory */}
        <RevealSection
          className="section-band bg-mist py-80"
          dataNodeId="35:3694"
          dataName="Laboratory requirements"
        >
          <div className="section-inner stack-40">
            <div className="stack-16">
              <p className="t-label text-slate">LABORATORY REQUIREMENTS</p>
              <h2 className="t-h1 text-navy">Plan your hospital laboratory</h2>
              <p className="t-body-lg text-slate">
                Share your priorities with Bioluce. Laboratory requirements and support details to
                be provided.
              </p>
            </div>
            <StaggerGrid className="grid-3">
              {REQUIREMENTS.map((req) => (
                <StaggerItem key={req.num}>
                  <div className="card card-r24">
                    <p className="t-label text-slate">{req.num}</p>
                    <h3 className="t-h2 text-navy" style={{ minHeight: 72 }}>
                      {req.title}
                    </h3>
                    <p className="t-body text-slate" style={{ minHeight: 48 }}>
                      {req.description}
                    </p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </RevealSection>

        {/* Product Categories */}
        <RevealSection
          className="section-band bg-white py-80"
          dataNodeId="35:3713"
          dataName="Laboratory product information"
        >
          <div className="section-inner stack-40">
            <div className="stack-16">
              <p className="t-label text-slate">PRODUCT CATEGORIES</p>
              <h2 className="t-h1 text-navy">Our products</h2>
              <p className="t-body-lg text-slate">
                Explore category labels. Product availability and specifications to be confirmed.
              </p>
            </div>
            <StaggerGrid className="grid-3">
              {HOSPITAL_PRODUCTS.map((item) => (
                <StaggerItem key={item.title} interactive>
                  <Link href={item.href} className="card card-r24 card-mist">
                    <h3 className="t-h2 text-navy" style={{ minHeight: 72 }}>
                      {item.title}
                    </h3>
                    <p className="t-body text-slate">Product category details to be provided.</p>
                    <span className="arrow-cta text-navy">{item.cta}</span>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </RevealSection>

        {/* Customer Stories */}
        <CustomerStoriesBand dataNodeId="35:3745" />

        {/* Outcomes / Laboratory Support */}
        <RevealSection
          className="section-band bg-white py-80"
          dataNodeId="35:3756"
          dataName="Outcomes"
        >
          <div className="section-inner stack-40">
            <div className="stack-16">
              <p className="t-label text-slate">LABORATORY SUPPORT</p>
              <h2 className="t-h1 text-navy">Products &amp; laboratory support</h2>
            </div>
            <StaggerGrid className="grid-2">
              {OUTCOMES.map((out) => (
                <StaggerItem key={out.num}>
                  <div className="card card-r24 card-mist">
                    <p className="t-label text-slate">{out.num}</p>
                    <h3 className="t-h2 text-navy" style={{ minHeight: 72 }}>
                      {out.title}
                    </h3>
                    <p className="t-body text-slate">{out.description}</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </RevealSection>

        {/* Category Checklist */}
        <RevealSection
          className="section-band bg-mist py-80"
          dataNodeId="35:3779"
          dataName="Laboratory essentials"
        >
          <div className="section-inner split-64">
            <div className="stack-24">
              <p className="t-label text-slate">CATEGORY CHECKLIST</p>
              <h2 className="t-h1 text-navy">Hospital laboratory essentials</h2>
              <p className="t-body-lg text-navy">Clinical chemistry instruments</p>
              <p className="t-body-lg text-navy">Hematology equipment</p>
              <p className="t-body-lg text-navy">Rapid test kits</p>
              <p className="t-body-lg text-navy">Reagents &amp; quality control</p>
              <p className="t-body-lg text-navy">Training &amp; maintenance</p>
              <p className="t-body text-slate">Category and support details to be provided.</p>
            </div>
            <DnaVisualPlaceholder
              label="Laboratory essentials image placeholder"
              height={468}
              backdropSize={240}
              topOffsetPx={-20}
            />
          </div>
        </RevealSection>

        {/* Featured Equipment */}
        <RevealSection
          className="section-band bg-white py-80"
          dataNodeId="35:3799"
          dataName="Featured equipment"
        >
          <div className="section-inner stack-40">
            <div className="stack-16">
              <p className="t-label text-slate">EQUIPMENT PLACEHOLDER</p>
              <h2 className="t-h1 text-navy">Explore laboratory equipment</h2>
            </div>
            <div className="split-64">
              <ProductVisualPlaceholder variant="hero" surface="mist" />
              <div className="stack-24" style={{ alignItems: "flex-start" }}>
                <p className="t-label text-slate">Subcategory placeholder</p>
                <h3 className="t-h1 text-navy">Equipment placeholder 01</h3>
                <p className="t-body-lg text-slate">Specification to be confirmed</p>
                <p className="t-body text-slate">Product details to be provided.</p>
                <Link href="/catalogue/chemistry-analyzer" className="btn btn-primary">
                  View product
                </Link>
              </div>
            </div>
          </div>
        </RevealSection>

        {/* Starting Points */}
        <RevealSection
          className="section-band bg-mist py-80"
          dataNodeId="35:3815"
          dataName="Starting points"
        >
          <div className="section-inner stack-40">
            <div className="stack-16">
              <p className="t-label text-slate">STARTING POINTS</p>
              <h2 className="t-h1 text-navy">Where would you like to begin?</h2>
            </div>
            <StaggerGrid className="grid-3">
              {STARTING_POINTS.map((sp) => (
                <StaggerItem key={sp.num} interactive>
                  <Link href="#enquiry" className="card card-r24">
                    <p className="t-label text-slate">{sp.num}</p>
                    <h3 className="t-h2 text-navy" style={{ minHeight: 72 }}>
                      {sp.title}
                    </h3>
                    <p className="t-body text-slate">Enquiry details to be provided.</p>
                    <span className="arrow-cta text-navy">Talk to Bioluce &rarr;</span>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </RevealSection>

        {/* Why Bioluce */}
        <RevealSection
          className="section-band bg-white py-80"
          dataNodeId="35:3836"
          dataName="Why Bioluce?"
        >
          <div className="section-inner stack-40">
            <div className="stack-16">
              <p className="t-label text-slate">WHY BIOLUCE</p>
              <h2 className="t-h1 text-navy">Laboratory equipment</h2>
              <p className="t-body-lg text-slate">Product and service details to be provided.</p>
            </div>
            <NeedsChipSelector
              chips={["Product selection", "Technical support", "Installation", "After-sales service"]}
            />
          </div>
        </RevealSection>

        {/* Contact */}
        <RevealSection
          id="enquiry"
          className="section-band bg-mist py-80"
          dataNodeId="35:3850"
          dataName="Contact"
        >
          <div className="section-inner split-64-start">
            <div className="stack-24">
              <p className="t-label text-slate">CONTACT BIOLUCE</p>
              <h2 className="t-h1 text-navy">Let&apos;s talk</h2>
              <p className="t-body-lg text-slate">
                Share your laboratory requirements with Bioluce.
              </p>
              <p className="t-body text-slate">Enquiry handling details to be provided.</p>
            </div>
            <InlineEnquiryForm
              twoColumnNameEmail
              enquiryPlaceholder="Tell us about your requirements"
            />
          </div>
        </RevealSection>

        <ClosingEnquiry />
      </div>
    </PageTransition>
  );
}

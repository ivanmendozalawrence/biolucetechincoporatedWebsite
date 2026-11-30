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
import { NeedsChipSelector } from "@/components/InteractiveBlocks";
import { PartnerPlaceholderBand, CustomerStoriesBand } from "@/components/PageSections";

const METRICS = [
  { label: "Product categories", note: "To be provided" },
  { label: "Partner manufacturers", note: "To be provided" },
  { label: "Healthcare facilities", note: "To be provided" },
];

const APPROACH_CARDS = [
  {
    num: "01",
    title: "Product selection",
    description: "Product selection details to be provided.",
  },
  {
    num: "02",
    title: "Installation & training",
    description: "Installation and training details to be provided.",
  },
  {
    num: "03",
    title: "After-sales support",
    description: "After-sales support details to be provided.",
  },
];

const PRODUCT_RANGE_CARDS = [
  {
    num: "01",
    title: "Laboratory instruments",
    description: "Product details to be added.",
    cta: "Explore category  →",
    href: "/catalogue?category=Instruments",
    navy: false,
  },
  {
    num: "02",
    title: "Clinical chemistry",
    description: "Product details to be added.",
    cta: "Explore category  →",
    href: "/products/clinical-chemistry",
    navy: false,
  },
  {
    num: "03",
    title: "Rapid test kits",
    description: "Product details to be added.",
    cta: "Explore category  →",
    href: "/catalogue?category=Rapid%20tests",
    navy: false,
  },
  {
    num: "04",
    title: "ELISA test kits",
    description: "Product details to be added.",
    cta: "Explore category  →",
    href: "/catalogue?category=ELISA",
    navy: false,
  },
  {
    num: "05",
    title: "Serology reagents",
    description: "Product details to be added.",
    cta: "Explore category  →",
    href: "/catalogue?category=Reagents",
    navy: false,
  },
  {
    num: "06",
    title: "Not sure where to start?",
    description: "Tell us what your laboratory needs.",
    cta: "Talk to Bioluce  →",
    href: "/contact",
    navy: true,
  },
];

const FEATURED_EQUIPMENT = [
  {
    category: "Chemistry",
    title: "Equipment placeholder 01",
    description: "Product details to be added.",
    href: "/catalogue/chemistry-analyzer",
  },
  {
    category: "Hematology",
    title: "Equipment placeholder 02",
    description: "Product details to be added.",
    href: "/catalogue/hematology-analyzer",
  },
  {
    category: "ELISA",
    title: "Equipment placeholder 03",
    description: "Product details to be added.",
    href: "/catalogue/elisa-reader",
  },
];

const LATEST_RESOURCES = [
  {
    title: "A guide to laboratory equipment selection",
    description: "Resource details to be added.",
    href: "/resources/laboratory-equipment-guide",
  },
  {
    title: "Resource placeholder 02",
    description: "Resource details to be added.",
    href: "/resources",
  },
  {
    title: "Resource placeholder 03",
    description: "Resource details to be added.",
    href: "/resources",
  },
];

export default function HomePage() {
  return (
    <PageTransition>
      <div data-node-id="35:3087" data-name="01 · Home — Bioluce website">
        {/* Hero */}
        <RevealSection className="section-band bg-mist py-80" dataNodeId="35:3089" dataName="Hero">
          <div className="section-inner split-64" data-node-id="35:3090">
            <div className="stack-24" data-node-id="35:3091">
              <p className="t-label text-slate" data-node-id="35:3092">
                MEDICAL &amp; LABORATORY
              </p>
              <h1 className="t-display text-navy" data-node-id="35:3093">
                Medical supplies &amp; laboratory equipment
              </h1>
              <p className="t-body-lg text-slate" data-node-id="35:3094">
                Explore products for your laboratory and speak to Bioluce about your equipment,
                reagents and test kit requirements.
              </p>
              <div className="row-wrap-12" data-node-id="35:3095">
                <Link href="/products" className="btn btn-primary" data-node-id="35:3096">
                  Browse products
                </Link>
                <Link href="/contact" className="btn btn-outline" data-node-id="35:3098">
                  Talk to Bioluce
                </Link>
              </div>
            </div>
            <div data-node-id="35:3100">
              <ProductVisualPlaceholder variant="hero" surface="white" showBackdrop showEmblem />
            </div>
          </div>
        </RevealSection>

        {/* Partner Network */}
        <PartnerPlaceholderBand
          eyebrow="PARTNER NETWORK"
          footnote="Approved partner logos to be added"
          dataNodeId="35:3106"
        />

        {/* Business Challenge / Metrics */}
        <RevealSection
          className="section-band bg-mist py-80"
          dataNodeId="35:3118"
          dataName="Business challenge"
        >
          <div className="section-inner stack-40">
            <div className="stack-16" data-node-id="35:3119">
              <p className="t-label text-slate" data-node-id="35:3120">
                YOUR LABORATORY, YOUR REQUIREMENTS
              </p>
              <h2 className="t-h1 text-navy" data-node-id="35:3121">
                Equipment for your laboratory needs
              </h2>
              <p className="t-body-lg text-slate" data-node-id="35:3122">
                Start with the products and support your laboratory is looking for.
              </p>
            </div>
            <StaggerGrid className="grid-3" dataNodeId="35:3123">
              {METRICS.map((m) => (
                <StaggerItem key={m.label}>
                  <div className="card" style={{ gap: 12 }}>
                    <p className="t-display text-navy">&mdash;</p>
                    <p className="t-body-lg text-navy">{m.label}</p>
                    <p className="t-caption text-slate">{m.note}</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </RevealSection>

        {/* Problem / Approach */}
        <RevealSection
          className="section-band bg-white py-80"
          dataNodeId="35:3136"
          dataName="Problem / approach"
        >
          <div className="section-inner stack-40">
            <div className="stack-16" data-node-id="35:3137">
              <p className="t-label text-slate" data-node-id="35:3138">
                FROM SELECTION TO SUPPORT
              </p>
              <h2 className="t-h1 text-navy" data-node-id="35:3139">
                A considered approach to your laboratory
              </h2>
            </div>
            <StaggerGrid className="grid-3" dataNodeId="35:3140">
              {APPROACH_CARDS.map((card) => (
                <StaggerItem key={card.num}>
                  <div className="card card-mist" style={{ minHeight: 264 }}>
                    <p className="t-label text-slate">{card.num}</p>
                    <h3 className="t-h2 text-navy">{card.title}</h3>
                    <p className="t-body text-slate">{card.description}</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </RevealSection>

        {/* Laboratory Product Information */}
        <RevealSection
          className="section-band bg-mist py-80"
          dataNodeId="35:3154"
          dataName="Laboratory product information"
        >
          <div className="section-inner stack-40">
            <div className="stack-16" data-node-id="35:3155">
              <p className="t-label text-slate" data-node-id="35:3156">
                EXPLORE THE RANGE
              </p>
              <h2 className="t-h1 text-navy" data-node-id="35:3157">
                Laboratory products, organised around your needs
              </h2>
            </div>
            <StaggerGrid className="grid-3" dataNodeId="35:3158">
              {PRODUCT_RANGE_CARDS.map((card) => (
                <StaggerItem key={card.num} interactive>
                  <Link
                    href={card.href}
                    className={`card ${card.navy ? "card-navy" : ""}`}
                    style={{ minHeight: 272 }}
                  >
                    <p className={`t-label ${card.navy ? "text-white" : "text-slate"}`}>{card.num}</p>
                    <h3 className={`t-h2 ${card.navy ? "text-white" : "text-navy"}`}>{card.title}</h3>
                    <p className={`t-body ${card.navy ? "text-white" : "text-slate"}`}>
                      {card.description}
                    </p>
                    <span className={`arrow-cta ${card.navy ? "text-white" : "text-navy"}`}>
                      {card.cta}
                    </span>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </RevealSection>

        {/* Why Bioluce */}
        <RevealSection
          className="section-band bg-white py-80"
          dataNodeId="35:3191"
          dataName="Why Bioluce"
        >
          <div className="section-inner split-64" data-node-id="35:3192">
            <div data-node-id="35:3193">
              <DnaVisualPlaceholder
                label="Laboratory image placeholder"
                height={468}
                backdropSize={240}
                topOffsetPx={-20}
              />
            </div>
            <div className="stack-28" data-node-id="35:3197">
              <p className="t-label text-slate">SUPPORT FOR YOUR LABORATORY</p>
              <h2 className="t-h1 text-navy">Why Bioluce</h2>
              <div className="stack-8">
                <h3 className="t-h2 text-navy">Product guidance</h3>
                <p className="t-body text-slate">Product guidance details to be provided.</p>
              </div>
              <div className="stack-8">
                <h3 className="t-h2 text-navy">Technical support</h3>
                <p className="t-body text-slate">Technical support details to be provided.</p>
              </div>
              <div className="stack-8">
                <h3 className="t-h2 text-navy">After-sales service</h3>
                <p className="t-body text-slate">After-sales service details to be provided.</p>
              </div>
            </div>
          </div>
        </RevealSection>

        {/* Customer Stories */}
        <CustomerStoriesBand dataNodeId="35:3209" />

        {/* Featured Equipment */}
        <RevealSection
          className="section-band bg-white py-80"
          dataNodeId="35:3220"
          dataName="Featured equipment"
        >
          <div className="section-inner stack-40">
            <div className="stack-16" data-node-id="35:3221">
              <p className="t-label text-slate">FEATURED EQUIPMENT</p>
              <h2 className="t-h1 text-navy">Explore equipment for your laboratory</h2>
              <p className="t-body-lg text-slate">
                Representative product visuals. Approved equipment information will be added.
              </p>
            </div>
            <StaggerGrid className="grid-3" dataNodeId="35:3225">
              {FEATURED_EQUIPMENT.map((item) => (
                <StaggerItem key={item.title} interactive>
                  <Link href={item.href} className="card card-r20">
                    <ProductVisualPlaceholder variant="card" surface="mist" />
                    <p className="t-label text-slate">{item.category}</p>
                    <h3 className="t-h2 text-navy">{item.title}</h3>
                    <p className="t-body text-slate">{item.description}</p>
                    <span className="arrow-cta text-navy">View product &rarr;</span>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </RevealSection>

        {/* Needs Selector */}
        <RevealSection
          className="section-band bg-mist py-80"
          dataNodeId="35:3253"
          dataName="Needs selector"
        >
          <div className="section-inner stack-40">
            <div className="stack-16" data-node-id="35:3254">
              <p className="t-label text-slate">START WITH YOUR REQUIREMENTS</p>
              <h2 className="t-h1 text-navy">What does your laboratory need?</h2>
              <p className="t-body-lg text-slate">
                Choose a starting point for a conversation with Bioluce.
              </p>
            </div>
            <NeedsChipSelector
              chips={["Instruments", "Reagents", "Test kits", "Lab setup", "Technical support"]}
              showTalkButton
              talkButtonLabel="Talk to us"
            />
          </div>
        </RevealSection>

        {/* Latest Content */}
        <RevealSection
          className="section-band bg-white py-80"
          dataNodeId="35:3271"
          dataName="Latest content"
        >
          <div className="section-inner stack-40">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 32,
                flexWrap: "wrap",
              }}
              data-node-id="35:3272"
            >
              <div className="stack-16">
                <p className="t-label text-slate">INSIGHTS &amp; RESOURCES</p>
                <h2 className="t-h1 text-navy">Latest content</h2>
              </div>
              <Link href="/resources" className="arrow-cta text-navy" style={{ marginTop: 0 }}>
                All resources &rarr;
              </Link>
            </div>
            <StaggerGrid className="grid-3" dataNodeId="35:3277">
              {LATEST_RESOURCES.map((res) => (
                <StaggerItem key={res.title} interactive>
                  <Link href={res.href} className="stack-24" style={{ height: "100%" }}>
                    <DnaVisualPlaceholder
                      label="Resource image placeholder"
                      height={220}
                      backdropSize={180}
                      topOffsetPx={-8}
                    />
                    <p className="t-label text-slate">RESOURCE</p>
                    <div style={{ minHeight: 72 }}>
                      <h3 className="t-h2 text-navy">{res.title}</h3>
                    </div>
                    <p className="t-body text-slate">{res.description}</p>
                    <span className="arrow-cta text-navy">Read resource &rarr;</span>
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

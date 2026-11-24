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
import { PartnerPlaceholderBand } from "@/components/PageSections";
import {
  FaqAccordion,
  InlineEnquiryForm,
  NeedsChipSelector,
} from "@/components/InteractiveBlocks";

const WORKFLOW_CARDS = [
  {
    num: "01",
    title: "Instrument selection",
    description: "Details placeholder. Approved information to be provided.",
  },
  {
    num: "02",
    title: "Reagent compatibility",
    description: "Details placeholder. Approved information to be provided.",
  },
  {
    num: "03",
    title: "Ongoing support",
    description: "Details placeholder. Approved information to be provided.",
  },
];

const CHEMISTRY_CATEGORIES = [
  {
    num: "01",
    title: "Chemistry analyzers",
    description: "Category description to be provided.",
    href: "/catalogue/chemistry-analyzer",
  },
  {
    num: "02",
    title: "Clinical chemistry reagents",
    description: "Category description to be provided.",
    href: "/catalogue?category=Reagents",
  },
  {
    num: "03",
    title: "Calibrators",
    description: "Category description to be provided.",
    href: "/catalogue",
  },
  {
    num: "04",
    title: "Quality control materials",
    description: "Category description to be provided.",
    href: "/catalogue",
  },
];

const CLINICAL_FAQS = [
  {
    question: "Which instruments are available?",
    answer: "Product availability and support details to be confirmed with Bioluce.",
  },
  {
    question: "Which reagents are compatible?",
    answer: "Reagent compatibility and analyzer pairing details to be confirmed with Bioluce.",
  },
  {
    question: "How can I request a quotation?",
    answer: "Submit your laboratory requirements using the enquiry form below or on our contact page.",
  },
  {
    question: "Is installation support available?",
    answer: "Installation, setup and user training details to be confirmed with Bioluce.",
  },
  {
    question: "How do I request technical support?",
    answer: "Technical support channels and regional service coverage details to be confirmed with Bioluce.",
  },
];

const RELATED_RESOURCES = [
  {
    title: "A guide to laboratory equipment selection",
    href: "/resources/laboratory-equipment-guide",
  },
  {
    title: "Clinical chemistry resource placeholder",
    href: "/resources",
  },
  {
    title: "Laboratory planning resource placeholder",
    href: "/resources",
  },
];

export default function ClinicalChemistryPage() {
  return (
    <PageTransition>
      <div data-node-id="35:3398" data-name="03 · Clinical chemistry — Bioluce website">
        {/* Hero */}
        <RevealSection className="section-band bg-mist py-80" dataNodeId="35:3400" dataName="Hero">
          <div className="section-inner split-64">
            <div className="stack-24">
              <p className="t-label text-slate">CLINICAL CHEMISTRY</p>
              <h1 className="t-display text-navy">Clinical chemistry instruments &amp; reagents</h1>
              <p className="t-body-lg text-slate">
                Explore equipment and reagent categories for your laboratory. Product details to be
                confirmed.
              </p>
              <div>
                <Link href="#enquiry" className="btn btn-primary">
                  Let&apos;s talk
                </Link>
              </div>
            </div>
            <ProductVisualPlaceholder variant="hero" surface="white" />
          </div>
        </RevealSection>

        {/* Partner Placeholders */}
        <PartnerPlaceholderBand
          eyebrow="PARTNER PLACEHOLDERS"
          heading="Partner information to be provided"
          dataNodeId="35:3413"
        />

        {/* Challenge / Planning */}
        <RevealSection
          className="section-band bg-mist py-80"
          dataNodeId="35:3426"
          dataName="Challenge"
        >
          <div className="section-inner split-64">
            <div className="stack-24">
              <p className="t-label text-slate">START WITH YOUR REQUIREMENTS</p>
              <h2 className="t-h1 text-navy">Find the right clinical chemistry setup</h2>
              <p className="t-body-lg text-slate">
                What does your laboratory need? Outline your intended workflow, product categories
                and support questions.
              </p>
              <p className="t-body text-slate">
                Planning details and product recommendations to be provided.
              </p>
            </div>
            <DnaVisualPlaceholder
              label="Laboratory image placeholder"
              height={360}
              backdropSize={240}
              topOffsetPx={-20}
            />
          </div>
        </RevealSection>

        {/* Workflow Planning */}
        <RevealSection
          className="section-band bg-white py-80"
          dataNodeId="35:3437"
          dataName="Value proposition"
        >
          <div className="section-inner stack-40">
            <div className="stack-16">
              <p className="t-label text-slate">WORKFLOW PLANNING</p>
              <h2 className="t-h1 text-navy">Plan your laboratory workflow</h2>
            </div>
            <StaggerGrid className="grid-3">
              {WORKFLOW_CARDS.map((card) => (
                <StaggerItem key={card.num}>
                  <div className="card card-mist">
                    <p className="t-label text-slate">{card.num}</p>
                    <h3 className="t-h2 text-navy" style={{ minHeight: 72 }}>
                      {card.title}
                    </h3>
                    <p className="t-body text-slate">{card.description}</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </RevealSection>

        {/* Product Range */}
        <RevealSection
          className="section-band bg-navy py-80"
          dataNodeId="35:3455"
          dataName="Product range"
        >
          <div className="section-inner stack-40">
            <div className="stack-16">
              <p className="t-label text-white">PRODUCT CATEGORIES</p>
              <h2 className="t-h1 text-white">Our products</h2>
            </div>
            <StaggerGrid className="grid-2">
              {CHEMISTRY_CATEGORIES.map((cat) => (
                <StaggerItem key={cat.num} interactive>
                  <Link href={cat.href} className="card">
                    <p className="t-label text-slate">{cat.num}</p>
                    <h3 className="t-h2 text-navy">{cat.title}</h3>
                    <p className="t-body text-slate">{cat.description}</p>
                    <span className="arrow-cta text-navy">Explore category &rarr;</span>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </RevealSection>

        {/* Selection & Setup */}
        <RevealSection
          className="section-band bg-mist py-80"
          dataNodeId="35:3481"
          dataName="Delivery approach"
        >
          <div className="section-inner stack-40">
            <div className="stack-16">
              <p className="t-label text-slate">SELECTION &amp; SETUP</p>
              <h2 className="t-h1 text-navy">From selection to installation</h2>
            </div>
            <StaggerGrid className="grid-2">
              <StaggerItem>
                <div className="card">
                  <p className="t-label text-slate">01</p>
                  <h3 className="t-h2 text-navy">Choose your products</h3>
                  <p className="t-body text-slate">
                    Process details placeholder. Information to be confirmed with Bioluce.
                  </p>
                </div>
              </StaggerItem>
              <StaggerItem>
                <div className="card">
                  <p className="t-label text-slate">02</p>
                  <h3 className="t-h2 text-navy">Setup your laboratory</h3>
                  <p className="t-body text-slate">
                    Process details placeholder. Information to be confirmed with Bioluce.
                  </p>
                </div>
              </StaggerItem>
            </StaggerGrid>
          </div>
        </RevealSection>

        {/* Featured Equipment */}
        <RevealSection
          className="section-band bg-white py-80"
          dataNodeId="35:3495"
          dataName="Featured equipment"
        >
          <div className="section-inner split-64">
            <ProductVisualPlaceholder variant="hero" surface="mist" />
            <div className="stack-24" style={{ alignItems: "flex-start" }}>
              <p className="t-label text-slate">FEATURED PRODUCT PLACEHOLDER</p>
              <h2 className="t-h1 text-navy">Equipment placeholder 01</h2>
              <p className="t-h2 text-navy">Chemistry analyzer</p>
              <p className="t-body-lg text-slate">
                Product details and specifications to be confirmed.
              </p>
              <Link href="/catalogue/chemistry-analyzer" className="btn btn-primary">
                View product
              </Link>
            </div>
          </div>
        </RevealSection>

        {/* Differentiators */}
        <RevealSection
          className="section-band bg-navy py-72"
          dataNodeId="35:3508"
          dataName="Differentiators"
        >
          <div className="section-inner stack-40">
            <h2 className="t-h1 text-white">Why Bioluce?</h2>
            <NeedsChipSelector
              chips={["Product selection", "Technical support", "Installation", "After-sales service"]}
            />
            <p className="t-body text-white">
              Service details to be provided and confirmed with Bioluce.
            </p>
          </div>
        </RevealSection>

        {/* FAQ */}
        <RevealSection className="section-band bg-mist py-80" dataNodeId="35:3520" dataName="FAQ">
          <div className="section-inner stack-40">
            <div className="stack-16">
              <p className="t-label text-slate">QUESTIONS &amp; ANSWERS</p>
              <h2 className="t-h1 text-navy">Frequently asked questions</h2>
            </div>
            <FaqAccordion items={CLINICAL_FAQS} radius={12} />
          </div>
        </RevealSection>

        {/* Contact Form */}
        <RevealSection
          id="enquiry"
          className="section-band bg-white py-80"
          dataNodeId="35:3536"
          dataName="Contact"
        >
          <div className="section-inner split-80-start">
            <div className="stack-24">
              <p className="t-label text-slate">CONTACT BIOLUCE</p>
              <h2 className="t-h1 text-navy">Let&apos;s talk</h2>
              <p className="t-body-lg text-slate">Tell us what your laboratory needs.</p>
              <p className="t-body text-slate">
                Response process and contact details to be provided.
              </p>
            </div>
            <InlineEnquiryForm enquiryPlaceholder="Describe your enquiry" />
          </div>
        </RevealSection>

        {/* Related Resources */}
        <RevealSection
          className="section-band bg-mist py-80"
          dataNodeId="35:3563"
          dataName="Related resources"
        >
          <div className="section-inner stack-40">
            <div className="stack-16">
              <p className="t-label text-slate">RESOURCE PLACEHOLDERS</p>
              <h2 className="t-h1 text-navy">Related resources</h2>
            </div>
            <StaggerGrid className="grid-3">
              {RELATED_RESOURCES.map((res) => (
                <StaggerItem key={res.title} interactive>
                  <Link href={res.href} className="stack-24" style={{ height: "100%" }}>
                    <DnaVisualPlaceholder
                      label="Resource image placeholder"
                      height={220}
                      backdropSize={180}
                      topOffsetPx={-20}
                    />
                    <p className="t-label text-slate">RESOURCE</p>
                    <h3 className="t-h2 text-navy" style={{ minHeight: 108 }}>
                      {res.title}
                    </h3>
                    <p className="t-body text-slate">Resource details to be added.</p>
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

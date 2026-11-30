import React from "react";
import Link from "next/link";
import {
  PageTransition,
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";
import { ProductVisualPlaceholder } from "@/components/BrandMarks";
import { ClosingEnquiry } from "@/components/SiteChrome";
import { CustomerStoriesBand } from "@/components/PageSections";

const DIRECTORY_CARDS = [
  {
    num: "01",
    title: "Laboratory instruments",
    description: "Category description to be provided.",
    href: "/catalogue?category=Instruments",
  },
  {
    num: "02",
    title: "Clinical chemistry",
    description: "Category description to be provided.",
    href: "/products/clinical-chemistry",
  },
  {
    num: "03",
    title: "Rapid test kits",
    description: "Category description to be provided.",
    href: "/catalogue?category=Rapid%20tests",
  },
  {
    num: "04",
    title: "ELISA test kits",
    description: "Category description to be provided.",
    href: "/catalogue?category=ELISA",
  },
  {
    num: "05",
    title: "Serology reagents",
    description: "Category description to be provided.",
    href: "/catalogue?category=Reagents",
  },
  {
    num: "06",
    title: "Not sure where to start?",
    description: "Consultation details to be provided.",
    href: "/contact",
  },
];

const ADDITIONAL_SOLUTIONS = [
  {
    num: "01",
    title: "Immunoturbidimetry",
    description: "Description placeholder. Details to be provided.",
    href: "/catalogue",
  },
  {
    num: "02",
    title: "Hematology reagents",
    description: "Description placeholder. Details to be provided.",
    href: "/catalogue?category=Reagents",
  },
  {
    num: "03",
    title: "Technical support",
    description: "Description placeholder. Details to be provided.",
    href: "/service-coverage",
  },
];

export default function ProductsSupportPage() {
  return (
    <PageTransition>
      <div data-node-id="35:3310" data-name="02 · Products & support — Bioluce website">
        {/* Hero */}
        <RevealSection className="section-band bg-mist py-80" dataNodeId="35:3312" dataName="Hero">
          <div className="section-inner split-64" data-node-id="35:3313">
            <div className="stack-24" data-node-id="35:3314">
              <p className="t-label text-slate">PRODUCTS &amp; SUPPORT</p>
              <h1 className="t-display text-navy">Our products</h1>
              <p className="t-body-lg text-slate">
                Explore laboratory equipment, reagents and test kits by category.
              </p>
              <div className="row-wrap-12">
                <Link href="/contact" className="btn btn-primary">
                  Talk to Bioluce
                </Link>
                <Link href="/catalogue" className="btn btn-outline">
                  View catalogue
                </Link>
              </div>
            </div>
            <ProductVisualPlaceholder variant="hero" surface="white" />
          </div>
        </RevealSection>

        {/* Product Directory */}
        <RevealSection
          className="section-band bg-white py-80"
          dataNodeId="35:3327"
          dataName="Product directory"
        >
          <div className="section-inner stack-40">
            <div className="stack-16">
              <p className="t-label text-slate">EXPLORE BY CATEGORY</p>
              <h2 className="t-h1 text-navy">Products &amp; support</h2>
            </div>
            <StaggerGrid className="grid-2" dataNodeId="35:3331">
              {DIRECTORY_CARDS.map((card) => (
                <StaggerItem key={card.num} interactive>
                  <Link href={card.href} className="card" style={{ minHeight: 218 }}>
                    <p className="t-label text-slate">{card.num}</p>
                    <h3 className="t-h2 text-navy">{card.title}</h3>
                    <p className="t-body text-slate" style={{ minHeight: 48 }}>
                      {card.description}
                    </p>
                    <span className="arrow-cta text-navy">Explore category &rarr;</span>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </RevealSection>

        {/* Additional Products & Support */}
        <RevealSection
          className="section-band bg-navy py-80"
          dataNodeId="35:3365"
          dataName="Solutions"
        >
          <div className="section-inner stack-40">
            <h2 className="t-h1 text-white">Additional products &amp; support</h2>
            <StaggerGrid className="grid-3" dataNodeId="35:3368">
              {ADDITIONAL_SOLUTIONS.map((sol) => (
                <StaggerItem key={sol.num} interactive>
                  <Link href={sol.href} className="card">
                    <p className="t-label text-slate">{sol.num}</p>
                    <h3 className="t-h2 text-navy" style={{ minHeight: 72 }}>
                      {sol.title}
                    </h3>
                    <p className="t-body text-slate">{sol.description}</p>
                    <span className="arrow-cta text-navy">Explore &rarr;</span>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </RevealSection>

        {/* Customer Reference */}
        <CustomerStoriesBand dataNodeId="35:3385" />

        <ClosingEnquiry />
      </div>
    </PageTransition>
  );
}

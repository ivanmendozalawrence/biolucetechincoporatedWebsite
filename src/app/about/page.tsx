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

const OVERVIEW_METRICS = [
  "Product categories",
  "Partner manufacturers",
  "Healthcare facilities",
];

const LEADERSHIP = [
  "Team member placeholder 01",
  "Team member placeholder 02",
  "Team member placeholder 03",
];

const TECH_SALES = [
  "Team member placeholder 04",
  "Team member placeholder 05",
];

const MILESTONES = [
  { num: "01", title: "Company beginnings", href: undefined },
  { num: "02", title: "Product portfolio", href: "/products" },
  { num: "03", title: "Today — Bioluce", href: "/newsroom" },
];

export default function AboutUsPage() {
  return (
    <PageTransition>
      <div data-node-id="35:4374" data-name="10 · About us — Bioluce website">
        {/* Hero */}
        <RevealSection className="section-band bg-white py-72" dataNodeId="35:4376" dataName="Hero">
          <div className="section-inner split-64">
            <div className="stack-24">
              <p className="t-label text-slate">ABOUT BIOLUCE</p>
              <h1 className="t-display text-navy">About Bioluce</h1>
              <p className="t-body-lg text-slate">
                Medical supplies &amp; equipment for your laboratory requirements.
              </p>
            </div>
            <DnaVisualPlaceholder
              label="Team / laboratory image placeholder"
              height={450}
              backdropSize={240}
              topOffsetPx={-20}
            />
          </div>
        </RevealSection>

        {/* Company Overview */}
        <RevealSection
          className="section-band bg-mist py-80"
          dataNodeId="35:4386"
          dataName="Company overview"
        >
          <div className="section-inner stack-40">
            <div className="stack-16">
              <p className="t-label text-slate">COMPANY OVERVIEW</p>
              <h2 className="t-h1 text-navy">Medical supplies &amp; equipment</h2>
            </div>
            <StaggerGrid className="grid-3">
              {OVERVIEW_METRICS.map((label) => (
                <StaggerItem key={label}>
                  <div className="card">
                    <p className="t-display text-navy">&mdash;</p>
                    <h3 className="t-h2 text-navy">{label}</h3>
                    <p className="t-body text-slate">To be provided</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </RevealSection>

        {/* Partner Manufacturers */}
        <PartnerPlaceholderBand
          eyebrow="PARTNER MANUFACTURERS"
          heading="Our partners"
          subtitle="Approved partner logos to be provided."
          dataNodeId="35:4404"
        />

        {/* Leadership Team */}
        <RevealSection
          className="section-band bg-white py-80"
          dataNodeId="35:4418"
          dataName="People"
        >
          <div className="section-inner stack-40">
            <div className="stack-16">
              <p className="t-label text-slate">PEOPLE AT BIOLUCE</p>
              <h2 className="t-h1 text-navy">Our leadership team</h2>
            </div>
            <StaggerGrid className="grid-3">
              {LEADERSHIP.map((member) => (
                <StaggerItem key={member}>
                  <div className="stack-20">
                    <DnaVisualPlaceholder
                      label="Portrait placeholder"
                      height={320}
                      backdropSize={240}
                      topOffsetPx={-20}
                    />
                    <h3 className="t-h2 text-navy">{member}</h3>
                    <p className="t-body text-slate">Role to be provided</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </RevealSection>

        {/* Technical & Sales Team */}
        <RevealSection
          className="section-band bg-white py-80"
          dataNodeId="35:4444"
          dataName="Technical & sales team"
        >
          <div className="section-inner stack-40">
            <div className="stack-16">
              <p className="t-label text-slate">PEOPLE AT BIOLUCE</p>
              <h2 className="t-h1 text-navy">Technical &amp; sales team</h2>
            </div>
            <StaggerGrid className="grid-2">
              {TECH_SALES.map((member) => (
                <StaggerItem key={member}>
                  <div className="stack-20">
                    <DnaVisualPlaceholder
                      label="Portrait placeholder"
                      height={360}
                      backdropSize={240}
                      topOffsetPx={-20}
                    />
                    <h3 className="t-h2 text-navy">{member}</h3>
                    <p className="t-body text-slate">Role to be provided</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </RevealSection>

        {/* Our History Timeline */}
        <RevealSection
          className="section-band bg-mist py-80"
          dataNodeId="35:4463"
          dataName="Timeline"
        >
          <div className="section-inner stack-40">
            <div className="stack-16">
              <p className="t-label text-slate">THE BIOLUCE STORY</p>
              <h2 className="t-h1 text-navy">Our history</h2>
            </div>
            <StaggerGrid className="grid-3">
              {MILESTONES.map((ms) => (
                <StaggerItem key={ms.num} interactive={Boolean(ms.href)}>
                  {ms.href ? (
                    <Link href={ms.href} className="card card-r24">
                      <p className="t-label text-slate">{ms.num}</p>
                      <h3 className="t-h2 text-navy">{ms.title}</h3>
                      <p className="t-label text-slate">Date: To be provided.</p>
                      <p className="t-body text-slate">To be provided.</p>
                    </Link>
                  ) : (
                    <div className="card card-r24">
                      <p className="t-label text-slate">{ms.num}</p>
                      <h3 className="t-h2 text-navy">{ms.title}</h3>
                      <p className="t-label text-slate">Date: To be provided.</p>
                      <p className="t-body text-slate">To be provided.</p>
                    </div>
                  )}
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </RevealSection>

        {/* Mission Statement */}
        <RevealSection
          className="section-band bg-white py-80"
          dataNodeId="35:4483"
          dataName="From our team"
        >
          <div className="section-inner split-64">
            <DnaVisualPlaceholder
              label="Portrait placeholder"
              height={410}
              backdropSize={240}
              topOffsetPx={-20}
            />
            <div className="stack-24">
              <p className="t-label text-slate">FROM OUR TEAM</p>
              <h2 className="t-h1 text-navy">Mission statement</h2>
              <p className="t-body-lg text-slate">Approved mission statement to be added.</p>
              <p className="t-label text-slate">Name and role to be provided.</p>
            </div>
          </div>
        </RevealSection>

        <ClosingEnquiry />
      </div>
    </PageTransition>
  );
}

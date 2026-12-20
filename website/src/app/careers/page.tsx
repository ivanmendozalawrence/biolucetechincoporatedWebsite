"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  PageTransition,
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";
import { DnaVisualPlaceholder } from "@/components/BrandMarks";
import { ClosingEnquiry } from "@/components/SiteChrome";
import { FaqAccordion } from "@/components/InteractiveBlocks";

const CULTURE_METRICS = [
  { label: "Team members" },
  { label: "Departments" },
  { label: "Open roles" },
];

const CAREERS_FAQS = [
  {
    question: "What is the hiring process?",
    answer: "To be provided.",
  },
  {
    question: "What roles are available?",
    answer: "Open positions, locations and department details to be provided.",
  },
  {
    question: "What benefits are offered?",
    answer: "Compensation and benefits details to be provided.",
  },
  {
    question: "What is the company culture like?",
    answer: "Culture and workplace details to be provided.",
  },
  {
    question: "Is field travel required?",
    answer: "Role-specific travel and regional support expectations to be provided.",
  },
];

export default function CareersPage() {
  const [activeVacancyChip, setActiveVacancyChip] = useState("All locations");

  return (
    <PageTransition>
      <div data-node-id="35:4496" data-name="11 · Careers — Bioluce website">
        {/* Hero */}
        <RevealSection className="section-band bg-white py-72" dataNodeId="35:4498" dataName="Hero">
          <div className="section-inner split-64">
            <div className="stack-24">
              <p className="t-label text-slate">CAREERS AT BIOLUCE</p>
              <h1 className="t-display text-navy">Careers in medical supplies &amp; equipment</h1>
              <p className="t-body-lg text-slate">Career information to be provided.</p>
              <div>
                <a href="#vacancies" className="btn btn-primary">
                  View open roles
                </a>
              </div>
            </div>
            <DnaVisualPlaceholder
              label="Team / laboratory image placeholder"
              height={450}
              backdropSize={240}
              topOffsetPx={-20}
            />
          </div>
        </RevealSection>

        {/* Our Culture */}
        <RevealSection
          className="section-band bg-white py-80"
          dataNodeId="35:4511"
          dataName="Our culture"
        >
          <div className="section-inner stack-40">
            <div className="stack-16">
              <p className="t-label text-slate">OUR CULTURE</p>
              <h2 className="t-h1 text-navy">A place to do your best work</h2>
              <p className="t-body-lg text-slate">Culture copy to be provided.</p>
            </div>
            <DnaVisualPlaceholder
              label="Team / laboratory image placeholder"
              height={360}
              backdropSize={240}
              topOffsetPx={-20}
            />
            <StaggerGrid className="grid-3">
              {CULTURE_METRICS.map((m) => (
                <StaggerItem key={m.label}>
                  <div className="card card-mist">
                    <p className="t-display text-navy">&mdash;</p>
                    <h3 className="t-h2 text-navy">{m.label}</h3>
                    <p className="t-body text-slate">To be confirmed</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </RevealSection>

        {/* Vacancies */}
        <RevealSection
          id="vacancies"
          className="section-band bg-mist py-80"
          dataNodeId="35:4534"
          dataName="Vacancies"
        >
          <div className="section-inner stack-40">
            <div className="stack-16">
              <p className="t-label text-slate">JOIN BIOLUCE</p>
              <h2 className="t-h1 text-navy">Open positions</h2>
            </div>
            <div className="row-wrap-12">
              {["All locations", "All departments"].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setActiveVacancyChip(chip)}
                  aria-pressed={activeVacancyChip === chip}
                  className={`chip ${activeVacancyChip === chip ? "chip-active" : ""}`}
                >
                  {chip}
                </button>
              ))}
            </div>
            <div className="card card-r24" style={{ padding: 56 }} data-node-id="35:4543">
              <p className="t-label text-slate">OPEN ROLES</p>
              <h3 className="t-h2 text-navy">Open positions will be listed here</h3>
              <p className="t-body text-slate">
                Vacancy, location and department details to be provided.
              </p>
            </div>
          </div>
        </RevealSection>

        {/* Questions About Joining Us */}
        <RevealSection
          className="section-band bg-white py-80"
          dataNodeId="35:4547"
          dataName="Questions"
        >
          <div className="section-inner stack-40">
            <div className="stack-16">
              <p className="t-label text-slate">CAREERS AT BIOLUCE</p>
              <h2 className="t-h1 text-navy">Questions about joining us</h2>
            </div>
            <FaqAccordion items={CAREERS_FAQS} radius={24} />
          </div>
        </RevealSection>

        {/* Stay Connected */}
        <RevealSection
          className="section-band bg-mist py-80"
          dataNodeId="35:4577"
          dataName="More to explore"
        >
          <div
            className="section-inner"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 64,
              flexWrap: "wrap",
            }}
          >
            <div className="stack-20" style={{ flex: "1 1 320px" }}>
              <p className="t-label text-slate">MORE TO EXPLORE</p>
              <h2 className="t-h1 text-navy">Stay connected</h2>
              <p className="t-body-lg text-slate">
                Social and careers updates will be added here.
              </p>
            </div>
            <Link href="/newsroom" className="btn btn-outline" data-node-id="35:4583">
              LinkedIn link placeholder
            </Link>
          </div>
        </RevealSection>

        <ClosingEnquiry />
      </div>
    </PageTransition>
  );
}

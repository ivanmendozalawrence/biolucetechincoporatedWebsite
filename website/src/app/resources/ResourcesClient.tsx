"use client";

import React, { useState } from "react";
import Link from "next/link";
import { RevealSection, StaggerGrid, StaggerItem } from "@/components/motion/MotionPrimitives";
import { DnaVisualPlaceholder } from "@/components/BrandMarks";
import { NewsletterForm } from "@/components/InteractiveBlocks";

const FORMAT_CHIPS = ["All formats", "Articles", "Product guides", "Webinars", "Downloads"];
const TOPIC_CHIPS = ["All", "Instruments", "Reagents", "Test kits", "Lab practice", "Maintenance"];

const RESOURCES = [
  {
    id: "01",
    categoryLabel: "Laboratory equipment article",
    format: "Articles",
    topic: "Instruments",
    title: "A guide to laboratory equipment selection",
    description: "Resource details to be added.",
    date: "[Publication date]",
    cta: "Read resource  →",
    href: "/resources/laboratory-equipment-guide",
  },
  {
    id: "02",
    categoryLabel: "Laboratory practice",
    format: "Product guides",
    topic: "Lab practice",
    title: "Resource placeholder 02",
    description: "Resource details to be added.",
    date: "[Publication date]",
    cta: "Read resource  →",
    href: "/resources/laboratory-equipment-guide",
  },
  {
    id: "03",
    categoryLabel: "Product training webinar",
    format: "Webinars",
    topic: "Maintenance",
    title: "Resource placeholder 03",
    description: "Resource details to be added.",
    date: "[Publication date]",
    cta: "Watch webinar  →",
    href: "/resources/laboratory-equipment-guide",
  },
  {
    id: "04",
    categoryLabel: "Diagnostic supplies article",
    format: "Articles",
    topic: "Reagents",
    title: "Resource placeholder 04",
    description: "Resource details to be added.",
    date: "[Publication date]",
    cta: "Read resource  →",
    href: "/resources/laboratory-equipment-guide",
  },
  {
    id: "05",
    categoryLabel: "Laboratory practice",
    format: "Downloads",
    topic: "Lab practice",
    title: "Resource placeholder 05",
    description: "Resource details to be added.",
    date: "[Publication date]",
    cta: "Read resource  →",
    href: "/resources/laboratory-equipment-guide",
  },
  {
    id: "06",
    categoryLabel: "Product training webinar",
    format: "Webinars",
    topic: "Test kits",
    title: "Resource placeholder 06",
    description: "Resource details to be added.",
    date: "[Publication date]",
    cta: "Watch webinar  →",
    href: "/resources/laboratory-equipment-guide",
  },
];

export function ResourcesClient() {
  const [formatFilter, setFormatFilter] = useState("All formats");
  const [topicFilter, setTopicFilter] = useState("All");
  const [pageStep, setPageStep] = useState(1);

  const filtered = RESOURCES.filter((item) => {
    const matchFormat = formatFilter === "All formats" || item.format === formatFilter;
    const matchTopic = topicFilter === "All" || item.topic === topicFilter;
    return matchFormat && matchTopic;
  });

  return (
    <>
      {/* Hero */}
      <RevealSection className="section-band bg-white py-80" dataNodeId="35:4091" dataName="Hero">
        <div className="section-inner stack-20">
          <p className="t-label text-slate">BIOLUCE RESOURCES</p>
          <h1 className="t-display text-navy">Laboratory resources</h1>
          <p className="t-body-lg text-slate">
            Browse guides and resources for laboratory planning.
          </p>
        </div>
      </RevealSection>

      {/* Featured Insight */}
      <RevealSection
        className="section-band bg-white py-72"
        dataNodeId="35:4095"
        dataName="Featured insight"
      >
        <div className="section-inner split-64">
          <DnaVisualPlaceholder
            label="Resource image placeholder"
            height={400}
            backdropSize={240}
            topOffsetPx={-20}
          />
          <div className="stack-24" style={{ alignItems: "flex-start" }}>
            <p className="t-label text-slate">Featured article / Diagnostic supplies</p>
            <h2 className="t-h1 text-navy">
              Choosing equipment for your diagnostic laboratory
            </h2>
            <p className="t-body-lg text-slate">Article summary to be provided.</p>
            <Link href="/resources/laboratory-equipment-guide" className="btn btn-outline">
              Read more
            </Link>
          </div>
        </div>
      </RevealSection>

      {/* Subscription */}
      <RevealSection
        className="section-band bg-mist py-72"
        dataNodeId="35:4107"
        dataName="Subscription"
      >
        <div className="section-inner">
          <div
            className="bg-navy split-64"
            style={{ borderRadius: 24, padding: 48 }}
            data-node-id="35:4108"
          >
            <div className="stack-16">
              <h2 className="t-h1 text-white">Stay informed</h2>
              <p className="t-body-lg text-white">Bioluce resources and updates.</p>
            </div>
            <NewsletterForm variant="banner" />
          </div>
        </div>
      </RevealSection>

      {/* Browse Resources Filters */}
      <RevealSection
        className="section-band bg-white py-72"
        dataNodeId="35:4119"
        dataName="Browse resources"
      >
        <div className="section-inner stack-40" style={{ alignItems: "flex-start" }}>
          <h2 className="t-h1 text-navy">Browse laboratory resources</h2>

          <div className="stack-16" style={{ width: "100%" }}>
            <p className="t-label text-slate">FORMAT</p>
            <div className="row-wrap-12">
              {FORMAT_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setFormatFilter(chip)}
                  aria-pressed={formatFilter === chip}
                  className={`chip ${formatFilter === chip ? "chip-active" : ""}`}
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          <div className="stack-16" style={{ width: "100%" }}>
            <p className="t-label text-slate">TOPIC</p>
            <div className="row-wrap-12">
              {TOPIC_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setTopicFilter(chip)}
                  aria-pressed={topicFilter === chip}
                  className={`chip ${topicFilter === chip ? "chip-active" : ""}`}
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setFormatFilter("All formats");
              setTopicFilter("All");
            }}
          >
            Clear filters
          </button>
        </div>
      </RevealSection>

      {/* Latest Resources */}
      <RevealSection
        className="section-band bg-white py-72"
        dataNodeId="35:4152"
        dataName="Latest resources"
      >
        <div className="section-inner stack-40">
          <h2 className="t-h1 text-navy">Latest resources</h2>
          {filtered.length > 0 ? (
            <StaggerGrid className="grid-3">
              {filtered.map((res) => (
                <StaggerItem key={res.id} interactive>
                  <Link href={res.href} className="stack-20" style={{ height: "100%" }}>
                    <DnaVisualPlaceholder
                      label="Resource image placeholder"
                      height={240}
                      backdropSize={200}
                      topOffsetPx={-20}
                    />
                    <p className="t-label text-slate">{res.categoryLabel}</p>
                    <div style={{ minHeight: 108 }}>
                      <h3 className="t-h2 text-navy">{res.title}</h3>
                    </div>
                    <p className="t-body text-slate">{res.description}</p>
                    <p className="t-caption text-slate">{res.date}</p>
                    <span className="arrow-cta text-navy">{res.cta}</span>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGrid>
          ) : (
            <div className="card card-r24" style={{ alignItems: "flex-start" }}>
              <h3 className="t-h2 text-navy">No resources match the selected filters</h3>
              <p className="t-body text-slate">
                Additional articles, product guides and webinars will be added.
              </p>
            </div>
          )}

          <div
            className="stack-16"
            style={{ alignItems: "center", width: "100%" }}
            data-node-id="35:4223"
          >
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setPageStep((prev) => (prev < 3 ? prev + 1 : 1))}
            >
              Load more
            </button>
            <p className="t-label text-slate">{pageStep} / 3</p>
          </div>
        </div>
      </RevealSection>
    </>
  );
}

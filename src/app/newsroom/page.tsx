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

const NEWS_UPDATES = Array.from({ length: 6 }, (_, idx) => {
  const num = String(idx + 1).padStart(2, "0");
  return {
    id: num,
    title: `Company update placeholder ${num}`,
  };
});

export default function NewsroomPage() {
  return (
    <PageTransition>
      <div data-node-id="35:4759" data-name="14 · Newsroom — Bioluce website">
        {/* Hero */}
        <RevealSection className="section-band bg-mist py-80" dataNodeId="35:4761" dataName="Hero">
          <div className="section-inner stack-24">
            <p className="t-label text-slate">BIOLUCE NEWS</p>
            <h1 className="t-display text-navy">Newsroom</h1>
            <p className="t-body-lg text-slate">
              Company updates and announcements from Bioluce.
            </p>
          </div>
        </RevealSection>

        {/* News Listing */}
        <RevealSection
          className="section-band bg-white py-80"
          dataNodeId="35:4765"
          dataName="News listing"
        >
          <div className="section-inner stack-40">
            <div className="stack-16">
              <p className="t-label text-slate">NEWS &amp; ANNOUNCEMENTS</p>
              <h2 className="t-h1 text-navy">Latest company updates</h2>
            </div>

            <StaggerGrid className="grid-3" dataNodeId="35:4769">
              {NEWS_UPDATES.map((news) => (
                <StaggerItem key={news.id} interactive>
                  <Link
                    href="/resources/laboratory-equipment-guide"
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      border: "1px solid var(--bioluce-line)",
                      borderRadius: 24,
                      backgroundColor: "var(--bioluce-white)",
                      height: "100%",
                      overflow: "hidden",
                    }}
                  >
                    <DnaVisualPlaceholder
                      label="News image placeholder"
                      height={260}
                      backdropSize={220}
                      topOffsetPx={-20}
                    />
                    <div className="stack-16" style={{ padding: 24, flex: "1 1 auto" }}>
                      <p className="t-label text-slate">Publication date to be provided</p>
                      <div style={{ minHeight: 108 }}>
                        <h3 className="t-h2 text-navy">{news.title}</h3>
                      </div>
                      <p className="t-body text-slate">
                        Approved headline and summary to be added.
                      </p>
                      <span className="arrow-cta text-navy">Read more &rarr;</span>
                    </div>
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

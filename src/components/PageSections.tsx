import React from "react";
import { RevealSection, StaggerGrid, StaggerItem } from "@/components/motion/MotionPrimitives";

const PARTNER_SLOTS = [
  "Partner logo placeholder 01",
  "Partner logo placeholder 02",
  "Partner logo placeholder 03",
  "Partner logo placeholder 04",
];

export function PartnerPlaceholderBand({
  eyebrow = "PARTNER NETWORK",
  heading,
  subtitle,
  footnote,
  dataNodeId,
}: {
  eyebrow?: string;
  heading?: string;
  subtitle?: string;
  footnote?: string;
  dataNodeId?: string;
}) {
  return (
    <RevealSection className="section-band bg-white py-72" dataNodeId={dataNodeId} dataName="Trust signals">
      <div className={`section-inner ${heading ? "stack-40" : "stack-32"}`}>
        {heading ? (
          <div className="stack-16">
            <p className="t-label text-slate">{eyebrow}</p>
            <h2 className="t-h1 text-navy">{heading}</h2>
            {subtitle && <p className="t-body-lg text-slate">{subtitle}</p>}
          </div>
        ) : (
          <p className="t-label text-slate">{eyebrow}</p>
        )}
        <StaggerGrid className="grid-4-tight">
          {PARTNER_SLOTS.map((slot) => (
            <StaggerItem key={slot}>
              <div className="card card-r12">
                <p className="t-label text-slate">{slot}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>
        {footnote && <p className="t-caption text-slate">{footnote}</p>}
      </div>
    </RevealSection>
  );
}

export function CustomerStoriesBand({ dataNodeId }: { dataNodeId?: string }) {
  return (
    <RevealSection className="section-band bg-mist py-80" dataNodeId={dataNodeId} dataName="Customer review">
      <div className="section-inner split-64">
        <div className="stack-20">
          <p className="t-label text-slate">CUSTOMER PERSPECTIVE</p>
          <h2 className="t-h1 text-navy">A place for your customer stories</h2>
          <p className="t-body-lg text-slate">Approved customer feedback will be added here.</p>
        </div>
        <div
          className="card card-borderless"
          style={{ borderRadius: 24, padding: 36, gap: 24 }}
        >
          <p className="t-display text-navy">&ldquo;</p>
          <h3 className="t-h2 text-navy">Customer quote placeholder</h3>
          <p className="t-body text-slate">Approved testimonial to be provided.</p>
          <p className="t-label text-slate">Attribution to be provided</p>
        </div>
      </div>
    </RevealSection>
  );
}

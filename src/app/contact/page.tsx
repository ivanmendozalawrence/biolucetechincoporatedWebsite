import React from "react";
import Link from "next/link";
import { PageTransition, RevealSection } from "@/components/motion/MotionPrimitives";
import { DnaVisualPlaceholder } from "@/components/BrandMarks";
import { ClosingEnquiry } from "@/components/SiteChrome";
import { ContactInquiryForm } from "./ContactInquiryForm";

export default function ContactUsPage() {
  return (
    <PageTransition>
      <div data-node-id="35:4587" data-name="12 · Contact us — Bioluce website">
        {/* Contact Hero */}
        <RevealSection
          className="section-band bg-mist py-80"
          dataNodeId="35:4589"
          dataName="Contact hero"
        >
          <div className="section-inner split-64-start">
            <div className="stack-32">
              <p className="t-label text-slate">CONTACT BIOLUCE</p>
              <h1 className="t-display text-navy">Let&apos;s talk</h1>
              <p className="t-body-lg text-slate">
                Share your laboratory requirements with Bioluce.
              </p>

              <div className="bg-white stack-12" style={{ padding: 24, borderRadius: 24 }}>
                <p className="t-label text-slate">EMAIL</p>
                <p className="t-body text-navy">Email address to be provided</p>
              </div>

              <div className="bg-white stack-12" style={{ padding: 24, borderRadius: 24 }}>
                <p className="t-label text-slate">PHONE</p>
                <p className="t-body text-navy">Phone number to be provided</p>
              </div>
            </div>

            <ContactInquiryForm />
          </div>
        </RevealSection>

        {/* Offices / Support */}
        <RevealSection
          className="section-band bg-white py-80"
          dataNodeId="35:4636"
          dataName="Offices"
        >
          <div className="section-inner split-64">
            <div className="stack-24" style={{ alignItems: "flex-start" }}>
              <p className="t-label text-slate">BIOLUCE SUPPORT</p>
              <h2 className="t-h1 text-navy">Sales &amp; technical support</h2>
              <p className="t-body-lg text-slate">Support details to be provided.</p>
              <Link href="/service-coverage" className="btn btn-outline">
                Service coverage
              </Link>
            </div>
            <DnaVisualPlaceholder
              label="Office / map placeholder"
              height={410}
              backdropSize={240}
              topOffsetPx={-20}
            />
          </div>
        </RevealSection>

        <ClosingEnquiry />
      </div>
    </PageTransition>
  );
}

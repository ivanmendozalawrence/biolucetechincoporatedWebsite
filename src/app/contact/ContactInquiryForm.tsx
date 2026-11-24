"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

function InquiryParamSync({ onSync }: { onSync: (val: string) => void }) {
  const searchParams = useSearchParams();
  const param = searchParams.get("product") || searchParams.get("interest");
  useEffect(() => {
    if (param) {
      onSync(param);
    }
  }, [param, onSync]);
  return null;
}

export function ContactInquiryForm() {
  const [productInterest, setProductInterest] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <div
        className="bg-white stack-24"
        style={{ borderRadius: 30, padding: 32, minHeight: 420, justifyContent: "center" }}
      >
        <p className="t-label text-slate">INQUIRY SUBMITTED</p>
        <h2 className="t-h2 text-navy">Thank you for reaching out to Bioluce</h2>
        <p className="t-body text-slate">
          Your product inquiry has been received. Support and response details to be provided.
        </p>
        <div>
          <button type="button" className="btn btn-outline" onClick={() => setSubmitted(false)}>
            Send another inquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(true);
      }}
      className="bg-white stack-24"
      style={{ borderRadius: 30, padding: 32, alignItems: "flex-start" }}
      data-node-id="35:4601"
      data-name="Product inquiry / static form"
    >
      <Suspense fallback={null}>
        <InquiryParamSync onSync={setProductInterest} />
      </Suspense>
      <h2 className="t-h2 text-navy">Product inquiry</h2>

      <div className="grid-2" style={{ width: "100%", gap: 16 }}>
        <label className="stack-8">
          <span className="t-label text-navy">Full name</span>
          <input required type="text" placeholder="Enter your name" className="field-input" />
        </label>
        <label className="stack-8">
          <span className="t-label text-navy">Work email</span>
          <input required type="email" placeholder="Enter your email" className="field-input" />
        </label>
      </div>

      <label className="stack-8" style={{ width: "100%" }}>
        <span className="t-label text-navy">Organization</span>
        <input type="text" placeholder="Enter organization" className="field-input" />
      </label>

      <label className="stack-8" style={{ width: "100%" }}>
        <span className="t-label text-navy">Enquiry type</span>
        <select defaultValue="" className="field-select">
          <option value="" disabled>
            Select an enquiry
          </option>
          <option value="product-quotation">Product quotation</option>
          <option value="laboratory-setup">Laboratory setup</option>
          <option value="reagents-test-kits">Reagents &amp; test kits</option>
          <option value="technical-support">Technical support</option>
        </select>
      </label>

      <label className="stack-8" style={{ width: "100%" }}>
        <span className="t-label text-navy">Product interest</span>
        <input
          type="text"
          value={productInterest}
          onChange={(e) => setProductInterest(e.target.value)}
          placeholder="Product/category if known"
          className="field-input"
        />
      </label>

      <label className="stack-8" style={{ width: "100%" }}>
        <span className="t-label text-navy">Message</span>
        <textarea
          required
          rows={4}
          placeholder="Tell us what you need"
          className="field-textarea"
          style={{ minHeight: 120 }}
        />
      </label>

      <label style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}>
        <input
          type="checkbox"
          required
          style={{ width: 20, height: 20, accentColor: "var(--bioluce-navy)" }}
        />
        <span className="t-caption text-slate">Privacy notice to be provided.</span>
      </label>

      <button type="submit" className="btn btn-primary">
        Send inquiry
      </button>
    </form>
  );
}

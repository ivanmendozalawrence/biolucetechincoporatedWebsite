"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BIOLUCE_EASE } from "@/components/motion/MotionPrimitives";

export interface FaqItem {
  question: string;
  answer: string;
}

export function FaqAccordion({
  items,
  radius = 12,
}: {
  items: FaqItem[];
  radius?: 12 | 24;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="stack-16" style={{ width: "100%" }}>
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.question}
            style={{
              backgroundColor: "var(--bioluce-white)",
              border: "1px solid var(--bioluce-line)",
              borderRadius: radius,
              padding: 24,
              width: "100%",
            }}
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 24,
                background: "none",
                border: "none",
                padding: 0,
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span className="t-h2 text-navy">{item.question}</span>
              <span className="t-h2 text-navy" style={{ flexShrink: 0 }}>
                {isOpen ? "−" : "+"}
              </span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                  transition={{ duration: 0.25, ease: BIOLUCE_EASE }}
                  style={{ overflow: "hidden" }}
                >
                  <p className="t-body text-slate" style={{ paddingTop: 16 }}>
                    {item.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

export function NeedsChipSelector({
  chips,
  showTalkButton = false,
  talkButtonLabel = "Talk to us",
}: {
  chips: string[];
  showTalkButton?: boolean;
  talkButtonLabel?: string;
}) {
  const [selected, setSelected] = useState<string[]>([]);

  const toggle = (chip: string) => {
    setSelected((prev) =>
      prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip]
    );
  };

  const href =
    selected.length > 0
      ? `/contact?interest=${encodeURIComponent(selected.join(", "))}`
      : "/contact";

  return (
    <div className="stack-40" style={{ width: "100%", alignItems: "flex-start" }}>
      <div className="row-wrap-12">
        {chips.map((chip) => {
          const active = selected.includes(chip);
          return (
            <button
              key={chip}
              type="button"
              onClick={() => toggle(chip)}
              aria-pressed={active}
              className={`chip ${active ? "chip-active" : ""}`}
            >
              {chip}
            </button>
          );
        })}
      </div>
      {showTalkButton && (
        <Link href={href} className="btn btn-primary">
          {talkButtonLabel}
        </Link>
      )}
    </div>
  );
}

export function InlineEnquiryForm({
  twoColumnNameEmail = false,
  enquiryPlaceholder = "Describe your enquiry",
  buttonLabel = "Submit enquiry",
}: {
  twoColumnNameEmail?: boolean;
  enquiryPlaceholder?: string;
  buttonLabel?: string;
}) {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="card card-r24" style={{ justifyContent: "center", minHeight: 280 }}>
        <p className="t-label text-slate">ENQUIRY RECEIVED</p>
        <h3 className="t-h2 text-navy">Thank you for contacting Bioluce</h3>
        <p className="t-body text-slate">
          Your laboratory enquiry has been recorded. Response process and contact details to be provided.
        </p>
        <div>
          <button type="button" className="btn btn-outline" onClick={() => setSubmitted(false)}>
            Send another enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="stack-24" style={{ width: "100%", alignItems: "flex-start" }}>
      {twoColumnNameEmail ? (
        <div className="grid-2" style={{ width: "100%" }}>
          <label className="stack-8">
            <span className="t-label text-navy">Name</span>
            <input required type="text" placeholder="Enter your name" className="field-input" />
          </label>
          <label className="stack-8">
            <span className="t-label text-navy">Work email</span>
            <input required type="email" placeholder="Enter your work email" className="field-input" />
          </label>
        </div>
      ) : (
        <>
          <label className="stack-8" style={{ width: "100%" }}>
            <span className="t-label text-navy">Name</span>
            <input required type="text" placeholder="Enter your name" className="field-input" />
          </label>
          <label className="stack-8" style={{ width: "100%" }}>
            <span className="t-label text-navy">Work email</span>
            <input required type="email" placeholder="Enter your work email" className="field-input" />
          </label>
        </>
      )}
      <label className="stack-8" style={{ width: "100%" }}>
        <span className="t-label text-navy">Organization</span>
        <input type="text" placeholder="Enter your organization" className="field-input" />
      </label>
      <label className="stack-8" style={{ width: "100%" }}>
        <span className="t-label text-navy">Enquiry</span>
        <textarea
          required
          rows={5}
          placeholder={enquiryPlaceholder}
          className="field-textarea"
          style={{ minHeight: 144 }}
        />
      </label>
      <p className="t-caption text-slate">Privacy notice to be provided.</p>
      <button type="submit" className="btn btn-primary">
        {buttonLabel}
      </button>
    </form>
  );
}

export function NewsletterForm({ variant = "banner" }: { variant?: "banner" | "sidebar" }) {
  const [subscribed, setSubscribed] = useState(false);

  if (subscribed) {
    return (
      <p className={`t-body ${variant === "banner" ? "text-white" : "text-navy"}`}>
        Thank you for subscribing to Bioluce updates.
      </p>
    );
  }

  if (variant === "sidebar") {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSubscribed(true);
        }}
        className="stack-16"
        style={{ width: "100%", alignItems: "flex-start" }}
      >
        <input
          required
          type="email"
          placeholder="Enter your work email"
          className="field-input"
          style={{ padding: 12, fontSize: 14 }}
        />
        <button type="submit" className="btn btn-primary">
          Subscribe
        </button>
        <p className="t-caption text-slate">Privacy notice to be provided.</p>
      </form>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSubscribed(true);
      }}
      className="stack-12"
      style={{ width: "100%" }}
    >
      <div style={{ display: "flex", gap: 12, alignItems: "center", width: "100%", flexWrap: "wrap" }}>
        <input
          required
          type="email"
          placeholder="Enter your work email"
          className="field-input"
          style={{ flex: "1 1 220px", padding: 14 }}
        />
        <button type="submit" className="btn btn-white">
          Subscribe
        </button>
      </div>
      <p className="t-caption text-white">Privacy notice to be provided.</p>
    </form>
  );
}

export function CopyArticleLinkButton() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
    }
  };

  return (
    <button type="button" onClick={handleCopy} className="btn btn-outline">
      {copied ? "Copied link" : "Copy link"}
    </button>
  );
}

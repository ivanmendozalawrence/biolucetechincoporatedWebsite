"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BioluceHorizontalLogo, BioluceFooterWordmark } from "@/components/BrandMarks";
import { BIOLUCE_EASE, RevealSection } from "@/components/motion/MotionPrimitives";

const MAIN_NAV_ITEMS = [
  { label: "Products", href: "/products", matchPrefix: ["/products", "/catalogue"] },
  { label: "Sectors", href: "/sectors", matchPrefix: ["/sectors"] },
  { label: "Resources", href: "/resources", matchPrefix: ["/resources"] },
  { label: "About us", href: "/about", matchPrefix: ["/about", "/newsroom"] },
  { label: "Careers", href: "/careers", matchPrefix: ["/careers"] },
];

export function BioluceNavigation() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header className="nav-bar" data-node-id="30:199" data-name="Bioluce website / Navigation">
      <div className="utility-strip" data-node-id="30:333" data-name="Utility strip">
        <div className="section-inner utility-inner t-caption">
          <p className="utility-tagline" data-node-id="30:334">
            Medical supplies &amp; laboratory equipment
          </p>
          <div className="utility-links" data-node-id="30:335">
            <Link href="/showroom">3D Showroom</Link>
            <Link href="/catalogue" data-node-id="30:336">
              Product catalogue
            </Link>
            <Link href="/contact" data-node-id="30:337">
              Make an enquiry
            </Link>
          </div>
        </div>
      </div>

      <div className="section-inner nav-main" data-node-id="30:338" data-name="Main navigation">
        <Link href="/" aria-label="Bioluce Home" className="nav-logo-link">
          <BioluceHorizontalLogo />
        </Link>

        <nav className="nav-links t-label" aria-label="Primary" data-node-id="30:359">
          {MAIN_NAV_ITEMS.map((item) => {
            const isActive = item.matchPrefix.some(
              (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
            );
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link ${isActive ? "nav-link-active" : ""}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <Link href="/contact" className="btn btn-primary nav-desktop-cta" data-node-id="30:365">
          Contact us
        </Link>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMobileOpen((v) => !v)}
        >
          <span className={`hamburger-line ${mobileOpen ? "hamburger-open-top" : ""}`} />
          <span className={`hamburger-line ${mobileOpen ? "hamburger-open-mid" : ""}`} />
          <span className={`hamburger-line ${mobileOpen ? "hamburger-open-bot" : ""}`} />
        </button>
      </div>

      {/* Responsive Mobile & Tablet Slide-down Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label="Mobile navigation"
            className="mobile-drawer"
            initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: BIOLUCE_EASE }}
          >
            <div className="section-inner mobile-drawer-inner">
              {MAIN_NAV_ITEMS.map((item) => {
                const isActive = item.matchPrefix.some(
                  (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
                );
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`mobile-drawer-link t-label ${
                      isActive ? "mobile-drawer-link-active" : ""
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/showroom"
                className={`mobile-drawer-link t-label ${
                  pathname === "/showroom" ? "mobile-drawer-link-active" : ""
                }`}
              >
                3D Showroom
              </Link>
              <Link
                href="/catalogue"
                className={`mobile-drawer-link t-label ${
                  pathname === "/catalogue" ? "mobile-drawer-link-active" : ""
                }`}
              >
                Equipment catalogue
              </Link>
              <div style={{ paddingTop: 12 }}>
                <Link href="/contact" className="btn btn-primary" style={{ width: "100%" }}>
                  Contact us
                </Link>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

export function ClosingEnquiry() {
  return (
    <RevealSection
      className="section-band bg-white py-32"
      dataNodeId="30:200"
      dataName="Bioluce website / Closing enquiry"
    >
      <div className="section-inner">
        <div className="closing-card" data-node-id="30:367" data-name="Closing enquiry card">
          <div className="stack-16" data-node-id="30:368">
            <h2 className="t-h1 text-white" data-node-id="30:369">
              Equip your laboratory
            </h2>
            <div className="t-body text-white" data-node-id="30:370">
              <p>Tell Bioluce what your laboratory needs.</p>
              <p>Start with a conversation or explore the product range.</p>
            </div>
          </div>
          <div className="stack-12" style={{ flexShrink: 0 }} data-node-id="30:371">
            <Link href="/contact" className="btn btn-white" data-node-id="30:372">
              Talk to Bioluce
            </Link>
            <Link href="/products" className="arrow-cta text-white" data-node-id="30:374">
              Browse products &rarr;
            </Link>
          </div>
        </div>
      </div>
    </RevealSection>
  );
}

export function BioluceFooter() {
  return (
    <footer className="footer-band" data-node-id="30:201" data-name="Bioluce website / Footer">
      <div className="section-inner footer-inner">
        <div className="footer-columns" data-node-id="30:375">
          <div className="stack-24" data-node-id="30:376">
            <Link href="/" aria-label="Bioluce Home">
              <BioluceFooterWordmark />
            </Link>
            <div className="t-body text-white" data-node-id="30:380">
              <p>Medical supplies &amp;</p>
              <p>laboratory equipment</p>
            </div>
            <p className="t-caption text-white" data-node-id="30:381">
              Contact details to be provided.
            </p>
          </div>

          <div className="footer-col-links" data-node-id="30:382">
            <p className="t-label text-white" data-node-id="30:383">
              Product
            </p>
            <Link href="/products" className="t-body text-white" data-node-id="30:384">
              All products
            </Link>
            <Link href="/catalogue?category=Instruments" className="t-body text-white" data-node-id="30:385">
              Laboratory instruments
            </Link>
            <Link href="/products/clinical-chemistry" className="t-body text-white" data-node-id="30:386">
              Reagents &amp; test kits
            </Link>
            <Link href="/catalogue" className="t-body text-white" data-node-id="30:387">
              Product catalogue
            </Link>
          </div>

          <div className="footer-col-links" data-node-id="30:388">
            <p className="t-label text-white" data-node-id="30:389">
              Company
            </p>
            <Link href="/about" className="t-body text-white" data-node-id="30:390">
              About us
            </Link>
            <Link href="/sectors" className="t-body text-white" data-node-id="30:391">
              Sectors
            </Link>
            <Link href="/careers" className="t-body text-white" data-node-id="30:392">
              Careers
            </Link>
            <Link href="/contact" className="t-body text-white" data-node-id="30:393">
              Contact us
            </Link>
          </div>

          <div className="footer-col-links" data-node-id="30:394">
            <p className="t-label text-white" data-node-id="30:395">
              Resources
            </p>
            <Link href="/resources" className="t-body text-white" data-node-id="30:396">
              All resources
            </Link>
            <Link href="/resources/laboratory-equipment-guide" className="t-body text-white" data-node-id="30:397">
              Equipment selection
            </Link>
            <Link href="/service-coverage" className="t-body text-white" data-node-id="30:398">
              Support
            </Link>
            <Link href="/contact" className="t-body text-white" data-node-id="30:399">
              Make an enquiry
            </Link>
          </div>
        </div>

        <div className="stack-24" data-node-id="30:400">
          <div className="footer-divider" data-node-id="30:401" />
          <div className="footer-legal-row t-caption text-white" data-node-id="30:402">
            <p className="footer-legal-copy" data-node-id="30:403">
              &copy; 2026 Bioluce
            </p>
            <Link href="/contact" data-node-id="30:404">
              Privacy
            </Link>
            <Link href="/contact" data-node-id="30:405">
              Terms
            </Link>
            <Link href="/contact" data-node-id="30:406">
              Cookies
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

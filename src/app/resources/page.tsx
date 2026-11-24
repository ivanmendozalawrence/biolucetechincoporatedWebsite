import React from "react";
import { PageTransition } from "@/components/motion/MotionPrimitives";
import { ClosingEnquiry } from "@/components/SiteChrome";
import { ResourcesClient } from "./ResourcesClient";

export default function ResourcesPage() {
  return (
    <PageTransition>
      <div data-node-id="35:4089" data-name="08 · Resources — Bioluce website">
        <ResourcesClient />
        <ClosingEnquiry />
      </div>
    </PageTransition>
  );
}

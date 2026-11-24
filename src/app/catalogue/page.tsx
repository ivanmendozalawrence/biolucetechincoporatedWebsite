import React from "react";
import { PageTransition } from "@/components/motion/MotionPrimitives";
import { ClosingEnquiry } from "@/components/SiteChrome";
import { CatalogueClient } from "./CatalogueClient";

export default function EquipmentCataloguePage() {
  return (
    <PageTransition>
      <div data-node-id="35:3884" data-name="06 · Equipment catalogue — Bioluce website">
        <CatalogueClient />
        <ClosingEnquiry />
      </div>
    </PageTransition>
  );
}

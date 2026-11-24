import React from "react";
import { PageTransition } from "@/components/motion/MotionPrimitives";
import { ClosingEnquiry } from "@/components/SiteChrome";
import { ShowroomClient } from "./ShowroomClient";

export default function ShowroomPage() {
  return (
    <PageTransition>
      <div data-name="Bioluce 3D Product Showroom">
        <ShowroomClient />
        <ClosingEnquiry />
      </div>
    </PageTransition>
  );
}

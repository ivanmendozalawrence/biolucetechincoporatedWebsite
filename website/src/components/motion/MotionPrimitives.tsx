"use client";

import React from "react";
import { motion, useReducedMotion, type Variants } from "motion/react";

export const BIOLUCE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const REVEAL_DURATION = 0.52;
export const STAGGER_STEP = 0.065;

const gridVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: STAGGER_STEP,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: REVEAL_DURATION,
      ease: BIOLUCE_EASE,
    },
  },
};

export function PageTransition({ children }: { children: React.ReactNode }) {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) {
    return <>{children}</>;
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, ease: BIOLUCE_EASE }}
    >
      {children}
    </motion.div>
  );
}

export function RevealSection({
  children,
  className,
  delay = 0,
  dataNodeId,
  dataName,
  id,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  dataNodeId?: string;
  dataName?: string;
  id?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) {
    return (
      <section id={id} className={className} data-node-id={dataNodeId} data-name={dataName}>
        {children}
      </section>
    );
  }
  return (
    <motion.section
      id={id}
      className={className}
      data-node-id={dataNodeId}
      data-name={dataName}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: REVEAL_DURATION, delay, ease: BIOLUCE_EASE }}
    >
      {children}
    </motion.section>
  );
}

export function StaggerGrid({
  children,
  className,
  dataNodeId,
  dataName,
}: {
  children: React.ReactNode;
  className?: string;
  dataNodeId?: string;
  dataName?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) {
    return (
      <div className={className} data-node-id={dataNodeId} data-name={dataName}>
        {children}
      </div>
    );
  }
  return (
    <motion.div
      className={className}
      data-node-id={dataNodeId}
      data-name={dataName}
      variants={gridVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
  interactive = false,
  dataNodeId,
  dataName,
}: {
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
  dataNodeId?: string;
  dataName?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) {
    return (
      <div className={className} data-node-id={dataNodeId} data-name={dataName}>
        {children}
      </div>
    );
  }
  return (
    <motion.div
      className={className}
      data-node-id={dataNodeId}
      data-name={dataName}
      variants={itemVariants}
      whileHover={interactive ? { y: -4, transition: { duration: 0.2, ease: BIOLUCE_EASE } } : undefined}
    >
      {children}
    </motion.div>
  );
}

export function FloatingHelix({
  children,
  className,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) {
    return (
      <div className={className} style={style}>
        {children}
      </div>
    );
  }
  return (
    <motion.div
      className={className}
      style={style}
      animate={{ y: [0, -5, 0] }}
      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
    >
      {children}
    </motion.div>
  );
}

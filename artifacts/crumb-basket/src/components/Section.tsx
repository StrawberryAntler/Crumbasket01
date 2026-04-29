import { motion, useReducedMotion } from "framer-motion";
import { ReactNode } from "react";

type SectionProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  amount?: number;
  id?: string;
};

/**
 * Standard page section with a smooth, in-view entrance animation.
 *
 * Use this for every top-level <section> on every page so the
 * scroll experience stays consistent across the site.
 */
export function Section({
  children,
  className,
  delay = 0,
  y = 24,
  amount = 0.15,
  id,
}: SectionProps) {
  const reduce = useReducedMotion();

  if (reduce) {
    return (
      <section id={id} className={className}>
        {children}
      </section>
    );
  }

  return (
    <motion.section
      id={id}
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount, margin: "-80px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.section>
  );
}

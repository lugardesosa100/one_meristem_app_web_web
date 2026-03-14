"use client";

import { ReactNode } from "react";
import { motion } from "motion/react";
import { scaleIn, staggerContainer, staggerItem } from "./animation-variants";

interface AnimatedFormProps {
  children: ReactNode;
}

export function AnimatedForm({ children }: AnimatedFormProps) {
  return (
    <motion.div
      className="flex w-full flex-1 flex-col rounded-lg border-meristem-grey-200 bg-white p-6 shadow-lg dark:bg-dark-700 lg:p-16"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

export function AnimatedFormField({ children }: { children: ReactNode }) {
  return <motion.div variants={staggerItem}>{children}</motion.div>;
}

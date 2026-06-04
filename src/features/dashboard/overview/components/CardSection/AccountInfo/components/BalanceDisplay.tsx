"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import Counter from "@/components/counter";

interface BalanceDisplayProps {
  balance: number;
}

/**
 * Compute digit places array based on balance magnitude.
 * e.g. $0 → [1], $144 → [100, 10, 1], $12500 → [10000, 1000, 100, 10, 1]
 */
function getPlaces(value: number): number[] {
  const absVal = Math.abs(value);
  if (absVal < 1) return [1];
  const digits = Math.floor(Math.log10(absVal)) + 1;
  return Array.from({ length: digits }, (_, i) => Math.pow(10, digits - 1 - i));
}

/**
 * Balance display with animated counter
 */
export function BalanceDisplay({ balance }: BalanceDisplayProps) {
  const places = useMemo(() => getPlaces(balance), [balance]);

  return (
    <motion.div
      className="mb-3 sm:mb-4 md:mb-6 text-start"
      initial={false}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.3, type: "spring", duration: 0.6 }}
    >
      {/* Mobile balance: 32px */}
      <div className="flex items-center text-[var(--color-text-primary)] font-semibold leading-none md:hidden">
        <div style={{ height: 32 }} className="flex items-center">
          <span style={{ fontSize: 32, lineHeight: 1 }} className="mr-1">$</span>
        </div>
        <Counter
          value={balance}
          places={places}
          fontSize={32}
          padding={0}
          gap={0}
          textColor="var(--color-text-primary)"
          fontWeight={600}
          speed={2}
          decimalPlaces={2}
        />
        <div style={{ height: 32 }} className="flex items-end pb-[6px] ml-2">
          <motion.span
            className="text-[var(--color-text-muted)] text-[12px]"
            initial={false}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.3 }}
          >
            USD
          </motion.span>
        </div>
      </div>
      {/* Desktop balance: 40px */}
      <div className="hidden md:flex items-center text-[var(--color-text-primary)] font-semibold leading-none">
        <div style={{ height: 40 }} className="flex items-center">
          <span style={{ fontSize: 40, lineHeight: 1 }} className="mr-1">$</span>
        </div>
        <Counter
          value={balance}
          places={places}
          fontSize={40}
          padding={0}
          gap={0}
          textColor="var(--color-text-primary)"
          fontWeight={600}
          speed={2}
          decimalPlaces={2}
        />
        <div style={{ height: 40 }} className="flex items-end pb-[6px] ml-2">
          <motion.span
            className="text-[var(--color-text-muted)] text-[14px]"
            initial={false}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.3 }}
          >
            USD
          </motion.span>
        </div>
      </div>
    </motion.div>
  );
}

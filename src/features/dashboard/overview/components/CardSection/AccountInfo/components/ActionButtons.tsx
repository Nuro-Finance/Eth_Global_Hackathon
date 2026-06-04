"use client";

import { Button } from "@/components/ui/button";
import { Wallet, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useMyCardFirstTimePrimaryCta } from "@/features/dashboard/my-card-1/hooks/useMyCardFirstTimePrimaryCta";

interface ActionButtonsProps {
  isFrozen?: boolean;
  onToggleFreeze?: () => void;
  cardColor?: string;
  onReloadClick?: () => void;
  onWithdrawClick?: () => void;
}

export function ActionButtons({
  cardColor,
  onReloadClick,
  onWithdrawClick,
}: ActionButtonsProps) {
  const { isFirstTimeUser, label, handleClick, disabled } =
    useMyCardFirstTimePrimaryCta(onReloadClick);
  const isOrangeTheme = cardColor?.includes("var(--color-primary)");

  const primaryCtaClass = cn(
    "h-12 px-6 text-sm font-bold rounded-[14px] transition-all duration-300 flex items-center justify-center gap-2 border-none hover:-translate-y-[2px]",
    isOrangeTheme
      ? "bg-[var(--color-bg-qr-container)] text-[var(--color-button-text)] hover:bg-[var(--color-bg-qr-container)]/90 shadow-lg shadow-[var(--color-bg-qr-container)]/10"
      : "bg-[var(--color-primary)] text-[var(--color-text-on-primary)] hover:bg-[var(--color-primary)]/90 shadow-lg shadow-[var(--color-primary)]/10",
  );

  if (isFirstTimeUser) {
    return (
      <div className={cn("mt-4 w-full")}>
        <Button
          onClick={handleClick}
          disabled={disabled}
          className={cn(primaryCtaClass, "w-full")}
        >
          <span>{label}</span>
          <ChevronRight
            className={cn(
              "w-4 h-4 shrink-0 transition-transform",
              isOrangeTheme
                ? "text-[var(--color-button-text)]"
                : "text-[var(--color-text-on-primary)]",
            )}
          />
        </Button>
      </div>
    );
  }

  return (
    <div className={cn("flex items-center justify-start gap-3 mt-4 w-full")}>
      <Button onClick={onReloadClick} className={cn(primaryCtaClass, "flex-[1.8]")}>
        <span>Reload Card</span>
        <ChevronRight
          className={cn(
            "w-4 h-4 shrink-0 transition-transform",
            isOrangeTheme
              ? "text-[var(--color-button-text)]"
              : "text-[var(--color-text-on-primary)]",
          )}
        />
      </Button>

      <button
        onClick={onWithdrawClick}
        className={cn(
          "group flex-1 h-12 px-4 text-sm font-semibold rounded-[14px] flex items-center justify-center gap-2 border border-[var(--color-text-primary)] dark:border-[var(--color-text-primary)]/60 dark:opacity-60 bg-transparent text-[var(--color-text-primary)] dark:hover:opacity-100 dark:hover:text-white dark:hover:border-white hover:bg-[var(--color-bg-input-hover)] dark:hover:bg-transparent transition-all duration-300 hover:-translate-y-[2px] outline-none cursor-pointer transform-gpu",
        )}
      >
        <Wallet className="w-4 h-4 shrink-0 transition-none" />
        <span>Withdraw</span>
      </button>
    </div>
  );
}

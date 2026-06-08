"use client";

import { AccountHeader, BalanceDisplay, ActionButtons } from "./components";
import { useAccountBalance } from "./hooks";
import { cn } from "@/lib/utils";
import type { CardSectionLayout } from "../types";

interface AccountInfoProps {
  onAddCard?: () => void;
  isFrozen?: boolean;
  onToggleFreeze?: () => void;
  cardName?: string;
  cardColor?: string;
  onReloadClick?: () => void;
  onWithdrawClick?: () => void;
  layout?: CardSectionLayout;
  /** md1 squish: summary = title+balance only; actions = button row under card+numbers */
  squishPart?: "summary" | "actions";
}

export default function AccountInfo({
  onAddCard,
  isFrozen,
  onToggleFreeze,
  cardName,
  cardColor,
  onReloadClick,
  onWithdrawClick,
  layout = "standard",
  squishPart,
}: AccountInfoProps) {
  const { balance } = useAccountBalance();

  const isSquish = layout === "squish";

  if (isSquish && squishPart === "actions") {
    return (
      <ActionButtons
        isFrozen={isFrozen}
        onToggleFreeze={onToggleFreeze}
        cardColor={cardColor}
        onReloadClick={onReloadClick}
        onWithdrawClick={onWithdrawClick}
        layout={layout}
      />
    );
  }

  if (isSquish && squishPart === "summary") {
    return (
      <div className="flex min-w-0 flex-1 flex-col justify-center">
        <AccountHeader
          onAddCard={onAddCard}
          cardName={cardName}
          isFrozen={isFrozen}
          layout={layout}
        />
        <BalanceDisplay balance={balance} layout={layout} />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex w-full min-w-0 flex-col",
        isSquish ? "min-w-0 flex-1" : "flex-1 lg:w-auto lg:min-w-[280px]",
      )}
    >
      <AccountHeader
        onAddCard={onAddCard}
        cardName={cardName}
        isFrozen={isFrozen}
        layout={layout}
      />
      <BalanceDisplay balance={balance} layout={layout} />
      <ActionButtons
        isFrozen={isFrozen}
        onToggleFreeze={onToggleFreeze}
        cardColor={cardColor}
        onReloadClick={onReloadClick}
        onWithdrawClick={onWithdrawClick}
        layout={layout}
      />
    </div>
  );
}

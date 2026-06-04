"use client";

import { AccountHeader, BalanceDisplay, ActionButtons } from "./components";
import { useAccountBalance } from "./hooks";

interface AccountInfoProps {
  onAddCard?: () => void;
  isFrozen?: boolean;
  onToggleFreeze?: () => void;
  cardName?: string;
  cardColor?: string;
  onReloadClick?: () => void;
  onWithdrawClick?: () => void;
}

/**
 * AccountInfo - Displays account details with balance and action buttons
 */
export default function AccountInfo({ onAddCard, isFrozen, onToggleFreeze, cardName, cardColor, onReloadClick, onWithdrawClick }: AccountInfoProps) {
  const { balance } = useAccountBalance();

  return (
    <div className="flex-1 flex flex-col w-full lg:w-auto lg:min-w-[280px]">
      <AccountHeader onAddCard={onAddCard} cardName={cardName} isFrozen={isFrozen} />
      <BalanceDisplay balance={balance} />
      <ActionButtons
        isFrozen={isFrozen}
        onToggleFreeze={onToggleFreeze}
        cardColor={cardColor}
        onReloadClick={onReloadClick}
        onWithdrawClick={onWithdrawClick}
      />
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { useLocale } from "next-intl";
import { cn } from "@/lib/utils";
import { CreditCard } from "@/components";
import { useCardSwap, useCardPositions } from "./hooks";
import { CardData } from "./config/cardStack.config";
import type { CardSectionLayout } from "../types";

interface CardStackProps {
  cards: CardData[];
  cardColor?: string;
  isFrozen?: boolean;
  layout?: CardSectionLayout;
}

export default function CardStack({ cards, cardColor, isFrozen, layout = "standard" }: CardStackProps) {
  const isSquish = layout === "squish";
  const isFlat = layout === "flat";
  const [narrowViewport, setNarrowViewport] = useState(false);
  const locale = useLocale();
  const isRtl = locale === "ar";
  const totalCards = cards.length;
  /** Tilt only on standard (md3/xl). md1 squish + md2 flat stay square. */
  const flatCard = isSquish || isFlat || narrowViewport;

  useEffect(() => {
    const check = () => setNarrowViewport(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const { activeCardIndex, isAnimating, handleCardSwap } =
    useCardSwap(totalCards);
  const { getCardPosition, cardVariants } = useCardPositions(isRtl, totalCards, flatCard);

  const getStackIndex = (cardIndex: number): number => {
    const diff = cardIndex - activeCardIndex;
    if (diff >= 0) return diff;
    return totalCards + diff;
  };

  const sortedCards = [...cards]
    .map((card, index) => ({ card, originalIndex: index }))
    .sort(
      (a, b) => getStackIndex(b.originalIndex) - getStackIndex(a.originalIndex),
    );

  return (
    <div
      className={cn(
        "relative z-10 flex w-full perspective-[1000px]",
        isSquish
          ? "mb-0 mt-0 h-[108px] w-[172px] shrink-0 items-center justify-center"
          : "mb-2 flex items-center justify-center sm:-mt-8 sm:h-[240px] md:mt-0 md:mb-0 md:h-auto",
      )}
    >
      <div
        className={cn(
          "relative mx-auto shrink-0",
          isSquish
            ? "h-[108px] w-[172px]"
            : "h-[164px] w-[260px] sm:h-[189px] sm:w-[300px] md:mx-0 md:h-[151px] md:w-[240px] xl:h-[176px] xl:w-[280px] 2xl:h-[202px] 2xl:w-[320px]",
        )}
        style={{
          perspective: "1000px",
          transformStyle: "preserve-3d",
          willChange: "transform",
          transform: "translate3d(0, 0, 0)",
        }}
      >
        <AnimatePresence mode="sync">
          {sortedCards.map(({ card, originalIndex }) => {
            const stackIndex = getStackIndex(originalIndex);
            const isFront = stackIndex === 0;
            const position = getCardPosition(stackIndex);

            if (!isFront) return null;

            return (
              <CreditCard
                key={card.id}
                {...card}
                gradient={cardColor || card.gradient}
                animated
                isFront={isFront}
                isAnimating={isAnimating}
                cardVariants={cardVariants}
                cardPosition={position}
                isRtl={isRtl}
                onSwap={handleCardSwap}
                isFrozen={isFrozen}
                className={isSquish ? "!h-[108px] !w-[172px]" : undefined}
              />
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}

import { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { useLocale } from "next-intl";
import { CreditCard } from "@/components";
import { useCardSwap, useCardPositions } from "./hooks";
import { CardData } from "./config/cardStack.config";

interface CardStackProps {
  cards: CardData[];
  cardColor?: string;
  isFrozen?: boolean;
}

/**
 * CardStack - Animated stack of credit cards with swap functionality
 * Supports unlimited number of cards with proper stacking animation
 */
export default function CardStack({ cards, cardColor, isFrozen }: CardStackProps) {
  const [isMobile, setIsMobile] = useState(false);
  const locale = useLocale();
  const isRtl = locale === "ar";
  const totalCards = cards.length;

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const { activeCardIndex, isAnimating, handleCardSwap } =
    useCardSwap(totalCards);
  const { getCardPosition, cardVariants } = useCardPositions(isRtl, totalCards, isMobile);

  // Calculate stack order - cards are ordered based on their distance from activeCardIndex
  const getStackIndex = (cardIndex: number): number => {
    const diff = cardIndex - activeCardIndex;
    if (diff >= 0) return diff;
    return totalCards + diff;
  };

  // Sort cards by stack index (front to back) for proper rendering order
  const sortedCards = [...cards]
    .map((card, index) => ({ card, originalIndex: index }))
    .sort(
      (a, b) => getStackIndex(b.originalIndex) - getStackIndex(a.originalIndex)
    );

  return (
    <div className="relative w-full h-[180px] sm:h-[240px] flex items-center justify-center sm:-mt-8 md:mt-0 md:h-auto perspective-[1000px] z-10 mb-2">
      <div
        className="relative w-[260px] h-[164px] sm:w-[300px] sm:h-[189px] md:w-[240px] md:h-[151px] lg:w-[240px] lg:h-[151px] xl:w-[280px] xl:h-[176px] 2xl:w-[320px] 2xl:h-[202px] mx-auto md:mx-0"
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

            // Only render the front card (no stack)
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
              />
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";

let intervalId: ReturnType<typeof setInterval> | null = null;

type Card = {
  id: number;
  name: string;
  designation: string;
  content: React.ReactNode;
};

export const CardStack = ({
  items,
  offset,
  scaleFactor,
}: {
  items: Card[];
  offset?: number;
  scaleFactor?: number;
}) => {
  const CARD_OFFSET = offset || 10;
  const SCALE_FACTOR = scaleFactor || 0.06;
  const [cards, setCards] = useState<Card[]>(items);

  useEffect(() => {
    intervalId = setInterval(() => {
      setCards((prevCards: Card[]) => {
        const newArray = [...prevCards];
        newArray.unshift(newArray.pop()!);
        return newArray;
      });
    }, 5000);

    return () => {
      if (intervalId) clearInterval(intervalId);
      intervalId = null;
    };
  }, []);

  return (
    <div className="relative h-72 w-72 md:h-72 md:w-[30rem]">
      {cards.map((card, index) => {
        return (
          <motion.div
            key={card.id}
            className="absolute flex h-72 w-72 flex-col justify-between rounded-3xl border border-white/30 bg-[#0b0b0b] p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.18),0_0_24px_rgba(255,255,255,0.16),0_18px_30px_rgba(0,0,0,0.5)] md:h-72 md:w-[30rem]"
            style={{
              transformOrigin: "top center",
            }}
            animate={{
              top: index * -CARD_OFFSET,
              scale: 1 - index * SCALE_FACTOR,
              zIndex: cards.length - index,
            }}
          >
            <div className="font-normal text-neutral-200">{card.content}</div>
            <div>
              <p className="font-medium text-white">{card.name}</p>
              <p className="font-normal text-neutral-400">{card.designation}</p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

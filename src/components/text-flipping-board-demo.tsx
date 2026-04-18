"use client";

import React, { useCallback, useEffect, useState } from "react";
import { TextFlippingBoard } from "@/components/ui/text-flipping-board";

type TextFlippingBoardDemoProps = {
  messages: string[];
  intervalMs?: number;
};

export default function TextFlippingBoardDemo({ messages, intervalMs = 6000 }: TextFlippingBoardDemoProps) {
  const safeMessages = messages.length ? messages : ["NO DATA"];
  const [msgIdx, setMsgIdx] = useState(0);

  const next = useCallback(() => setMsgIdx((i) => (i + 1) % safeMessages.length), [safeMessages.length]);

  useEffect(() => {
    const id = setInterval(next, intervalMs);
    return () => clearInterval(id);
  }, [next, intervalMs]);

  return (
    <div className="flex w-full flex-col items-center justify-center gap-8 py-6 md:py-12">
      <TextFlippingBoard text={safeMessages[msgIdx]} className="w-full max-w-4xl" />
    </div>
  );
}

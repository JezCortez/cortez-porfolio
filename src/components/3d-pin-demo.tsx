"use client";

import React from "react";
import { PinContainer } from "@/components/ui/3d-pin";

export default function AnimatedPinDemo() {
  return (
    <div className="flex h-[28rem] w-full items-center justify-center md:h-[34rem]">
      <PinContainer title="My Links: /jezzy.app" href="https://jezzy.app" containerClassName="block h-[22rem] w-[20rem]">
        <div className="flex h-[20rem] w-[18rem] flex-col p-4 tracking-tight text-white/60 sm:basis-1/2">
          <h3 className="m-0 max-w-xs pb-2 text-base font-bold text-white">Jez Cortez</h3>
          <div className="m-0 p-0 text-sm font-normal text-neutral-300">
            Software Developer
          </div>
          <div className="mt-4 flex h-full w-full flex-1 overflow-hidden rounded-lg border border-white/20 bg-gradient-to-br from-zinc-900 via-zinc-700 to-zinc-500">
            <img
              src="/pfp.png"
              alt="Jez Cortez"
              className="h-full w-full object-cover grayscale contrast-125"
              draggable={false}
            />
          </div>
        </div>
      </PinContainer>
    </div>
  );
}

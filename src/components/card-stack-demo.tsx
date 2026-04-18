"use client";

import { CardStack } from "@/components/ui/card-stack";
import { cn } from "@/lib/utils";

export default function CardStackDemo() {
  return (
    <div className="flex h-[40rem] w-full items-center justify-center">
      <CardStack items={CARDS} />
    </div>
  );
}

export const Highlight = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <span className={cn("bg-white px-1 py-0.5 font-bold text-black", className)}>
      {children}
    </span>
  );
};

const CARDS = [
  {
    id: 0,
    name: "Engineering Focus",
    designation: "Frontend + Product",
    content: (
      <p>
        I build interfaces with <Highlight>clarity and speed</Highlight>, balancing aesthetics and maintainability.
      </p>
    ),
  },
  {
    id: 1,
    name: "Workflow",
    designation: "Design to Code",
    content: (
      <p>
        From rough wireframes to production, I iterate quickly with <Highlight>usable and testable</Highlight> outcomes.
      </p>
    ),
  },
  {
    id: 2,
    name: "Delivery",
    designation: "Web + Mobile",
    content: (
      <p>
        I ship products that are responsive, polished, and <Highlight>built for real users</Highlight>.
      </p>
    ),
  },
];

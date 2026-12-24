import * as React from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  alignment?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  title,
  subtitle,
  alignment = "center",
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col space-y-2 mb-10",
        {
          "items-center text-center": alignment === "center",
          "items-start text-left": alignment === "left",
        },
        className
      )}
    >
      <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary-900">
        {title}
      </h2>
      {subtitle && (
        <p className="text-gray-600 max-w-2xl text-lg">{subtitle}</p>
      )}
      <div
        className={cn("h-1 w-20 bg-accent-500 rounded-full mt-4", {
          "mx-auto": alignment === "center",
        })}
      />
    </div>
  );
}

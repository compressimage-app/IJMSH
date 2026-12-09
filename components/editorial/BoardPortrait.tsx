"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

function getInitials(name: string): string {
  const cleaned = name.replace(/^(Dr\.?|डॉ\.?)\s+/i, "").trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "IJ";
  if (parts.length === 1) return (parts[0] || "I").slice(0, 2).toUpperCase();
  const first = parts[0]?.[0] || "";
  const last = parts[parts.length - 1]?.[0] || "";
  return `${first}${last}`.toUpperCase();
}

export function BoardPortrait({
  src,
  name,
  size = "md",
  className,
}: {
  src?: string;
  name: string;
  size?: "lg" | "md";
  className?: string;
}) {
  const [failed, setFailed] = React.useState(false);

  const sizeClass =
    size === "lg" ? "h-24 w-24 sm:h-28 sm:w-28 text-2xl" : "h-20 w-20 text-lg";

  if (!src || failed) {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "flex shrink-0 items-center justify-center rounded-2xl border-2 border-[var(--gold)]/60 bg-[var(--navy)] font-display font-bold text-[var(--gold-solid)] shadow-sm",
          sizeClass,
          className
        )}
      >
        {getInitials(name)}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      onError={() => setFailed(true)}
      className={cn(
        "shrink-0 rounded-2xl border-2 border-[var(--gold)]/60 bg-[var(--surface)] object-cover object-top shadow-sm",
        sizeClass,
        className
      )}
    />
  );
}

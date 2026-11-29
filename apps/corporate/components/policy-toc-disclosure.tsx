"use client";

import { useState } from "react";
import type { PolicySection } from "../lib/corporate-data";
import { ChevronDownIcon } from "./icons";

export function PolicyTocDisclosure({
  sections,
}: {
  sections: readonly PolicySection[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-xl border border-border bg-surface p-4 lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-policy-toc"
        onClick={() => setOpen((prev) => !prev)}
        className="flex min-h-11 w-full items-center justify-between gap-3 text-left text-sm font-semibold text-navy"
      >
        <span>On this page</span>
        <ChevronDownIcon
          className={`size-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      <nav
        id="mobile-policy-toc"
        aria-label="Policy sections"
        hidden={!open}
        className="mt-3 border-t border-border pt-3"
      >
        <ul className="flex flex-col gap-2 text-sm">
          {sections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                onClick={() => setOpen(false)}
                className="inline-flex min-h-9 items-center text-navy hover:underline"
              >
                {section.heading}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import type { FaqTopicGroup } from "../lib/corporate-data";
import { ChevronDownIcon } from "./icons";

export function FaqAccordion({ topics }: { topics: readonly FaqTopicGroup[] }) {
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    "are-all-products-eggless": true,
  });

  const toggleItem = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="flex flex-col gap-12">
      {topics.map((topic) => (
        <section key={topic.id} id={topic.id} aria-labelledby={`topic-${topic.id}`}>
          <div className="border-b border-border pb-4">
            <h2
              id={`topic-${topic.id}`}
              className="font-display text-2xl font-medium tracking-[-0.02em] text-navy sm:text-3xl"
            >
              {topic.title}
            </h2>
            <p className="mt-1 text-sm text-cocoa">{topic.summary}</p>
          </div>

          <div className="divide-y divide-border">
            {topic.items.map((entry) => {
              const isOpen = Boolean(openIds[entry.id]);
              const panelId = `faq-panel-${entry.id}`;
              const buttonId = `faq-btn-${entry.id}`;

              return (
                <div key={entry.id} className="py-1">
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleItem(entry.id)}
                      className="flex min-h-13 w-full items-center justify-between gap-4 py-4 text-left text-base font-semibold text-navy transition-colors hover:text-cocoa"
                    >
                      <span className="min-w-0 break-words">{entry.question}</span>
                      <ChevronDownIcon
                        className={`size-5 shrink-0 text-cocoa transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  </h3>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    hidden={!isOpen}
                    className="min-w-0 break-words pb-5 pr-6 text-base leading-7 text-cocoa"
                  >
                    <p>{entry.answer}</p>
                    {entry.relatedHref && entry.relatedLabel ? (
                      <p className="mt-3">
                        <Link
                          href={entry.relatedHref}
                          className="text-sm font-semibold text-navy underline"
                        >
                          {entry.relatedLabel}
                        </Link>
                      </p>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

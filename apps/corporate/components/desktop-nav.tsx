"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "./corporate-shell";
import { ArrowUpRightIcon, ChevronDownIcon } from "./icons";

interface MegaMenuColumn {
  heading: string;
  links: readonly { label: string; href: string }[];
}

const CATEGORY_MEGA_MENUS: Record<string, readonly MegaMenuColumn[]> = {
  Shop: [
    {
      heading: "Collections",
      links: [
        { label: "Whole Cakes", href: "/categories/cakes" },
        { label: "Fresh Pastries", href: "/categories/pastries" },
        { label: "Whole Cheesecakes", href: "/categories/cheesecakes" },
        { label: "Cheesecake Slices", href: "/categories/cheesecake-slices" },
      ],
    },
    {
      heading: "Curated",
      links: [
        { label: "All Menu", href: "/shop" },
        { label: "Custom Celebration Cakes", href: "/custom-cakes" },
      ],
    },
  ],
  "Whole Cakes": [
    {
      heading: "Popular Flavours",
      links: [
        { label: "Belgian Chocolate Cake", href: "/products/belgian-chocolate-cake" },
        { label: "Lotus Biscoff Cake", href: "/products/lotus-biscoff-cake" },
        { label: "Rasmalai Cake", href: "/products/rasmalai-cake" },
        { label: "Classic New York Cheesecake", href: "/products/classic-new-york-cheesecake" },
      ],
    },
    {
      heading: "Bespoke",
      links: [
        { label: "All Whole Cakes", href: "/categories/cakes" },
        { label: "Multi-Tier Custom Cakes", href: "/custom-cakes" },
      ],
    },
  ],
};

export function DesktopNavLinks({ items }: { items: readonly NavItem[] }) {
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  return (
    <nav
      aria-label="Primary navigation"
      className="relative hidden lg:flex lg:items-center lg:gap-7"
      onMouseLeave={() => setOpenMenu(null)}
    >
      {items.map((item) => {
        if (item.external) {
          return (
            <a
              key={item.label}
              href={item.href}
              onMouseEnter={() => setOpenMenu(null)}
              className="inline-flex min-h-11 items-center gap-1 text-xs font-medium tracking-[0.12em] text-ivory/90 uppercase transition-colors hover:text-gold"
            >
              <span>{item.label}</span>
              <ArrowUpRightIcon className="size-3.5" />
            </a>
          );
        }

        const isActive =
          item.href === "/"
            ? pathname === "/"
            : item.href === "/shop"
              ? pathname === "/shop" || pathname.startsWith("/products/")
              : pathname.startsWith(item.href);

        const megaMenu = CATEGORY_MEGA_MENUS[item.label];

        return (
          <div
            key={item.label}
            className="relative"
            onMouseEnter={() => setOpenMenu(megaMenu ? item.label : null)}
          >
            <Link
              href={item.href}
              prefetch={true}
              aria-current={isActive ? "page" : undefined}
              onFocus={() => setOpenMenu(megaMenu ? item.label : null)}
              className={`inline-flex min-h-11 items-center gap-1 text-[11px] font-medium tracking-[0.16em] uppercase transition-colors ${
                isActive ? "text-gold" : "text-ivory/85 hover:text-gold"
              }`}
            >
              <span>{item.label}</span>
              {megaMenu ? <ChevronDownIcon className="size-3" /> : null}
            </Link>

            {megaMenu && openMenu === item.label ? (
              <div className="bakinfy-glass-floating bakinfy-glass-enter absolute left-0 top-full z-40 mt-2 w-[360px] rounded-2xl border border-border p-5 text-navy">
                <div className="grid grid-cols-2 gap-5">
                  {megaMenu.map((col) => (
                    <div key={col.heading}>
                      <p className="text-xs font-semibold tracking-[0.1em] text-cocoa uppercase">
                        {col.heading}
                      </p>
                      <ul className="mt-2.5 flex flex-col gap-1.5">
                        {col.links.map((link) => (
                          <li key={link.label}>
                            <Link
                              href={link.href}
                              prefetch={true}
                              onClick={() => setOpenMenu(null)}
                              className="block rounded-md py-1 text-xs font-medium text-navy hover:text-cocoa hover:underline"
                            >
                              {link.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        );
      })}
    </nav>
  );
}

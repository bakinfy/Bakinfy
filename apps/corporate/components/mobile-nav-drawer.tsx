"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "./corporate-shell";
import { ArrowUpRightIcon, CloseIcon, MenuIcon, SearchIcon } from "./icons";
import { OverlayPortal } from "./overlay-portal";
import { PwaInstallAction } from "./pwa-install-controls";
import { useStorefrontUi } from "./storefront-provider";

export function MobileNavDrawer({
  items,
  shopHref,
}: {
  items: readonly NavItem[];
  shopHref: string;
}) {
  const {
    isMobileNavOpen: open,
    setMobileNavOpen: setOpen,
    setSearchOpen,
  } = useStorefrontUi();
  const pathname = usePathname();
  const prevPathnameRef = useRef(pathname);

  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      if (open) setOpen(false);
    }
  }, [pathname, open, setOpen]);

  const handleClose = () => {
    setOpen(false);
  };

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="corporate-mobile-drawer"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        onClick={() => setOpen(!open)}
        className="bakinfy-pressable inline-flex size-10 shrink-0 items-center justify-center rounded-md text-ivory/90 transition-colors hover:text-gold"
      >
        {open ? <CloseIcon /> : <MenuIcon />}
      </button>

      <OverlayPortal
        open={open}
        onClose={handleClose}
        ariaLabel="Site navigation"
        align="right"
      >
        <div
          id="corporate-mobile-drawer"
          className="flex h-dvh w-[calc(100vw-2rem)] max-w-xs flex-col overscroll-contain border-l border-border bg-surface pb-[calc(1.25rem+env(safe-area-inset-bottom))] pl-5 pr-[max(1.25rem,env(safe-area-inset-right))] pt-[calc(1.25rem+env(safe-area-inset-top))] shadow-lifted"
        >
          <div className="flex items-center justify-between border-b border-border pb-4">
            <span className="font-display text-2xl font-semibold text-navy">
              BAKINFY
            </span>
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={handleClose}
              className="bakinfy-pressable inline-flex size-11 items-center justify-center rounded-md border border-border text-navy"
            >
              <CloseIcon />
            </button>
          </div>

            <div className="mt-4">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setSearchOpen(true);
                }}
                className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-semibold text-navy hover:border-gold"
              >
                <SearchIcon className="size-3.5" />
                <span>Search Menu</span>
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="mt-4 flex flex-1 flex-col gap-1 overflow-y-auto">
              {items.map((item) => {
                if (item.external) {
                  return (
                    <a
                      key={item.label}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="flex min-h-12 items-center justify-between rounded-md px-3 py-2 text-base font-medium text-navy hover:bg-background"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRightIcon className="size-4 text-cocoa" />
                    </a>
                  );
                }

                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : item.href === "/shop"
                      ? pathname === "/shop" ||
                        pathname.startsWith("/categories/") ||
                        pathname.startsWith("/products/")
                      : pathname.startsWith(item.href);

                return (
                  <div key={item.label}>
                    <Link
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setOpen(false)}
                      className={`flex min-h-11 items-center rounded-md px-3 py-2 text-base font-medium ${
                        isActive
                          ? "bg-background font-semibold text-navy"
                          : "text-navy hover:bg-background"
                      }`}
                    >
                      {item.label}
                    </Link>
                    {item.children && item.children.length > 0 ? (
                      <div className="mb-1 ml-3 flex flex-col border-l border-border pl-3">
                        {item.children.map((child) => {
                          const childActive = pathname.startsWith(child.href);
                          return (
                            <Link
                              key={child.href}
                              href={child.href}
                              aria-current={childActive ? "page" : undefined}
                              onClick={() => setOpen(false)}
                              className={`flex min-h-10 items-center rounded-md px-2.5 py-1.5 text-sm ${
                                childActive
                                  ? "bg-background font-semibold text-navy"
                                  : "text-cocoa hover:bg-background hover:text-navy"
                              }`}
                            >
                              {child.label}
                            </Link>
                          );
                        })}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </nav>

            <div className="border-t border-border pt-4">
              <PwaInstallAction
                variant="drawer"
                onAfterAction={() => setOpen(false)}
              />
              <Link
                href={shopHref}
                onClick={() => setOpen(false)}
                className="bakinfy-pressable flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-base font-semibold text-primary-foreground"
              >
                <span>Shop Bakery Menu</span>
              </Link>
            </div>
              </div>
      </OverlayPortal>
    </div>
  );
}

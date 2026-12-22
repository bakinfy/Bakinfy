export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: readonly BreadcrumbItem[] }) {
  // Visual breadcrumb trail intentionally removed across storefront;
  // SEO BreadcrumbList JSON-LD remains active on category & product pages.
  void items;
  return null;
}

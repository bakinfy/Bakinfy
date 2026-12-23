"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

const noopSubscribe = () => () => {};

export interface PreviewBagItem {
  key: string;
  slug: string;
  title: string;
  imageSrc: string;
  variantId: string;
  variantLabel: string;
  packDetail: string;
  unitPricePaise: number;
  cakeMessage?: string;
  flavourPreference?: string;
  deliveryDateLabel?: string;
  deliverySlotLabel?: string;
  quantity: number;
}

export interface SelectedServiceLocation {
  mode: "delivery" | "pickup";
  label: string;
  pincode: string;
  areaId?: string;
  deliveryFeePaise?: number;
  freeAbovePaise?: number | null;
  outletId?: string;
  outletName?: string;
  outletAddress?: string;
}

interface StorefrontContextValue {
  deliveryArea: string;
  setDeliveryArea: (area: string) => void;
  selectedLocation: SelectedServiceLocation | null;
  setSelectedLocation: (loc: SelectedServiceLocation | null) => void;
  isLocationModalOpen: boolean;
  setLocationModalOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  isMobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
  bagItems: readonly PreviewBagItem[];
  totalBagCount: number;
  subtotalPaise: number;
  isBagOpen: boolean;
  setBagOpen: (open: boolean) => void;
  addToBag: (
    item: Omit<PreviewBagItem, "key" | "quantity">,
    quantity?: number,
    openDrawer?: boolean,
  ) => void;
  updateBagQuantity: (key: string, delta: number) => void;
  updateBagItemMessage: (key: string, cakeMessage: string) => void;
  removeBagItem: (key: string) => void;
  clearBag: () => void;
  wishlistSlugs: readonly string[];
  toggleWishlist: (slug: string) => void;
  recentlyViewedSlugs: readonly string[];
  recordProductView: (slug: string) => void;
}

interface StorefrontUiContextValue {
  isLocationModalOpen: boolean;
  setLocationModalOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  isMobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
  isBagOpen: boolean;
  setBagOpen: (open: boolean) => void;
}

type StorefrontDataContextValue = Omit<
  StorefrontContextValue,
  keyof StorefrontUiContextValue
>;

const StorefrontUiContext = createContext<StorefrontUiContextValue | null>(null);
const StorefrontDataContext = createContext<StorefrontDataContextValue | null>(null);
const StorefrontContext = createContext<StorefrontContextValue | null>(null);

export function StorefrontProvider({ children }: { children: ReactNode }) {
  const isClientMounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  const [selectedLocation, setSelectedLocation] =
    useState<SelectedServiceLocation | null>(null);
  const [isLocationModalOpen, setLocationModalOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [isMobileNavOpen, setMobileNavOpen] = useState(false);
  const [bagItems, setBagItems] = useState<PreviewBagItem[]>([]);
  const [isBagOpen, setBagOpen] = useState(false);
  const [wishlistSlugs, setWishlistSlugs] = useState<string[]>([]);
  const [recentlyViewedSlugs, setRecentlyViewedSlugs] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const visibleLocation = isClientMounted ? selectedLocation : null;
  const visibleBagItems = useMemo(
    () => (isClientMounted ? bagItems : []),
    [isClientMounted, bagItems],
  );

  const deliveryArea = visibleLocation
    ? `${visibleLocation.label} (${visibleLocation.pincode})`
    : "";

  const setDeliveryArea = (area: string) => {
    setSelectedLocation((prev) =>
      area
        ? {
            mode: prev?.mode ?? "delivery",
            label: area,
            pincode: prev?.pincode ?? "",
            areaId: prev?.areaId,
            deliveryFeePaise: prev?.deliveryFeePaise,
            outletId: prev?.outletId,
            outletName: prev?.outletName,
            outletAddress: prev?.outletAddress,
          }
        : null,
    );
  };

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      try {
        const savedBag =
          window.localStorage.getItem("bakinfy_bag_v1") ??
          window.sessionStorage.getItem("bakinfy_bag_v1");
        if (savedBag) {
          const parsed = JSON.parse(savedBag) as PreviewBagItem[];
          if (Array.isArray(parsed)) setBagItems(parsed);
        }
        const savedLoc =
          window.localStorage.getItem("bakinfy_location_v2") ??
          window.sessionStorage.getItem("bakinfy_location_v2");
        if (savedLoc) {
          const parsedLoc = JSON.parse(savedLoc) as SelectedServiceLocation;
          if (parsedLoc?.label) setSelectedLocation(parsedLoc);
        }
      } catch {
        // Ignore storage access errors
      }
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem("bakinfy_bag_v1", JSON.stringify(bagItems));
      window.sessionStorage.removeItem("bakinfy_bag_v1");
      if (selectedLocation) {
        const serialized = JSON.stringify(selectedLocation);
        window.localStorage.setItem("bakinfy_location_v2", serialized);
        window.sessionStorage.setItem("bakinfy_location_v2", serialized);
      } else {
        window.localStorage.removeItem("bakinfy_location_v2");
        window.sessionStorage.removeItem("bakinfy_location_v2");
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [bagItems, selectedLocation, hydrated]);

  const addToBag = (
    item: Omit<PreviewBagItem, "key" | "quantity">,
    quantity = 1,
    openDrawer = true,
  ) => {
    const key = [
      item.slug,
      item.variantId,
      item.cakeMessage?.trim() ?? "",
      item.deliveryDateLabel ?? "",
      item.deliverySlotLabel ?? "",
    ].join("::");

    setBagItems((prev) => {
      const existing = prev.find((entry) => entry.key === key);
      if (existing) {
        return prev.map((entry) =>
          entry.key === key
            ? { ...entry, quantity: entry.quantity + quantity }
            : entry,
        );
      }
      return [...prev, { ...item, key, quantity }];
    });
    if (openDrawer) {
      setBagOpen(true);
    }
  };

  const updateBagQuantity = (key: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((entry) =>
          entry.key === key
            ? { ...entry, quantity: entry.quantity + delta }
            : entry,
        )
        .filter((entry) => entry.quantity > 0),
    );
  };

  const updateBagItemMessage = (key: string, cakeMessage: string) => {
    const cleanMsg = cakeMessage.trim().slice(0, 25);
    setBagItems((prev) => {
      const target = prev.find((entry) => entry.key === key);
      if (!target) return prev;
      const nextKey = [
        target.slug,
        target.variantId,
        cleanMsg,
        target.deliveryDateLabel ?? "",
        target.deliverySlotLabel ?? "",
      ].join("::");
      const duplicate =
        nextKey !== key ? prev.find((entry) => entry.key === nextKey) : undefined;
      if (duplicate) {
        return prev
          .filter((entry) => entry.key !== key)
          .map((entry) =>
            entry.key === nextKey
              ? { ...entry, quantity: entry.quantity + target.quantity }
              : entry,
          );
      }
      return prev.map((entry) =>
        entry.key === key
          ? {
              ...entry,
              key: nextKey,
              cakeMessage: cleanMsg || undefined,
            }
          : entry,
      );
    });
  };

  const removeBagItem = (key: string) => {
    setBagItems((prev) => prev.filter((entry) => entry.key !== key));
  };

  const clearBag = () => {
    setBagItems([]);
  };

  const toggleWishlist = (slug: string) => {
    setWishlistSlugs((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug],
    );
  };

  const recordProductView = (slug: string) => {
    setRecentlyViewedSlugs((prev) => [
      slug,
      ...prev.filter((item) => item !== slug),
    ].slice(0, 6));
  };

  const visibleWishlist = useMemo(
    () => (isClientMounted ? wishlistSlugs : []),
    [isClientMounted, wishlistSlugs],
  );
  const visibleRecent = useMemo(
    () => (isClientMounted ? recentlyViewedSlugs : []),
    [isClientMounted, recentlyViewedSlugs],
  );

  const totalBagCount = useMemo(
    () => visibleBagItems.reduce((sum, item) => sum + item.quantity, 0),
    [visibleBagItems],
  );

  const subtotalPaise = useMemo(
    () =>
      visibleBagItems.reduce(
        (sum, item) => sum + item.unitPricePaise * item.quantity,
        0,
      ),
    [visibleBagItems],
  );

  const dataValue = useMemo<StorefrontDataContextValue>(
    () => ({
      deliveryArea,
      setDeliveryArea,
      selectedLocation: visibleLocation,
      setSelectedLocation,
      bagItems: visibleBagItems,
      totalBagCount,
      subtotalPaise,
      addToBag,
      updateBagQuantity,
      updateBagItemMessage,
      removeBagItem,
      clearBag,
      wishlistSlugs: visibleWishlist,
      toggleWishlist,
      recentlyViewedSlugs: visibleRecent,
      recordProductView,
    }),
    [
      deliveryArea,
      visibleLocation,
      visibleBagItems,
      totalBagCount,
      subtotalPaise,
      visibleWishlist,
      visibleRecent,
    ],
  );

  const uiValue = useMemo<StorefrontUiContextValue>(
    () => ({
      isLocationModalOpen,
      setLocationModalOpen,
      isSearchOpen,
      setSearchOpen,
      isMobileNavOpen,
      setMobileNavOpen,
      isBagOpen,
      setBagOpen,
    }),
    [isLocationModalOpen, isSearchOpen, isMobileNavOpen, isBagOpen],
  );

  const value = useMemo<StorefrontContextValue>(
    () => ({
      ...dataValue,
      ...uiValue,
    }),
    [dataValue, uiValue],
  );

  return (
    <StorefrontUiContext.Provider value={uiValue}>
      <StorefrontDataContext.Provider value={dataValue}>
        <StorefrontContext.Provider value={value}>
          {children}
        </StorefrontContext.Provider>
      </StorefrontDataContext.Provider>
    </StorefrontUiContext.Provider>
  );
}

export function useStorefrontData() {
  const ctx = useContext(StorefrontDataContext);
  if (!ctx) {
    throw new Error("useStorefrontData must be used inside StorefrontProvider");
  }
  return ctx;
}

export function useStorefrontUi() {
  const ctx = useContext(StorefrontUiContext);
  if (!ctx) {
    throw new Error("useStorefrontUi must be used inside StorefrontProvider");
  }
  return ctx;
}

export function useStorefront() {
  const ctx = useContext(StorefrontContext);
  if (!ctx) {
    throw new Error("useStorefront must be used inside StorefrontProvider");
  }
  return ctx;
}

import { createContext, useContext, useState, useCallback, ReactNode } from "react";

export type ConciergeTab = "stylist" | "support";

interface OverlayContextType {
  cartDrawerOpen: boolean;
  quickViewProductId: string | null;
  conciergeOpen: boolean;
  conciergeTab: ConciergeTab;
  stylistPrefill: string;
  mobileMenuOpen: boolean;
  searchOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  openQuickView: (productId: string) => void;
  closeQuickView: () => void;
  openConcierge: (tab?: ConciergeTab, prefill?: string) => void;
  setConciergeTab: (tab: ConciergeTab) => void;
  closeConcierge: () => void;
  setMobileMenuOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  closeAll: () => void;
  hasBlockingOverlay: boolean;
}

const OverlayContext = createContext<OverlayContextType | undefined>(undefined);

export function OverlayProvider({ children }: { children: ReactNode }) {
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [quickViewProductId, setQuickViewProductId] = useState<string | null>(null);
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [conciergeTab, setConciergeTab] = useState<ConciergeTab>("stylist");
  const [stylistPrefill, setStylistPrefill] = useState("");
  const [mobileMenuOpen, setMobileMenuOpenState] = useState(false);
  const [searchOpen, setSearchOpenState] = useState(false);

  const closeAll = useCallback(() => {
    setCartDrawerOpen(false);
    setQuickViewProductId(null);
    setConciergeOpen(false);
    setMobileMenuOpenState(false);
    setSearchOpenState(false);
  }, []);

  const openCartDrawer = useCallback(() => {
    closeAll();
    setCartDrawerOpen(true);
  }, [closeAll]);

  const closeCartDrawer = useCallback(() => setCartDrawerOpen(false), []);

  const openQuickView = useCallback(
    (productId: string) => {
      closeAll();
      setQuickViewProductId(productId);
    },
    [closeAll],
  );

  const closeQuickView = useCallback(() => setQuickViewProductId(null), []);

  const openConcierge = useCallback(
    (tab: ConciergeTab = "stylist", prefill = "") => {
      closeAll();
      setConciergeTab(tab);
      if (prefill) setStylistPrefill(prefill);
      setConciergeOpen(true);
    },
    [closeAll],
  );

  const closeConcierge = useCallback(() => setConciergeOpen(false), []);

  const setMobileMenuOpen = useCallback(
    (open: boolean) => {
      if (open) closeAll();
      setMobileMenuOpenState(open);
    },
    [closeAll],
  );

  const setSearchOpen = useCallback(
    (open: boolean) => {
      if (open) closeAll();
      setSearchOpenState(open);
    },
    [closeAll],
  );

  const hasBlockingOverlay =
    cartDrawerOpen || Boolean(quickViewProductId) || conciergeOpen || mobileMenuOpen || searchOpen;

  return (
    <OverlayContext.Provider
      value={{
        cartDrawerOpen,
        quickViewProductId,
        conciergeOpen,
        conciergeTab,
        stylistPrefill,
        mobileMenuOpen,
        searchOpen,
        openCartDrawer,
        closeCartDrawer,
        openQuickView,
        closeQuickView,
        openConcierge,
        setConciergeTab,
        closeConcierge,
        setMobileMenuOpen,
        setSearchOpen,
        closeAll,
        hasBlockingOverlay,
      }}
    >
      {children}
    </OverlayContext.Provider>
  );
}

export function useOverlay() {
  const ctx = useContext(OverlayContext);
  if (!ctx) throw new Error("useOverlay must be used within OverlayProvider");
  return ctx;
}

import { Suspense, lazy } from "react";
import { Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { StoreProvider } from "@/context/StoreContext";
import { OrderProvider } from "@/context/OrderContext";
import { OverlayProvider } from "@/context/OverlayContext";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ScrollToTop } from "@/components/layout/ScrollToTop";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { QuickViewModal } from "@/components/product/QuickViewModal";
import { ConciergeDrawer } from "@/components/ai/ConciergeDrawer";
import { HomePage } from "@/pages/HomePage";
import { ShopPage } from "@/pages/ShopPage";
import { ProductDetailPage } from "@/pages/ProductDetailPage";
import { WishlistPage } from "@/pages/WishlistPage";
import { CartPage } from "@/pages/CartPage";
import { CheckoutPage } from "@/pages/CheckoutPage";
import { MyOrdersPage } from "@/pages/MyOrdersPage";
import { NotFoundPage } from "@/pages/NotFoundPage";

// Lazy-load /admin so Recharts stays out of the storefront bundle
const AdminPage = lazy(() =>
  import("@/pages/AdminPage").then((m) => ({ default: m.AdminPage })),
);

function AdminLoading() {
  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-28 rounded-2xl bg-studio animate-pulse" />
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <OrderProvider>
        <OverlayProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-full focus:bg-ink focus:text-white focus:text-sm focus:font-semibold"
          >
            Skip to main content
          </a>
          <ScrollToTop />
          <div className="min-h-screen flex flex-col bg-canvas text-ink">
            <SiteHeader />
            <main id="main-content" className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/shop" element={<ShopPage />} />
                <Route path="/product/:id" element={<ProductDetailPage />} />
                <Route path="/wishlist" element={<WishlistPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/my-orders" element={<MyOrdersPage />} />
                <Route
                  path="/admin"
                  element={
                    <Suspense fallback={<AdminLoading />}>
                      <AdminPage />
                    </Suspense>
                  }
                />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>
            <SiteFooter />
          </div>

          {/* Single-arbiter global overlays */}
          <CartDrawer />
          <QuickViewModal />
          <ConciergeDrawer />

          <Toaster
            position="top-center"
            offset={76}
            toastOptions={{
              style: {
                background: "#27252C",
                color: "#FCFBF8",
                border: "1px solid #3D3A44",
                borderRadius: "14px",
                fontSize: "13px",
                zIndex: 90,
              },
            }}
          />
        </OverlayProvider>
      </OrderProvider>
    </StoreProvider>
  );
}

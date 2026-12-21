import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** Reset scroll position only on pathname change so /shop filter params stay anchored. */
export function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);

  return null;
}

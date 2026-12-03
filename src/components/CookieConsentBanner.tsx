import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Cookie } from "lucide-react";

// Cookie consent (Dec 2026 audit, H2): Google Analytics is denied by
// default (gtag consent mode is set to 'denied' in index.html before the
// GA4 snippet loads). Analytics only starts if the visitor chooses
// Accept. The choice is remembered in localStorage so the banner does
// not ask again on every visit.
const CONSENT_KEY = "gz-cookie-consent";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

const CookieConsentBanner = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(CONSENT_KEY);
      if (!stored) {
        setVisible(true);
      } else if (stored === "granted") {
        // Returning visitor who accepted earlier: re-apply the grant so
        // analytics works on this page load too.
        window.gtag?.("consent", "update", { analytics_storage: "granted" });
      }
    } catch {
      // localStorage unavailable (private mode, etc.) — show the banner.
      setVisible(true);
    }
  }, []);

  const choose = (granted: boolean) => {
    try {
      localStorage.setItem(CONSENT_KEY, granted ? "granted" : "denied");
    } catch {
      // Ignore storage failures; the choice still applies for this visit.
    }
    window.gtag?.("consent", "update", {
      analytics_storage: granted ? "granted" : "denied",
    });
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80"
    >
      <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <Cookie className="h-5 w-5 shrink-0 text-muted-foreground mt-0.5" />
          <p className="text-sm text-muted-foreground leading-relaxed">
            We use cookies for analytics (Google Analytics) so we can see
            which products people love. Analytics is off until you accept.{" "}
            <Link to="/cookie-policy" className="underline underline-offset-2 text-foreground">
              Cookie Policy
            </Link>
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <Button size="sm" variant="outline" onClick={() => choose(false)}>
            Decline
          </Button>
          <Button size="sm" onClick={() => choose(true)}>
            Accept
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CookieConsentBanner;

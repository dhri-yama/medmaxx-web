/**
 * Google Analytics 4. Paste the Measurement ID (looks like G-XXXXXXXXXX) from
 * GA4 > Admin > Data streams. It is public by design (it is visible in every page's source).
 * Leave it empty and nothing is loaded or sent.
 */
export const GA_ID = "";

type Gtag = (...args: unknown[]) => void;

/** Send a custom event. Safe to call anywhere: does nothing until GA is loaded. */
export function track(name: string, params?: Record<string, string | number | boolean>) {
  if (typeof window === "undefined") return;
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  if (gtag) gtag("event", name, params);
}

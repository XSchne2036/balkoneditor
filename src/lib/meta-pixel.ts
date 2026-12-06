import { canTrack, onConsentChange, readChoice } from './consent';

const PIXEL_ID = '1502440765182775';
type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...a: unknown[]) => void; queue: unknown[]; loaded: boolean; version: string; push: unknown };
declare global { interface Window { fbq?: Fbq; _fbq?: Fbq } }

let loaded = false;

function load() {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  // Official Meta base code, run only after advertising consent.
  if (!window.fbq) {
    const n = function (...args: unknown[]) {
      n.callMethod ? n.callMethod(...args) : n.queue.push(args);
    } as Fbq;
    window.fbq = n; window._fbq = n;
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
    const t = document.createElement('script');
    t.async = true; t.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(t);
  }
  window.fbq('consent', 'grant');
  window.fbq('init', PIXEL_ID);
}

/** Sends a PageView when advertising consent allows it. */
export async function trackPageView() {
  if (!(await canTrack('advertising'))) return;
  load();
  window.fbq?.('track', 'PageView');
}

/** Follows consent changes in this and other tabs. */
export function watchPixelConsent(onGrant: () => void) {
  return onConsentChange(() => {
    if (readChoice('advertising') === 'granted' && (navigator as unknown as { globalPrivacyControl?: boolean }).globalPrivacyControl !== true) onGrant();
    else if (loaded) window.fbq?.('consent', 'revoke');
  });
}

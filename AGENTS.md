# Architecture

- Keep railing definitions data-driven: built-ins live in `src/lib/mrermin-data.ts`, while runtime entries from `public/config/gelaender.json` and an optional catalog API are merged by `src/lib/gelaender-catalog.ts`, so customers can add finishes without component changes.
- Compute compact stair clearance and landing extent together in `src/lib/stair-clearance.ts` so moving the handrail never creates a gap in the access deck.
- Render connected handrails as merged, rounded tube paths through `HandrailNetwork` so corners and stair transitions cannot accumulate exposed pipe ends.
- Keep UI translations in a shared dictionary and language store, separate from configuration IDs and geometry, so changing language never changes the configured balcony.
- Resolve saved language before country information; use browser region only as a documented fallback and never treat language or timezone as confirmed geolocation.
- Gate every ad/analytics tag (e.g. Meta Pixel in `src/lib/meta-pixel.ts`) on `canTrack` from `src/lib/consent.ts`; the single banner lives in `CookieConsent` so consent is never bypassed.

- Keep editor navigation, licensing information and tutorial in DOM-only components outside Stage3D; the embed query hides first-run onboarding, not configuration controls, so host pages retain the same editor.
- Keep consent redesigns in CookieConsent with existing purpose-specific save/read gates and equal accept/reject controls; presentation changes must not alter tracking permission.

- Keep permanent legal navigation in SiteLayout around routed pages, reserving its height so mobile editor controls remain accessible.
- Keep bilingual legal copy in src/lib/legal-content.ts and render it through LegalPage; never duplicate legal texts in editor dialogs.
- Label public balcony prices as demonstrations independently of software licence pricing; do not change manufacturer tax calculations to match the software provider.

- Render Three.js intrinsic elements through ThreeElements to strip DOM-only preview metadata without modifying geometry or global prototypes.
- Keep customer profile fields owner-only; license activation is server-owned and public embeds expose only active live-license branding.
- Keep subscription country prices and minimum term in shared licence rules; never infer billing country from browser language.

- PayPal license checkout is sandbox-only, with server-selected plan IDs and authenticated owner-scoped status checks; no test subscription grants a live embed.
- CustomerSession validates users with getUser and routes recovery links to the public reset page; all customer reads and writes stay protected by RLS.

- Share domain normalization between browser and PayPal handler via the pure license-domains helper; enforce the license domain limit on both server and table.
- Keep MrErmin as the sole editor; retired /classic and /c/* URLs redirect to /, and the former preset-only /admin redirects to /kunden, so old links cannot revive the rejected preset workflow.

- Keep customer-facing branding limited to Mr.Ermin and balkoneditor.de; retain accurate provider disclosures on privacy pages and platform-managed preview/auth integrations for operation.

- Keep model enquiries owner-scoped in model_requests and transfer contact details through an explicit customer-initiated WhatsApp link; saving never implies sending, payment or automatic 3D integration.

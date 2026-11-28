# Architecture

- Keep railing definitions data-driven: built-ins live in `src/lib/mrermin-data.ts`, while runtime entries from `public/config/gelaender.json` and an optional catalog API are merged by `src/lib/gelaender-catalog.ts`, so customers can add finishes without component changes.
- Compute compact stair clearance and landing extent together in `src/lib/stair-clearance.ts` so moving the handrail never creates a gap in the access deck.
- Render connected handrails as merged, rounded tube paths through `HandrailNetwork` in both configurators so corners and stair transitions cannot accumulate exposed pipe ends.

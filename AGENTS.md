# Architecture

- Keep railing definitions data-driven: built-ins live in `src/lib/mrermin-data.ts`, while runtime entries from `public/config/gelaender.json` and an optional catalog API are merged by `src/lib/gelaender-catalog.ts`, so customers can add finishes without component changes.

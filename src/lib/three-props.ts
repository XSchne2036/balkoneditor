// Editor metadata is for DOM elements, never Three.js property paths.
export function threeProps(props: Record<string, unknown>) {
  return Object.fromEntries(Object.entries(props).filter(([key]) => !key.startsWith('data-')));
}

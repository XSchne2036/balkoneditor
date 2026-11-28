/** Visualization clearance, not a structural certification. Units: metres. */
export const HANDRAIL_RADIUS = 0.03;
export const COMPACT_STAIR_OFFSET = 0.16;

export function compactStairLayout(width: number, depth: number, stairWidth: number, landingDepth: number, side: -1 | 1) {
  const front = depth / 2;
  const centerZ = front + COMPACT_STAIR_OFFSET + stairWidth / 2;
  return {
    x: side * (width / 2 - landingDepth / 2),
    stairX: side * (width / 2 - landingDepth),
    centerZ,
    landingZ: front + (stairWidth + COMPACT_STAIR_OFFSET) / 2,
    landingSpan: stairWidth + COMPACT_STAIR_OFFSET,
    innerRailZ: centerZ - stairWidth / 2,
    outerRailZ: centerZ + stairWidth / 2,
  };
}
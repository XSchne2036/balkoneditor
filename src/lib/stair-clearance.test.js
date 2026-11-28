import { describe, expect, test } from 'bun:test';
import { compactStairLayout, HANDRAIL_RADIUS } from './stair-clearance';

describe('Platzsparende Treppe', () => {
  for (const side of [-1, 1]) {
    test(`Handlauf bleibt außerhalb des Balkons (${side})`, () => {
      const layout = compactStairLayout(5, 2, 1.1, 0.9, side);
      expect(layout.innerRailZ - HANDRAIL_RADIUS - 1).toBeGreaterThanOrEqual(0.05);
    });
    test(`Podest überbrückt Abstand ohne Bodenlücke (${side})`, () => {
      const layout = compactStairLayout(5, 2, 1.1, 0.9, side);
      expect(layout.landingZ - layout.landingSpan / 2).toBeCloseTo(1);
      expect(layout.landingZ + layout.landingSpan / 2).toBeCloseTo(layout.outerRailZ);
      expect(layout.stairX).toBeCloseTo(side * 1.6);
    });
  }
});
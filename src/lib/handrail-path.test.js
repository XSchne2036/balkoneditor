import { expect, test } from 'bun:test';
import { joinRailEdges, roundedRailCurve } from './handrail-path';

test('Angrenzende Handläufe bilden einen durchgehenden Verlauf statt überstehender Rohrenden', () => {
  const paths = joinRailEdges([
    [[0, 1.1, 0], [1, 1.1, 0]],
    [[1, 1.1, 0], [1, 1.1, 0.16]],
    [[1, 1.1, 0.16], [3, 0, 0.16]],
  ]);
  expect(paths).toHaveLength(1);
  expect(paths[0]).toHaveLength(4);
});

test('Rechtwinklige Verbindung besitzt einen gebogenen Übergang', () => {
  const curve = roundedRailCurve([[0, 1, 0], [1, 1, 0], [1, 1, 1]]);
  expect(curve.curves[1].type).toBe('QuadraticBezierCurve3');
  expect(curve.curves[1].getPoint(0.5).distanceTo(curve.curves[1].v1)).toBeGreaterThan(0);
});
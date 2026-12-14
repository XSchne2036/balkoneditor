import { expect, test } from 'bun:test';
import { threeProps } from './three-props';
test('DOM-Vorschaumarkierungen erreichen keine Three.js-Objekte', () => {
  expect(threeProps({ 'data-tsd-source': 'model:1', 'data-lov-id': 'model', color: 'red' })).toEqual({ color: 'red' });
});
test('Geometrie, verschachtelte Three-Eigenschaften und Kinder bleiben unverändert', () => {
  const args = [1, 2, 3]; const children = {}; const userData = { id: 'rail' };
  const clean = threeProps({ args, children, userData, 'shadow-camera-far': 50 });
  expect(clean.args).toBe(args); expect(clean.children).toBe(children); expect(clean.userData).toBe(userData); expect(clean['shadow-camera-far']).toBe(50);
});

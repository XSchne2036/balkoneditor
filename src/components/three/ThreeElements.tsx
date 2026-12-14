import { createElement, forwardRef } from 'react';
import { threeProps } from '@/lib/three-props';

// createElement deliberately avoids JSX instrumentation on the host element.
const tags = ['group', 'mesh', 'boxGeometry', 'cylinderGeometry', 'sphereGeometry', 'planeGeometry', 'meshStandardMaterial', 'meshPhysicalMaterial', 'ambientLight', 'directionalLight', 'hemisphereLight', 'spotLight', 'fog'] as const;
export const Three = Object.fromEntries(tags.map((tag) => {
  const Element = forwardRef<unknown, Record<string, unknown>>((props, ref) => createElement(tag, { ...threeProps(props), ref }));
  Element.displayName = `Three.${tag}`;
  return [tag, Element];
})) as Record<typeof tags[number], React.ForwardRefExoticComponent<any>>;

export function cleanThreeComponent<T extends React.ElementType>(Component: T) {
  const Clean = forwardRef<unknown, Record<string, unknown>>((props, ref) => createElement(Component, { ...threeProps(props), ref } as any));
  Clean.displayName = 'CleanThreeComponent';
  return Clean as unknown as React.ComponentType<React.ComponentPropsWithRef<T>>;
}

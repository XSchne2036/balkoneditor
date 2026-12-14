import { Three } from '@/components/three/ThreeElements';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { joinRailEdges, roundedRailCurve, type RailEdge } from '@/lib/handrail-path';
import { HANDRAIL_RADIUS } from '@/lib/stair-clearance';

export function HandrailNetwork({ edges, color }: { edges: RailEdge[]; color: string }) {
  const rails = useMemo(() => joinRailEdges(edges).map((path) => {
    // Return free ends vertically; a closed cap alone would still leave a snagging end.
    const first = path[0];
    const last = path[path.length - 1];
    const returned = [
      [first[0], first[1] - 0.18, first[2]] as [number, number, number],
      ...path,
      [last[0], last[1] - 0.18, last[2]] as [number, number, number],
    ];
    return {
      geometry: new THREE.TubeGeometry(roundedRailCurve(returned), Math.max(64, path.length * 24), HANDRAIL_RADIUS, 16, false),
      ends: [returned[0], returned[returned.length - 1]],
    };
  }), [edges]);
  useEffect(() => () => rails.forEach((rail) => rail.geometry.dispose()), [rails]);
  return <Three.group>{rails.map((rail, i) => (
    <Three.group key={i}>
      <Three.mesh geometry={rail.geometry} castShadow>
        <Three.meshStandardMaterial color={color} metalness={0.7} roughness={0.35} />
      </Three.mesh>
      {rail.ends.map((end, j) => <Three.mesh key={j} position={end} castShadow>
        <Three.sphereGeometry args={[HANDRAIL_RADIUS, 16, 12]} />
        <Three.meshStandardMaterial color={color} metalness={0.7} roughness={0.35} />
      </Three.mesh>)}
    </Three.group>
  ))}</Three.group>;
}
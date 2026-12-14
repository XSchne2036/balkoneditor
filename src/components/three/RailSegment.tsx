import { Three } from '@/components/three/ThreeElements';
import { useEffect, useMemo } from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import type { GelaenderDekor } from '@/lib/mrermin-data';

export type RailArt = 'stahl' | 'glas' | 'alublech';

export interface RailSegmentProps {
  /** Horizontale Länge des Segments (m) */
  len: number;
  art: RailArt;
  /** Geländer-ID (Variante) */
  id: string;
  frameColor: string;
  color?: string;
  /** Geländerhöhe (m) */
  height?: number;
  /** Steigung in rad (0 = waagerecht, negativ = fällt in +X) */
  slope?: number;
  /** Externe Farbtextur und/oder Alpha-Maske für Alublech */
  dekor?: GelaenderDekor;
  position?: [number, number, number];
  rotation?: [number, number, number];
  /** Connected runs are rendered together by HandrailNetwork. */
  handrail?: boolean;
}

const DekorPanel = ({
  geometry,
  dekor,
  color,
}: {
  geometry: THREE.BufferGeometry;
  dekor: GelaenderDekor;
  color: string;
}) => {
  const urls = useMemo(
    () => [dekor.textureUrl, dekor.alphaMapUrl].filter((url): url is string => Boolean(url)),
    [dekor.textureUrl, dekor.alphaMapUrl]
  );
  const textures = useTexture(urls);
  const colorTexture = dekor.textureUrl ? textures[0] : undefined;
  const alphaTexture = dekor.alphaMapUrl ? textures[dekor.textureUrl ? 1 : 0] : undefined;
  const repeatX = dekor.repeat?.[0] ?? 1;
  const repeatY = dekor.repeat?.[1] ?? 1;

  useEffect(() => {
    textures.forEach((texture, index) => {
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(repeatX, repeatY);
      texture.anisotropy = 8;
      texture.colorSpace = urls[index] === dekor.textureUrl
        ? THREE.SRGBColorSpace
        : THREE.NoColorSpace;
      texture.needsUpdate = true;
    });
  }, [textures, urls, repeatX, repeatY, dekor.textureUrl]);

  return (
    <Three.mesh geometry={geometry} castShadow receiveShadow>
      <Three.meshStandardMaterial
        color={dekor.color ?? color}
        map={colorTexture}
        alphaMap={alphaTexture}
        transparent={Boolean(alphaTexture)}
        alphaTest={alphaTexture ? 0.45 : 0}
        metalness={0.72}
        roughness={0.38}
        side={THREE.DoubleSide}
      />
    </Three.mesh>
  );
};

/**
 * Ein Geländer-Segment (Handlauf, Pfosten, Füllung) — wird sowohl für das
 * Balkongeländer als auch für die Treppe verwendet, damit beide identisch aussehen.
 */
export const RailSegment = ({
  len,
  art,
  id,
  frameColor,
  color = '#8a8378',
  height = 1.1,
  slope = 0,
  dekor,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  handrail = true,
}: RailSegmentProps) => {
  const h = height;
  const tan = Math.tan(slope);
  const railLen = len / Math.cos(slope);
  const baseY = (x: number) => tan * x;
  const posts = Math.max(2, Math.ceil(len / 1.5) + 1);
  const barCount = Math.max(2, Math.floor(len / 0.12));

  /**
   * Füllfläche als Parallelogramm: die Stirnseiten bleiben senkrecht, dadurch
   * entstehen an Anfang/Ende der Treppe keine überstehenden Dreiecke.
   * yFrom/yTop sind relativ zur (geneigten) Basislinie gemessen.
   */
  const panelGeo = (yFrom: number, yTo: number) => {
    const x0 = -len / 2 + 0.04;
    const x1 = len / 2 - 0.04;
    const shape = new THREE.Shape();
    shape.moveTo(x0, baseY(x0) + yFrom);
    shape.lineTo(x1, baseY(x1) + yFrom);
    shape.lineTo(x1, baseY(x1) + yTo);
    shape.lineTo(x0, baseY(x0) + yTo);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: false });
    geo.translate(0, 0, -0.006);
    return geo;
  };

  return (
    <Three.group position={position} rotation={rotation}>
      {/* Handlauf */}
      {handrail && <Three.mesh position={[0, h, 0]} rotation={[0, 0, slope + Math.PI / 2]} castShadow>
        <Three.cylinderGeometry args={[0.03, 0.03, railLen, 16]} />
        <Three.meshStandardMaterial color={frameColor} metalness={0.7} roughness={0.35} />
      </Three.mesh>}

      {/* Pfosten */}
      {Array.from({ length: posts }).map((_, p) => {
        const x = -len / 2 + (len / (posts - 1)) * p;
        return (
          <Three.mesh key={p} position={[x, baseY(x) + h / 2, 0]} castShadow>
            <Three.cylinderGeometry args={[0.04, 0.04, h, 12]} />
            <Three.meshStandardMaterial color={frameColor} metalness={0.7} roughness={0.35} />
          </Three.mesh>
        );
      })}

      {/* Füllung — Parallelogramm mit senkrechten Stirnseiten (keine Dreiecke an den Enden) */}
      {art === 'glas' && (
        <Three.mesh geometry={panelGeo(0.06, h - 0.06)} castShadow>
          <Three.meshPhysicalMaterial
            color={id === '005' ? '#e6eef0' : '#dbeaf0'}
            transparent
            opacity={id === '005' ? 0.7 : 0.55}
            roughness={id === '005' ? 0.35 : 0.05}
            metalness={0}
            transmission={0.9}
            ior={1.45}
            thickness={0.012}
            clearcoat={1}
            clearcoatRoughness={0.05}
            envMapIntensity={1.2}
            side={THREE.DoubleSide}
          />
        </Three.mesh>
      )}

      {art === 'alublech' && (
        dekor && (dekor.textureUrl || dekor.alphaMapUrl) ? (
          <DekorPanel
            key={`${dekor.textureUrl ?? ''}-${dekor.alphaMapUrl ?? ''}`}
            geometry={panelGeo(0.06, h - 0.06)}
            dekor={dekor}
            color={color}
          />
        ) : (
          <Three.mesh geometry={panelGeo(0.06, h - 0.06)}>
            <Three.meshStandardMaterial color={color} metalness={0.85} roughness={0.3} side={THREE.DoubleSide} />
          </Three.mesh>
        )
      )}

      {art === 'stahl' && (
        // Keine Flachstahl-Meshes als Rundstäbe recyceln: Sonst bleiben beim
        // Variantenwechsel alte Transformationen und dadurch falsche Abstände bestehen.
        <Three.group key={`stahl-${id}`}>
          {id === '002'
            ? Array.from({ length: 4 }).map((_, b) => (
                <Three.mesh key={b} geometry={panelGeo(0.22 + b * 0.28 - 0.025, 0.22 + b * 0.28 + 0.025)}>
                  <Three.meshStandardMaterial color={frameColor} metalness={0.8} roughness={0.3} side={THREE.DoubleSide} />
                </Three.mesh>
              ))
            : Array.from({ length: barCount }).map((_, b, arr) => {
                const x = -len / 2 + 0.06 + (b * (len - 0.12)) / (arr.length - 1);
                return (
                  <Three.mesh key={b} position={[x, baseY(x) + h / 2, 0]}>
                    <Three.cylinderGeometry args={[0.012, 0.012, h - 0.12, 8]} />
                    <Three.meshStandardMaterial
                      color={id === '003' ? '#d3d8db' : frameColor}
                      metalness={0.9}
                      roughness={id === '003' ? 0.15 : 0.35}
                    />
                  </Three.mesh>
                );
              })}
        </Three.group>
      )}
    </Three.group>
  );
};

export default RailSegment;

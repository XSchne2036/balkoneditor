import { Three, cleanThreeComponent } from '@/components/three/ThreeElements';
import { useTranslation } from '@/lib/i18n';
import { Canvas } from '@react-three/fiber';
import { OrbitControls as OrbitControlsBase, ContactShadows as ContactShadowsBase, Environment as EnvironmentBase } from '@react-three/drei';
import { EffectComposer as EffectComposerBase, Bloom as BloomBase, DepthOfField as DepthOfFieldBase, Vignette as VignetteBase } from '@react-three/postprocessing';
import { Suspense, useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { useConfigurator, type ConfigData } from '@/store/mrermin';
import { RAL_FARBEN, WANDSTRUKTUREN, WPC_FARBEN, BELAG_TYPEN, type GelaenderDekor } from '@/lib/mrermin-data';
import { findGelaender, useGelaenderCatalog } from '@/lib/gelaender-catalog';
import { makeDeckTexture } from '@/lib/deck-texture';
import { Staircase, TOP_GAP_TO_PLATFORM } from '@/components/three/Staircase';
import { HandrailNetwork } from '@/components/three/HandrailNetwork';
import { compactStairLayout } from '@/lib/stair-clearance';
import type { RailEdge, RailPoint } from '@/lib/handrail-path';
import { RailSegment } from '@/components/three/RailSegment';
import { WebGLGuard } from '@/components/three/WebGLGuard';
const OrbitControls = cleanThreeComponent(OrbitControlsBase);
const ContactShadows = cleanThreeComponent(ContactShadowsBase);
const Environment = cleanThreeComponent(EnvironmentBase);
const EffectComposer = cleanThreeComponent(EffectComposerBase);
const Bloom = cleanThreeComponent(BloomBase);
const DepthOfField = cleanThreeComponent(DepthOfFieldBase);
const Vignette = cleanThreeComponent(VignetteBase);


const steelColor = (oberflaeche: string) => {
  if (oberflaeche === 'feuerverzinkt') return '#b9c0c4';
  return RAL_FARBEN.find((r) => r.code === oberflaeche)?.hex ?? '#b9c0c4';
};

const belagColor = (belag: ReturnType<typeof useConfigurator.getState>['data']['belag']) => {
  if (belag.typ === 'wpc') return WPC_FARBEN.find((f) => f.id === belag.wpcFarbe)?.color ?? '#5c554e';
  return BELAG_TYPEN.find((b) => b.id === belag.typ)?.color ?? '#5c554e';
};

type LayoutRail = { pos: readonly [number, number, number]; len: number; rot: number };

const balconyRails = (width: number, depth: number, stairPosition?: ConfigData['treppenPosition'], openingSize = 1.1): LayoutRail[] => {
    const opening = openingSize;
    const segments: { pos: readonly [number, number, number]; len: number; rot: number }[] = [];
    const addFront = (from: number, to: number) => {
      if (to - from > 0.1) segments.push({ pos: [(from + to) / 2, 0, depth / 2], len: to - from, rot: 0 });
    };
    const addSide = (x: number, from: number, to: number) => {
      if (to - from > 0.1) {
        segments.push({ pos: [x, 0, (from + to) / 2], len: to - from, rot: Math.PI / 2 });
      }
    };

    if (stairPosition === 'vorn-links') addFront(-width / 2 + opening, width / 2);
    else if (stairPosition === 'vorn-rechts') addFront(-width / 2, width / 2 - opening);
    else if (stairPosition === 'vorn-links-quer') addFront(-width / 2 + opening, width / 2);
    else if (stairPosition === 'vorn-rechts-quer') addFront(-width / 2, width / 2 - opening);
    else addFront(-width / 2, width / 2);

    // Bei seitlicher Treppe liegt das Podest hinten (wandseitig) -> Öffnung hinten.
    if (stairPosition === 'seitlich-links') addSide(-width / 2, -depth / 2 + opening, depth / 2);
    else addSide(-width / 2, -depth / 2, depth / 2);

    if (stairPosition === 'seitlich-rechts') addSide(width / 2, -depth / 2 + opening, depth / 2);
    else addSide(width / 2, -depth / 2, depth / 2);
    return segments;
};

const Railing = ({
  width,
  depth,
  y,
  color,
  frameColor,
  art,
  id,
  dekor,
  stairPosition,
  opening: openingProp = 1.1,
}: {
  width: number;
  depth: number;
  y: number;
  color: string;
  frameColor: string;
  art: 'stahl' | 'glas' | 'alublech';
  id: string;
  dekor?: GelaenderDekor;
  stairPosition?: ConfigData['treppenPosition'];
  opening?: number;
}) => {
  const h = 1.1;
  const sides = useMemo(() => balconyRails(width, depth, stairPosition, openingProp), [width, depth, stairPosition, openingProp]);


  return (
    <Three.group position={[0, y, 0]}>
      {sides.map((s, i) => (
        <RailSegment
          key={i}
          len={s.len}
          art={art}
          id={id}
          dekor={dekor}
          frameColor={frameColor}
          color={color}
          height={h}
          handrail={false}
          position={[s.pos[0], 0, s.pos[2]]}
          rotation={[0, s.rot, 0]}
        />
      ))}
    </Three.group>
  );
};


const Deck = ({
  width,
  depth,
  y,
  steel,
  floorTexture,
}: {
  width: number;
  depth: number;
  y: number;
  steel: string;
  floorTexture: THREE.Texture;
}) => (
  <Three.group position={[0, y, 0]}>
    <Three.mesh castShadow receiveShadow position={[0, -0.09, 0]}>
      <Three.boxGeometry args={[width, 0.18, depth]} />
      <Three.meshStandardMaterial color={steel} metalness={0.65} roughness={0.4} />
    </Three.mesh>
    <Three.mesh receiveShadow position={[0, 0.011, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <Three.planeGeometry args={[width - 0.04, depth - 0.04]} />
      <Three.meshStandardMaterial map={floorTexture} roughness={0.75} metalness={0.05} />
    </Three.mesh>
  </Three.group>
);

const Model = () => {
  const d = useConfigurator((s) => s.data);
  const gelaenderKatalog = useGelaenderCatalog();
  const steel = steelColor(d.oberflaeche);
  const gel = findGelaender(gelaenderKatalog, d.gelaender);
  const frame = d.gelaenderFarbe ? steelColor(d.gelaenderFarbe) : steel;
  const floor = belagColor(d.belag);
  const wand = WANDSTRUKTUREN.find((w) => w.id === d.wand) ?? WANDSTRUKTUREN[0];
  const h = d.podesthoehe;
  const etage2 = h + 2.7;
  const stairPosition = d.treppenPosition ?? 'vorn-rechts';
  const stairWidth = 1.1;
  const landingDepth = 0.9;

  const stairLayout = useMemo(() => {
    type Rail = { pos: [number, number, number]; len: number; rot: number };
    const frontX = stairPosition === 'vorn-links'
      ? -d.breite / 2 + stairWidth / 2
      : d.breite / 2 - stairWidth / 2;
    if (stairPosition === 'vorn-links' || stairPosition === 'vorn-rechts') {
      const lz = d.tiefe / 2 + landingDepth / 2;
      return {
        stair: [frontX, 0, d.tiefe / 2 + landingDepth] as [number, number, number],
        rotation: [0, 0, 0] as [number, number, number],
        landing: [frontX, h, lz] as [number, number, number],
        landingSize: [stairWidth, 0.16, landingDepth] as [number, number, number],
        landingRails: [
          { pos: [frontX - stairWidth / 2, h, lz], len: landingDepth, rot: Math.PI / 2 },
          { pos: [frontX + stairWidth / 2, h, lz], len: landingDepth, rot: Math.PI / 2 },
        ] as Rail[],
      };
    }
    if (stairPosition === 'vorn-links-quer' || stairPosition === 'vorn-rechts-quer') {
      // Platzsparend: Podest vor der Balkonecke, Treppe läuft parallel zur Front zur Mitte hin abwärts.
      const s = stairPosition === 'vorn-links-quer' ? -1 : 1;
      const layout = compactStairLayout(d.breite, d.tiefe, stairWidth, landingDepth, s);
      return {
        stair: [layout.stairX, 0, layout.centerZ] as [number, number, number],
        rotation: [0, (-s * Math.PI) / 2, 0] as [number, number, number],
        landing: [layout.x, h, layout.landingZ] as [number, number, number],
        landingSize: [landingDepth, 0.16, layout.landingSpan] as [number, number, number],
        landingRails: [
          { pos: [s * d.breite / 2, h, layout.landingZ], len: layout.landingSpan, rot: Math.PI / 2 },
          { pos: [layout.x, h, layout.outerRailZ], len: landingDepth, rot: 0 },
          // Protect the extended access deck and join the inner stair rail to the balcony opening.
          { pos: [layout.stairX, h, (d.tiefe / 2 + layout.innerRailZ) / 2], len: layout.innerRailZ - d.tiefe / 2, rot: Math.PI / 2 },
        ] as Rail[],
      };
    }

    const dir = stairPosition === 'seitlich-links' ? -1 : 1;
    // Podest hinten (wandseitig) neben dem Balkon, genau so breit wie die Treppe.
    const sideX = dir * (d.breite / 2 + landingDepth / 2);
    const lz = -d.tiefe / 2 + stairWidth / 2;
    return {
      stair: [dir * (d.breite / 2 + landingDepth), 0, lz] as [number, number, number],
      rotation: [0, (dir * Math.PI) / 2, 0] as [number, number, number],
      landing: [sideX, h, lz] as [number, number, number],
      landingSize: [landingDepth, 0.16, stairWidth] as [number, number, number],
      landingRails: [
        { pos: [sideX, h, lz - stairWidth / 2], len: landingDepth, rot: 0 },
        { pos: [sideX, h, lz + stairWidth / 2], len: landingDepth, rot: 0 },
      ] as Rail[],
    };
  }, [stairPosition, d.breite, d.tiefe, h]);



  const handrailEdges = useMemo(() => {
    const edges: RailEdge[] = [];
    const addRail = (rail: LayoutRail, baseHeight: number) => {
      const dx = Math.cos(rail.rot) * rail.len / 2;
      const dz = -Math.sin(rail.rot) * rail.len / 2;
      edges.push([
        [rail.pos[0] - dx, baseHeight + 1.1, rail.pos[2] - dz],
        [rail.pos[0] + dx, baseHeight + 1.1, rail.pos[2] + dz],
      ]);
    };
    balconyRails(d.breite, d.tiefe, d.treppe === 'erweitert' ? stairPosition : undefined,
      stairPosition.endsWith('-quer') ? landingDepth : stairWidth).forEach((rail) => addRail(rail, h));
    if (d.etagen === 2) balconyRails(d.breite, d.tiefe).forEach((rail) => addRail(rail, etage2));
    if (d.treppe === 'erweitert') {
      stairLayout.landingRails.forEach((rail) => addRail(rail, h));
      const rise = h + TOP_GAP_TO_PLATFORM;
      const run = Math.max(2, Math.round(rise / 0.18)) * 0.29;
      const rotation = stairLayout.rotation[1];
      const transform = (x: number, y: number, z: number): RailPoint => [
        stairLayout.stair[0] + Math.cos(rotation) * x + Math.sin(rotation) * z,
        y,
        stairLayout.stair[2] - Math.sin(rotation) * x + Math.cos(rotation) * z,
      ];
      for (const side of [-1, 1]) edges.push([
        transform(side * stairWidth / 2, h + 1.1, 0),
        transform(side * stairWidth / 2, h - rise + 1.1, run),
      ]);
    }
    return edges;
  }, [d.breite, d.tiefe, d.etagen, d.treppe, stairPosition, stairLayout, h, etage2]);

  // Nahtlos kachelnde Belagstextur (RepeatWrapping), Kachelung folgt den Maßen
  const floorTexture = useMemo(() => {
    const tex = makeDeckTexture(floor, Math.max(1, Math.round(d.breite)), Math.max(1, Math.round(d.tiefe)));
    return tex;
  }, [floor, d.breite, d.tiefe]);

  useEffect(() => () => floorTexture.dispose(), [floorTexture]);

  return (
    <Three.group position={[0, 0, 0]}>
      {/* Wand-Hintergrund */}
      <Three.mesh position={[0, 3.2, -d.tiefe / 2 - 0.15]} receiveShadow>
        <Three.planeGeometry args={[Math.max(8, d.breite * 1.9), Math.max(7, d.podesthoehe + 4)]} />
        <Three.meshStandardMaterial color={wand.color} roughness={0.95} />
      </Three.mesh>

      <HandrailNetwork edges={handrailEdges} color={frame} />
      <Deck width={d.breite} depth={d.tiefe} y={h} steel={steel} floorTexture={floorTexture} />
      <Railing
        width={d.breite}
        depth={d.tiefe}
        y={h}
        color={floor}
        frameColor={frame}
        art={gel.art}
        id={gel.id}
        dekor={gel}
        stairPosition={d.treppe === 'erweitert' ? stairPosition : undefined}
        opening={stairPosition.endsWith('-quer') ? landingDepth : stairWidth}

      />

      {d.etagen === 2 && (
        <>
          <Deck width={d.breite} depth={d.tiefe} y={etage2} steel={steel} floorTexture={floorTexture} />
          <Railing
            width={d.breite}
            depth={d.tiefe}
            y={etage2}
            color={floor}
            frameColor={frame}
            art={gel.art}
            id={gel.id}
            dekor={gel}
          />
        </>
      )}

      {/* Stützen */}
      {d.tragvariante === 'wandseitig'
        ? [-1, 1].map((sx) => (
            <Three.mesh
              key={sx}
              position={[(sx * (d.breite - 0.2)) / 2, (d.etagen === 2 ? etage2 : h) / 2, -d.tiefe / 2 + 0.12]}
              castShadow
            >
              <Three.boxGeometry args={[0.12, d.etagen === 2 ? etage2 : h, 0.12]} />
              <Three.meshStandardMaterial color={steel} metalness={0.7} roughness={0.4} />
            </Three.mesh>
          ))
        : [
            [-1, -1],
            [1, -1],
            [-1, 1],
            [1, 1],
          ].map(([sx, sz], i) => (
            <Three.mesh
              key={i}
              position={[
                (sx * (d.breite - 0.2)) / 2,
                (d.etagen === 2 ? etage2 : h) / 2,
                (sz * (d.tiefe - 0.2)) / 2,
              ]}
              castShadow
            >
              <Three.boxGeometry args={[0.1, d.etagen === 2 ? etage2 : h, 0.1]} />
              <Three.meshStandardMaterial color={steel} metalness={0.7} roughness={0.4} />
            </Three.mesh>
          ))}

      {/* Treppe */}
      {d.treppe === 'erweitert' && (
        <>
          <Three.group position={stairLayout.landing}>
            <Three.mesh position={[0, -0.08, 0]} castShadow receiveShadow>
              <Three.boxGeometry args={stairLayout.landingSize} />
              <Three.meshStandardMaterial color={steel} metalness={0.7} roughness={0.38} />
            </Three.mesh>
            <Three.mesh position={[0, 0.011, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <Three.planeGeometry args={[stairLayout.landingSize[0] - 0.04, stairLayout.landingSize[2] - 0.04]} />
              <Three.meshStandardMaterial map={floorTexture} roughness={0.75} metalness={0.05} />
            </Three.mesh>
          </Three.group>
          {stairLayout.landingRails.map((r, i) => (
            <RailSegment
              key={`landing-rail-${i}`}
              len={r.len}
              art={gel.art}
              id={gel.id}
            dekor={gel}
              frameColor={frame}
              color={floor}
              handrail={false}
              position={r.pos}
              rotation={[0, r.rot, 0]}
            />
          ))}
          <Staircase
            handrail={false}
            platformHeight={h}
            width={stairWidth}
            stepColor={floor}
            steelColor={steel}
            railFrameColor={frame}
            railArt={gel.art}
            railId={gel.id}
            railDekor={gel}
            position={stairLayout.stair}
            rotation={stairLayout.rotation}
          />

        </>
      )}
    </Three.group>
  );
};

const Effects = () => (
  <EffectComposer multisampling={4}>
    {/* Bloom auf Lichtspots / Highlights */}
    <Bloom intensity={0.55} luminanceThreshold={0.75} luminanceSmoothing={0.25} mipmapBlur />
    {/* Sanftes Depth-of-Field um den Balkon */}
    {/* Sehr dezente Tiefenschärfe – Balkon bleibt scharf */}
    <DepthOfField focusDistance={0.03} focalLength={0.35} bokehScale={1.1} height={480} />
    <Vignette eskil={false} offset={0.3} darkness={0.35} />
  </EffectComposer>
);

export const Stage3D = () => {
  const { t } = useTranslation();
  const anim = useConfigurator((s) => s.data.montageAnimation);
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const speed = { aus: 0, langsam: 0.4, normal: 1, schnell: 2.2 }[anim];

  return (
    <div className="h-full w-full bg-background" role="region" aria-label={t('3D-Vorschau des Balkons')}>
      <WebGLGuard>
      <Canvas
        shadows={{ type: THREE.PCFSoftShadowMap }}
        dpr={[1, 2]}
        camera={{ position: [7, 4.5, 8], fov: 45 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
          powerPreference: 'high-performance',
          alpha: true,
        }}
      >
        <Three.ambientLight intensity={0.35} />
        <Three.directionalLight
          position={[8, 12, 6]}
          intensity={1.6}
          castShadow
          shadow-mapSize={[4096, 4096]}
          shadow-bias={-0.0004}
          shadow-normalBias={0.02}
          shadow-camera-near={0.5}
          shadow-camera-far={50}
          shadow-camera-left={-15}
          shadow-camera-right={15}
          shadow-camera-top={15}
          shadow-camera-bottom={-15}
        />
        {/* Lichtspots für Bloom-Akzente */}
        <Three.spotLight position={[-6, 8, 5]} angle={0.5} penumbra={0.8} intensity={40} distance={30} castShadow />
        <Three.spotLight position={[5, 6, -6]} angle={0.6} penumbra={0.9} intensity={18} distance={30} color="#ffe9c4" />
        <Suspense fallback={null}>
          <Model />
          {/* 4K HDR Environment */}
          <Environment preset="city" resolution={4096} background={false} />
          <ContactShadows position={[0, 0, 0]} opacity={0.45} scale={22} blur={2.6} far={14} resolution={1024} />
          <Effects />
        </Suspense>
        <OrbitControls
          enableDamping
          autoRotate={!reduced && speed > 0}
          autoRotateSpeed={speed}
          minPolarAngle={0.3}
          maxPolarAngle={1.4}
          target={[0, 2, 0]}
        />
      </Canvas>
      </WebGLGuard>
    </div>
  );
};

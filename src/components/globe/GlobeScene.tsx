"use client";

import { Suspense, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import Earth from "./Earth";
import Atmosphere from "./Atmosphere";
import Starfield from "./Starfield";
import GlobePins from "./GlobePins";
import CameraController from "./CameraController";
import { GlobeGroup, GlobeGroupProvider } from "./GlobeGroupContext";
import { useGlobeStore } from "@/store/globeStore";
import { getLocationsForMode } from "@/lib/data";
import type { LocationPin } from "@/lib/types";

function SceneContent() {
  const mode = useGlobeStore((s) => s.mode);
  const activeCategories = useGlobeStore((s) => s.activeCategories);
  const searchQuery = useGlobeStore((s) => s.searchQuery);
  const hasEntered = useGlobeStore((s) => s.hasEntered);

  const visibleLocations = useMemo(() => {
    if (!hasEntered && mode === "welcome") return [];

    const dataMode = mode === "story" ? "story" : "impact";
    const locations = getLocationsForMode(dataMode);

    return locations.filter((pin: LocationPin) => {
      const categoryMatch = activeCategories.has(pin.category);
      const searchMatch =
        !searchQuery ||
        pin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pin.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pin.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pin.subtitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pin.tags?.some((t) =>
          t.toLowerCase().includes(searchQuery.toLowerCase())
        );
      return categoryMatch && searchMatch;
    });
  }, [mode, activeCategories, searchQuery, hasEntered]);

  return (
    <>
      <ambientLight intensity={0.15} />
      <directionalLight position={[5, 3, 5]} intensity={1.8} />
      <pointLight position={[-5, -2, -5]} intensity={0.3} color="#4da6ff" />
      <Starfield />
      <GlobeGroupProvider>
        <GlobeGroup>
          <Suspense fallback={null}>
            <Earth />
            <Atmosphere />
          </Suspense>
          {visibleLocations.length > 0 && (
            <GlobePins locations={visibleLocations} />
          )}
        </GlobeGroup>
        <CameraController />
      </GlobeGroupProvider>
    </>
  );
}

export default function GlobeScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 45, near: 0.1, far: 200 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: "transparent" }}
      dpr={[1, 2]}
    >
      <SceneContent />
    </Canvas>
  );
}

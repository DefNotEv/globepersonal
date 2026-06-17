"use client";

import {
  createContext,
  useContext,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import { useGlobeStore } from "@/store/globeStore";

const GlobeGroupRefContext =
  createContext<RefObject<THREE.Group | null> | null>(null);

export function useGlobeGroupRef() {
  return useContext(GlobeGroupRefContext);
}

function useGlobeSpin(groupRef: RefObject<THREE.Group | null>) {
  const hasEntered = useGlobeStore((s) => s.hasEntered);

  useFrame((_, delta) => {
    if (!groupRef.current || hasEntered) return;
    groupRef.current.rotation.y += delta * 0.08;
  });
}

export function GlobeGroup({ children }: { children: ReactNode }) {
  const groupRef = useGlobeGroupRef();
  return <group ref={groupRef}>{children}</group>;
}

export function GlobeGroupProvider({ children }: { children: ReactNode }) {
  const groupRef = useRef<THREE.Group>(null);
  useGlobeSpin(groupRef);

  return (
    <GlobeGroupRefContext.Provider value={groupRef}>
      {children}
    </GlobeGroupRefContext.Provider>
  );
}

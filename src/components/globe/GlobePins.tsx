"use client";

import { useRef, useMemo } from "react";
import { useFrame, ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { latLngToVector3, getGlobeRadius } from "@/lib/geo";
import { getCategoryColor } from "@/lib/data";
import { useGlobeStore } from "@/store/globeStore";
import type { LocationPin } from "@/lib/types";

interface GlobePinsProps {
  locations: LocationPin[];
}

function Pin({
  location,
  color,
  isSelected,
  onClick,
}: {
  location: LocationPin;
  color: string;
  isSelected: boolean;
  onClick: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const position = useMemo(
    () => latLngToVector3(location.lat, location.lng, getGlobeRadius()),
    [location.lat, location.lng]
  );

  const quaternion = useMemo(() => {
    const normal = position.clone().normalize();
    const up = new THREE.Vector3(0, 1, 0);
    return new THREE.Quaternion().setFromUnitVectors(up, normal);
  }, [position]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const scale = isSelected
      ? 1.3 + Math.sin(state.clock.elapsedTime * 4) * 0.1
      : 1;
    groupRef.current.scale.setScalar(scale);
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onClick();
  };

  return (
    <group ref={groupRef} position={position} quaternion={quaternion}>
      <mesh onClick={handleClick} onPointerOver={() => (document.body.style.cursor = "pointer")} onPointerOut={() => (document.body.style.cursor = "default")}>
        <sphereGeometry args={[0.04, 16, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isSelected ? 1.2 : 0.6}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.08, 8]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.4} />
      </mesh>
      {isSelected && (
        <mesh position={[0, 0.12, 0]}>
          <ringGeometry args={[0.06, 0.09, 32]} />
          <meshBasicMaterial color={color} transparent opacity={0.5} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

export default function GlobePins({ locations }: GlobePinsProps) {
  const selectedPin = useGlobeStore((s) => s.selectedPin);
  const selectPin = useGlobeStore((s) => s.selectPin);
  const requestCameraFly = useGlobeStore((s) => s.requestCameraFly);
  const setAutoTouring = useGlobeStore((s) => s.setAutoTouring);

  const handlePinClick = (location: LocationPin) => {
    selectPin(location);
    setAutoTouring(false);
    requestCameraFly({
      lat: location.lat,
      lng: location.lng,
      distance: 2.8,
      duration: 1.8,
    });
  };

  return (
    <group>
      {locations.map((location) => (
        <Pin
          key={location.id}
          location={location}
          color={getCategoryColor(location.category)}
          isSelected={selectedPin?.id === location.id}
          onClick={() => handlePinClick(location)}
        />
      ))}
    </group>
  );
}

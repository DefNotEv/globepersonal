"use client";

import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { getGlobeRadius } from "@/lib/geo";

const EARTH_TEXTURE =
  "https://unpkg.com/three-globe@2.31.1/example/img/earth-blue-marble.jpg";
const BUMP_TEXTURE =
  "https://unpkg.com/three-globe@2.31.1/example/img/earth-topology.png";
const SPECULAR_TEXTURE =
  "https://unpkg.com/three-globe@2.31.1/example/img/earth-water.png";

export default function Earth() {
  const [colorMap, bumpMap, specularMap] = useTexture([
    EARTH_TEXTURE,
    BUMP_TEXTURE,
    SPECULAR_TEXTURE,
  ]);

  return (
    <mesh>
      <sphereGeometry args={[getGlobeRadius(), 64, 64]} />
      <meshPhongMaterial
        map={colorMap}
        bumpMap={bumpMap}
        bumpScale={0.05}
        specularMap={specularMap}
        specular={new THREE.Color("#333333")}
        shininess={12}
      />
    </mesh>
  );
}

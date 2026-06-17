"use client";

import * as THREE from "three";
import { getGlobeRadius } from "@/lib/geo";

export default function Atmosphere() {
  return (
    <mesh scale={1.015}>
      <sphereGeometry args={[getGlobeRadius(), 64, 64]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        side={THREE.BackSide}
        uniforms={{
          glowColor: { value: new THREE.Color("#4da6ff") },
          viewVector: { value: new THREE.Vector3(0, 0, 5) },
        }}
        vertexShader={`
          uniform vec3 viewVector;
          varying float intensity;
          void main() {
            vec3 vNormal = normalize(normalMatrix * normal);
            vec3 vNormel = normalize(normalMatrix * viewVector);
            intensity = pow(0.65 - dot(vNormal, vNormel), 2.0);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          uniform vec3 glowColor;
          varying float intensity;
          void main() {
            vec3 glow = glowColor * intensity;
            gl_FragColor = vec4(glow, intensity * 0.6);
          }
        `}
      />
    </mesh>
  );
}

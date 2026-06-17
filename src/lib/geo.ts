import * as THREE from "three";

const GLOBE_RADIUS = 2;

export function getGlobeRadius(): number {
  return GLOBE_RADIUS;
}

export function latLngToVector3(
  lat: number,
  lng: number,
  radius: number = GLOBE_RADIUS
): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lng + 180);

  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

export function vector3ToLatLng(
  position: THREE.Vector3,
  radius: number = GLOBE_RADIUS
): { lat: number; lng: number } {
  const normalized = position.clone().normalize();
  const lat = 90 - THREE.MathUtils.radToDeg(Math.acos(normalized.y));
  const lng =
    THREE.MathUtils.radToDeg(Math.atan2(normalized.z, -normalized.x)) - 180;
  return { lat, lng };
}

export function getCameraPositionForTarget(
  lat: number,
  lng: number,
  distance: number,
  radius: number = GLOBE_RADIUS,
  globeMatrix?: THREE.Matrix4
): THREE.Vector3 {
  const surface = latLngToVector3(lat, lng, radius);
  if (globeMatrix) {
    surface.applyMatrix4(globeMatrix);
  }
  return surface.normalize().multiplyScalar(radius + distance);
}

export function getSurfacePointForTarget(
  lat: number,
  lng: number,
  radius: number = GLOBE_RADIUS,
  globeMatrix?: THREE.Matrix4
): THREE.Vector3 {
  const surface = latLngToVector3(lat, lng, radius);
  if (globeMatrix) {
    surface.applyMatrix4(globeMatrix);
  }
  return surface;
}

export function getOntarioTarget(): CameraTargetLike {
  return { lat: 44.0, lng: -79.5, distance: 1.0 };
}

export function getStoryOverviewTarget(): CameraTargetLike {
  return { straight: true, distance: 4, duration: 2.5 };
}

interface CameraTargetLike {
  lat?: number;
  lng?: number;
  distance: number;
  duration?: number;
  straight?: boolean;
}

export function lerpVector3(
  from: THREE.Vector3,
  to: THREE.Vector3,
  t: number
): THREE.Vector3 {
  return from.clone().lerp(to, t);
}

export function getGlobeQuaternionForLatLng(
  lat: number,
  lng: number,
  radius: number = GLOBE_RADIUS
): THREE.Quaternion {
  const from = latLngToVector3(lat, lng, radius).normalize();
  const to = new THREE.Vector3(0, 0, 1);
  return new THREE.Quaternion().setFromUnitVectors(from, to);
}

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

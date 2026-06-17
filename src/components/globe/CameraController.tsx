"use client";

import { useRef, useEffect, useState } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  getGlobeQuaternionForLatLng,
  getGlobeRadius,
  easeInOutCubic,
} from "@/lib/geo";
import { useGlobeStore } from "@/store/globeStore";
import { useGlobeGroupRef } from "./GlobeGroupContext";
import { impactTourLocations } from "@/lib/data";

const DEFAULT_DISTANCE = 6;
const MIN_DISTANCE = 2.5;
const MAX_DISTANCE = 12;
const DRAG_SENSITIVITY = 0.005;
const WHEEL_SENSITIVITY = 0.003;
const KEY_ROTATION_SPEED = 1.25;
const AXIS_LOCK_THRESHOLD = 8;
const MAX_PITCH = Math.PI / 3;
const TOUR_DWELL_MS = 5000;

const ROTATION_KEYS = new Set([
  "w",
  "a",
  "s",
  "d",
  "arrowup",
  "arrowdown",
  "arrowleft",
  "arrowright",
]);

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable;
}

function applyGrabRotation(
  globe: THREE.Object3D,
  deltaX: number,
  deltaY: number,
  axis: "horizontal" | "vertical" | "both" = "both",
  sensitivity = DRAG_SENSITIVITY
) {
  if (axis === "horizontal" || axis === "both") {
    globe.rotation.y -= deltaX * sensitivity;
  }
  if (axis === "vertical" || axis === "both") {
    globe.rotation.x = THREE.MathUtils.clamp(
      globe.rotation.x - deltaY * sensitivity,
      -MAX_PITCH,
      MAX_PITCH
    );
  }
  globe.rotation.z = 0;
}

export default function CameraController() {
  const { camera, gl } = useThree();
  const globeGroupRef = useGlobeGroupRef();

  const cameraTarget = useGlobeStore((s) => s.cameraTarget);
  const cameraRequestId = useGlobeStore((s) => s.cameraRequestId);
  const mode = useGlobeStore((s) => s.mode);
  const hasEntered = useGlobeStore((s) => s.hasEntered);
  const freeExplore = useGlobeStore((s) => s.freeExplore);
  const isAutoTouring = useGlobeStore((s) => s.isAutoTouring);
  const tourIndex = useGlobeStore((s) => s.tourIndex);
  const setTourIndex = useGlobeStore((s) => s.setTourIndex);
  const selectPin = useGlobeStore((s) => s.selectPin);

  const processedRequestId = useRef(0);
  const lastTourIndexRef = useRef<number | null>(null);
  const cameraDistanceRef = useRef(DEFAULT_DISTANCE);
  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const dragStartRef = useRef({ x: 0, y: 0 });
  const dragAxisRef = useRef<"horizontal" | "vertical" | null>(null);
  const keysPressedRef = useRef(new Set<string>());

  const [isAnimating, setIsAnimating] = useState(false);

  const animRef = useRef({
    active: false,
    startTime: 0,
    duration: 2000,
    fromQuat: new THREE.Quaternion(),
    toQuat: new THREE.Quaternion(),
    toStraight: false,
    fromDistance: DEFAULT_DISTANCE,
    toDistance: DEFAULT_DISTANCE,
  });

  const tourTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const interactionEnabled =
    hasEntered &&
    !isAnimating &&
    !isAutoTouring &&
    (mode === "impact" || (mode === "story" && freeExplore));

  useEffect(() => {
    camera.position.set(0, 0, DEFAULT_DISTANCE);
    camera.lookAt(0, 0, 0);
    cameraDistanceRef.current = DEFAULT_DISTANCE;
  }, [camera]);

  useEffect(() => {
    if (!cameraTarget || cameraRequestId === processedRequestId.current) return;

    processedRequestId.current = cameraRequestId;

    const globe = globeGroupRef?.current;
    if (!globe) return;

    animRef.current = {
      active: true,
      startTime: performance.now(),
      duration: (cameraTarget.duration ?? 2) * 1000,
      fromQuat: globe.quaternion.clone(),
      toQuat: cameraTarget.straight
        ? new THREE.Quaternion()
        : getGlobeQuaternionForLatLng(
            cameraTarget.lat ?? 0,
            cameraTarget.lng ?? 0
          ),
      toStraight: !!cameraTarget.straight,
      fromDistance: cameraDistanceRef.current,
      toDistance: getGlobeRadius() + cameraTarget.distance,
    };
    setIsAnimating(true);
  }, [cameraTarget, cameraRequestId, globeGroupRef]);

  useEffect(() => {
    if (mode !== "impact" || !isAutoTouring) {
      lastTourIndexRef.current = null;
      if (tourTimerRef.current) clearTimeout(tourTimerRef.current);
      return;
    }

    const location = impactTourLocations[tourIndex];
    if (!location) {
      useGlobeStore.getState().setAutoTouring(false);
      return;
    }

    if (lastTourIndexRef.current === tourIndex) return;
    lastTourIndexRef.current = tourIndex;

    selectPin(location);
    useGlobeStore.getState().requestCameraFly({
      lat: location.lat,
      lng: location.lng,
      distance: 3.2,
      duration: 2.2,
    });

    tourTimerRef.current = setTimeout(() => {
      const nextIndex = (tourIndex + 1) % impactTourLocations.length;
      setTourIndex(nextIndex);
    }, TOUR_DWELL_MS);

    return () => {
      if (tourTimerRef.current) clearTimeout(tourTimerRef.current);
    };
  }, [mode, isAutoTouring, tourIndex, selectPin, setTourIndex]);

  useEffect(() => {
    const canvas = gl.domElement;

    const onPointerDown = (event: PointerEvent) => {
      if (!interactionEnabled) return;
      isDraggingRef.current = true;
      dragAxisRef.current = null;
      dragStartRef.current = { x: event.clientX, y: event.clientY };
      lastPointerRef.current = { x: event.clientX, y: event.clientY };
      canvas.setPointerCapture(event.pointerId);
      canvas.style.cursor = "grabbing";
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!isDraggingRef.current || !globeGroupRef?.current) return;

      const globe = globeGroupRef.current;

      if (dragAxisRef.current === null) {
        const totalX = event.clientX - dragStartRef.current.x;
        const totalY = event.clientY - dragStartRef.current.y;
        if (
          Math.abs(totalX) < AXIS_LOCK_THRESHOLD &&
          Math.abs(totalY) < AXIS_LOCK_THRESHOLD
        ) {
          return;
        }
        dragAxisRef.current =
          Math.abs(totalX) >= Math.abs(totalY) ? "horizontal" : "vertical";
      }

      const deltaX = event.clientX - lastPointerRef.current.x;
      const deltaY = event.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: event.clientX, y: event.clientY };

      if (dragAxisRef.current === "horizontal") {
        applyGrabRotation(globe, deltaX, 0, "horizontal");
      } else {
        applyGrabRotation(globe, 0, deltaY, "vertical");
      }
    };

    const endDrag = (event: PointerEvent) => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      dragAxisRef.current = null;
      if (canvas.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }
      canvas.style.cursor = interactionEnabled ? "grab" : "default";
    };

    const onWheel = (event: WheelEvent) => {
      if (!interactionEnabled) return;
      event.preventDefault();

      const globe = globeGroupRef?.current;
      if (!globe) return;

      if (event.ctrlKey) {
        cameraDistanceRef.current = THREE.MathUtils.clamp(
          cameraDistanceRef.current + event.deltaY * 0.01,
          MIN_DISTANCE,
          MAX_DISTANCE
        );
        camera.position.z = cameraDistanceRef.current;
        return;
      }

      const absX = Math.abs(event.deltaX);
      const absY = Math.abs(event.deltaY);
      const isTrackpadPan =
        event.deltaMode === WheelEvent.DOM_DELTA_PIXEL || absX > 0;

      if (isTrackpadPan && (absX > 0 || absY > 0)) {
        if (absX >= absY) {
          applyGrabRotation(globe, event.deltaX, 0, "horizontal", WHEEL_SENSITIVITY);
        } else {
          applyGrabRotation(globe, 0, event.deltaY, "vertical", WHEEL_SENSITIVITY);
        }
        return;
      }

      if (absY > 0) {
        cameraDistanceRef.current = THREE.MathUtils.clamp(
          cameraDistanceRef.current + event.deltaY * 0.01,
          MIN_DISTANCE,
          MAX_DISTANCE
        );
        camera.position.z = cameraDistanceRef.current;
      }
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
    canvas.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", endDrag);
      canvas.removeEventListener("pointercancel", endDrag);
      canvas.removeEventListener("wheel", onWheel);
      canvas.style.cursor = "default";
    };
  }, [gl, globeGroupRef, interactionEnabled, camera]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!interactionEnabled || isTypingTarget(event.target)) return;

      const key = event.key.toLowerCase();
      if (!ROTATION_KEYS.has(key)) return;

      event.preventDefault();
      keysPressedRef.current.add(key);
    };

    const onKeyUp = (event: KeyboardEvent) => {
      keysPressedRef.current.delete(event.key.toLowerCase());
    };

    const clearKeys = () => keysPressedRef.current.clear();

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clearKeys);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clearKeys);
      clearKeys();
    };
  }, [interactionEnabled]);

  useEffect(() => {
    gl.domElement.style.cursor = interactionEnabled ? "grab" : "default";
  }, [gl, interactionEnabled]);

  useFrame((_, delta) => {
    const anim = animRef.current;
    const globe = globeGroupRef?.current;
    if (!globe) return;

    if (anim.active) {
      const elapsed = performance.now() - anim.startTime;
      const t = Math.min(elapsed / anim.duration, 1);
      const eased = easeInOutCubic(t);

      globe.quaternion.slerpQuaternions(anim.fromQuat, anim.toQuat, eased);
      cameraDistanceRef.current = THREE.MathUtils.lerp(
        anim.fromDistance,
        anim.toDistance,
        eased
      );
      camera.position.z = cameraDistanceRef.current;
      camera.lookAt(0, 0, 0);

      if (t >= 1) {
        anim.active = false;
        if (anim.toStraight) {
          globe.rotation.set(0, 0, 0);
          globe.quaternion.identity();
        }
        setIsAnimating(false);
      }
      return;
    }

    if (!interactionEnabled) return;

    const keys = keysPressedRef.current;
    let yaw = 0;
    let pitch = 0;

    if (keys.has("a") || keys.has("arrowleft")) yaw += 1;
    if (keys.has("d") || keys.has("arrowright")) yaw -= 1;
    if (keys.has("w") || keys.has("arrowup")) pitch += 1;
    if (keys.has("s") || keys.has("arrowdown")) pitch -= 1;

    if (yaw === 0 && pitch === 0) return;

    globe.rotation.y += yaw * KEY_ROTATION_SPEED * delta;
    globe.rotation.x = THREE.MathUtils.clamp(
      globe.rotation.x + pitch * KEY_ROTATION_SPEED * delta,
      -MAX_PITCH,
      MAX_PITCH
    );
    globe.rotation.z = 0;
  });

  return null;
}

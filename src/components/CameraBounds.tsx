"use client";

import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export function CameraBounds({ landSize = 50, enabled = true }: { landSize?: number; enabled?: boolean }) {
  useFrame((state) => {
    if (!enabled) return;
    const target = (state.controls as { target?: THREE.Vector3 } | null)?.target;
    if (!target) return;
    const { x, y, z } = target;
    const half = landSize / 2;
    target.set(THREE.MathUtils.clamp(x, -half, half), THREE.MathUtils.clamp(y, -5, 20), THREE.MathUtils.clamp(z, -half, half));
    // Translate the whole orbit. Clamping just one end changes the view angle
    // and makes the controls correct it again on the next frame.
    state.camera.position.x += target.x - x;
    state.camera.position.y += target.y - y;
    state.camera.position.z += target.z - z;
  });
  return null;
}

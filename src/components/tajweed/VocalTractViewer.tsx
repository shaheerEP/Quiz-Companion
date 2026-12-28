"use client";

import {
  useEffect,
  useRef,
  useState,
  useMemo,
  forwardRef,
  useImperativeHandle,
} from "react";
import * as THREE from "three";
import { ChevronUp, ChevronDown, Compass, Check } from "lucide-react";
import type { LessonFrame } from "./PlaybackControls";
import { defaultOpacity, type MouthOpacity, makeTongueSurface, setOpacity } from "./mouthSurface";
import { flowFrame, sukoonProfile, type Profile } from "./sukoon";
import {
  BIO_HARD_PALATE_RATIO,
  BIO_ALVEOLAR_SHELF_U,
  ALIF_MAKHRAJ_GEARS,
  type LetterPreset,
} from "@/data/tajweedData";
import {
  playLetterAudio,
  stopLetterAudio,
  preloadLetterAudio,
  isLetterAudioPlaying,
  isAudioFetchPending,
} from "@/components/tajweed/CleanLetterAudio";

export type MakhrajSpotId =
  | "throat"
  | "tongue_back"
  | "tongue_mid"
  | "tongue_tip"
  | "lips";

export interface Makhraj3DSpotDef {
  id: MakhrajSpotId;
  label: string;
  world: [number, number, number];
  solvedClass: string;
  dotClass: string;
}

export const MAKHRAJ_3D_SPOTS: Makhraj3DSpotDef[] = [
  {
    id: "throat",
    label: "Throat",
    world: [0.0, -0.44, -0.56],
    solvedClass: "bg-rose-600 text-white border-rose-400 ring-rose-300",
    dotClass: "bg-rose-500",
  },
  {
    id: "tongue_back",
    label: "Back Tongue",
    world: [0.0, 0.25, -0.34],
    solvedClass: "bg-blue-600 text-white border-blue-400 ring-blue-300",
    dotClass: "bg-blue-500",
  },
  {
    id: "tongue_mid",
    label: "Mid Tongue",
    world: [0.0, 0.36, 0.16],
    solvedClass: "bg-blue-600 text-white border-blue-400 ring-blue-300",
    dotClass: "bg-blue-500",
  },
  {
    id: "tongue_tip",
    label: "Tip & Edge",
    world: [0.0, 0.14, 0.78],
    solvedClass: "bg-blue-600 text-white border-blue-400 ring-blue-300",
    dotClass: "bg-blue-500",
  },
  {
    id: "lips",
    label: "Lips",
    world: [0.0, -0.02, 1.04],
    solvedClass: "bg-emerald-600 text-white border-emerald-400 ring-emerald-300",
    dotClass: "bg-emerald-500",
  },
];

export interface VocalTractViewerHandle {
  showFrame: (sample: LessonFrame) => void;
  triggerSimulation: (playAudio?: boolean) => void;
  resetToMakhraj: () => void;
  resetCamera: (smooth?: boolean) => void;
  adjustCameraElevation: (deltaY: number) => void;
  applyVisibility: (opts: {
    showPalate?: boolean;
    showUpperTeeth?: boolean;
    showLowerTeeth?: boolean;
  }) => void;
  applyUpperOpacity: (val: number) => void;
  markDirty: (frames?: number) => void;
}

export interface VocalTractViewerProps {
  letter: LetterPreset;
  showMakhrajColors?: boolean;
  showAnatomy?: boolean;
  showPalate?: boolean;
  showUpperTeeth?: boolean;
  showLowerTeeth?: boolean;
  upperTeethOpacity?: number;
  mouthOpacity?: MouthOpacity;
  cutaway?: boolean;
  dhaadMode?: "right" | "left" | "both";
  gearsOverride?: Record<string, number> | null;
  paused?: boolean;
  showControls?: boolean;
  neutralPreview?: boolean;
  holdAfterSimulation?: boolean;
  interactiveSpots?: boolean;
  spotsEnabled?: boolean;
  solvedSpotId?: MakhrajSpotId | null;
  shakeSpotId?: MakhrajSpotId | null;
  onSelectSpot?: (spotId: MakhrajSpotId) => void;
  lang?: "en" | "ar" | "ml";
  className?: string;
  onSimStateChange?: (state: {
    isPlaying: boolean;
    isAudioLoading: boolean;
    hasPlayedOnce: boolean;
  }) => void;
}

const DEFAULT_NEUTRAL_GEARS: Record<string, number> = {
  ...ALIF_MAKHRAJ_GEARS,
  greenPointPos: 0,
  upperOpacity: 56,
  vocalCordsConstriction: 15,
  epiglottisTilt: 0,
  throatStation: 0,
};

const VocalTractViewer = forwardRef<VocalTractViewerHandle, VocalTractViewerProps>(
  function VocalTractViewer(
    {
      letter,
      showMakhrajColors = true,
      showAnatomy = false,
      showPalate = true,
      showUpperTeeth = true,
      showLowerTeeth = true,
      upperTeethOpacity = 56,
      mouthOpacity = defaultOpacity,
      cutaway = false,
      dhaadMode = "right",
      gearsOverride = null,
      paused = false,
      showControls = true,
      neutralPreview = false,
      holdAfterSimulation = false,
      interactiveSpots = false,
      spotsEnabled = true,
      solvedSpotId = null,
      shakeSpotId = null,
      onSelectSpot,
      lang = "en",
      className = "w-full h-full",
      onSimStateChange,
    },
    ref
  ) {
    const lessonRef = useRef<LessonFrame | null>(null);
    const opacityRef = useRef(mouthOpacity);
    const cutawayRef = useRef(cutaway);
    useEffect(() => {
      opacityRef.current = mouthOpacity;
      cutawayRef.current = cutaway;
      forceDeformRef.current = true;
    }, [mouthOpacity, cutaway]);
    const containerRef = useRef<HTMLDivElement | null>(null);

    const initialGears = neutralPreview
      ? { ...DEFAULT_NEUTRAL_GEARS, upperOpacity: upperTeethOpacity }
      : { ...(gearsOverride ?? letter.gears), upperOpacity: upperTeethOpacity };

    const targetGearsRef = useRef<Record<string, number>>({ ...initialGears });
    const currentGearsRef = useRef<Record<string, number>>({ ...initialGears });

    const currentLetterRef = useRef(letter);
    const dhaadModeRef = useRef(dhaadMode);
    const showAnatomyRef = useRef(showAnatomy);
    const showMakhrajColorsRef = useRef(neutralPreview ? false : showMakhrajColors);
    const pausedRef = useRef(paused);
    const neutralPreviewRef = useRef(neutralPreview);
    const holdAfterSimulationRef = useRef(holdAfterSimulation);
    const interactiveSpotsRef = useRef(interactiveSpots);
    const spotPinRefs = useRef<Partial<Record<MakhrajSpotId, HTMLButtonElement | null>>>({});
    const projVecRef = useRef(new THREE.Vector3());
    const forceDeformRef = useRef(true);

    const isSimulatingRef = useRef(false);
    const simulationStartTimeRef = useRef(0);
    const simulationClipRef = useRef<Profile | null>(null);
    const morphProgressRef = useRef(neutralPreview ? 0.0 : 1.0);
    const isRestingAtAlifRef = useRef(neutralPreview);

    const isPlayingSimRef = useRef(false);
    const hasPlayedOnceRef = useRef(false);
    const isAudioLoadingRef = useRef(false);
    const onSimStateChangeRef = useRef(onSimStateChange);
    onSimStateChangeRef.current = onSimStateChange;

    const emitSimState = () => {
      onSimStateChangeRef.current?.({
        isPlaying: isPlayingSimRef.current,
        isAudioLoading: isAudioLoadingRef.current,
        hasPlayedOnce: hasPlayedOnceRef.current,
      });
    };

    const DEFAULT_CAM = useMemo(
      () => ({
        radius: 3.60,
        theta: -1.26,
        phi: 1.52,
        target: new THREE.Vector3(0.0, -0.145, 0.16),
      }),
      []
    );

    const camPoseRef = useRef({
      radius: 3.60,
      theta: -1.26,
      phi: 1.52,
      target: new THREE.Vector3(0.0, -0.145, 0.16),
    });

    const camAnimRef = useRef<{
      startRadius: number;
      targetRadius?: number;
      startTheta: number;
      targetTheta: number;
      startPhi: number;
      targetPhi?: number;
      startTarget?: THREE.Vector3;
      targetTarget?: THREE.Vector3;
      startTime: number;
      duration: number;
    } | null>(null);

    const sceneElementsRef = useRef<{
      scene: THREE.Scene;
      camera: THREE.PerspectiveCamera;
      renderer: THREE.WebGLRenderer;
      spherical: { radius: number; theta: number; phi: number; target: THREE.Vector3 };
      hardPalateMesh: THREE.Mesh;
      softPalateMesh: THREE.Mesh;
      alveolarArcMesh: THREE.Mesh;
      upperTeethGroup: THREE.Group;
      lowerTeethGroup: THREE.Group;
      lowerJawPivot: THREE.Group;
      tongueMesh: THREE.Mesh;
      lipsGroup: THREE.Group;
      upperLipMesh: THREE.Mesh;
      lowerLipMesh: THREE.Mesh;
      throatRoot?: THREE.Group;
      pharynxMesh?: THREE.Mesh;
      epiglottisPivot?: THREE.Group;
      epiglottisMesh?: THREE.Mesh;
      leftVocalCord?: THREE.Mesh;
      rightVocalCord?: THREE.Mesh;
      airwayParticles?: THREE.Points;
      particlePointsData?: { t: number; laneX: number; laneZ: number; speedOffset: number }[];
      upperToothMaterial?: THREE.MeshStandardMaterial;
      markDirty: (frames?: number) => void;
    } | null>(null);

    useEffect(() => {
      let active = true;
      isAudioLoadingRef.current = true;
      emitSimState();
      preloadLetterAudio(letter.letter)
        .catch(() => {})
        .finally(() => {
          if (!active) return;
          isAudioLoadingRef.current = false;
          emitSimState();
        });
      return () => {
        active = false;
      };
    }, [letter.letter]);

    const prevLetterIdRef = useRef(letter.id);
    const prevNeutralRef = useRef(neutralPreview);

    useEffect(() => {
      currentLetterRef.current = letter;
      dhaadModeRef.current = dhaadMode;
      showAnatomyRef.current = showAnatomy;
      showMakhrajColorsRef.current = neutralPreview ? false : showMakhrajColors;
      pausedRef.current = paused;
      neutralPreviewRef.current = neutralPreview;
      holdAfterSimulationRef.current = holdAfterSimulation;
      interactiveSpotsRef.current = interactiveSpots;

      if (prevLetterIdRef.current !== letter.id) {
        prevLetterIdRef.current = letter.id;
        prevNeutralRef.current = neutralPreview;
        isSimulatingRef.current = false;
        isRestingAtAlifRef.current = neutralPreview;
        isPlayingSimRef.current = false;
        emitSimState();
        morphProgressRef.current = neutralPreview ? 0.0 : 1.0;
        const nextGears = neutralPreview
          ? { ...DEFAULT_NEUTRAL_GEARS, upperOpacity: upperTeethOpacity }
          : { ...letter.gears, upperOpacity: upperTeethOpacity };
        targetGearsRef.current = { ...nextGears };
      } else if (prevNeutralRef.current !== neutralPreview) {
        prevNeutralRef.current = neutralPreview;
        if (neutralPreview) {
          isSimulatingRef.current = false;
          isRestingAtAlifRef.current = true;
          isPlayingSimRef.current = false;
          emitSimState();
          morphProgressRef.current = 0.0;
          targetGearsRef.current = { ...DEFAULT_NEUTRAL_GEARS, upperOpacity: upperTeethOpacity };
        } else {
          isRestingAtAlifRef.current = false;
          targetGearsRef.current = { ...letter.gears, upperOpacity: upperTeethOpacity };
        }
      }

      forceDeformRef.current = true;
      sceneElementsRef.current?.markDirty(4);
    }, [
      letter,
      dhaadMode,
      showAnatomy,
      showMakhrajColors,
      paused,
      neutralPreview,
      holdAfterSimulation,
      interactiveSpots,
      upperTeethOpacity,
    ]);

    useEffect(() => {
      if (!gearsOverride || neutralPreview) return;
      lessonRef.current = null;
      isSimulatingRef.current = false;
      isRestingAtAlifRef.current = false;
      morphProgressRef.current = 1.0;
      targetGearsRef.current = { ...gearsOverride, upperOpacity: currentGearsRef.current.upperOpacity };
      forceDeformRef.current = true;
      sceneElementsRef.current?.markDirty(3);
    }, [gearsOverride, neutralPreview]);

    const [joystickKnob, setJoystickKnob] = useState({ x: 0, y: 0 });
    const [isJoystickActive, setIsJoystickActive] = useState(false);
    const joystickCenterRef = useRef({ x: 0, y: 0 });
    const joystickActiveRef = useRef(false);
    const joystickDeltaRef = useRef<{ x: number; y: number } | null>(null);
    const JOYSTICK_MAX_R = 22;

    const updateJoystickDelta = (clientX: number, clientY: number) => {
      const dx = clientX - joystickCenterRef.current.x;
      const dy = clientY - joystickCenterRef.current.y;
      const dist = Math.hypot(dx, dy);
      const clampedDist = Math.min(JOYSTICK_MAX_R, dist);
      const angle = Math.atan2(dy, dx);
      const kx = dist === 0 ? 0 : Math.cos(angle) * clampedDist;
      const ky = dist === 0 ? 0 : Math.sin(angle) * clampedDist;
      setJoystickKnob({ x: kx, y: ky });
      joystickDeltaRef.current = { x: kx / JOYSTICK_MAX_R, y: ky / JOYSTICK_MAX_R };
    };

    const handleJoystickPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      joystickActiveRef.current = true;
      setIsJoystickActive(true);
      const rect = e.currentTarget.getBoundingClientRect();
      joystickCenterRef.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      updateJoystickDelta(e.clientX, e.clientY);
      try {
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
      } catch {}
    };

    const handleJoystickPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!joystickActiveRef.current) return;
      e.preventDefault();
      e.stopPropagation();
      updateJoystickDelta(e.clientX, e.clientY);
    };

    const handleJoystickPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!joystickActiveRef.current) return;
      e.preventDefault();
      e.stopPropagation();
      joystickActiveRef.current = false;
      setIsJoystickActive(false);
      setJoystickKnob({ x: 0, y: 0 });
      joystickDeltaRef.current = null;
      try {
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {}
    };

    const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      joystickActiveRef.current = true;
      setIsJoystickActive(true);
      const rect = e.currentTarget.getBoundingClientRect();
      joystickCenterRef.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      if (e.touches.length > 0) {
        updateJoystickDelta(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
      if (!joystickActiveRef.current) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.touches.length > 0) {
        updateJoystickDelta(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      joystickActiveRef.current = false;
      setIsJoystickActive(false);
      setJoystickKnob({ x: 0, y: 0 });
      joystickDeltaRef.current = null;
    };

    useEffect(() => {
      const handleGlobalRelease = () => {
        if (joystickActiveRef.current) {
          joystickActiveRef.current = false;
          setIsJoystickActive(false);
          setJoystickKnob({ x: 0, y: 0 });
          joystickDeltaRef.current = null;
        }
      };
      window.addEventListener("pointerup", handleGlobalRelease);
      window.addEventListener("pointercancel", handleGlobalRelease);
      window.addEventListener("touchend", handleGlobalRelease);
      window.addEventListener("touchcancel", handleGlobalRelease);
      return () => {
        window.removeEventListener("pointerup", handleGlobalRelease);
        window.removeEventListener("pointercancel", handleGlobalRelease);
        window.removeEventListener("touchend", handleGlobalRelease);
        window.removeEventListener("touchcancel", handleGlobalRelease);
      };
    }, []);

    const adjustCameraElevation = (deltaY: number) => {
      if (!sceneElementsRef.current) return;
      const { spherical, camera, scene, renderer, markDirty } = sceneElementsRef.current;
      spherical.target.y = Math.max(-0.95, Math.min(0.7, spherical.target.y + deltaY));
      camPoseRef.current.target.copy(spherical.target);
      camera.position.x = spherical.target.x + spherical.radius * Math.sin(spherical.phi) * Math.sin(spherical.theta);
      camera.position.y = spherical.target.y + spherical.radius * Math.cos(spherical.phi);
      camera.position.z = spherical.target.z + spherical.radius * Math.sin(spherical.phi) * Math.cos(spherical.theta);
      camera.lookAt(spherical.target);
      markDirty(2);
      renderer.render(scene, camera);
    };

    const elevationAnimRef = useRef<number | null>(null);
    const elevationDirRef = useRef<number>(0);

    const startElevation = (dir: number) => {
      elevationDirRef.current = dir;
      adjustCameraElevation(dir * 0.04);
      if (elevationAnimRef.current === null) {
        let lastAnimTime = performance.now();
        const step = (now: number) => {
          if (elevationDirRef.current !== 0) {
            const dt = Math.min(0.05, (now - lastAnimTime) / 1000);
            lastAnimTime = now;
            adjustCameraElevation(elevationDirRef.current * 0.55 * dt);
            elevationAnimRef.current = requestAnimationFrame(step);
          } else {
            elevationAnimRef.current = null;
          }
        };
        elevationAnimRef.current = requestAnimationFrame(step);
      }
    };

    const stopElevation = () => {
      elevationDirRef.current = 0;
      if (elevationAnimRef.current !== null) {
        cancelAnimationFrame(elevationAnimRef.current);
        elevationAnimRef.current = null;
      }
    };

    useEffect(() => {
      return () => stopElevation();
    }, []);

    const triggerSimulation = (playAudio = true) => {
      const ltr = currentLetterRef.current;
      if (
        isSimulatingRef.current ||
        (playAudio && (isLetterAudioPlaying(ltr.letter) || isAudioFetchPending(ltr.letter) || isAudioLoadingRef.current))
      ) {
        return;
      }
      isSimulatingRef.current = true;
      isPlayingSimRef.current = true;
      hasPlayedOnceRef.current = true;
      emitSimState();

      isRestingAtAlifRef.current = false;
      morphProgressRef.current = 0.0;
      Object.keys(ALIF_MAKHRAJ_GEARS).forEach((k) => {
        currentGearsRef.current[k] = ALIF_MAKHRAJ_GEARS[k];
      });
      forceDeformRef.current = true;
      simulationStartTimeRef.current = performance.now();
      sceneElementsRef.current?.markDirty(4);

      simulationClipRef.current = sukoonProfile(ltr);
      if (playAudio) void playLetterAudio(ltr.letter);
    };

    const resetToMakhraj = () => {
      stopLetterAudio();
      isPlayingSimRef.current = false;
      emitSimState();
      isSimulatingRef.current = false;
      isRestingAtAlifRef.current = false;
      morphProgressRef.current = 1.0;
      const nextGears = { ...currentLetterRef.current.gears, upperOpacity: currentGearsRef.current.upperOpacity };
      currentGearsRef.current = { ...nextGears };
      targetGearsRef.current = { ...nextGears };
      forceDeformRef.current = true;
      sceneElementsRef.current?.markDirty(3);
    };

    const resetCamera = (smooth = true) => {
      if (!sceneElementsRef.current) return;
      const { spherical, camera, scene, renderer, markDirty } = sceneElementsRef.current;
      if (!smooth) {
        camAnimRef.current = null;
        spherical.radius = DEFAULT_CAM.radius;
        spherical.theta = DEFAULT_CAM.theta;
        spherical.phi = DEFAULT_CAM.phi;
        spherical.target.copy(DEFAULT_CAM.target);
        camPoseRef.current.radius = spherical.radius;
        camPoseRef.current.theta = spherical.theta;
        camPoseRef.current.phi = spherical.phi;
        camPoseRef.current.target.copy(spherical.target);
        camera.position.x = spherical.target.x + spherical.radius * Math.sin(spherical.phi) * Math.sin(spherical.theta);
        camera.position.y = spherical.target.y + spherical.radius * Math.cos(spherical.phi);
        camera.position.z = spherical.target.z + spherical.radius * Math.sin(spherical.phi) * Math.cos(spherical.theta);
        camera.lookAt(spherical.target);
        markDirty(2);
        renderer.render(scene, camera);
        return;
      }

      let diffTheta = DEFAULT_CAM.theta - (spherical.theta % (Math.PI * 2));
      while (diffTheta > Math.PI) diffTheta -= Math.PI * 2;
      while (diffTheta < -Math.PI) diffTheta += Math.PI * 2;

      camAnimRef.current = {
        startRadius: spherical.radius,
        startTheta: spherical.theta,
        targetTheta: spherical.theta + diffTheta,
        startPhi: spherical.phi,
        startTime: performance.now(),
        duration: 380,
      };
    };

    const applyVisibility = (opts: {
      showPalate?: boolean;
      showUpperTeeth?: boolean;
      showLowerTeeth?: boolean;
    }) => {
      if (!sceneElementsRef.current) return;
      const {
        hardPalateMesh,
        softPalateMesh,
        alveolarArcMesh,
        upperTeethGroup,
        lowerTeethGroup,
        scene,
        camera,
        renderer,
        markDirty,
      } = sceneElementsRef.current;
      if (opts.showPalate !== undefined) {
        hardPalateMesh.visible = opts.showPalate;
        softPalateMesh.visible = opts.showPalate;
        alveolarArcMesh.visible = opts.showPalate;
      }
      if (opts.showUpperTeeth !== undefined) upperTeethGroup.visible = opts.showUpperTeeth;
      if (opts.showLowerTeeth !== undefined) lowerTeethGroup.visible = opts.showLowerTeeth;
      markDirty(2);
      renderer.render(scene, camera);
    };

    const applyUpperOpacity = (val: number) => {
      targetGearsRef.current.upperOpacity = val;
      currentGearsRef.current.upperOpacity = val;
      if (sceneElementsRef.current) {
        const { upperToothMaterial, scene, camera, renderer, markDirty } = sceneElementsRef.current;
        if (upperToothMaterial) {
          setOpacity(upperToothMaterial, val);
        }
        markDirty(2);
        renderer.render(scene, camera);
      }
    };

    useImperativeHandle(ref, () => ({
      showFrame: sample => {
        lessonRef.current = sample;
        forceDeformRef.current = true;
      },
      triggerSimulation,
      resetToMakhraj,
      resetCamera,
      adjustCameraElevation,
      applyVisibility,
      applyUpperOpacity,
      markDirty: (frames = 3) => sceneElementsRef.current?.markDirty(frames),
    }));

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();


    const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 100);
    const spherical = {
      radius: camPoseRef.current.radius,
      theta: camPoseRef.current.theta,
      phi: camPoseRef.current.phi,
      target: camPoseRef.current.target.clone()
    };
    const updateCamPos = () => {
      camera.position.x = spherical.target.x + spherical.radius * Math.sin(spherical.phi) * Math.sin(spherical.theta);
      camera.position.y = spherical.target.y + spherical.radius * Math.cos(spherical.phi);
      camera.position.z = spherical.target.z + spherical.radius * Math.sin(spherical.phi) * Math.cos(spherical.theta);
      camera.lookAt(spherical.target);
      camPoseRef.current.radius = spherical.radius;
      camPoseRef.current.theta = spherical.theta;
      camPoseRef.current.phi = spherical.phi;
      camPoseRef.current.target.copy(spherical.target);
    };
    updateCamPos();

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.localClippingEnabled = true;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    // Warm key light and cool rim light separate the layers against navy.
    const ambientLight = new THREE.AmbientLight(0xffe6e1, 0.40);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xfff7f1, 0xb7d6ff, 0.74);
    hemiLight.position.set(0, 2.4, 0.8);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xfffaf0, 2.15);
    dirLight.position.set(-2.2, 3.3, 2.7);
    scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0xcceaff, 1.45);
    fillLight.position.set(2.2, 1.0, -1.6);
    scene.add(fillLight);

    const bounceLight = new THREE.DirectionalLight(0xffe0d9, 0.68);
    bounceLight.position.set(0.0, -1.8, 0.8);
    scene.add(bounceLight);

    const mouthRoot = new THREE.Group();
    scene.add(mouthRoot);

    // Palate math
    const getPalateFrontArchZ = (signedTx: number) => 0.90 - 0.18 * signedTx * signedTx;
    const getPalateHalfWidth = (u: number) => 0.32 + 0.36 * Math.pow(Math.max(0.0, Math.min(1.0, u)), 0.60);

    const invertPalateXZ = (x: number, z: number) => {
      if (z < -0.19) {
        const v = Math.max(0.0, Math.min(1.0, (-0.19 - z) / 0.52));
        const halfW = 0.68 * (1.0 - 0.42 * Math.pow(v, 1.35));
        const signedTx = Math.max(-1.0, Math.min(1.0, x / Math.max(0.08, halfW)));
        return { isSoft: true, u: 1.0, v, tx: Math.abs(signedTx), signedTx };
      }
      let signedTx = Math.max(-1.0, Math.min(1.0, x / 0.32));
      let zFront = getPalateFrontArchZ(signedTx);
      let u = Math.max(0.0, Math.min(1.0, (zFront - z) / (zFront + 0.19)));
      for (let i = 0; i < 6; i++) {
        const halfW = getPalateHalfWidth(u);
        signedTx = Math.max(-1.0, Math.min(1.0, x / halfW));
        zFront = getPalateFrontArchZ(signedTx);
        u = Math.max(0.0, Math.min(1.0, (zFront - z) / (zFront + 0.19)));
      }
      return { isSoft: false, u, v: 0.0, tx: Math.abs(signedTx), signedTx };
    };

    const getPalateCeilingY = (x: number, z: number) => {
      const { isSoft, u, v, tx } = invertPalateXZ(x, z);
      let edgeY: number, domePeakY: number;
      if (!isSoft) {
        const gingivalCollarDip = -0.014 * Math.exp(-Math.pow(u / 0.032, 2));
        edgeY = 0.232 + 0.046 * Math.sin(u * Math.PI * 0.85) + gingivalCollarDip * 0.6;
        if (u <= BIO_ALVEOLAR_SHELF_U) {
          const tShelf = u / BIO_ALVEOLAR_SHELF_U;
          const boundaryCrease = -0.008 * Math.exp(-Math.pow((u - BIO_ALVEOLAR_SHELF_U) / 0.012, 2));
          domePeakY = 0.232 + 0.042 * tShelf + gingivalCollarDip + boundaryCrease;
        } else {
          const uVault = (u - BIO_ALVEOLAR_SHELF_U) / (1.0 - BIO_ALVEOLAR_SHELF_U);
          const boundaryCrease = -0.008 * Math.exp(-Math.pow((u - BIO_ALVEOLAR_SHELF_U) / 0.012, 2));
          const mainVault = 0.042 + 0.212 * Math.sin(Math.pow(uVault, 0.68) * Math.PI * 0.80) + boundaryCrease;
          domePeakY = 0.232 + mainVault;
        }
      } else {
        const startPeak = 0.232 + 0.042 + 0.212 * Math.sin(Math.PI * 0.80);
        edgeY = 0.268 - 0.055 * Math.pow(v, 1.25);
        domePeakY = startPeak - 0.105 * Math.pow(v, 1.25);
      }
      const crossExp = (!isSoft && u <= BIO_ALVEOLAR_SHELF_U) ? 0.72 : 1.15;
      const domeProfile = Math.pow(Math.cos(tx * Math.PI * 0.48), crossExp);
      // Curved transverse folds behind the shelf, and a fine midline seam.
      const foldZone = Math.exp(-(((u - 0.30) / 0.15) ** 2)) * (1 - tx * tx);
      const folds = 0.009 * foldZone * Math.cos(82 * (u - 0.065 * tx ** 1.4));
      const seam = 0.008 * Math.exp(-((tx / 0.045) ** 2)) * Math.sin(u * Math.PI);
      return edgeY + domeProfile * (domePeakY - edgeY) - folds - seam;
    };

    const createPalateSectionGeometry = (tzStart: number, tzEnd: number, segsZ = 44, segsX = 44) => {
      const geom = new THREE.BufferGeometry();
      const positions: number[] = [];
      const colors: number[] = [];
      const uArray: number[] = [];
      const isSoftArray: number[] = [];
      const indices: number[] = [];
      const ringSize = segsX + 1;
      const isSoftSection = (tzStart >= BIO_HARD_PALATE_RATIO - 0.005);

      for (let iz = 0; iz <= segsZ; iz++) {
        const tz = tzStart + (iz / segsZ) * (tzEnd - tzStart);
        for (let ix = 0; ix <= segsX; ix++) {
          const signedTx = (ix / segsX) * 2 - 1;
          let x = 0, z = 0, u = 1.0;
          if (!isSoftSection) {
            u = Math.max(0.0, Math.min(1.0, tz / BIO_HARD_PALATE_RATIO));
            const halfW = getPalateHalfWidth(u);
            x = signedTx * halfW;
            const zFront = getPalateFrontArchZ(signedTx);
            z = zFront * (1.0 - u) + (-0.19) * u;
          } else {
            const v = Math.max(0.0, Math.min(1.0, (tz - BIO_HARD_PALATE_RATIO) / (1.0 - BIO_HARD_PALATE_RATIO)));
            const halfW = 0.68 * (1.0 - 0.42 * Math.pow(v, 1.35));
            x = signedTx * halfW;
            z = -0.19 - v * 0.52 * (1.0 - 0.18 * signedTx * signedTx);
          }

          const y = getPalateCeilingY(x, z);
          positions.push(x, y, z);
          uArray.push(u);
          isSoftArray.push(isSoftSection ? 1 : 0);

          let rCol: number, gCol: number, bCol: number;
          if (!isSoftSection && u <= BIO_ALVEOLAR_SHELF_U) {
            const fineStriation = 0.035 * Math.cos((u / BIO_ALVEOLAR_SHELF_U) * Math.PI * 6.0);
            const boundaryGlow = Math.exp(-Math.pow((u - BIO_ALVEOLAR_SHELF_U) / 0.012, 2)) * 0.12;
            const archEdgeShade = Math.pow(Math.abs(signedTx), 2.2) * 0.10;
            rCol = Math.min(1.0, 0.92 + fineStriation + boundaryGlow - archEdgeShade * 0.4);
            gCol = Math.min(1.0, 0.43 + fineStriation * 0.8 + boundaryGlow - archEdgeShade * 0.35);
            bCol = Math.min(1.0, 0.22 + fineStriation * 0.5 + boundaryGlow * 1.2 - archEdgeShade * 0.25);
          } else {
            const domeCrestShade = Math.pow(Math.max(0.0, Math.min(1.0, (y - 0.24) / 0.22)), 1.5) * 0.18;
            const endEdgeShade = Math.pow(Math.max(0.0, (tz - 0.86) / 0.14), 1.5) * 0.18;
            const archRimShade = Math.pow(Math.abs(signedTx), 2.2) * 0.12;
            const rimShade = Math.min(0.36, domeCrestShade + endEdgeShade + archRimShade);
            rCol = 0.72 - 0.40 * rimShade;
            gCol = 0.245 - 0.24 * rimShade;
            bCol = 0.265 - 0.22 * rimShade;
          }
          colors.push(rCol, gCol, bCol);
        }
      }

      for (let iz = 0; iz < segsZ; iz++) {
        for (let ix = 0; ix < segsX; ix++) {
          const a = iz * ringSize + ix;
          const b = a + 1;
          const c = (iz + 1) * ringSize + ix;
          const d = c + 1;
          indices.push(a, b, c, b, d, c);
        }
      }

      geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geom.setIndex(indices);
      geom.computeVertexNormals();
      geom.userData = {
        baseColors: new Float32Array(colors),
        uArray: new Float32Array(uArray),
        isSoftArray: new Uint8Array(isSoftArray)
      };
      return geom;
    };

    // Dental arch builders
    const buildArchLookupTable = (isUpper: boolean) => {
      const N = 360;
      const wMax = isUpper ? 0.74 : 0.69;
      const zFront = isUpper ? 0.96 : 0.90;
      const zBack = isUpper ? -0.56 : -0.54;
      const pts: Array<{ t: number; x: number; z: number; arcLen: number; uArc?: number }> = [];
      let cumLen = 0;

      for (let i = 0; i <= N; i++) {
        const t = i / N;
        const angle = t * (Math.PI * 0.48);
        const x = wMax * Math.sin(angle);
        const z = zFront - (1 - Math.cos(angle)) * (zFront - zBack) * 0.72 - Math.pow(t, 1.35) * (zFront - zBack) * 0.30;
        if (i > 0) {
          cumLen += Math.hypot(x - pts[i - 1].x, z - pts[i - 1].z);
        }
        pts.push({ t, x, z, arcLen: cumLen });
      }
      pts.forEach(p => { p.uArc = p.arcLen / cumLen; });
      return pts as Array<{ t: number; x: number; z: number; arcLen: number; uArc: number }>;
    };

    const upperArchTable = buildArchLookupTable(true);
    const lowerArchTable = buildArchLookupTable(false);

    const sampleArchByArcFraction = (f: number, side: number, isUpper: boolean) => {
      const table = isUpper ? upperArchTable : lowerArchTable;
      const clampedF = Math.max(0, Math.min(1, f));
      let idx = Math.floor(clampedF * (table.length - 1));
      while (idx < table.length - 1 && table[idx + 1].uArc < clampedF) idx++;
      while (idx > 0 && table[idx].uArc > clampedF) idx--;

      const p0 = table[idx];
      const p1 = table[Math.min(table.length - 1, idx + 1)];
      const span = (p1.uArc - p0.uArc) || 0.0001;
      const alpha = Math.max(0, Math.min(1, (clampedF - p0.uArc) / span));

      const xAbs = p0.x + (p1.x - p0.x) * alpha;
      const z = p0.z + (p1.z - p0.z) * alpha;
      const x = side * xAbs;

      const iPrev = Math.max(0, idx - 1);
      const iNext = Math.min(table.length - 1, idx + 2);
      const tx = side * (table[iNext].x - table[iPrev].x);
      const tz = table[iNext].z - table[iPrev].z;
      const tLen = Math.hypot(tx, tz) || 1;

      const nx = (side > 0) ? -tz / tLen : tz / tLen;
      const nz = (side > 0) ? tx / tLen : -tx / tLen;
      const speeLift = isUpper ? (Math.pow(clampedF, 1.6) * 0.05) : (Math.pow(clampedF, 1.55) * 0.14);

      return { x, z, nx, nz, speeLift };
    };

    interface ToothSpec {
      index: number;
      fStart: number;
      fEnd: number;
      height: number;
      depth: number;
      type: string;
    }

    const createToothMesh = (spec: ToothSpec, side: number, isUpper: boolean, mat: THREE.Material) => {
      const segsU = 32;
      const segsV = 20;
      const geom = new THREE.BufferGeometry();
      const positions: number[] = [];
      const colors: number[] = [];
      const indices: number[] = [];

      const fCenter = (spec.fStart + spec.fEnd) * 0.5;
      const fHalfSpan = (spec.fEnd - spec.fStart) * 0.508;
      const halfD = spec.depth * 0.5;
      const height = spec.height;
      const dirY = isUpper ? -1 : 1;
      const baseRootY = isUpper ? 0.24 : -0.22;

      for (let iv = 0; iv <= segsV; iv++) {
        const isRootCap = (iv === 0);
        const isOcclusalCap = (iv >= segsV - 1);
        const v = isRootCap ? 0.0 : Math.min(1.0, iv / (segsV - 2));

        let widthEnv: number;
        if (spec.type === 'incisor') {
          widthEnv = (v < 0.28) ? (0.72 + (v / 0.28) * 0.25) : (0.97 - 0.04 * Math.pow((v - 0.28) / 0.72, 1.6));
        } else if (spec.type === 'canine') {
          widthEnv = (v < 0.30) ? (0.74 + (v / 0.30) * 0.24) : (0.98 * (1.0 - 0.20 * Math.pow((v - 0.30) / 0.70, 1.4)));
        } else {
          widthEnv = (v < 0.26) ? (0.75 + (v / 0.26) * 0.23) : (0.98 + 0.04 * Math.sin(((v - 0.26) / 0.74) * Math.PI * 0.82));
        }

        const depthEnv = (spec.type === 'incisor')
          ? (0.86 * (1.0 - 0.68 * Math.pow(v, 1.25)))
          : (0.78 + 0.24 * Math.sin(v * Math.PI * 0.78));

        const cervicalGumBridge = (isUpper && fCenter < 0.35 && v < 0.36)
          ? (-0.048 * Math.pow((0.36 - v) / 0.36, 1.35) * Math.cos((fCenter / 0.35) * Math.PI * 0.5))
          : 0.0;

        for (let iu = 0; iu <= segsU; iu++) {
          const theta = (iu / segsU) * Math.PI * 2;
          const cosT = Math.cos(theta);
          const sinT = Math.sin(theta);

          let localS = Math.sign(cosT) * Math.pow(Math.abs(cosT), 0.74) * widthEnv;
          let localN = Math.sign(sinT) * Math.pow(Math.abs(sinT), 0.82) * halfD * depthEnv + cervicalGumBridge;
          let y = v * height;

          if (v > 0.55) {
            const topFactor = (v - 0.55) / 0.45;
            if (spec.type === 'incisor') {
              y -= Math.pow(Math.abs(cosT), 3.2) * 0.020 * topFactor;
            } else if (spec.type === 'canine') {
              y += (Math.pow(Math.max(0.0, 1.0 - cosT * cosT), 1.3) - 0.32) * 0.030 * topFactor;
            } else {
              const twoLobesMD = Math.sin(Math.abs(cosT) * Math.PI);
              const twoLobesBL = Math.pow(Math.abs(sinT), 1.1);
              y += (twoLobesMD * twoLobesBL * 0.026 - Math.exp(-Math.pow(sinT / 0.30, 2)) * 0.010) * topFactor;
            }
          }

          if (isRootCap) { localS = 0; localN = 0; }
          else if (isOcclusalCap) {
            const rScale = (iv === segsV) ? 0.0 : 0.48;
            localS *= rScale;
            localN *= rScale;
          }

          const fPos = fCenter + localS * fHalfSpan;
          const archSample = sampleArchByArcFraction(fPos, side, isUpper);
          const wx = archSample.x + archSample.nx * localN;
          const wz = archSample.z + archSample.nz * localN;
          const wy = baseRootY + archSample.speeLift + dirY * y;
          positions.push(wx, wy, wz);

          const capFactor = isOcclusalCap ? 0.30 : 1.0;
          const interdentalCrevice = Math.pow(Math.abs(cosT), 2.5) * 0.44 * capFactor;
          const cervicalShadow = (v < 0.28) ? Math.pow((0.28 - v) / 0.28, 1.35) * 0.28 : 0.0;
          const anteriorCurveShadow = Math.pow(Math.max(0.0, 1.0 - fPos / 0.32), 1.5) * 0.16 * capFactor;
          const lingualShadow = (sinT < 0) ? (-sinT * 0.16 * capFactor) : 0.0;
          const buccalHighlight = (sinT > 0.15) ? (Math.pow(sinT, 1.4) * (1.0 - cosT * cosT) * 0.06) : 0.0;
          const baseBrightness = isUpper ? 0.84 : 0.88;
          const shade = Math.max(0.40, Math.min(0.92, baseBrightness + buccalHighlight - interdentalCrevice - cervicalShadow - anteriorCurveShadow - lingualShadow));
          colors.push(shade * 1.10, shade * (0.96 + v * 0.07), shade * (0.77 + v * 0.16));
        }
      }

      for (let iv = 0; iv < segsV; iv++) {
        for (let iu = 0; iu < segsU; iu++) {
          const a = iv * (segsU + 1) + iu;
          const b = a + 1;
          const c = (iv + 1) * (segsU + 1) + iu;
          const d = c + 1;
          if ((side > 0) === isUpper) indices.push(a, b, c, b, d, c);
          else indices.push(a, c, b, b, c, d);
        }
      }

      geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geom.setIndex(indices);
      geom.computeVertexNormals();

      const mesh = new THREE.Mesh(geom, mat);
      mesh.name = `${isUpper ? 'Upper' : 'Lower'}_Tooth_${side}_${spec.type}_${spec.index}`;
      mesh.userData = { isUpper, side, toothIndex: spec.index, baseColors: new Float32Array(colors) };
      return mesh;
    };

    const intervals = [
        { index: 0, fStart: 0.000, fEnd: 0.102, height: 0.24, depth: 0.100, type: 'incisor' },
        { index: 1, fStart: 0.100, fEnd: 0.196, height: 0.23, depth: 0.102, type: 'incisor' },
        { index: 2, fStart: 0.194, fEnd: 0.298, height: 0.25, depth: 0.122, type: 'canine' },
        { index: 3, fStart: 0.296, fEnd: 0.412, height: 0.22, depth: 0.148, type: 'premolar' },
        { index: 4, fStart: 0.410, fEnd: 0.534, height: 0.21, depth: 0.162, type: 'premolar' },
        { index: 5, fStart: 0.532, fEnd: 0.686, height: 0.20, depth: 0.196, type: 'molar' },
        { index: 6, fStart: 0.684, fEnd: 0.840, height: 0.195, depth: 0.196, type: 'molar' },
        { index: 7, fStart: 0.838, fEnd: 0.988, height: 0.188, depth: 0.190, type: 'molar' }
      ];
    const buildDentalArch = (isUpper: boolean, mat: THREE.Material) => {
      const group = new THREE.Group();
      [-1, 1].forEach(side => {
        intervals.forEach(spec => group.add(createToothMesh(spec, side, isUpper, mat)));
      });
      return group;
    };

    const createGumGeometry = (upper: boolean) => {
      const segsArc = 160;
      const segsCross = 20;
      const geom = new THREE.BufferGeometry();
      const positions: number[] = [];
      const colors: number[] = [];
      const indices: number[] = [];

      for (let ia = 0; ia <= segsArc; ia++) {
        const s = (ia / segsArc) * 2 - 1;
        const f = Math.abs(s);
        const side = s >= 0 ? 1 : -1;
        const archPt = sampleArchByArcFraction(f, side, upper);
        const tooth = intervals.find(t => f <= t.fEnd) ?? intervals[intervals.length - 1];
        const toothWave = Math.cos(2 * Math.PI * (f - tooth.fStart) / (tooth.fEnd - tooth.fStart));
        const jawBottomY = -0.58 + Math.pow(f, 2.0) * 0.18;
        const jawCrestY = -0.15 + archPt.speeLift;

        for (let ic = 0; ic <= segsCross; ic++) {
          const tc = ic / segsCross;
          const angleC = tc * Math.PI * 2;
          const cosC = Math.cos(angleC);
          const sinC = Math.sin(angleC);

          const halfThick = 0.118 + 0.036 * Math.max(0, sinC) + (f > 0.5 ? 0.022 : 0);
          const normalOffset = -cosC * halfThick;
          const neckScallop = (sinC > 0) ? (Math.pow(sinC, 2.2) * 0.028 * toothWave) : 0.0;
          const y = (sinC >= 0) ? (jawBottomY + sinC * (jawCrestY - jawBottomY) + neckScallop) : (jawBottomY + sinC * 0.022);

          const isLabialWall = (sinC > 0 && cosC < -0.15);
          const rootBulge = isLabialWall ? ((toothWave * 0.5 + 0.5) * 0.022 * sinC * (1.1 - 0.35 * f)) : 0.0;

          const px = archPt.x + archPt.nx * (normalOffset + rootBulge);
          const pz = archPt.z + archPt.nz * (normalOffset + rootBulge);
          // Scallop the free gingival margin around each crown on both arches.
          const upperY = 0.364 + archPt.speeLift - Math.max(0, sinC) * 0.166
            - neckScallop * 0.68 - Math.min(0, sinC) * 0.04;
          positions.push(px, upper ? upperY : y, pz);

          const buccalFacing = Math.max(0.0, -cosC);
          const verticalLight = (sinC >= 0) ? (0.48 + 0.52 * Math.sin(sinC * Math.PI * 0.78)) : Math.max(0.22, 0.45 + sinC * 0.35);
          const antCurveShadow = 1.0 - 0.50 * Math.pow(Math.max(0.0, (0.34 - f) / 0.34), 1.45);
          const backEndShadow = 1.0 - 0.44 * Math.pow(Math.max(0.0, (f - 0.80) / 0.20), 1.5);
          const lingualDarken = 0.36 + 0.64 * Math.pow(buccalFacing, 0.65);
          const waveHighlight = isLabialWall ? (0.04 * toothWave) : 0.0;
          const gShade = Math.max(0.22, Math.min(1.0, verticalLight * antCurveShadow * backEndShadow * lingualDarken + waveHighlight));
          colors.push(0.86 * gShade + 0.08, 0.22 * gShade, 0.21 * gShade);
        }
      }

      const ringStride = segsCross + 1;
      for (let ia = 0; ia < segsArc; ia++) {
        for (let ic = 0; ic < segsCross; ic++) {
          const a = ia * ringStride + ic;
          const b = a + 1;
          const c = (ia + 1) * ringStride + ic;
          const d = c + 1;
          indices.push(a, b, c, b, d, c);
        }
      }

      geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geom.setIndex(indices);
      geom.computeVertexNormals();
      return geom;
    };

    const tissue = (roughness: number) => new THREE.MeshStandardMaterial({
      vertexColors: true, side: THREE.DoubleSide, roughness,
    });
    const hardPalateMaterial = tissue(0.47);
    const softPalateMaterial = tissue(0.54);
    const shelfMaterial = tissue(0.43);
    const upperToothMaterial = tissue(0.26);
    const gumMaterial = tissue(0.42);
    const lowerToothMaterial = tissue(0.26);
    upperToothMaterial.side = lowerToothMaterial.side = THREE.FrontSide;
    const tongueMaterial = tissue(0.50);
    // Only section the dental arches. Keep both edges of the tongue and
    // the contact surface of the palate intact when looking from the side.
    const dentalPlane = new THREE.Plane(new THREE.Vector3(1, 0, 0), 2);
    for (const material of [gumMaterial, upperToothMaterial, lowerToothMaterial]) {
      material.clippingPlanes = [dentalPlane];
      material.forceSinglePass = true;
    }

    const upperJawGroup = new THREE.Group();
    mouthRoot.add(upperJawGroup);

    const rows = 96, columns = 64;
    const hardGeometry = createPalateSectionGeometry(0, BIO_HARD_PALATE_RATIO, rows, columns);
    const shelfCount = Math.round(BIO_ALVEOLAR_SHELF_U * rows) * columns * 6;
    hardGeometry.addGroup(0, shelfCount, 0);
    hardGeometry.addGroup(shelfCount, rows * columns * 6 - shelfCount, 1);
    const hardPalateMesh = new THREE.Mesh(hardGeometry, [shelfMaterial, hardPalateMaterial]);
    const upperGum = new THREE.Mesh(createGumGeometry(true), gumMaterial);
    upperGum.renderOrder = 3;
    upperJawGroup.add(upperGum);
    hardPalateMesh.renderOrder = 1;
    upperJawGroup.add(hardPalateMesh);

    const softPalateMesh = new THREE.Mesh(createPalateSectionGeometry(BIO_HARD_PALATE_RATIO, 1.00, 28, 44), softPalateMaterial);
    softPalateMesh.renderOrder = 1;
    upperJawGroup.add(softPalateMesh);

    // Alveolar Boundary Arc
    const createAlveolarArcMesh = () => {
      const uBorder = BIO_ALVEOLAR_SHELF_U;
      const halfW = getPalateHalfWidth(uBorder);
      const curvePts: THREE.Vector3[] = [];
      const steps = 48;
      for (let i = 0; i <= steps; i++) {
        const signedTx = (i / steps) * 2 - 1;
        const x = signedTx * halfW;
        const zFront = getPalateFrontArchZ(signedTx);
        const z = zFront * (1.0 - uBorder) + (-0.19) * uBorder;
        const y = getPalateCeilingY(x, z) - 0.002;
        curvePts.push(new THREE.Vector3(x, y, z));
      }
      const path = new THREE.CatmullRomCurve3(curvePts);
      const tubeGeom = new THREE.TubeGeometry(path, 48, 0.0035, 8, false);
      const tubeMat = new THREE.MeshBasicMaterial({ color: 0xffbc80, transparent: true, opacity: 0.92 });
      const mesh = new THREE.Mesh(tubeGeom, tubeMat);
      mesh.renderOrder = 2;
      return mesh;
    };
    const alveolarArcMesh = createAlveolarArcMesh();
    upperJawGroup.add(alveolarArcMesh);

    const upperTeethGroup = buildDentalArch(true, upperToothMaterial);
    upperTeethGroup.renderOrder = 2;
    upperJawGroup.add(upperTeethGroup);

    // Lower jaw assembly
    const lowerJawPivot = new THREE.Group();
    lowerJawPivot.position.set(0, 0.0, -0.68);
    mouthRoot.add(lowerJawPivot);

    const lowerJawContent = new THREE.Group();
    lowerJawContent.position.set(0, 0.0, 0.68);
    lowerJawPivot.add(lowerJawContent);

    const lowerGumMesh = new THREE.Mesh(createGumGeometry(false), gumMaterial);
    lowerJawContent.add(lowerGumMesh);

    // The sublingual floor is anchored inside the mandible, below the free tip.
    const floorMaterial = new THREE.MeshStandardMaterial({ color: 0xb25561, roughness: 0.6 });
    const floorGeometry = new THREE.SphereGeometry(1, 48, 32);
    const floorPositions = floorGeometry.getAttribute('position');
    for (let i = 0; i < floorPositions.count; i++) {
      const x = floorPositions.getX(i), y = floorPositions.getY(i), z = floorPositions.getZ(i);
      const taper = 1 - 0.35 * z * z;
      floorPositions.setXYZ(i, x * 0.55 * taper, -0.38 + y * 0.217 - 0.034 * z, 0.23 + z * 0.64);
    }
    floorGeometry.computeVertexNormals();
    lowerJawContent.add(new THREE.Mesh(floorGeometry, floorMaterial));

    const lowerTeethGroup = buildDentalArch(false, lowerToothMaterial);
    lowerJawContent.add(lowerTeethGroup);

    // Tongue mesh
    const TONGUE_SEGS_Z = 56;
    const TONGUE_SEGS_U = 64;
    const tongueGeom = new THREE.BufferGeometry();
    const tonguePositions = new Float32Array((TONGUE_SEGS_Z + 1) * (TONGUE_SEGS_U + 1) * 3);
    const tongueColors = new Float32Array((TONGUE_SEGS_Z + 1) * (TONGUE_SEGS_U + 1) * 3);
    const tongueIndices: number[] = [];

    for (let iz = 0; iz < TONGUE_SEGS_Z; iz++) {
      for (let iu = 0; iu < TONGUE_SEGS_U; iu++) {
        const a = iz * (TONGUE_SEGS_U + 1) + iu;
        const b = a + 1;
        const c = (iz + 1) * (TONGUE_SEGS_U + 1) + iu;
        const d = c + 1;
        tongueIndices.push(a, b, c, b, d, c);
      }
    }
    tongueGeom.setAttribute('position', new THREE.BufferAttribute(tonguePositions, 3));
    tongueGeom.setAttribute('color', new THREE.BufferAttribute(tongueColors, 3));
    tongueGeom.setIndex(tongueIndices);

    tongueMaterial.bumpMap = makeTongueSurface(tongueGeom, TONGUE_SEGS_U, TONGUE_SEGS_Z);
    tongueMaterial.bumpScale = 0.009;
    const tongueMesh = new THREE.Mesh(tongueGeom, tongueMaterial);
    tongueMesh.frustumCulled = false;
    mouthRoot.add(tongueMesh);

    const tongueSmoothTmp = new Float32Array(tonguePositions.length);
    const smoothTongueGrid = (arr: Float32Array, passes: number, lambda: number) => {
      const W = TONGUE_SEGS_U + 1;
      const mid = Math.floor(TONGUE_SEGS_Z / 2) * W * 3;
      // is the cross-section ring closed? (first and last column coincide)
      const closed = Math.hypot(
        arr[mid] - arr[mid + TONGUE_SEGS_U * 3],
        arr[mid + 1] - arr[mid + TONGUE_SEGS_U * 3 + 1],
        arr[mid + 2] - arr[mid + TONGUE_SEGS_U * 3 + 2]
      ) < 1e-4;
      for (let p = 0; p < passes; p++) {
        for (let iz = 0; iz <= TONGUE_SEGS_Z; iz++) {
          for (let iu = 0; iu <= TONGUE_SEGS_U; iu++) {
            const i = (iz * W + iu) * 3;
            let sx = 0, sy = 0, sz = 0, n = 0;
            const ju0 = iu > 0 ? iu - 1 : (closed ? TONGUE_SEGS_U - 1 : -1);
            const ju1 = iu < TONGUE_SEGS_U ? iu + 1 : (closed ? 1 : -1);
            if (ju0 >= 0) { const j = (iz * W + ju0) * 3; sx += arr[j]; sy += arr[j + 1]; sz += arr[j + 2]; n++; }
            if (ju1 >= 0) { const j = (iz * W + ju1) * 3; sx += arr[j]; sy += arr[j + 1]; sz += arr[j + 2]; n++; }
            if (iz > 0) { const j = ((iz - 1) * W + iu) * 3; sx += arr[j]; sy += arr[j + 1]; sz += arr[j + 2]; n++; }
            if (iz < TONGUE_SEGS_Z) { const j = ((iz + 1) * W + iu) * 3; sx += arr[j]; sy += arr[j + 1]; sz += arr[j + 2]; n++; }
            tongueSmoothTmp[i]     = arr[i]     + lambda * (sx / n - arr[i]);
            tongueSmoothTmp[i + 1] = arr[i + 1] + lambda * (sy / n - arr[i + 1]);
            tongueSmoothTmp[i + 2] = arr[i + 2] + lambda * (sz / n - arr[i + 2]);
          }
        }
        arr.set(tongueSmoothTmp);
      }
    };

    // Lips group
    const lipsGroup = new THREE.Group();
    lipsGroup.visible = false;
    mouthRoot.add(lipsGroup);

    const LIP_SEGS_U = 44;
    const LIP_SEGS_V = 20;
    const realLipMaterial = tissue(0.39);

    const createLipMesh = () => {
      const geom = new THREE.BufferGeometry();
      const vCount = (LIP_SEGS_U + 1) * (LIP_SEGS_V + 1);
      const pos = new Float32Array(vCount * 3);
      const col = new Float32Array(vCount * 3);
      const ind: number[] = [];
      for (let iu = 0; iu < LIP_SEGS_U; iu++) {
        for (let iv = 0; iv < LIP_SEGS_V; iv++) {
          const a = iu * (LIP_SEGS_V + 1) + iv;
          const b = (iu + 1) * (LIP_SEGS_V + 1) + iv;
          const c = (iu + 1) * (LIP_SEGS_V + 1) + (iv + 1);
          const d = iu * (LIP_SEGS_V + 1) + (iv + 1);
          ind.push(a, b, d);
          ind.push(b, c, d);
        }
      }
      geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geom.setAttribute('color', new THREE.BufferAttribute(col, 3));
      geom.setIndex(ind);
      return new THREE.Mesh(geom, realLipMaterial);
    };
    const upperLipMesh = createLipMesh();
    const lowerLipMesh = createLipMesh();
    lipsGroup.add(upperLipMesh);
    lipsGroup.add(lowerLipMesh);

    const updateRealLipsGeometry = (lipMode: string) => {
      const activeLetter = currentLetterRef.current;
      const showMarker = showMakhrajColorsRef.current && !showAnatomyRef.current;
      const makhrajMorphProgress = morphProgressRef.current;
      [
        { mesh: upperLipMesh, isUpper: true },
        { mesh: lowerLipMesh, isUpper: false }
      ].forEach(({ mesh, isUpper }) => {
        const posArr = mesh.geometry.attributes.position.array as Float32Array;
        const colArr = mesh.geometry.attributes.color.array as Float32Array;
        let pPtr = 0, cPtr = 0;

        for (let iu = 0; iu <= LIP_SEGS_U; iu++) {
          const u = (iu / LIP_SEGS_U) * 2 - 1;
          const isEnd = (iu === 0 || iu === LIP_SEGS_U);
          const cornerTaper = isEnd ? 0.0 : Math.pow(Math.max(0.0, 1.0 - u * u), 0.55);

          const archAngle = u * (Math.PI * 0.36);
          const baseArchX = Math.sin(archAngle) * 0.48;
          const baseArchZ = 0.60 + Math.cos(archAngle) * 0.40;
          const cornerY = 0.01;
          const halfThickZ = isEnd ? 0.0 : (0.008 + 0.050 * cornerTaper);
          const halfHeightY = isEnd ? 0.0 : (0.008 + 0.052 * cornerTaper);

          if (lipMode === 'rounded_waw') {
            // Previous circular rounded lip makhraj position (انضمام الشفتين)
            const ringAngle = u * (Math.PI * 0.5);
            const ringRadius = 0.148;
            const cx = Math.sin(ringAngle) * ringRadius;
            const cyDir = isUpper ? Math.cos(ringAngle) : -Math.cos(ringAngle);
            const cy = 0.015 + cyDir * ringRadius;
            const cz = 1.04 + Math.cos(ringAngle) * 0.085;
            const tubeR = isEnd ? 0.0 : (0.024 + 0.042 * (0.35 + 0.65 * Math.cos(ringAngle)));
            const radX = Math.sin(ringAngle);
            const radY = cyDir;

            const alifCenterY = isUpper ? (cornerY + 0.14 * cornerTaper) : (cornerY - 0.14 * cornerTaper);
            const alifCenterZ = baseArchZ + 0.015 * cornerTaper;

            for (let iv = 0; iv <= LIP_SEGS_V; iv++) {
              const theta = (iv / LIP_SEGS_V) * Math.PI * 2;
              const cosT = Math.cos(theta), sinT = Math.sin(theta);
              const rOffset = sinT * tubeR;
              const zOffset = cosT * tubeR * 1.15;

              // In normal position (Alif/resting pose), use the same plump 3D lip shape as meem & baa
              const alifX = baseArchX;
              const alifY = alifCenterY + sinT * halfHeightY;
              const alifZ = alifCenterZ + cosT * halfThickZ;

              // In Waw makhraj position, use the original circular rounded lip position
              const targetX = cx + radX * rOffset;
              const targetY = cy + radY * rOffset;
              const targetZ = cz + zOffset;

              posArr[pPtr++] = alifX + (targetX - alifX) * makhrajMorphProgress;
              posArr[pPtr++] = alifY + (targetY - alifY) * makhrajMorphProgress;
              posArr[pPtr++] = alifZ + (targetZ - alifZ) * makhrajMorphProgress;

              let rL = 0.72, gL = 0.25, bL = 0.30;
              if (showMarker && activeLetter && activeLetter.id === 'waw') {
                const innerRim = Math.max(0.0, -sinT) * Math.max(0.0, 1.0 - Math.pow(u / 0.72, 2));
                const outerRing = Math.max(0.0, cosT) * Math.max(0.0, 1.0 - Math.pow(u / 0.78, 2));
                const pW = Math.min(0.85, innerRim * 0.88) * makhrajMorphProgress;
                const sW = Math.min(0.68, outerRing * 0.65 * (1.0 - pW)) * makhrajMorphProgress;
                rL = rL * (1.0 - pW - sW) + 0.04 * pW + 0.48 * sW;
                gL = gL * (1.0 - pW - sW) + 0.46 * pW + 0.92 * sW;
                bL = bL * (1.0 - pW - sW) + 0.16 * pW + 0.60 * sW;
              }
              colArr[cPtr++] = rL; colArr[cPtr++] = gL; colArr[cPtr++] = bL;
            }
            continue;
          }

          for (let iv = 0; iv <= LIP_SEGS_V; iv++) {
            const theta = (iv / LIP_SEGS_V) * Math.PI * 2;
            const cosT = Math.cos(theta), sinT = Math.sin(theta);
            let centerY = isUpper ? (0.018 + halfHeightY * 0.88) : (0.018 - halfHeightY * 0.88);
            let centerZ = baseArchZ + 0.034 * cornerTaper;
            let localY = sinT * halfHeightY;
            let localZ = cosT * halfThickZ;

            if (lipMode === 'faa_labiodental') {
              centerY = isUpper ? (cornerY + 0.22 * cornerTaper) : (cornerY - 0.036 * cornerTaper);
              centerZ = isUpper ? (baseArchZ + 0.028 * cornerTaper) : (baseArchZ - 0.024 * cornerTaper);
              if (!isUpper && sinT > 0 && cosT < 0.25) {
                localZ -= 0.020 * sinT * cornerTaper * makhrajMorphProgress;
                localY += 0.015 * sinT * cornerTaper * makhrajMorphProgress;
              }
            }

            const alifCenterY = isUpper ? (cornerY + 0.14 * cornerTaper) : (cornerY - 0.14 * cornerTaper);
            const alifCenterZ = baseArchZ + 0.015 * cornerTaper;
            const curCenterY = alifCenterY + (centerY - alifCenterY) * makhrajMorphProgress;
            const curCenterZ = alifCenterZ + (centerZ - alifCenterZ) * makhrajMorphProgress;

            posArr[pPtr++] = baseArchX;
            posArr[pPtr++] = curCenterY + localY;
            posArr[pPtr++] = curCenterZ + localZ;

            let rL = 0.60 + 0.06 * Math.cos(65 * u);
            let gL = 0.093;
            let bL = 0.135;
            if (showMarker && activeLetter) {
              const lid = activeLetter.id;
              let pW = 0.0, sW = 0.0;
              if (lid === 'waw') {
                const innerRim = Math.max(0.0, -sinT) * Math.max(0.0, 1.0 - Math.pow(u / 0.55, 2));
                const outerRing = Math.max(0.0, cosT) * Math.max(0.0, 1.0 - Math.pow(u / 0.65, 2));
                pW = Math.min(0.85, innerRim * 0.90) * makhrajMorphProgress;
                sW = Math.min(0.65, outerRing * 0.65 * (1.0 - pW)) * makhrajMorphProgress;
              } else if (lid === 'faa' && !isUpper) {
                const centerZone = Math.exp(-Math.pow(u / 0.28, 2));
                const topBelly = Math.max(0.0, sinT);
                pW = Math.min(0.88, centerZone * topBelly * 1.05) * makhrajMorphProgress;
                sW = Math.min(0.65, Math.exp(-Math.pow(u / 0.45, 2)) * topBelly * 0.75 * (1.0 - pW)) * makhrajMorphProgress;
              } else if (lid === 'baa' || lid === 'meem') {
                const seamContact = isUpper ? Math.max(0.0, -sinT) : Math.max(0.0, sinT);
                const centerSpan = Math.exp(-Math.pow(u / 0.44, 2));
                pW = Math.min(0.86, seamContact * centerSpan * (lid === 'baa' ? 1.08 : 0.88)) * makhrajMorphProgress;
                sW = Math.min(0.64, Math.max(0.0, cosT) * centerSpan * 0.60 * (1.0 - pW)) * makhrajMorphProgress;
              }
              rL = rL * (1.0 - pW - sW) + 0.04 * pW + 0.48 * sW;
              gL = gL * (1.0 - pW - sW) + 0.46 * pW + 0.92 * sW;
              bL = bL * (1.0 - pW - sW) + 0.16 * pW + 0.60 * sW;
            }
            colArr[cPtr++] = rL; colArr[cPtr++] = gL; colArr[cPtr++] = bL;
          }
        }
        mesh.geometry.attributes.position.needsUpdate = true;
        mesh.geometry.attributes.color.needsUpdate = true;
        mesh.geometry.computeVertexNormals();
      });
    };

    // Helpers
    const getUpperMolarInnerWallAtZ = (z: number) => {
      let bestPt = { f: 0.5, inX: 0.48, inZ: z, speeLift: 0.02 };
      let minDiff = 999;
      for (let i = 0; i <= 120; i++) {
        const f = i / 120;
        const s = sampleArchByArcFraction(f, 1, true);
        const lingualPad = 0.056 + 0.026 * Math.pow(f, 0.75);
        const inZ = s.z - s.nz * lingualPad;
        const d = Math.abs(inZ - z);
        if (d < minDiff) {
          minDiff = d;
          bestPt = { f, inX: Math.max(0.0, s.x - s.nx * lingualPad), inZ, speeLift: s.speeLift };
        }
      }
      return bestPt;
    };

    const smoothMin = (a: number, b: number, k = 0.024) => {
      const h = Math.max(0.0, Math.min(1.0, 0.5 + 0.5 * (b - a) / k));
      return a * h + b * (1.0 - h) - k * h * (1.0 - h);
    };

    // ------------------------------------------------------------------------
    // 3D REALISTIC THROAT ANATOMY (Al-Halq - Pharynx Wall, Epiglottis, Vocal Cords)
    // No confusing artificial rings or symbols; pure anatomical tissue with dynamic vertex colors
    // ------------------------------------------------------------------------
    const throatRoot = new THREE.Group();
    throatRoot.name = 'throatRoot';
    mouthRoot.add(throatRoot);

    // 1. Posterior & Lateral Pharyngeal Wall (الجدار الخلفي للحلق - Open crescent anatomical cavity)
    const createPharyngealWallGeometry = () => {
      const segsY = 36;
      const segsU = 28;
      const geom = new THREE.BufferGeometry();
      const positions: number[] = [];
      const colors: number[] = [];
      const indices: number[] = [];

      for (let iy = 0; iy <= segsY; iy++) {
        const v = iy / segsY;
        // From the soft palate down to the larynx.
        const y = 0.25 - v * 1.13;
        // Smooth anatomical curvature of posterior wall
        const zCenter = -0.58 - Math.sin(v * Math.PI * 0.9) * 0.08;
        // Half-width: wider at oropharynx (0.33), tapering gently to larynx (0.19)
        const halfWidth = 0.33 - v * 0.14;
        const archDepth = 0.16 + (1.0 - v) * 0.08;

        for (let iu = 0; iu <= segsU; iu++) {
          const u = (iu / segsU) * 2.0 - 1.0;
          const theta = u * (Math.PI * 0.48);

          const x = Math.sin(theta) * halfWidth;
          const z = zCenter + (1.0 - Math.cos(theta)) * archDepth - 0.08;
          positions.push(x, y, z);

          // Natural mucosal tissue tone matching oral cavity
          const shade = 0.82 + Math.cos(theta) * 0.18 - v * 0.10;
          const rBase = 0.74 * shade;
          const gBase = 0.32 * shade;
          const bBase = 0.36 * shade;
          colors.push(rBase, gBase, bBase);
        }
      }

      const ringStride = segsU + 1;
      for (let iy = 0; iy < segsY; iy++) {
        for (let iu = 0; iu < segsU; iu++) {
          const a = iy * ringStride + iu;
          const b = a + 1;
          const c = (iy + 1) * ringStride + iu;
          const d = c + 1;
          indices.push(a, b, c, b, d, c);
        }
      }

      geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geom.setIndex(indices);
      geom.computeVertexNormals();
      geom.userData = { baseColors: new Float32Array(colors) };
      return geom;
    };

    const pharynxMaterial = new THREE.MeshStandardMaterial({
      roughness: 0.52,
      color: 0xffffff,
      vertexColors: true,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const pharynxMesh = new THREE.Mesh(createPharyngealWallGeometry(), pharynxMaterial);
    pharynxMesh.renderOrder = 0;
    throatRoot.add(pharynxMesh);

    // The front wall of the larynx curves up toward the tongue root.
    const larynxGeometry = new THREE.CylinderGeometry(1, 1, 1, 40, 20, true, -1.65, 3.3);
    const wall = larynxGeometry.getAttribute("position");
    for (let i = 0; i < wall.count; i++) {
      const h = wall.getY(i) + 0.5;
      const radius = 0.17 + 0.075 * h - 0.04 * Math.exp(-(((h - 0.38) / 0.22) ** 2));
      wall.setXYZ(i, wall.getX(i) * radius, -0.88 + h * 0.5,
        -0.56 + 0.11 * h * h + wall.getZ(i) * radius * 0.76);
    }
    larynxGeometry.computeVertexNormals();
    const larynx = new THREE.Mesh(larynxGeometry, new THREE.MeshStandardMaterial({
      color: 0xd28387, roughness: 0.5, transparent: true, opacity: 0.46,
      side: THREE.DoubleSide, depthWrite: false
    }));
    throatRoot.add(larynx);

    // 2. Anatomical Epiglottis Leaf Valve (لسان المزمار - Station 2: Middle Throat)
    const epiglottisPivot = new THREE.Group();
    epiglottisPivot.position.set(0.0, -0.34, -0.50);
    throatRoot.add(epiglottisPivot);

    const createEpiglottisGeometry = () => {
      const geom = new THREE.BufferGeometry();
      const segsY = 24;
      const segsX = 18;
      const positions: number[] = [];
      const colors: number[] = [];
      const indices: number[] = [];

      const height = 0.22;
      const maxWidth = 0.16;

      for (let iy = 0; iy <= segsY; iy++) {
        const v = iy / segsY;
        const y = v * height;
        const leafWidth = maxWidth * Math.sin(v * Math.PI * 0.82 + 0.18);
        const thickness = 0.024 * (1.0 - v * 0.65);
        const concaveCurve = Math.sin(v * Math.PI) * 0.020;

        for (let ix = 0; ix <= segsX; ix++) {
          const u = (ix / segsX) * 2.0 - 1.0;
          const x = u * leafWidth * 0.5;
          const z = (1.0 - u * u) * thickness - concaveCurve;
          positions.push(x, y, z);

          // Mucosal tissue tone matching tongue base
          const rimHighlight = (1.0 - Math.abs(u)) * 0.10 + v * 0.08;
          const shade = 0.88 + rimHighlight;
          const rBase = 0.77 * shade;
          const gBase = 0.35 * shade;
          const bBase = 0.39 * shade;
          colors.push(rBase, gBase, bBase);
        }
      }

      const ringStride = segsX + 1;
      for (let iy = 0; iy < segsY; iy++) {
        for (let ix = 0; ix < segsX; ix++) {
          const a = iy * ringStride + ix;
          const b = a + 1;
          const c = (iy + 1) * ringStride + ix;
          const d = c + 1;
          indices.push(a, b, c, b, d, c);
        }
      }

      geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geom.setIndex(indices);
      geom.computeVertexNormals();
      geom.userData = { baseColors: new Float32Array(colors) };
      return geom;
    };

    const epiglottisMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      vertexColors: true,
      side: THREE.DoubleSide,
      depthWrite: true
    });
    const epiglottisMesh = new THREE.Mesh(createEpiglottisGeometry(), epiglottisMat);
    epiglottisMesh.renderOrder = 2;
    epiglottisPivot.add(epiglottisMesh);

    // 3. Anatomical True Vocal Cords (الأوتار الصوتية الحقيقية - Station 1: Bottom Throat)
    const vocalCordsPivot = new THREE.Group();
    vocalCordsPivot.position.set(0.0, -0.72, -0.58);
    throatRoot.add(vocalCordsPivot);

    const createVocalCordGeometry = (isLeft: boolean) => {
      const segsZ = 22;
      const segsCross = 12;
      const geom = new THREE.BufferGeometry();
      const positions: number[] = [];
      const colors: number[] = [];
      const indices: number[] = [];

      const cordLength = 0.16;
      const maxHalfWidth = 0.055;
      const sideSign = isLeft ? -1 : 1;

      for (let iz = 0; iz <= segsZ; iz++) {
        const vz = iz / segsZ;
        const lz = 0.08 - vz * cordLength;
        const lateralSpan = vz * maxHalfWidth;
        const foldThickness = 0.026 * (1.0 - vz * 0.30);

        for (let ic = 0; ic <= segsCross; ic++) {
          const uCross = ic / segsCross;
          const lx = sideSign * (uCross * lateralSpan);
          const ly = Math.sin((1.0 - uCross) * Math.PI * 0.5) * foldThickness;
          positions.push(lx, ly, lz);

          // Pearly white at medial vibratory margin (uCross ~ 0), pink mucosa at base
          const pearlyFactor = Math.pow(1.0 - uCross, 1.8);
          const rBase = 0.76 * (1.0 - pearlyFactor) + 0.96 * pearlyFactor;
          const gBase = 0.36 * (1.0 - pearlyFactor) + 0.94 * pearlyFactor;
          const bBase = 0.40 * (1.0 - pearlyFactor) + 0.90 * pearlyFactor;
          colors.push(rBase, gBase, bBase);
        }
      }

      const ringStride = segsCross + 1;
      for (let iz = 0; iz < segsZ; iz++) {
        for (let ic = 0; ic < segsCross; ic++) {
          const a = iz * ringStride + ic;
          const b = a + 1;
          const c = (iz + 1) * ringStride + ic;
          const d = c + 1;
          indices.push(a, b, c, b, d, c);
        }
      }

      geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geom.setIndex(indices);
      geom.computeVertexNormals();
      geom.userData = { baseColors: new Float32Array(colors) };
      return geom;
    };

    const vocalCordMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      vertexColors: true,
      side: THREE.DoubleSide,
      depthWrite: true
    });
    const leftVocalCord = new THREE.Mesh(createVocalCordGeometry(true), vocalCordMat);
    vocalCordsPivot.add(leftVocalCord);

    const rightVocalCord = new THREE.Mesh(createVocalCordGeometry(false), vocalCordMat);
    vocalCordsPivot.add(rightVocalCord);

    // Air in the throat. The cutaway lesson shows the complete path and sound waves.
    const PARTICLE_COUNT = 64;
    const particlePointsData: { t: number; laneX: number; laneZ: number; speedOffset: number }[] = [];
    const particlePositions = new Float32Array(PARTICLE_COUNT * 3);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particlePointsData.push({
        t: i / PARTICLE_COUNT,
        laneX: (Math.random() - 0.5) * 0.08,
        laneZ: (Math.random() - 0.5) * 0.08,
        speedOffset: 0.85 + Math.random() * 0.3
      });
    }

    const particleGeom = new THREE.BufferGeometry();
    particleGeom.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.055,
      color: 0x58e5ff,
      transparent: true,
      opacity: 0.90,
      depthWrite: false
    });
    const airwayParticles = new THREE.Points(particleGeom, particleMat);
    particleMat.depthTest = false;
    airwayParticles.frustumCulled = false;
    airwayParticles.renderOrder = 20;
    const ring = new THREE.TorusGeometry(0.045, 0.008, 8, 32);
    const gold = new THREE.MeshBasicMaterial({
      color: 0xffc443, transparent: true, depthWrite: false, depthTest: false,
    });
    const waves = Array.from({ length: 8 }, () => {
      const wave = new THREE.Mesh(ring, gold);
      wave.renderOrder = 21;
      throatRoot.add(wave);
      return wave;
    });
    const axis = new THREE.Vector3(0, 0, 1);
    const point = new THREE.Vector3();
    throatRoot.add(airwayParticles);

    // Orbit pointer events & render dirty state
    let isDragging = false;
    let cameraDirty = true;
    let settleFrames = 4;
    let prevPointer = { x: 0, y: 0 };

    const markDirty = (frames = 1) => {
      cameraDirty = true;
      settleFrames = Math.max(settleFrames, frames);
    };

    // Store refs
    sceneElementsRef.current = {
      scene,
      camera,
      renderer,
      spherical,
      hardPalateMesh,
      softPalateMesh,
      alveolarArcMesh,
      upperTeethGroup,
      lowerTeethGroup,
      lowerJawPivot,
      tongueMesh,
      lipsGroup,
      upperLipMesh,
      lowerLipMesh,
      throatRoot,
      pharynxMesh,
      epiglottisPivot,
      epiglottisMesh,
      leftVocalCord,
      rightVocalCord,
      airwayParticles,
      particlePointsData,
      upperToothMaterial,
      markDirty
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!e.isPrimary) {
        isDragging = false;
        return;
      }
      renderer.domElement.setPointerCapture(e.pointerId);
      camAnimRef.current = null;
      isDragging = true;
      prevPointer = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevPointer.x;
      const dy = e.clientY - prevPointer.y;
      prevPointer = { x: e.clientX, y: e.clientY };
      spherical.theta -= dx * 0.0085;
      spherical.phi = Math.max(0.25, Math.min(Math.PI - 0.25, spherical.phi - dy * 0.0085));
      cameraDirty = true;
      updateCamPos();
    };

    const onPointerUp = () => { isDragging = false; };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      camAnimRef.current = null;
      spherical.radius = Math.max(1.8, Math.min(6.5, spherical.radius + e.deltaY * 0.0025));
      cameraDirty = true;
      updateCamPos();
    };

    const domEl = renderer.domElement;
    domEl.style.touchAction = 'none';
    domEl.addEventListener('pointercancel', onPointerUp);
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    domEl.addEventListener('wheel', onWheel, { passive: false });

    // Touch controls
    let prevTouchDist = 0;
    const onTouchMove = (e: TouchEvent) => {
      camAnimRef.current = null;
      if (e.touches.length === 2) {
        const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        if (prevTouchDist > 0) {
          const diff = prevTouchDist - dist;
          spherical.radius = Math.max(1.8, Math.min(6.5, spherical.radius + diff * 0.005));
          cameraDirty = true;
          updateCamPos();
        }
        prevTouchDist = dist;
      }
    };
    const onTouchEnd = () => { prevTouchDist = 0; };
    domEl.addEventListener('touchmove', onTouchMove);
    domEl.addEventListener('touchend', onTouchEnd);

    // Resize handler with ResizeObserver for fluid docking and mobile adjustments
    const onResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth || 640;
      const h = containerRef.current.clientHeight || 420;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.zoom = Math.min(1, camera.aspect / 1.31);
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        forceDeformRef.current = true;
      }
    };
    window.addEventListener('resize', onResize);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
      resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          if (entry.contentRect.width > 0 && entry.contentRect.height > 0) {
            onResize();
          }
        }
      });
      resizeObserver.observe(containerRef.current);
    }

    const TEETH_ANATOMY_RGB: Record<number, [number, number, number]> = {
      0: [0.02, 0.71, 0.83],
      1: [0.06, 0.73, 0.51],
      2: [0.96, 0.62, 0.04],
      3: [0.66, 0.33, 0.97],
      4: [0.98, 0.45, 0.09],
      5: [0.98, 0.45, 0.09],
      6: [0.98, 0.45, 0.09],
      7: [0.93, 0.28, 0.60]
    };

    let lastTeethAnat: boolean | null = null;
    const updateTeethAnatomyColors = (isAnat: boolean) => {
      if (isAnat === lastTeethAnat) return;
      lastTeethAnat = isAnat;

      [upperTeethGroup, lowerTeethGroup].forEach(group => {
        group.children.forEach(child => {
          const mesh = child as THREE.Mesh;
          const colAttr = mesh.geometry?.attributes?.color;
          const base = mesh.userData?.baseColors as Float32Array | undefined;
          if (!colAttr || !base) return;
          const arr = colAttr.array as Float32Array;
          if (!isAnat) {
            arr.set(base);
          } else {
            const tRGB = TEETH_ANATOMY_RGB[mesh.userData.toothIndex] || [0.9, 0.9, 0.9];
            for (let i = 0; i < base.length; i += 3) {
              const lum = (base[i] + base[i + 1] + base[i + 2]) / 3.0;
              const shade = 0.36 + 0.84 * lum;
              arr[i] = tRGB[0] * shade;
              arr[i + 1] = tRGB[1] * shade;
              arr[i + 2] = tRGB[2] * shade;
            }
          }
          colAttr.needsUpdate = true;
        });
      });
    };

    // Highlight palate zones: either vibrant Anatomy divisions or Makhraj contact spots
    let lastPalateProg = -1;
    let lastPalateKey = '';
    const updatePalateMakhrajColors = (mProg: number) => {
      const lid = currentLetterRef.current.id;
      const isAnat = showAnatomyRef.current;
      const showMarker = showMakhrajColorsRef.current && !isAnat;
      const stateKey = `${lid}|${showMarker}|${isAnat}`;
      const isMiddleLetter = (lid === 'jeem' || lid === 'sheen' || lid === 'yaa_cons');
      const isSafirLetter = (lid === 'saad' || lid === 'zaay' || lid === 'seen');
      const targetProg = (!isAnat && (isMiddleLetter || isSafirLetter) && showMarker) ? mProg : 0;
      if (stateKey === lastPalateKey && (isAnat || Math.abs(targetProg - lastPalateProg) < 0.002)) return;

      const wasAnat = lastPalateKey.endsWith('|true');
      lastPalateKey = stateKey;
      lastPalateProg = targetProg;


      if (isAnat) {
        [hardPalateMesh, softPalateMesh].forEach(pMesh => {
          const geom = pMesh.geometry;
          const base = geom.userData.baseColors as Float32Array | undefined;
          const uArr = geom.userData.uArray as Float32Array | undefined;
          const isSoftArr = geom.userData.isSoftArray as Uint8Array | undefined;
          if (!base || !uArr) return;
          const colArr = geom.attributes.color.array as Float32Array;
          for (let i = 0, vi = 0; i < base.length; i += 3, vi++) {
            const isSoft = isSoftArr ? isSoftArr[vi] === 1 : false;
            const u = uArr[vi];
            const pRGB = !isSoft
              ? (u <= BIO_ALVEOLAR_SHELF_U ? [0.92, 0.72, 0.42] : [0.22, 0.74, 0.97])
              : [0.75, 0.52, 0.99];
            const lum = (base[i] + base[i + 1] + base[i + 2]) / 3.0;
            const shade = 0.56 + 0.68 * lum;
            colArr[i] = pRGB[0] * shade;
            colArr[i + 1] = pRGB[1] * shade;
            colArr[i + 2] = pRGB[2] * shade;
          }
          geom.attributes.color.needsUpdate = true;
        });
        return;
      }

      if (wasAnat) {
        const sBase = softPalateMesh.geometry.userData.baseColors as Float32Array | undefined;
        if (sBase) {
          (softPalateMesh.geometry.attributes.color.array as Float32Array).set(sBase);
          softPalateMesh.geometry.attributes.color.needsUpdate = true;
        }
        const hBase = hardPalateMesh.geometry.userData.baseColors as Float32Array | undefined;
        if (hBase) {
          (hardPalateMesh.geometry.attributes.color.array as Float32Array).set(hBase);
          hardPalateMesh.geometry.attributes.color.needsUpdate = true;
        }
      }

      // Update soft palate contact colors for top throat letters (Ghayn غ & Khaa خ)
      const sGeom = softPalateMesh.geometry;
      const sBase = sGeom.userData.baseColors as Float32Array | undefined;
      if (sBase) {
        const sPosArr = sGeom.attributes.position.array as Float32Array;
        const sColArr = sGeom.attributes.color.array as Float32Array;
        if (lid === 'ghayn' || lid === 'khaa') {
          for (let i = 0; i < sBase.length; i += 3) {
            const wx = sPosArr[i];
            const wz = sPosArr[i + 2];
            let pW = 0.0, sW = 0.0;
            const uvulaDist = Math.hypot(wx / 0.22, (wz - (-0.56)) / 0.16);
            if (uvulaDist < 1.0) {
              const falloff = Math.cos(uvulaDist * Math.PI * 0.5);
              if (lid === 'ghayn') {
                pW = 0.88 * falloff * targetProg;
                sW = 0.70 * falloff * (1.0 - pW) * targetProg;
              } else {
                pW = 0.35 * falloff * targetProg;
                sW = 0.85 * falloff * (1.0 - pW) * targetProg;
              }
            }
            sColArr[i] = sBase[i] * (1.0 - pW - sW) + 0.04 * pW + 0.48 * sW;
            sColArr[i + 1] = sBase[i + 1] * (1.0 - pW - sW) + 0.46 * pW + 0.92 * sW;
            sColArr[i + 2] = sBase[i + 2] * (1.0 - pW - sW) + 0.16 * pW + 0.60 * sW;
          }
          sGeom.attributes.color.needsUpdate = true;
        } else if (!wasAnat) {
          sColArr.set(sBase);
          sGeom.attributes.color.needsUpdate = true;
        }
      }

      const geom = hardPalateMesh.geometry;
      const base = geom.userData.baseColors as Float32Array | undefined;
      const uArr = geom.userData.uArray as Float32Array | undefined;
      if (!base || !uArr) return;
      const posArr = geom.attributes.position.array as Float32Array;
      const colArr = geom.attributes.color.array as Float32Array;

      if (targetProg <= 0.001) {
        colArr.set(base);
        geom.attributes.color.needsUpdate = true;
        return;
      }

      for (let i = 0, vi = 0; i < base.length; i += 3, vi++) {
        const u = uArr[vi];
        let r = base[i];
        let g = base[i + 1];
        let b = base[i + 2];

        if (u > BIO_ALVEOLAR_SHELF_U + 0.02) {
          const wx = posArr[i];
          const wz = posArr[i + 2];
          const absX = Math.abs(wx);
          let pW = 0.0;
          let sW = 0.0;

          if (lid === 'jeem') {
            const d = Math.hypot(wx / 0.22, (wz - 0.58) / 0.10);
            if (d < 1.0) {
              const w = Math.cos(d * Math.PI * 0.5);
              const press = 0.40 + 0.60 * w;
              const blend = 0.80 * w;
              pW = blend * press;
              sW = blend * (1.0 - press);
            }
          } else if (lid === 'sheen' || lid === 'yaa_cons') {
            const zEnv = Math.exp(-Math.pow((wz - 0.20) / 0.20, 2));
            const latBrace = Math.exp(-Math.pow((absX - 0.20) / 0.08, 2)) * zEnv;
            const centerChan = Math.exp(-Math.pow(absX / 0.12, 2)) * zEnv;
            if (latBrace > 0.05 || centerChan > 0.05) {
              pW = Math.min(0.76, latBrace * 0.76);
              sW = Math.min(0.58, centerChan * 0.58) * Math.max(0.0, 1.0 - latBrace);
            }
          } else if (isSafirLetter) {
            const zLat = Math.exp(-Math.pow((wz - 0.22) / 0.16, 2));
            const xLatPeak = (lid === 'saad') ? 0.31 : 0.24;
            const latBrace = Math.exp(-Math.pow((absX - xLatPeak) / 0.085, 2)) * zLat;
            const antWhistle = (wz > 0.36)
              ? (Math.exp(-Math.pow(absX / 0.08, 2)) * Math.min(1.0, (wz - 0.36) / 0.25))
              : 0.0;
            if (latBrace > 0.05 || antWhistle > 0.05) {
              pW = Math.min(0.75, latBrace * 0.75);
              sW = Math.min(0.55, antWhistle * 0.55) * Math.max(0.0, 1.0 - latBrace);
            }
          }

          pW *= targetProg;
          sW *= targetProg;
          const wSum = pW + sW;
          if (wSum > 0.82) {
            const scale = 0.82 / wSum;
            pW *= scale;
            sW *= scale;
          }
          const rem = 1.0 - pW - sW;
          if (pW + sW > 0.0) {
            r = r * rem + 0.04 * pW + 0.48 * sW;
            g = g * rem + 0.46 * pW + 0.92 * sW;
            b = b * rem + 0.16 * pW + 0.60 * sW;
          }
        }

        colArr[i] = r;
        colArr[i + 1] = g;
        colArr[i + 2] = b;
      }
      geom.attributes.color.needsUpdate = true;
    };

    // ------------------------------------------------------------------------
    // RENDER / ANIMATION LOOP (Optimized for minimal CPU & low FOT)
    // ------------------------------------------------------------------------
    let lastTime = performance.now();

    let animId: number;
    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);

      // When on Sifaat tab and 3D preview is closed, skip render calculations completely (0% CPU)
      if (pausedRef.current) {
        return;
      }

      const delta = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      let gearDelta = 0;

      const sample = lessonRef.current?.profile.letter === currentLetterRef.current.letter ? lessonRef.current : null;
      const clip = sample?.profile ?? (isSimulatingRef.current ? simulationClipRef.current : null);
      const elapsed = sample?.ms ?? (now - simulationStartTimeRef.current) / 3;
      const frame = clip ? flowFrame(clip, elapsed) : null;
      if (sample && frame) {
        if (forceDeformRef.current) {
          const pose = frame.phase === "end" ? 1 : frame.pose;
          morphProgressRef.current = pose;
          const gears = currentLetterRef.current.gears;
          for (const key of Object.keys(gears)) {
            if (key === 'upperOpacity') continue;
            const base = ALIF_MAKHRAJ_GEARS[key] ?? 0;
            currentGearsRef.current[key] = base + (gears[key] - base) * pose;
          }
        }
      } else if (isSimulatingRef.current) {
        const done = !clip || elapsed >= clip.end;
        if (done) {
          isSimulatingRef.current = false;
          isPlayingSimRef.current = false;
          simulationClipRef.current = null;
          emitSimState();
          settleFrames = 3;
          if (holdAfterSimulationRef.current) {
            isRestingAtAlifRef.current = false;
            morphProgressRef.current = 1.0;
            const holdGears = currentLetterRef.current.gears;
            Object.keys(holdGears).forEach((k) => {
              if (k !== 'upperOpacity') {
                currentGearsRef.current[k] = holdGears[k];
                targetGearsRef.current[k] = holdGears[k];
              }
            });
          } else {
            isRestingAtAlifRef.current = true;
            morphProgressRef.current = 0.0;
            Object.keys(ALIF_MAKHRAJ_GEARS).forEach((k) => {
              currentGearsRef.current[k] = ALIF_MAKHRAJ_GEARS[k];
            });
          }
        } else {
          const env = frame?.pose ?? 0.5 * (1.0 - Math.cos(2.0 * Math.PI * elapsed / 1000));
          morphProgressRef.current = env;
          const simGears = currentLetterRef.current.gears;
          Object.keys(simGears).forEach(k => {
            if (k !== 'upperOpacity' && k !== 'greenPointPos') {
              const alifBase = ALIF_MAKHRAJ_GEARS[k] ?? 0;
              currentGearsRef.current[k] = alifBase + (simGears[k] - alifBase) * env;
            }
          });
          settleFrames = 3;
        }
      } else if (!isRestingAtAlifRef.current) {
        const morphDiff = Math.abs(1.0 - morphProgressRef.current);
        if (morphDiff > 0.002) {
          gearDelta += morphDiff;
          morphProgressRef.current += (1.0 - morphProgressRef.current) * Math.min(1, delta * 12);
        } else {
          morphProgressRef.current = 1.0;
        }
        Object.keys(targetGearsRef.current).forEach(k => {
          const diff = targetGearsRef.current[k] - currentGearsRef.current[k];
          if (Math.abs(diff) > 0.005) {
            gearDelta += Math.abs(diff);
            currentGearsRef.current[k] += diff * Math.min(1, delta * 10);
          } else {
            currentGearsRef.current[k] = targetGearsRef.current[k];
          }
        });
      }

      if (forceDeformRef.current || gearDelta > 0.001) {
        settleFrames = 3;
        forceDeformRef.current = false;
      }

      // Only recompute vertex deformation and normals when actively morphing or settling
      if (settleFrames > 0) {
        settleFrames--;
        cameraDirty = true;

      // Deform geometries
      const jawOpenFactor = currentGearsRef.current.jawOpen / 100;
      const tipElevFactor = currentGearsRef.current.tipElevation / 100;
      const tipFwdFactor = currentGearsRef.current.tipForward / 100;
      const istilaFactor = currentGearsRef.current.backIstila / 100;
      const midArchFactor = currentGearsRef.current.middleArch / 100;
      const spreadFactor = currentGearsRef.current.lateralSpread / 100;
      const opacity = opacityRef.current;
      setOpacity(upperToothMaterial, currentGearsRef.current.upperOpacity);
      setOpacity(lowerToothMaterial, opacity.lower);
      setOpacity(gumMaterial, opacity.gums);
      setOpacity(floorMaterial, opacity.gums);
      setOpacity(shelfMaterial, opacity.gums);
      setOpacity(alveolarArcMesh.material, opacity.gums);
      setOpacity(hardPalateMaterial, opacity.palate);
      setOpacity(softPalateMaterial, opacity.palate);
      setOpacity(tongueMaterial, opacity.tongue);
      setOpacity(realLipMaterial, opacity.lips);

      lowerJawPivot.rotation.x = jawOpenFactor * 0.30;
      lowerJawPivot.position.y = -jawOpenFactor * 0.04;

      const activeLetter = currentLetterRef.current;
      lipsGroup.visible =
        Boolean(activeLetter.showLips) &&
        !(neutralPreviewRef.current && !isSimulatingRef.current && morphProgressRef.current < 0.05);

      if (lipsGroup.visible) {
        updateRealLipsGeometry(activeLetter.lipMode || 'bilabial_closed');
      }

      // Tongue vertices deformation
      const dorsalMode = activeLetter.dorsalMode || 'istila_cup';
      // 0 at neutral gears, 1 at full jeem pose (drives ALL jeem-only shaping)
      const jeemEngRaw = (dorsalMode === 'jeem_touch')
        ? Math.min(1, Math.max(0, (midArchFactor - 0.15) / 0.75)) : 0;
      const jeemEng = jeemEngRaw * jeemEngRaw * (3 - 2 * jeemEngRaw);
      const isWideLateral = (activeLetter.id === 'saad' || (istilaFactor > 0.55 && dorsalMode === 'safir_hook'));
      const isNatiyyah = activeLetter.id === 'taa_heavy' || activeLetter.id === 'daal' || activeLetter.id === 'taa_light';
      const isAlveolar = activeLetter.id === 'laam' || activeLetter.id === 'noon' || activeLetter.id === 'raa';
      const isAlveolarOrNatiyyah = isNatiyyah || isAlveolar;

      const zBack = -0.60;
      const zTipTarget = (dorsalMode === 'dhaad_lateral')
        ? Math.min(0.905, 0.80 + tipFwdFactor * 0.24)
        : (0.78 + tipFwdFactor * 0.25);
      const yTipTopTarget = 0.00 + tipElevFactor * 0.42;

      const posArr = tongueGeom.attributes.position.array as Float32Array;
      const colArr = tongueGeom.attributes.color.array as Float32Array;
      let ptr = 0, cPtr = 0;

      for (let iz = 0; iz <= TONGUE_SEGS_Z; iz++) {
        const s = iz / TONGUE_SEGS_Z;
        const sZ = (s < 0.68) ? s : (0.68 + 0.32 * Math.sin(((s - 0.68) / 0.32) * Math.PI * 0.5));
        const zCenter = zBack + sZ * (zTipTarget - zBack);
        const molarWall = getUpperMolarInnerWallAtZ(zCenter);
        let yTopTarget = 0, yBotTarget = 0;

        if (dorsalMode === 'dhaad_lateral') {
          const backDome = Math.exp(-Math.pow((s - 0.28) / 0.28, 2));
          const midMolarArch = Math.sin(Math.pow(s, 0.58) * Math.PI);
          const frontCurveDrop = 0.052 * Math.pow(Math.max(0.0, (s - 0.56) / 0.44), 1.55);
          yTopTarget = 0.242 + molarWall.speeLift + 0.032 * midMolarArch + 0.056 * istilaFactor * backDome - frontCurveDrop;

          const backRootDrop = -0.37 * Math.pow(Math.max(0.0, (0.36 - s) / 0.36), 1.45);
          const midFloorAttach = -0.26 * Math.exp(-Math.pow((s - 0.34) / 0.22, 2));
          const sublingualArchRecess = 0.115 * Math.exp(-Math.pow((s - 0.72) / 0.14, 2));
          const tipPlumpBottom = (yTopTarget - 0.108) * Math.pow(Math.max(0.0, (s - 0.54) / 0.46), 1.25);
          const baseUnderCurve = -0.095 + backRootDrop + midFloorAttach + sublingualArchRecess - jawOpenFactor * 0.04 * (1.0 - s * 0.6);
          const tipBlend = Math.pow(Math.max(0.0, (s - 0.58) / 0.42), 1.35);
          yBotTarget = baseUnderCurve * (1.0 - tipBlend) + tipPlumpBottom * tipBlend;
        } else if (dorsalMode === 'safir_hook') {
          const wHook = Math.pow(Math.max(0.0, (s - 0.70) / 0.30), 1.65);
          const bladeArch = (0.27 + Math.max(0.0, midArchFactor) * 0.07) * Math.exp(-Math.pow((s - 0.60) / 0.27, 2));
          const backIstilaArch = istilaFactor * 0.31 * Math.exp(-Math.pow((s - 0.24) / 0.26, 2));
          yTopTarget = (0.06 + bladeArch + backIstilaArch * 0.78) * (1.0 - wHook) + yTipTopTarget * wHook;
          const backRootDrop = -0.22 * Math.pow(Math.max(0.0, (0.38 - s) / 0.38), 1.4);
          yBotTarget = (-0.16 + backRootDrop + 0.10 * yTopTarget) * (1.0 - wHook) + (yTipTopTarget - 0.115) * wHook;
        } else {
          const uTipRaw = Math.max(0.0, (s - 0.36) / 0.64);
          const wTip = uTipRaw * uTipRaw * (3.0 - 2.0 * uTipRaw);
          const tipApexRoundDrop = isAlveolarOrNatiyyah ? (0.026 * Math.pow(Math.max(0.0, (s - 0.86) / 0.14), 1.85)) : 0.0;
          const natiyyahCushionLift = isNatiyyah ? (0.022 * Math.exp(-Math.pow((s - 0.83) / 0.10, 2))) : 0.0;
          const yBaseLine = 0.04 * (1.0 - wTip) + (yTipTopTarget + natiyyahCushionLift - tipApexRoundDrop) * wTip;

          let dorsalArch = 0;
          if (dorsalMode === 'qaaf_posterior') {
            dorsalArch = istilaFactor * 0.46 * Math.exp(-Math.pow((s - 0.18) / 0.25, 2));
          } else if (dorsalMode === 'kaaf_velar') {
            dorsalArch = (istilaFactor * 0.39 + Math.max(0, midArchFactor) * 0.20) * Math.exp(-Math.pow((s - 0.28) / 0.25, 2));
          } else if (dorsalMode === 'jeem_touch') {
            const sContact = 0.91;   // keep: green patch is centred here
            const TIP_KEEP = 0.50;   // was 0.30 -> taller, blunter front wall
            let archSlope = 0;
            if (s <= sContact) {
              archSlope = Math.pow(s / sContact, 1.5);   // was 2.0 -> diagonal ramp, high at front, low at back
            } else {
              const tDrop = (s - sContact) / (1.0 - sContact);
              const ease = 0.5 * (1.0 + Math.cos(Math.PI * tDrop));
              archSlope = TIP_KEEP + (1.0 - TIP_KEEP) * ease;
            }
            dorsalArch = Math.max(0, midArchFactor) * 0.58 * archSlope + istilaFactor * 0.08 * Math.sin(s * Math.PI);
          } else if (dorsalMode === 'middle_dome') {
            dorsalArch = Math.max(0, midArchFactor) * 0.52 * Math.exp(-Math.pow((s - 0.56) / 0.26, 2)) + istilaFactor * 0.10 * Math.sin(s * Math.PI);
          } else if (dorsalMode === 'neutral') {
            dorsalArch = -0.045 * (1.0 - wTip) + istilaFactor * 0.32 * Math.exp(-Math.pow((s - 0.26) / 0.28, 2));
          } else {
            dorsalArch = istilaFactor * 0.38 * Math.exp(-Math.pow((s - 0.26) / 0.28, 2)) + midArchFactor * 0.15 * Math.sin(s * Math.PI);
          }
          yTopTarget = yBaseLine + dorsalArch;
          const backRootDrop = -0.24 * Math.pow(Math.max(0.0, (0.40 - s) / 0.40), 1.4);
          const sublingualRecess = 0.075 * Math.exp(-Math.pow((s - 0.70) / 0.15, 2));
          yBotTarget = (-0.17 + backRootDrop + sublingualRecess + 0.10 * yTopTarget) * (1.0 - wTip) + (yTipTopTarget - 0.118) * wTip - jawOpenFactor * 0.03;
        }

        const capBack = (iz === 0) ? 0.0 : ((s < 0.07) ? Math.sqrt(Math.max(0.0, 1.0 - Math.pow((0.07 - s) / 0.07, 2))) : 1.0);
        const capTip = (iz === TONGUE_SEGS_Z) ? 0.0 : ((s > 0.85) ? Math.sqrt(Math.max(0.0, 1.0 - Math.pow((s - 0.85) / 0.15, 2.0))) : 1.0);
        const rawHalfThick = Math.max(0.052, 0.5 * (yTopTarget - yBotTarget));
        const halfThick = rawHalfThick * capBack * capTip;
        const yCenter = 0.5 * (yTopTarget + yBotTarget);

        let baseW = (s <= 0.65)
          ? ((0.20 + 0.24 * Math.sin(Math.pow(s / 0.65, 0.65) * Math.PI * 0.65)) * Math.pow(capBack, 0.55))
          : (0.42 * Math.sqrt(Math.max(0.0, 1.0 - Math.pow((s - 0.65) / 0.35, 2.0))));

        if (isAlveolarOrNatiyyah && s > 0.62 && iz < TONGUE_SEGS_Z) {
          const uFront = (s - 0.62) / 0.38;
          const archFitW = isNatiyyah ? 0.31 : 0.34;
          const roundedFrontU = archFitW * Math.sqrt(Math.max(0.0, 1.0 - Math.pow(uFront, 1.95)));
          const blendU = Math.sin(uFront * Math.PI * 0.5);
          baseW = baseW * (1.0 - blendU * 0.55) + Math.max(baseW, roundedFrontU) * (blendU * 0.55);
        }

        let dhaadFrontRoundW = molarWall.inX;
        if (dorsalMode === 'dhaad_lateral') {
          const uAnt = Math.max(0.0, (s - 0.58) / 0.42);
          const horseshoeUWidth = 0.52 * Math.pow(Math.max(0.0, 1.0 - Math.pow(uAnt, 2.15)), 0.44);
          dhaadFrontRoundW = (s <= 0.58)
            ? molarWall.inX
            : Math.max(molarWall.inX, horseshoeUWidth) * (iz === TONGUE_SEGS_Z ? 0.0 : 1.0);
        }

        const halfWidth = (dorsalMode === 'dhaad_lateral')
          ? ((iz === 0 || iz === TONGUE_SEGS_Z) ? 0.0 : (baseW * (1.0 - spreadFactor) + dhaadFrontRoundW * capBack * spreadFactor))
          : ((iz === 0 || iz === TONGUE_SEGS_Z) ? 0.0 : (baseW + spreadFactor * 0.10 * Math.exp(-Math.pow((s - 0.48) / 0.26, 2)) * capTip));

        let dhaadMolarEnv = 0.0;
        if (dorsalMode === 'dhaad_lateral' && s > 0.06 && s < 0.76) {
          const rampIn = Math.min(1.0, (s - 0.06) / 0.08);
          const rampOut = Math.min(1.0, (0.76 - s) / 0.16);
          dhaadMolarEnv = Math.sin(rampIn * Math.PI * 0.5) * Math.sin(rampOut * Math.PI * 0.5) * spreadFactor;
        }

        for (let iu = 0; iu <= TONGUE_SEGS_U; iu++) {
          const theta = (iu / TONGUE_SEGS_U) * Math.PI * 2;
          const cosT = Math.cos(theta);
          const sinT = Math.sin(theta);

          let x = cosT * halfWidth;
          let yOffset = sinT * halfThick;
          let zHorseshoeOffset = 0.0;
          let pressMeatFactor = 0.0;

          if (dorsalMode === 'dhaad_lateral') {
            const isRightSide = (cosT < 0);
            const isLeftSide = (cosT > 0);
            const activeDhaadMode = dhaadModeRef.current;
            const isPressedSide = (activeDhaadMode === 'both') || (activeDhaadMode === 'right' && isRightSide) || (activeDhaadMode === 'left' && isLeftSide);

            const tipSmoothBlend = Math.pow(Math.max(0.0, (s - 0.62) / 0.38), 1.35);
            const molarExtraReach = isPressedSide ? (0.042 * dhaadMolarEnv * (1.0 - tipSmoothBlend)) : (0.006 * dhaadMolarEnv);
            const sideReach = halfWidth + molarExtraReach;

            const molarEdgePower = isPressedSide ? 0.58 : 0.84;
            const frontUArchPower = 0.82;
            const edgePower = (1.0 - tipSmoothBlend) * molarEdgePower + tipSmoothBlend * frontUArchPower;
            const shapedCos = Math.sign(cosT) * Math.pow(Math.abs(cosT), edgePower);
            x = shapedCos * sideReach;

            const latBody = Math.pow(Math.abs(cosT), 0.72) * dhaadMolarEnv * (1.0 - tipSmoothBlend);
            if (isPressedSide) {
              yOffset *= (1.0 + 0.58 * latBody);
              const dorsalSwell = (sinT > -0.30)
                ? (0.028 * Math.sin(Math.max(0.0, (sinT + 0.30) / 1.30) * Math.PI) * latBody)
                : (-0.010 * latBody);
              yOffset += dorsalSwell;
              pressMeatFactor = latBody;
            }

            const frontCurveEnv = Math.pow(Math.max(0.0, (s - 0.52) / 0.48), 1.15);
            yOffset -= 0.018 * frontCurveEnv * (cosT * cosT);
            zHorseshoeOffset = -0.105 * frontCurveEnv * Math.pow(Math.abs(cosT), 1.65) * (0.35 + 0.65 * capTip);

            if (sinT < 0.0) {
              const freeTipSubArch = Math.pow(Math.max(0.0, (s - 0.55) / 0.45), 1.2);
              const midSubRecess = Math.exp(-Math.pow((s - 0.52) / 0.24, 2));
              const underNarrow = 1.0 - (0.22 + 0.18 * midSubRecess + 0.14 * freeTipSubArch) * Math.pow(-sinT, 0.75);
              x *= underNarrow;
              const vaultIndent = 0.038 * Math.sin(Math.max(0.0, (s - 0.42) / 0.58) * Math.PI) * (1.0 - 0.45 * cosT * cosT) * (-sinT);
              yOffset += vaultIndent;
            }
          } else {
            const allowMidConcavity = (dorsalMode === 'safir_hook' || dorsalMode === 'middle_dome');
            const grooveEndS = (dorsalMode === 'safir_hook') ? 0.86 : 0.68;
            const archPresence = (dorsalMode === 'middle_dome')
              ? Math.min(1.0, Math.max(0.0, midArchFactor / 0.85))
              : Math.min(1.0, Math.max(0.0, (midArchFactor + spreadFactor) / 0.90));
            const grooveEnv = (allowMidConcavity && s > 0.10 && s < grooveEndS)
              ? Math.sin(((s - 0.10) / (grooveEndS - 0.10)) * Math.PI) * archPresence
              : 0.0;
            if (sinT > 0.0 && grooveEnv > 0.0) {
              const vWidth = (dorsalMode === 'safir_hook' && isWideLateral) ? 0.42 : 0.32;
              const vSharp = Math.exp(-Math.pow(Math.abs(cosT) / vWidth, 1.45));
              const dipBase = (dorsalMode === 'safir_hook')
                ? (isWideLateral ? 0.16 : 0.105)
                : 0.075;
              const centerDip = Math.min(halfThick * 0.72, dipBase * grooveEnv) * vSharp;
              const shoulderPeak = (dorsalMode === 'safir_hook' && isWideLateral) ? 0.64 : 0.50;
              const liftBase = (dorsalMode === 'safir_hook')
                ? (isWideLateral ? 0.15 : 0.155)
                : 0.13;
              const shoulderLift = liftBase * grooveEnv * Math.exp(-Math.pow((Math.abs(cosT) - shoulderPeak) / 0.30, 2));
              yOffset += (-centerDip + shoulderLift) * sinT;
            }

            if (isAlveolarOrNatiyyah && s > 0.62) {
              const tipZone = Math.sin(((s - 0.62) / 0.38) * Math.PI * 0.5);
              yOffset -= 0.016 * tipZone * (cosT * cosT) * capTip;
              zHorseshoeOffset = -0.052 * tipZone * Math.pow(Math.abs(cosT), 1.80) * capTip;

              if (isNatiyyah && sinT > 0.0) {
                const pressZone = Math.exp(-Math.pow((s - 0.84) / 0.09, 2)) * (1.0 - 0.55 * cosT * cosT);
                x *= (1.0 + 0.065 * pressZone * Math.sin(sinT * Math.PI));
                yOffset += 0.012 * pressZone * Math.sin(sinT * Math.PI * 0.85) * capTip;
                pressMeatFactor = pressZone * 0.75;
              }
            }

            if (sinT < 0.0) {
              const midSubRecess = Math.exp(-Math.pow((s - 0.50) / 0.26, 2));
              const tipRoundRelease = Math.pow(Math.max(0.0, (s - 0.76) / 0.24), 1.4);
              const narrowAmt = (0.20 + 0.16 * midSubRecess) * (1.0 - 0.72 * tipRoundRelease);
              x *= (1.0 - narrowAmt * Math.pow(-sinT, 0.75));
            }
          }

          let targetWy = yCenter + yOffset;

          if (sinT < -0.15 && s < 0.64 && iz > 0 && iz < TONGUE_SEGS_Z) {
            const rootAttachEnv = Math.pow(Math.max(0.0, (0.64 - s) / 0.64), 1.35);
            const downWeight = Math.pow((-sinT - 0.15) / 0.85, 0.85) * rootAttachEnv;
            const deepFloorY = (-0.38 - jawOpenFactor * 0.05 + 0.08 * s) * capBack;
            if (deepFloorY < targetWy) {
              targetWy = targetWy * (1.0 - downWeight * 0.65) + deepFloorY * (downWeight * 0.65);
            }
            const maxRootHalfW = Math.min(halfWidth * 0.82, molarWall.inX * 0.84);
            if (Math.abs(x) > maxRootHalfW) {
              const rootClamp = Math.pow(-sinT, 0.6);
              x = x * (1.0 - rootClamp) + Math.sign(x) * maxRootHalfW * rootClamp;
            }
          }

          let wz = zCenter + zHorseshoeOffset;

          if (dorsalMode === 'dhaad_lateral' && iz > 0 && iz < TONGUE_SEGS_Z) {
            const wallAtVertexZ = getUpperMolarInnerWallAtZ(wz);
            const isRightSide = (cosT < 0);
            const isLeftSide = (cosT > 0);
            const activeDhaadMode = dhaadModeRef.current;
            const isPressedSide = (activeDhaadMode === 'both') || (activeDhaadMode === 'right' && isRightSide) || (activeDhaadMode === 'left' && isLeftSide);
            const tipSmoothBlend = Math.pow(Math.max(0.0, (s - 0.62) / 0.38), 1.35);
            const allowedArchX = wallAtVertexZ.inX + (isPressedSide ? 0.036 * (1.0 - tipSmoothBlend) : 0.004);
            if (Math.abs(x) > allowedArchX) {
              x = Math.sign(x) * allowedArchX;
            }
          }

          if (dorsalMode !== 'dhaad_lateral' && targetWy > 0.06 && s > 0.52 && iz < TONGUE_SEGS_Z) {
            const elevLock = Math.min(1.0, (targetWy - 0.06) / 0.14);
            const wallAtZ = getUpperMolarInnerWallAtZ(wz);
            const maxAlveolarX = Math.max(0.015, (wallAtZ.inX - 0.006) * (0.25 + 0.75 * capTip));
            const softX = Math.sign(x) * smoothMin(Math.abs(x), maxAlveolarX, 0.028);
            x = x * (1.0 - elevLock) + softX * elevLock;

            const signedTxShelf = Math.max(-1.0, Math.min(1.0, x / 0.32));
            const frontTargetZ = isNatiyyah ? 0.912 : 0.885;
            const maxAlveolarZ = frontTargetZ - 0.175 * (signedTxShelf * signedTxShelf) - (1.0 - capTip) * 0.008;
            const softZ = smoothMin(wz, maxAlveolarZ, 0.022);
            wz = wz * (1.0 - elevLock) + softZ * elevLock;
          }

          // Alif Resting Pose morph
          const zTipAlif = 0.78 + (ALIF_MAKHRAJ_GEARS.tipForward / 100) * 0.25;
          const yTipAlif = (ALIF_MAKHRAJ_GEARS.tipElevation / 100) * 0.42;
          const zAlif = zBack + sZ * (zTipAlif - zBack);
          const uTipAlif = Math.max(0.0, (s - 0.36) / 0.64);
          const wTipAlif = uTipAlif * uTipAlif * (3.0 - 2.0 * uTipAlif);
          const yTopAlif = 0.04 * (1.0 - wTipAlif) + yTipAlif * wTipAlif - 0.045 * (1.0 - wTipAlif);
          const backRootDropAlif = -0.24 * Math.pow(Math.max(0.0, (0.40 - s) / 0.40), 1.4);
          const sublingualRecessAlif = 0.075 * Math.exp(-Math.pow((s - 0.70) / 0.15, 2));
          const yBotAlif = (-0.17 + backRootDropAlif + sublingualRecessAlif + 0.10 * yTopAlif) * (1.0 - wTipAlif) + (yTipAlif - 0.118) * wTipAlif - (ALIF_MAKHRAJ_GEARS.jawOpen / 100) * 0.03;
          const halfThickAlif = Math.max(0.052, 0.5 * (yTopAlif - yBotAlif)) * capBack * capTip;
          const yCenterAlif = 0.5 * (yTopAlif + yBotAlif);
          const halfWidthAlif = (iz === 0 || iz === TONGUE_SEGS_Z) ? 0.0 : (baseW + 0.15 * 0.10 * Math.exp(-Math.pow((s - 0.48) / 0.26, 2)) * capTip);
          let xAlif = cosT * halfWidthAlif;
          if (sinT < 0.0) {
            const midSubRecessAlif = Math.exp(-Math.pow((s - 0.50) / 0.26, 2));
            const tipRoundReleaseAlif = Math.pow(Math.max(0.0, (s - 0.76) / 0.24), 1.4);
            xAlif *= (1.0 - (0.20 + 0.16 * midSubRecessAlif) * (1.0 - 0.72 * tipRoundReleaseAlif) * Math.pow(-sinT, 0.75));
          }
          const wyAlif = yCenterAlif + sinT * halfThickAlif;

          const mProg = morphProgressRef.current;
          x = xAlif + (x - xAlif) * mProg;
          wz = zAlif + (wz - zAlif) * mProg;
          targetWy = wyAlif + (targetWy - wyAlif) * mProg;

          // Blend the lower surface into a muscular root, leaving the tip free.
          const root = 1 - THREE.MathUtils.smoothstep(s, 0.28, 0.82);
          const underside = Math.max(0, -sinT) ** 1.35 * root * capBack;
          const floorY = -0.47 - jawOpenFactor * 0.13 + 0.12 * s;
          targetWy += Math.min(0, floorY - targetWy) * underside;

          const tipEdgeRoundOff = (s > 0.88 && sinT > 0.0) ? (0.010 * Math.pow((s - 0.88) / 0.12, 1.6) * sinT) : 0.0;
          const palateClearance = (dorsalMode === 'jeem_touch')
            ? 0.001
            : ((dorsalMode === 'middle_dome' || dorsalMode === 'safir_hook') ? 0.002 : 0.005);
          const ceilingY = getPalateCeilingY(x, wz) - palateClearance - tipEdgeRoundOff;
          const clampRadius = (dorsalMode === 'jeem_touch' && s > 0.78 && s < 0.96) ? 0.035 : 0.024;
          const wy = smoothMin(targetWy, ceilingY, clampRadius);

          // --- jeem tip shaping (post-clamp, jeem only) ---
          let tipHook = 0, tipBack = 0, tipTaper = 1, tipLift = 0;
          if (jeemEng > 0.001) {
            const tipT = Math.max(0, Math.min(1, (s - 0.84) / 0.16));
            const tipE = tipT * tipT * (3 - 2 * tipT);
            const depthN = Math.min(1, Math.max(0, (ceilingY - wy) / 0.35)); // 0 = contact surface, 1 = underside

            const lowT = Math.min(1, Math.max(0, (depthN - 0.30) / 0.70));
            const lowE = lowT * lowT * (3 - 2 * lowT);
            const belly = Math.sin(Math.PI * Math.min(1, depthN / 0.45));
            const topRoll = Math.pow(1.0 - depthN, 4.0);

            // lower-front edge: curl up + back so the corner becomes a round
            const botT = Math.min(1, Math.max(0, (depthN - 0.60) / 0.40));
            const botE = botT * botT * (3 - 2 * botT);   // 0 above depth 0.6, 1 at the very bottom
            const edgeW = tipE * tipE;                   // strongest right at the front

            tipHook  = jeemEng * 0.04 * tipE * tipE * (1.0 - botE);   // don't drag the bottom edge down
            tipBack  = jeemEng * tipE * (0.12 * lowE + 0.03 * topRoll - 0.025 * belly)  // was 0.16 * lowE
                     + jeemEng * 0.03 * edgeW * botE;                                   // bottom edge curls back
            tipLift  = jeemEng * 0.05 * edgeW * botE;                                   // bottom edge curls up
            tipTaper = 1.0 - jeemEng * 0.12 * tipE;
          }

          posArr[ptr++] = x * tipTaper;
          posArr[ptr++] = wy - tipHook + tipLift;   // <- added + tipLift
          posArr[ptr++] = wz - tipBack;

          // Tongue Coloring
          const dorsalLight = (sinT >= 0.0) ? (0.84 + 0.18 * Math.pow(sinT, 0.75)) : Math.max(0.34, 0.84 + sinT * 0.48);
          const sublingualArchShadow = (sinT < -0.05) ? (Math.pow(Math.min(1.0, (-0.05 - sinT) / 0.95), 1.1) * (0.30 + 0.14 * Math.sin(s * Math.PI))) : 0.0;
          const molarCushionWave = (s > 0.18 && s < 0.74 && Math.abs(cosT) > 0.45 && sinT > -0.25)
            ? (0.045 * Math.cos(s * 6.5 * Math.PI * 2) * Math.pow((Math.abs(cosT) - 0.45) / 0.55, 0.8)) : 0.0;
          const backSlopeShadow = Math.pow(Math.max(0.0, (0.28 - s) / 0.28), 1.4) * 0.15;
          const shadeT = Math.max(0.30, Math.min(1.06, dorsalLight - sublingualArchShadow - backSlopeShadow + molarCushionWave + pressMeatFactor * 0.05));

          const midline = Math.exp(-((cosT / 0.12) ** 2)) * Math.max(0, sinT) * Math.sin(Math.PI * s);
          const blush = 0.03 * Math.sin(39 * s + 7 * cosT) * Math.cos(11 * cosT);
          const tissueShade = shadeT * (1 - 0.20 * midline + blush);
          let rT = 0.75 * tissueShade;
          let gT = (0.089 + 0.064 * Math.max(0, sinT)) * tissueShade;
          let bT = (0.143 + 0.073 * Math.max(0, sinT)) * tissueShade;

          if (showAnatomyRef.current) {
            const absC = Math.abs(cosT);
            let zoneRGB = [0.49, 0.23, 0.93]; // Root: നാവിന്റെ മുരട് (#7c3aed)
            if (s > 0.68 && absC < 0.66) zoneRGB = [0.02, 0.59, 0.41]; // Tip: നാവിന്റെ തുമ്പ് (#059669)
            else if (absC >= 0.58 && s >= 0.16 && s <= 0.84 && sinT > -0.45) zoneRGB = [0.85, 0.47, 0.02]; // Sides: നാവിന്റെ അരിക് (#d97706)
            else if (s >= 0.36 && s <= 0.68) zoneRGB = [0.15, 0.39, 0.92]; // Middle: നാവിന്റെ മധ്യമം (#2563eb)

            const anatShade = Math.max(0.34, Math.min(1.06, shadeT * 1.08));
            rT = zoneRGB[0] * anatShade;
            gT = zoneRGB[1] * anatShade;
            bT = zoneRGB[2] * anatShade;
          } else if (showMakhrajColorsRef.current) {
            const lid = currentLetterRef.current.id;
            const absCos = Math.abs(cosT);
            const topMask = Math.max(0.0, Math.min(1.0, (sinT + 0.18) / 0.55));
            const edgeMask = Math.max(0.0, Math.min(1.0, (sinT + 0.38) / 0.55));
            let pW = 0.0, sW = 0.0;

            if (lid === 'dhaad') {
              const isRight = (cosT < 0);
              const isLeft = (cosT > 0);
              const activeDhaadMode = dhaadModeRef.current;
              const isPressed = (activeDhaadMode === 'both') || (activeDhaadMode === 'right' && isRight) || (activeDhaadMode === 'left' && isLeft);
              const latRim = Math.pow(Math.max(0.0, (absCos - 0.46) / 0.54), 1.15) * dhaadMolarEnv * edgeMask;
              const frontSmoothTip = Math.pow(Math.max(0.0, (s - 0.78) / 0.22), 1.2) * Math.pow(Math.max(0.0, absCos * 0.5 + 0.5), 0.6) * edgeMask;
              const backIstila = Math.exp(-Math.pow((s - 0.32) / 0.16, 2)) * Math.exp(-Math.pow(absCos / 0.45, 2)) * topMask;

              if (isPressed) {
                pW = Math.min(0.92, latRim * 1.15);
                sW = Math.min(0.72, (frontSmoothTip * 0.78 + backIstila * 0.45) * (1.0 - pW));
              } else {
                pW = 0.0;
                sW = Math.min(0.80, latRim * 0.85 + frontSmoothTip * 0.78 + backIstila * 0.45);
              }
            } else if (lid === 'laam') {
              pW = Math.pow(Math.max(0.0, (s - 0.64) / 0.36), 0.85) * edgeMask * 0.90;
            } else if (lid === 'qaaf' || lid === 'kaaf') {
              pW = Math.exp(-Math.pow((s - 0.22) / 0.12, 2)) * topMask * 0.90;
            } else if (lid === 'ghayn') {
              // Ghayn: Root of tongue touches soft palate (أقصى وجذر اللسان)
              const rootCore = Math.exp(-Math.pow((s - 0.18) / 0.11, 2)) * topMask;
              pW = rootCore * 0.88;
              sW = Math.exp(-Math.pow((s - 0.24) / 0.14, 2)) * topMask * 0.70 * (1.0 - pW);
            } else if (lid === 'khaa') {
              // Khaa: Root of tongue creates unvoiced air friction scrape
              const rootFric = Math.exp(-Math.pow((s - 0.18) / 0.12, 2)) * topMask;
              pW = rootFric * 0.35;
              sW = rootFric * 0.85 * (1.0 - pW);
            } else if (lid === 'jeem') {
              const zEnv = Math.exp(-Math.pow((s - 0.91) / 0.05, 2));
              const xCenter = Math.exp(-Math.pow(absCos / 0.62, 2));
              pW = zEnv * xCenter * topMask * 0.95;
              sW = zEnv * (1.0 - xCenter * 0.7) * topMask * 0.55;
            } else if (lid === 'sheen') {
              const zEnv = Math.exp(-Math.pow((s - 0.56) / 0.14, 2));
              const latShoulders = Math.exp(-Math.pow((absCos - 0.62) / 0.22, 2));
              const centerChannel = Math.exp(-Math.pow((s - 0.62) / 0.18, 2)) * Math.exp(-Math.pow(absCos / 0.36, 2));
              pW = zEnv * latShoulders * topMask * 0.88;
              sW = centerChannel * topMask * 0.78 * (1.0 - pW);
            } else if (lid === 'yaa_cons') {
              const zEnv = Math.exp(-Math.pow((s - 0.55) / 0.12, 2));
              const latShoulders = Math.exp(-Math.pow((absCos - 0.58) / 0.22, 2));
              const centerChannel = zEnv * Math.exp(-Math.pow(absCos / 0.30, 2));
              pW = zEnv * latShoulders * topMask * 0.86;
              sW = centerChannel * topMask * 0.74 * (1.0 - pW);
            } else if (isNatiyyah) {
              const pressCore = Math.exp(-Math.pow((s - 0.86) / 0.11, 2)) * Math.exp(-Math.pow(absCos / 0.72, 2));
              pW = pressCore * topMask * 0.92;
              const cushionHalo = Math.pow(Math.max(0.0, (s - 0.72) / 0.28), 0.9) * edgeMask * 0.65;
              sW = cushionHalo * (1.0 - pW);
            } else if (lid === 'saad' || lid === 'zaay' || lid === 'seen') {
              const tipApex = Math.pow(Math.max(0.0, (s - 0.89) / 0.11), 1.1) * Math.exp(-Math.pow(absCos / 0.56, 2));
              const shoulderCenter = (lid === 'saad') ? 0.62 : 0.52;
              const bladeShoulders = Math.exp(-Math.pow((s - 0.60) / 0.14, 2)) * Math.exp(-Math.pow((absCos - shoulderCenter) / 0.20, 2));
              const whistleGroove = Math.exp(-Math.pow((s - 0.68) / 0.20, 2)) * Math.exp(-Math.pow(absCos / 0.32, 2));
              const backIstila = (lid === 'saad') ? (Math.exp(-Math.pow((s - 0.25) / 0.14, 2)) * topMask * 0.65) : 0.0;
              pW = Math.min(0.90, (tipApex + bladeShoulders) * topMask * 0.90);
              sW = Math.min(0.82, (whistleGroove * topMask * 0.82 + backIstila) * (1.0 - pW));
            } else if (lid === 'thaa_heavy' || lid === 'dhaal_zaa' || lid === 'thaa_light') {
              const pressCore = Math.exp(-Math.pow((s - 0.88) / 0.09, 2)) * Math.exp(-Math.pow(absCos / 0.68, 2));
              pW = pressCore * topMask * 0.90;
              const cushionHalo = Math.pow(Math.max(0.0, (s - 0.76) / 0.24), 0.95) * edgeMask * 0.62;
              sW = cushionHalo * (1.0 - pW);
            }

            pW *= mProg;
            sW *= mProg;
            rT = rT * (1.0 - pW - sW) + 0.04 * pW + 0.48 * sW;
            gT = gT * (1.0 - pW - sW) + 0.46 * pW + 0.92 * sW;
            bT = bT * (1.0 - pW - sW) + 0.16 * pW + 0.60 * sW;
          }

          colArr[cPtr++] = rT;
          colArr[cPtr++] = gT;
          colArr[cPtr++] = bT;
        }
      }

        if (jeemEng > 0.02) {
          smoothTongueGrid(posArr, 4, 0.5 * jeemEng);
        }

        tongueGeom.attributes.position.needsUpdate = true;
        tongueGeom.attributes.color.needsUpdate = true;
        updatePalateMakhrajColors(morphProgressRef.current);
        updateTeethAnatomyColors(showAnatomyRef.current);
        tongueGeom.computeVertexNormals();
      }

      // Smooth camera transition if animating (between oral dental view and throat stations)
      if (camAnimRef.current) {
        const elapsed = performance.now() - camAnimRef.current.startTime;
        const tNorm = Math.min(1.0, elapsed / camAnimRef.current.duration);
        const ease = tNorm < 0.5 ? 2 * tNorm * tNorm : -1 + (4 - 2 * tNorm) * tNorm;
        const targetR = camAnimRef.current.targetRadius ?? DEFAULT_CAM.radius;
        const targetP = camAnimRef.current.targetPhi ?? DEFAULT_CAM.phi;
        spherical.radius = camAnimRef.current.startRadius + (targetR - camAnimRef.current.startRadius) * ease;
        spherical.theta = camAnimRef.current.startTheta + (camAnimRef.current.targetTheta - camAnimRef.current.startTheta) * ease;
        spherical.phi = camAnimRef.current.startPhi + (targetP - camAnimRef.current.startPhi) * ease;
        if (camAnimRef.current.startTarget && camAnimRef.current.targetTarget) {
          spherical.target.lerpVectors(camAnimRef.current.startTarget, camAnimRef.current.targetTarget, ease);
        } else {
          spherical.target.copy(DEFAULT_CAM.target);
        }
        updateCamPos();

        if (tNorm >= 1.0) {
          camAnimRef.current = null;
          updateCamPos();
        }
        cameraDirty = true;
      }

      // ----------------------------------------------------------------------
      // 3D REALISTIC THROAT ANATOMY & DYNAMIC GREEN/YELLOW CONTACT SPREADING
      // Spreads green (firm pressing) and yellow (air touch & pressure glow) on tissue based on power of pressing
      // ----------------------------------------------------------------------
      const epiglottisPivot = sceneElementsRef.current?.epiglottisPivot;
      const epiglottisMesh = sceneElementsRef.current?.epiglottisMesh;
      const pharynxMesh = sceneElementsRef.current?.pharynxMesh;
      const leftVocalCord = sceneElementsRef.current?.leftVocalCord;
      const rightVocalCord = sceneElementsRef.current?.rightVocalCord;
      const airwayParticles = sceneElementsRef.current?.airwayParticles;
      const particlePointsData = sceneElementsRef.current?.particlePointsData;
      const curPreset = currentLetterRef.current;
      const mProg = morphProgressRef.current;

      if (epiglottisPivot && epiglottisMesh && pharynxMesh && leftVocalCord && rightVocalCord && airwayParticles && particlePointsData) {
        const flowing = !!frame && frame.air !== "rest" && !frame.stopped;
        const airVisible = sample?.layers.air ?? true;
        const soundVisible = sample?.layers.sound ?? true;
        airwayParticles.visible = flowing && airVisible;
        vocalCordsPivot.visible = sample?.layers.folds ?? true;
        const epiTilt = (currentGearsRef.current.epiglottisTilt || 0) / 100;
        epiglottisPivot.rotation.x = -0.16 - epiTilt * 0.84;

        const cordConstrict = (currentGearsRef.current.vocalCordsConstriction || 0) / 100;
        const isHamzah = curPreset.id === 'hamzah';
        const isHaaLight = curPreset.id === 'haa_light';
        const isAyn = curPreset.id === 'ayn';
        const isHaaPharyngeal = curPreset.id === 'haa_pharyngeal';
        const isGhayn = curPreset.id === 'ghayn';
        const isVoicedThroat = isAyn || isGhayn;

        const cordGap = (1.0 - cordConstrict) * 0.045;
        const cordFlutter = frame?.folds === "buzz" ? Math.sin(elapsed * 0.052) * 0.003 : 0;
        leftVocalCord.position.x = -cordGap + cordFlutter;
        rightVocalCord.position.x = cordGap - cordFlutter;

        // 1. SPREAD GREEN & YELLOW ON VOCAL CORDS (Station 1: أقصى الحلق - ء ، هـ)
        [leftVocalCord, rightVocalCord].forEach(cordMesh => {
          const geom = cordMesh.geometry;
          const colAttr = geom.attributes.color as THREE.BufferAttribute;
          const posAttr = geom.attributes.position as THREE.BufferAttribute;
          const cols = colAttr.array as Float32Array;
          const pos = posAttr.array as Float32Array;
          const base = geom.userData.baseColors as Float32Array;
          const count = posAttr.count;

          for (let vi = 0; vi < count; vi++) {
            const idx = vi * 3;
            const lx = Math.abs(pos[idx]);
            const rB = base[idx];
            const gB = base[idx + 1];
            const bB = base[idx + 2];

            let pW = 0.0;
            let sW = 0.0;

            if (showMakhrajColorsRef.current) {
              if (isHamzah) {
                // Hamzah: Strongest pressing! (الشدة وانحباس الصوت)
                // Medial contact seam presses tight: intense emerald green
                const medialPress = Math.exp(-Math.pow(lx / 0.016, 2));
                pW = Math.min(0.95, medialPress * 1.15 * cordConstrict) * mProg;
                // Yellow pressure heat spreading across folds based on pressing power
                const foldHeat = Math.exp(-Math.pow(lx / 0.045, 2));
                sW = Math.min(0.85, foldHeat * 0.85 * (1.0 - pW) * cordConstrict) * mProg;
              } else if (isHaaLight) {
                // Haa Light: Open vocal slit, gentle breath flow (رخاوة وهمس)
                // Zero green pressing. Soft yellow breath outline where air glides
                const marginGlow = Math.exp(-Math.pow(lx / 0.024, 2));
                sW = Math.min(0.72, marginGlow * 0.75) * mProg;
              } else if (isVoicedThroat) {
                const voiceRes = Math.exp(-Math.pow(lx / 0.035, 2));
                sW = Math.min(0.40, voiceRes * 0.40) * mProg;
              }
            }

            cols[idx] = rB * (1.0 - pW - sW) + 0.04 * pW + 0.90 * sW;
            cols[idx + 1] = gB * (1.0 - pW - sW) + 0.52 * pW + 0.86 * sW;
            cols[idx + 2] = bB * (1.0 - pW - sW) + 0.18 * pW + 0.16 * sW;
          }
          colAttr.needsUpdate = true;
        });

        // 2. SPREAD GREEN & YELLOW ON EPIGLOTTIS (Station 2: وسط الحلق - ع ، ح)
        if (epiglottisMesh) {
          const geom = epiglottisMesh.geometry;
          const colAttr = geom.attributes.color as THREE.BufferAttribute;
          const posAttr = geom.attributes.position as THREE.BufferAttribute;
          const cols = colAttr.array as Float32Array;
          const pos = posAttr.array as Float32Array;
          const base = geom.userData.baseColors as Float32Array;
          const count = posAttr.count;

          for (let vi = 0; vi < count; vi++) {
            const idx = vi * 3;
            const ly = pos[idx + 1];
            const apexFactor = Math.max(0.0, Math.min(1.0, (ly - 0.08) / 0.14));
            const rB = base[idx];
            const gB = base[idx + 1];
            const bB = base[idx + 2];

            let pW = 0.0;
            let sW = 0.0;

            if (showMakhrajColorsRef.current) {
              if (isAyn) {
                // Ayn: Strong backward pressing against posterior wall (توسط وجهر)
                // Emerald green at the pressing apex
                pW = Math.min(0.92, Math.pow(apexFactor, 1.25) * 1.10 * (epiTilt / 0.85)) * mProg;
                // Yellow spreading downward reflecting pressing power
                const spreadHeat = Math.pow(Math.max(0.0, (ly - 0.04) / 0.18), 1.1);
                sW = Math.min(0.80, spreadHeat * 0.80 * (1.0 - pW)) * mProg;
              } else if (isHaaPharyngeal) {
                // Haa pharyngeal: Breath friction through narrow channel (همس ورخاوة)
                // Predominantly glowing yellow breath friction touching apex
                const fricApex = Math.pow(apexFactor, 1.2);
                pW = Math.min(0.30, fricApex * 0.30) * mProg;
                sW = Math.min(0.85, fricApex * 0.85 * (1.0 - pW)) * mProg;
              }
            }

            cols[idx] = rB * (1.0 - pW - sW) + 0.04 * pW + 0.90 * sW;
            cols[idx + 1] = gB * (1.0 - pW - sW) + 0.52 * pW + 0.86 * sW;
            cols[idx + 2] = bB * (1.0 - pW - sW) + 0.18 * pW + 0.16 * sW;
          }
          colAttr.needsUpdate = true;
        }

        // 3. SPREAD GREEN & YELLOW ON POSTERIOR PHARYNGEAL WALL (الجدار الخلفي للحلق)
        if (pharynxMesh) {
          const geom = pharynxMesh.geometry;
          const colAttr = geom.attributes.color as THREE.BufferAttribute;
          const posAttr = geom.attributes.position as THREE.BufferAttribute;
          const cols = colAttr.array as Float32Array;
          const pos = posAttr.array as Float32Array;
          const base = geom.userData.baseColors as Float32Array;
          const count = posAttr.count;

          for (let vi = 0; vi < count; vi++) {
            const idx = vi * 3;
            const px = pos[idx];
            const py = pos[idx + 1];
            const rB = base[idx];
            const gB = base[idx + 1];
            const bB = base[idx + 2];

            let pW = 0.0;
            let sW = 0.0;

            if (showMakhrajColorsRef.current) {
              if (isAyn) {
                // Direct contact area opposite epiglottis tip at Y ~ -0.34
                const dist = Math.hypot(px, (py - (-0.34)) * 1.4);
                const contactCore = Math.exp(-Math.pow(dist / 0.08, 2));
                const contactSpread = Math.exp(-Math.pow(dist / 0.16, 2));
                pW = Math.min(0.90, contactCore * 1.10 * (epiTilt / 0.85)) * mProg;
                sW = Math.min(0.78, contactSpread * 0.80 * (1.0 - pW)) * mProg;
              } else if (isHaaPharyngeal) {
                // Air friction channel where air touches the back wall
                const dist = Math.hypot(px, (py - (-0.34)) * 1.3);
                const fricSpread = Math.exp(-Math.pow(dist / 0.15, 2));
                pW = Math.min(0.20, fricSpread * 0.25) * mProg;
                sW = Math.min(0.84, fricSpread * 0.85 * (1.0 - pW)) * mProg;
              }
            }

            cols[idx] = rB * (1.0 - pW - sW) + 0.04 * pW + 0.90 * sW;
            cols[idx + 1] = gB * (1.0 - pW - sW) + 0.52 * pW + 0.86 * sW;
            cols[idx + 2] = bB * (1.0 - pW - sW) + 0.18 * pW + 0.16 * sW;
          }
          colAttr.needsUpdate = true;
        }

        if (cameraDirty) for (const wave of waves) wave.visible = false;
        if (flowing && (airVisible || soundVisible) && frame && clip && cameraDirty) {
          const nasal = frame.air === "throughNose";
          const lateral = frame.active && clip.letter === "ل";
          const narrow = frame.active && "صسز".includes(clip.letter);
          const restricted = frame.air === "gentle" || nasal;
          const V = THREE.Vector3;
          const path = [new V(0,-0.88,-0.62), vocalCordsPivot.position.clone(), new V(0,-0.29,-0.64), new V(0,-0.055,-0.62)];
          if (nasal) {
            path.push(new V(0,0.28,-0.37), new V(0,0.61,0.04), new V(0,0.56,0.78), new V(0,0.36,1.23));
          } else {
            // Sample the deformed dorsal surface. The upper midline is at theta = π/2.
            for (let row = 2; row <= 54; row += 4) {
              const u = lateral && row >= 34 ? 7 : TONGUE_SEGS_U / 4;
              const index = 3 * (row * (TONGUE_SEGS_U + 1) + u);
              const v = new V().fromArray(tonguePositions, index);
              const gap = getPalateCeilingY(v.x, v.z) - v.y;
              v.y += Math.max(0.004, Math.min(narrow ? 0.035 : 0.09, gap / 2));
              path.push(v);
            }
            path.push(new V(0,0,0.94), new V(0,0,1.1), new V(0,0,1.32));
          }
          const route = new THREE.CatmullRomCurve3(path);
          const count = restricted ? PARTICLE_COUNT / 2 : PARTICLE_COUNT;
          particleGeom.setDrawRange(0, count);
          for (let i = 0; i < count; i++) {
            const p = particlePointsData[i];
            const t = (i / count + elapsed * (restricted ? 0.002 : 0.0035)) % 1;
            route.getPointAt(t, point);
            if (lateral && i % 2) point.x *= -1;
            point.x += p.laneX * (narrow ? 0.08 : 0.35);
            point.z += p.laneZ * 0.2;
            point.toArray(particlePositions, i * 3);
          }
          particleGeom.attributes.position.needsUpdate = true;

          // Gold denotes audible sound, including friction without voicing.
          const source = !frame.active || nasal ? 0.06
            : frame.released ? (clip.letter === "ق" ? 0.42 : clip.letter === "ب" ? 0.87 : 0.76)
            : "ثذظسزصف".includes(clip.letter) ? 0.79
            : clip.letter === "ش" ? 0.66 : "خغ".includes(clip.letter) ? 0.36
            : clip.letter === "ح" ? 0.2 : 0.06;
          const n = frame.released ? 2 : source > 0.6 ? 4 : waves.length;
          for (let i = 0; i < n && soundVisible && frame.sound !== "breathOnly"; i++) {
            const wave = waves[i];
            const t = source + ((i / n + elapsed * 0.004) % 1) * (1 - source);
            wave.visible = true;
            route.getPointAt(t, wave.position);
            const tangent = route.getTangentAt(t);
            if (lateral && i % 2) {
              wave.position.x *= -1;
              tangent.x *= -1;
            }
            wave.quaternion.setFromUnitVectors(axis, tangent);
            wave.scale.setScalar(1 + Math.max(0, t - 0.88) * 9);
          }
        }
      }

      // Virtual joystick camera rotation (analog control with flipped left/right direction and smooth sensitivity)
      if (joystickDeltaRef.current && (joystickDeltaRef.current.x !== 0 || joystickDeltaRef.current.y !== 0)) {
        const speed = 1.15 * delta;
        spherical.theta -= joystickDeltaRef.current.x * speed; // Flipped left/right as requested
        spherical.phi = Math.max(0.25, Math.min(Math.PI - 0.25, spherical.phi - joystickDeltaRef.current.y * speed));
        cameraDirty = true;
        updateCamPos();
      }

      if (isDragging) {
        cameraDirty = true;
      }

      // Only render when scene is dirty (during morphing, dragging, settling, or camera animation)
      if (cameraDirty) {
        const side = Math.sin(spherical.theta) * Math.sin(spherical.phi);
        const opening = cutawayRef.current ? THREE.MathUtils.smoothstep(Math.abs(side), 0.25, 0.72) : 0;
        dentalPlane.normal.x = side < 0 ? 1 : -1;
        dentalPlane.constant = 1.05 - 1.05 * opening;
        renderer.render(scene, camera);
        if (interactiveSpotsRef.current) {
          const pv = projVecRef.current;
          MAKHRAJ_3D_SPOTS.forEach((spot) => {
            const el = spotPinRefs.current[spot.id];
            if (!el) return;
            pv.set(spot.world[0], spot.world[1], spot.world[2]).project(camera);
            const leftPct = Math.max(9, Math.min(91, (pv.x + 1) * 50));
            const topPct = Math.max(12, Math.min(88, (-pv.y + 1) * 50));
            el.style.left = `${leftPct.toFixed(1)}%`;
            el.style.top = `${topPct.toFixed(1)}%`;
          });
        }
        cameraDirty = false;
      }
    };

    animId = requestAnimationFrame(animate);

    // Cleanup
    return () => {
      stopLetterAudio();
      cancelAnimationFrame(animId);
      domEl.removeEventListener('pointercancel', onPointerUp);
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('wheel', onWheel);
      domEl.removeEventListener('touchmove', onTouchMove);
      domEl.removeEventListener('touchend', onTouchEnd);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      window.removeEventListener('resize', onResize);
      if (domEl.parentNode) {
        domEl.parentNode.removeChild(domEl);
      }
      const disposedGeoms = new Set<THREE.BufferGeometry>();
      const disposedMats = new Set<THREE.Material>();
      const disposedTexs = new Set<THREE.Texture>();
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh & THREE.Points;
        if (mesh.geometry && !disposedGeoms.has(mesh.geometry)) {
          disposedGeoms.add(mesh.geometry);
          mesh.geometry.dispose();
        }
        const mat = mesh.material;
        if (mat) {
          const matArr = Array.isArray(mat) ? mat : [mat];
          matArr.forEach((m) => {
            if (disposedMats.has(m)) return;
            disposedMats.add(m);
            const withMaps = m as unknown as Record<string, unknown>;
            Object.values(withMaps).forEach((val) => {
              if (val instanceof THREE.Texture && !disposedTexs.has(val)) {
                disposedTexs.add(val);
                val.dispose();
              }
            });
            m.dispose();
          });
        }
      });
      sceneElementsRef.current = null;
      renderer.dispose();
    };
  }, [DEFAULT_CAM]);

    useEffect(() => {
      if (!sceneElementsRef.current) return;
      const { hardPalateMesh, softPalateMesh, alveolarArcMesh, upperTeethGroup, lowerTeethGroup, scene, camera, renderer, markDirty } = sceneElementsRef.current;
      hardPalateMesh.visible = showPalate;
      softPalateMesh.visible = showPalate;
      alveolarArcMesh.visible = showPalate;
      upperTeethGroup.visible = showUpperTeeth;
      lowerTeethGroup.visible = showLowerTeeth;
      markDirty(2);
      renderer.render(scene, camera);
    }, [showPalate, showUpperTeeth, showLowerTeeth]);

    useEffect(() => {
      applyUpperOpacity(upperTeethOpacity);
    }, [upperTeethOpacity]);

    return (
      <div className={`relative ${className}`}>
        <div
          ref={containerRef}
          className="w-full h-full relative cursor-grab active:cursor-grabbing overflow-hidden bg-[radial-gradient(ellipse_at_center,#274659,#101d30_76%)]"
        />

        {interactiveSpots && (
          <div className="absolute inset-0 z-10 pointer-events-none">
            {MAKHRAJ_3D_SPOTS.map((spot) => {
              const isSolved = solvedSpotId === spot.id;
              const isShaking = shakeSpotId === spot.id;
              return (
                <button
                  key={spot.id}
                  ref={(el) => {
                    spotPinRefs.current[spot.id] = el;
                  }}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectSpot?.(spot.id);
                  }}
                  style={{ left: "50%", top: "50%" }}
                  className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-full border-2 text-[11px] font-bold shadow-md backdrop-blur-sm transition-all flex items-center gap-1.5 cursor-pointer select-none whitespace-nowrap ${
                    isShaking ? "animate-gentle-shake" : ""
                  } ${
                    isSolved
                      ? `${spot.solvedClass} ring-4 scale-105`
                      : spotsEnabled
                      ? "bg-white/92 dark:bg-gray-900/92 border-slate-300 dark:border-gray-600 text-slate-800 dark:text-white hover:border-emerald-500 hover:scale-105 active:scale-95"
                      : "bg-white/75 dark:bg-gray-900/75 border-slate-200 dark:border-gray-700 text-slate-500 dark:text-gray-400 opacity-85"
                  }`}
                >
                  {isSolved ? (
                    <Check className="w-3 h-3 stroke-[3]" />
                  ) : (
                    <span
                      className={`w-2 h-2 rounded-full ${
                        spotsEnabled ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
                      }`}
                    />
                  )}
                  <span>{spot.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {showControls && (
          <div
            className="flex flex-col items-center gap-1.5 absolute bottom-1.5 right-1.5 z-20 select-none pointer-events-auto"
            title={lang === "ar" ? "التحكم في المنظور والكاميرا" : lang === "ml" ? "ക്യാമറ നിയന്ത്രണം" : "Camera Controls"}
          >
            <div className="flex flex-col gap-1 items-center bg-slate-900/65 dark:bg-black/75 backdrop-blur-md p-1 rounded-2xl border border-white/25 dark:border-white/15 shadow-xl">
              <button
                type="button"
                title={lang === "ar" ? "رفع الكاميرا لأعلى (المسافة Space)" : lang === "ml" ? "ക്യാമറ ഉയർത്തുക (Space)" : "Rise Camera Up (Space)"}
                aria-label="Rise Camera Up"
                onPointerDown={(e) => {
                  e.preventDefault();
                  startElevation(1);
                }}
                onPointerUp={stopElevation}
                onPointerLeave={stopElevation}
                onPointerCancel={stopElevation}
                className="w-6 h-6 rounded-xl bg-white/15 hover:bg-emerald-500/80 active:bg-emerald-600 text-white flex items-center justify-center transition-all cursor-pointer shadow-xs active:scale-90 touch-none select-none"
              >
                <ChevronUp className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
              <button
                type="button"
                title={lang === "ar" ? "خفض الكاميرا لأسفل (Shift)" : lang === "ml" ? "ക്യാമറ താഴ്ത്തുക (Shift)" : "Lower Camera Down (Shift)"}
                aria-label="Lower Camera Down"
                onPointerDown={(e) => {
                  e.preventDefault();
                  startElevation(-1);
                }}
                onPointerUp={stopElevation}
                onPointerLeave={stopElevation}
                onPointerCancel={stopElevation}
                className="w-6 h-6 rounded-xl bg-white/15 hover:bg-emerald-500/80 active:bg-emerald-600 text-white flex items-center justify-center transition-all cursor-pointer shadow-xs active:scale-90 touch-none select-none"
              >
                <ChevronDown className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
            </div>

            <div
              onPointerDown={handleJoystickPointerDown}
              onPointerMove={handleJoystickPointerMove}
              onPointerUp={handleJoystickPointerUp}
              onPointerCancel={handleJoystickPointerUp}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onTouchCancel={handleTouchEnd}
              className={`relative w-14 h-14 rounded-full backdrop-blur-md border shadow-xl flex items-center justify-center touch-none transition-all cursor-pointer ${
                isJoystickActive
                  ? "bg-slate-900/85 dark:bg-black/90 border-emerald-400 scale-105 shadow-emerald-500/30 ring-2 ring-emerald-400/30"
                  : "bg-slate-900/55 dark:bg-black/65 border-white/35 dark:border-white/20 hover:border-white/60"
              }`}
              style={{ touchAction: "none" }}
            >
              <span className="absolute top-1 left-1/2 -translate-x-1/2 w-1.5 h-0.5 rounded-full bg-white/40" />
              <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-0.5 rounded-full bg-white/40" />
              <span className="absolute left-1 top-1/2 -translate-y-1/2 w-0.5 h-1.5 rounded-full bg-white/40" />
              <span className="absolute right-1 top-1/2 -translate-y-1/2 w-0.5 h-1.5 rounded-full bg-white/40" />
              <div
                className={`w-6.5 h-6.5 rounded-full shadow-md flex items-center justify-center border transition-transform ${
                  isJoystickActive
                    ? "bg-emerald-400 text-slate-950 border-white shadow-emerald-400/50 scale-110"
                    : "bg-white/95 dark:bg-gray-200 text-slate-700 border-white/70"
                }`}
                style={{
                  transform: `translate(${joystickKnob.x}px, ${joystickKnob.y}px)`,
                  willChange: "transform",
                }}
              >
                <Compass className="w-3.5 h-3.5 opacity-90" />
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
);

export default VocalTractViewer;

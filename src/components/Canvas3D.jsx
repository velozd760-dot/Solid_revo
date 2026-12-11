import React, {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Grid, Line } from '@react-three/drei';
import * as THREE from 'three';
import {
  computeSolidBounds,
  createElementGeometry,
  createSolidSweep,
  createSweepCapGeometry,
} from '../math/geometryGenerator';
import InstancedSlices from './InstancedSlices';
import { Rotate3D, Compass, Camera, AlertTriangle, Play, Pause } from 'lucide-react';
import { GLASS } from './GlassCard';
import { detectSoftwareWebGL, useViewportMetrics } from '../hooks/useViewport';

const COLORS = {
  solid: '#3b82f6', // blue-500
  cap: '#1d4ed8', // blue-700
  slice: '#60a5fa', // blue-400
  element: '#fbbf24', // amber-400
  axis: '#e11d48',
};

const DEFAULT_CAMERA_POSITION = [6, 4.5, 7.5];
const DEFAULT_CAMERA_TARGET = [0, 0, 0];
const DEFAULT_CAMERA_ZOOM = 1;
const DEFAULT_CAMERA_CONFIG = {
  position: DEFAULT_CAMERA_POSITION,
  fov: 45,
  zoom: DEFAULT_CAMERA_ZOOM,
};

// Gestos táctiles nativos explícitos para OrbitControls:
// 1 dedo rota, 2 dedos hacen pinch-to-zoom + paneo simultáneo
const TOUCH_CONFIG = {
  ONE: THREE.TOUCH.ROTATE,
  TWO: THREE.TOUCH.DOLLY_PAN,
};

const CANVAS_RESIZE_CONFIG = {
  scroll: false,
  debounce: { scroll: 50, resize: 0 },
};

// 3 niveles de detalle geométrico (LOD) para mantener 60 FPS en desktop y móviles
const LOD_HIGH = Object.freeze({
  solidXSegments: 64,
  solidThetaSegments: 72,
  capsXSegments: 48,
  elementThetaSegments: 56,
  slicesThetaSegments: 32,
});

const LOD_MOBILE = Object.freeze({
  solidXSegments: 36,
  solidThetaSegments: 36,
  capsXSegments: 24,
  elementThetaSegments: 32,
  slicesThetaSegments: 18,
});

const LOD_DRAFT = Object.freeze({
  solidXSegments: 22,
  solidThetaSegments: 22,
  capsXSegments: 14,
  elementThetaSegments: 18,
  slicesThetaSegments: 12,
});

/**
 * Libera estrictamente la geometría anterior en GPU cada vez que se recalcula
 * la malla o al desmontar.
 */
function useDisposableGeometry(geometry) {
  useLayoutEffect(() => () => geometry?.dispose(), [geometry]);
  return geometry;
}

/** Sólido completo (con hueco interior si hay g(x) o el eje no toca la región). */
const RevolutionSolid = memo(function RevolutionSolid({
  f,
  g,
  a,
  b,
  axis,
  axisOffset,
  angleRad,
  wireframe,
  opacity,
  lightweight,
  xSegments = LOD_HIGH.solidXSegments,
  thetaSegments = LOD_HIGH.solidThetaSegments,
  capsXSegments = LOD_HIGH.capsXSegments,
}) {
  const solidMaterialRef = useRef(null);

  const sweep = useMemo(
    () => createSolidSweep({ f, g, a, b, axis, axisOffset, xSegments, thetaSegments }),
    [f, g, a, b, axis, axisOffset, xSegments, thetaSegments]
  );
  const sweepCaps = useMemo(
    () => createSweepCapGeometry({ f, g, a, b, axis, axisOffset, xSegments: capsXSegments }),
    [f, g, a, b, axis, axisOffset, capsXSegments]
  );
  const solid = useDisposableGeometry(sweep.geometry);
  const caps = useDisposableGeometry(sweepCaps.geometry);
  const showCaps = angleRad < Math.PI * 2 - 0.02;
  const invalidate = useThree((state) => state.invalidate);
  useLayoutEffect(() => {
    sweep.update(angleRad);
    sweepCaps.update(angleRad);
    invalidate();
  }, [sweep, sweepCaps, angleRad, invalidate]);

  const Material = lightweight ? 'meshLambertMaterial' : 'meshPhysicalMaterial';
  const transparent = opacity < 0.99;

  useEffect(() => {
    const mat = solidMaterialRef.current;
    if (mat) {
      mat.needsUpdate = true;
    }
  }, [transparent]);

  return (
    <group>
      {solid && (
        <mesh geometry={solid} renderOrder={2}>
          <Material
            ref={solidMaterialRef}
            color={COLORS.solid}
            {...(lightweight ? { forceSinglePass: true } : { roughness: 0.3, metalness: 0.1, clearcoat: 0.3 })}
            opacity={opacity}
            transparent={transparent}
            depthWrite={!transparent}
            wireframe={wireframe}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
      {showCaps && (
        <mesh geometry={caps} renderOrder={2}>
          <meshStandardMaterial
            forceSinglePass
            color={COLORS.cap}
            roughness={0.45}
            opacity={Math.min(1, opacity + 0.1)}
            transparent
            depthWrite={false}
            wireframe={wireframe}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
});

/** Elemento diferencial sincronizado con el rectángulo del plano 2D. */
const DifferentialElement = memo(function DifferentialElement({
  f,
  g,
  xc,
  xSample = xc,
  dx,
  axis,
  axisOffset,
  angleRad,
  radialExpand = 0.004,
  thetaSegments = LOD_HIGH.elementThetaSegments,
}) {

  const geometry = useDisposableGeometry(
    useMemo(
      () =>
        createElementGeometry({
          f,
          g,
          xc,
          xSample,
          dx,
          axis,
          axisOffset,
          angle: angleRad,
          thetaSegments,
          radialExpand,
        }),
      [f, g, xc, xSample, dx, axis, axisOffset, angleRad, thetaSegments, radialExpand]
    )
  );

  return geometry ? (
    <mesh geometry={geometry} renderOrder={3}>
      <meshStandardMaterial
        forceSinglePass
        color={COLORS.element}
        emissive="#f59e0b"
        emissiveIntensity={0.5}
        roughness={0.25}
        opacity={0.94}
        transparent
        polygonOffset
        polygonOffsetFactor={-2}
        polygonOffsetUnits={-2}
        side={THREE.DoubleSide}
      />
    </mesh>
  ) : null;
});

/** Eje de revolución (línea brillante). */
const AxisLine = memo(function AxisLine({ axis, axisOffset, bounds }) {
  const points = useMemo(() => {
    const { center, size } = bounds;
    const pad = Math.max(...size) * 0.25;

    return axis === 'x'
      ? [
          [center[0] - size[0] / 2 - pad, axisOffset, 0],
          [center[0] + size[0] / 2 + pad, axisOffset, 0],
        ]
      : [
          [axisOffset, center[1] - size[1] / 2 - pad, 0],
          [axisOffset, center[1] + size[1] / 2 + pad, 0],
        ];
  }, [axis, axisOffset, bounds]);

  return <Line points={points} color={COLORS.axis} lineWidth={2.5} />;
});

/**
 * Sincronización dinámica del tamaño del WebGLRenderer, aspecto y FOV de la cámara
 * ante rotaciones de pantalla móvil (portrait <-> landscape) y cambios de visualViewport.
 */
const CanvasViewportSync = memo(function CanvasViewportSync({
  isMobile,
  isPortrait,
  canRender,
}) {
  const getThree = useThree((state) => state.get);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const { camera } = getThree();
    const nextFov = isMobile && isPortrait ? 52 : 45;
    if (camera && camera.fov !== nextFov) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
      if (canRender) invalidate();
    }
  }, [getThree, isMobile, isPortrait, canRender, invalidate]);

  return null;
});

/**
 * Persistencia y transición suave de la cámara 3D sin bucles useFrame en reposo.
 */
const CameraRig = memo(function CameraRig({
  controlsRef,
  cameraStateRef,
  cameraResetNonce = 0,
  canRender,
  smoothResetFnRef,
  cancelResetFnRef,
  isRestoringRef,
}) {
  const getThree = useThree((state) => state.get);
  const invalidate = useThree((state) => state.invalidate);
  const canRenderRef = useRef(canRender);
  const resetRafRef = useRef(0);
  const prevResetNonceRef = useRef(cameraResetNonce);

  const syncCameraToRef = useCallback(
    (controls) => {
      if (!cameraStateRef) return;
      const { camera } = getThree();
      if (!camera) return;
      const targetVec = controls?.target;
      cameraStateRef.current = {
        position: [camera.position.x, camera.position.y, camera.position.z],
        target: targetVec
          ? [targetVec.x, targetVec.y, targetVec.z]
          : [...DEFAULT_CAMERA_TARGET],
        zoom: camera.zoom,
      };
    },
    [getThree, cameraStateRef]
  );

  const cancelSmoothReset = useCallback(() => {
    if (resetRafRef.current) {
      cancelAnimationFrame(resetRafRef.current);
      resetRafRef.current = 0;
    }
  }, []);

  useEffect(() => {
    canRenderRef.current = canRender;
    if (!canRender) {
      cancelSmoothReset();
    }
  }, [canRender, cancelSmoothReset]);

  useLayoutEffect(() => {
    const { camera } = getThree();
    const controls = controlsRef.current;
    const saved = cameraStateRef?.current;

    if (camera) {
      isRestoringRef.current = true;
      if (saved) {
        const [px, py, pz] = saved.position ?? DEFAULT_CAMERA_POSITION;
        const [tx, ty, tz] = saved.target ?? DEFAULT_CAMERA_TARGET;
        const zoom =
          Number.isFinite(saved.zoom) && saved.zoom > 0 ? saved.zoom : DEFAULT_CAMERA_ZOOM;

        camera.position.set(px, py, pz);
        camera.zoom = zoom;
        camera.updateProjectionMatrix();

        if (controls) {
          const prevDamping = controls.enableDamping;
          controls.enableDamping = false;
          controls.target.set(tx, ty, tz);
          controls.update();
          controls.enableDamping = prevDamping;
        }
      } else if (controls) {
        controls.update();
      }
      isRestoringRef.current = false;
    }

    if (canRenderRef.current) {
      invalidate();
    }

    return () => {
      cancelSmoothReset();
      syncCameraToRef(controls);
    };
  }, [getThree, controlsRef, cameraStateRef, invalidate, syncCameraToRef, cancelSmoothReset, isRestoringRef]);

  const startSmoothReset = useCallback(() => {
    cancelSmoothReset();

    const { camera } = getThree();
    if (!camera) return;

    const controls = controlsRef.current;
    const endPos = new THREE.Vector3(...DEFAULT_CAMERA_POSITION);
    const endTarget = new THREE.Vector3(...DEFAULT_CAMERA_TARGET);
    const endZoom = DEFAULT_CAMERA_ZOOM;

    const startPos = camera.position.clone();
    const startTarget = controls
      ? controls.target.clone()
      : new THREE.Vector3(...DEFAULT_CAMERA_TARGET);
    const startZoom = camera.zoom;

    const applySnap = () => {
      const liveControls = controlsRef.current ?? controls;
      isRestoringRef.current = true;
      camera.position.copy(endPos);
      camera.zoom = endZoom;
      camera.updateProjectionMatrix();
      if (liveControls) {
        const prevDamping = liveControls.enableDamping;
        liveControls.enableDamping = false;
        liveControls.target.copy(endTarget);
        liveControls.update();
        liveControls.enableDamping = prevDamping;
      }
      isRestoringRef.current = false;
      syncCameraToRef(liveControls);
      if (canRenderRef.current) {
        invalidate();
      }
    };

    const posDist = startPos.distanceTo(endPos);
    const targetDist = startTarget.distanceTo(endTarget);
    const zoomDiff = Math.abs(startZoom - endZoom);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !canRenderRef.current || (posDist < 1e-3 && targetDist < 1e-3 && zoomDiff < 1e-3)) {
      applySnap();
      return;
    }

    const durationMs = 380;
    const startTime = performance.now();

    const step = (now) => {
      if (!canRenderRef.current) {
        resetRafRef.current = 0;
        applySnap();
        return;
      }

      const t = Math.min(1, (now - startTime) / durationMs);
      const ease = 1 - Math.pow(1 - t, 3);
      const liveControls = controlsRef.current ?? controls;

      isRestoringRef.current = true;
      camera.position.lerpVectors(startPos, endPos, ease);
      camera.zoom = THREE.MathUtils.lerp(startZoom, endZoom, ease);
      camera.updateProjectionMatrix();

      if (liveControls) {
        const prevDamping = liveControls.enableDamping;
        liveControls.enableDamping = false;
        liveControls.target.lerpVectors(startTarget, endTarget, ease);
        liveControls.update();
        liveControls.enableDamping = prevDamping;
      }
      isRestoringRef.current = false;

      syncCameraToRef(liveControls);
      invalidate();

      if (t < 1) {
        resetRafRef.current = requestAnimationFrame(step);
      } else {
        resetRafRef.current = 0;
      }
    };

    resetRafRef.current = requestAnimationFrame(step);
  }, [getThree, controlsRef, invalidate, syncCameraToRef, cancelSmoothReset, isRestoringRef]);

  useEffect(() => {
    if (smoothResetFnRef) smoothResetFnRef.current = startSmoothReset;
    if (cancelResetFnRef) cancelResetFnRef.current = cancelSmoothReset;
    return () => {
      if (smoothResetFnRef) smoothResetFnRef.current = null;
      if (cancelResetFnRef) cancelResetFnRef.current = null;
    };
  }, [smoothResetFnRef, cancelResetFnRef, startSmoothReset, cancelSmoothReset]);

  useEffect(() => {
    if (cameraResetNonce !== prevResetNonceRef.current) {
      prevResetNonceRef.current = cameraResetNonce;
      startSmoothReset();
    }
  }, [cameraResetNonce, startSmoothReset]);

  return null;
});

const Scene = memo(function Scene({
  f,
  g,
  a = 0,
  b = 4,
  axis = 'x',
  axisOffset = 0,
  angleDeg = 360,
  slicesCount = 10,
  element = DEFAULT_ELEMENT_3D,
  showElement = true,
  showRiemann = false,
  riemannMode = 'left',
  riemannSlices,
  sampleMode,
  wireframe = false,
  opacity = 0.55,
  canRender = true,
  lodTier = 'high',
}) {
  const invalidate = useThree((state) => state.invalidate);
  const resolvedMode = sampleMode ?? riemannMode ?? 'left';
  const safeElement = element ?? DEFAULT_ELEMENT_3D;
  const angleRad = (angleDeg * Math.PI) / 180;
  const lod =
    lodTier === 'draft' ? LOD_DRAFT : lodTier === 'mobile' ? LOD_MOBILE : LOD_HIGH;
  const bounds = useMemo(
    () => computeSolidBounds({ f, g, a, b, axis, axisOffset }),
    [f, g, a, b, axis, axisOffset]
  );

  useEffect(() => {
    if (!canRender) return;
    invalidate();
  }, [
    canRender,
    invalidate,
    f,
    g,
    a,
    b,
    axis,
    axisOffset,
    angleRad,
    slicesCount,
    safeElement.xc,
    safeElement.xSample,
    safeElement.dx,
    safeElement.index,
    showElement,
    showRiemann,
    resolvedMode,
    wireframe,
    opacity,
    lodTier,
  ]);

  const { scale, position, floorY } = useMemo(() => {
    const extent = Math.max(...bounds.size, 1e-3);
    const sc = Math.min(20, Math.max(0.02, 5 / extent));
    const pos = bounds.center.map((c) => -c * sc);
    const flY = -(bounds.size[1] / 2) * sc - 0.02;
    return { scale: sc, position: pos, floorY: flY };
  }, [bounds]);

  return (
    <>
      <ambientLight intensity={1.1} />
      <directionalLight position={[10, 15, 10]} intensity={1.3} />
      {lodTier === 'high' && <>
        <directionalLight position={[-10, -10, -5]} intensity={0.45} color="#93c5fd" />
        <pointLight position={[0, 8, 0]} intensity={0.5} />
      </>}

      <Grid
        position={[0, floorY, 0]}
        args={[20, 20]}
        cellSize={0.5}
        cellThickness={0.6}
        cellColor="#cbd5e1"
        sectionSize={2}
        sectionThickness={1.2}
        sectionColor="#94a3b8"
        fadeDistance={25}
        fadeStrength={1}
      />

      <group position={position} scale={scale}>
        {!showRiemann && (
          <RevolutionSolid
            f={f}
            g={g}
            a={a}
            b={b}
            axis={axis}
            axisOffset={axisOffset}
            angleRad={angleRad}
            wireframe={wireframe}
            opacity={opacity}
            lightweight={lodTier !== 'high'}
            xSegments={lod.solidXSegments}
            thetaSegments={lod.solidThetaSegments}
            capsXSegments={lod.capsXSegments}
          />
        )}

        {showRiemann && (
          <InstancedSlices
            slices={riemannSlices}
            axis={axis}
            axisOffset={axisOffset}
            angleRad={angleRad}
            selectedIndex={showElement ? safeElement.index : undefined}
            wireframe={wireframe}
            thetaSegments={lod.slicesThetaSegments}
          />
        )}

        {showElement && (
          <DifferentialElement
            f={f}
            g={g}
            xc={safeElement.xc}
            xSample={safeElement.xSample ?? safeElement.xc}
            dx={safeElement.dx}
            axis={axis}
            axisOffset={axisOffset}
            angleRad={angleRad}
            radialExpand={showRiemann ? 0.005 : 0.002}
            thetaSegments={lod.elementThetaSegments}
          />
        )}

        <AxisLine axis={axis} axisOffset={axisOffset} bounds={bounds} />
      </group>
    </>
  );
});

const Canvas3D = memo(function Canvas3D({
  f,
  g,
  a = 0,
  b = 4,
  axis = 'x',
  axisOffset = 0,
  angleDeg = 360,
  setAngleDeg,
  setIsPlaying,
  isPlaying = false,
  slicesCount = 10,
  element = DEFAULT_ELEMENT_3D,
  showElement = true,
  showRiemann = false,
  riemannMode = 'left',
  riemannSlices,
  sampleMode,
  wireframe = false,
  opacity = 0.55,
  cameraStateRef,
  cameraResetNonce = 0,
  isVisible = true,
  isDraftLod = false,
}) {
  const controlsRef = useRef(null);
  const r3fRef = useRef(null);
  const smoothResetFnRef = useRef(null);
  const cancelResetFnRef = useRef(null);
  const isRestoringRef = useRef(false);
  const [isTouchingCanvas, setIsTouchingCanvas] = useState(false);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  const [isDocVisible, setIsDocVisible] = useState(() =>
    typeof document === 'undefined' ? true : !document.hidden
  );

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const handleVisibilityChange = () => {
      setIsDocVisible(!document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  const { isMobile, isPortrait, dpr: deviceDpr } = useViewportMetrics();
  const [isSoftwareGl, setIsSoftwareGl] = useState(false);

  // Pixel ratio dinámico:
  // - Software WebGL o durante arrastre táctil activo en móvil -> 1 para sostener 60 FPS
  // - Móvil en reposo -> máx 1.5 (evita sobrecarga 3x Retina)
  // - Escritorio en reposo -> máx 2.0
  const maxDpr = useMemo(() => {
    if (isSoftwareGl) return 1;
    if (isMobile) {
      return isTouchingCanvas || isPlaying ? 1 : Math.max(1, Math.min(deviceDpr, 1.5));
    }
    return Math.max(1, Math.min(deviceDpr, 2));
  }, [isSoftwareGl, isMobile, isTouchingCanvas, isPlaying, deviceDpr]);



  const glConfig = useMemo(
    () => ({
      powerPreference: isMobile ? 'low-power' : 'high-performance',
      antialias: !isMobile,
      alpha: true,
      preserveDrawingBuffer: false,
    }),
    [isMobile]
  );

  const canRender = Boolean(isVisible && isDocVisible && !contextLost);
  const canRenderRef = useRef(canRender);

  // Selección inteligente de LOD: draft durante arrastres/animaciones, mobile en smartphones, high en desktop
  const lodTier = useMemo(() => {
    if (isDraftLod || isPlaying || isScrubbing) return 'draft';
    if (isSoftwareGl) return 'draft';
    if (isMobile) return 'mobile';
    return 'high';
  }, [isDraftLod, isPlaying, isScrubbing, isMobile, isSoftwareGl]);

  useEffect(() => {
    canRenderRef.current = canRender;
    if (canRender) {
      r3fRef.current?.invalidate?.();
    }
  }, [canRender]);

  const safeElement = element ?? DEFAULT_ELEMENT_3D;
  const elementLabel = axis === 'x' ? 'Arandela dx' : 'Capa cilíndrica dx';

  const handleExportPng = useCallback(() => {
    const ctx = r3fRef.current;
    if (!ctx || ctx.gl.getContext().isContextLost()) return;
    const { gl, scene, camera } = ctx;
    gl.render(scene, camera);

    const src = gl.domElement;
    const out = document.createElement('canvas');
    out.width = src.width;
    out.height = src.height;
    const c2d = out.getContext('2d');
    c2d.fillStyle = '#f8fafc';
    c2d.fillRect(0, 0, out.width, out.height);
    c2d.drawImage(src, 0, 0);

    const dataUrl = out.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `solido-revolucion-3d-${Date.now()}.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, []);

  const handleResetCamera = useCallback(() => {
    smoothResetFnRef.current?.();
  }, []);

  const handleControlsStart = useCallback(() => {
    cancelResetFnRef.current?.();
    setIsTouchingCanvas(true);
  }, []);

  const handleControlsEnd = useCallback(() => {
    setIsTouchingCanvas(false);
    if (canRenderRef.current) {
      r3fRef.current?.invalidate?.();
    }
  }, []);

  const handleControlsChange = useCallback(() => {
    if (isRestoringRef.current) return;

    const ctx = r3fRef.current;
    const controls = controlsRef.current;
    if (cameraStateRef && ctx?.camera) {
      const cam = ctx.camera;
      const target = controls?.target;
      cameraStateRef.current = {
        position: [cam.position.x, cam.position.y, cam.position.z],
        target: target
          ? [target.x, target.y, target.z]
          : [...DEFAULT_CAMERA_TARGET],
        zoom: cam.zoom,
      };
    }

    if (canRenderRef.current) {
      ctx?.invalidate?.();
    }
  }, [cameraStateRef]);

  const contextCleanupRef = useRef(null);

  const handleCreated = useCallback((state) => {
    r3fRef.current = state;
    setIsSoftwareGl(detectSoftwareWebGL(state.gl.getContext()));
    state.gl.setClearColor(0x000000, 0);

    const dom = state.gl.domElement;
    if (dom) {
      dom.style.touchAction = 'none';
      const onLost = (e) => {
        e.preventDefault();
        setContextLost(true);
      };
      const onRestored = () => {
        setContextLost(false);
        state.invalidate();
      };
      const blockGesture = event => event.preventDefault();
      const gestures = ['gesturestart', 'gesturechange', 'gestureend'];
      for (const name of gestures) dom.addEventListener(name, blockGesture, { passive: false });
      dom.addEventListener('webglcontextlost', onLost, false);
      dom.addEventListener('webglcontextrestored', onRestored, false);
      contextCleanupRef.current = () => {
        for (const name of gestures) dom.removeEventListener(name, blockGesture);
        dom.removeEventListener('webglcontextlost', onLost, false);
        dom.removeEventListener('webglcontextrestored', onRestored, false);
      };
    }

    if (canRenderRef.current) {
      state.invalidate();
    }
  }, []);

  useEffect(() => {
    return () => {
      contextCleanupRef.current?.();
    };
  }, []);

  return (
    <div
      className={`${GLASS} relative flex w-full h-full min-h-0 flex-col overflow-hidden select-none overscroll-contain`}
    >
      <header className="z-10 flex shrink-0 flex-wrap items-center gap-x-2 gap-y-1 border-b border-slate-200/80 bg-white/95 px-2.5 py-1.5">
        <span className="text-[10px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-200 shadow-sm flex items-center gap-1.5">
          <Rotate3D className="w-3.5 h-3.5 text-blue-600" /> Visor WebGL 3D
        </span>
        <div className="flex min-w-0 flex-1 basis-36 items-center gap-2">
          <button type="button"
            aria-label={isPlaying ? 'Pausar giro angular' : 'Reproducir giro angular'}
            title={isPlaying ? 'Pausar giro angular' : 'Reproducir giro angular'}
            onClick={() => {
              if (!isPlaying && angleDeg >= 360) setAngleDeg(0);
              setIsPlaying(!isPlaying);
            }}
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg bg-amber-400 text-slate-900 hover:bg-amber-300 focus-visible:ring-2 focus-visible:ring-blue-500 md:size-8">
            {isPlaying ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          </button>
          <input aria-label="Ángulo de revolución" type="range" min="0" max="360" step="1"
            value={angleDeg} className="w-full min-w-0 cursor-pointer accent-blue-600"
            onPointerDown={() => setIsScrubbing(true)}
            onPointerUp={() => setIsScrubbing(false)}
            onPointerCancel={() => setIsScrubbing(false)}
            onLostPointerCapture={() => setIsScrubbing(false)}
            onBlur={() => setIsScrubbing(false)}
            onChange={(event) => {
              setIsPlaying(false);
              setAngleDeg(event.currentTarget.valueAsNumber);
            }} />
          <output className="w-9 shrink-0 text-right text-xs font-semibold tabular-nums text-blue-800">
            {Math.round(angleDeg)}°
          </output>
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={handleExportPng}
          aria-label="Exportar captura PNG"
          className="sim-uiverse-btn sim-uiverse-btn--amber min-h-[44px] min-w-[44px] md:min-h-[34px] md:min-w-0 px-3 md:px-2.5 py-2 md:py-1.5 text-xs font-bold flex items-center justify-center gap-1.5"
          title="Exportar captura limpia del visor 3D en formato PNG"
        >
          <Camera className="w-4 h-4 md:w-3.5 md:h-3.5" />
          <span className="text-[11px] hidden sm:inline">Exportar PNG</span>
        </button>
        <button
          type="button"
          onClick={handleResetCamera}
          aria-label="Restablecer cámara"
          className="sim-uiverse-btn sim-uiverse-btn--light min-h-[44px] min-w-[44px] md:min-h-[34px] md:min-w-0 px-3 md:px-2.5 py-2 md:py-1.5 text-xs flex items-center justify-center gap-1"
          title="Restablecer posición de cámara"
        >
          <Compass className="w-4 h-4 md:w-3.5 md:h-3.5 text-blue-600" />
          <span className="text-[11px] font-medium hidden sm:inline">Centrar</span>
        </button>
        </div>
      </header>

      {/* Legend + Touch gesture hint on mobile */}
      <div className="absolute bottom-2.5 left-2.5 right-2.5 sm:right-auto sm:left-3 z-10 flex flex-wrap items-center justify-between sm:justify-start gap-x-3 gap-y-1 pointer-events-none text-[10px] font-medium text-slate-700 px-2.5 py-1.5 rounded-lg bg-white/90 border border-slate-200/80 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1">
            <i className="inline-block w-2.5 h-2.5 rounded-sm" style={{ background: showRiemann ? COLORS.slice : COLORS.solid }} />
            {showRiemann ? 'Rebanadas de Riemann' : 'Sólido'}
          </span>
          <span className="flex items-center gap-1">
            <i className="inline-block w-2.5 h-0.5" style={{ background: COLORS.axis }} /> Eje
          </span>
          {showElement && (
            <span className="flex items-center gap-1 tabular-nums">
              <i className="inline-block w-2.5 h-2.5 rounded-sm" style={{ background: COLORS.element }} />
              {elementLabel} · x = {Number(safeElement.xSample ?? safeElement.xc ?? 0).toFixed(2)}
            </span>
          )}
        </div>
        <span className="text-[9px] text-slate-500 md:hidden">
          1 dedo: rotar · 2 dedos: zoom/mover
        </span>
      </div>

      {contextLost && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-slate-50/95 p-4 text-center">
          <AlertTriangle className="w-6 h-6 text-amber-500" />
          <p className="text-xs font-semibold text-slate-700">
            El contexto gráfico WebGL se suspendió temporalmente. Restaurando visor 3D...
          </p>
        </div>
      )}

      <div className="relative min-h-0 w-full flex-1">
        <Canvas
          frameloop={canRender ? 'demand' : 'never'}
          dpr={maxDpr}
          camera={DEFAULT_CAMERA_CONFIG}
          gl={glConfig}
          resize={CANVAS_RESIZE_CONFIG}
          style={{ touchAction: 'none' }}
          onCreated={handleCreated}
        >
          <CanvasViewportSync
            isMobile={isMobile}
            isPortrait={isPortrait}
            canRender={canRender}
          />
          <OrbitControls
            ref={controlsRef}
            makeDefault
            enabled={canRender}
            enableDamping={!isSoftwareGl}
            dampingFactor={isMobile ? 0.08 : 0.06}
            enableRotate={true}
            enableZoom={true}
            enablePan={true}
            screenSpacePanning={true}
            touches={TOUCH_CONFIG}
            rotateSpeed={isMobile ? 0.72 : 1}
            zoomSpeed={isMobile ? 0.85 : 1}
            panSpeed={isMobile ? 0.8 : 1}
            minDistance={1.5}
            maxDistance={40}
            onStart={handleControlsStart}
            onEnd={handleControlsEnd}
            onChange={handleControlsChange}
          />
          <CameraRig
            controlsRef={controlsRef}
            cameraStateRef={cameraStateRef}
            cameraResetNonce={cameraResetNonce}
            canRender={canRender}
            smoothResetFnRef={smoothResetFnRef}
            cancelResetFnRef={cancelResetFnRef}
            isRestoringRef={isRestoringRef}
          />
          <Scene
            f={f}
            g={g}
            a={a}
            b={b}
            axis={axis}
            axisOffset={axisOffset}
            angleDeg={angleDeg}
            slicesCount={slicesCount}
            element={safeElement}
            showElement={showElement}
            showRiemann={showRiemann}
            riemannMode={riemannMode}
            riemannSlices={riemannSlices}
            sampleMode={sampleMode}
            wireframe={wireframe}
            opacity={opacity}
            canRender={canRender}
            lodTier={lodTier}
          />
        </Canvas>
      </div>
    </div>
  );
});

export default Canvas3D;

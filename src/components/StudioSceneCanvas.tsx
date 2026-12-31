import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CAMERA_PRESETS, LightingMode, StationId } from '../data/studioData';
import { buildStudioDiorama, InteractiveTargetMeta } from '../scene/buildStudioDiorama';

interface StudioSceneCanvasProps {
  activeStation: StationId;
  lightingMode: LightingMode;
  showLabels: boolean;
  resetSignal: number;
  flashSignal: number;
  onSelectStation: (stationId: StationId, portfolioItemId?: string) => void;
}

interface HoverTooltipState {
  visible: boolean;
  x: number;
  y: number;
  label: string;
  hint: string;
}

const SPATIAL_STATION_KEYS: Array<Exclude<StationId, 'overview'>> = [
  'gallery-wall',
  'studio-set',
  'editing-desk',
  'about-corner',
];

const SPATIAL_STATION_META: Record<
  Exclude<StationId, 'overview'>,
  { index: string; label: string; sub: string }
> = {
  'gallery-wall': { index: '01', label: 'Gallery Wall', sub: 'Portfolio Prints' },
  'studio-set': { index: '02', label: 'Portrait Set', sub: 'Book a Session' },
  'editing-desk': { index: '03', label: 'Editing Desk', sub: 'Packages & Rates' },
  'about-corner': { index: '04', label: 'Atelier Corner', sub: 'About & Bookings' },
};

// Reusable scratch math objects (zero allocations inside render ticks)
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _dayBg = new THREE.Color('#E8E1D4');
const _nightBg = new THREE.Color('#10171C');
const _bgScratch = new THREE.Color();
const _dayKeyColor = new THREE.Color('#FFE6C2');
const _nightKeyColor = new THREE.Color('#7FA8D9');
const _dayHemiSky = new THREE.Color('#CFE4F8');
const _nightHemiSky = new THREE.Color('#273D57');
const _dayHemiGround = new THREE.Color('#876C52');
const _nightHemiGround = new THREE.Color('#2B2017');
const _dayWindowColor = new THREE.Color('#FFF3D4');
const _nightWindowColor = new THREE.Color('#1D3146');
const _dayWindowEmissive = new THREE.Color('#FFDF9E');
const _nightWindowEmissive = new THREE.Color('#223E59');

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function StudioSceneCanvas({
  activeStation,
  lightingMode,
  showLabels,
  resetSignal,
  flashSignal,
  onSelectStation,
}: StudioSceneCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onSelectRef = useRef(onSelectStation);
  onSelectRef.current = onSelectStation;

  const showLabelsRef = useRef(showLabels);
  showLabelsRef.current = showLabels;

  const pinRefs = useRef<
    Partial<Record<Exclude<StationId, 'overview'>, HTMLButtonElement | null>>
  >({});

  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [tooltip, setTooltip] = useState<HoverTooltipState>({
    visible: false,
    x: 0,
    y: 0,
    label: '',
    hint: '',
  });

  // Imperative bridge so React prop updates never tear down the WebGLRenderer
  const controllerRef = useRef<{
    flyTo: (stationId: StationId) => void;
    setLighting: (mode: LightingMode) => void;
    triggerFlash: () => void;
    syncPins: () => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initWidth = container.clientWidth || window.innerWidth;
    const initHeight = container.clientHeight || window.innerHeight;
    renderer.setSize(initWidth, initHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = _dayBg.clone();
    scene.fog = new THREE.FogExp2(_dayBg.getHex(), 0.022);

    // Mandatory procedural RoomEnvironment for PBR brass, glass, and teak reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    const getResponsiveFov = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      return aspect < 0.85 ? 46 : aspect < 1.15 ? 39 : 34;
    };

    const camera = new THREE.PerspectiveCamera(
      getResponsiveFov(initWidth, initHeight),
      initWidth / initHeight,
      0.1,
      100,
    );
    const overview = CAMERA_PRESETS.overview;
    camera.position.set(...overview.position);
    camera.lookAt(...overview.target);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...overview.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 4.2;
    controls.maxDistance = 17.5;
    controls.minPolarAngle = 0.32;
    controls.maxPolarAngle = Math.PI / 2 - 0.08;
    controls.minAzimuthAngle = -Math.PI * 0.12;
    controls.maxAzimuthAngle = Math.PI * 0.62;
    controls.update();

    // State driven smoothly inside on-demand animation loop
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastTimestamp = performance.now();

    let isFlying = false;
    _targetPos.set(...overview.position);
    _targetLook.set(...overview.target);

    let targetNightMix = lightingMode === 'night' ? 1 : 0;
    let currentNightMix = targetNightMix;
    let flashEnergy = 0;
    let hoveredStation: Exclude<StationId, 'overview'> | null = null;

    // On-demand render scheduler with afterDraw fence sync on software WebGL
    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    let diorama: ReturnType<typeof buildStudioDiorama>;

    function applyLightingMix(t: number, strobe: number) {
      const { lightingRefs } = diorama;
      _bgScratch.copy(_dayBg).lerp(_nightBg, t);
      (scene.background as THREE.Color).copy(_bgScratch);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(_bgScratch);
      }

      // Scale IBL environment intensity so Studio Night feels authentically moody & warm
      scene.environmentIntensity = THREE.MathUtils.lerp(0.85, 0.22, t);

      lightingRefs.keyLight.color.copy(_dayKeyColor).lerp(_nightKeyColor, t);
      lightingRefs.keyLight.intensity = THREE.MathUtils.lerp(2.1, 0.26, t);

      lightingRefs.hemiLight.color.copy(_dayHemiSky).lerp(_nightHemiSky, t);
      lightingRefs.hemiLight.groundColor.copy(_dayHemiGround).lerp(_nightHemiGround, t);
      lightingRefs.hemiLight.intensity = THREE.MathUtils.lerp(0.92, 0.3, t);

      lightingRefs.rimLight.intensity = THREE.MathUtils.lerp(0.62, 0.72, t);
      lightingRefs.lampPointLight.intensity = THREE.MathUtils.lerp(0.35, 5.2, t);
      lightingRefs.softboxPointLight.intensity = THREE.MathUtils.lerp(0.25, 3.4, t);
      lightingRefs.galleryWashLight.intensity = THREE.MathUtils.lerp(0.2, 2.8, t);

      lightingRefs.windowGlowMat.color.copy(_dayWindowColor).lerp(_nightWindowColor, t);
      lightingRefs.windowGlowMat.emissive.copy(_dayWindowEmissive).lerp(_nightWindowEmissive, t);
      lightingRefs.windowGlowMat.emissiveIntensity = THREE.MathUtils.lerp(1.25, 0.28, t);

      lightingRefs.lampBulbMat.emissiveIntensity = THREE.MathUtils.lerp(0.55, 3.2, t);
      lightingRefs.sunbeamMat.opacity = THREE.MathUtils.lerp(0.52, 0.0, t);
      diorama.dustMotesMat.opacity = THREE.MathUtils.lerp(0.55, 0.0, t);
      lightingRefs.monitorMat.emissiveIntensity = THREE.MathUtils.lerp(0.45, 1.15, t);

      const sbEmissive = THREE.MathUtils.lerp(0.35, 2.8, t) + strobe * 4.5;
      for (const mat of lightingRefs.softboxEmissives) {
        mat.emissiveIntensity = sbEmissive;
      }
      lightingRefs.strobeLight.intensity = strobe * 6.5;
      renderer.toneMappingExposure = THREE.MathUtils.lerp(1.06, 1.0, t);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        const dt = Math.min((now - lastTimestamp) / 1000, 0.08);
        lastTimestamp = now;
        renderDirty = false;

        let needsMoreFrames = false;

        // 1. Smooth scripted camera glide (cancelled immediately on manual orbit)
        if (isFlying) {
          const factor = isSoftwareGl ? 0.35 : 1 - Math.exp(-5.5 * dt);
          camera.position.lerp(_targetPos, factor);
          controls.target.lerp(_targetLook, factor);
          if (
            camera.position.distanceTo(_targetPos) < 0.03 &&
            controls.target.distanceTo(_targetLook) < 0.03
          ) {
            camera.position.copy(_targetPos);
            controls.target.copy(_targetLook);
            isFlying = false;
          } else {
            needsMoreFrames = true;
          }
        }

        // 2. Smooth Daylight <-> Studio Night transition
        if (Math.abs(currentNightMix - targetNightMix) > 0.004) {
          const step = isSoftwareGl ? 0.65 : 1 - Math.exp(-6.0 * dt);
          currentNightMix = THREE.MathUtils.lerp(currentNightMix, targetNightMix, step);
          if (Math.abs(currentNightMix - targetNightMix) <= 0.008) {
            currentNightMix = targetNightMix;
          } else {
            needsMoreFrames = true;
          }
        }

        // 3. Strobe flash decay
        if (flashEnergy > 0.01) {
          flashEnergy = Math.max(0, flashEnergy - dt * 3.8);
          if (flashEnergy > 0.01) needsMoreFrames = true;
        }

        // 4. Subtle tactile hover elevation on hovered 3D station
        for (const key of Object.keys(diorama.stationGroups) as Array<
          Exclude<StationId, 'overview'>
        >) {
          const group = diorama.stationGroups[key];
          const desiredY =
            diorama.stationBaseY[key] + (hoveredStation === key ? 0.045 : 0);
          if (Math.abs(group.position.y - desiredY) > 0.002) {
            group.position.y = THREE.MathUtils.lerp(
              group.position.y,
              desiredY,
              isSoftwareGl ? 0.5 : 1 - Math.exp(-12 * dt),
            );
            needsMoreFrames = true;
          } else {
            group.position.y = desiredY;
          }
        }

        // 5. Tactile golden floor hover highlight ring beneath hovered 3D station
        const ringAlphaTarget = hoveredStation ? 0.56 : 0;
        const ringLerp = isSoftwareGl ? 0.55 : 1 - Math.exp(-12 * dt);
        if (hoveredStation) {
          const anchor = diorama.stationAnchors[hoveredStation];
          if (diorama.hoverRingMat.opacity < 0.03) {
            diorama.hoverRing.position.copy(anchor.ringCenter);
            diorama.hoverRing.scale.setScalar(anchor.ringRadius);
          } else {
            diorama.hoverRing.position.lerp(anchor.ringCenter, ringLerp);
            const nextScale = THREE.MathUtils.lerp(
              diorama.hoverRing.scale.x,
              anchor.ringRadius,
              ringLerp,
            );
            diorama.hoverRing.scale.setScalar(nextScale);
          }
        }
        if (Math.abs(diorama.hoverRingMat.opacity - ringAlphaTarget) > 0.008) {
          diorama.hoverRingMat.opacity = THREE.MathUtils.lerp(
            diorama.hoverRingMat.opacity,
            ringAlphaTarget,
            ringLerp,
          );
          needsMoreFrames = true;
        } else {
          diorama.hoverRingMat.opacity = ringAlphaTarget;
        }
        diorama.hoverRing.visible = diorama.hoverRingMat.opacity > 0.01;

        applyLightingMix(currentNightMix, flashEnergy);
        controls.update();
        renderer.render(scene, camera);

        // 6. Zero-allocation DOM projection for optional 3D spatial station pins
        if (showLabelsRef.current) {
          const width = container?.clientWidth || window.innerWidth;
          const height = container?.clientHeight || window.innerHeight;
          for (const key of SPATIAL_STATION_KEYS) {
            const el = pinRefs.current[key];
            if (!el) continue;
            const anchor = diorama.stationAnchors[key];
            _projVec.copy(anchor.position).project(camera);
            const inFront = _projVec.z >= -1 && _projVec.z <= 1;
            if (!inFront) {
              el.style.opacity = '0';
              el.style.pointerEvents = 'none';
              continue;
            }
            const sx = (_projVec.x * 0.5 + 0.5) * width;
            const sy = (-_projVec.y * 0.5 + 0.5) * height;
            const clampedX = Math.max(78, Math.min(width - 78, sx));
            const clampedY = Math.max(82, Math.min(height - 108, sy));
            el.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, -100%)`;
            el.style.opacity = '1';
            el.style.pointerEvents = 'auto';
          }
        }

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsMoreFrames) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    diorama = buildStudioDiorama(renderer, isSoftwareGl, () => {
      requestRender();
    });
    scene.add(diorama.root);

    applyLightingMix(currentNightMix, 0);
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Cancel camera glide if user grabs OrbitControls manually
    const onControlStart = () => {
      isFlying = false;
    };
    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    // Raycasting for tactile hover & click selection (only against tiny interactables list)
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerDownX = 0;
    let pointerDownY = 0;
    let lastHoverCheck = 0;

    const getHitMeta = (clientX: number, clientY: number): InteractiveTargetMeta | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(diorama.interactables, false);
      if (hits.length === 0) return null;
      const meta = hits[0].object.userData as InteractiveTargetMeta | undefined;
      return meta?.stationId ? meta : null;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 45) return;
      lastHoverCheck = now;

      const meta = getHitMeta(e.clientX, e.clientY);
      if (meta && meta.stationId !== 'overview') {
        renderer.domElement.style.cursor = 'pointer';
        if (hoveredStation !== meta.stationId) {
          hoveredStation = meta.stationId;
          requestRender();
        }
        setTooltip({
          visible: true,
          x: e.clientX,
          y: e.clientY,
          label: meta.label,
          hint: meta.actionHint,
        });
      } else {
        renderer.domElement.style.cursor = 'grab';
        if (hoveredStation !== null) {
          hoveredStation = null;
          requestRender();
        }
        setTooltip((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownX;
      const dy = e.clientY - pointerDownY;
      if (Math.hypot(dx, dy) > 6) return; // User orbited camera

      const meta = getHitMeta(e.clientX, e.clientY);
      if (meta && meta.stationId !== 'overview') {
        if (meta.stationId === 'studio-set') {
          flashEnergy = 1.0;
          requestRender();
        }
        onSelectRef.current(meta.stationId, meta.portfolioItemId);
      }
    };

    const onPointerLeave = () => {
      hoveredStation = null;
      setTooltip((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      requestRender();
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const onContextRestored = () => {
      setWebglUnavailable(false);
      requestRender();
    };

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.fov = getResponsiveFov(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };

    const domEl = renderer.domElement;
    domEl.style.cursor = 'grab';
    domEl.addEventListener('pointerdown', onPointerDown);
    domEl.addEventListener('pointermove', onPointerMove);
    domEl.addEventListener('pointerup', onPointerUp);
    domEl.addEventListener('pointerleave', onPointerLeave);
    domEl.addEventListener('webglcontextlost', onContextLost);
    domEl.addEventListener('webglcontextrestored', onContextRestored);
    window.addEventListener('resize', onResize);

    controllerRef.current = {
      flyTo: (stationId: StationId) => {
        const preset = CAMERA_PRESETS[stationId] ?? CAMERA_PRESETS.overview;
        _targetPos.set(...preset.position);
        _targetLook.set(...preset.target);
        isFlying = true;
        lastTimestamp = performance.now();
        requestRender();
      },
      setLighting: (mode: LightingMode) => {
        targetNightMix = mode === 'night' ? 1 : 0;
        lastTimestamp = performance.now();
        requestRender();
      },
      triggerFlash: () => {
        flashEnergy = 1.0;
        lastTimestamp = performance.now();
        requestRender();
      },
      syncPins: () => {
        requestRender();
      },
    };

    // Initial paint
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      controllerRef.current = null;

      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();

      domEl.removeEventListener('pointerdown', onPointerDown);
      domEl.removeEventListener('pointermove', onPointerMove);
      domEl.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('pointerleave', onPointerLeave);
      domEl.removeEventListener('webglcontextlost', onContextLost);
      domEl.removeEventListener('webglcontextrestored', onContextRestored);

      diorama.dispose();
      envRT.dispose();
      renderer.dispose();
      if (domEl.parentElement === container) {
        container.removeChild(domEl);
      }
    };
  }, []);

  // Sync active station camera glide
  useEffect(() => {
    controllerRef.current?.flyTo(activeStation);
  }, [activeStation, resetSignal]);

  // Sync lighting mode crossfade
  useEffect(() => {
    controllerRef.current?.setLighting(lightingMode);
  }, [lightingMode]);

  // Sync interactive studio strobe flash
  useEffect(() => {
    if (flashSignal > 0) {
      controllerRef.current?.triggerFlash();
    }
  }, [flashSignal]);

  // Sync 3D spatial station pins when toggled
  useEffect(() => {
    if (showLabels) {
      controllerRef.current?.syncPins();
    }
  }, [showLabels]);

  return (
    <div
      className="fixed inset-0 w-full h-full select-none"
      data-testid="studio-3d-canvas"
      data-active-station={activeStation}
      data-lighting-mode={lightingMode}
      data-show-labels={showLabels ? 'true' : 'false'}
    >
      {/* Isolated WebGL mount container */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Optional 3D-Projected Spatial Station Pins (zero backdrop-blur, solid architectural tags) */}
      {showLabels && !webglUnavailable && (
        <div
          className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
          aria-label="3D Studio station pins"
        >
          {SPATIAL_STATION_KEYS.map((key) => {
            const meta = SPATIAL_STATION_META[key];
            const isActive = activeStation === key;
            return (
              <button
                key={key}
                ref={(node) => {
                  pinRefs.current[key] = node;
                }}
                type="button"
                onClick={() => onSelectStation(key)}
                style={{ opacity: 0, left: 0, top: 0 }}
                className="pointer-events-none fixed flex flex-col items-center group cursor-pointer focus:outline-none"
              >
                <span
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-md border shadow-md transition-colors ${
                    isActive
                      ? 'bg-[#1B4332] text-[#FAF8F3] border-[#C9963B] dark:bg-[#C9963B] dark:text-[#121614] dark:border-[#F2D59B]'
                      : 'bg-[#F7F4EE]/96 text-[#1E1A16] border-[#2A2622]/18 hover:border-[#1B4332] dark:bg-[#141D23]/96 dark:text-[#F4EFE6] dark:border-white/18 dark:hover:border-[#C9963B]'
                  }`}
                >
                  <span
                    className={`font-mono text-[10px] font-semibold tracking-wider ${
                      isActive
                        ? 'text-[#E7C072] dark:text-[#1B4332]'
                        : 'text-[#1B4332] dark:text-[#D9AA55]'
                    }`}
                  >
                    {meta.index}
                  </span>
                  <span className="flex flex-col items-start leading-tight text-left">
                    <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
                      {meta.label}
                    </span>
                    <span
                      className={`text-[10px] whitespace-nowrap ${
                        isActive
                          ? 'text-[#D6DFD8] dark:text-[#232A24]'
                          : 'text-[#665E54] dark:text-[#A4B0B8]'
                      }`}
                    >
                      {meta.sub}
                    </span>
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="w-px h-3 bg-[#1B4332]/75 dark:bg-[#D4A553]/80"
                />
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full bg-[#1B4332] dark:bg-[#D4A553] border border-[#F7F4EE] dark:border-[#10171C] shadow-sm"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Graceful fallback if WebGL context is unavailable */}
      {webglUnavailable && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#E8E1D4] dark:bg-[#10171C] p-6">
          <div className="max-w-md text-center space-y-3 bg-[#F7F4EE] dark:bg-[#172127] border border-[#2C2824]/12 dark:border-white/12 p-8 rounded-2xl">
            <p className="font-display text-3xl text-[#1D1A16] dark:text-[#F4EFE6]">
              Palmyrah Dreams Studio
            </p>
            <p className="text-sm text-[#575046] dark:text-[#B4BDC4]">
              3D studio preview is paused in this browser. Use the navigation bar above to
              browse our Sri Lanka portfolio, packages, and session booking.
            </p>
          </div>
        </div>
      )}

      {/* Tactile 3D hover tooltip (solid surface, zero backdrop-blur over WebGL) */}
      {tooltip.visible && (
        <div
          className="pointer-events-none fixed z-20 px-3.5 py-2 rounded-lg bg-[#1A1D1B]/95 text-[#F6F2EA] border border-white/12 shadow-lg transition-opacity duration-150"
          style={{
            left: Math.min(tooltip.x + 16, window.innerWidth - 260),
            top: Math.max(tooltip.y - 44, 72),
          }}
        >
          <p className="text-xs font-semibold tracking-tight whitespace-nowrap">
            {tooltip.label}
          </p>
          <p className="text-[11px] text-[#D7CEBE] whitespace-nowrap">{tooltip.hint}</p>
        </div>
      )}
    </div>
  );
}

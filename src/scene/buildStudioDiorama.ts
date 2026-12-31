import * as THREE from 'three';
import { PORTFOLIO_ITEMS, StationId } from '../data/studioData';
import {
  createBrassPlaqueTexture,
  createCaneWeaveTexture,
  createColorCheckerTexture,
  createContactShadowTexture,
  createFloorAoTexture,
  createLimePlasterTextures,
  createMonitorScreenTexture,
  createMoodboardTexture,
  createPalmyrahRugTexture,
  createSunbeamSlatsTexture,
  createTeakWoodTextures,
  createTitaniumFloorTextures,
} from './proceduralTextures';

export interface InteractiveTargetMeta {
  stationId: StationId;
  label: string;
  actionHint: string;
  portfolioItemId?: string;
}

export interface StationAnchorPoint {
  stationId: Exclude<StationId, 'overview'>;
  label: string;
  position: THREE.Vector3;
  ringCenter: THREE.Vector3;
  ringRadius: number;
}

export interface StudioDioramaRig {
  root: THREE.Group;
  interactables: THREE.Object3D[];
  stationGroups: Record<Exclude<StationId, 'overview'>, THREE.Group>;
  stationBaseY: Record<Exclude<StationId, 'overview'>, number>;
  stationAnchors: Record<Exclude<StationId, 'overview'>, StationAnchorPoint>;
  hoverRing: THREE.Mesh;
  hoverRingMat: THREE.MeshBasicMaterial;
  dustMotesMat: THREE.PointsMaterial;
  lightingRefs: {
    keyLight: THREE.DirectionalLight;
    hemiLight: THREE.HemisphereLight;
    rimLight: THREE.DirectionalLight;
    lampPointLight: THREE.PointLight;
    softboxPointLight: THREE.PointLight;
    galleryWashLight: THREE.PointLight;
    softboxEmissives: THREE.MeshStandardMaterial[];
    windowGlowMat: THREE.MeshStandardMaterial;
    lampBulbMat: THREE.MeshStandardMaterial;
    sunbeamMat: THREE.MeshBasicMaterial;
    monitorMat: THREE.MeshStandardMaterial;
    strobeLight: THREE.PointLight;
  };
  dispose: () => void;
}

const _upVec = new THREE.Vector3(0, 1, 0);

function makeCylinderBetween(
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  radiusTop: number,
  radiusBottom: number,
  material: THREE.Material,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
): THREE.Mesh {
  const dir = new THREE.Vector3().subVectors(p2, p1);
  const len = dir.length();
  const geo = trackGeo(new THREE.CylinderGeometry(radiusTop, radiusBottom, len, 10));
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.copy(p1).add(p2).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(_upVec, dir.normalize());
  mesh.castShadow = true;
  return mesh;
}

export function buildStudioDiorama(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean,
  onTextureLoaded: () => void,
): StudioDioramaRig {
  const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  const root = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  // --- Procedural Textures & Micro-Detail Maps ---
  const floorTex = createTitaniumFloorTextures(maxAnisotropy);
  const floorAoTex = createFloorAoTexture();
  const plasterTex = createLimePlasterTextures(maxAnisotropy);
  const teakWarmTex = createTeakWoodTextures(maxAnisotropy, 'warm');
  const teakDarkTex = createTeakWoodTextures(maxAnisotropy, 'dark');
  const caneWeaveTex = createCaneWeaveTexture(maxAnisotropy);
  const moodboardTex = createMoodboardTexture(maxAnisotropy);
  const colorCheckerTex = createColorCheckerTexture(maxAnisotropy);
  const brassPlaqueTex = createBrassPlaqueTexture(maxAnisotropy);
  const rugTex = createPalmyrahRugTexture(maxAnisotropy);
  const monitorTex = createMonitorScreenTexture(maxAnisotropy);
  const contactTex = createContactShadowTexture();
  const sunbeamTex = createSunbeamSlatsTexture();

  [
    floorTex.map,
    floorTex.bumpMap,
    floorAoTex,
    plasterTex.map,
    plasterTex.bumpMap,
    teakWarmTex.map,
    teakWarmTex.bumpMap,
    teakDarkTex.map,
    teakDarkTex.bumpMap,
    caneWeaveTex,
    moodboardTex,
    colorCheckerTex,
    brassPlaqueTex,
    rugTex,
    monitorTex,
    contactTex,
    sunbeamTex,
  ].forEach(trackTex);

  // --- Shared PBR Material Palette ---
  const floorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: floorTex.map,
      bumpMap: floorTex.bumpMap,
      bumpScale: 0.015,
      aoMap: floorAoTex,
      aoMapIntensity: 0.68,
      roughness: 0.42,
      metalness: 0.08,
    }),
  );

  const plasterMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: plasterTex.map,
      bumpMap: plasterTex.bumpMap,
      bumpScale: 0.014,
      roughness: 0.86,
      metalness: 0.02,
    }),
  );

  const cutawayOuterMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd9d1c2,
      roughness: 0.9,
      metalness: 0.0,
    }),
  );

  const basaltMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x262523,
      roughness: 0.82,
      metalness: 0.08,
    }),
  );

  const teakDarkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: teakDarkTex.map,
      bumpMap: teakDarkTex.bumpMap,
      bumpScale: 0.012,
      roughness: 0.56,
      metalness: 0.05,
    }),
  );

  const teakWarmMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: teakWarmTex.map,
      bumpMap: teakWarmTex.bumpMap,
      bumpScale: 0.012,
      roughness: 0.5,
      metalness: 0.06,
    }),
  );

  const brassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xc9963b,
      roughness: 0.22,
      metalness: 0.9,
      clearcoat: 0.3,
      anisotropy: 0.45,
    }),
  );

  const goldReflectorMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe3b856,
      roughness: 0.18,
      metalness: 0.92,
      clearcoat: 0.35,
      side: THREE.DoubleSide,
    }),
  );

  const matteBlackMetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1d2024,
      roughness: 0.46,
      metalness: 0.62,
    }),
  );

  const pelicanCaseMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x272d31,
      roughness: 0.62,
      metalness: 0.14,
    }),
  );

  const brushedSteelMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xc2c7cd,
      roughness: 0.22,
      metalness: 0.88,
      anisotropy: 0.5,
    }),
  );

  const linenCreamMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf4eee2,
      roughness: 0.9,
      metalness: 0.0,
    }),
  );

  const emeraldFabricMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x1d4d3a,
      roughness: 0.84,
      metalness: 0.02,
      sheen: 0.55,
      sheenRoughness: 0.65,
      sheenColor: new THREE.Color(0x5ea382),
    }),
  );

  const terracottaMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x9c553b,
      roughness: 0.8,
      metalness: 0.02,
    }),
  );

  const driedPalmMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd8bd8a,
      roughness: 0.82,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
  );

  const caneRattanMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: caneWeaveTex,
      roughness: 0.78,
      metalness: 0.02,
    }),
  );

  const filmBoxAmberMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe3a835,
      roughness: 0.55,
      metalness: 0.05,
    }),
  );

  const opticalGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x132631,
      roughness: 0.05,
      metalness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      ior: 1.58,
    }),
  );

  const propShadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.34,
    }),
  );

  const addFloorContactShadow = (
    x: number,
    z: number,
    w: number,
    h: number,
    parent: THREE.Object3D = root,
    y = 0.012,
  ) => {
    const disc = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(w, h)), propShadowMat);
    disc.rotation.x = -Math.PI / 2;
    disc.position.set(x, y, z);
    parent.add(disc);
  };

  const softboxEmissives: THREE.MeshStandardMaterial[] = [];

  const registerProxy = (
    boxSize: [number, number, number],
    pos: [number, number, number],
    meta: InteractiveTargetMeta,
    parent: THREE.Object3D = root,
  ) => {
    const proxy = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(boxSize[0], boxSize[1], boxSize[2])),
      trackMat(new THREE.MeshBasicMaterial({ visible: false })),
    );
    proxy.position.set(pos[0], pos[1], pos[2]);
    proxy.userData = meta;
    parent.add(proxy);
    interactables.push(proxy);
    return proxy;
  };

  // =========================================================================
  // 1. ARCHITECTURAL SHELL (Sri Lankan Tropical Modernist Atelier Cutaway)
  // =========================================================================
  const archGroup = new THREE.Group();
  root.add(archGroup);

  // Soft contact shadow disc grounding the entire diorama plinth
  const groundingShadow = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(9.8, 9.8)),
    trackMat(
      new THREE.MeshBasicMaterial({
        map: contactTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.56,
      }),
    ),
  );
  groundingShadow.rotation.x = -Math.PI / 2;
  groundingShadow.position.y = -0.45;
  archGroup.add(groundingShadow);

  // Multi-tiered Geoffrey Bawa Pedestal: Basalt recessed shadow reveal + Oiled Teak fascia + Brass inlay
  const subPlinth = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(6.32, 0.1, 6.32)),
    basaltMat,
  );
  subPlinth.position.set(-0.08, -0.4, -0.08);
  archGroup.add(subPlinth);

  const plinth = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(6.62, 0.34, 6.62)),
    teakDarkMat,
  );
  plinth.position.set(-0.08, -0.19, -0.08);
  plinth.receiveShadow = true;
  archGroup.add(plinth);

  const brassTrim = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(6.66, 0.036, 6.66)),
    brassMat,
  );
  brassTrim.position.set(-0.08, -0.018, -0.08);
  archGroup.add(brassTrim);

  // Engraved Brass Studio Corner Plaque mounted on front-right plinth edge
  const plaquePlate = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.18, 0.2, 0.025)),
    [
      brassMat,
      brassMat,
      brassMat,
      brassMat,
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: brassPlaqueTex,
          roughness: 0.28,
          metalness: 0.78,
        }),
      ),
      brassMat,
    ],
  );
  plaquePlate.position.set(1.95, -0.18, 3.24);
  archGroup.add(plaquePlate);

  // Main Polished Titanium-Cement Floor Slab (top face at y = 0, with uv2 for baked corner AO)
  const floorGeo = trackGeo(new THREE.PlaneGeometry(6.2, 6.2));
  floorGeo.setAttribute('uv2', floorGeo.attributes.uv);
  const floorTop = new THREE.Mesh(floorGeo, floorMat);
  floorTop.rotation.x = -Math.PI / 2;
  floorTop.position.set(0, 0.001, 0);
  floorTop.receiveShadow = true;
  archGroup.add(floorTop);

  // Back Wall (z = -3.22)
  const backWallInner = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(6.32, 3.55, 0.24)),
    [
      cutawayOuterMat,
      cutawayOuterMat,
      teakDarkMat,
      cutawayOuterMat,
      plasterMat,
      cutawayOuterMat,
    ],
  );
  backWallInner.position.set(-0.06, 1.775, -3.22);
  backWallInner.castShadow = true;
  backWallInner.receiveShadow = true;
  archGroup.add(backWallInner);

  // Left Wall with recessed Louvered Jaffna Window cutout
  const leftWallBackPier = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.24, 3.55, 2.55)),
    [plasterMat, cutawayOuterMat, teakDarkMat, cutawayOuterMat, cutawayOuterMat, cutawayOuterMat],
  );
  leftWallBackPier.position.set(-3.22, 1.775, -1.96);
  leftWallBackPier.castShadow = true;
  leftWallBackPier.receiveShadow = true;
  archGroup.add(leftWallBackPier);

  const leftWallFrontPier = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.24, 3.55, 1.75)),
    [plasterMat, cutawayOuterMat, teakDarkMat, cutawayOuterMat, cutawayOuterMat, cutawayOuterMat],
  );
  leftWallFrontPier.position.set(-3.22, 1.775, 2.225);
  leftWallFrontPier.castShadow = true;
  leftWallFrontPier.receiveShadow = true;
  archGroup.add(leftWallFrontPier);

  const leftWallSill = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.24, 0.92, 2.04)),
    [plasterMat, cutawayOuterMat, teakWarmMat, cutawayOuterMat, cutawayOuterMat, cutawayOuterMat],
  );
  leftWallSill.position.set(-3.22, 0.46, 0.33);
  leftWallSill.receiveShadow = true;
  archGroup.add(leftWallSill);

  const leftWallHeader = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.24, 0.72, 2.04)),
    [plasterMat, cutawayOuterMat, teakDarkMat, teakDarkMat, cutawayOuterMat, cutawayOuterMat],
  );
  leftWallHeader.position.set(-3.22, 3.19, 0.33);
  archGroup.add(leftWallHeader);

  // Clean architectural timber coping beam flush along the two cutaway walls
  const backCoping = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.38, 0.08, 0.3)), teakDarkMat);
  backCoping.position.set(-0.06, 3.57, -3.22);
  const leftCoping = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.3, 0.08, 6.38)), teakDarkMat);
  leftCoping.position.set(-3.22, 3.57, -0.06);
  archGroup.add(backCoping, leftCoping);

  // Jaffna Teak Louvered Window Frame & Slats
  const windowGroup = new THREE.Group();
  windowGroup.position.set(-3.17, 1.88, 0.33);
  archGroup.add(windowGroup);

  const windowGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff3d4,
      emissive: 0xffdf9e,
      emissiveIntensity: 1.25,
      roughness: 0.3,
    }),
  );
  const windowGlowPane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(1.88, 1.86)),
    windowGlowMat,
  );
  windowGlowPane.rotation.y = Math.PI / 2;
  windowGlowPane.position.x = -0.07;
  windowGroup.add(windowGlowPane);

  const winFrameTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.08, 1.98)), teakWarmMat);
  winFrameTop.position.set(0.02, 0.93, 0);
  const winFrameBot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.07, 2.04)), teakWarmMat);
  winFrameBot.position.set(0.05, -0.94, 0);
  const winMullion = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 1.86, 0.07)), teakWarmMat);
  winMullion.position.set(0.02, 0, 0);
  windowGroup.add(winFrameTop, winFrameBot, winMullion);

  const slatGeo = trackGeo(new THREE.BoxGeometry(0.12, 0.032, 1.86));
  for (let i = 0; i < 8; i++) {
    const slat = new THREE.Mesh(slatGeo, teakWarmMat);
    slat.position.set(0.02, -0.74 + i * 0.21, 0);
    slat.rotation.z = 0.42;
    slat.castShadow = true;
    windowGroup.add(slat);
  }

  // Tiny Celadon Ceramic Planter resting on the Window Sill
  const sillPot = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.068, 0.052, 0.11, 14)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x8ea69a, roughness: 0.35 })),
  );
  sillPot.position.set(0.09, -0.84, -0.52);
  windowGroup.add(sillPot);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const sprig = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.036, 0.16, 6)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x266245, roughness: 0.6 })),
    );
    sprig.position.set(0.09 + Math.cos(a) * 0.03, -0.72, -0.52 + Math.sin(a) * 0.03);
    sprig.rotation.z = -Math.cos(a) * 0.45;
    sprig.rotation.x = Math.sin(a) * 0.45;
    windowGroup.add(sprig);
  }

  // Sunbeam slatted floor light decal (y = 0.015)
  const sunbeamMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: sunbeamTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    }),
  );
  const sunbeamFloor = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.6, 1.95)), sunbeamMat);
  sunbeamFloor.rotation.x = -Math.PI / 2;
  sunbeamFloor.position.set(-1.75, 0.015, 0.35);
  archGroup.add(sunbeamFloor);

  // Delicate Golden Sunbeam Dust Motes suspended near the louvered window (1 lightweight Points draw call)
  const dustCount = 42;
  const dustPositions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const t = i / dustCount;
    dustPositions[i * 3 + 0] = -2.8 + ((i * 37) % 100) * 0.022;
    dustPositions[i * 3 + 1] = 0.45 + ((i * 53) % 100) * 0.018;
    dustPositions[i * 3 + 2] = -0.45 + Math.sin(t * Math.PI * 6) * 0.72 + ((i * 19) % 10) * 0.04;
  }
  const dustGeo = trackGeo(new THREE.BufferGeometry());
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dustMotesMat = trackMat(
    new THREE.PointsMaterial({
      color: 0xffe4a8,
      size: 0.045,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    }),
  );
  const dustMotes = new THREE.Points(dustGeo, dustMotesMat);
  archGroup.add(dustMotes);

  // Teak Baseboards flush along interior walls
  const backBaseboard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.2, 0.14, 0.04)), teakDarkMat);
  backBaseboard.position.set(0, 0.07, -3.08);
  const leftBaseboard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 0.14, 6.2)), teakDarkMat);
  leftBaseboard.position.set(-3.08, 0.07, 0);
  archGroup.add(backBaseboard, leftBaseboard);

  // Circular Woven Palmyrah Floor Rug (offset y = 0.022)
  const rugMesh = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(1.32, 1.32, 0.022, 48)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: rugTex,
        roughness: 0.92,
        metalness: 0.0,
      }),
    ),
  );
  rugMesh.position.set(-0.32, 0.022, 0.62);
  rugMesh.receiveShadow = true;
  archGroup.add(rugMesh);

  // Tactile Floor Hover Highlight Ring (fades smoothly under hovered interactive station)
  const hoverRingMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xd4a553,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  const hoverRing = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(0.88, 0.96, 48)),
    hoverRingMat,
  );
  hoverRing.rotation.x = -Math.PI / 2;
  hoverRing.position.set(0, 0.028, 0);
  archGroup.add(hoverRing);

  // =========================================================================
  // 2. STATION: FRAMED GALLERY WALL ('gallery-wall')
  // =========================================================================
  const galleryGroup = new THREE.Group();
  root.add(galleryGroup);

  // Brass overhead gallery picture light rail centered over the 6 frames
  const galleryRail = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 3.25, 12)),
    brassMat,
  );
  galleryRail.rotation.z = Math.PI / 2;
  galleryRail.position.set(-0.92, 3.16, -2.86);
  galleryGroup.add(galleryRail);

  for (const sx of [-2.02, -0.92, 0.16]) {
    const spotArm = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 8)), brassMat);
    spotArm.rotation.x = Math.PI / 2;
    spotArm.position.set(sx, 3.16, -2.98);
    const spotHead = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.036, 0.052, 0.14, 12)), brassMat);
    spotHead.rotation.x = 0.52;
    spotHead.position.set(sx, 3.1, -2.82);
    galleryGroup.add(spotArm, spotHead);
  }

  // Load all 6 generated Sri Lankan fine-art photographs onto the 3D gallery wall
  const textureLoader = new THREE.TextureLoader();

  for (const item of PORTFOLIO_ITEMS) {
    const { x, y, w, h } = item.frameWallSlot;
    const frameGroup = new THREE.Group();
    frameGroup.position.set(x, y, -3.05);

    const outerFrame = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(w + 0.1, h + 0.1, 0.055)),
      teakDarkMat,
    );
    outerFrame.castShadow = true;
    outerFrame.receiveShadow = true;
    frameGroup.add(outerFrame);

    const matBoard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(w + 0.03, h + 0.03, 0.062)),
      linenCreamMat,
    );
    frameGroup.add(matBoard);

    const photoMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.34,
        metalness: 0.02,
      }),
    );

    textureLoader.load(item.image, (loadedTex) => {
      loadedTex.colorSpace = THREE.SRGBColorSpace;
      loadedTex.anisotropy = maxAnisotropy;
      trackTex(loadedTex);
      photoMat.map = loadedTex;
      photoMat.needsUpdate = true;
      onTextureLoaded();
    });

    const photoPlane = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(w - 0.06, h - 0.06)),
      photoMat,
    );
    photoPlane.position.z = 0.035;
    photoPlane.userData = {
      stationId: 'gallery-wall',
      label: item.title,
      actionHint: 'Inspect print in Portfolio Lightbox',
      portfolioItemId: item.id,
    } satisfies InteractiveTargetMeta;
    interactables.push(photoPlane);
    frameGroup.add(photoPlane);

    const plaque = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.18, 0.028, 0.015)),
      brassMat,
    );
    plaque.position.set(0, -(h / 2 + 0.09), 0.01);
    frameGroup.add(plaque);

    galleryGroup.add(frameGroup);
  }

  registerProxy(
    [3.35, 2.4, 0.25],
    [-0.92, 1.85, -2.98],
    {
      stationId: 'gallery-wall',
      label: 'Framed Gallery Wall',
      actionHint: 'Browse Portfolio & High-Res Prints',
    },
    galleryGroup,
  );

  // =========================================================================
  // 3. STATION: PORTRAIT CYCLORAMA, PRO GRIP GEAR & CAMERA ('studio-set')
  // =========================================================================
  const studioSetGroup = new THREE.Group();
  root.add(studioSetGroup);

  // Wall-Mounted 3-Roll Seamless Backdrop Paper Rack on Back-Right Wall
  const paperRackGroup = new THREE.Group();
  paperRackGroup.position.set(2.05, 2.86, -3.02);
  studioSetGroup.add(paperRackGroup);

  for (const rx of [-0.76, 0.76]) {
    const bracket = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.42, 0.26)), matteBlackMetalMat);
    bracket.position.set(rx, 0, 0.08);
    paperRackGroup.add(bracket);
  }
  const rollSpecs: Array<{ y: number; z: number; color: number }> = [
    { y: 0.14, z: 0.07, color: 0x1f4d3a }, // Palmyrah Emerald seamless roll
    { y: 0.0, z: 0.12, color: 0xa65c42 }, // Jaffna Terracotta seamless roll
    { y: -0.14, z: 0.17, color: 0xdcccb2 }, // Warm Sand seamless roll
  ];
  for (const roll of rollSpecs) {
    const rollMesh = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.052, 0.052, 1.48, 16)),
      trackMat(new THREE.MeshStandardMaterial({ color: roll.color, roughness: 0.88 })),
    );
    rollMesh.rotation.z = Math.PI / 2;
    rollMesh.position.set(0, roll.y, roll.z);
    rollMesh.castShadow = true;
    const cap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.058, 0.058, 0.03, 14)), brassMat);
    cap.rotation.z = Math.PI / 2;
    cap.position.set(0.75, roll.y, roll.z);
    paperRackGroup.add(rollMesh, cap);
  }

  // Seamless Cyclorama Backdrop Stand
  const backdropGroup = new THREE.Group();
  backdropGroup.position.set(2.14, 0, -1.66);
  backdropGroup.rotation.y = -0.38;
  studioSetGroup.add(backdropGroup);

  for (const sx of [-0.94, 0.94]) {
    const standPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.026, 2.75, 10)), matteBlackMetalMat);
    standPole.position.set(sx, 1.375, 0);
    standPole.castShadow = true;
    const standBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.22, 0.06, 12)), matteBlackMetalMat);
    standBase.position.set(sx, 0.03, 0);
    backdropGroup.add(standPole, standBase);
  }
  const crossbar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.026, 0.026, 2.04, 12)), brushedSteelMat);
  crossbar.rotation.z = Math.PI / 2;
  crossbar.position.set(0, 2.72, 0);
  backdropGroup.add(crossbar);

  // Smooth Curved Cyclorama Seamless Sweep
  const sweepShape = new THREE.Shape();
  sweepShape.moveTo(0, 2.7);
  sweepShape.lineTo(0, 0.55);
  sweepShape.quadraticCurveTo(0, 0.025, 0.58, 0.025);
  sweepShape.lineTo(1.75, 0.025);
  sweepShape.lineTo(1.75, 0.05);
  sweepShape.lineTo(0.58, 0.05);
  sweepShape.quadraticCurveTo(0.025, 0.05, 0.025, 0.55);
  sweepShape.lineTo(0.025, 2.7);
  sweepShape.closePath();

  const sweepGeo = trackGeo(
    new THREE.ExtrudeGeometry(sweepShape, {
      depth: 1.76,
      bevelEnabled: false,
      curveSegments: 16,
    }),
  );
  sweepGeo.translate(0, 0, -0.88);
  const sweepMesh = new THREE.Mesh(sweepGeo, linenCreamMat);
  sweepMesh.rotation.y = -Math.PI / 2;
  sweepMesh.receiveShadow = true;
  sweepMesh.castShadow = true;
  backdropGroup.add(sweepMesh);

  // Sri Lankan Woven Cane Portrait Armchair on the Cyclorama
  const rattanChair = new THREE.Group();
  rattanChair.position.set(1.78, 0.05, -0.98);
  rattanChair.rotation.y = -0.58;
  studioSetGroup.add(rattanChair);
  addFloorContactShadow(1.78, -0.98, 0.85, 0.85, studioSetGroup, 0.055);

  const chairLegGeo = trackGeo(new THREE.CylinderGeometry(0.022, 0.016, 0.44, 8));
  for (const [lx, lz] of [
    [-0.24, -0.22],
    [0.24, -0.22],
    [-0.24, 0.22],
    [0.24, 0.22],
  ]) {
    const leg = new THREE.Mesh(chairLegGeo, teakWarmMat);
    leg.position.set(lx, 0.22, lz);
    leg.castShadow = true;
    rattanChair.add(leg);
  }
  const seatFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.58, 0.06, 0.54)), teakWarmMat);
  seatFrame.position.y = 0.44;
  seatFrame.castShadow = true;
  const seatCushion = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.52, 0.075, 0.48)), caneRattanMat);
  seatCushion.position.y = 0.5;
  const chairBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.52, 0.05)), teakWarmMat);
  chairBack.position.set(0, 0.74, -0.24);
  chairBack.rotation.x = -0.1;
  chairBack.castShadow = true;
  const chairCanePanel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.4, 0.06)), caneRattanMat);
  chairCanePanel.position.set(0, 0.75, -0.235);
  chairCanePanel.rotation.x = -0.1;
  // Curved teak armrests
  for (const ax of [-0.27, 0.27]) {
    const arm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.045, 0.04, 0.44)), teakWarmMat);
    arm.position.set(ax, 0.64, -0.02);
    const armPost = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.2, 8)), teakWarmMat);
    armPost.position.set(ax, 0.54, 0.16);
    rattanChair.add(arm, armPost);
  }
  rattanChair.add(seatFrame, seatCushion, chairBack, chairCanePanel);

  // Terracotta Amphora Vase with Sculpted Sun-Dried Palmyrah Palm Fans
  const vaseGroup = new THREE.Group();
  vaseGroup.position.set(2.42, 0.05, -0.62);
  studioSetGroup.add(vaseGroup);

  const vasePoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.11, 0.0),
    new THREE.Vector2(0.15, 0.14),
    new THREE.Vector2(0.07, 0.34),
    new THREE.Vector2(0.09, 0.42),
  ];
  const vase = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(vasePoints, 20)), terracottaMat);
  vase.castShadow = true;
  vaseGroup.add(vase);

  // 3 Pleated Golden Dried Palmyrah Fans emerging from the amphora
  const driedFanShape = new THREE.Shape();
  driedFanShape.moveTo(0, 0);
  driedFanShape.lineTo(-0.18, 0.14);
  driedFanShape.quadraticCurveTo(0, 0.34, 0.18, 0.14);
  driedFanShape.closePath();
  const driedFanGeo = trackGeo(new THREE.ShapeGeometry(driedFanShape, 12));

  const fanConfigs = [
    { rotY: -0.4, tiltZ: 0.18, h: 0.68, scale: 1.0 },
    { rotY: 0.5, tiltZ: -0.22, h: 0.78, scale: 0.9 },
    { rotY: 1.2, tiltZ: 0.08, h: 0.56, scale: 0.8 },
  ];
  for (const fc of fanConfigs) {
    const stem = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.008, 0.01, fc.h, 6)),
      driedPalmMat,
    );
    stem.position.set(Math.sin(fc.tiltZ) * 0.08, 0.36 + fc.h * 0.32, 0);
    stem.rotation.z = fc.tiltZ;
    const fan = new THREE.Mesh(driedFanGeo, driedPalmMat);
    fan.position.set(Math.sin(fc.tiltZ) * 0.18, 0.36 + fc.h * 0.62, 0);
    fan.rotation.y = fc.rotY;
    fan.rotation.z = fc.tiltZ * 1.2;
    fan.scale.setScalar(fc.scale);
    vaseGroup.add(stem, fan);
  }

  // Pro Studio C-Stand with Boom Arm & Metallic Gold Reflector Disc (Right Flank)
  const cStandGroup = new THREE.Group();
  cStandGroup.position.set(2.68, 0, 0.48);
  cStandGroup.rotation.y = -2.38;
  studioSetGroup.add(cStandGroup);
  addFloorContactShadow(2.68, 0.48, 0.72, 0.72, studioSetGroup, 0.014);

  // Staggered C-stand turtle legs
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.2;
    const legY = 0.04 + i * 0.028;
    const cLeg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 8)), brushedSteelMat);
    cLeg.rotation.z = Math.PI / 2;
    cLeg.rotation.y = a;
    cLeg.position.set(Math.cos(a) * 0.17, legY, -Math.sin(a) * 0.17);
    cStandGroup.add(cLeg);
  }
  const cColumn = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.016, 0.019, 1.48, 10)), brushedSteelMat);
  cColumn.position.y = 0.76;
  const gripHead = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.04, 0.07, 12)), matteBlackMetalMat);
  gripHead.rotation.z = Math.PI / 2;
  gripHead.position.y = 1.48;
  const boomArm = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.62, 8)), brushedSteelMat);
  boomArm.rotation.x = Math.PI / 2 - 0.32;
  boomArm.position.set(0, 1.42, 0.22);

  // Circular Gold Collapsible Studio Reflector Disc
  const reflectorDisc = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.38, 0.38, 0.016, 28)),
    goldReflectorMat,
  );
  reflectorDisc.rotation.x = Math.PI / 2 - 0.48;
  reflectorDisc.position.set(0, 1.32, 0.48);
  const reflectorRim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.38, 0.014, 8, 28)),
    matteBlackMetalMat,
  );
  reflectorRim.rotation.x = -0.48;
  reflectorRim.position.set(0, 1.32, 0.48);
  cStandGroup.add(cColumn, gripHead, boomArm, reflectorDisc, reflectorRim);

  // Helper to build Physically Accurate Studio Softbox Lights on Splayed Tripods
  const buildSoftboxLight = (x: number, z: number, rotY: number, height: number) => {
    const sbGroup = new THREE.Group();
    sbGroup.position.set(x, 0, z);
    sbGroup.rotation.y = rotY;
    addFloorContactShadow(x, z, 0.9, 0.9, studioSetGroup, 0.015);

    const hubPoint = new THREE.Vector3(0, 0.44, 0);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.35;
      const foot = new THREE.Vector3(Math.cos(a) * 0.36, 0, Math.sin(a) * 0.36);
      sbGroup.add(makeCylinderBetween(hubPoint, foot, 0.014, 0.012, matteBlackMetalMat, trackGeo));
      const pad = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.024, 0.02, 8)), matteBlackMetalMat);
      pad.position.set(foot.x, 0.01, foot.z);
      sbGroup.add(pad);
    }

    const collarBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.036, 0.036, 0.08, 12)), matteBlackMetalMat);
    collarBase.position.y = 0.44;
    sbGroup.add(collarBase);

    const pole = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.018, 0.022, height - 0.32, 10)),
      matteBlackMetalMat,
    );
    pole.position.y = 0.44 + (height - 0.32) / 2;
    pole.castShadow = true;
    sbGroup.add(pole);

    const headPivot = new THREE.Group();
    headPivot.position.set(0, height + 0.14, 0);
    headPivot.rotation.x = 0.22;
    sbGroup.add(headPivot);

    const hood = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.46, 0.12, 0.44, 4)),
      matteBlackMetalMat,
    );
    hood.rotation.x = Math.PI / 2;
    hood.rotation.y = Math.PI / 4;
    hood.position.z = 0.14;
    hood.castShadow = true;
    headPivot.add(hood);

    const diffMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfffaf0,
        emissive: 0xffe4b8,
        emissiveIntensity: 0.45,
        roughness: 0.35,
      }),
    );
    softboxEmissives.push(diffMat);
    const diffuser = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.62, 0.62)), diffMat);
    diffuser.position.z = 0.365;
    headPivot.add(diffuser);

    const brassCollar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.036, 0.036, 0.08, 12)), brassMat);
    brassCollar.position.set(0, -0.05, -0.04);
    headPivot.add(brassCollar);

    studioSetGroup.add(sbGroup);
  };

  buildSoftboxLight(1.18, -0.78, 1.42, 1.86);
  buildSoftboxLight(2.15, 1.38, -2.55, 1.9);

  // Coiled Studio Strobe Power Cable snaking naturally along the floor
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.15, 0.02, 1.38),
    new THREE.Vector3(2.58, 0.02, 1.55),
    new THREE.Vector3(2.85, 0.02, 1.15),
    new THREE.Vector3(2.82, 0.02, 0.45),
    new THREE.Vector3(2.92, 0.02, -0.45),
    new THREE.Vector3(2.85, 0.02, -1.55),
    new THREE.Vector3(2.65, 0.02, -2.65),
  ]);
  const powerCable = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(cableCurve, 32, 0.013, 6, false)),
    matteBlackMetalMat,
  );
  studioSetGroup.add(powerCable);

  // Medium-Format Camera on Physically Accurate Splayed Tripod
  const cameraRig = new THREE.Group();
  cameraRig.position.set(0.86, 0, 0.92);
  cameraRig.rotation.y = -2.42;
  studioSetGroup.add(cameraRig);
  addFloorContactShadow(0.86, 0.92, 0.95, 0.95, studioSetGroup, 0.015);

  const camHub = new THREE.Vector3(0, 1.12, 0);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.3;
    const foot = new THREE.Vector3(Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42);
    cameraRig.add(makeCylinderBetween(camHub, foot, 0.016, 0.011, matteBlackMetalMat, trackGeo));
    const midLeg = new THREE.Vector3().lerpVectors(camHub, foot, 0.52);
    const centerStrutPt = new THREE.Vector3(0, 0.56, 0);
    cameraRig.add(makeCylinderBetween(centerStrutPt, midLeg, 0.008, 0.008, brushedSteelMat, trackGeo));
  }
  const triCollar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.048, 0.055, 0.09, 14)), matteBlackMetalMat);
  triCollar.position.y = 1.12;
  const triColumn = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.024, 0.024, 0.8, 12)), brushedSteelMat);
  triColumn.position.y = 0.96;
  const ballHead = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.052, 14, 14)), brassMat);
  ballHead.position.y = 1.38;
  cameraRig.add(triCollar, triColumn, ballHead);

  // Hasselblad-style Medium Format Body + Lens Hood + Leather Neck Strap
  const camBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.19, 0.2)), matteBlackMetalMat);
  camBody.position.set(0, 1.5, 0);
  camBody.castShadow = true;
  const camGrip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.065, 0.18, 0.15)), teakWarmMat);
  camGrip.position.set(0.13, 1.49, 0.02);
  const camPrism = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.06, 0.14)), matteBlackMetalMat);
  camPrism.position.set(0, 1.62, -0.01);
  const lensBarrel = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.072, 0.076, 0.22, 18)), matteBlackMetalMat);
  lensBarrel.rotation.x = Math.PI / 2;
  lensBarrel.position.set(0, 1.5, 0.19);
  const lensRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.074, 0.008, 8, 24)), brassMat);
  lensRing.position.set(0, 1.5, 0.24);
  const lensGlass = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 18)), opticalGlassMat);
  lensGlass.rotation.x = Math.PI / 2;
  lensGlass.position.set(0, 1.5, 0.3);
  cameraRig.add(camBody, camGrip, camPrism, lensBarrel, lensRing, lensGlass);

  registerProxy(
    [2.75, 2.7, 3.25],
    [1.55, 1.35, -0.35],
    {
      stationId: 'studio-set',
      label: 'Portrait Cyclorama & Gear',
      actionHint: 'Book a Studio or Island Session',
    },
    studioSetGroup,
  );

  // =========================================================================
  // 4. STATION: EDITING DESK, MOODBOARD & TETHER CART ('editing-desk')
  // =========================================================================
  const deskGroup = new THREE.Group();
  root.add(deskGroup);

  // Wall-Mounted Cork & Polaroid Studio Moodboard on Left Wall Front Pier
  const moodboardFrame = new THREE.Group();
  moodboardFrame.position.set(-3.06, 2.08, 2.18);
  moodboardFrame.rotation.y = Math.PI / 2;
  deskGroup.add(moodboardFrame);

  const mbOuter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.16, 0.78, 0.045)), teakDarkMat);
  mbOuter.castShadow = true;
  const mbSurface = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(1.08, 0.7)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: moodboardTex,
        roughness: 0.78,
      }),
    ),
  );
  mbSurface.position.z = 0.025;
  moodboardFrame.add(mbOuter, mbSurface);

  const deskAnchor = new THREE.Group();
  deskAnchor.position.set(-1.76, 0, 1.68);
  deskAnchor.rotation.y = Math.PI / 2;
  deskGroup.add(deskAnchor);
  addFloorContactShadow(-1.76, 1.68, 1.45, 2.25, deskGroup, 0.012);

  const tabletop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.94, 0.075, 0.88)), teakWarmMat);
  tabletop.position.y = 0.78;
  tabletop.castShadow = true;
  tabletop.receiveShadow = true;
  deskAnchor.add(tabletop);

  for (const dx of [-0.76, 0.76]) {
    const legA = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.76, 0.06)), teakDarkMat);
    legA.position.set(dx, 0.38, -0.28);
    legA.rotation.x = 0.14;
    const legB = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.76, 0.06)), teakDarkMat);
    legB.position.set(dx, 0.38, 0.28);
    legB.rotation.x = -0.14;
    const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.055, 0.05, 0.62)), teakDarkMat);
    rail.position.set(dx, 0.22, 0);
    deskAnchor.add(legA, legB, rail);
  }
  const stretcher = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.52, 0.05, 0.05)), teakDarkMat);
  stretcher.position.set(0, 0.22, 0);
  deskAnchor.add(stretcher);

  // Color-Calibrated Studio Monitor
  const monBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.02, 0.2)), brushedSteelMat);
  monBase.position.set(0, 0.83, -0.16);
  const monNeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.28, 0.04)), brushedSteelMat);
  monNeck.position.set(0, 0.98, -0.2);
  const monHousing = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.02, 0.6, 0.045)), matteBlackMetalMat);
  monHousing.position.set(0, 1.24, -0.16);
  monHousing.castShadow = true;

  const monitorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: monitorTex,
      emissive: 0xffffff,
      emissiveMap: monitorTex,
      emissiveIntensity: 0.55,
      roughness: 0.2,
    }),
  );
  const monScreen = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.95, 0.53)), monitorMat);
  monScreen.position.set(0, 1.24, -0.134);
  deskAnchor.add(monBase, monNeck, monHousing, monScreen);

  // Pair of Walnut & Brass Studio Reference Monitor Speakers flanking the display
  for (const sx of [-0.68, 0.68]) {
    const spkGroup = new THREE.Group();
    spkGroup.position.set(sx, 0.94, -0.24);
    spkGroup.rotation.y = sx < 0 ? 0.24 : -0.24;
    const cabinet = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.17, 0.24, 0.16)), teakDarkMat);
    cabinet.castShadow = true;
    const woofer = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.052, 0.052, 0.02, 14)), matteBlackMetalMat);
    woofer.rotation.x = Math.PI / 2;
    woofer.position.set(0, -0.04, 0.075);
    const tweeterRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.026, 0.006, 8, 16)), brassMat);
    tweeterRing.position.set(0, 0.06, 0.082);
    spkGroup.add(cabinet, woofer, tweeterRing);
    deskAnchor.add(spkGroup);
  }

  // Desk Mat, Keyboard, Wacom Pen Tablet, Loupe Magnifier & Ceylon Tea Mug
  const deskMat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.84, 0.012, 0.36)), emeraldFabricMat);
  deskMat.position.set(0, 0.824, 0.16);
  const keyboard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.018, 0.14)), brushedSteelMat);
  keyboard.position.set(-0.1, 0.838, 0.15);
  const penTablet = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.014, 0.18)), matteBlackMetalMat);
  penTablet.position.set(0.26, 0.835, 0.17);
  const stylus = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.006, 0.005, 0.15, 8)), brassMat);
  stylus.rotation.z = Math.PI / 2;
  stylus.rotation.y = 0.35;
  stylus.position.set(0.26, 0.848, 0.17);
  const teaCup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.042, 0.036, 0.085, 14)), linenCreamMat);
  teaCup.position.set(0.56, 0.86, 0.18);
  deskAnchor.add(deskMat, keyboard, penTablet, stylus, teaCup);

  // Vintage 120mm Rangefinder resting on desk
  const deskCam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.15, 0.1, 0.09)), matteBlackMetalMat);
  deskCam.position.set(0.76, 0.87, 0.08);
  deskCam.rotation.y = -0.55;
  const deskCamLens = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.034, 0.034, 0.06, 12)), brushedSteelMat);
  deskCamLens.rotation.x = Math.PI / 2;
  deskCamLens.position.set(0.73, 0.87, 0.13);
  deskAnchor.add(deskCam, deskCamLens);

  // Brass Banker's Desk Lamp
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-0.74, 0.82, 0.06);
  lampGroup.rotation.y = 0.55;
  deskAnchor.add(lampGroup);

  const lampBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.1, 0.12, 0.04, 16)), brassMat);
  lampBase.position.y = 0.02;
  const lampStem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.014, 0.016, 0.42, 10)), brassMat);
  lampStem.position.y = 0.23;
  const lampShade = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.07, 0.15, 0.14, 16, 1, false)),
    emeraldFabricMat,
  );
  lampShade.position.set(0.06, 0.44, 0.04);
  lampShade.rotation.z = -0.25;
  const lampBulbMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffefc9,
      emissive: 0xffbd59,
      emissiveIntensity: 0.65,
      roughness: 0.2,
    }),
  );
  const lampBulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.042, 12, 12)), lampBulbMat);
  lampBulb.position.set(0.06, 0.38, 0.04);
  lampGroup.add(lampBase, lampStem, lampShade, lampBulb);

  // Mid-Century Studio Swivel Desk Chair
  const deskChair = new THREE.Group();
  deskChair.position.set(0.06, 0, 0.72);
  deskChair.rotation.y = Math.PI + 0.18;
  deskAnchor.add(deskChair);

  const chairStem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.026, 0.032, 0.42, 10)), matteBlackMetalMat);
  chairStem.position.y = 0.24;
  const chairStar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.3, 0.04, 5)), matteBlackMetalMat);
  chairStar.position.y = 0.05;
  const deskSeat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.5, 0.075, 0.46)), emeraldFabricMat);
  deskSeat.position.y = 0.47;
  const deskBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.48, 0.4, 0.06)), emeraldFabricMat);
  deskBack.position.set(0, 0.72, -0.22);
  deskChair.add(chairStem, chairStar, deskSeat, deskBack);

  // Hard-Shell Pelican Camera Flight Case tucked neatly beside the desk
  const pelicanGroup = new THREE.Group();
  pelicanGroup.position.set(-2.55, 0, 2.72);
  pelicanGroup.rotation.y = 0.32;
  deskGroup.add(pelicanGroup);
  addFloorContactShadow(-2.55, 2.72, 0.85, 0.65, deskGroup, 0.012);

  const pelBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.28, 0.44)), pelicanCaseMat);
  pelBody.position.y = 0.14;
  pelBody.castShadow = true;
  const pelLid = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.64, 0.06, 0.46)), pelicanCaseMat);
  pelLid.position.y = 0.29;
  for (const rx of [-0.2, 0, 0.2]) {
    const rib = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.02, 0.4)), matteBlackMetalMat);
    rib.position.set(rx, 0.325, 0);
    pelicanGroup.add(rib);
  }
  for (const lx of [-0.18, 0.18]) {
    const latch = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.09, 0.03)), brushedSteelMat);
    latch.position.set(lx, 0.25, 0.23);
    pelicanGroup.add(latch);
  }
  const pelHandle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.035, 0.06)), matteBlackMetalMat);
  pelHandle.position.set(0, 0.16, 0.24);
  pelicanGroup.add(pelBody, pelLid, pelHandle);

  // Rolling Teak & Matte-Black Studio Tether Cart (Prime Lenses + ColorChecker + Kodak 120 Film Boxes)
  const cartGroup = new THREE.Group();
  cartGroup.position.set(-0.38, 0, 2.48);
  cartGroup.rotation.y = -0.28;
  deskGroup.add(cartGroup);
  addFloorContactShadow(-0.38, 2.48, 0.92, 0.68, deskGroup, 0.012);

  for (const [cx, cz] of [
    [-0.32, -0.2],
    [0.32, -0.2],
    [-0.32, 0.2],
    [0.32, 0.2],
  ]) {
    const wheel = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.038, 0.038, 0.028, 12)), matteBlackMetalMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(cx, 0.038, cz);
    const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.68, 8)), matteBlackMetalMat);
    post.position.set(cx, 0.4, cz);
    cartGroup.add(wheel, post);
  }
  const cartBottomTray = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.7, 0.032, 0.46)), teakWarmMat);
  cartBottomTray.position.y = 0.22;
  const cartTopTray = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.7, 0.036, 0.46)), teakWarmMat);
  cartTopTray.position.y = 0.72;
  cartTopTray.castShadow = true;
  const cartHandle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.44, 10)), brushedSteelMat);
  cartHandle.rotation.x = Math.PI / 2;
  cartHandle.position.set(0.36, 0.82, 0);
  cartGroup.add(cartBottomTray, cartTopTray, cartHandle);

  // Two Pro Lenses standing upright on Tether Cart top tray
  const buildStandingLens = (x: number, z: number, h: number, r: number) => {
    const barrel = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(r, r * 0.94, h, 16)), matteBlackMetalMat);
    barrel.position.set(x, 0.74 + h / 2, z);
    barrel.castShadow = true;
    const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(r * 1.02, 0.008, 8, 18)), brassMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(x, 0.74 + h * 0.65, z);
    const glass = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(r * 0.82, r * 0.82, 0.012, 16)), opticalGlassMat);
    glass.position.set(x, 0.74 + h + 0.002, z);
    cartGroup.add(barrel, ring, glass);
  };
  buildStandingLens(-0.2, -0.06, 0.22, 0.056);
  buildStandingLens(-0.04, 0.07, 0.14, 0.048);

  // Upright 24-Patch ColorChecker Passport Card on Tether Cart
  const ccCard = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.22, 0.16, 0.014)),
    [
      matteBlackMetalMat,
      matteBlackMetalMat,
      matteBlackMetalMat,
      matteBlackMetalMat,
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: colorCheckerTex,
          roughness: 0.72,
        }),
      ),
      matteBlackMetalMat,
    ],
  );
  ccCard.position.set(0.18, 0.82, -0.06);
  ccCard.rotation.x = -0.18;
  ccCard.rotation.y = -0.25;
  cartGroup.add(ccCard);

  // Stacked Kodak Portra 120 Medium-Format Film Roll Boxes on lower cart tray
  for (let i = 0; i < 3; i++) {
    const fBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.048, 0.11)), filmBoxAmberMat);
    fBox.position.set(-0.14, 0.26 + i * 0.05, 0.04);
    fBox.rotation.y = (i - 1) * 0.08;
    cartGroup.add(fBox);
  }
  // Handheld Incident Light Meter on top tray
  const meterBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.065, 0.024, 0.11)), matteBlackMetalMat);
  meterBody.position.set(0.16, 0.752, 0.11);
  const meterDome = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.022, 12, 10)),
    linenCreamMat,
  );
  meterDome.position.set(0.16, 0.77, 0.08);
  cartGroup.add(meterBody, meterDome);

  registerProxy(
    [2.5, 2.35, 2.8],
    [-1.45, 1.15, 1.88],
    {
      stationId: 'editing-desk',
      label: 'Color-Grading Desk & Tether Cart',
      actionHint: 'View Packages & Interactive Pricing',
    },
    deskGroup,
  );

  // =========================================================================
  // 5. STATION: PALMYRAH ARCHIVE, LOUNGE & TROPICAL PALM ('about-corner')
  // =========================================================================
  const aboutGroup = new THREE.Group();
  root.add(aboutGroup);

  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(-2.72, 0, -1.32);
  aboutGroup.add(shelfGroup);
  addFloorContactShadow(-2.72, -1.32, 0.7, 1.45, aboutGroup, 0.012);

  for (const sz of [-0.58, 0.58]) {
    const upright = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 1.95, 0.05)), teakDarkMat);
    upright.position.set(0, 0.975, sz);
    upright.castShadow = true;
    shelfGroup.add(upright);
  }
  const shelfGeo = trackGeo(new THREE.BoxGeometry(0.4, 0.04, 1.18));
  for (const sy of [0.16, 0.74, 1.32, 1.9]) {
    const board = new THREE.Mesh(shelfGeo, teakWarmMat);
    board.position.set(0, sy, 0);
    board.receiveShadow = true;
    shelfGroup.add(board);
  }

  const bookColors = [0xf2ece0, 0x204e3b, 0x9c553b, 0x30363b, 0xd4b684, 0x62432c];
  for (let i = 0; i < 6; i++) {
    const bMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: bookColors[i % bookColors.length],
        roughness: 0.85,
      }),
    );
    const bh = 0.24 + (i % 3) * 0.04;
    const book = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.26, bh, 0.065)), bMat);
    book.position.set(0.02, 0.76 + bh / 2, -0.4 + i * 0.082);
    book.castShadow = true;
    shelfGroup.add(book);
  }

  const archBox1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.14, 0.42)), linenCreamMat);
  archBox1.position.set(0, 0.25, -0.22);
  const archBox2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.3, 0.12, 0.38)), emeraldFabricMat);
  archBox2.position.set(0, 0.38, -0.22);
  shelfGroup.add(archBox1, archBox2);

  // Brass Sri Lankan Oil Lamp (Kuthuvilakku silhouette via LatheGeometry)
  const oilLampPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.09, 0),
    new THREE.Vector2(0.06, 0.04),
    new THREE.Vector2(0.022, 0.14),
    new THREE.Vector2(0.022, 0.32),
    new THREE.Vector2(0.095, 0.38),
    new THREE.Vector2(0.03, 0.42),
    new THREE.Vector2(0.0, 0.52),
  ];
  const oilLamp = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(oilLampPts, 18)), brassMat);
  oilLamp.position.set(0.02, 1.34, 0.26);
  oilLamp.castShadow = true;
  shelfGroup.add(oilLamp);

  // Leaning Large-Format Matted Exhibition Print resting casually beside the archival shelf
  const leanFrame = new THREE.Group();
  leanFrame.position.set(-2.9, 0.38, -0.46);
  leanFrame.rotation.y = Math.PI / 2;
  leanFrame.rotation.x = -0.18;
  aboutGroup.add(leanFrame);
  const leanOuter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.72, 0.04)), teakDarkMat);
  const leanMat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.48, 0.64, 0.046)), linenCreamMat);
  const leanArt = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.34, 0.46)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x3b5948, roughness: 0.45 })),
  );
  leanArt.position.z = 0.026;
  leanFrame.add(leanOuter, leanMat, leanArt);

  // Sri Lankan Lounge Vignette on the Rug Edge: Tufted Emerald Pouf + Hammered Brass Tea Tray
  const poufGroup = new THREE.Group();
  poufGroup.position.set(-0.88, 0.025, -0.45);
  aboutGroup.add(poufGroup);
  addFloorContactShadow(-0.88, -0.45, 0.78, 0.78, aboutGroup, 0.024);

  const poufMain = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.34, 0.36, 0.24, 24)),
    emeraldFabricMat,
  );
  poufMain.position.y = 0.12;
  poufMain.castShadow = true;
  const poufCap = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.34, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.38)),
    emeraldFabricMat,
  );
  poufCap.scale.set(1, 0.36, 1);
  poufCap.position.y = 0.22;
  const poufPiping = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.345, 0.012, 8, 28)),
    brassMat,
  );
  poufPiping.rotation.x = Math.PI / 2;
  poufPiping.position.y = 0.235;
  poufGroup.add(poufMain, poufCap, poufPiping);

  // Low Teak Stool + Hammered Brass Ceylon Tea Tray next to the pouf
  const teaTable = new THREE.Group();
  teaTable.position.set(-0.34, 0.025, -0.78);
  aboutGroup.add(teaTable);
  const stoolTop = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.036, 20)), teakWarmMat);
  stoolTop.position.y = 0.3;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const sLeg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.012, 0.3, 8)), teakDarkMat);
    sLeg.position.set(Math.cos(a) * 0.14, 0.15, Math.sin(a) * 0.14);
    teaTable.add(sLeg);
  }
  const brassTray = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.16, 0.018, 20)), brassMat);
  brassTray.position.y = 0.326;
  const potPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.052, 0),
    new THREE.Vector2(0.072, 0.06),
    new THREE.Vector2(0.038, 0.13),
    new THREE.Vector2(0.048, 0.155),
    new THREE.Vector2(0, 0.17),
  ];
  const brassPot = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(potPts, 16)), brassMat);
  brassPot.position.set(-0.04, 0.335, -0.02);
  const miniCup1 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.022, 0.045, 12)), linenCreamMat);
  miniCup1.position.set(0.07, 0.358, 0.04);
  const miniCup2 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.022, 0.045, 12)), linenCreamMat);
  miniCup2.position.set(0.02, 0.358, 0.09);
  teaTable.add(stoolTop, brassTray, brassPot, miniCup1, miniCup2);

  // Sculptural Potted Tropical Palmyrah / Areca Palm (Full multi-blade foliage)
  const palmGroup = new THREE.Group();
  palmGroup.position.set(-2.52, 0, -2.52);
  aboutGroup.add(palmGroup);
  addFloorContactShadow(-2.52, -2.52, 0.85, 0.85, aboutGroup, 0.012);

  const planterPotPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.22, 0),
    new THREE.Vector2(0.3, 0.38),
    new THREE.Vector2(0.28, 0.48),
    new THREE.Vector2(0.31, 0.52),
    new THREE.Vector2(0.26, 0.52),
  ];
  const planter = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry(planterPotPts, 20)),
    terracottaMat,
  );
  planter.castShadow = true;
  planter.receiveShadow = true;
  palmGroup.add(planter);

  const soil = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.25, 0.25, 0.04, 16)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x30251c, roughness: 0.96 })),
  );
  soil.position.y = 0.47;
  palmGroup.add(soil);

  const frondShades = [0x1b4e36, 0x246144, 0x2d7150, 0x1d583d];
  const frondShape = new THREE.Shape();
  frondShape.moveTo(0, 0);
  frondShape.quadraticCurveTo(0.28, 0.22, 0.2, 0.58);
  frondShape.quadraticCurveTo(0.08, 0.78, 0, 0.92);
  frondShape.quadraticCurveTo(-0.08, 0.78, -0.2, 0.58);
  frondShape.quadraticCurveTo(-0.28, 0.22, 0, 0);
  const frondGeo = trackGeo(new THREE.ShapeGeometry(frondShape, 10));

  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2 + 0.25;
    const tier = i % 3;
    const h = 0.75 + tier * 0.32;
    const reach = 0.24 + (2 - tier) * 0.14;

    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 0.48, 0),
      new THREE.Vector3(Math.cos(angle) * reach * 0.5, 0.48 + h * 0.65, Math.sin(angle) * reach * 0.5),
      new THREE.Vector3(Math.cos(angle) * reach, 0.48 + h, Math.sin(angle) * reach),
    );
    const stem = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(curve, 8, 0.015, 6, false)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x325e3f, roughness: 0.72 })),
    );
    palmGroup.add(stem);

    const leafMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: frondShades[i % frondShades.length],
        roughness: 0.54 + (i % 3) * 0.08,
        metalness: 0.04,
        side: THREE.DoubleSide,
      }),
    );

    const leafCluster = new THREE.Group();
    leafCluster.position.set(Math.cos(angle) * reach, 0.48 + h, Math.sin(angle) * reach);
    leafCluster.rotation.y = -angle + Math.PI / 2;

    const frondA = new THREE.Mesh(frondGeo, leafMat);
    frondA.rotation.x = 0.82 + tier * 0.14;
    frondA.scale.setScalar(0.66 + (i % 3) * 0.1);
    frondA.castShadow = true;

    const frondB = new THREE.Mesh(frondGeo, leafMat);
    frondB.rotation.x = 0.68 + tier * 0.14;
    frondB.rotation.z = 0.32;
    frondB.scale.setScalar(0.54 + (i % 2) * 0.1);

    leafCluster.add(frondA, frondB);
    palmGroup.add(leafCluster);
  }

  registerProxy(
    [2.35, 2.25, 2.65],
    [-1.85, 1.12, -1.42],
    {
      stationId: 'about-corner',
      label: 'Palmyrah Archive & Lounge',
      actionHint: 'About the Studio & Saved Bookings',
    },
    aboutGroup,
  );

  // =========================================================================
  // 6. WARM / COOL STUDIO LIGHTING RIG (Balanced <= 1 Shadow Caster)
  // =========================================================================
  const hemiLight = new THREE.HemisphereLight(0xcfe4f8, 0x876c52, 0.92);
  hemiLight.position.set(0, 12, 0);
  root.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffe6c2, 2.1);
  keyLight.position.set(-7.5, 9.5, 5.2);
  keyLight.castShadow = !isSoftwareGl;
  if (!isSoftwareGl) {
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 26;
    const d = 6.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.025;
  }
  root.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xaed2f2, 0.62);
  rimLight.position.set(8.0, 5.5, -7.5);
  root.add(rimLight);

  // Warm Banker's Lamp PointLight (unshadowed, ramps up in Studio Night mode)
  const lampPointLight = new THREE.PointLight(0xffb554, 0.35, 6.8, 1.8);
  lampPointLight.position.set(-1.55, 1.38, 2.05);
  root.add(lampPointLight);

  // Warm Softbox Modeling PointLight for atmospheric Studio Night glow on cyclorama
  const softboxPointLight = new THREE.PointLight(0xffe2b5, 0.25, 7.5, 1.7);
  softboxPointLight.position.set(1.45, 2.05, -0.35);
  root.add(softboxPointLight);

  // Museum Gallery Wall Wash Light (illuminates framed prints warmly in Studio Night mode)
  const galleryWashLight = new THREE.PointLight(0xffdfa6, 0.2, 5.8, 1.8);
  galleryWashLight.position.set(-0.92, 2.85, -1.95);
  root.add(galleryWashLight);

  // Interactive Studio Strobe Flash PointLight
  const strobeLight = new THREE.PointLight(0xfff5e4, 0, 8.5, 2);
  strobeLight.position.set(1.25, 2.1, -0.55);
  root.add(strobeLight);

  const stationGroups: Record<Exclude<StationId, 'overview'>, THREE.Group> = {
    'gallery-wall': galleryGroup,
    'studio-set': studioSetGroup,
    'editing-desk': deskGroup,
    'about-corner': aboutGroup,
  };

  const stationBaseY: Record<Exclude<StationId, 'overview'>, number> = {
    'gallery-wall': galleryGroup.position.y,
    'studio-set': studioSetGroup.position.y,
    'editing-desk': deskGroup.position.y,
    'about-corner': aboutGroup.position.y,
  };

  const stationAnchors: Record<Exclude<StationId, 'overview'>, StationAnchorPoint> = {
    'gallery-wall': {
      stationId: 'gallery-wall',
      label: 'Portfolio Gallery',
      position: new THREE.Vector3(-0.92, 3.05, -2.85),
      ringCenter: new THREE.Vector3(-0.92, 0.028, -2.25),
      ringRadius: 1.05,
    },
    'studio-set': {
      stationId: 'studio-set',
      label: 'Book Portrait Set',
      position: new THREE.Vector3(2.22, 2.38, 0.35),
      ringCenter: new THREE.Vector3(1.85, 0.028, -0.45),
      ringRadius: 1.35,
    },
    'editing-desk': {
      stationId: 'editing-desk',
      label: 'Packages & Rates',
      position: new THREE.Vector3(-1.55, 1.92, 1.75),
      ringCenter: new THREE.Vector3(-1.55, 0.028, 1.72),
      ringRadius: 1.25,
    },
    'about-corner': {
      stationId: 'about-corner',
      label: 'About Atelier',
      position: new THREE.Vector3(-2.35, 2.28, -1.75),
      ringCenter: new THREE.Vector3(-2.25, 0.028, -1.65),
      ringRadius: 1.05,
    },
  };

  return {
    root,
    interactables,
    stationGroups,
    stationBaseY,
    stationAnchors,
    hoverRing,
    hoverRingMat,
    dustMotesMat,
    lightingRefs: {
      keyLight,
      hemiLight,
      rimLight,
      lampPointLight,
      softboxPointLight,
      galleryWashLight,
      softboxEmissives,
      windowGlowMat,
      lampBulbMat,
      sunbeamMat,
      monitorMat,
      strobeLight,
    },
    dispose: () => {
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      for (const t of textures) t.dispose();
    },
  };
}

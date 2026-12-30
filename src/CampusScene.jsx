import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { createCampusTextures } from './textures.js';
import {
  makeMaterialSet,
  buildBuildingEntity,
  buildCampusBoundariesAndGates,
  buildRoadsAndBoulevard,
  buildLandscape,
  buildCirculationOverlay,
  createBuildingLabel,
} from './builders.js';
import { buildBuildingInterior } from './interiorBuilder.js';

const LIGHTING_THEMES = {
  day: { sky: '#d9eae7', fogNear: 360, fogFar: 780, hemiSky: 0xffffff, hemiGround: 0x627c5b, hemiInt: 1.25, sunColor: 0xfff3db, sunInt: 2.5, exposure: 1.06 },
  golden: { sky: '#ebd1b0', fogNear: 310, fogFar: 700, hemiSky: 0xffe4bd, hemiGround: 0x5c5e44, hemiInt: 1.08, sunColor: 0xffae5c, sunInt: 2.7, exposure: 1.04 },
  night: { sky: '#0b1822', fogNear: 280, fogFar: 650, hemiSky: 0x8fb0d6, hemiGround: 0x1a2c22, hemiInt: 0.72, sunColor: 0xaac4eb, sunInt: 1.1, exposure: 1.08 },
};

const ColorGradingShader = {
  uniforms: {
    tDiffuse: { value: null },
    uContrast: { value: 1.06 },
    uVibrance: { value: 0.16 },
    uTintWarmth: { value: 0.04 },
    uShadowTint: { value: new THREE.Color(0.95, 1.0, 0.98) },
    uHighlightTint: { value: new THREE.Color(1.03, 1.01, 0.96) },
    uVignette: { value: 0.16 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uContrast;
    uniform float uVibrance;
    uniform float uTintWarmth;
    uniform vec3 uShadowTint;
    uniform vec3 uHighlightTint;
    uniform float uVignette;
    varying vec2 vUv;
    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);
      vec3 col = max(texel.rgb, vec3(0.0));
      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      float hiMask = clamp(luma * 1.1, 0.0, 1.0);
      col *= mix(uShadowTint, uHighlightTint, hiMask);
      col.r += uTintWarmth * 0.025 * hiMask;
      col.b -= uTintWarmth * 0.015 * hiMask;
      float maxC = max(col.r, max(col.g, col.b));
      float minC = min(col.r, min(col.g, col.b));
      float sat = maxC - minC;
      col = mix(vec3(luma), col, 1.0 + uVibrance * (1.0 - clamp(sat, 0.0, 1.0)));
      col = max(vec3(0.0), (col - 0.18) * uContrast + 0.18);
      vec2 centered = vUv - 0.5;
      float vig = 1.0 - dot(centered, centered) * uVignette * 2.2;
      col *= clamp(vig, 0.72, 1.0);
      gl_FragColor = vec4(col, texel.a);
    }
  `,
};

function createVolumetricShaftMaterial(colorHex, opacity = 0.085) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: opacity },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vec3 viewDir = normalize(vViewPos);
        float edge = pow(abs(dot(normalize(vNormalView), viewDir)), 2.15);
        float vFade = smoothstep(0.02, 0.35, vUv.y) * (1.0 - smoothstep(0.68, 1.0, vUv.y));
        float shimmer = 0.88 + 0.12 * sin(uTime * 0.9 + vUv.x * 12.566);
        float alpha = edge * vFade * uOpacity * shimmer;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

export default function CampusScene({
  buildings,
  zones,
  selectedBuilding,
  selectedFloor,
  explodeFloors,
  activeCategory,
  settings,
  flyoverActive,
  focusSpin,
  onSelectBuilding,
  onHoverBuilding,
  onSelectRoom,
  onInteriorRooms,
  onMeasurePoints,
  onReady,
}) {
  const hostRef = useRef(null);
  const ringRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const buildingGroupsRef = useRef({});
  const interiorMountRef = useRef(null);
  const roomHitsRef = useRef([]);
  const circulationRef = useRef(null);
  const texRef = useRef(null);
  const matSetRef = useRef(null);
  const sunRef = useRef(null);
  const hemiRef = useRef(null);
  const sceneRef = useRef(null);
  const bloomPassRef = useRef(null);
  const gradePassRef = useRef(null);
  const volumetricGroupRef = useRef(null);
  const volumetricMatsRef = useRef([]);
  const walkYRef = useRef(2.6);

  const selectCb = useRef(onSelectBuilding);
  const hoverCb = useRef(onHoverBuilding);
  const roomCb = useRef(onSelectRoom);
  const roomsListCb = useRef(onInteriorRooms);
  const measureCb = useRef(onMeasurePoints);
  const walkRef = useRef(settings.walkMode);
  const measureModeRef = useRef(settings.measureMode);
  const flyoverRef = useRef(flyoverActive);

  selectCb.current = onSelectBuilding;
  hoverCb.current = onHoverBuilding;
  roomCb.current = onSelectRoom;
  roomsListCb.current = onInteriorRooms;
  measureCb.current = onMeasurePoints;
  walkRef.current = settings.walkMode;
  measureModeRef.current = settings.measureMode;
  flyoverRef.current = flyoverActive;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const isHigh = settings.quality !== 'balanced';
    const theme = LIGHTING_THEMES[settings.lighting] || LIGHTING_THEMES.day;
    const viewMode = settings.viewMode || 'standard';
    const showBuildings = viewMode !== 'landscape_only';
    const showLandscape = viewMode !== 'buildings_only';

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(theme.sky);
    scene.fog = new THREE.Fog(theme.sky, theme.fogNear, theme.fogFar);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      45,
      host.clientWidth / Math.max(1, host.clientHeight),
      0.5,
      1500
    );
    camera.position.set(0, 235, 290);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isHigh ? 2 : 1.25));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = theme.exposure;
    host.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.maxPolarAngle = Math.PI / 2.04;
    controls.minDistance = 6;
    controls.maxDistance = 520;
    controls.target.set(0, 0, -68);
    controls.autoRotate = Boolean(settings.autoOrbit || focusSpin);
    controls.autoRotateSpeed = focusSpin ? 1.65 : 0.45;
    controlsRef.current = controls;

    const tex = createCampusTextures(settings.lighting);
    texRef.current = tex;

    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(720, 32, 20),
      new THREE.MeshBasicMaterial({ map: tex.skyTex, side: THREE.BackSide, fog: false })
    );
    skyDome.position.set(0, 0, -80);
    scene.add(skyDome);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(60, 24, 16),
        new THREE.MeshBasicMaterial({ map: tex.skyTex, side: THREE.BackSide })
      )
    );
    // Bright HDR solar/lunar reflection disk + warm sandstone/emerald ground bounce for crisp glass/water/gold speculars
    const envOrb = new THREE.Mesh(
      new THREE.SphereGeometry(6.5, 16, 12),
      new THREE.MeshBasicMaterial({
        color:
          settings.lighting === 'night'
            ? new THREE.Color(1.4, 2.0, 3.2)
            : settings.lighting === 'golden'
            ? new THREE.Color(7.5, 4.4, 1.8)
            : new THREE.Color(7.0, 6.6, 5.4),
      })
    );
    envOrb.position.set(-28, settings.lighting === 'golden' ? 14 : 32, 20);
    envScene.add(envOrb);
    const bounceDisk = new THREE.Mesh(
      new THREE.CircleGeometry(55, 24),
      new THREE.MeshBasicMaterial({
        color: settings.lighting === 'night' ? '#0f1f19' : '#7b8a66',
        side: THREE.DoubleSide,
      })
    );
    bounceDisk.rotation.x = -Math.PI / 2;
    bounceDisk.position.y = -20;
    envScene.add(bounceDisk);
    const envRT = pmrem.fromScene(envScene, 0.035);
    scene.environment = envRT.texture;
    scene.environmentIntensity = settings.lighting === 'night' ? 0.48 : 0.92;
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight(theme.hemiSky, theme.hemiGround, theme.hemiInt);
    scene.add(hemi);
    hemiRef.current = hemi;

    const sun = new THREE.DirectionalLight(theme.sunColor, theme.sunInt);
    sun.position.set(-150, 210, 140);
    sun.castShadow = true;
    const smSize = isHigh ? 2048 : 1024;
    sun.shadow.mapSize.set(smSize, smSize);
    sun.shadow.camera.left = -250;
    sun.shadow.camera.right = 250;
    sun.shadow.camera.top = 250;
    sun.shadow.camera.bottom = -250;
    sun.shadow.camera.near = 20;
    sun.shadow.camera.far = 650;
    sun.shadow.bias = -0.0004;
    scene.add(sun);
    sunRef.current = sun;

    const fillLight = new THREE.DirectionalLight(
      settings.lighting === 'night' ? 0x456b99 : 0xc6e2ff,
      settings.lighting === 'night' ? 0.35 : 0.62
    );
    fillLight.position.set(170, 110, -140);
    scene.add(fillLight);

    let composer = null;
    bloomPassRef.current = null;
    gradePassRef.current = null;
    if (isHigh) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));

      const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(host.clientWidth, host.clientHeight),
        settings.lighting === 'night' ? 0.54 : settings.lighting === 'golden' ? 0.28 : 0.16,
        0.58,
        settings.lighting === 'night' ? 0.8 : settings.lighting === 'golden' ? 0.92 : 1.02
      );
      bloomPass.enabled = settings.bloom !== false;
      bloomPassRef.current = bloomPass;
      composer.addPass(bloomPass);

      const gradePass = new ShaderPass(ColorGradingShader);
      if (settings.lighting === 'night') {
        gradePass.uniforms.uContrast.value = 1.09;
        gradePass.uniforms.uVibrance.value = 0.2;
        gradePass.uniforms.uTintWarmth.value = -0.2;
        gradePass.uniforms.uShadowTint.value.set(0.88, 0.96, 1.08);
        gradePass.uniforms.uHighlightTint.value.set(1.06, 0.98, 0.88);
        gradePass.uniforms.uVignette.value = 0.24;
      } else if (settings.lighting === 'golden') {
        gradePass.uniforms.uContrast.value = 1.08;
        gradePass.uniforms.uVibrance.value = 0.22;
        gradePass.uniforms.uTintWarmth.value = 0.55;
        gradePass.uniforms.uShadowTint.value.set(0.95, 0.92, 0.98);
        gradePass.uniforms.uHighlightTint.value.set(1.08, 0.99, 0.86);
        gradePass.uniforms.uVignette.value = 0.18;
      } else {
        gradePass.uniforms.uContrast.value = 1.05;
        gradePass.uniforms.uVibrance.value = 0.15;
        gradePass.uniforms.uTintWarmth.value = 0.12;
        gradePass.uniforms.uShadowTint.value.set(0.95, 1.0, 0.98);
        gradePass.uniforms.uHighlightTint.value.set(1.03, 1.01, 0.96);
        gradePass.uniforms.uVignette.value = 0.14;
      }
      gradePass.enabled = settings.colorGrading !== false;
      gradePassRef.current = gradePass;
      composer.addPass(gradePass);

      composer.addPass(new OutputPass());
    }

    const M = makeMaterialSet(tex, settings.lighting, viewMode);
    matSetRef.current = M;

    const root = new THREE.Group();
    scene.add(root);

    const outerGround = new THREE.Mesh(new THREE.PlaneGeometry(920, 920), M.forestGround);
    outerGround.rotation.x = -Math.PI / 2;
    outerGround.position.set(0, -0.18, -80);
    outerGround.receiveShadow = true;
    root.add(outerGround);

    const mainGround = new THREE.Mesh(new THREE.PlaneGeometry(285, 285), M.grass);
    mainGround.rotation.x = -Math.PI / 2;
    mainGround.position.set(0, 0, -162.3);
    mainGround.receiveShadow = true;
    root.add(mainGround);

    const girlsGround = new THREE.Mesh(new THREE.PlaneGeometry(176, 115), M.grass);
    girlsGround.rotation.x = -Math.PI / 2;
    girlsGround.position.set(0, 0, 77.5);
    girlsGround.receiveShadow = true;
    root.add(girlsGround);

    const groundPickTargets = [outerGround, mainGround, girlsGround];

    if (settings.showDimensions || viewMode === 'boundary') {
      const mainGrid = new THREE.GridHelper(284.6, 20, 0xd4af5a, 0x9ab09e);
      mainGrid.position.set(0, 0.16, -162.3);
      mainGrid.material.transparent = true;
      mainGrid.material.opacity = viewMode === 'boundary' ? 0.42 : 0.18;
      root.add(mainGrid);

      const bMat = new THREE.LineBasicMaterial({ color: '#e5be63' });
      const addRectOutline = (w, d, cx, cz) => {
        const pts = [
          new THREE.Vector3(cx - w / 2, 0.5, cz - d / 2),
          new THREE.Vector3(cx + w / 2, 0.5, cz - d / 2),
          new THREE.Vector3(cx + w / 2, 0.5, cz + d / 2),
          new THREE.Vector3(cx - w / 2, 0.5, cz + d / 2),
          new THREE.Vector3(cx - w / 2, 0.5, cz - d / 2),
        ];
        root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), bMat));
      };
      addRectOutline(284.6, 284.6, 0, -162.3);
      addRectOutline(176, 115, 0, 77.5);
    }

    let animatedVehicles = [];
    let fountainSprays = [];
    if (showLandscape) {
      const roadRes = buildRoadsAndBoulevard(root, M);
      animatedVehicles = roadRes.animatedVehicles;
      fountainSprays = roadRes.fountainSprays;
      if (settings.showTrees) buildLandscape(root, M);
    }
    if (showBuildings || viewMode === 'boundary') {
      buildCampusBoundariesAndGates(root, settings.showPrivacyWall, M);
    }

    const circGroup = buildCirculationOverlay(root);
    circGroup.visible = Boolean(settings.showCirculation);
    circulationRef.current = circGroup;

    // Volumetric Sun & Lantern Light Shafts
    const volumetricGroup = new THREE.Group();
    volumetricGroup.visible = settings.volumetrics !== false && viewMode !== 'wireframe';
    root.add(volumetricGroup);
    volumetricGroupRef.current = volumetricGroup;

    const beamSpecs =
      settings.lighting === 'night'
        ? [
            { x: 48, z: -152, topR: 7, botR: 18, h: 78, color: '#ffd98a', op: 0.08 },
            { x: 0, z: -20, topR: 5, botR: 15, h: 62, color: '#ffe3a3', op: 0.065 },
            { x: 0, z: 20, topR: 5, botR: 15, h: 62, color: '#ffe3a3', op: 0.065 },
            { x: 112, z: -68, topR: 6, botR: 16, h: 66, color: '#ffd685', op: 0.06 },
          ]
        : [
            { x: 48, z: -152, topR: 12, botR: 36, h: 170, color: settings.lighting === 'golden' ? '#ffbe6b' : '#fff3d4', op: settings.lighting === 'golden' ? 0.105 : 0.06 },
            { x: 0, z: 0, topR: 11, botR: 34, h: 155, color: settings.lighting === 'golden' ? '#ffc478' : '#fff6de', op: settings.lighting === 'golden' ? 0.085 : 0.048 },
            { x: 112, z: -68, topR: 10, botR: 28, h: 145, color: settings.lighting === 'golden' ? '#ffbe6b' : '#fff3d4', op: settings.lighting === 'golden' ? 0.08 : 0.045 },
            { x: 0, z: 54, topR: 10, botR: 28, h: 145, color: settings.lighting === 'golden' ? '#ffc478' : '#fff6de', op: settings.lighting === 'golden' ? 0.08 : 0.045 },
          ];

    const initSunQuat = new THREE.Quaternion();
    if (settings.lighting !== 'night') {
      const hour = Number(settings.sunHour) || 12;
      const norm = Math.max(0, Math.min(1, (hour - 6) / 14));
      const angle = norm * Math.PI;
      const sx = -Math.cos(angle) * 240;
      const sy = Math.max(24, Math.sin(angle) * 230);
      const sz = 110 + Math.sin(angle) * 35;
      initSunQuat.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(sx, sy, sz).normalize()
      );
    }

    const vMats = [];
    const beamGeomCache = [];
    beamSpecs.forEach((sp) => {
      const mat = createVolumetricShaftMaterial(sp.color, sp.op);
      const geom = new THREE.CylinderGeometry(sp.topR, sp.botR, sp.h, 24, 1, true);
      geom.translate(0, sp.h / 2, 0);
      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.set(sp.x, 0.2, sp.z);
      mesh.quaternion.copy(initSunQuat);
      mesh.renderOrder = 3;
      volumetricGroup.add(mesh);
      vMats.push(mat);
      beamGeomCache.push(geom);
    });
    volumetricMatsRef.current = vMats;

    const clickable = [];
    const groupMap = {};
    const zoneColorMap = Object.fromEntries(zones.map((z) => [z.id, z.color]));

    if (showBuildings) {
      buildings.forEach((b) => {
        const matchesCat = activeCategory === 'all' || b.category === activeCategory;
        const { group, hit } = buildBuildingEntity(
          root,
          b,
          M,
          zoneColorMap[b.zone],
          settings.sportsMode,
          fountainSprays
        );
        groupMap[b.id] = group;

        if (!matchesCat) {
          group.traverse((o) => {
            if (o.isMesh && o.material && o !== hit) {
              o.material = o.material.clone();
              o.material.transparent = true;
              o.material.opacity = 0.22;
            }
          });
        }
        clickable.push(hit);

        if (settings.labels && matchesCat) {
          const sprite = createBuildingLabel(b, zoneColorMap[b.zone]);
          root.add(sprite);
          clickable.push(sprite);
        }
      });
    }
    buildingGroupsRef.current = groupMap;

    const interiorMount = new THREE.Group();
    root.add(interiorMount);
    interiorMountRef.current = interiorMount;

    const ringMesh = new THREE.Mesh(
      new THREE.RingGeometry(0.88, 1.0, 48),
      new THREE.MeshBasicMaterial({ color: '#e5be63', transparent: true, opacity: 0.9, side: THREE.DoubleSide })
    );
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.55;
    ringMesh.visible = false;
    root.add(ringMesh);
    ringRef.current = ringMesh;

    const measureGroup = new THREE.Group();
    root.add(measureGroup);
    let measurePoints = [];

    const updateMeasureVisuals = () => {
      while (measureGroup.children.length) {
        const c = measureGroup.children.pop();
        c.geometry?.dispose();
        c.material?.dispose();
      }
      measurePoints.forEach((pt) => {
        const pin = new THREE.Mesh(
          new THREE.CylinderGeometry(0.6, 0.6, 5, 16),
          new THREE.MeshBasicMaterial({ color: '#f5cc64' })
        );
        pin.position.set(pt.x, 2.5, pt.z);
        measureGroup.add(pin);
      });
      if (measurePoints.length === 2) {
        const lineGeom = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(measurePoints[0].x, 1.4, measurePoints[0].z),
          new THREE.Vector3(measurePoints[1].x, 1.4, measurePoints[1].z),
        ]);
        measureGroup.add(new THREE.Line(lineGeom, new THREE.LineBasicMaterial({ color: '#ffdf78' })));
      }
      measureCb.current?.(measurePoints);
    };

    let fly = null;
    const cancelFly = () => {
      fly = null;
    };
    controls.addEventListener('start', cancelFly);

    const flyTo = (targetArr, posArr) => {
      fly = {
        startTime: performance.now(),
        duration: 850,
        fromTarget: controls.target.clone(),
        toTarget: new THREE.Vector3(...targetArr),
        fromPos: camera.position.clone(),
        toPos: new THREE.Vector3(...posArr),
      };
    };

    onReady?.({
      flyTo,
      overview: () => {
        walkYRef.current = 2.6;
        flyTo([0, 0, -68], [0, 235, 290]);
      },
      enterWalkMode: (customPos = null, customTarget = null) => {
        fly = null;
        if (customPos && customTarget) {
          walkYRef.current = customPos[1];
          camera.position.set(...customPos);
          controls.target.set(...customTarget);
        } else {
          walkYRef.current = 2.6;
          camera.position.set(0, 2.6, 6);
          controls.target.set(0, 2.6, -24);
        }
        controls.update();
      },
      clearMeasure: () => {
        measurePoints = [];
        updateMeasureVisuals();
      },
      takeSnapshot: () => {
        if (composer) composer.render();
        else renderer.render(scene, camera);
        return renderer.domElement.toDataURL('image/png');
      },
    });

    const keys = new Set();
    const onKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      keys.add(e.code);
    };
    const onKeyUp = (e) => keys.delete(e.code);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = null;

    const getPointerCoords = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e) => {
      downPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e) => {
      if (!downPos) return;
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      downPos = null;
      if (dist > 6) return;

      getPointerCoords(e);
      raycaster.setFromCamera(pointer, camera);

      if (measureModeRef.current) {
        const gHits = raycaster.intersectObjects(groundPickTargets, false);
        if (gHits.length) {
          const pt = gHits[0].point;
          if (measurePoints.length >= 2) measurePoints = [];
          measurePoints = [...measurePoints, { x: pt.x, z: pt.z }];
          updateMeasureVisuals();
        }
        return;
      }

      // Check room hotspots inside active cutaway first
      if (roomHitsRef.current.length) {
        const rHits = raycaster.intersectObjects(roomHitsRef.current, false);
        const room = rHits.find((h) => h.object.userData?.room)?.object.userData.room;
        if (room) {
          roomCb.current?.(room);
          return;
        }
      }

      const hits = raycaster.intersectObjects(clickable, false);
      const hit = hits.find((h) => h.object.userData?.building)?.object.userData.building || null;
      if (hit) selectCb.current?.(hit);
    };

    const onPointerMove = (e) => {
      if (measureModeRef.current) {
        renderer.domElement.style.cursor = 'crosshair';
        return;
      }
      getPointerCoords(e);
      raycaster.setFromCamera(pointer, camera);
      if (roomHitsRef.current.length) {
        const rHits = raycaster.intersectObjects(roomHitsRef.current, false);
        if (rHits.length) {
          renderer.domElement.style.cursor = 'pointer';
          return;
        }
      }
      const hits = raycaster.intersectObjects(clickable, false);
      const hit = hits.find((h) => h.object.userData?.building)?.object.userData.building || null;
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
      hoverCb.current?.(hit);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer?.setSize(w, h);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    let raf = 0;
    let lastTime = performance.now();
    const forward = new THREE.Vector3();
    const right = new THREE.Vector3();

    const animate = (now) => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (flyoverRef.current) {
        const t = now * 0.00022;
        camera.position.set(Math.sin(t) * 195, 85 + Math.sin(t * 2) * 26, -65 + Math.cos(t) * 215);
        controls.target.set(0, 6, -65);
      } else if (fly) {
        const t = Math.min(1, (now - fly.startTime) / fly.duration);
        const ease = 1 - Math.pow(1 - t, 3);
        controls.target.lerpVectors(fly.fromTarget, fly.toTarget, ease);
        camera.position.lerpVectors(fly.fromPos, fly.toPos, ease);
        if (t >= 1) fly = null;
      }

      if (walkRef.current) {
        const speed = 24 * dt;
        camera.getWorldDirection(forward);
        forward.y = 0;
        forward.normalize();
        right.crossVectors(forward, camera.up).normalize();
        const move = new THREE.Vector3();
        if (keys.has('KeyW') || keys.has('ArrowUp')) move.add(forward);
        if (keys.has('KeyS') || keys.has('ArrowDown')) move.sub(forward);
        if (keys.has('KeyD') || keys.has('ArrowRight')) move.add(right);
        if (keys.has('KeyA') || keys.has('ArrowLeft')) move.sub(right);
        if (move.lengthSq() > 0) {
          move.normalize().multiplyScalar(speed);
          camera.position.add(move);
          controls.target.add(move);
        }
        camera.position.y = walkYRef.current;
      }

      if (ringMesh.visible) {
        const pulse = 1 + Math.sin(now * 0.004) * 0.03;
        ringMesh.scale.set(ringMesh.userData.rx * pulse, ringMesh.userData.rz * pulse, 1);
      }

      // Animate water ripples, fountain sprays, volumetric shimmer, and boulevard traffic
      tex.waterNormalTex.offset.x = (now * 0.000035) % 1;
      tex.waterNormalTex.offset.y = (now * 0.000024) % 1;
      const tSec = now * 0.001;
      vMats.forEach((vm) => {
        vm.uniforms.uTime.value = tSec;
      });
      fountainSprays.forEach((jet, idx) => {
        const s = 0.88 + Math.sin(now * 0.008 + idx) * 0.16;
        jet.scale.set(1, s, 1);
      });
      animatedVehicles.forEach((v) => {
        v.position.x += (v.userData.speed || 0) * dt;
        if (v.position.x > 250) v.position.x = -250;
        if (v.position.x < -250) v.position.x = 250;
      });

      controls.update();
      if (composer) composer.render();
      else renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      controls.removeEventListener('start', cancelFly);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      controls.dispose();
      envRT.dispose();
      vMats.forEach((vm) => vm.dispose());
      beamGeomCache.forEach((g) => g.dispose());
      composer?.dispose();
      renderer.dispose();
      tex.disposeAll();
      root.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [
    buildings,
    zones,
    activeCategory,
    settings.lighting,
    settings.viewMode,
    settings.sportsMode,
    settings.quality,
    settings.labels,
    settings.showPrivacyWall,
    settings.showTrees,
    settings.showDimensions,
  ]);

  // Real-time Sun Path Slider updates without rebuilding scene
  useEffect(() => {
    const sun = sunRef.current;
    const hemi = hemiRef.current;
    const scene = sceneRef.current;
    if (!sun || !hemi || !scene || settings.lighting === 'night') return;

    const hour = Number(settings.sunHour) || 12;
    const norm = Math.max(0, Math.min(1, (hour - 6) / 14)); // 6:00 -> 20:00
    const angle = norm * Math.PI;
    const x = -Math.cos(angle) * 240;
    const y = Math.max(24, Math.sin(angle) * 230);
    const z = 110 + Math.sin(angle) * 35;
    sun.position.set(x, y, z);

    const lowSun = 1 - Math.sin(angle);
    sun.color.setHSL(0.08 + (1 - lowSun) * 0.04, 0.25 + lowSun * 0.65, 0.72 + (1 - lowSun) * 0.2);
    sun.intensity = 1.6 + Math.sin(angle) * 1.15;
    hemi.intensity = 0.85 + Math.sin(angle) * 0.5;

    // Tilt volumetric shafts dynamically toward the live sun vector
    if (volumetricGroupRef.current) {
      const sunDir = new THREE.Vector3(x, y, z).normalize();
      const up = new THREE.Vector3(0, 1, 0);
      const q = new THREE.Quaternion().setFromUnitVectors(up, sunDir);
      volumetricGroupRef.current.children.forEach((beam) => beam.quaternion.copy(q));
    }
  }, [settings.sunHour, settings.lighting]);

  // Real-time Bloom, Volumetrics & Color Grading toggles without rebuilding scene
  useEffect(() => {
    if (bloomPassRef.current) bloomPassRef.current.enabled = settings.bloom !== false;
    if (gradePassRef.current) gradePassRef.current.enabled = settings.colorGrading !== false;
    if (volumetricGroupRef.current) {
      volumetricGroupRef.current.visible =
        settings.volumetrics !== false && settings.viewMode !== 'wireframe';
    }
  }, [settings.bloom, settings.volumetrics, settings.colorGrading, settings.viewMode]);

  // Dynamic Atmospheric Mist adjustment without rebuilding scene
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene?.fog) return;
    const theme = LIGHTING_THEMES[settings.lighting] || LIGHTING_THEMES.day;
    scene.fog.near = settings.mist ? 95 : theme.fogNear;
    scene.fog.far = settings.mist ? 380 : theme.fogFar;
  }, [settings.mist, settings.lighting]);

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = Boolean(settings.autoOrbit || focusSpin);
      controlsRef.current.autoRotateSpeed = focusSpin ? 1.65 : 0.45;
    }
  }, [settings.autoOrbit, focusSpin]);

  useEffect(() => {
    if (circulationRef.current) {
      circulationRef.current.visible = Boolean(settings.showCirculation);
    }
  }, [settings.showCirculation]);

  useEffect(() => {
    const ring = ringRef.current;
    const mount = interiorMountRef.current;
    const groups = buildingGroupsRef.current;
    const tex = texRef.current;
    const M = matSetRef.current;
    if (!ring || !mount) return;

    Object.values(groups).forEach((grp) => {
      if (grp) grp.visible = true;
    });
    roomHitsRef.current = [];

    while (mount.children.length) {
      const child = mount.children.pop();
      child.traverse?.((o) => {
        o.geometry?.dispose();
        if (o.material) {
          if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
          else o.material.dispose();
        }
      });
    }

    if (selectedBuilding) {
      ring.visible = true;
      ring.position.set(Number(selectedBuilding.x) || 0, 0.55, Number(selectedBuilding.z) || 0);
      ring.rotation.z = -((Number(selectedBuilding.rotDeg) || 0) * Math.PI) / 180;
      ring.userData.rx = Math.max(8, Number(selectedBuilding.w) || 20) * 0.62;
      ring.userData.rz = Math.max(8, Number(selectedBuilding.d) || 16) * 0.62;
      ring.scale.set(ring.userData.rx, ring.userData.rz, 1);

      const isIndoorCapable = !['stadium', 'courts', 'pitch'].includes(selectedBuilding.archType);
      if ((selectedFloor || explodeFloors) && isIndoorCapable && tex && M) {
        if (groups[selectedBuilding.id]) {
          groups[selectedBuilding.id].visible = false;
        }
        const { rooms, roomHitboxes } = buildBuildingInterior(
          mount,
          selectedBuilding,
          selectedFloor || 1,
          tex,
          M,
          Boolean(explodeFloors)
        );
        roomHitsRef.current = roomHitboxes;
        roomsListCb.current?.(rooms);
      } else {
        roomsListCb.current?.([]);
      }
    } else {
      ring.visible = false;
      roomsListCb.current?.([]);
    }
  }, [selectedBuilding, selectedFloor, explodeFloors]);

  return <div className="scene" ref={hostRef} />;
}

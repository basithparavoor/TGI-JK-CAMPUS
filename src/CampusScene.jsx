import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { createCampusTextures } from './textures.js';
import {
  makeMaterialSet,
  buildBuildingEntity,
  buildPerimeterAndGates,
  buildRoadsAndSite,
  buildLandscape,
  createBuildingLabel,
} from './builders.js';
import { buildBuildingInterior } from './interiorBuilder.js';

const LIGHTING_THEMES = {
  day: {
    sky: '#e5ece8',
    fogNear: 360,
    fogFar: 820,
    hemiSky: 0xffffff,
    hemiGround: 0x627c5b,
    hemiInt: 1.32,
    sunColor: 0xfff2d6,
    sunInt: 2.5,
    sunPos: [-160, 210, 150],
    exposure: 1.07,
  },
  golden: {
    sky: '#eec99f',
    fogNear: 320,
    fogFar: 740,
    hemiSky: 0xffe4bd,
    hemiGround: 0x5c5e44,
    hemiInt: 1.12,
    sunColor: 0xffae5c,
    sunInt: 2.75,
    sunPos: [-220, 88, 120],
    exposure: 1.05,
  },
  night: {
    sky: '#0a1622',
    fogNear: 280,
    fogFar: 680,
    hemiSky: 0x8fb0d6,
    hemiGround: 0x1a2c22,
    hemiInt: 0.72,
    sunColor: 0xaac4eb,
    sunInt: 1.12,
    sunPos: [120, 180, -110],
    exposure: 1.1,
  },
};

export default function CampusScene({
  buildings,
  zones,
  selectedBuilding,
  selectedFloor,
  activeZone,
  activeCategory,
  settings,
  flyoverActive,
  onSelectBuilding,
  onHoverBuilding,
  onMeasurePoints,
  onReady,
}) {
  const hostRef = useRef(null);
  const ringRef = useRef(null);
  const controlsRef = useRef(null);
  const buildingGroupsRef = useRef({});
  const interiorMountRef = useRef(null);
  const texRef = useRef(null);
  const matSetRef = useRef(null);

  const selectCb = useRef(onSelectBuilding);
  const hoverCb = useRef(onHoverBuilding);
  const measureCb = useRef(onMeasurePoints);
  const walkRef = useRef(settings.walkMode);
  const measureModeRef = useRef(settings.measureMode);
  const flyoverRef = useRef(flyoverActive);

  selectCb.current = onSelectBuilding;
  hoverCb.current = onHoverBuilding;
  measureCb.current = onMeasurePoints;
  walkRef.current = settings.walkMode;
  measureModeRef.current = settings.measureMode;
  flyoverRef.current = flyoverActive;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const theme = LIGHTING_THEMES[settings.lighting] || LIGHTING_THEMES.day;
    const viewMode = settings.viewMode || 'standard';
    const showBuildings = viewMode !== 'landscape_only';
    const showLandscape = viewMode !== 'buildings_only';

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(theme.sky);
    scene.fog = new THREE.Fog(theme.sky, theme.fogNear, theme.fogFar);

    const camera = new THREE.PerspectiveCamera(
      40,
      host.clientWidth / Math.max(1, host.clientHeight),
      0.5,
      1500
    );
    camera.position.set(-198, 138, 210);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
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
    controls.minDistance = 12;
    controls.maxDistance = 460;
    controls.target.set(0, 2, 4);
    controls.autoRotate = Boolean(settings.autoOrbit);
    controls.autoRotateSpeed = 0.45;
    controlsRef.current = controls;

    const tex = createCampusTextures(settings.lighting);
    texRef.current = tex;

    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(700, 32, 20),
      new THREE.MeshBasicMaterial({ map: tex.skyTex, side: THREE.BackSide, fog: false })
    );
    scene.add(skyDome);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(60, 24, 16),
        new THREE.MeshBasicMaterial({ map: tex.skyTex, side: THREE.BackSide })
      )
    );
    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = settings.lighting === 'night' ? 0.38 : 0.72;
    pmrem.dispose();

    scene.add(new THREE.HemisphereLight(theme.hemiSky, theme.hemiGround, theme.hemiInt));
    const sun = new THREE.DirectionalLight(theme.sunColor, theme.sunInt);
    sun.position.set(...theme.sunPos);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -185;
    sun.shadow.camera.right = 185;
    sun.shadow.camera.top = 185;
    sun.shadow.camera.bottom = -185;
    sun.shadow.camera.near = 25;
    sun.shadow.camera.far = 560;
    sun.shadow.bias = -0.00035;
    scene.add(sun);

    // Cool opposite-azimuth sky fill light for crisp 3D sculptural relief on shaded facades
    const fillLight = new THREE.DirectionalLight(settings.lighting === 'night' ? 0x456b99 : 0xc6e2ff, settings.lighting === 'night' ? 0.35 : 0.65);
    fillLight.position.set(170, 110, -140);
    scene.add(fillLight);

    // Post-processing studio pipeline: Render + Subtle Selective Bloom + ACES Output
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(host.clientWidth, host.clientHeight),
      settings.lighting === 'night' ? 0.42 : 0.2,
      0.55,
      settings.lighting === 'night' ? 0.72 : 0.88
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());

    const M = makeMaterialSet(tex, settings.lighting, viewMode);
    matSetRef.current = M;

    const root = new THREE.Group();
    scene.add(root);

    // Outer forest meadow + 20-acre square site (284.6m × 284.6m)
    const outerGround = new THREE.Mesh(new THREE.PlaneGeometry(860, 860), M.forestGround);
    outerGround.rotation.x = -Math.PI / 2;
    outerGround.position.y = -0.18;
    outerGround.receiveShadow = true;
    root.add(outerGround);

    const campusGround = new THREE.Mesh(new THREE.PlaneGeometry(285, 285), M.grass);
    campusGround.rotation.x = -Math.PI / 2;
    campusGround.receiveShadow = true;
    root.add(campusGround);

    const groundPickTargets = [outerGround, campusGround];

    if (settings.showDimensions || viewMode === 'boundary') {
      const grid = new THREE.GridHelper(284.6, 20, 0x2a9bb0, 0x9ab09e);
      grid.position.y = 0.16;
      grid.material.transparent = true;
      grid.material.opacity = viewMode === 'boundary' ? 0.42 : 0.18;
      root.add(grid);
    }

    if (showLandscape) {
      buildRoadsAndSite(root, M);
      if (settings.showTrees) buildLandscape(root, M);
    }
    if (showBuildings || viewMode === 'boundary') {
      buildPerimeterAndGates(root, settings.showPrivacyWall, M);
    }

    const clickable = [];
    const groupMap = {};
    const zoneColorMap = Object.fromEntries(zones.map((z) => [z.id, z.color]));

    if (showBuildings) {
      buildings.forEach((b) => {
        const matchesFilter =
          (activeZone === 'all' || b.zone === activeZone) &&
          (activeCategory === 'all' || b.category === activeCategory);
        const { group, hit } = buildBuildingEntity(root, b, M);
        groupMap[b.id] = group;

        if (!matchesFilter) {
          group.traverse((o) => {
            if (o.isMesh && o.material && o !== hit) {
              o.material = o.material.clone();
              o.material.transparent = true;
              o.material.opacity = 0.22;
            }
          });
        }
        clickable.push(hit);

        if (settings.labels && matchesFilter) {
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
      new THREE.MeshBasicMaterial({ color: '#39b6cb', transparent: true, opacity: 0.92, side: THREE.DoubleSide })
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
          new THREE.MeshBasicMaterial({ color: '#39b6cb' })
        );
        pin.position.set(pt.x, 2.5, pt.z);
        measureGroup.add(pin);
      });
      if (measurePoints.length === 2) {
        const lineGeom = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(measurePoints[0].x, 1.4, measurePoints[0].z),
          new THREE.Vector3(measurePoints[1].x, 1.4, measurePoints[1].z),
        ]);
        measureGroup.add(new THREE.Line(lineGeom, new THREE.LineBasicMaterial({ color: '#5be2f5' })));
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
      overview: () => flyTo([0, 2, 4], [-198, 138, 210]),
      enterWalkMode: () => {
        fly = null;
        camera.position.set(-26, 2.6, 134);
        controls.target.set(-14, 2.6, 95);
        controls.update();
      },
      clearMeasure: () => {
        measurePoints = [];
        updateMeasureVisuals();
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
      composer.setSize(w, h);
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
        camera.position.set(Math.sin(t) * 195, 86 + Math.sin(t * 2) * 24, Math.cos(t) * 210);
        controls.target.set(0, 6, 0);
      } else if (fly) {
        const t = Math.min(1, (now - fly.startTime) / fly.duration);
        const ease = 1 - Math.pow(1 - t, 3);
        controls.target.lerpVectors(fly.fromTarget, fly.toTarget, ease);
        camera.position.lerpVectors(fly.fromPos, fly.toPos, ease);
        if (t >= 1) fly = null;
      }

      if (walkRef.current) {
        const speed = 28 * dt;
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
        camera.position.y = 2.6;
      }

      if (ringMesh.visible) {
        const pulse = 1 + Math.sin(now * 0.004) * 0.03;
        ringMesh.scale.set(ringMesh.userData.rx * pulse, ringMesh.userData.rz * pulse, 1);
      }

      // Subtle animated water ripples
      tex.waterNormalTex.offset.x = (now * 0.00003) % 1;
      tex.waterNormalTex.offset.y = (now * 0.00002) % 1;

      controls.update();
      composer.render();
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
      composer.dispose();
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
    activeZone,
    activeCategory,
    settings.lighting,
    settings.viewMode,
    settings.labels,
    settings.showPrivacyWall,
    settings.showTrees,
    settings.showDimensions,
  ]);

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = Boolean(settings.autoOrbit);
    }
  }, [settings.autoOrbit]);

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
      ring.userData.rx = Math.max(8, Number(selectedBuilding.w) || 20) * 0.62;
      ring.userData.rz = Math.max(8, Number(selectedBuilding.d) || 16) * 0.62;
      ring.scale.set(ring.userData.rx, ring.userData.rz, 1);

      const isIndoorCapable = !['stadium', 'courts', 'pitch'].includes(selectedBuilding.archType);
      if (selectedFloor && isIndoorCapable && tex && M) {
        if (groups[selectedBuilding.id]) {
          groups[selectedBuilding.id].visible = false;
        }
        buildBuildingInterior(mount, selectedBuilding, selectedFloor, tex, M);
      }
    } else {
      ring.visible = false;
    }
  }, [selectedBuilding, selectedFloor]);

  return <div className="scene" ref={hostRef} />;
}

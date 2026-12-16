import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { createCampusTextures } from './textures.js';
import {
  makeMaterialSet,
  buildBuildingEntity,
  buildCampusBoundariesAndGates,
  buildRoadsAndBoulevard,
  buildLandscape,
  createBuildingLabel,
} from './builders.js';

const LIGHTING_THEMES = {
  day: {
    sky: '#d9eae7',
    fogNear: 360,
    fogFar: 780,
    hemiSky: 0xffffff,
    hemiGround: 0x627c5b,
    hemiInt: 1.38,
    sunColor: 0xfff3db,
    sunInt: 2.35,
    sunPos: [-150, 210, 140],
    exposure: 1.06,
  },
  golden: {
    sky: '#ebd1b0',
    fogNear: 310,
    fogFar: 700,
    hemiSky: 0xffe4bd,
    hemiGround: 0x5c5e44,
    hemiInt: 1.15,
    sunColor: 0xffae5c,
    sunInt: 2.65,
    sunPos: [-220, 88, 120],
    exposure: 1.04,
  },
  night: {
    sky: '#0b1822',
    fogNear: 280,
    fogFar: 650,
    hemiSky: 0x8fb0d6,
    hemiGround: 0x1a2c22,
    hemiInt: 0.72,
    sunColor: 0xaac4eb,
    sunInt: 1.05,
    sunPos: [120, 180, -110],
    exposure: 1.08,
  },
};

export default function CampusScene({
  buildings,
  zones,
  assets,
  selectedBuilding,
  selectedFloor,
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
  const floorBandRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const measureGroupRef = useRef(null);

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
      45,
      host.clientWidth / Math.max(1, host.clientHeight),
      0.5,
      1400
    );
    camera.position.set(0, 235, 290);
    cameraRef.current = camera;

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
    controls.maxDistance = 520;
    controls.target.set(0, 0, -68);
    controls.autoRotate = Boolean(settings.autoOrbit);
    controls.autoRotateSpeed = 0.45;
    controlsRef.current = controls;

    scene.add(new THREE.HemisphereLight(theme.hemiSky, theme.hemiGround, theme.hemiInt));
    const sun = new THREE.DirectionalLight(theme.sunColor, theme.sunInt);
    sun.position.set(...theme.sunPos);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -260;
    sun.shadow.camera.right = 260;
    sun.shadow.camera.top = 260;
    sun.shadow.camera.bottom = -260;
    sun.shadow.camera.near = 20;
    sun.shadow.camera.far = 650;
    sun.shadow.bias = -0.0004;
    scene.add(sun);

    const tex = createCampusTextures(settings.lighting);
    const M = makeMaterialSet(tex, settings.lighting, viewMode);
    const root = new THREE.Group();
    scene.add(root);

    // Grounds
    const outerGround = new THREE.Mesh(new THREE.PlaneGeometry(860, 860), M.forestGround);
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

      // Highlighted boundary outlines for 20-acre Main & 5-acre Girls campuses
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

    if (showLandscape) {
      buildRoadsAndBoulevard(root, M);
      if (settings.showTrees) buildLandscape(root, M);
    }
    if (showBuildings || viewMode === 'boundary') {
      buildCampusBoundariesAndGates(root, settings.showPrivacyWall, M);
    }

    const clickable = [];
    const zoneColorMap = Object.fromEntries(zones.map((z) => [z.id, z.color]));
    const gltfLoader = new GLTFLoader();

    if (showBuildings) {
      buildings.forEach((b) => {
        const matchesCat = activeCategory === 'all' || b.category === activeCategory;
        const { group, hit } = buildBuildingEntity(root, b, M, settings.sportsMode);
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

        // Optional user-uploaded GLB/GLTF model stored in IndexedDB assets
        const asset = assets?.[b.id];
        if (asset?.buffer instanceof ArrayBuffer) {
          try {
            gltfLoader.parse(
              asset.buffer.slice(0),
              '',
              (gltf) => {
                const model = gltf.scene;
                const box = new THREE.Box3().setFromObject(model);
                const size = new THREE.Vector3();
                box.getSize(size);
                const maxDim = Math.max(size.x, size.y, size.z, 1);
                const targetScale = Math.min(b.w, b.d) / maxDim;
                model.scale.setScalar(targetScale);
                model.position.set(0, 0.2, 0);
                group.add(model);
              },
              (err) => console.warn('GLB parse failed for', b.id, err)
            );
          } catch (e) {
            console.warn('Could not load custom GLB:', e);
          }
        }

        if (settings.labels && matchesCat) {
          const sprite = createBuildingLabel(b, zoneColorMap[b.zone]);
          root.add(sprite);
          clickable.push(sprite);
        }
      });
    }

    // Selection halo ring
    const ringMesh = new THREE.Mesh(
      new THREE.RingGeometry(0.88, 1.0, 48),
      new THREE.MeshBasicMaterial({ color: '#e5be63', transparent: true, opacity: 0.9, side: THREE.DoubleSide })
    );
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.55;
    ringMesh.visible = false;
    root.add(ringMesh);
    ringRef.current = ringMesh;

    // Floor-by-floor explorer highlight band
    const floorBand = new THREE.Mesh(
      new THREE.BoxGeometry(1, 3.1, 1),
      new THREE.MeshBasicMaterial({
        color: '#f2cb68',
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      })
    );
    floorBand.visible = false;
    root.add(floorBand);
    floorBandRef.current = floorBand;

    // Measurement pins & line group
    const measureGroup = new THREE.Group();
    root.add(measureGroup);
    measureGroupRef.current = measureGroup;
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
        const line = new THREE.Line(lineGeom, new THREE.LineBasicMaterial({ color: '#ffdf78' }));
        measureGroup.add(line);
      }
      measureCb.current?.(measurePoints);
    };

    // Camera fly-to animation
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
      overview: () => flyTo([0, 0, -68], [0, 235, 290]),
      enterWalkMode: () => {
        // Place visitor at the boulevard roundabout facing both gates!
        fly = null;
        camera.position.set(0, 2.6, 6);
        controls.target.set(0, 2.6, -24);
        controls.update();
      },
      clearMeasure: () => {
        measurePoints = [];
        updateMeasureVisuals();
      },
    });

    // Keyboard WASD / Arrow movement for First-Person Walking Mode
    const keys = new Set();
    const onKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      keys.add(e.code);
    };
    const onKeyUp = (e) => keys.delete(e.code);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Raycast interaction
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

      controls.update();
      renderer.render(scene, camera);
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
    assets,
    activeCategory,
    settings.lighting,
    settings.viewMode,
    settings.sportsMode,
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
    const band = floorBandRef.current;
    if (!ring || !band) return;

    if (selectedBuilding) {
      ring.visible = true;
      ring.position.set(Number(selectedBuilding.x) || 0, 0.55, Number(selectedBuilding.z) || 0);
      ring.rotation.z = -((Number(selectedBuilding.rotDeg) || 0) * Math.PI) / 180;
      ring.userData.rx = Math.max(8, Number(selectedBuilding.w) || 20) * 0.62;
      ring.userData.rz = Math.max(8, Number(selectedBuilding.d) || 16) * 0.62;
      ring.scale.set(ring.userData.rx, ring.userData.rz, 1);

      if (selectedFloor && selectedFloor >= 1 && selectedFloor <= (selectedBuilding.floors || 1)) {
        band.visible = true;
        band.position.set(
          Number(selectedBuilding.x) || 0,
          0.6 + (selectedFloor - 0.5) * 3.2,
          Number(selectedBuilding.z) || 0
        );
        band.rotation.y = ((Number(selectedBuilding.rotDeg) || 0) * Math.PI) / 180;
        band.scale.set(
          (Number(selectedBuilding.w) || 20) + 1.4,
          1,
          (Number(selectedBuilding.d) || 16) + 1.4
        );
      } else {
        band.visible = false;
      }
    } else {
      ring.visible = false;
      band.visible = false;
    }
  }, [selectedBuilding, selectedFloor]);

  return <div className="scene" ref={hostRef} />;
}

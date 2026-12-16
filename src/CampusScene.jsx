import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createCampusTextures } from './textures.js';
import {
  makeMaterialSet,
  buildPerimeterAndGate,
  buildPrivacyWall,
  buildRoadsAndBoulevard,
  buildLandscape,
  buildCampusArchitecture,
} from './builders.js';

const LIGHTING_THEMES = {
  day: {
    sky: '#d9eae7',
    fogNear: 320,
    fogFar: 680,
    hemiSky: 0xffffff,
    hemiGround: 0x627c5b,
    hemiInt: 1.35,
    sunColor: 0xfff3db,
    sunInt: 2.35,
    sunPos: [-135, 195, 145],
    exposure: 1.06,
  },
  golden: {
    sky: '#ebd1b0',
    fogNear: 280,
    fogFar: 620,
    hemiSky: 0xffe4bd,
    hemiGround: 0x5c5e44,
    hemiInt: 1.15,
    sunColor: 0xffae5c,
    sunInt: 2.65,
    sunPos: [-210, 88, 120],
    exposure: 1.04,
  },
  night: {
    sky: '#0b1822',
    fogNear: 250,
    fogFar: 580,
    hemiSky: 0x8fb0d6,
    hemiGround: 0x1a2c22,
    hemiInt: 0.72,
    sunColor: 0xaac4eb,
    sunInt: 1.05,
    sunPos: [120, 170, -110],
    exposure: 1.08,
  },
};

export default function CampusScene({
  landmarks,
  zones,
  selectedLandmark,
  activeZone,
  settings,
  onSelectLandmark,
  onHoverLandmark,
  onReady,
}) {
  const hostRef = useRef(null);
  const ringRef = useRef(null);
  const controlsRef = useRef(null);
  const selectCbRef = useRef(onSelectLandmark);
  const hoverCbRef = useRef(onHoverLandmark);

  selectCbRef.current = onSelectLandmark;
  hoverCbRef.current = onHoverLandmark;

  // Build / rebuild 3D world only when visual layers or lighting change
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const theme = LIGHTING_THEMES[settings.lighting] || LIGHTING_THEMES.day;
    const isNight = settings.lighting === 'night';
    const isGolden = settings.lighting === 'golden';

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(theme.sky);
    scene.fog = new THREE.Fog(theme.sky, theme.fogNear, theme.fogFar);

    const camera = new THREE.PerspectiveCamera(
      44,
      host.clientWidth / Math.max(1, host.clientHeight),
      0.5,
      1200
    );
    camera.position.set(0, 178, 246);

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
    controls.maxPolarAngle = Math.PI / 2.06;
    controls.minDistance = 28;
    controls.maxDistance = 430;
    controls.target.set(0, 0, -4);
    controls.autoRotate = Boolean(settings.autoOrbit);
    controls.autoRotateSpeed = 0.45;
    controlsRef.current = controls;

    // Lights
    scene.add(new THREE.HemisphereLight(theme.hemiSky, theme.hemiGround, theme.hemiInt));
    const sun = new THREE.DirectionalLight(theme.sunColor, theme.sunInt);
    sun.position.set(...theme.sunPos);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -210;
    sun.shadow.camera.right = 210;
    sun.shadow.camera.top = 210;
    sun.shadow.camera.bottom = -210;
    sun.shadow.camera.near = 20;
    sun.shadow.camera.far = 560;
    sun.shadow.bias = -0.0004;
    scene.add(sun);

    const tex = createCampusTextures(isNight, isGolden);
    const M = makeMaterialSet(tex, settings.lighting);
    const root = new THREE.Group();
    scene.add(root);

    // Outer forest valley plane + 20-acre campus turf plane
    const outerGround = new THREE.Mesh(new THREE.PlaneGeometry(760, 760), M.forestGround);
    outerGround.rotation.x = -Math.PI / 2;
    outerGround.position.y = -0.18;
    outerGround.receiveShadow = true;
    root.add(outerGround);

    const campusGround = new THREE.Mesh(new THREE.PlaneGeometry(285, 285), M.grass);
    campusGround.rotation.x = -Math.PI / 2;
    campusGround.position.y = 0;
    campusGround.receiveShadow = true;
    root.add(campusGround);

    if (settings.showGrid) {
      const grid = new THREE.GridHelper(284.6, 20, 0xd4af5a, 0x9ab09e);
      grid.position.y = 0.16;
      grid.material.transparent = true;
      grid.material.opacity = 0.22;
      root.add(grid);
    }

    buildPerimeterAndGate(root, M);
    if (settings.showPrivacyWall) buildPrivacyWall(root, M);
    buildRoadsAndBoulevard(root, M);
    if (settings.showTrees) buildLandscape(root, M);

    const clickable = buildCampusArchitecture(root, landmarks, zones, settings, M);

    // Golden ground selection ring (updated dynamically without rebuilding scene)
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#e5be63',
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(new THREE.RingGeometry(0.88, 1.0, 48), ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.45;
    ringMesh.visible = false;
    root.add(ringMesh);
    ringRef.current = ringMesh;

    // Smooth camera fly-to tween state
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
      overview: () => flyTo([0, 0, -4], [0, 178, 246]),
    });

    // Pointer hover & click detection (ignoring orbit drags)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = null;

    const getHit = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickable, false);
      return hits.find((h) => h.object.userData?.landmark)?.object.userData.landmark || null;
    };

    const onPointerDown = (e) => {
      downPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e) => {
      if (!downPos) return;
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      downPos = null;
      if (dist > 6) return;
      const hit = getHit(e);
      if (hit) selectCbRef.current?.(hit);
    };
    const onPointerMove = (e) => {
      const hit = getHit(e);
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
      hoverCbRef.current?.(hit);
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
    const animate = (now) => {
      raf = requestAnimationFrame(animate);
      if (fly) {
        const t = Math.min(1, (now - fly.startTime) / fly.duration);
        const ease = 1 - Math.pow(1 - t, 3);
        controls.target.lerpVectors(fly.fromTarget, fly.toTarget, ease);
        camera.position.lerpVectors(fly.fromPos, fly.toPos, ease);
        if (t >= 1) fly = null;
      }
      if (ringMesh.visible) {
        const pulse = 1 + Math.sin(now * 0.004) * 0.03;
        ringMesh.scale.set(
          ringMesh.userData.rx * pulse,
          ringMesh.userData.rz * pulse,
          1
        );
      }
      controls.update();
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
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
    landmarks,
    zones,
    settings.lighting,
    settings.markers,
    settings.labels,
    settings.showPrivacyWall,
    settings.showTrees,
    settings.showGrid,
  ]);

  // Update autoRotate without rebuilding scene
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = Boolean(settings.autoOrbit);
    }
  }, [settings.autoOrbit]);

  // Update selection highlight ring without rebuilding scene
  useEffect(() => {
    const ring = ringRef.current;
    if (!ring) return;
    if (selectedLandmark) {
      ring.visible = true;
      ring.position.set(selectedLandmark.x, 0.45, selectedLandmark.z);
      ring.userData.rx = selectedLandmark.w * 0.56;
      ring.userData.rz = selectedLandmark.d * 0.56;
      ring.scale.set(ring.userData.rx, ring.userData.rz, 1);
    } else if (activeZone) {
      const first = landmarks.find((l) => l.zone === activeZone);
      if (first) {
        ring.visible = true;
        ring.position.set(first.x, 0.45, first.z);
        ring.userData.rx = first.w * 0.56;
        ring.userData.rz = first.d * 0.56;
        ring.scale.set(ring.userData.rx, ring.userData.rz, 1);
      } else {
        ring.visible = false;
      }
    } else {
      ring.visible = false;
    }
  }, [selectedLandmark, activeZone, landmarks]);

  return <div className="scene" ref={hostRef} />;
}

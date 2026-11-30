import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { ALL_CREDENTIALS, STATIONS } from "../data/portfolio.js";
import {
  createCredentialSpriteTexture,
  createIsometricLabelTexture,
  createRadialGlowTexture,
  createScreenHudTexture,
} from "./circuitTextures.js";
import { createCredentialSculpture } from "./credentialMonuments.js";
import Station3DIcon from "./Station3DIcon.jsx";

/**
 * Stylized low-poly operator figure with beveled torso & articulated limbs.
 */
function createStylizedFigure(chassisMat, trimMat, cyanMat, pose = "standing") {
  const fig = new THREE.Group();

  const torso = new THREE.Mesh(
    new RoundedBoxGeometry(0.28, 0.46, 0.17, 2, 0.03),
    chassisMat,
  );
  torso.position.y = pose === "crouching" ? 0.62 : 0.92;
  fig.add(torso);

  const chestStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.13, 0.22, 0.18),
    cyanMat,
  );
  chestStrip.position.y = pose === "crouching" ? 0.64 : 0.95;
  fig.add(chestStrip);

  const head = new THREE.Mesh(
    new RoundedBoxGeometry(0.19, 0.21, 0.19, 2, 0.035),
    trimMat,
  );
  head.position.y = pose === "crouching" ? 0.98 : 1.28;
  fig.add(head);

  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.055, 0.2),
    cyanMat,
  );
  visor.position.y = pose === "crouching" ? 0.99 : 1.29;
  fig.add(visor);

  const legGeo = new RoundedBoxGeometry(
    0.1,
    pose === "crouching" ? 0.44 : 0.68,
    0.11,
    2,
    0.02,
  );
  const legL = new THREE.Mesh(legGeo, chassisMat);
  legL.position.set(-0.08, pose === "crouching" ? 0.22 : 0.34, 0);
  const legR = new THREE.Mesh(legGeo, chassisMat);
  legR.position.set(0.08, pose === "crouching" ? 0.22 : 0.34, 0);
  fig.add(legL, legR);

  const armGeo = new RoundedBoxGeometry(0.085, 0.42, 0.095, 2, 0.02);
  const armL = new THREE.Mesh(armGeo, trimMat);
  armL.position.set(
    -0.2,
    pose === "crouching" ? 0.68 : 0.92,
    pose === "typing" ? -0.14 : 0,
  );
  if (pose === "typing") armL.rotation.x = 0.65;

  const armR = new THREE.Mesh(armGeo, trimMat);
  armR.position.set(
    0.2,
    pose === "crouching" ? 0.68 : 0.92,
    pose === "typing" ? -0.14 : 0,
  );
  if (pose === "typing") armR.rotation.x = 0.65;
  fig.add(armL, armR);

  return { group: fig, armL, armR, head };
}

/**
 * Recursively disposes every geometry, material, and texture inside a Three.js object.
 */
function disposeSceneGraph(root) {
  const seenGeos = new Set();
  const seenMats = new Set();
  const seenTexs = new Set();

  root.traverse((obj) => {
    if (obj.geometry && !seenGeos.has(obj.geometry)) {
      seenGeos.add(obj.geometry);
      obj.geometry.dispose();
    }
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((mat) => {
        if (!mat || seenMats.has(mat)) return;
        seenMats.add(mat);
        Object.values(mat).forEach((val) => {
          if (val && val.isTexture && !seenTexs.has(val)) {
            seenTexs.add(val);
            val.dispose();
          }
        });
        mat.dispose();
      });
    }
  });
}

export default function IsometricCircuitWorld({
  entered,
  bootStartTime,
  highQuality,
  lightMode,
  reducedMotion,
  activeStationId,
  hoveredStationId,
  activeCredentialIndex,
  exitShockwaveTrigger,
  contactTransmitTrigger = 0,
  onHoverStation,
  onSelectStation,
  onSelectCredentialIndex,
  onFpsUpdate,
  onRegisterExporter,
}) {
  const containerRef = useRef(null);
  const stateRef = useRef({
    entered,
    bootStartTime,
    activeStationId,
    hoveredStationId,
    activeCredentialIndex,
    highQuality,
    lightMode,
    reducedMotion,
  });
  const callbacksRef = useRef({
    onHoverStation,
    onSelectStation,
    onSelectCredentialIndex,
    onFpsUpdate,
    onRegisterExporter,
  });

  const shockwaveStartRef = useRef(-999);
  const transmitStartRef = useRef(-999);

  useEffect(() => {
    stateRef.current = {
      entered,
      bootStartTime,
      activeStationId,
      hoveredStationId,
      activeCredentialIndex,
      highQuality,
      lightMode,
      reducedMotion,
    };
  }, [
    entered,
    bootStartTime,
    activeStationId,
    hoveredStationId,
    activeCredentialIndex,
    highQuality,
    lightMode,
    reducedMotion,
  ]);

  useEffect(() => {
    callbacksRef.current = {
      onHoverStation,
      onSelectStation,
      onSelectCredentialIndex,
      onFpsUpdate,
      onRegisterExporter,
    };
  }, [
    onHoverStation,
    onSelectStation,
    onSelectCredentialIndex,
    onFpsUpdate,
    onRegisterExporter,
  ]);

  useEffect(() => {
    if (exitShockwaveTrigger > 0) {
      shockwaveStartRef.current = performance.now();
    }
  }, [exitShockwaveTrigger]);

  useEffect(() => {
    if (contactTransmitTrigger > 0) {
      transmitStartRef.current = performance.now();
    }
  }, [contactTransmitTrigger]);

  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    let pmremGenerator = null;
    let envRT = null;
    let rafId;
    const scene = new THREE.Scene();

    const registerEdges = (mesh, colorHex = 0x5c6f84, opacity = 0.24) => {
      const isHolo =
        colorHex === 0xffffff || colorHex === 0xe0fdff || colorHex === 0xd8ffff;
      const edges = new THREE.EdgesGeometry(mesh.geometry, 28);
      const lineMat = new THREE.LineBasicMaterial({
        color: isHolo ? colorHex : lightMode ? 0x64748b : 0x5b6c82,
        transparent: true,
        opacity: isHolo ? opacity : Math.min(opacity, 0.28),
      });
      const lineSegs = new THREE.LineSegments(edges, lineMat);
      mesh.add(lineSegs);
    };

    try {
      const bgHex = lightMode ? 0xeaf0f6 : 0x090b0f;
      scene.background = new THREE.Color(bgHex);
      scene.fog = new THREE.FogExp2(bgHex, lightMode ? 0.01 : 0.0045);

      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;

      const camera = new THREE.PerspectiveCamera(28, width / height, 0.1, 220);
      const defaultCamPos = new THREE.Vector3(20.4, 18.6, 20.4);
      const defaultLookAt = new THREE.Vector3(0, 0.35, 0);
      camera.position.copy(defaultCamPos);
      camera.lookAt(defaultLookAt);

      renderer = new THREE.WebGLRenderer({
        antialias: highQuality,
        powerPreference: "high-performance",
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(
        highQuality ? Math.min(window.devicePixelRatio || 1, 2) : 1,
      );
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = lightMode ? 1.04 : 1.12;
      renderer.shadowMap.enabled = highQuality;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      container.innerHTML = "";
      container.appendChild(renderer.domElement);

      const maxAniso = renderer.capabilities.getMaxAnisotropy();

      // Studio metallic reflections (applied strictly to metallic hardware, NOT the matte floor!)
      try {
        pmremGenerator = new THREE.PMREMGenerator(renderer);
        pmremGenerator.compileEquirectangularShader();
        const roomEnv = new RoomEnvironment();
        envRT = pmremGenerator.fromScene(roomEnv, 0.04);
        scene.environment = envRT.texture;
        roomEnv.dispose();
      } catch (envErr) {
        console.warn("Studio PMREM environment skipped:", envErr);
      }

      const cyanHex = lightMode ? 0x0284c7 : 0x5ceeff;
      const cyanBrightHex = lightMode ? 0x0369a1 : 0xd4fcff;
      const goldHex = lightMode ? 0xb45309 : 0xfbbf24;
      const chassisHex = lightMode ? 0x1e293b : 0x11151d;
      const trimHex = lightMode ? 0x475569 : 0x626f82;
      const chromeHex = lightMode ? 0x94a3b8 : 0xcbd5e1;
      const gridLineHex = lightMode ? 0xc5d3e3 : 0x1a1f29;
      const edgeAccentHex = lightMode ? 0x0284c7 : 0x67f0ff;

      // 1. Crisp High-Contrast Studio Lighting Rig (Native MSAA HD in Dark & Light Mode!)
      const ambient = new THREE.AmbientLight(
        lightMode ? 0xffffff : 0xb8c7db,
        lightMode ? 1.1 : 0.65,
      );
      scene.add(ambient);

      const hemiLight = new THREE.HemisphereLight(
        lightMode ? 0xe0f2fe : 0xdbeafe,
        lightMode ? 0xcbd5e1 : 0x090b0f,
        lightMode ? 0.6 : 0.32,
      );
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(
        0xffffff,
        lightMode ? 1.45 : 1.75,
      );
      keyLight.position.set(12, 24, 14);
      if (highQuality) {
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(2048, 2048);
        keyLight.shadow.camera.near = 2;
        keyLight.shadow.camera.far = 65;
        const d = 16;
        keyLight.shadow.camera.left = -d;
        keyLight.shadow.camera.right = d;
        keyLight.shadow.camera.top = d;
        keyLight.shadow.camera.bottom = -d;
        keyLight.shadow.bias = -0.0005;
      }
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(
        lightMode ? cyanHex : 0x93c5fd,
        0.72,
      );
      rimLight.position.set(-15, 13, -15);
      scene.add(rimLight);

      const cpuLight = new THREE.PointLight(cyanHex, 1.5, 6.8);
      cpuLight.position.set(0, 1.35, 0);
      scene.add(cpuLight);

      // Dynamic crisp cyan uplight that illuminates whichever station is hovered/active
      const hoverPointLight = new THREE.PointLight(cyanHex, 0, 6.8);
      hoverPointLight.position.set(0, 1.15, 0);
      scene.add(hoverPointLight);

      // 2. Deep Crisp Obsidian PCB Floor (Zero blur, zero washout)
      const floorMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(80, 80),
        new THREE.MeshStandardMaterial({
          color: lightMode ? bgHex : 0x07090d,
          roughness: 1.0,
          metalness: 0.0,
          envMapIntensity: 0,
        }),
      );
      floorMesh.rotation.x = -Math.PI / 2;
      floorMesh.receiveShadow = highQuality;
      scene.add(floorMesh);

      const gridHelper = new THREE.GridHelper(54, 40, gridLineHex, gridLineHex);
      gridHelper.position.y = 0.004;
      scene.add(gridHelper);

      const dotPositions = [];
      const crossVertices = [];
      const step = 1.35;
      for (let gx = -16.2; gx <= 16.2; gx += step) {
        for (let gz = -16.2; gz <= 16.2; gz += step) {
          dotPositions.push(gx, 0.012, gz);
          const ix = Math.round(gx / step);
          const iz = Math.round(gz / step);
          if (Math.abs(ix) % 2 === 0 && Math.abs(iz) % 2 === 0) {
            const arm = 0.14;
            crossVertices.push(gx - arm, 0.014, gz, gx + arm, 0.014, gz);
            crossVertices.push(gx, 0.014, gz - arm, gx, 0.014, gz + arm);
          }
        }
      }
      const dotGeo = new THREE.BufferGeometry();
      dotGeo.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(dotPositions, 3),
      );
      scene.add(
        new THREE.Points(
          dotGeo,
          new THREE.PointsMaterial({
            color: lightMode ? 0x475569 : 0x7c93b2,
            size: 0.095,
          }),
        ),
      );

      const crossGeo = new THREE.BufferGeometry();
      crossGeo.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(crossVertices, 3),
      );
      scene.add(
        new THREE.LineSegments(
          crossGeo,
          new THREE.LineBasicMaterial({
            color: lightMode ? 0x64748b : 0x4b5d76,
            transparent: true,
            opacity: 0.6,
          }),
        ),
      );

      // Ambient rising circuit data motes (New creative atmosphere!)
      const moteCount = highQuality ? 140 : 60;
      const motePositions = new Float32Array(moteCount * 3);
      const moteSpeeds = new Float32Array(moteCount);
      for (let i = 0; i < moteCount; i++) {
        motePositions[i * 3] = (Math.random() - 0.5) * 26;
        motePositions[i * 3 + 1] = 0.2 + Math.random() * 6.5;
        motePositions[i * 3 + 2] = (Math.random() - 0.5) * 26;
        moteSpeeds[i] = 0.22 + Math.random() * 0.45;
      }
      const moteGeo = new THREE.BufferGeometry();
      moteGeo.setAttribute(
        "position",
        new THREE.BufferAttribute(motePositions, 3),
      );
      const glowTex = createRadialGlowTexture(
        lightMode ? "#0284c7" : "#ffffff",
        lightMode ? "#38bdf8" : "#5ce9ff",
      );
      const moteMat = new THREE.PointsMaterial({
        color: cyanBrightHex,
        map: glowTex,
        size: lightMode ? 0.1 : 0.13,
        transparent: true,
        opacity: lightMode ? 0.25 : 0.34,
        depthWrite: false,
        blending: lightMode ? THREE.NormalBlending : THREE.AdditiveBlending,
      });
      const ambientMotes = new THREE.Points(moteGeo, moteMat);
      scene.add(ambientMotes);

      // Shared Blender-Grade Matte-Obsidian + Brushed-Silver + Electric Neon Materials
      const chassisMat = new THREE.MeshStandardMaterial({
        color: chassisHex,
        roughness: 0.42,
        metalness: 0.72,
        envMapIntensity: 0.48,
      });
      const trimMat = new THREE.MeshStandardMaterial({
        color: trimHex,
        roughness: 0.34,
        metalness: 0.78,
        envMapIntensity: 0.58,
      });
      const chromeMat = new THREE.MeshStandardMaterial({
        color: chromeHex,
        roughness: 0.22,
        metalness: 0.9,
        envMapIntensity: 0.75,
      });
      const goldMat = new THREE.MeshStandardMaterial({
        color: goldHex,
        roughness: 0.3,
        metalness: 0.88,
        envMapIntensity: 0.65,
      });
      const cyanGlowMat = new THREE.MeshStandardMaterial({
        color: cyanHex,
        emissive: cyanHex,
        emissiveIntensity: lightMode ? 0.65 : 0.95,
        roughness: 0.22,
        metalness: 0.05,
        envMapIntensity: 0.15,
      });
      const cyanBrightMat = new THREE.MeshStandardMaterial({
        color: cyanBrightHex,
        emissive: lightMode ? cyanBrightHex : 0x5ef2ff,
        emissiveIntensity: lightMode ? 0.85 : 1.35,
        roughness: 0.14,
        metalness: 0.02,
        envMapIntensity: 0.15,
      });
      const holoGlassMat = new THREE.MeshStandardMaterial({
        color: cyanHex,
        emissive: cyanHex,
        emissiveIntensity: lightMode ? 0.35 : 0.85,
        roughness: 0.12,
        metalness: 0.05,
        transparent: true,
        opacity: 0.38,
        side: THREE.DoubleSide,
      });

      // Crisp CanvasTexture HUD screen materials
      const screenMats = {
        works: new THREE.MeshBasicMaterial({
          map: createScreenHudTexture("works", lightMode, maxAniso),
        }),
        resume: new THREE.MeshBasicMaterial({
          map: createScreenHudTexture("resume", lightMode, maxAniso),
          transparent: true,
          opacity: 0.94,
          side: THREE.DoubleSide,
        }),
        about: new THREE.MeshBasicMaterial({
          map: createScreenHudTexture("about", lightMode, maxAniso),
        }),
        experience: new THREE.MeshBasicMaterial({
          map: createScreenHudTexture("experience", lightMode, maxAniso),
        }),
        contact: new THREE.MeshBasicMaterial({
          map: createScreenHudTexture("contact", lightMode, maxAniso),
        }),
      };

      // 3. Central Quantum CPU Socket + Counter-Rotating Gyroscopic Core (NEW!)
      const cpuGroup = new THREE.Group();
      cpuGroup.name = "Central_Quantum_CPU";
      scene.add(cpuGroup);

      const cpuBase = new THREE.Mesh(
        new RoundedBoxGeometry(2.42, 0.22, 2.42, 3, 0.05),
        chassisMat,
      );
      cpuBase.position.y = 0.11;
      cpuBase.castShadow = highQuality;
      cpuBase.receiveShadow = highQuality;
      registerEdges(cpuBase, edgeAccentHex, 0.55);
      cpuGroup.add(cpuBase);

      // Gold IC micro-pins lining all 4 edges of the CPU socket
      const pinGeo = new THREE.BoxGeometry(0.08, 0.05, 0.2);
      for (let p = -4; p <= 4; p++) {
        const offset = p * 0.22;
        [
          [offset, 0.04, 1.24, 0],
          [offset, 0.04, -1.24, 0],
          [1.24, 0.04, offset, Math.PI / 2],
          [-1.24, 0.04, offset, Math.PI / 2],
        ].forEach(([px, py, pz, ry]) => {
          const pin = new THREE.Mesh(pinGeo, goldMat);
          pin.position.set(px, py, pz);
          pin.rotation.y = ry;
          cpuGroup.add(pin);
        });
      }

      const cpuRim = new THREE.Mesh(
        new RoundedBoxGeometry(2.08, 0.08, 2.08, 2, 0.02),
        new THREE.MeshBasicMaterial({
          color: lightMode ? 0x0284c7 : 0x7cf8ff,
          toneMapped: false,
        }),
      );
      cpuRim.position.y = 0.24;
      cpuGroup.add(cpuRim);

      const cpuDie = new THREE.Mesh(
        new RoundedBoxGeometry(1.56, 0.16, 1.56, 3, 0.04),
        chassisMat,
      );
      cpuDie.position.y = 0.34;
      registerEdges(cpuDie, edgeAccentHex, 0.45);
      cpuGroup.add(cpuDie);

      const cpuCore = new THREE.Mesh(
        new RoundedBoxGeometry(1.06, 0.08, 1.06, 2, 0.02),
        trimMat,
      );
      cpuCore.position.y = 0.44;
      registerEdges(cpuCore, 0xffffff, 0.85);
      cpuGroup.add(cpuCore);

      // Ultra-clean flat glowing CPU microchip matching reference image (no cluttered floating orbs!)
      const cpuGyroOuter = new THREE.Mesh(
        new THREE.RingGeometry(1.18, 1.32, 4),
        new THREE.MeshBasicMaterial({
          color: cyanBrightHex,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.88,
        }),
      );
      cpuGyroOuter.rotation.x = -Math.PI / 2;
      cpuGyroOuter.rotation.z = Math.PI / 4;
      cpuGyroOuter.position.y = 0.026;
      cpuGroup.add(cpuGyroOuter);

      const cpuGyroInner = new THREE.Group();
      const cpuCrystal = new THREE.Group();
      const cpuCrystalCage = new THREE.Group();
      const cpuSpireMat = new THREE.MeshBasicMaterial({
        color: cyanHex,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const cpuSpire = new THREE.Mesh(
        new THREE.RingGeometry(1.36, 1.44, 4),
        cpuSpireMat,
      );
      cpuSpire.rotation.x = -Math.PI / 2;
      cpuSpire.rotation.z = Math.PI / 4;
      cpuSpire.position.y = 0.028;
      cpuGroup.add(cpuSpire);

      // Boot Cube that levitates & docks onto central CPU (00:00 - 00:04)
      const bootCube = new THREE.Mesh(
        new RoundedBoxGeometry(1.05, 1.05, 1.05, 3, 0.08),
        cyanBrightMat,
      );
      bootCube.position.set(0, 2.8, 0);
      bootCube.visible = false;
      scene.add(bootCube);

      const pulseRingMat = new THREE.MeshBasicMaterial({
        color: cyanBrightHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.78,
      });
      const pulseRing = new THREE.Mesh(
        new THREE.RingGeometry(1.48, 1.62, 4),
        pulseRingMat,
      );
      pulseRing.rotation.x = -Math.PI / 2;
      pulseRing.rotation.z = Math.PI / 4;
      pulseRing.position.y = 0.025;
      cpuGroup.add(pulseRing);

      // Circular Cyan Sonar Shockwave Ring (Fires across grid on EXIT)
      const shockMat = new THREE.MeshBasicMaterial({
        color: cyanBrightHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
      });
      const shockMesh = new THREE.Mesh(
        new THREE.RingGeometry(0.88, 1.0, 64),
        shockMat,
      );
      shockMesh.rotation.x = -Math.PI / 2;
      shockMesh.position.y = 0.032;
      shockMesh.visible = false;
      scene.add(shockMesh);

      // 4. Eight Massive Blazing Neon Cyan Monolithic Spawn Blocks (00:05 of video)
      const spawnBlocksGroup = new THREE.Group();
      spawnBlocksGroup.visible = false;
      scene.add(spawnBlocksGroup);

      const spawnBlockMat = new THREE.MeshStandardMaterial({
        color: cyanBrightHex,
        emissive: lightMode ? cyanBrightHex : 0x8efaff,
        emissiveIntensity: lightMode ? 1.0 : 4.2,
        transparent: true,
        opacity: 0.96,
      });

      const spawnBlocks = STATIONS.map((st) => {
        const bMesh = new THREE.Mesh(
          new RoundedBoxGeometry(3.15, 1.55, 3.15, 2, 0.06),
          spawnBlockMat,
        );
        bMesh.position.set(st.pos[0], 0.78, st.pos[2]);
        spawnBlocksGroup.add(bMesh);
        return bMesh;
      });

      // 5. Build All 8 Sculpted Blender-Grade Isometric Monuments
      const stationObjects = {};
      const interactiveHitboxes = [];
      const credentialHitboxes = [];

      STATIONS.forEach((st) => {
        const stationGroup = new THREE.Group();
        stationGroup.name = `Station_${st.id}`;
        stationGroup.position.set(st.pos[0], 0, st.pos[2]);
        scene.add(stationGroup);

        // Vivid Crisp Electric-Cyan Square Hover Floor Pad (Zero Blur, Pure Cyan!)
        const padMat = new THREE.MeshBasicMaterial({
          color: lightMode ? 0x0284c7 : 0x78f6ff,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          depthWrite: false,
          toneMapped: false,
        });
        const hoverPad = new THREE.Mesh(
          new THREE.PlaneGeometry(3.4, 3.4),
          padMat,
        );
        hoverPad.rotation.x = -Math.PI / 2;
        hoverPad.position.y = 0.018;
        stationGroup.add(hoverPad);

        const padBorderMat = new THREE.MeshBasicMaterial({
          color: cyanBrightHex,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
        });
        const padBorder = new THREE.Mesh(
          new THREE.RingGeometry(1.66, 1.74, 4),
          padBorderMat,
        );
        padBorder.rotation.x = -Math.PI / 2;
        padBorder.rotation.z = Math.PI / 4;
        padBorder.position.y = 0.024;
        stationGroup.add(padBorder);

        const stCyanMat = new THREE.MeshStandardMaterial({
          color: cyanHex,
          emissive: cyanHex,
          emissiveIntensity: lightMode ? 0.7 : 1.35,
          roughness: 0.2,
          metalness: 0.1,
          transparent: true,
          opacity: 0.94,
          envMapIntensity: 0.2,
        });

        // Orthogonal Vivid Cyan PCB Trace Group (Zero Blur, Crisp HD)
        const traceGroup = new THREE.Group();
        scene.add(traceGroup);
        const traceMat = new THREE.MeshBasicMaterial({
          color: lightMode ? 0x0284c7 : 0x67f2ff,
          transparent: true,
          opacity: 0.78,
          toneMapped: false,
        });

        const curveVectors = [];
        const traceSegments = [];
        for (let i = 0; i < st.tracePoints.length - 1; i++) {
          const p1 = new THREE.Vector3(...st.tracePoints[i]);
          const p2 = new THREE.Vector3(...st.tracePoints[i + 1]);
          curveVectors.push(p1);
          if (i === st.tracePoints.length - 2) curveVectors.push(p2);

          const dist = p1.distanceTo(p2);
          const mid = p1.clone().add(p2).multiplyScalar(0.5);
          const isX = Math.abs(p2.x - p1.x) > 0.01;
          const segMesh = new THREE.Mesh(
            new THREE.BoxGeometry(
              isX ? dist + 0.04 : 0.04,
              0.018,
              !isX ? dist + 0.04 : 0.04,
            ),
            traceMat,
          );
          segMesh.position.copy(mid);
          traceGroup.add(segMesh);

          // Tiny crisp solder via dot at elbow
          const via = new THREE.Mesh(
            new THREE.RingGeometry(0.035, 0.068, 16),
            traceMat,
          );
          via.rotation.x = -Math.PI / 2;
          via.position.set(p2.x, 0.022, p2.z);
          traceGroup.add(via);
          traceSegments.push({ segMesh, via, p1, p2, mid, isX });
        }

        // Crisp neon data packets gliding along each trace
        const packetA = new THREE.Mesh(
          new THREE.SphereGeometry(0.062, 10, 10),
          cyanBrightMat,
        );
        const packetB = new THREE.Mesh(
          new THREE.SphereGeometry(0.046, 10, 10),
          cyanGlowMat,
        );
        scene.add(packetA, packetB);

        const animRefs = {};

        // ---------------- WORKS STATION (3x3 Matte-Black Server Array) ----------------
        if (st.id === "works") {
          const rackCoords = [
            [-0.78, -0.78, 1.72],
            [0.0, -0.78, 1.94],
            [0.78, -0.78, 1.66],
            [-0.78, 0.0, 1.56],
            [0.0, 0.0, 1.78],
            [0.78, 0.0, 1.52],
            [-0.78, 0.78, 1.44],
            [0.0, 0.78, 1.54],
            [0.78, 0.78, 1.38],
          ];
          const ledStrips = [];
          rackCoords.forEach(([ox, oz, h]) => {
            const tower = new THREE.Mesh(
              new RoundedBoxGeometry(0.46, h, 0.46, 2, 0.035),
              chassisMat,
            );
            tower.position.set(ox, h / 2, oz);
            tower.castShadow = highQuality;
            registerEdges(tower, edgeAccentHex, 0.16);
            stationGroup.add(tower);

            const topCap = new THREE.Mesh(
              new RoundedBoxGeometry(0.36, 0.035, 0.36, 2, 0.01),
              trimMat,
            );
            topCap.position.set(ox, h + 0.018, oz);
            stationGroup.add(topCap);

            const ledMat = new THREE.MeshBasicMaterial({
              color: cyanHex,
              transparent: true,
              opacity: 0.78,
            });
            const strip = new THREE.Mesh(
              new THREE.BoxGeometry(0.045, h * 0.56, 0.03),
              ledMat,
            );
            strip.position.set(ox + 0.12, h * 0.5, oz + 0.235);
            stationGroup.add(strip);
            ledStrips.push(ledMat);
          });

          const op = createStylizedFigure(
            chassisMat,
            trimMat,
            cyanBrightMat,
            "typing",
          );
          op.group.position.set(-1.32, 0, 0.65);
          op.group.rotation.y = Math.PI * 0.75;
          stationGroup.add(op.group);

          // Crisp HUD terminal display beside server array
          const termFrame = new THREE.Mesh(
            new RoundedBoxGeometry(0.74, 0.46, 0.05, 2, 0.015),
            chassisMat,
          );
          termFrame.position.set(-1.12, 0.96, 0.95);
          termFrame.rotation.y = 0.52;
          termFrame.rotation.x = -0.15;
          const termScreen = new THREE.Mesh(
            new THREE.PlaneGeometry(0.66, 0.38),
            screenMats.works,
          );
          termScreen.position.set(0, 0, 0.03);
          termFrame.add(termScreen);
          stationGroup.add(termFrame);

          animRefs.ledStrips = ledStrips;
          animRefs.operator = op;
        }
        // ---------------- CONTACT STATION ----------------
        else if (st.id === "contact") {
          const basePed = new THREE.Mesh(
            new THREE.CylinderGeometry(0.52, 0.78, 0.64, 28),
            chassisMat,
          );
          basePed.position.y = 0.32;
          basePed.castShadow = highQuality;
          registerEdges(basePed, edgeAccentHex, 0.4);
          stationGroup.add(basePed);

          const collar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.58, 0.62, 0.1, 28),
            chromeMat,
          );
          collar.position.y = 0.64;
          stationGroup.add(collar);

          const baseRing = new THREE.Mesh(
            new THREE.TorusGeometry(0.76, 0.022, 10, 36),
            trimMat,
          );
          baseRing.rotation.x = Math.PI / 2;
          baseRing.position.y = 0.05;
          stationGroup.add(baseRing);

          // Sculpted Parabolic Dish using LatheGeometry (Matte-black with 4 crisp cyan array nodes!)
          const dishTurret = new THREE.Group();
          dishTurret.position.y = 0.92;

          const parabolaPts = [];
          for (let i = 0; i <= 14; i++) {
            const r = (i / 14) * 0.96;
            const y = r * r * 0.38;
            parabolaPts.push(new THREE.Vector2(r, y));
          }
          const dishGeo = new THREE.LatheGeometry(parabolaPts, 36);
          const dishMat = new THREE.MeshStandardMaterial({
            color: chassisHex,
            roughness: 0.32,
            metalness: 0.82,
            envMapIntensity: 0.55,
            side: THREE.DoubleSide,
          });
          const dishPivot = new THREE.Group();
          dishPivot.rotation.x = 0.52;

          const dishMesh = new THREE.Mesh(dishGeo, dishMat);
          dishMesh.castShadow = highQuality;
          registerEdges(dishMesh, edgeAccentHex, 0.14);
          dishPivot.add(dishMesh);

          const dishRim = new THREE.Mesh(
            new THREE.TorusGeometry(0.96, 0.028, 12, 42),
            trimMat,
          );
          dishRim.rotation.x = Math.PI / 2;
          dishRim.position.y = 0.35;
          dishPivot.add(dishRim);

          // 4 Crisp Glowing Cyan Inner Telemetry Array Nodes (Matches Reference Image!)
          [
            [-0.36, 0.16, 0.24],
            [0.36, 0.16, 0.24],
            [-0.24, 0.16, -0.32],
            [0.24, 0.16, -0.32],
          ].forEach(([nx, ny, nz]) => {
            const node = new THREE.Mesh(
              new THREE.BoxGeometry(0.11, 0.04, 0.11),
              cyanBrightMat,
            );
            node.position.set(nx, ny, nz);
            dishPivot.add(node);
          });

          // 3-Strut Tripod Feed Horn
          for (let s = 0; s < 3; s++) {
            const angle = (s / 3) * Math.PI * 2;
            const strut = new THREE.Mesh(
              new THREE.CylinderGeometry(0.022, 0.022, 0.88, 8),
              chromeMat,
            );
            strut.position.set(
              Math.cos(angle) * 0.32,
              0.55,
              Math.sin(angle) * 0.32,
            );
            strut.rotation.z = Math.cos(angle) * 0.45;
            strut.rotation.x = -Math.sin(angle) * 0.45;
            dishPivot.add(strut);
          }

          const feedHorn = new THREE.Mesh(
            new THREE.CylinderGeometry(0.07, 0.045, 0.32, 14),
            chromeMat,
          );
          feedHorn.position.set(0, 0.82, 0);
          dishPivot.add(feedHorn);

          const beaconMat = new THREE.MeshBasicMaterial({
            color: cyanBrightHex,
          });
          const beacon = new THREE.Mesh(
            new THREE.SphereGeometry(0.095, 14, 14),
            beaconMat,
          );
          beacon.position.set(0, 1.0, 0);
          dishPivot.add(beacon);

          // Continuously expanding telemetry radar rings
          const signalRings = [0, 1].map(() => {
            const rMat = new THREE.MeshBasicMaterial({
              color: cyanBrightHex,
              transparent: true,
              opacity: 0.7,
              side: THREE.DoubleSide,
            });
            const rMesh = new THREE.Mesh(
              new THREE.RingGeometry(0.24, 0.28, 32),
              rMat,
            );
            rMesh.rotation.x = Math.PI / 2;
            rMesh.position.y = 1.05;
            dishPivot.add(rMesh);
            return { mesh: rMesh, mat: rMat };
          });

          // NEW: Live Contact Form Uplink Transmission Beam (fires on Send!)
          const uplinkBeamMat = new THREE.MeshBasicMaterial({
            color: cyanBrightHex,
            transparent: true,
            opacity: 0,
            side: THREE.DoubleSide,
            depthWrite: false,
          });
          const uplinkBeam = new THREE.Mesh(
            new THREE.CylinderGeometry(0.06, 0.26, 8.5, 16, 1, true),
            uplinkBeamMat,
          );
          uplinkBeam.position.set(0, 5.1, 0);
          uplinkBeam.visible = false;
          dishPivot.add(uplinkBeam);

          dishTurret.add(dishPivot);
          stationGroup.add(dishTurret);

          animRefs.dishTurret = dishTurret;
          animRefs.dishPivot = dishPivot;
          animRefs.beaconMat = beaconMat;
          animRefs.signalRings = signalRings;
          animRefs.uplinkBeam = uplinkBeam;
          animRefs.uplinkBeamMat = uplinkBeamMat;
        }
        // ---------------- RESUME STATION ----------------
        else if (st.id === "resume") {
          const base = new THREE.Mesh(
            new RoundedBoxGeometry(1.72, 0.14, 1.36, 2, 0.03),
            trimMat,
          );
          base.position.y = 0.07;
          registerEdges(base, edgeAccentHex, 0.4);
          stationGroup.add(base);

          const tower = new THREE.Mesh(
            new RoundedBoxGeometry(0.9, 1.76, 0.82, 3, 0.045),
            chassisMat,
          );
          tower.position.set(0.18, 0.95, -0.05);
          tower.castShadow = highQuality;
          registerEdges(tower, edgeAccentHex, 0.48);
          stationGroup.add(tower);

          const bayShelf1 = new THREE.Mesh(
            new THREE.BoxGeometry(0.68, 0.05, 0.56),
            chromeMat,
          );
          bayShelf1.position.set(0.18, 0.65, 0.02);
          const bayShelf2 = new THREE.Mesh(
            new THREE.BoxGeometry(0.68, 0.05, 0.56),
            chromeMat,
          );
          bayShelf2.position.set(0.18, 1.28, 0.02);
          stationGroup.add(bayShelf1, bayShelf2);

          const innerScreen = new THREE.Mesh(
            new THREE.PlaneGeometry(0.54, 0.44),
            screenMats.resume,
          );
          innerScreen.position.set(0.18, 0.98, 0.37);
          stationGroup.add(innerScreen);

          // Hinged vault cabinet door
          const doorPivot = new THREE.Group();
          doorPivot.position.set(0.62, 0.95, 0.37);
          const doorMesh = new THREE.Mesh(
            new RoundedBoxGeometry(0.78, 1.48, 0.075, 2, 0.02),
            trimMat,
          );
          doorMesh.position.set(-0.39, 0, 0);
          registerEdges(doorMesh, edgeAccentHex, 0.52);
          doorPivot.add(doorMesh);

          const doorHandle = new THREE.Mesh(
            new RoundedBoxGeometry(0.045, 0.34, 0.05, 2, 0.01),
            cyanBrightMat,
          );
          doorHandle.position.set(-0.68, 0, 0.045);
          doorPivot.add(doorHandle);
          stationGroup.add(doorPivot);

          // Left side console housing + crisp HUD monitor
          const sideBox = new THREE.Mesh(
            new RoundedBoxGeometry(0.7, 0.74, 0.68, 2, 0.03),
            trimMat,
          );
          sideBox.position.set(-0.58, 0.5, 0.06);
          registerEdges(sideBox, edgeAccentHex, 0.38);
          stationGroup.add(sideBox);

          const lowerLightBar = new THREE.Mesh(
            new THREE.BoxGeometry(0.56, 0.07, 0.05),
            cyanBrightMat,
          );
          lowerLightBar.position.set(-0.58, 0.34, 0.42);
          stationGroup.add(lowerLightBar);

          const sideMonFrame = new THREE.Mesh(
            new RoundedBoxGeometry(0.78, 0.58, 0.06, 2, 0.015),
            chassisMat,
          );
          sideMonFrame.position.set(-0.54, 1.18, 0.14);
          sideMonFrame.rotation.y = 0.22;
          registerEdges(sideMonFrame, edgeAccentHex, 0.65);
          const sideMonScreen = new THREE.Mesh(
            new THREE.PlaneGeometry(0.7, 0.5),
            screenMats.resume,
          );
          sideMonScreen.position.z = 0.036;
          sideMonFrame.add(sideMonScreen);
          stationGroup.add(sideMonFrame);

          // Levitating Holographic Resume Sheet with real CV CanvasTexture & laser scanner
          const holoResumeGroup = new THREE.Group();
          holoResumeGroup.position.set(0.18, 1.06, 0.54);

          const holoSheet = new THREE.Mesh(
            new THREE.PlaneGeometry(0.62, 0.8),
            screenMats.resume,
          );
          registerEdges(holoSheet, 0xffffff, 0.9);
          holoResumeGroup.add(holoSheet);

          const scanBeam = new THREE.Mesh(
            new THREE.BoxGeometry(0.68, 0.028, 0.035),
            cyanBrightMat,
          );
          holoResumeGroup.add(scanBeam);

          const sealRing = new THREE.Mesh(
            new THREE.TorusGeometry(0.46, 0.016, 8, 36),
            cyanGlowMat,
          );
          sealRing.rotation.x = Math.PI / 2;
          sealRing.position.y = -0.45;
          holoResumeGroup.add(sealRing);
          stationGroup.add(holoResumeGroup);

          const techFig = createStylizedFigure(
            chassisMat,
            trimMat,
            cyanBrightMat,
            "crouching",
          );
          techFig.group.position.set(0.1, 0.12, 0.82);
          techFig.group.rotation.y = Math.PI;
          techFig.armL.rotation.x = 1.15;
          techFig.armL.position.y = 0.84;
          techFig.armR.rotation.x = 0.55;

          const diagBar = new THREE.Mesh(
            new THREE.BoxGeometry(0.58, 0.055, 0.055),
            cyanBrightMat,
          );
          diagBar.position.set(-0.18, 0.98, -0.26);
          techFig.group.add(diagBar);
          stationGroup.add(techFig.group);

          animRefs.doorPivot = doorPivot;
          animRefs.holoResumeGroup = holoResumeGroup;
          animRefs.scanBeam = scanBeam;
          animRefs.sealRing = sealRing;
          animRefs.techFig = techFig;
          animRefs.diagBar = diagBar;
        }
        // ---------------- ABOUT STATION ----------------
        else if (st.id === "about") {
          const desk = new THREE.Mesh(
            new RoundedBoxGeometry(1.74, 0.1, 0.98, 2, 0.025),
            trimMat,
          );
          desk.position.y = 0.66;
          desk.castShadow = highQuality;
          registerEdges(desk, edgeAccentHex, 0.42);
          stationGroup.add(desk);

          const leg1 = new THREE.Mesh(
            new RoundedBoxGeometry(0.11, 0.64, 0.86, 2, 0.02),
            chassisMat,
          );
          leg1.position.set(-0.74, 0.32, 0);
          const leg2 = new THREE.Mesh(
            new RoundedBoxGeometry(0.11, 0.64, 0.86, 2, 0.02),
            chassisMat,
          );
          leg2.position.set(0.74, 0.32, 0);
          registerEdges(leg1, edgeAccentHex, 0.32);
          registerEdges(leg2, edgeAccentHex, 0.32);
          stationGroup.add(leg1, leg2);

          const pcTower = new THREE.Mesh(
            new RoundedBoxGeometry(0.34, 0.54, 0.58, 2, 0.03),
            chassisMat,
          );
          pcTower.position.set(0.52, 0.28, 0);
          registerEdges(pcTower, edgeAccentHex, 0.48);
          const pcStrip = new THREE.Mesh(
            new THREE.BoxGeometry(0.04, 0.42, 0.04),
            cyanBrightMat,
          );
          pcStrip.position.set(0.1, 0, 0.29);
          pcTower.add(pcStrip);
          stationGroup.add(pcTower);

          // Dual Crisp HUD Monitors
          const monFrame1 = new THREE.Mesh(
            new RoundedBoxGeometry(0.76, 0.5, 0.055, 2, 0.015),
            chassisMat,
          );
          monFrame1.position.set(-0.38, 1.02, -0.16);
          monFrame1.rotation.y = 0.22;
          registerEdges(monFrame1, edgeAccentHex, 0.65);
          const monScreen1 = new THREE.Mesh(
            new THREE.PlaneGeometry(0.68, 0.42),
            screenMats.about,
          );
          monScreen1.position.z = 0.032;
          monFrame1.add(monScreen1);

          const monFrame2 = new THREE.Mesh(
            new RoundedBoxGeometry(0.76, 0.5, 0.055, 2, 0.015),
            chassisMat,
          );
          monFrame2.position.set(0.4, 1.02, -0.14);
          monFrame2.rotation.y = -0.24;
          registerEdges(monFrame2, edgeAccentHex, 0.65);
          const monScreen2 = new THREE.Mesh(
            new THREE.PlaneGeometry(0.68, 0.42),
            screenMats.works,
          );
          monScreen2.position.z = 0.032;
          monFrame2.add(monScreen2);
          stationGroup.add(monFrame1, monFrame2);

          // Ergonomic Swivel Chair
          const chairPivot = new THREE.Group();
          chairPivot.position.set(0, 0, 0.62);
          const chairBase = new THREE.Mesh(
            new THREE.CylinderGeometry(0.28, 0.34, 0.08, 16),
            chromeMat,
          );
          chairBase.position.y = 0.04;
          const chairSeat = new THREE.Mesh(
            new RoundedBoxGeometry(0.52, 0.56, 0.48, 2, 0.04),
            chassisMat,
          );
          chairSeat.position.y = 0.42;
          registerEdges(chairSeat, edgeAccentHex, 0.38);
          chairPivot.add(chairBase, chairSeat);
          stationGroup.add(chairPivot);

          // Compact subtle holographic core on desk (keeps monitors & label super sharp)
          const aboutHolo = new THREE.Group();
          const orbitRing = new THREE.Group();

          animRefs.chairPivot = chairPivot;
          animRefs.aboutHolo = aboutHolo;
          animRefs.aboutOrbitRing = orbitRing;
        }
        // ---------------- SKILLS STATION (Rotary Turntable + Robotic Arm + Glowing Cube) ----------------
        else if (st.id === "skills") {
          const outerRing = new THREE.Mesh(
            new THREE.CylinderGeometry(1.18, 1.26, 0.14, 40),
            chassisMat,
          );
          outerRing.position.y = 0.07;
          registerEdges(outerRing, edgeAccentHex, 0.16);
          stationGroup.add(outerRing);

          const silverDisc = new THREE.Mesh(
            new THREE.CylinderGeometry(1.0, 1.0, 0.055, 40),
            trimMat,
          );
          silverDisc.position.y = 0.16;
          stationGroup.add(silverDisc);

          const ringGlow = new THREE.Mesh(
            new THREE.TorusGeometry(1.06, 0.014, 10, 44),
            trimMat,
          );
          ringGlow.rotation.x = Math.PI / 2;
          ringGlow.position.y = 0.18;
          stationGroup.add(ringGlow);

          // Articulated 3-Axis Robotic Foundry Arm
          const turretPivot = new THREE.Group();
          turretPivot.position.set(-0.22, 0.2, -0.18);

          const baseServo = new THREE.Mesh(
            new THREE.CylinderGeometry(0.32, 0.38, 0.28, 22),
            chassisMat,
          );
          baseServo.position.y = 0.14;
          registerEdges(baseServo, edgeAccentHex, 0.45);
          turretPivot.add(baseServo);

          const shoulderPivot = new THREE.Group();
          shoulderPivot.position.set(0, 0.28, 0);
          const lowerArm = new THREE.Mesh(
            new RoundedBoxGeometry(0.2, 0.96, 0.2, 2, 0.03),
            chassisMat,
          );
          lowerArm.position.y = 0.48;
          lowerArm.rotation.z = -0.22;
          registerEdges(lowerArm, edgeAccentHex, 0.45);
          shoulderPivot.add(lowerArm);

          const elbowJoint = new THREE.Mesh(
            new THREE.CylinderGeometry(0.12, 0.12, 0.26, 18),
            chromeMat,
          );
          elbowJoint.rotation.x = Math.PI / 2;
          elbowJoint.position.set(0.14, 0.9, 0);
          shoulderPivot.add(elbowJoint);

          const elbowPivot = new THREE.Group();
          elbowPivot.position.set(0.14, 0.9, 0);
          const upperArm = new THREE.Mesh(
            new RoundedBoxGeometry(0.15, 0.74, 0.15, 2, 0.025),
            trimMat,
          );
          upperArm.position.set(0.24, 0.12, 0.1);
          upperArm.rotation.z = -1.06;
          registerEdges(upperArm, edgeAccentHex, 0.48);

          const gripperTip = new THREE.Mesh(
            new THREE.TorusGeometry(0.12, 0.022, 8, 24),
            cyanBrightMat,
          );
          gripperTip.position.set(0.56, 0.28, 0.16);
          gripperTip.rotation.y = Math.PI / 2;
          elbowPivot.add(upperArm, gripperTip);
          shoulderPivot.add(elbowPivot);
          turretPivot.add(shoulderPivot);
          stationGroup.add(turretPivot);

          // Crisp Glowing Neon Cyan Cube Held by Robotic Arm (Matches Reference Image!)
          const cubeGroup = new THREE.Group();
          cubeGroup.position.set(0.46, 0.92, 0.24);
          const holoCore = new THREE.Mesh(
            new RoundedBoxGeometry(0.46, 0.46, 0.46, 2, 0.04),
            cyanBrightMat,
          );
          const wireCube = new THREE.Mesh(
            new THREE.BoxGeometry(0.58, 0.58, 0.58),
            new THREE.MeshBasicMaterial({
              color: cyanHex,
              wireframe: true,
              transparent: true,
              opacity: 0.26,
            }),
          );
          const skillOrbit = new THREE.Group();
          cubeGroup.add(holoCore, wireCube, skillOrbit);
          stationGroup.add(cubeGroup);

          animRefs.turretPivot = turretPivot;
          animRefs.shoulderPivot = shoulderPivot;
          animRefs.elbowPivot = elbowPivot;
          animRefs.cubeGroup = cubeGroup;
          animRefs.wireCube = wireCube;
          animRefs.skillOrbit = skillOrbit;
        }
        // ---------------- EXPERIENCE STATION ----------------
        else if (st.id === "experience") {
          const ped = new THREE.Mesh(
            new RoundedBoxGeometry(0.84, 0.8, 0.62, 2, 0.035),
            chassisMat,
          );
          ped.position.y = 0.4;
          ped.castShadow = highQuality;
          registerEdges(ped, edgeAccentHex, 0.42);
          stationGroup.add(ped);

          const deskTop = new THREE.Mesh(
            new RoundedBoxGeometry(1.78, 0.09, 1.04, 2, 0.025),
            chassisMat,
          );
          deskTop.position.y = 0.86;
          deskTop.rotation.x = 0.32;
          registerEdges(deskTop, edgeAccentHex, 0.48);
          stationGroup.add(deskTop);

          const holoMap = new THREE.Mesh(
            new THREE.PlaneGeometry(1.58, 0.86),
            screenMats.experience,
          );
          holoMap.rotation.x = -Math.PI / 2 + 0.32;
          holoMap.position.set(0, 0.92, 0.02);
          stationGroup.add(holoMap);

          // 7 Dynamic Kinetic Growth Columns
          const eqBars = [];
          for (let b = 0; b < 7; b++) {
            const bar = new THREE.Mesh(
              new RoundedBoxGeometry(0.08, 0.28, 0.08, 2, 0.015),
              b % 2 === 0 ? cyanBrightMat : cyanGlowMat,
            );
            bar.position.set(-0.6 + b * 0.2, 1.08, -0.06);
            stationGroup.add(bar);
            eqBars.push(bar);
          }

          const timelineHalo = new THREE.Group();

          const operator = createStylizedFigure(
            chassisMat,
            trimMat,
            cyanBrightMat,
            "typing",
          );
          operator.group.position.set(0, 0, 0.74);
          operator.group.rotation.y = Math.PI;
          stationGroup.add(operator.group);

          animRefs.eqBars = eqBars;
          animRefs.timelineHalo = timelineHalo;
          animRefs.expOperator = operator;
        }
        // ---------------- CREDENTIALS STATION (Overview Pedestal + 4x2 Animated 3D Gallery) ----------------
        else if (st.id === "credentials") {
          const overviewMonument = new THREE.Group();
          stationGroup.add(overviewMonument);

          const ped = new THREE.Mesh(
            new THREE.CylinderGeometry(0.84, 0.98, 0.22, 32),
            chassisMat,
          );
          ped.position.y = 0.11;
          ped.castShadow = highQuality;
          registerEdges(ped, edgeAccentHex, 0.18);
          overviewMonument.add(ped);

          const pedRing = new THREE.Mesh(
            new THREE.TorusGeometry(0.86, 0.022, 10, 40),
            cyanGlowMat,
          );
          pedRing.rotation.x = Math.PI / 2;
          pedRing.position.y = 0.23;
          overviewMonument.add(pedRing);

          // Single Crisp Neon Cyan Torso Halo Ring (Overview)
          const haloRingA = new THREE.Mesh(
            new THREE.TorusGeometry(0.58, 0.018, 10, 40),
            cyanBrightMat,
          );
          haloRingA.rotation.x = Math.PI / 2;
          haloRingA.position.y = 1.15;
          overviewMonument.add(haloRingA);

          const mainFig = createStylizedFigure(
            chassisMat,
            trimMat,
            cyanBrightMat,
            "standing",
          );
          mainFig.group.position.y = 0.22;
          overviewMonument.add(mainFig.group);

          // 4x2 Terraced 3D Exhibition Gallery (Revealed cleanly on right side when Credentials opens!)
          const cohortGroup = new THREE.Group();
          cohortGroup.visible = false;
          stationGroup.add(cohortGroup);

          // Subtle architectural gallery floor rails connecting both rows
          const railMat = new THREE.MeshBasicMaterial({
            color: lightMode ? 0x0284c7 : 0x5ceeff,
            transparent: true,
            opacity: lightMode ? 0.45 : 0.6,
            toneMapped: false,
          });
          [-1.75, 1.45].forEach((rz) => {
            const rowRail = new THREE.Mesh(
              new THREE.BoxGeometry(5.9, 0.02, 0.04),
              railMat,
            );
            rowRail.position.set(3.525, 0.018, rz);
            cohortGroup.add(rowRail);
          });
          [0.6, 2.55, 4.5, 6.45].forEach((rx) => {
            const colRail = new THREE.Mesh(
              new THREE.BoxGeometry(0.035, 0.018, 3.2),
              railMat,
            );
            colRail.position.set(rx, 0.016, -0.15);
            cohortGroup.add(colRail);
          });

          // Glowing vertical selection beacon pillar for active credential
          const selBeacon = new THREE.Mesh(
            new THREE.CylinderGeometry(0.42, 0.56, 2.2, 28, 1, true),
            new THREE.MeshBasicMaterial({
              color: lightMode ? 0x0284c7 : 0x67f2ff,
              transparent: true,
              opacity: lightMode ? 0.14 : 0.2,
              side: THREE.DoubleSide,
              depthWrite: false,
              toneMapped: false,
            }),
          );
          selBeacon.position.y = 1.1;
          cohortGroup.add(selBeacon);

          // 4 columns x 2 terraced rows cleanly positioned to the right of the Credentials UI card
          const galleryLayout = [
            // Back Row (01-04): elevated terrace step for crystal-clear sightlines
            { x: 0.6, y: 0.28, z: -1.75 },
            { x: 2.55, y: 0.28, z: -1.75 },
            { x: 4.5, y: 0.28, z: -1.75 },
            { x: 6.45, y: 0.28, z: -1.75 },
            // Front Row (05-08)
            { x: 0.6, y: 0.0, z: 1.45 },
            { x: 2.55, y: 0.0, z: 1.45 },
            { x: 4.5, y: 0.0, z: 1.45 },
            { x: 6.45, y: 0.0, z: 1.45 },
          ];

          const cohortNodes = ALL_CREDENTIALS.map((cred, idx) => {
            const slot = galleryLayout[idx % galleryLayout.length];
            const nodeGrp = new THREE.Group();
            nodeGrp.position.set(slot.x, slot.y, slot.z);

            // Individual Beveled Cylindrical Exhibition Pedestal
            const plinthBase = new THREE.Mesh(
              new THREE.CylinderGeometry(0.56, 0.66, 0.22, 28),
              chassisMat,
            );
            plinthBase.position.y = 0.11;
            plinthBase.castShadow = highQuality;
            registerEdges(plinthBase, edgeAccentHex, 0.2);
            nodeGrp.add(plinthBase);

            const plinthTop = new THREE.Mesh(
              new THREE.CylinderGeometry(0.46, 0.5, 0.05, 28),
              trimMat,
            );
            plinthTop.position.y = 0.24;
            nodeGrp.add(plinthTop);

            const ringMat = new THREE.MeshBasicMaterial({
              color: lightMode ? 0x0284c7 : 0x78f6ff,
              transparent: true,
              opacity: idx === 0 ? 1.0 : 0.42,
              toneMapped: false,
            });
            const plinthRing = new THREE.Mesh(
              new THREE.TorusGeometry(0.57, 0.022, 10, 36),
              ringMat,
            );
            plinthRing.rotation.x = Math.PI / 2;
            plinthRing.position.y = 0.23;
            nodeGrp.add(plinthRing);

            const glowPadMat = new THREE.MeshBasicMaterial({
              color: lightMode ? 0x0284c7 : 0x78f6ff,
              transparent: true,
              opacity: idx === 0 ? (lightMode ? 0.28 : 0.45) : 0.0,
              side: THREE.DoubleSide,
              depthWrite: false,
              toneMapped: false,
            });
            const glowPad = new THREE.Mesh(
              new THREE.CircleGeometry(0.76, 32),
              glowPadMat,
            );
            glowPad.rotation.x = -Math.PI / 2;
            glowPad.position.y = 0.022;
            nodeGrp.add(glowPad);

            // Unique Creative Motionable 3D Sculpture for this Credential!
            const sculpture = createCredentialSculpture(cred.id, {
              chassisMat,
              trimMat,
              chromeMat,
              goldMat,
              cyanGlowMat,
              cyanBrightMat,
              lightMode,
            });
            sculpture.group.position.y = 0.72;
            nodeGrp.add(sculpture.group);

            // Crisp Floating Credential Badge Sprite
            const spriteTex = createCredentialSpriteTexture(
              cred.label,
              cred.role,
              idx === 0,
              lightMode,
              maxAniso,
            );
            const spriteMat = new THREE.SpriteMaterial({
              map: spriteTex,
              transparent: true,
              toneMapped: false,
            });
            const sprite = new THREE.Sprite(spriteMat);
            sprite.position.set(0, 1.96, 0);
            sprite.scale.set(1.52, 0.42, 1);
            nodeGrp.add(sprite);

            const cHit = new THREE.Mesh(
              new THREE.BoxGeometry(1.5, 2.25, 1.5),
              new THREE.MeshBasicMaterial({ visible: false }),
            );
            cHit.position.set(0, 1.1, 0);
            cHit.userData = { credentialIndex: idx };
            nodeGrp.add(cHit);
            credentialHitboxes.push(cHit);

            cohortGroup.add(nodeGrp);
            return {
              sprite,
              sculpture,
              ringMat,
              glowPadMat,
              credIndex: idx,
              wasSelected: idx === 0,
              pos: [slot.x, slot.y, slot.z],
            };
          });

          animRefs.overviewMonument = overviewMonument;
          animRefs.haloRingA = haloRingA;
          animRefs.cohortGroup = cohortGroup;
          animRefs.cohortNodes = cohortNodes;
          animRefs.selBeacon = selBeacon;
        }
        // ---------------- BACKSTAGE STATION (Monolithic Gate Facing Camera) ----------------
        else if (st.id === "backstage") {
          hoverPad.rotation.z = -0.58;
          padBorder.rotation.z = Math.PI / 4 - 0.58;
          stationGroup.rotation.y = 0.58;
          const leftPillar = new THREE.Mesh(
            new RoundedBoxGeometry(0.42, 1.98, 0.54, 3, 0.04),
            chassisMat,
          );
          leftPillar.position.set(-0.78, 0.99, 0);
          leftPillar.castShadow = highQuality;
          registerEdges(leftPillar, edgeAccentHex, 0.45);

          const leftSideWing = new THREE.Mesh(
            new RoundedBoxGeometry(0.18, 1.5, 0.38, 2, 0.025),
            trimMat,
          );
          leftSideWing.position.set(-1.04, 0.75, 0);

          const rightPillar = new THREE.Mesh(
            new RoundedBoxGeometry(0.42, 1.98, 0.54, 3, 0.04),
            chassisMat,
          );
          rightPillar.position.set(0.78, 0.99, 0);
          rightPillar.castShadow = highQuality;
          registerEdges(rightPillar, edgeAccentHex, 0.45);

          const rightSideWing = new THREE.Mesh(
            new RoundedBoxGeometry(0.18, 1.5, 0.38, 2, 0.025),
            trimMat,
          );
          rightSideWing.position.set(1.04, 0.75, 0);

          const lintel = new THREE.Mesh(
            new RoundedBoxGeometry(2.02, 0.34, 0.58, 3, 0.045),
            chassisMat,
          );
          lintel.position.set(0, 2.02, 0);
          registerEdges(lintel, edgeAccentHex, 0.5);

          const crownStep = new THREE.Mesh(
            new RoundedBoxGeometry(1.24, 0.2, 0.48, 2, 0.03),
            trimMat,
          );
          crownStep.position.set(0, 2.28, 0);
          registerEdges(crownStep, edgeAccentHex, 0.5);

          stationGroup.add(
            leftPillar,
            leftSideWing,
            rightPillar,
            rightSideWing,
            lintel,
            crownStep,
          );

          const beaconL = new THREE.Mesh(
            new THREE.CylinderGeometry(0.095, 0.095, 0.56, 16),
            cyanBrightMat,
          );
          beaconL.rotation.x = Math.PI / 2;
          beaconL.position.set(-0.76, 1.78, 0.02);
          const beaconR = new THREE.Mesh(
            new THREE.CylinderGeometry(0.095, 0.095, 0.56, 16),
            cyanBrightMat,
          );
          beaconR.rotation.x = Math.PI / 2;
          beaconR.position.set(0.76, 1.78, 0.02);

          const midNodeL = new THREE.Mesh(
            new THREE.BoxGeometry(0.14, 0.24, 0.56),
            cyanBrightMat,
          );
          midNodeL.position.set(-0.76, 1.15, 0);
          const midNodeR = new THREE.Mesh(
            new THREE.BoxGeometry(0.14, 0.24, 0.56),
            cyanBrightMat,
          );
          midNodeR.position.set(0.76, 1.15, 0);
          stationGroup.add(beaconL, beaconR, midNodeL, midNodeR);

          [-0.075, 0, 0.075].forEach((slitOff) => {
            const slitL = new THREE.Mesh(
              new THREE.BoxGeometry(0.028, 0.54, 0.56),
              cyanBrightMat,
            );
            slitL.position.set(-0.76 + slitOff, 0.52, 0);
            const slitR = new THREE.Mesh(
              new THREE.BoxGeometry(0.028, 0.54, 0.56),
              cyanBrightMat,
            );
            slitR.position.set(0.76 + slitOff, 0.52, 0);
            stationGroup.add(slitL, slitR);
          });

          const doorLeft = new THREE.Mesh(
            new RoundedBoxGeometry(0.56, 1.68, 0.16, 2, 0.02),
            trimMat,
          );
          doorLeft.position.set(-0.28, 0.9, 0);
          registerEdges(doorLeft, edgeAccentHex, 0.45);

          const doorRight = new THREE.Mesh(
            new RoundedBoxGeometry(0.56, 1.68, 0.16, 2, 0.02),
            trimMat,
          );
          doorRight.position.set(0.28, 0.9, 0);
          registerEdges(doorRight, edgeAccentHex, 0.45);

          const portalCoreMat = new THREE.MeshBasicMaterial({
            color: cyanBrightHex,
            transparent: true,
            opacity: 0.26,
            side: THREE.DoubleSide,
          });
          const portalCore = new THREE.Mesh(
            new THREE.PlaneGeometry(1.12, 1.68),
            portalCoreMat,
          );
          portalCore.position.set(0, 0.9, 0.02);

          // Spinning Stargate Vortex Iris + Crystal (reveals cleanly when portal opens!)
          const portalIris = new THREE.Mesh(
            new THREE.TorusGeometry(0.46, 0.024, 10, 32),
            cyanBrightMat,
          );
          portalIris.position.set(0, 1.02, 0.12);
          portalIris.visible = false;

          const portalCrystal = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.16, 0),
            cyanBrightMat,
          );
          portalCrystal.position.set(0, 1.02, 0.16);
          portalCrystal.visible = false;

          stationGroup.add(
            doorLeft,
            doorRight,
            portalCore,
            portalIris,
            portalCrystal,
          );

          animRefs.doorLeft = doorLeft;
          animRefs.doorRight = doorRight;
          animRefs.portalCoreMat = portalCoreMat;
          animRefs.portalIris = portalIris;
          animRefs.portalCrystal = portalCrystal;
        }

        // Crisp Supersampled Floor Bracket Label (`⌜ LABEL ⌟`) — Zero Blur
        const labelTex = createIsometricLabelTexture(
          st.label,
          false,
          lightMode,
          maxAniso,
        );
        const labelMat = new THREE.MeshBasicMaterial({
          map: labelTex,
          transparent: true,
          depthWrite: false,
          toneMapped: false,
        });
        const labelMesh = new THREE.Mesh(
          new THREE.PlaneGeometry(3.75, 0.94),
          labelMat,
        );
        labelMesh.rotation.x = -Math.PI / 2;
        labelMesh.rotation.z = Math.PI / 4;
        labelMesh.position.set(
          st.pos[0] + st.labelOffset[0],
          0.03,
          st.pos[2] + st.labelOffset[2],
        );
        scene.add(labelMesh);

        // Generous Raycast Hitbox
        const hitMesh = new THREE.Mesh(
          new THREE.BoxGeometry(3.05, 2.55, 3.05),
          new THREE.MeshBasicMaterial({ visible: false }),
        );
        hitMesh.position.set(st.pos[0], 1.15, st.pos[2]);
        hitMesh.userData = { stationId: st.id };
        scene.add(hitMesh);
        interactiveHitboxes.push(hitMesh);

        stationObjects[st.id] = {
          station: st,
          group: stationGroup,
          hoverPad,
          padMat,
          padBorderMat,
          traceGroup,
          traceMat,
          traceSegments,
          packetA,
          packetB,
          curveVectors,
          labelMesh,
          animRefs,
          wasHighlighted: false,
        };
      });

      // Register live GLTF/GLB Exporter (Export live 3D station or world straight to Blender!)
      if (callbacksRef.current.onRegisterExporter) {
        callbacksRef.current.onRegisterExporter((targetStationId = null) => {
          const exporter = new GLTFExporter();
          const targetObj =
            targetStationId && stationObjects[targetStationId]
              ? stationObjects[targetStationId].group
              : scene;
          const filename = targetStationId
            ? `shubh_circuit_${targetStationId}.glb`
            : "shubh_isometric_circuit_world.glb";
          return new Promise((resolve, reject) => {
            exporter.parse(
              targetObj,
              (result) => {
                if (result instanceof ArrayBuffer) {
                  const blob = new Blob([result], {
                    type: "model/gltf-binary",
                  });
                  const url = URL.createObjectURL(blob);
                  const link = document.createElement("a");
                  link.href = url;
                  link.download = filename;
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                  setTimeout(() => URL.revokeObjectURL(url), 1500);
                  resolve(filename);
                } else {
                  reject(new Error("Unexpected GLTF output format."));
                }
              },
              (err) => reject(err),
              { binary: true, onlyVisible: false },
            );
          });
        });
      }

      // 6. Raycaster, Drag Orbit, Wheel Zoom & Pointer Interaction
      const raycaster = new THREE.Raycaster();
      const pointerNDC = new THREE.Vector2(-99, -99);
      const mouseParallax = { x: 0, y: 0 };
      const orbitOffset = { azimuth: 0, polar: 0, zoom: 1.0 };
      const dragState = { active: false, moved: false, startX: 0, startY: 0 };

      const updatePointer = (clientX, clientY) => {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
        mouseParallax.x = pointerNDC.x;
        mouseParallax.y = pointerNDC.y;
      };

      const onPointerDown = (e) => {
        dragState.active = true;
        dragState.moved = false;
        dragState.startX = e.clientX;
        dragState.startY = e.clientY;
        updatePointer(e.clientX, e.clientY);
      };

      const onPointerMove = (e) => {
        updatePointer(e.clientX, e.clientY);
        if (
          dragState.active &&
          !stateRef.current.activeStationId &&
          stateRef.current.entered
        ) {
          const dx = e.clientX - dragState.startX;
          const dy = e.clientY - dragState.startY;
          if (Math.hypot(dx, dy) > 5) dragState.moved = true;
          orbitOffset.azimuth = Math.max(
            -0.65,
            Math.min(0.65, orbitOffset.azimuth - dx * 0.0022),
          );
          orbitOffset.polar = Math.max(
            -0.3,
            Math.min(0.3, orbitOffset.polar - dy * 0.0016),
          );
          dragState.startX = e.clientX;
          dragState.startY = e.clientY;
        }
      };

      const onPointerUp = (e) => {
        // Only trigger 3D raycast clicks when clicking directly on the WebGL canvas
        if (
          e.target === renderer.domElement &&
          !dragState.moved &&
          stateRef.current.entered
        ) {
          updatePointer(e.clientX, e.clientY);
          raycaster.setFromCamera(pointerNDC, camera);
          if (stateRef.current.activeStationId === "credentials") {
            const cHits = raycaster.intersectObjects(credentialHitboxes, false);
            if (cHits.length > 0) {
              callbacksRef.current.onSelectCredentialIndex(
                cHits[0].object.userData.credentialIndex,
              );
            }
          } else if (!stateRef.current.activeStationId) {
            const hits = raycaster.intersectObjects(interactiveHitboxes, false);
            if (hits.length > 0) {
              callbacksRef.current.onSelectStation(
                hits[0].object.userData.stationId,
              );
            }
          }
        }
        dragState.active = false;
      };

      const onWheel = (e) => {
        if (!stateRef.current.activeStationId && stateRef.current.entered) {
          orbitOffset.zoom = Math.max(
            0.72,
            Math.min(1.38, orbitOffset.zoom + e.deltaY * 0.0005),
          );
        }
      };

      const onDoubleClick = () => {
        if (!stateRef.current.activeStationId) {
          orbitOffset.azimuth = 0;
          orbitOffset.polar = 0;
          orbitOffset.zoom = 1.0;
        }
      };

      let contextLost = false;
      const onContextLost = (e) => {
        e.preventDefault();
        contextLost = true;
      };
      const onContextRestored = () => {
        contextLost = false;
        prevTime = performance.now();
        lastFpsTime = prevTime;
        frames = 0;
      };
      const onVisibilityChange = () => {
        if (!document.hidden) {
          prevTime = performance.now();
          lastFpsTime = prevTime;
          frames = 0;
        }
      };

      const domEl = renderer.domElement;
      domEl.addEventListener("pointerdown", onPointerDown);
      domEl.addEventListener("wheel", onWheel, { passive: true });
      domEl.addEventListener("dblclick", onDoubleClick);
      domEl.addEventListener("webglcontextlost", onContextLost, false);
      domEl.addEventListener("webglcontextrestored", onContextRestored, false);
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);
      document.addEventListener("visibilitychange", onVisibilityChange);

      const onResize = () => {
        if (!container) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener("resize", onResize);

      // 7. Main 60FPS Render & Choreography Loop
      const animationStartTime = performance.now();
      let prevTime = animationStartTime;
      let frames = 0;
      let lastFpsTime = animationStartTime;
      const initialActiveSt = stateRef.current.activeStationId
        ? STATIONS.find((s) => s.id === stateRef.current.activeStationId)
        : null;
      const currentCamPos = initialActiveSt?.camFocus
        ? new THREE.Vector3(...initialActiveSt.camFocus.pos)
        : defaultCamPos.clone();
      const currentLookAt = initialActiveSt?.camFocus
        ? new THREE.Vector3(...initialActiveSt.camFocus.look)
        : defaultLookAt.clone();
      const targetPos = new THREE.Vector3();
      const targetLook = new THREE.Vector3();

      const animate = () => {
        rafId = requestAnimationFrame(animate);
        if (document.hidden || contextLost) return;
        const now = performance.now();
        const dt = Math.min(0.05, (now - prevTime) / 1000);
        prevTime = now;
        const t = (now - animationStartTime) / 1000;

        const {
          entered: isEntered,
          bootStartTime: bootStart,
          activeStationId: curActive,
          hoveredStationId: curHovered,
          activeCredentialIndex: curCredIdx,
          reducedMotion: curReduced,
          lightMode: curLight,
        } = stateRef.current;

        frames++;
        if (now - lastFpsTime >= 450) {
          callbacksRef.current.onFpsUpdate(
            Math.round((frames * 1000) / (now - lastFpsTime)),
          );
          frames = 0;
          lastFpsTime = now;
        }

        // Update floating ambient circuit data motes
        if (!curReduced) {
          const posAttr = moteGeo.getAttribute("position");
          for (let i = 0; i < moteCount; i++) {
            let y = posAttr.getY(i) + moteSpeeds[i] * dt;
            if (y > 6.8) y = 0.15;
            posAttr.setY(i, y);
          }
          posAttr.needsUpdate = true;
        }

        const bootElapsed =
          isEntered && bootStart > 0 ? (now - bootStart) / 1000 : 99;
        const isBooting = isEntered && !curReduced && bootElapsed < 3.25;

        // Boot Stage 1: Levitating Quantum Cube docks onto CPU
        if (isBooting && bootElapsed < 1.55) {
          bootCube.visible = true;
          const dockProgress = Math.max(
            0,
            Math.min(1, (bootElapsed - 0.5) / 1.0),
          );
          const easeInOut =
            dockProgress < 0.5
              ? 2 * dockProgress * dockProgress
              : 1 - Math.pow(-2 * dockProgress + 2, 2) / 2;
          bootCube.position.y = 2.8 * (1 - easeInOut) + 0.45 * easeInOut;
          bootCube.rotation.y = bootElapsed * 2.4;
          bootCube.rotation.x = bootElapsed * 1.1;
          const s = 1 - easeInOut * 0.25;
          bootCube.scale.set(s, s, s);
        } else {
          bootCube.visible = false;
        }

        // Boot Stage 2: Eight monolithic spawn blocks dissolve into sculpted monuments
        const showSpawnBlocks =
          isBooting && bootElapsed >= 2.0 && bootElapsed < 3.05;
        spawnBlocksGroup.visible = showSpawnBlocks;
        if (showSpawnBlocks) {
          const sp = (bootElapsed - 2.0) / 1.05;
          const blockScale =
            sp < 0.45 ? sp / 0.45 : Math.max(0.01, 1 - (sp - 0.45) / 0.55);
          spawnBlocks.forEach((b) => {
            b.scale.set(1, blockScale, 1);
            b.position.y = 0.69 * blockScale;
          });
          spawnBlockMat.opacity =
            sp < 0.55 ? 0.92 : Math.max(0, 1 - (sp - 0.55) / 0.45);
        }

        const stationsRevealed = !isBooting || bootElapsed >= 2.45;

        if (isEntered && stationsRevealed && !curActive && !dragState.active) {
          raycaster.setFromCamera(pointerNDC, camera);
          const hits = raycaster.intersectObjects(interactiveHitboxes, false);
          const hitId =
            hits.length > 0 ? hits[0].object.userData.stationId : null;
          if (hitId !== curHovered) callbacksRef.current.onHoverStation(hitId);
          domEl.style.cursor = hitId ? "pointer" : "grab";
        } else if (curActive === "credentials") {
          raycaster.setFromCamera(pointerNDC, camera);
          const cHits = raycaster.intersectObjects(credentialHitboxes, false);
          domEl.style.cursor = cHits.length > 0 ? "pointer" : "default";
        } else {
          domEl.style.cursor = "default";
        }

        const boardOverviewVisible = !curActive;
        cpuGroup.visible = boardOverviewVisible;

        // Sleek Flat CPU Pulse Wave Animation (Matches Reference Image!)
        if (!curReduced && boardOverviewVisible) {
          const pulseCycle = (t * 0.48) % 1;
          const pulseScale = 1 + pulseCycle * 0.72;
          pulseRing.scale.set(pulseScale, pulseScale, 1);
          pulseRingMat.opacity = Math.max(0, 0.65 * (1 - pulseCycle));

          cpuSpireMat.opacity =
            (curLight ? 0.12 : 0.28) + Math.sin(t * 2.6) * 0.1;
        }

        // Circular Cyan Shockwave Animation upon clicking EXIT
        const shockElapsed = (now - shockwaveStartRef.current) / 1000;
        if (shockElapsed >= 0 && shockElapsed < 1.05 && !curReduced) {
          shockMesh.visible = true;
          const progress = shockElapsed / 1.05;
          const easeOut = 1 - Math.pow(1 - progress, 3);
          const ringRadius = 1.2 + easeOut * 21.5;
          shockMesh.scale.set(ringRadius, ringRadius, 1);
          shockMat.opacity = 0.9 * (1 - progress);
        } else {
          shockMesh.visible = false;
        }

        // Dynamic Neon Uplight tracking hovered / active station
        const litStationId = curActive || curHovered;
        const litStation = litStationId
          ? STATIONS.find((s) => s.id === litStationId)
          : null;
        if (litStation && stationsRevealed) {
          hoverPointLight.position.x +=
            (litStation.pos[0] - hoverPointLight.position.x) * 0.22;
          hoverPointLight.position.z +=
            (litStation.pos[2] - hoverPointLight.position.z) * 0.22;
          const targetIntensity = curLight ? 1.8 : 3.2;
          hoverPointLight.intensity +=
            (targetIntensity - hoverPointLight.intensity) * 0.2;
        } else {
          hoverPointLight.intensity += (0 - hoverPointLight.intensity) * 0.18;
        }

        // Update All 8 Sculpted Stations & Per-Monument Animations
        const transmitElapsed = (now - transmitStartRef.current) / 1000;
        const isTransmitting = transmitElapsed >= 0 && transmitElapsed < 2.2;
        // Boot Stage 3 (2.4s - 3.25s): Progressive outward circuit trace ignition
        const traceProgress =
          !isBooting || curReduced
            ? 1
            : Math.max(0, Math.min(1, (bootElapsed - 2.35) / 0.85));

        STATIONS.forEach((st, idx) => {
          const obj = stationObjects[st.id];
          const isThisActive = curActive === st.id;
          const isHighlighted = curHovered === st.id || isThisActive;

          obj.group.visible = stationsRevealed && (!curActive || isThisActive);
          obj.traceGroup.visible = stationsRevealed && !curActive;
          obj.labelMesh.visible = stationsRevealed && !curActive;

          // Progressive outward trace reveal during boot
          if (obj.traceSegments && obj.traceGroup.visible) {
            const segTotal = obj.traceSegments.length;
            obj.traceSegments.forEach((seg, sIdx) => {
              const segStart = sIdx / segTotal;
              const segEnd = (sIdx + 1) / segTotal;
              const localP = Math.max(
                0,
                Math.min(1, (traceProgress - segStart) / (segEnd - segStart)),
              );
              seg.segMesh.visible = localP > 0.01;
              seg.via.visible = localP >= 0.98;
              if (seg.isX) {
                seg.segMesh.scale.set(Math.max(0.001, localP), 1, 1);
                seg.segMesh.position.lerpVectors(seg.p1, seg.mid, localP);
              } else {
                seg.segMesh.scale.set(1, 1, Math.max(0.001, localP));
                seg.segMesh.position.lerpVectors(seg.p1, seg.mid, localP);
              }
            });
          }

          // Crisp Solid Electric-Cyan Hover Square Pad (Zero Blur!)
          const targetPadOpacity =
            curHovered === st.id && !curActive ? (curLight ? 0.42 : 0.86) : 0;
          obj.padMat.opacity += (targetPadOpacity - obj.padMat.opacity) * 0.24;
          obj.padBorderMat.opacity =
            curHovered === st.id && !curActive ? 0.95 : 0;
          obj.traceMat.opacity = isHighlighted ? 1.0 : 0.74;

          if (isHighlighted !== obj.wasHighlighted) {
            obj.wasHighlighted = isHighlighted;
            if (obj.labelMesh.material.map) {
              obj.labelMesh.material.map.dispose();
            }
            obj.labelMesh.material.map = createIsometricLabelTexture(
              st.label,
              isHighlighted,
              curLight,
              maxAniso,
            );
            obj.labelMesh.material.needsUpdate = true;
          }

          const targetLift =
            curHovered === st.id && !curActive && !curReduced ? 0.16 : 0;
          obj.group.position.y += (targetLift - obj.group.position.y) * 0.15;

          const a = obj.animRefs;
          const speedMult = isHighlighted ? 1.85 : 1.0;

          if (st.id === "works") {
            if (a.ledStrips) {
              a.ledStrips.forEach((mat, rIdx) => {
                mat.opacity = curReduced
                  ? 0.88
                  : 0.42 + 0.58 * Math.sin(t * 2.9 * speedMult - rIdx * 0.72);
              });
            }
            if (!curReduced && a.operator) {
              a.operator.armL.rotation.x = 0.65 + Math.sin(t * 9.5) * 0.15;
              a.operator.armR.rotation.x = 0.65 + Math.cos(t * 9.5) * 0.15;
            }
            if (!curReduced && a.holoBlueprint) {
              a.holoBlueprint.position.y = 2.38 + Math.sin(t * 2.1) * 0.12;
              a.holoBlueprint.rotation.y = t * 0.95 * speedMult;
              a.bpShards.forEach((shard, sIdx) => {
                const ang = t * 1.8 * speedMult + (sIdx * Math.PI * 2) / 3;
                shard.position.set(
                  Math.cos(ang) * 0.46,
                  Math.sin(ang * 2) * 0.12,
                  Math.sin(ang) * 0.46,
                );
                shard.rotation.y = t * 2.6;
              });
            }
          } else if (st.id === "contact") {
            if (!curReduced && a.dishTurret) {
              if (isTransmitting) {
                // Lock dish upright & fire transmission beam!
                a.dishPivot.rotation.x +=
                  (0.04 - a.dishPivot.rotation.x) * 0.18;
                a.dishTurret.rotation.y += dt * 2.6;
              } else {
                a.dishPivot.rotation.x +=
                  (0.52 - a.dishPivot.rotation.x) * 0.08;
                a.dishTurret.rotation.y = Math.sin(t * 0.95 * speedMult) * 0.75;
              }
              a.beaconMat.color.setHex(
                isTransmitting || Math.sin(t * 6.5) > 0
                  ? cyanBrightHex
                  : cyanHex,
              );

              if (a.signalRings) {
                a.signalRings.forEach((sr, rIdx) => {
                  const showRings =
                    isTransmitting || isThisActive || isHighlighted;
                  sr.mesh.visible = showRings;
                  if (showRings) {
                    const speed = isTransmitting ? 2.2 : 0.72 * speedMult;
                    const cyc = (t * speed + rIdx * 0.5) % 1;
                    const s = 0.6 + cyc * (isTransmitting ? 3.4 : 2.1);
                    sr.mesh.scale.set(s, s, 1);
                    sr.mesh.position.y =
                      1.0 + cyc * (isTransmitting ? 1.8 : 0.9);
                    sr.mat.opacity = Math.max(0, (1 - cyc) * 0.72);
                  }
                });
              }

              if (a.uplinkBeam) {
                if (isTransmitting) {
                  a.uplinkBeam.visible = true;
                  const p = transmitElapsed / 2.2;
                  const pulse = Math.sin(p * Math.PI);
                  a.uplinkBeamMat.opacity = 0.72 * pulse;
                  const radialScale = 0.8 + Math.sin(t * 28) * 0.18;
                  a.uplinkBeam.scale.set(radialScale, 1, radialScale);
                } else {
                  a.uplinkBeam.visible = false;
                }
              }
            }
          } else if (st.id === "resume" && a.doorPivot) {
            const targetDoorAngle = isThisActive ? -1.52 : -0.22;
            a.doorPivot.rotation.y +=
              (targetDoorAngle - a.doorPivot.rotation.y) * 0.1;
            if (a.holoResumeGroup) {
              a.holoResumeGroup.visible = isThisActive || isHighlighted;
              if (!curReduced) {
                a.holoResumeGroup.position.y = 1.08 + Math.sin(t * 2.4) * 0.06;
                a.holoResumeGroup.rotation.y = Math.sin(t * 1.4) * 0.16;
                if (a.scanBeam) {
                  a.scanBeam.position.y = Math.sin(t * 3.4) * 0.34;
                }
                if (a.sealRing) {
                  a.sealRing.rotation.z = t * 1.5;
                }
              }
            }
            if (a.techFig && !curReduced) {
              a.techFig.head.rotation.y = Math.sin(t * 1.6) * 0.2;
              a.techFig.armL.rotation.x = 1.15 + Math.sin(t * 2.8) * 0.08;
              if (a.diagBar) {
                a.diagBar.position.y = 0.98 + Math.sin(t * 2.8) * 0.025;
              }
            }
          } else if (st.id === "about") {
            if (!curReduced) {
              if (a.chairPivot) {
                a.chairPivot.rotation.y = Math.sin(t * 1.1 * speedMult) * 0.44;
              }
              if (a.aboutHolo) {
                a.aboutHolo.position.y = 1.72 + Math.sin(t * 2.0) * 0.08;
                a.aboutHolo.rotation.y = t * 1.1 * speedMult;
              }
              if (a.aboutOrbitRing) {
                a.aboutOrbitRing.rotation.z = -t * 1.6 * speedMult;
              }
            }
          } else if (st.id === "skills" && a.cubeGroup) {
            if (!curReduced) {
              a.cubeGroup.position.y = 0.78 + Math.sin(t * 2.2) * 0.09;
              a.cubeGroup.rotation.y = t * 1.3 * speedMult;
              a.cubeGroup.rotation.x = Math.sin(t * 0.95) * 0.32;
              a.wireCube.rotation.y = -t * 1.9 * speedMult;
              a.skillOrbit.rotation.z = t * 2.1 * speedMult;
              a.turretPivot.rotation.y = Math.sin(t * 0.85 * speedMult) * 0.24;
              a.shoulderPivot.rotation.z = Math.sin(t * 1.3 * speedMult) * 0.12;
              a.elbowPivot.rotation.z = Math.cos(t * 1.3 * speedMult) * 0.14;
            }
          } else if (st.id === "experience" && a.eqBars) {
            a.eqBars.forEach((bar, bIdx) => {
              const sY = curReduced
                ? 1
                : 0.42 +
                  0.92 * Math.abs(Math.sin(t * 3.1 * speedMult + bIdx * 0.72));
              bar.scale.y = sY;
              bar.position.y = 0.96 + sY * 0.13;
            });
            if (!curReduced && a.timelineHalo) {
              a.timelineHalo.rotation.z = t * 0.85 * speedMult;
              a.timelineHalo.position.y = 1.56 + Math.sin(t * 2.0) * 0.05;
            }
            if (!curReduced && a.expOperator) {
              a.expOperator.armL.rotation.x = 0.65 + Math.sin(t * 8.5) * 0.12;
              a.expOperator.armR.rotation.x = 0.65 + Math.cos(t * 8.5) * 0.12;
            }
          } else if (st.id === "credentials") {
            if (a.overviewMonument) {
              a.overviewMonument.visible = !isThisActive;
            }
            if (!curReduced && !isThisActive && a.haloRingA) {
              a.haloRingA.position.y = 1.15 + Math.sin(t * 2.2) * 0.06;
              a.haloRingA.rotation.z = t * 0.95 * speedMult;
            }
            if (a.cohortGroup) {
              a.cohortGroup.visible = isThisActive;
            }
            if (isThisActive && a.cohortNodes) {
              a.cohortNodes.forEach((cn, nIdx) => {
                const sel = cn.credIndex === curCredIdx;
                if (sel && a.selBeacon) {
                  a.selBeacon.position.set(
                    cn.pos[0],
                    cn.pos[1] + 1.1,
                    cn.pos[2],
                  );
                }

                // Smoothly highlight selected pedestal ring & floor glow pad
                const targetRingOp = sel ? 1.0 : 0.42;
                cn.ringMat.opacity +=
                  (targetRingOp - cn.ringMat.opacity) * 0.16;
                const targetPadOp = sel ? (curLight ? 0.28 : 0.48) : 0.0;
                cn.glowPadMat.opacity +=
                  (targetPadOp - cn.glowPadMat.opacity) * 0.16;

                // Animate every unique 3D credential robot!
                if (cn.sculpture && !curReduced) {
                  const targetY =
                    (sel ? 0.84 : 0.72) +
                    Math.sin(t * 2.0 + nIdx * 0.8) * 0.025;
                  cn.sculpture.group.position.y +=
                    (targetY - cn.sculpture.group.position.y) * 0.14;
                  const targetScale = sel ? 1.14 : 1.0;
                  const curS = cn.sculpture.group.scale.x;
                  const nextS = curS + (targetScale - curS) * 0.14;
                  cn.sculpture.group.scale.set(nextS, nextS, nextS);
                  cn.sculpture.animate(t, sel ? 1.65 : 1.0, sel);
                }

                if (sel !== cn.wasSelected) {
                  cn.wasSelected = sel;
                  const cred = ALL_CREDENTIALS[cn.credIndex];
                  if (cn.sprite.material.map) cn.sprite.material.map.dispose();
                  cn.sprite.material.map = createCredentialSpriteTexture(
                    cred.label,
                    cred.role,
                    sel,
                    curLight,
                    maxAniso,
                  );
                  cn.sprite.material.needsUpdate = true;
                }
              });
            }
          } else if (st.id === "backstage" && a.doorLeft) {
            const targetSlide = isThisActive ? 0.5 : isHighlighted ? 0.14 : 0;
            a.doorLeft.position.x +=
              (-0.28 - targetSlide - a.doorLeft.position.x) * 0.12;
            a.doorRight.position.x +=
              (0.28 + targetSlide - a.doorRight.position.x) * 0.12;
            a.portalCoreMat.opacity = isThisActive
              ? 0.92
              : curReduced
                ? 0.25
                : 0.26 + Math.sin(t * 3.2) * 0.1;
            if (a.portalIris) {
              a.portalIris.visible = isThisActive || isHighlighted;
              if (!curReduced && a.portalIris.visible) {
                a.portalIris.rotation.z = t * 1.45 * speedMult;
                const s = 1 + Math.sin(t * 2.6) * 0.06;
                a.portalIris.scale.set(s, s, 1);
              }
            }
            if (a.portalCrystal) {
              a.portalCrystal.visible = isThisActive || isHighlighted;
              if (!curReduced && a.portalCrystal.visible) {
                a.portalCrystal.rotation.y = t * 2.1 * speedMult;
                a.portalCrystal.rotation.x = t * 1.1;
                a.portalCrystal.position.y = 1.02 + Math.sin(t * 2.8) * 0.08;
              }
            }
          }

          // Dual bidirectional data packets traveling along each PCB trace
          if (
            stationsRevealed &&
            !curActive &&
            !curReduced &&
            obj.curveVectors.length >= 2
          ) {
            const segCount = obj.curveVectors.length - 1;
            const speed = isHighlighted ? 0.95 : 0.38;

            const uA = (t * speed + idx * 0.125) % 1;
            const scaledA = uA * segCount;
            const segA = Math.min(segCount - 1, Math.floor(scaledA));
            obj.packetA.position.lerpVectors(
              obj.curveVectors[segA],
              obj.curveVectors[segA + 1],
              scaledA - segA,
            );
            obj.packetA.visible = true;

            const uB = 1 - ((t * speed * 0.72 + idx * 0.21 + 0.5) % 1);
            const scaledB = uB * segCount;
            const segB = Math.min(segCount - 1, Math.floor(scaledB));
            obj.packetB.position.lerpVectors(
              obj.curveVectors[segB],
              obj.curveVectors[segB + 1],
              scaledB - segB,
            );
            obj.packetB.visible = true;
          } else {
            obj.packetA.visible = false;
            obj.packetB.visible = false;
          }
        });

        // Camera Fly-In, Orbit & Smooth Zoom Choreography
        if (curActive) {
          const stObj = STATIONS.find((s) => s.id === curActive);
          if (stObj && stObj.camFocus) {
            targetPos.set(...stObj.camFocus.pos);
            targetLook.set(...stObj.camFocus.look);
          }
        } else {
          const portraitScale =
            camera.aspect < 1
              ? Math.min(2.15, 1.06 / Math.max(0.45, camera.aspect))
              : 1;
          const radius =
            Math.hypot(20.4, 20.4) * orbitOffset.zoom * portraitScale;
          const baseAngle =
            Math.PI / 4 +
            orbitOffset.azimuth +
            (curReduced ? 0 : mouseParallax.x * 0.055);
          targetPos.set(
            Math.sin(baseAngle) * radius,
            (18.6 + orbitOffset.polar * 10.5) *
              orbitOffset.zoom *
              portraitScale +
              (curReduced ? 0 : mouseParallax.y * 0.55),
            Math.cos(baseAngle) * radius,
          );
          targetLook.set(0, 0.35, 0);
        }

        const lerpAlpha = curReduced ? 1 : 0.085;
        currentCamPos.lerp(targetPos, lerpAlpha);
        currentLookAt.lerp(targetLook, lerpAlpha);
        camera.position.copy(currentCamPos);
        camera.lookAt(currentLookAt);

        renderer.render(scene, camera);
      };

      animate();

      return () => {
        cancelAnimationFrame(rafId);
        domEl.removeEventListener("pointerdown", onPointerDown);
        domEl.removeEventListener("wheel", onWheel);
        domEl.removeEventListener("dblclick", onDoubleClick);
        domEl.removeEventListener("webglcontextlost", onContextLost);
        domEl.removeEventListener("webglcontextrestored", onContextRestored);
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerUp);
        window.removeEventListener("resize", onResize);
        document.removeEventListener("visibilitychange", onVisibilityChange);
        if (callbacksRef.current.onRegisterExporter) {
          callbacksRef.current.onRegisterExporter(null);
        }
        disposeSceneGraph(scene);
        if (envRT) envRT.dispose();
        if (pmremGenerator) pmremGenerator.dispose();
        if (renderer) renderer.dispose();
      };
    } catch (err) {
      console.error(
        "Unable to initialize the 3D circuit scene; using the accessible station list instead.",
        err,
      );
      disposeSceneGraph(scene);
      if (envRT) envRT.dispose();
      if (pmremGenerator) pmremGenerator.dispose();
      if (renderer) renderer.dispose();
      setWebglSupported(false);
    }
  }, [highQuality, lightMode]);

  if (!webglSupported) {
    return (
      <div
        className={`absolute inset-0 flex items-center justify-center p-6 ${
          lightMode
            ? "bg-[#eaf0f6] text-slate-900"
            : "bg-[#090b10] text-slate-100"
        }`}
      >
        <div
          className={`max-w-2xl w-full border p-6 ${
            lightMode
              ? "border-sky-600/40 bg-white shadow-xl"
              : "border-[#5ce1e6]/30 bg-[#13161c]"
          }`}
        >
          <p
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
            className={`text-xs uppercase tracking-widest mb-3 ${
              lightMode ? "text-sky-700" : "text-[#5ce1e6]"
            }`}
          >
            2D CIRCUIT SCHEMATIC FALLBACK
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {STATIONS.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => onSelectStation(st.id)}
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
                className={`p-3 border text-left text-xs transition-colors space-y-1.5 ${
                  lightMode
                    ? "border-slate-300 hover:border-sky-600 bg-slate-50"
                    : "border-white/15 hover:border-[#5ce1e6] bg-[#0c1017]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`font-bold ${
                      lightMode ? "text-sky-700" : "text-[#5ce1e6]"
                    }`}
                  >
                    ⌜ {st.label} ⌟
                  </div>
                  <Station3DIcon
                    variant={st.id}
                    size={24}
                    lightMode={lightMode}
                  />
                </div>
                <div className="text-[10px] opacity-70">{st.subtitle}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full touch-none"
    />
  );
}

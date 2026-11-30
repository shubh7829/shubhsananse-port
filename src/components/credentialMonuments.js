import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/**
 * Helper to create a glowing pair of robot optics (eyes or visor) on a head group.
 */
function addRobotEyes(headGroup, eyeMat, style = "dual", y = 0.02, z = 0.145) {
  if (style === "visor") {
    const visor = new THREE.Mesh(
      new RoundedBoxGeometry(0.24, 0.075, 0.04, 2, 0.015),
      eyeMat,
    );
    visor.position.set(0, y, z);
    headGroup.add(visor);
  } else if (style === "cyclops") {
    const lens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.075, 0.05, 18),
      eyeMat,
    );
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, y, z);
    headGroup.add(lens);
  } else {
    [-0.07, 0.07].forEach((ex) => {
      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.042, 12, 12),
        eyeMat,
      );
      eye.position.set(ex, y, z);
      headGroup.add(eye);
    });
  }
}

/**
 * Builds one of 8 completely different, creative, articulated, motionable 3D ROBOTS
 * for the Credentials Exhibition Gallery and returns `{ group, animate }`.
 *
 * Each robot stands/hovers cleanly above y = 0 (pedestal top sits at y = 0.26).
 */
export function createCredentialSculpture(
  credId,
  {
    chassisMat,
    trimMat,
    chromeMat,
    goldMat,
    cyanGlowMat,
    cyanBrightMat,
    lightMode,
  },
) {
  const root = new THREE.Group();
  const cyanLineMat = new THREE.MeshBasicMaterial({
    color: lightMode ? 0x0284c7 : 0x78f6ff,
    toneMapped: false,
  });

  // ===========================================================================
  // 01: M.TECH AI & DATA SCIENCE — "NEXUS-AI" Hovering Neural Android Bot
  // ===========================================================================
  if (credId === "mtech-edu") {
    const body = new THREE.Group();

    // Sleek hovering lower thruster cone (no legs — glides in mid-air!)
    const thruster = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.28, 20),
      trimMat,
    );
    thruster.rotation.x = Math.PI;
    thruster.position.y = -0.18;
    const thrusterRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.15, 0.022, 10, 28),
      cyanLineMat,
    );
    thrusterRing.rotation.x = Math.PI / 2;
    thrusterRing.position.y = -0.32;
    body.add(thruster, thrusterRing);

    // Sculpted futuristic torso with glowing AI core
    const torso = new THREE.Mesh(
      new RoundedBoxGeometry(0.42, 0.42, 0.26, 3, 0.07),
      chassisMat,
    );
    torso.position.y = 0.14;
    const chestCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.1, 0),
      cyanBrightMat,
    );
    chestCore.position.set(0, 0.15, 0.14);
    body.add(torso, chestCore);

    // Rounded android head + visor + orbiting neural halo
    const head = new THREE.Group();
    head.position.y = 0.5;
    const helmet = new THREE.Mesh(
      new RoundedBoxGeometry(0.32, 0.24, 0.26, 3, 0.07),
      chromeMat,
    );
    head.add(helmet);
    addRobotEyes(head, cyanLineMat, "visor", 0.01, 0.13);

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.26, 0.016, 10, 32),
      cyanLineMat,
    );
    halo.rotation.x = Math.PI / 2 - 0.28;
    halo.position.y = 0.16;
    head.add(halo);
    body.add(head);

    // Articulated floating arms projecting a spinning AI crystal
    const armL = new THREE.Group();
    armL.position.set(-0.3, 0.24, 0.04);
    const armLMesh = new THREE.Mesh(
      new RoundedBoxGeometry(0.1, 0.34, 0.1, 2, 0.03),
      chromeMat,
    );
    armLMesh.position.y = -0.14;
    armL.add(armLMesh);

    const armR = new THREE.Group();
    armR.position.set(0.3, 0.24, 0.04);
    const armRMesh = new THREE.Mesh(
      new RoundedBoxGeometry(0.1, 0.34, 0.1, 2, 0.03),
      chromeMat,
    );
    armRMesh.position.y = -0.14;
    armR.add(armRMesh);

    const holoCrystal = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.12, 0),
      cyanBrightMat,
    );
    holoCrystal.position.set(0, 0.12, 0.34);

    body.add(armL, armR, holoCrystal);
    root.add(body);

    return {
      group: root,
      animate: (t, speed, isSelected) => {
        body.position.y = Math.sin(t * 2.4 * speed) * 0.07;
        head.rotation.y = Math.sin(t * 1.4 * speed) * 0.34;
        halo.rotation.z = t * 1.8 * speed;
        armL.rotation.x = -0.55 + Math.sin(t * 2.6 * speed) * 0.24;
        armR.rotation.x = -0.55 + Math.cos(t * 2.6 * speed) * 0.24;
        holoCrystal.rotation.y = t * 2.2 * speed;
        holoCrystal.rotation.x = t * 1.3 * speed;
        const ts = 0.9 + Math.sin(t * 6) * 0.14;
        thrusterRing.scale.set(ts, ts, 1);
        if (isSelected) {
          body.rotation.y = Math.sin(t * 1.2) * 0.45;
        } else {
          body.rotation.y *= 0.92;
        }
      },
    };
  }

  // ===========================================================================
  // 02: B.TECH INFORMATION TECH — "SCHOLAR-IT" Graduate Humanoid Robot
  // ===========================================================================
  if (credId === "btech-edu") {
    const body = new THREE.Group();

    // Sturdy bipedal chrome legs
    [-0.11, 0.11].forEach((lx) => {
      const leg = new THREE.Mesh(
        new RoundedBoxGeometry(0.11, 0.38, 0.13, 2, 0.025),
        trimMat,
      );
      leg.position.set(lx, -0.24, 0);
      const foot = new THREE.Mesh(
        new RoundedBoxGeometry(0.13, 0.07, 0.2, 2, 0.02),
        chassisMat,
      );
      foot.position.set(lx, -0.44, 0.03);
      body.add(leg, foot);
    });

    // Humanoid armored torso
    const torso = new THREE.Mesh(
      new RoundedBoxGeometry(0.4, 0.44, 0.25, 3, 0.05),
      chassisMat,
    );
    torso.position.y = 0.14;
    const badge = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.12, 0.04),
      cyanLineMat,
    );
    badge.position.set(0, 0.18, 0.13);
    body.add(torso, badge);

    // Robot head wearing sculpted 3D Graduation Cap + swinging gold tassel
    const head = new THREE.Group();
    head.position.y = 0.5;
    const headBox = new THREE.Mesh(
      new RoundedBoxGeometry(0.28, 0.24, 0.26, 3, 0.05),
      chromeMat,
    );
    head.add(headBox);
    addRobotEyes(head, cyanLineMat, "dual", 0.01, 0.135);

    const capBoard = new THREE.Mesh(
      new RoundedBoxGeometry(0.5, 0.045, 0.5, 2, 0.01),
      chassisMat,
    );
    capBoard.position.y = 0.16;
    capBoard.rotation.y = Math.PI / 4;
    const capTrim = new THREE.Mesh(
      new THREE.BoxGeometry(0.51, 0.015, 0.51),
      cyanLineMat,
    );
    capTrim.position.y = 0.16;
    capTrim.rotation.y = Math.PI / 4;
    const tasselPivot = new THREE.Group();
    tasselPivot.position.set(0.22, 0.16, 0.04);
    const tasselCord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.24, 8),
      goldMat,
    );
    tasselCord.position.y = -0.12;
    const tasselTip = new THREE.Mesh(
      new THREE.ConeGeometry(0.036, 0.08, 10),
      goldMat,
    );
    tasselTip.position.y = -0.25;
    tasselPivot.add(tasselCord, tasselTip);
    head.add(capBoard, capTrim, tasselPivot);
    body.add(head);

    // Left arm holding glowing IT tablet
    const armL = new THREE.Group();
    armL.position.set(-0.28, 0.28, 0);
    const armLMesh = new THREE.Mesh(
      new RoundedBoxGeometry(0.1, 0.34, 0.1, 2, 0.025),
      trimMat,
    );
    armLMesh.position.y = -0.15;
    const tablet = new THREE.Mesh(
      new RoundedBoxGeometry(0.22, 0.16, 0.03, 2, 0.008),
      cyanBrightMat,
    );
    tablet.position.set(0.04, -0.3, 0.12);
    tablet.rotation.x = -0.4;
    armL.add(armLMesh, tablet);

    // Right arm waving cheerfully!
    const armR = new THREE.Group();
    armR.position.set(0.28, 0.28, 0);
    const armRMesh = new THREE.Mesh(
      new RoundedBoxGeometry(0.1, 0.36, 0.1, 2, 0.025),
      chromeMat,
    );
    armRMesh.position.y = 0.14;
    const handR = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 12, 12),
      cyanBrightMat,
    );
    handR.position.y = 0.33;
    armR.add(armRMesh, handR);

    body.add(armL, armR);
    root.add(body);

    return {
      group: root,
      animate: (t, speed, isSelected) => {
        head.rotation.y = Math.sin(t * 1.3 * speed) * 0.28;
        head.rotation.x = Math.sin(t * 2.1) * 0.08;
        tasselPivot.rotation.z = Math.sin(t * 3.0 * speed) * 0.24;
        armR.rotation.z = -0.35 + Math.sin(t * (isSelected ? 6.5 : 3.2)) * 0.36;
        armL.rotation.x = -0.45 + Math.sin(t * 1.8) * 0.1;
      },
    };
  }

  // ===========================================================================
  // 03: UCMAS RUNNER-UP — "CALC-BOT" Speed-Arithmetic Abacus Droid
  // ===========================================================================
  if (credId === "ucmas") {
    const body = new THREE.Group();

    // Dual kinetic rolling wheels + chassis base
    [-0.18, 0.18].forEach((wx) => {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.13, 0.08, 20),
        chassisMat,
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, -0.34, 0);
      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 0.095, 16),
        goldMat,
      );
      hub.rotation.z = Math.PI / 2;
      hub.position.set(wx, -0.34, 0);
      body.add(wheel, hub);
    });

    // Boxy expressive droid torso with live chest abacus!
    const torso = new THREE.Mesh(
      new RoundedBoxGeometry(0.48, 0.44, 0.3, 3, 0.05),
      chassisMat,
    );
    torso.position.y = 0.06;
    body.add(torso);

    const beads = [];
    [-0.06, 0.06, 0.18].forEach((by, rIdx) => {
      const rod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.01, 0.01, 0.36, 8),
        chromeMat,
      );
      rod.rotation.z = Math.PI / 2;
      rod.position.set(0, by, 0.16);
      body.add(rod);
      for (let b = 0; b < 3; b++) {
        const bead = new THREE.Mesh(
          new THREE.SphereGeometry(0.042, 12, 12),
          (rIdx + b) % 2 === 0 ? goldMat : cyanLineMat,
        );
        bead.position.set(-0.1 + b * 0.1, by, 0.165);
        body.add(bead);
        beads.push({ mesh: bead, baseX: -0.1 + b * 0.1, rIdx, b });
      }
    });

    // Expressive binocular optics head + dual gold antennae
    const head = new THREE.Group();
    head.position.y = 0.42;
    const headBox = new THREE.Mesh(
      new RoundedBoxGeometry(0.36, 0.22, 0.24, 3, 0.06),
      trimMat,
    );
    head.add(headBox);
    addRobotEyes(head, cyanLineMat, "dual", 0.01, 0.13);

    [-0.1, 0.1].forEach((ax) => {
      const ant = new THREE.Mesh(
        new THREE.CylinderGeometry(0.014, 0.014, 0.18, 8),
        goldMat,
      );
      ant.position.set(ax, 0.18, 0);
      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.032, 10, 10),
        cyanBrightMat,
      );
      ball.position.set(ax, 0.28, 0);
      head.add(ant, ball);
    });
    body.add(head);

    // Rapidly counting articulated arms
    const armL = new THREE.Group();
    armL.position.set(-0.31, 0.18, 0.04);
    const armLMesh = new THREE.Mesh(
      new RoundedBoxGeometry(0.09, 0.3, 0.09, 2, 0.02),
      chromeMat,
    );
    armLMesh.position.y = -0.12;
    armL.add(armLMesh);

    const armR = new THREE.Group();
    armR.position.set(0.31, 0.18, 0.04);
    const armRMesh = new THREE.Mesh(
      new RoundedBoxGeometry(0.09, 0.3, 0.09, 2, 0.02),
      chromeMat,
    );
    armRMesh.position.y = -0.12;
    armR.add(armRMesh);

    body.add(armL, armR);
    root.add(body);

    return {
      group: root,
      animate: (t, speed) => {
        body.position.y = Math.abs(Math.sin(t * 3.8 * speed)) * 0.045;
        head.rotation.z = Math.sin(t * 2.5 * speed) * 0.14;
        head.rotation.y = Math.sin(t * 1.8 * speed) * 0.26;
        armL.rotation.x = -0.65 + Math.sin(t * 6.0 * speed) * 0.42;
        armR.rotation.x = -0.65 + Math.cos(t * 6.0 * speed) * 0.42;
        beads.forEach(({ mesh, baseX, rIdx, b }) => {
          mesh.position.x =
            baseX + Math.sin(t * 4.0 * speed + rIdx * 1.3 + b) * 0.06;
        });
      },
    };
  }

  // ===========================================================================
  // 04: JEE MAIN 2022 — "QUANTUM-BOT" Orbital Science Mech
  // ===========================================================================
  if (credId === "jee-main") {
    const body = new THREE.Group();

    // Tall sleek mech legs
    [-0.12, 0.12].forEach((lx) => {
      const leg = new THREE.Mesh(
        new RoundedBoxGeometry(0.11, 0.42, 0.12, 2, 0.025),
        chassisMat,
      );
      leg.position.set(lx, -0.24, 0);
      const knee = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 12, 12),
        chromeMat,
      );
      knee.position.set(lx, -0.22, 0.04);
      body.add(leg, knee);
    });

    // Armored science torso with atomic reactor core
    const torso = new THREE.Mesh(
      new RoundedBoxGeometry(0.38, 0.42, 0.24, 3, 0.05),
      trimMat,
    );
    torso.position.y = 0.16;
    const reactor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.095, 0.06, 20),
      cyanLineMat,
    );
    reactor.rotation.x = Math.PI / 2;
    reactor.position.set(0, 0.18, 0.11);
    body.add(torso, reactor);

    // Twin tilted orbital electron rings spinning around shoulders!
    const orbitA = new THREE.Group();
    orbitA.position.y = 0.24;
    orbitA.rotation.set(0.82, 0.2, 0.45);
    const ringA = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.016, 10, 36),
      cyanLineMat,
    );
    const elecA = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 12, 12),
      cyanBrightMat,
    );
    orbitA.add(ringA, elecA);

    const orbitB = new THREE.Group();
    orbitB.position.y = 0.24;
    orbitB.rotation.set(-0.82, -0.2, -0.45);
    const ringB = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.015, 10, 36),
      goldMat,
    );
    const elecB = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 12, 12),
      goldMat,
    );
    orbitB.add(ringB, elecB);
    body.add(orbitA, orbitB);

    // Sleek triangular science-mech head
    const head = new THREE.Group();
    head.position.y = 0.5;
    const helm = new THREE.Mesh(
      new RoundedBoxGeometry(0.28, 0.22, 0.26, 3, 0.06),
      chassisMat,
    );
    head.add(helm);
    addRobotEyes(head, cyanLineMat, "visor", 0.01, 0.135);
    body.add(head);

    // Articulated calibration arms
    const armL = new THREE.Group();
    armL.position.set(-0.27, 0.28, 0);
    const armLMesh = new THREE.Mesh(
      new RoundedBoxGeometry(0.09, 0.34, 0.09, 2, 0.025),
      chromeMat,
    );
    armLMesh.position.y = -0.15;
    armL.add(armLMesh);

    const armR = new THREE.Group();
    armR.position.set(0.27, 0.28, 0);
    const armRMesh = new THREE.Mesh(
      new RoundedBoxGeometry(0.09, 0.34, 0.09, 2, 0.025),
      chromeMat,
    );
    armRMesh.position.y = -0.15;
    armR.add(armRMesh);

    body.add(armL, armR);
    root.add(body);

    return {
      group: root,
      animate: (t, speed) => {
        const a1 = t * 2.4 * speed;
        const a2 = -t * 2.8 * speed;
        elecA.position.set(Math.cos(a1) * 0.46, Math.sin(a1) * 0.46, 0);
        elecB.position.set(Math.cos(a2) * 0.46, Math.sin(a2) * 0.46, 0);
        head.rotation.y = Math.sin(t * 1.5 * speed) * 0.32;
        armL.rotation.x = -0.35 + Math.sin(t * 2.1 * speed) * 0.28;
        armR.rotation.x = -0.35 - Math.sin(t * 2.1 * speed) * 0.28;
        body.rotation.y = Math.sin(t * 0.8) * 0.2;
      },
    };
  }

  // ===========================================================================
  // 05: XENESIS 2K23 — "VOLT-MECH" Tesla Champion Robot
  // ===========================================================================
  if (credId === "xenesis") {
    const body = new THREE.Group();

    // Heavy armored champion legs
    [-0.14, 0.14].forEach((lx) => {
      const leg = new THREE.Mesh(
        new RoundedBoxGeometry(0.14, 0.38, 0.15, 2, 0.03),
        chassisMat,
      );
      leg.position.set(lx, -0.25, 0);
      body.add(leg);
    });

    // Broad-shouldered gold & obsidian torso
    const torso = new THREE.Mesh(
      new RoundedBoxGeometry(0.48, 0.44, 0.28, 3, 0.05),
      chassisMat,
    );
    torso.position.y = 0.14;
    const goldPlate = new THREE.Mesh(
      new RoundedBoxGeometry(0.32, 0.24, 0.05, 2, 0.015),
      goldMat,
    );
    goldPlate.position.set(0, 0.18, 0.14);
    const voltCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.085, 0),
      cyanBrightMat,
    );
    voltCore.position.set(0, 0.18, 0.18);
    body.add(torso, goldPlate, voltCore);

    // Head crowned with live Tesla Toroid Coil!
    const head = new THREE.Group();
    head.position.y = 0.48;
    const helm = new THREE.Mesh(
      new RoundedBoxGeometry(0.28, 0.22, 0.24, 3, 0.05),
      trimMat,
    );
    head.add(helm);
    addRobotEyes(head, cyanLineMat, "visor", 0.01, 0.125);

    const coilSpire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.06, 0.18, 14),
      goldMat,
    );
    coilSpire.position.y = 0.19;
    const crownToroid = new THREE.Mesh(
      new THREE.TorusGeometry(0.15, 0.04, 12, 24),
      chromeMat,
    );
    crownToroid.rotation.x = Math.PI / 2;
    crownToroid.position.y = 0.29;
    const spark = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.07, 0),
      cyanBrightMat,
    );
    spark.position.y = 0.36;
    head.add(coilSpire, crownToroid, spark);
    body.add(head);

    // Champion hydraulic power-flexing arms!
    const makePowerArm = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.34, 0.28, 0);
      const shoulder = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 14, 14),
        goldMat,
      );
      const upper = new THREE.Mesh(
        new RoundedBoxGeometry(0.12, 0.32, 0.12, 2, 0.03),
        trimMat,
      );
      upper.position.set(side * 0.05, 0.12, 0);
      upper.rotation.z = -side * 0.35;
      const fist = new THREE.Mesh(
        new RoundedBoxGeometry(0.13, 0.13, 0.13, 2, 0.03),
        cyanGlowMat,
      );
      fist.position.set(side * 0.12, 0.28, 0);
      pivot.add(shoulder, upper, fist);
      return pivot;
    };
    const armL = makePowerArm(-1);
    const armR = makePowerArm(1);
    body.add(armL, armR);

    // Rising Tesla arc rings around crown
    const arcRings = [0, 1].map(() => {
      const rMat = new THREE.MeshBasicMaterial({
        color: lightMode ? 0x0284c7 : 0x78f6ff,
        transparent: true,
        opacity: 0.85,
        toneMapped: false,
      });
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.22, 0.015, 8, 28),
        rMat,
      );
      ring.rotation.x = Math.PI / 2;
      body.add(ring);
      return { mesh: ring, mat: rMat };
    });

    root.add(body);
    return {
      group: root,
      animate: (t, speed, isSelected) => {
        voltCore.rotation.z = t * 2.4 * speed;
        spark.rotation.y = t * 3.5 * speed;
        const flex = Math.sin(t * (isSelected ? 4.2 : 2.2) * speed);
        armL.rotation.z = 0.12 + flex * 0.22;
        armR.rotation.z = -0.12 - flex * 0.22;
        head.rotation.y = Math.sin(t * 1.4) * 0.22;
        arcRings.forEach((ar, idx) => {
          const cyc = (t * 0.95 * speed + idx * 0.5) % 1;
          ar.mesh.position.y = 0.56 + cyc * 0.38;
          const sc = 0.85 + cyc * 0.55;
          ar.mesh.scale.set(sc, sc, 1);
          ar.mat.opacity = Math.sin(cyc * Math.PI) * 0.9;
        });
      },
    };
  }

  // ===========================================================================
  // 06: NPTEL INTRO TO IOT — "IOT-DRONE" 4-Legged Articulated Cyber-Spider Bot
  // ===========================================================================
  if (credId === "nptel-iot") {
    const body = new THREE.Group();

    // Central spherical/beveled IoT dome chassis
    const coreHull = new THREE.Mesh(
      new RoundedBoxGeometry(0.42, 0.26, 0.42, 3, 0.08),
      chassisMat,
    );
    coreHull.position.y = 0.02;
    const glowStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.055, 0.44),
      cyanLineMat,
    );
    glowStrip.position.y = 0.02;
    body.add(coreHull, glowStrip);

    // 4 Articulated Corner Spider Legs stepping rhythmically!
    const legs = [];
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2 + Math.PI / 4;
      const legPivot = new THREE.Group();
      legPivot.position.set(Math.cos(ang) * 0.22, -0.04, Math.sin(ang) * 0.22);
      legPivot.rotation.y = -ang;

      const femur = new THREE.Mesh(
        new RoundedBoxGeometry(0.28, 0.07, 0.07, 2, 0.02),
        chromeMat,
      );
      femur.position.set(0.12, 0.02, 0);
      femur.rotation.z = 0.28;
      const tibia = new THREE.Mesh(
        new RoundedBoxGeometry(0.07, 0.34, 0.07, 2, 0.02),
        trimMat,
      );
      tibia.position.set(0.24, -0.14, 0);
      const footTip = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 10, 10),
        cyanBrightMat,
      );
      footTip.position.set(0.24, -0.32, 0);
      legPivot.add(femur, tibia, footTip);
      body.add(legPivot);
      legs.push({ pivot: legPivot, idx: i });
    }

    // 360° Sweeping Spherical Cyclops Sensor Head + Twin Antennae
    const head = new THREE.Group();
    head.position.y = 0.3;
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 20, 16),
      chromeMat,
    );
    head.add(dome);
    addRobotEyes(head, cyanLineMat, "cyclops", 0.01, 0.17);

    [-0.1, 0.1].forEach((ax) => {
      const ant = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, 0.2, 8),
        trimMat,
      );
      ant.position.set(ax, 0.22, -0.02);
      ant.rotation.z = -ax * 2.2;
      const tip = new THREE.Mesh(
        new THREE.SphereGeometry(0.032, 10, 10),
        cyanBrightMat,
      );
      tip.position.set(ax * 1.45, 0.32, -0.02);
      head.add(ant, tip);
    });
    body.add(head);

    // Expanding RF wireless signal ring above head
    const rfMat = new THREE.MeshBasicMaterial({
      color: lightMode ? 0x0284c7 : 0x78f6ff,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    const rfRing = new THREE.Mesh(
      new THREE.RingGeometry(0.22, 0.25, 32),
      rfMat,
    );
    rfRing.rotation.x = -Math.PI / 2;
    rfRing.position.y = 0.62;
    body.add(rfRing);

    root.add(body);
    return {
      group: root,
      animate: (t, speed) => {
        body.position.y = Math.sin(t * 3.4 * speed) * 0.04;
        head.rotation.y = Math.sin(t * 1.6 * speed) * 1.1;
        legs.forEach(({ pivot, idx }) => {
          const phase = idx % 2 === 0 ? 0 : Math.PI;
          pivot.rotation.z = Math.sin(t * 3.4 * speed + phase) * 0.16;
        });
        const cyc = (t * 0.9 * speed) % 1;
        const sc = 0.75 + cyc * 1.35;
        rfRing.scale.set(sc, sc, 1);
        rfMat.opacity = (1 - cyc) * 0.85;
      },
    };
  }

  // ===========================================================================
  // 07: NPTEL COMPUTER NETWORKS — "ROUTER-BOT" Packet-Relay Cyber Bot
  // ===========================================================================
  if (credId === "nptel-cn") {
    const body = new THREE.Group();

    // Bipedal legs
    [-0.11, 0.11].forEach((lx) => {
      const leg = new THREE.Mesh(
        new RoundedBoxGeometry(0.11, 0.38, 0.12, 2, 0.025),
        trimMat,
      );
      leg.position.set(lx, -0.25, 0);
      body.add(leg);
    });

    // Sleek router torso with glowing packet matrix
    const torso = new THREE.Mesh(
      new RoundedBoxGeometry(0.42, 0.42, 0.26, 3, 0.05),
      chassisMat,
    );
    torso.position.y = 0.14;
    body.add(torso);

    const statusLeds = [];
    for (let i = 0; i < 4; i++) {
      const lMat = new THREE.MeshBasicMaterial({
        color: lightMode ? 0x0284c7 : 0x78f6ff,
        toneMapped: false,
      });
      const led = new THREE.Mesh(
        new THREE.BoxGeometry(0.055, 0.055, 0.03),
        lMat,
      );
      led.position.set(-0.11 + i * 0.075, 0.18, 0.14);
      body.add(led);
      statusLeds.push(lMat);
    }

    // 4 Angled Wi-Fi / Router Backpack Transceivers!
    const antennaTips = [];
    [-0.18, -0.07, 0.07, 0.18].forEach((ax, idx) => {
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.02, 0.42, 8),
        chromeMat,
      );
      pole.position.set(ax, 0.44, -0.15);
      pole.rotation.z = -ax * 1.4;
      pole.rotation.x = -0.22;
      const tip = new THREE.Mesh(
        new THREE.SphereGeometry(0.036, 10, 10),
        idx % 2 === 0 ? cyanBrightMat : goldMat,
      );
      tip.position.set(ax * 1.55, 0.64, -0.2);
      body.add(pole, tip);
      antennaTips.push(tip);
    });

    // Head with twin glowing optics
    const head = new THREE.Group();
    head.position.y = 0.48;
    const helm = new THREE.Mesh(
      new RoundedBoxGeometry(0.28, 0.22, 0.24, 3, 0.05),
      chromeMat,
    );
    head.add(helm);
    addRobotEyes(head, cyanLineMat, "dual", 0.01, 0.125);
    body.add(head);

    // Waist orbiting packet-routing ring + 2 zipping data spheres
    const routeRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.015, 8, 36),
      cyanLineMat,
    );
    routeRing.rotation.x = Math.PI / 2;
    routeRing.position.y = 0.02;
    const pktA = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 10, 10),
      cyanBrightMat,
    );
    const pktB = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 10, 10),
      goldMat,
    );
    body.add(routeRing, pktA, pktB);

    // Articulated handshake arms
    const armL = new THREE.Group();
    armL.position.set(-0.29, 0.26, 0);
    const armLMesh = new THREE.Mesh(
      new RoundedBoxGeometry(0.09, 0.32, 0.09, 2, 0.025),
      trimMat,
    );
    armLMesh.position.y = -0.14;
    armL.add(armLMesh);

    const armR = new THREE.Group();
    armR.position.set(0.29, 0.26, 0);
    const armRMesh = new THREE.Mesh(
      new RoundedBoxGeometry(0.09, 0.32, 0.09, 2, 0.025),
      trimMat,
    );
    armRMesh.position.y = -0.14;
    armR.add(armRMesh);
    body.add(armL, armR);

    root.add(body);
    return {
      group: root,
      animate: (t, speed) => {
        head.rotation.y = Math.sin(t * 1.5 * speed) * 0.35;
        const a1 = t * 2.4 * speed;
        const a2 = a1 + Math.PI;
        pktA.position.set(Math.cos(a1) * 0.42, 0.02, Math.sin(a1) * 0.42);
        pktB.position.set(Math.cos(a2) * 0.42, 0.02, Math.sin(a2) * 0.42);
        armL.rotation.x = -0.4 + Math.sin(t * 2.8 * speed) * 0.3;
        armR.rotation.x = -0.4 - Math.sin(t * 2.8 * speed) * 0.3;
        statusLeds.forEach((mat, i) => {
          const active = Math.floor(t * 4 * speed) % 4 === i;
          mat.color.setHex(
            active
              ? lightMode
                ? 0x0369a1
                : 0xffffff
              : lightMode
                ? 0x38bdf8
                : 0x38bdf8,
          );
        });
        antennaTips.forEach((tip, i) => {
          const s = 0.85 + Math.sin(t * 4.5 * speed + i) * 0.25;
          tip.scale.set(s, s, s);
        });
      },
    };
  }

  // ===========================================================================
  // 08: APPLIANCE REPAIR TRAINING — "FIX-BOT" Precision Mechanic & Gear Bot
  //     (Handles credId === "appliance-repair" and default fallback)
  // ===========================================================================
  const body = new THREE.Group();

  // Sturdy workshop legs
  [-0.13, 0.13].forEach((lx) => {
    const leg = new THREE.Mesh(
      new RoundedBoxGeometry(0.13, 0.36, 0.15, 2, 0.03),
      chassisMat,
    );
    leg.position.set(lx, -0.26, 0);
    body.add(leg);
  });

  // Heavy industrial mechanic torso
  const torso = new THREE.Mesh(
    new RoundedBoxGeometry(0.46, 0.44, 0.28, 3, 0.05),
    trimMat,
  );
  torso.position.y = 0.14;
  const chestGauge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.04, 18),
    cyanLineMat,
  );
  chestGauge.rotation.x = Math.PI / 2;
  chestGauge.position.set(0, 0.18, 0.14);
  body.add(torso, chestGauge);

  // Interlocking Spinning Gears mounted on Fix-Bot's back/shoulders!
  const makeMiniGear = (r, teeth, mat) => {
    const g = new THREE.Group();
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r, 0.06, 18),
      mat,
    );
    wheel.rotation.x = Math.PI / 2;
    g.add(wheel);
    for (let i = 0; i < teeth; i++) {
      const ang = (i / teeth) * Math.PI * 2;
      const tooth = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.07, 0.06),
        mat,
      );
      tooth.position.set(
        Math.cos(ang) * (r + 0.02),
        Math.sin(ang) * (r + 0.02),
        0,
      );
      tooth.rotation.z = ang + Math.PI / 2;
      g.add(tooth);
    }
    return g;
  };
  const gearA = makeMiniGear(0.14, 8, goldMat);
  gearA.position.set(-0.14, 0.32, -0.18);
  const gearB = makeMiniGear(0.1, 6, chromeMat);
  gearB.position.set(0.08, 0.42, -0.18);
  body.add(gearA, gearB);

  // Mechanic head with bright headlamp cyclops visor
  const head = new THREE.Group();
  head.position.y = 0.48;
  const helm = new THREE.Mesh(
    new RoundedBoxGeometry(0.3, 0.24, 0.26, 3, 0.06),
    chassisMat,
  );
  const lampRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.082, 0.018, 10, 22),
    goldMat,
  );
  lampRing.position.set(0, 0.01, 0.14);
  head.add(helm, lampRing);
  addRobotEyes(head, cyanLineMat, "cyclops", 0.01, 0.135);
  body.add(head);

  // Left Articulated Pincer Claw Arm
  const armL = new THREE.Group();
  armL.position.set(-0.31, 0.24, 0.04);
  const armLBar = new THREE.Mesh(
    new RoundedBoxGeometry(0.09, 0.28, 0.09, 2, 0.02),
    chromeMat,
  );
  armLBar.position.y = -0.12;
  const clawL = new THREE.Mesh(
    new THREE.BoxGeometry(0.035, 0.12, 0.06),
    goldMat,
  );
  clawL.position.set(-0.045, -0.3, 0);
  const clawR = new THREE.Mesh(
    new THREE.BoxGeometry(0.035, 0.12, 0.06),
    goldMat,
  );
  clawR.position.set(0.045, -0.3, 0);
  armL.add(armLBar, clawL, clawR);

  // Right Articulated Turning Wrench Arm!
  const armR = new THREE.Group();
  armR.position.set(0.31, 0.24, 0.04);
  const armRBar = new THREE.Mesh(
    new RoundedBoxGeometry(0.09, 0.28, 0.09, 2, 0.02),
    chromeMat,
  );
  armRBar.position.y = -0.12;
  const wrench = new THREE.Group();
  wrench.position.set(0, -0.28, 0.06);
  const wrenchHandle = new THREE.Mesh(
    new THREE.BoxGeometry(0.045, 0.22, 0.04),
    cyanBrightMat,
  );
  const wrenchHead = new THREE.Mesh(
    new THREE.TorusGeometry(0.068, 0.022, 8, 16, Math.PI * 1.45),
    chromeMat,
  );
  wrenchHead.position.y = 0.13;
  wrench.add(wrenchHandle, wrenchHead);
  armR.add(armRBar, wrench);

  body.add(armL, armR);
  root.add(body);

  return {
    group: root,
    animate: (t, speed) => {
      gearA.rotation.z = t * 1.6 * speed;
      gearB.rotation.z = -t * 2.13 * speed + 0.25;
      head.rotation.y = Math.sin(t * 1.4 * speed) * 0.28;
      armR.rotation.x = -0.75 + Math.sin(t * 3.0 * speed) * 0.28;
      wrench.rotation.z = Math.sin(t * 3.6 * speed) * 0.65;
      armL.rotation.x = -0.45 + Math.cos(t * 2.4 * speed) * 0.2;
      const pinch = Math.sin(t * 4.0 * speed) * 0.25;
      clawL.rotation.z = 0.25 + pinch;
      clawR.rotation.z = -0.25 - pinch;
    },
  };
}

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Check, Lock, Sparkles } from 'lucide-react';
import {
  ActiveThrowEffect,
  AvatarAppearance,
  MatchState,
  NPCProfile,
  PlayerProfile,
  VenueConfig,
} from '../types';
import { AURA_META } from '../data/avatars';

interface ProjectedLabel {
  id: string;
  x: number;
  y: number;
  visible: boolean;
  scale: number;
}

interface ARScene3DProps {
  venue: VenueConfig;
  player: PlayerProfile;
  npcs: NPCProfile[];
  matches: Record<string, MatchState>;
  selectedNpcId: string | null;
  onSelectNpc: (npcId: string) => void;
  onTapHuntObject?: () => void;
  cameraArEnabled: boolean;
  onCameraArError?: (message: string) => void;
  ghostActive: boolean;
  throwEffect: ActiveThrowEffect | null;
  showHuntObject: boolean;
}

function createCharacterMesh(appearance: AvatarAppearance, auraHex: number, isPlayer: boolean) {
  const group = new THREE.Group();
  const bodyRoot = new THREE.Group();
  group.add(bodyRoot);

  const skinMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(appearance.skinTone),
    roughness: 0.65,
    metalness: 0.04,
  });
  const outfitMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(appearance.outfitColor),
    roughness: 0.55,
    metalness: 0.08,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(appearance.accentColor),
    roughness: 0.45,
    metalness: 0.12,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(appearance.pantsColor),
    roughness: 0.72,
    metalness: 0.05,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(appearance.hairColor),
    roughness: 0.68,
    metalness: 0.06,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.35,
  });

  // Legs
  const legGeo = new THREE.CapsuleGeometry(0.11, 0.32, 6, 12);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.14, 0.32, 0);
  leftLeg.castShadow = true;
  bodyRoot.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.14, 0.32, 0);
  rightLeg.castShadow = true;
  bodyRoot.add(rightLeg);

  // Shoes
  const shoeGeo = new THREE.BoxGeometry(0.2, 0.1, 0.3);
  const leftShoe = new THREE.Mesh(shoeGeo, accentMat);
  leftShoe.position.set(-0.14, 0.06, 0.05);
  bodyRoot.add(leftShoe);
  const rightShoe = new THREE.Mesh(shoeGeo, accentMat);
  rightShoe.position.set(0.14, 0.06, 0.05);
  bodyRoot.add(rightShoe);

  // Torso (stylized hoodie / jacket)
  const torsoGeo = new THREE.CapsuleGeometry(0.32, 0.46, 8, 16);
  const torso = new THREE.Mesh(torsoGeo, outfitMat);
  torso.position.set(0, 0.96, 0);
  torso.scale.set(1.06, 1, 0.85);
  torso.castShadow = true;
  bodyRoot.add(torso);

  // Collar accent
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 8, 20), accentMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 1.32, 0.02);
  bodyRoot.add(collar);

  // Arms
  const armGeo = new THREE.CapsuleGeometry(0.085, 0.38, 6, 10);
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.42, 1.24, 0);
  const leftArm = new THREE.Mesh(armGeo, outfitMat);
  leftArm.position.set(0, -0.22, 0);
  leftArm.castShadow = true;
  leftArmPivot.add(leftArm);
  const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), skinMat);
  leftHand.position.set(0, -0.44, 0);
  leftArmPivot.add(leftHand);
  leftArmPivot.rotation.z = 0.18;
  bodyRoot.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.42, 1.24, 0);
  const rightArm = new THREE.Mesh(armGeo, outfitMat);
  rightArm.position.set(0, -0.22, 0);
  rightArm.castShadow = true;
  rightArmPivot.add(rightArm);
  const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), skinMat);
  rightHand.position.set(0, -0.44, 0);
  rightArmPivot.add(rightHand);
  rightArmPivot.rotation.z = -0.18;
  bodyRoot.add(rightArmPivot);

  // Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.72, 0);
  bodyRoot.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 24, 20), skinMat);
  head.scale.set(1.02, 1.04, 0.98);
  head.castShadow = true;
  headGroup.add(head);

  // Expressive eyes
  const eyeGeo = new THREE.SphereGeometry(0.042, 10, 10);
  const leftEye = new THREE.Mesh(eyeGeo, darkMat);
  leftEye.position.set(-0.11, 0.02, 0.31);
  headGroup.add(leftEye);
  const rightEye = new THREE.Mesh(eyeGeo, darkMat);
  rightEye.position.set(0.11, 0.02, 0.31);
  headGroup.add(rightEye);

  // Eye shine
  const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const shineGeo = new THREE.SphereGeometry(0.015, 6, 6);
  const lShine = new THREE.Mesh(shineGeo, shineMat);
  lShine.position.set(-0.1, 0.036, 0.345);
  headGroup.add(lShine);
  const rShine = new THREE.Mesh(shineGeo, shineMat);
  rShine.position.set(0.12, 0.036, 0.345);
  headGroup.add(rShine);

  // Cheeks
  const cheekMat = new THREE.MeshBasicMaterial({
    color: 0xff8fa3,
    transparent: true,
    opacity: 0.4,
  });
  const cheekGeo = new THREE.SphereGeometry(0.048, 8, 8);
  const lCheek = new THREE.Mesh(cheekGeo, cheekMat);
  lCheek.scale.set(1.2, 0.65, 0.3);
  lCheek.position.set(-0.2, -0.07, 0.28);
  headGroup.add(lCheek);
  const rCheek = new THREE.Mesh(cheekGeo, cheekMat);
  rCheek.scale.set(1.2, 0.65, 0.3);
  rCheek.position.set(0.2, -0.07, 0.28);
  headGroup.add(rCheek);

  // Hair variations
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.37, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.6),
    hairMat
  );
  hairCap.position.set(0, 0.03, -0.02);
  headGroup.add(hairCap);

  if (appearance.hairStyle === 'ponytail') {
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.28, 6, 10), hairMat);
    tail.position.set(0, -0.02, -0.4);
    tail.rotation.x = 0.42;
    headGroup.add(tail);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 6, 12), accentMat);
    band.position.set(0, 0.08, -0.34);
    headGroup.add(band);
  } else if (appearance.hairStyle === 'bob' || appearance.hairStyle === 'wavy') {
    const backLen = appearance.hairStyle === 'wavy' ? 0.42 : 0.26;
    const sideGeo = new THREE.BoxGeometry(0.16, backLen, 0.24);
    const leftSide = new THREE.Mesh(sideGeo, hairMat);
    leftSide.position.set(-0.31, -0.1, -0.06);
    headGroup.add(leftSide);
    const rightSide = new THREE.Mesh(sideGeo, hairMat);
    rightSide.position.set(0.31, -0.1, -0.06);
    headGroup.add(rightSide);
    const backHair = new THREE.Mesh(new THREE.BoxGeometry(0.58, backLen, 0.22), hairMat);
    backHair.position.set(0, -0.1, -0.26);
    headGroup.add(backHair);
  } else if (appearance.hairStyle === 'curly') {
    const puffGeo = new THREE.SphereGeometry(0.15, 10, 10);
    [
      [-0.22, 0.22, 0.06],
      [0, 0.34, 0.04],
      [0.22, 0.22, 0.06],
      [-0.28, 0.08, -0.14],
      [0.28, 0.08, -0.14],
    ].forEach(([x, y, z]) => {
      const p = new THREE.Mesh(puffGeo, hairMat);
      p.position.set(x, y, z);
      headGroup.add(p);
    });
  } else if (appearance.hairStyle === 'spiky') {
    const spikeGeo = new THREE.ConeGeometry(0.1, 0.26, 6);
    [
      [-0.14, 0.36, 0.08, 0.2],
      [0, 0.4, 0.06, 0],
      [0.14, 0.36, 0.08, -0.2],
    ].forEach(([x, y, z, rz]) => {
      const sp = new THREE.Mesh(spikeGeo, hairMat);
      sp.position.set(x, y, z);
      sp.rotation.z = rz;
      sp.rotation.x = 0.2;
      headGroup.add(sp);
    });
  }

  // Accessories
  if (appearance.accessory === 'headphones') {
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.39, 0.036, 8, 22, Math.PI),
      darkMat
    );
    band.position.set(0, 0.02, 0);
    headGroup.add(band);
    const cupGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.08, 14);
    const lCup = new THREE.Mesh(cupGeo, accentMat);
    lCup.rotation.z = Math.PI / 2;
    lCup.position.set(-0.39, 0.01, 0);
    headGroup.add(lCup);
    const rCup = new THREE.Mesh(cupGeo, accentMat);
    rCup.rotation.z = Math.PI / 2;
    rCup.position.set(0.39, 0.01, 0);
    headGroup.add(rCup);
  } else if (appearance.accessory === 'glasses') {
    const rimGeo = new THREE.TorusGeometry(0.09, 0.016, 6, 16);
    const lRim = new THREE.Mesh(rimGeo, darkMat);
    lRim.position.set(-0.12, 0.02, 0.34);
    headGroup.add(lRim);
    const rRim = new THREE.Mesh(rimGeo, darkMat);
    rRim.position.set(0.12, 0.02, 0.34);
    headGroup.add(rRim);
  } else if (appearance.accessory === 'cap') {
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(0.385, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.48),
      outfitMat
    );
    crown.position.set(0, 0.09, 0);
    headGroup.add(crown);
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.32), darkMat);
    brim.position.set(0, 0.14, 0.32);
    brim.rotation.x = 0.08;
    headGroup.add(brim);
  } else if (appearance.accessory === 'beanie') {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.385, 18, 12), outfitMat);
    dome.scale.set(1, 0.78, 1);
    dome.position.set(0, 0.15, -0.02);
    headGroup.add(dome);
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.06, 8, 20), accentMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(0, 0.15, -0.01);
    headGroup.add(cuff);
  }

  // Aura ring (double glowing ring at feet)
  const auraOuterMat = new THREE.MeshBasicMaterial({
    color: auraHex,
    transparent: true,
    opacity: 0.75,
    side: THREE.DoubleSide,
  });
  const auraOuter = new THREE.Mesh(new THREE.RingGeometry(0.68, 0.84, 36), auraOuterMat);
  auraOuter.rotation.x = -Math.PI / 2;
  auraOuter.position.y = 0.03;
  group.add(auraOuter);

  const auraInnerMat = new THREE.MeshBasicMaterial({
    color: auraHex,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
  });
  const auraInner = new THREE.Mesh(new THREE.CircleGeometry(0.7, 32), auraInnerMat);
  auraInner.rotation.x = -Math.PI / 2;
  auraInner.position.y = 0.02;
  group.add(auraInner);

  // Subtle Privacy Radius dashed halo for NPCs (representing 5–15 m offset)
  let privacyRing: THREE.Mesh | null = null;
  if (!isPlayer) {
    const privacyMat = new THREE.MeshBasicMaterial({
      color: auraHex,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
    });
    privacyRing = new THREE.Mesh(new THREE.RingGeometry(1.18, 1.24, 32), privacyMat);
    privacyRing.rotation.x = -Math.PI / 2;
    privacyRing.position.y = 0.015;
    group.add(privacyRing);
  }

  // Hitbox cylinder for easy mobile tap/raycasting
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const hitMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 2.5, 12), hitMat);
  hitMesh.position.y = 1.2;
  group.add(hitMesh);

  return {
    group,
    bodyRoot,
    leftArmPivot,
    rightArmPivot,
    auraOuter,
    auraInner,
    auraOuterMat,
    auraInnerMat,
    privacyRing,
    hitMesh,
  };
}

function buildVenueEnvironment(venue: VenueConfig, root: THREE.Group, isTransparentAr: boolean) {
  // Ground plane
  const groundMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(venue.groundColor),
    roughness: venue.id === 'mall' ? 0.35 : 0.88,
    metalness: venue.id === 'mall' ? 0.25 : 0.04,
    transparent: isTransparentAr,
    opacity: isTransparentAr ? 0.22 : 1,
  });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(24, 64), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  root.add(ground);

  // Subtle concentric AR scan rings on ground
  [4.5, 9, 14].forEach((r, idx) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(r - 0.04, r + 0.04, 64),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(idx % 2 === 0 ? venue.accentColor : venue.secondaryColor),
        transparent: true,
        opacity: isTransparentAr ? 0.32 : 0.16,
        side: THREE.DoubleSide,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.01;
    root.add(ring);
  });

  const animatedProps: { obj: THREE.Object3D; baseY: number; phase: number; speed: number }[] = [];

  if (venue.id === 'taman') {
    // Stone curved walking path
    const pathMat = new THREE.MeshStandardMaterial({
      color: 0x475551,
      roughness: 0.9,
      transparent: isTransparentAr,
      opacity: isTransparentAr ? 0.28 : 1,
    });
    const pathRing = new THREE.Mesh(new THREE.RingGeometry(4.8, 6.2, 48), pathMat);
    pathRing.rotation.x = -Math.PI / 2;
    pathRing.position.y = 0.018;
    root.add(pathRing);

    // Stylized low-poly trees around the park
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5b4032, roughness: 0.9 });
    const leafColors = [0x2d6a4f, 0x3b8461, 0x4a9b6f];
    const treePositions: [number, number, number][] = [
      [-8.8, -6.4, 1.15],
      [8.5, -7.2, 1.25],
      [-7.2, -11.5, 1.0],
      [1.8, -12.6, 1.35],
      [10.2, -1.6, 0.95],
      [-10.4, -0.8, 1.05],
    ];
    treePositions.forEach(([x, z, s], i) => {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.6, 8), trunkMat);
      trunk.position.y = 0.8;
      trunk.castShadow = true;
      tree.add(trunk);

      const leafMat = new THREE.MeshStandardMaterial({
        color: leafColors[i % leafColors.length],
        roughness: 0.78,
        flatShading: true,
      });
      const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 0), leafMat);
      crown1.position.y = 2.1;
      crown1.castShadow = true;
      tree.add(crown1);
      const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.8, 0), leafMat);
      crown2.position.set(0.45, 2.75, 0.2);
      tree.add(crown2);

      tree.position.set(x, 0, z);
      tree.scale.setScalar(s);
      root.add(tree);
    });

    // Park benches
    const benchMat = new THREE.MeshStandardMaterial({ color: 0x8b5e3c, roughness: 0.8 });
    [
      [-5.6, -5.8, 0.55],
      [5.4, -5.6, -0.65],
    ].forEach(([x, z, ry]) => {
      const bench = new THREE.Group();
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 0.5), benchMat);
      seat.position.y = 0.48;
      bench.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.48, 0.1), benchMat);
      back.position.set(0, 0.78, -0.2);
      bench.add(back);
      bench.position.set(x, 0, z);
      bench.rotation.y = ry;
      root.add(bench);
    });

    // Floating glowing paper lanterns
    const lanternMat = new THREE.MeshStandardMaterial({
      color: 0xffd28a,
      emissive: 0xffa64d,
      emissiveIntensity: 1.5,
      roughness: 0.35,
    });
    const lanternCoords: [number, number, number][] = [
      [-5.8, 3.6, -4.6],
      [5.2, 4.1, -5.4],
      [-2.1, 4.8, -8.8],
      [2.6, 3.9, -7.8],
      [-8.0, 4.4, -2.5],
      [7.6, 3.5, -2.1],
      [0, 5.2, -10.5],
    ];
    lanternCoords.forEach(([x, y, z], i) => {
      const lantern = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.28, 6, 12), lanternMat);
      lantern.add(body);
      const glow = new THREE.Mesh(
        new THREE.SphereGeometry(0.45, 10, 10),
        new THREE.MeshBasicMaterial({
          color: 0xffb86c,
          transparent: true,
          opacity: 0.16,
        })
      );
      lantern.add(glow);
      lantern.position.set(x, y, z);
      root.add(lantern);
      animatedProps.push({ obj: lantern, baseY: y, phase: i * 1.1, speed: 0.9 });
    });
  } else if (venue.id === 'mall') {
    // Minimalist tiled grid
    const grid = new THREE.GridHelper(28, 22, 0x64d2ff, 0x3b2f6b);
    grid.position.y = 0.015;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = isTransparentAr ? 0.25 : 0.38;
    root.add(grid);

    // Neon atrium arches
    const archConfigs: [number, number, number, number][] = [
      [0, -9.2, 7.2, 0xff7eb6],
      [0, -12.6, 9.2, 0x64d2ff],
      [-8.5, -4.5, 4.6, 0x64d2ff],
      [8.5, -4.5, 4.6, 0xff7eb6],
    ];
    archConfigs.forEach(([x, z, r, col], idx) => {
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.12, 10, 48, Math.PI),
        new THREE.MeshBasicMaterial({ color: col })
      );
      arch.position.set(x, 0, z);
      if (idx >= 2) arch.rotation.y = Math.PI / 2;
      root.add(arch);

      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.32, 8, 36, Math.PI),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.14 })
      );
      halo.position.copy(arch.position);
      halo.rotation.copy(arch.rotation);
      root.add(halo);
    });

    // Sleek café tables
    const tableMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.25,
      metalness: 0.4,
    });
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.4 });
    [
      [-6.2, -5.2],
      [6.1, -5.8],
      [-2.5, -7.8],
      [2.8, -7.9],
    ].forEach(([x, z]) => {
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.08, 20), tableMat);
      top.position.set(x, 0.85, z);
      root.add(top);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.85, 10), baseMat);
      pole.position.set(x, 0.42, z);
      root.add(pole);
    });

    // Floating holographic diamond icons
    const holoColors = [0xff7eb6, 0x64d2ff, 0xc084fc];
    [
      [-5.2, 3.8, -6.2],
      [5.4, 3.4, -6.5],
      [0, 4.9, -9.2],
    ].forEach(([x, y, z], i) => {
      const gem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.32, 0),
        new THREE.MeshBasicMaterial({
          color: holoColors[i % holoColors.length],
          wireframe: true,
        })
      );
      gem.position.set(x, y, z);
      root.add(gem);
      animatedProps.push({ obj: gem, baseY: y, phase: i * 1.4, speed: 1.3 });
    });
  } else {
    // Lapangan Olahraga: Court lines
    const lineMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: isTransparentAr ? 0.35 : 0.6,
      side: THREE.DoubleSide,
    });
    const courtOutline = new THREE.Mesh(new THREE.RingGeometry(0.01, 0.02), lineMat);
    courtOutline.visible = false;
    root.add(courtOutline);

    // Court rectangle border
    const borderPts = [
      [-8.5, -10.5],
      [8.5, -10.5],
      [8.5, 1.5],
      [-8.5, 1.5],
    ];
    for (let i = 0; i < 4; i++) {
      const [x1, z1] = borderPts[i];
      const [x2, z2] = borderPts[(i + 1) % 4];
      const len = Math.hypot(x2 - x1, z2 - z1);
      const seg = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.14), lineMat);
      seg.rotation.x = -Math.PI / 2;
      seg.rotation.z = -Math.atan2(z2 - z1, x2 - x1);
      seg.position.set((x1 + x2) / 2, 0.022, (z1 + z2) / 2);
      root.add(seg);
    }

    // Center court circle
    const midCircle = new THREE.Mesh(new THREE.RingGeometry(1.75, 1.88, 40), lineMat);
    midCircle.rotation.x = -Math.PI / 2;
    midCircle.position.set(0, 0.022, -4.5);
    root.add(midCircle);

    // Glowing LED court corner posts / floodlights
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.35 });
    [
      [-9.2, -10.8, 0x38bdf8],
      [9.2, -10.8, 0xfb923c],
      [-9.2, 0.5, 0x38bdf8],
      [9.2, 0.5, 0xfb923c],
    ].forEach(([x, z, col]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 5.4, 8), poleMat);
      pole.position.set(x, 2.7, z);
      root.add(pole);
      const lamp = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 0.25, 0.45),
        new THREE.MeshBasicMaterial({ color: col })
      );
      lamp.position.set(x, 5.4, z);
      lamp.lookAt(0, 0, -4.5);
      root.add(lamp);
    });

    // Stylized Basketball Hoop backboard at far end
    const hoopPole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 3.8, 10), poleMat);
    hoopPole.position.set(0, 1.9, -11.2);
    root.add(hoopPole);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 1.4, 0.12),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.72 })
    );
    board.position.set(0, 3.6, -10.6);
    root.add(board);
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.38, 0.04, 8, 20),
      new THREE.MeshBasicMaterial({ color: 0xfb923c })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, 3.25, -10.15);
    root.add(rim);

    // Floating energy rings
    [
      [-5.5, 3.2, -7.2, 0x38bdf8],
      [5.5, 3.2, -7.2, 0xfb923c],
    ].forEach(([x, y, z, col], i) => {
      const eRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.45, 0.045, 8, 24),
        new THREE.MeshBasicMaterial({ color: col })
      );
      eRing.position.set(x, y, z);
      root.add(eRing);
      animatedProps.push({ obj: eRing, baseY: y, phase: i * 1.5, speed: 1.6 });
    });
  }

  // Ambient floating particles (fireflies / bokeh / sparks)
  const particleCount = 65;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 24;
    positions[i * 3 + 1] = 0.6 + Math.random() * 5.2;
    positions[i * 3 + 2] = -14 + Math.random() * 18;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: new THREE.Color(venue.accentColor),
    size: venue.particleType === 'bokeh' ? 0.28 : 0.16,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  root.add(particles);

  return { animatedProps, particles };
}

export const ARScene3D: React.FC<ARScene3DProps> = ({
  venue,
  player,
  npcs,
  matches,
  selectedNpcId,
  onSelectNpc,
  onTapHuntObject,
  cameraArEnabled,
  onCameraArError,
  ghostActive,
  throwEffect,
  showHuntObject,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [labels, setLabels] = useState<ProjectedLabel[]>([]);
  const [huntLabel, setHuntLabel] = useState<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: false,
  });
  const [cameraReady, setCameraReady] = useState(false);

  // Keep latest callbacks/props inside refs for the animation loop
  const onSelectNpcRef = useRef(onSelectNpc);
  onSelectNpcRef.current = onSelectNpc;
  const onTapHuntRef = useRef(onTapHuntObject);
  onTapHuntRef.current = onTapHuntObject;
  const onCameraArErrorRef = useRef(onCameraArError);
  onCameraArErrorRef.current = onCameraArError;
  const selectedNpcIdRef = useRef(selectedNpcId);
  selectedNpcIdRef.current = selectedNpcId;
  const throwEffectRef = useRef(throwEffect);
  throwEffectRef.current = throwEffect;
  const showHuntRef = useRef(showHuntObject);
  showHuntRef.current = showHuntObject;

  // Handle real AR rear camera stream toggle
  useEffect(() => {
    let stream: MediaStream | null = null;
    if (!cameraArEnabled) {
      setCameraReady(false);
      if (videoRef.current) videoRef.current.srcObject = null;
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraReady(false);
      onCameraArErrorRef.current?.('Kamera AR tidak tersedia di browser ini — mode Simulasi AR aktif.');
      return;
    }

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false })
      .then((s) => {
        stream = s;
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          videoRef.current.play().catch(() => {});
        }
        setCameraReady(true);
      })
      .catch(() => {
        setCameraReady(false);
        onCameraArErrorRef.current?.('Izin kamera belum aktif — menampilkan simulasi ruang AR 3D.');
      });

    return () => {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [cameraArEnabled]);

  // Main Three.js Scene lifecycle (rebuilds smoothly when venue or player appearance changes)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    if (!cameraReady) {
      scene.fog = new THREE.FogExp2(new THREE.Color(venue.fogColor), 0.036);
    }

    const camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 80);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lighting
    const hemi = new THREE.HemisphereLight(0xffffff, new THREE.Color(venue.groundColor), venue.ambientLight);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.35);
    keyLight.position.set(6, 12, 8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 36;
    const d = 14;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(new THREE.Color(venue.accentColor), 16, 26);
    rimLight.position.set(-4, 5, -9);
    scene.add(rimLight);

    const secondaryLight = new THREE.PointLight(new THREE.Color(venue.secondaryColor), 12, 24);
    secondaryLight.position.set(5, 4, -4);
    scene.add(secondaryLight);

    // Build venue environment
    const envGroup = new THREE.Group();
    scene.add(envGroup);
    const { animatedProps, particles } = buildVenueEnvironment(venue, envGroup, cameraReady);

    // Player Avatar (foreground anchor showing player's custom 3D avatar & aura)
    const playerRig = createCharacterMesh(
      player.appearance,
      AURA_META[player.aura].hex,
      true
    );
    playerRig.group.position.set(0, 0, 1.3);
    playerRig.group.rotation.y = Math.PI; // Facing into the venue
    if (ghostActive) {
      playerRig.group.visible = false;
    }
    scene.add(playerRig.group);

    // NPC Avatars
    const npcRigs = npcs.map((npc, idx) => {
      const rig = createCharacterMesh(npc.appearance, AURA_META[npc.aura].hex, false);
      rig.group.position.set(npc.basePosition[0], 0, npc.basePosition[1]);
      rig.hitMesh.userData = { npcId: npc.id };
      scene.add(rig.group);
      return { npc, rig, phase: idx * 1.35 };
    });

    // Rare Co-op Hunt floating AR object
    const huntGroup = new THREE.Group();
    const huntColor = new THREE.Color(venue.huntObjectColor);
    const huntCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.58, 0),
      new THREE.MeshStandardMaterial({
        color: huntColor,
        emissive: huntColor,
        emissiveIntensity: 1.4,
        roughness: 0.2,
        metalness: 0.7,
      })
    );
    huntGroup.add(huntCore);
    const huntHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.86, 0.055, 8, 32),
      new THREE.MeshBasicMaterial({ color: huntColor, transparent: true, opacity: 0.75 })
    );
    huntGroup.add(huntHalo);
    const huntHit = new THREE.Mesh(
      new THREE.SphereGeometry(1.1, 10, 10),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    huntHit.userData = { isHuntObject: true };
    huntGroup.add(huntHit);
    huntGroup.position.set(0, 2.8, -5.2);
    scene.add(huntGroup);

    // 3D Throw projectile mesh (shown briefly when player tosses)
    const projectile = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 14, 14),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(venue.accentColor),
        emissive: new THREE.Color(venue.accentColor),
        emissiveIntensity: 1.6,
        roughness: 0.2,
      })
    );
    projectile.visible = false;
    scene.add(projectile);

    // Smooth Orbit Controls (pointer drag + wheel zoom)
    let yaw = 0;
    let targetYaw = 0;
    let pitch = 0.26;
    let targetPitch = 0.26;
    let dist = 7.4;
    let targetDist = 7.4;
    let isDragging = false;
    let dragDistance = 0;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragDistance = 0;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      dragDistance += Math.hypot(dx, dy);
      lastX = e.clientX;
      lastY = e.clientY;
      targetYaw -= dx * 0.0055;
      targetYaw = Math.max(-1.05, Math.min(1.05, targetYaw));
      targetPitch += dy * 0.0038;
      targetPitch = Math.max(0.08, Math.min(0.62, targetPitch));
    };

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      if (dragDistance < 8) {
        const rect = renderer.domElement.getBoundingClientRect();
        ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(ndc, camera);
        const targets = [
          ...npcRigs.map((r) => r.rig.hitMesh),
          ...(showHuntRef.current ? [huntHit] : []),
        ];
        const hits = raycaster.intersectObjects(targets, false);
        if (hits.length > 0) {
          const data = hits[0].object.userData;
          if (data.isHuntObject) {
            onTapHuntRef.current?.();
          } else if (data.npcId) {
            onSelectNpcRef.current(data.npcId);
          }
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      targetDist += e.deltaY * 0.004;
      targetDist = Math.max(4.4, Math.min(12.2, targetDist));
    };

    const el = renderer.domElement;
    el.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    el.addEventListener('wheel', onWheel, { passive: true });

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation loop
    let animId = 0;
    const clock = new THREE.Clock();
    const lookTarget = new THREE.Vector3(0, 1.35, -3.6);
    const tempVec = new THREE.Vector3();
    let lastLabelSync = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Smooth camera interpolation
      yaw += (targetYaw - yaw) * 0.08;
      pitch += (targetPitch - pitch) * 0.08;
      dist += (targetDist - dist) * 0.08;

      camera.position.set(
        Math.sin(yaw) * Math.cos(pitch) * dist,
        1.9 + Math.sin(pitch) * dist * 0.72,
        Math.cos(yaw) * Math.cos(pitch) * dist - 0.5
      );
      camera.lookAt(lookTarget);

      // Gentle player idle animation
      playerRig.bodyRoot.position.y = Math.sin(t * 2.2) * 0.04;
      playerRig.leftArmPivot.rotation.x = Math.sin(t * 1.4) * 0.08;
      playerRig.rightArmPivot.rotation.x = -Math.sin(t * 1.4) * 0.08;
      const pPulse = 1 + Math.sin(t * 3) * 0.07;
      playerRig.auraOuter.scale.set(pPulse, pPulse, 1);

      // Animate NPCs
      npcRigs.forEach(({ npc, rig, phase }) => {
        const isSelected = selectedNpcIdRef.current === npc.id;
        rig.bodyRoot.position.y = Math.sin(t * 2.3 + phase) * 0.045;
        rig.group.lookAt(camera.position.x, 0, camera.position.z);
        rig.leftArmPivot.rotation.z = 0.18 + Math.sin(t * 2 + phase) * 0.05;
        rig.rightArmPivot.rotation.z = isSelected
          ? -2.35 + Math.sin(t * 9) * 0.25
          : -0.18 - Math.sin(t * 2 + phase) * 0.05;

        const ringScale = (isSelected ? 1.24 : 1) + Math.sin(t * 3.1 + phase) * 0.06;
        rig.auraOuter.scale.set(ringScale, ringScale, 1);
        rig.auraOuterMat.opacity = isSelected ? 0.96 : 0.68;
        if (rig.privacyRing) {
          rig.privacyRing.rotation.z = t * 0.22 + phase;
        }
      });

      // Animate environment floating props
      animatedProps.forEach(({ obj, baseY, phase, speed }) => {
        obj.position.y = baseY + Math.sin(t * speed + phase) * 0.24;
        obj.rotation.y = t * 0.45 + phase;
      });

      // Drift ambient particles
      const pAttr = particles.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < pAttr.count; i++) {
        const y = pAttr.getY(i) + Math.sin(t * 0.9 + i) * 0.004;
        pAttr.setY(i, y > 6.2 ? 0.8 : y);
      }
      pAttr.needsUpdate = true;

      // Rare Co-op Hunt AR collectible
      huntGroup.visible = showHuntRef.current;
      if (huntGroup.visible) {
        huntGroup.position.y = 2.7 + Math.sin(t * 2.1) * 0.28;
        huntGroup.position.x = Math.sin(t * 0.55) * 1.4;
        huntCore.rotation.y = t * 1.4;
        huntCore.rotation.x = t * 0.7;
        huntHalo.rotation.z = -t * 1.2;
      }

      // Throw arc effect in 3D space
      const activeThrow = throwEffectRef.current;
      if (activeThrow) {
        const elapsed = (Date.now() - activeThrow.startedAt) / 900;
        const targetRig = npcRigs.find((r) => r.npc.id === activeThrow.targetNpcId);
        if (elapsed >= 0 && elapsed <= 1 && targetRig) {
          projectile.visible = true;
          const start = new THREE.Vector3(0, 1.5, 1.3);
          const end = targetRig.rig.group.position.clone().add(new THREE.Vector3(0, 1.45, 0));
          projectile.position.lerpVectors(start, end, elapsed);
          projectile.position.y += Math.sin(elapsed * Math.PI) * 2.4;
          projectile.rotation.x += 0.2;
          projectile.rotation.y += 0.2;
        } else {
          projectile.visible = false;
        }
      } else {
        projectile.visible = false;
      }

      renderer.render(scene, camera);

      // Update projected 2D labels ~20fps for crisp smoothness with low React overhead
      const now = performance.now();
      if (now - lastLabelSync > 48) {
        lastLabelSync = now;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        const nextLabels: ProjectedLabel[] = npcRigs.map(({ npc, rig }) => {
          tempVec.copy(rig.group.position);
          tempVec.y = 2.55;
          tempVec.project(camera);
          const visible = tempVec.z < 1 && tempVec.x > -1.05 && tempVec.x < 1.05 && tempVec.y > -1.05 && tempVec.y < 1.05;
          const distToCam = camera.position.distanceTo(rig.group.position);
          return {
            id: npc.id,
            x: (tempVec.x * 0.5 + 0.5) * w,
            y: (-tempVec.y * 0.5 + 0.5) * h,
            visible,
            scale: Math.max(0.76, Math.min(1.06, 9.5 / Math.max(distToCam, 6))),
          };
        });
        setLabels(nextLabels);

        if (huntGroup.visible) {
          tempVec.copy(huntGroup.position);
          tempVec.y += 1.0;
          tempVec.project(camera);
          setHuntLabel({
            x: (tempVec.x * 0.5 + 0.5) * w,
            y: (-tempVec.y * 0.5 + 0.5) * h,
            visible: tempVec.z < 1 && tempVec.x > -0.95 && tempVec.x < 0.95,
          });
        } else {
          setHuntLabel((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        }
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      el.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      el.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, [venue, player.appearance, player.aura, npcs, cameraReady, ghostActive]);

  return (
    <div
      className="relative h-full w-full overflow-hidden"
      style={{
        background: cameraReady
          ? '#000'
          : `radial-gradient(ellipse at 50% 25%, ${venue.bgGradient[1]} 0%, ${venue.bgGradient[0]} 72%)`,
      }}
    >
      {/* Optional live rear camera feed behind Three.js canvas */}
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
          cameraReady ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      {/* Simulated subtle AR reticle corner brackets when camera AR toggle is on */}
      {cameraArEnabled && (
        <div className="pointer-events-none absolute inset-0 z-[2]">
          <div className="absolute top-24 left-6 h-8 w-8 rounded-tl-xl border-t-2 border-l-2 border-white/40" />
          <div className="absolute top-24 right-6 h-8 w-8 rounded-tr-xl border-t-2 border-r-2 border-white/40" />
          <div className="absolute bottom-28 left-6 h-8 w-8 rounded-bl-xl border-b-2 border-l-2 border-white/40" />
          <div className="absolute right-6 bottom-28 h-8 w-8 rounded-br-xl border-r-2 border-b-2 border-white/40" />
        </div>
      )}

      {/* Three.js Canvas Mount */}
      <div ref={containerRef} className="absolute inset-0 z-[1] touch-none cursor-grab active:cursor-grabbing" />

      {/* Projected floating nameplates for NPCs */}
      <div className="pointer-events-none absolute inset-0 z-[3] overflow-hidden">
        {npcs.map((npc) => {
          const label = labels.find((l) => l.id === npc.id);
          if (!label || !label.visible) return null;
          const aura = AURA_META[npc.aura];
          const match = matches[npc.id];
          const isSelected = selectedNpcId === npc.id;

          return (
            <button
              key={npc.id}
              type="button"
              onClick={() => onSelectNpc(npc.id)}
              className="pointer-events-auto absolute -translate-x-1/2 -translate-y-full transition-transform duration-150 focus:outline-none"
              style={{
                left: `${label.x}px`,
                top: `${label.y}px`,
                transform: `translate(-50%, -100%) scale(${isSelected ? label.scale * 1.08 : label.scale})`,
              }}
            >
              <div
                className={`flex flex-col items-center gap-0.5 rounded-2xl border px-3 py-1.5 backdrop-blur-md transition-all ${
                  isSelected
                    ? 'bg-slate-950/85 border-white/70 shadow-2xl'
                    : 'bg-slate-950/60 border-white/20 hover:bg-slate-950/80'
                }`}
              >
                <div className="flex items-center gap-1.5 whitespace-nowrap">
                  <span
                    className="h-2.5 w-2.5 rounded-full shadow-sm"
                    style={{
                      backgroundColor: aura.color,
                      boxShadow: `0 0 8px ${aura.color}`,
                    }}
                  />
                  <span className="font-display text-xs font-bold tracking-wide text-white">
                    {npc.nickname}
                  </span>
                  {match?.mutualCheckIn.active ? (
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white">
                      <Check className="h-2.5 w-2.5" />
                    </span>
                  ) : match?.unlocked ? (
                    <Sparkles className="h-3 w-3 text-amber-300" />
                  ) : (
                    <Lock className="h-2.5 w-2.5 text-white/50" />
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-white/75 whitespace-nowrap">
                  <span>{npc.zoneBadge}</span>
                  <span className="opacity-40">•</span>
                  <span className="font-medium text-white/60">{npc.distanceRangeLabel}</span>
                </div>
              </div>
              <div
                className="mx-auto h-2 w-0.5 rounded-full opacity-70"
                style={{ backgroundColor: aura.color }}
              />
            </button>
          );
        })}

        {/* Floating Co-op Spot Hunt badge */}
        {showHuntObject && huntLabel.visible && (
          <button
            type="button"
            onClick={() => onTapHuntObject?.()}
            className="pointer-events-auto absolute -translate-x-1/2 -translate-y-full animate-bounce focus:outline-none"
            style={{
              left: `${huntLabel.x}px`,
              top: `${huntLabel.y}px`,
            }}
          >
            <div
              className="flex items-center gap-1.5 rounded-full border border-amber-300/70 bg-slate-950/80 px-3 py-1 text-[11px] font-bold text-amber-200 shadow-lg backdrop-blur-md"
              style={{ boxShadow: `0 0 18px ${venue.huntObjectColor}66` }}
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>{venue.huntObjectName}</span>
            </div>
          </button>
        )}
      </div>

      {/* Ghost mode vignette banner inside scene */}
      {ghostActive && (
        <div className="pointer-events-none absolute inset-0 z-[2] bg-slate-950/45 backdrop-grayscale-[0.65]" />
      )}
    </div>
  );
};

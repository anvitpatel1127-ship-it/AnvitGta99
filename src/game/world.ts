import * as THREE from 'three';
import { createGateSign, type RealmTextures } from './textures';
import type { BiomeId } from './types';

export interface Collider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface HarvestNode {
  id: number;
  kind: 'tree' | 'ore';
  biome: BiomeId;
  x: number;
  z: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  mesh: THREE.Group;
  respawnTimer: number;
}

export interface BuiltPalWorld {
  colliders: Collider[];
  nodes: HarvestNode[];
  craftTablePos: { x: number; z: number };
}

export function buildPalWorld(scene: THREE.Scene, tex: RealmTextures): BuiltPalWorld {
  const colliders: Collider[] = [];
  const nodes: HarvestNode[] = [];
  let nid = 1;

  const addCol = (cx: number, cz: number, w: number, d: number) => {
    colliders.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2 });
  };

  // === 1. FIVE BIOME GROUND PLANES ===
  const mkPlane = (x: number, z: number, w: number, d: number, map: THREE.Texture) => {
    const p = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshStandardMaterial({ map, roughness: 0.94 }),
    );
    p.rotation.x = -Math.PI / 2;
    p.position.set(x, 0, z);
    p.receiveShadow = true;
    scene.add(p);
  };
  mkPlane(0, 0, 88, 88, tex.meadow); // Central Meadow / Town Hall
  mkPlane(0, -92, 180, 96, tex.snow); // NORTH: Snow Biome
  mkPlane(-92, 0, 96, 180, tex.desert); // WEST: Desert Biome
  mkPlane(92, 0, 96, 180, tex.cherry); // EAST: Cherry Blossom Biome
  mkPlane(0, 92, 180, 96, tex.ruins); // SOUTH: Danger Alpha Ruins Biome

  // Cobble Roads radiating from Town Hall through East Gate, South Gate, North Snow & West Desert
  const roadNS = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 220),
    new THREE.MeshStandardMaterial({ map: tex.cobble, roughness: 0.9 }),
  );
  roadNS.rotation.x = -Math.PI / 2;
  roadNS.position.set(0, 0.04, 0);
  const roadEW = new THREE.Mesh(
    new THREE.PlaneGeometry(220, 9),
    new THREE.MeshStandardMaterial({ map: tex.cobble, roughness: 0.9 }),
  );
  roadEW.rotation.x = -Math.PI / 2;
  roadEW.position.set(0, 0.04, 0);
  scene.add(roadNS, roadEW);

  // === 2. GRAND TOWN HALL (Center-North edge of Plaza) ===
  const thMat = new THREE.MeshStandardMaterial({ map: tex.stoneWall, roughness: 0.78 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8, roughness: 0.25 });

  const thBase = new THREE.Mesh(new THREE.BoxGeometry(20, 9.5, 14), thMat);
  thBase.position.set(0, 4.75, -18);
  thBase.castShadow = true;
  const thRoof = new THREE.Mesh(new THREE.ConeGeometry(16, 6.5, 4), roofMat);
  thRoof.rotation.y = Math.PI / 4;
  thRoof.position.set(0, 12.6, -18);
  thRoof.castShadow = true;
  const thDoor = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 5.2, 0.6),
    new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.75 }),
  );
  thDoor.position.set(0, 2.6, -10.8);
  const thBanner = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.4, 0.2), goldMat);
  thBanner.position.set(0, 7.6, -10.8);
  scene.add(thBase, thRoof, thDoor, thBanner);
  addCol(0, -18, 20, 14);

  const thSignTex = createGateSign('TOWN HALL', 'टाउन हॉल · क्राफ्टिंग सेंटर', '#1f160c', '#facc15');
  const thSign = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 2.3), new THREE.MeshBasicMaterial({ map: thSignTex }));
  thSign.position.set(0, 8.2, -10.5);
  scene.add(thSign);

  // === 3. CRAFTING TABLE RIGHT OUTSIDE TOWN HALL ===
  const craftTablePos = { x: 8, z: -6 };
  const ctGroup = new THREE.Group();
  const ctTop = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.35, 1.8),
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.55 }),
  );
  ctTop.position.y = 1.25;
  const ctBase = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 1.15, 1.4),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75 }),
  );
  ctBase.position.y = 0.58;
  const ctGlow = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.32),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee }),
  );
  ctGlow.position.set(0, 2.05, 0);
  ctGroup.add(ctTop, ctBase, ctGlow);
  ctGroup.position.set(craftTablePos.x, 0, craftTablePos.z);
  scene.add(ctGroup);
  const ctSignTex = createGateSign('CRAFT TABLE', 'क्राफ्टिंग टेबल', '#083344', '#22d3ee');
  const ctSign = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.15), new THREE.MeshBasicMaterial({ map: ctSignTex, side: THREE.DoubleSide }));
  ctSign.position.set(craftTablePos.x, 3.3, craftTablePos.z);
  scene.add(ctSign);

  // === 4. GRAND GATES: EAST GATE, SOUTH GATE, SNOW ARCH, DESERT ARCH ===
  const buildGate = (x: number, z: number, rotY: number, title: string, sub: string, bg: string, accent: string) => {
    const g = new THREE.Group();
    const pillarMat = new THREE.MeshStandardMaterial({ map: tex.stoneWall, roughness: 0.7 });
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 11, 3.2), pillarMat);
    p1.position.set(-7.5, 5.5, 0);
    p1.castShadow = true;
    const p2 = p1.clone();
    p2.position.x = 7.5;
    const arch = new THREE.Mesh(new THREE.BoxGeometry(19, 2.4, 3.8), pillarMat);
    arch.position.set(0, 10.6, 0);
    arch.castShadow = true;
    const signTex = createGateSign(title, sub, bg, accent);
    const board = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 3.0), new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide }));
    board.position.set(0, 12.6, 0);
    g.add(p1, p2, arch, board);
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    scene.add(g);
  };

  buildGate(40, 0, Math.PI / 2, 'EAST GATE', 'ईस्ट गेट · चेरी ब्लॉसम बायोम', '#500724', '#f9a8d4');
  buildGate(0, 42, 0, 'SOUTH GATE', 'साउथ गेट · खतरनाक बॉस ज़ोन', '#450a0a', '#ef4444');
  buildGate(0, -44, 0, 'SNOW GATE', 'नॉर्थ · स्नो बायोम (फ्रॉस्ट येती)', '#082f49', '#38bdf8');
  buildGate(-42, 0, Math.PI / 2, 'DESERT GATE', 'वेस्ट · डेजर्ट बायोम', '#422006', '#facc15');

  // === 5. CHOPPABLE TREES & MINEABLE ORES ACROSS ALL BIOMES ===
  const addTree = (x: number, z: number, biome: BiomeId) => {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.48, 3.4, 8),
      new THREE.MeshStandardMaterial({ color: biome === 'cherry' ? 0x5c342e : 0x5c3d2e, roughness: 0.9 }),
    );
    trunk.position.y = 1.7;
    trunk.castShadow = true;

    if (biome === 'snow') {
      const c1 = new THREE.Mesh(new THREE.ConeGeometry(2.6, 3.6, 8), new THREE.MeshStandardMaterial({ color: 0x0f5132 }));
      c1.position.y = 3.8;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(2.2, 2.4, 8), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
      cap.position.y = 5.4;
      g.add(trunk, c1, cap);
    } else if (biome === 'desert') {
      const cactus = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.45, 3.2, 6, 10),
        new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 }),
      );
      cactus.position.y = 2.0;
      g.add(cactus);
    } else if (biome === 'cherry') {
      const crown = new THREE.Mesh(
        new THREE.SphereGeometry(2.7, 12, 10),
        new THREE.MeshStandardMaterial({ color: Math.random() > 0.3 ? 0xf9a8d4 : 0xf472b6, roughness: 0.72 }),
      );
      crown.position.y = 4.6;
      crown.castShadow = true;
      g.add(trunk, crown);
    } else {
      const crown = new THREE.Mesh(
        new THREE.SphereGeometry(2.4, 10, 9),
        new THREE.MeshStandardMaterial({ color: biome === 'ruins' ? 0x4b3f44 : 0x2f8538, roughness: 0.85 }),
      );
      crown.position.y = 4.5;
      crown.castShadow = true;
      g.add(trunk, crown);
    }
    g.position.set(x, 0, z);
    scene.add(g);
    nodes.push({ id: nid++, kind: 'tree', biome, x, z, hp: 50, maxHp: 50, alive: true, mesh: g, respawnTimer: 0 });
  };

  const addOre = (x: number, z: number, biome: BiomeId) => {
    const g = new THREE.Group();
    const color =
      biome === 'snow' ? 0x38bdf8 : biome === 'desert' ? 0xfacc15 : biome === 'cherry' ? 0xf472b6 : 0x94a3b8;
    const rock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1.15),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 }),
    );
    rock.position.y = 0.7;
    const crys = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.62),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.45, metalness: 0.6, roughness: 0.2 }),
    );
    crys.position.set(0.35, 1.35, 0.25);
    g.add(rock, crys);
    g.position.set(x, 0, z);
    scene.add(g);
    nodes.push({ id: nid++, kind: 'ore', biome, x, z, hp: 60, maxHp: 60, alive: true, mesh: g, respawnTimer: 0 });
  };

  // Scatter trees & ores across Meadow, Snow, Desert, Cherry & Ruins
  for (let i = 0; i < 10; i++) addTree((Math.random() - 0.5) * 62, (Math.random() - 0.5) * 62, 'meadow');
  for (let i = 0; i < 16; i++) addTree(54 + Math.random() * 68, (Math.random() - 0.5) * 110, 'cherry');
  for (let i = 0; i < 14; i++) addTree((Math.random() - 0.5) * 110, -56 - Math.random() * 62, 'snow');
  for (let i = 0; i < 12; i++) addTree(-56 - Math.random() * 62, (Math.random() - 0.5) * 110, 'desert');
  for (let i = 0; i < 10; i++) addTree((Math.random() - 0.5) * 110, 56 + Math.random() * 62, 'ruins');

  // Filter out trees that accidentally landed on roads or Town Hall
  for (let i = nodes.length - 1; i >= 0; i--) {
    const n = nodes[i];
    if (Math.abs(n.x) < 7 || Math.abs(n.z) < 7 || (Math.abs(n.x) < 16 && n.z < 0 && n.z > -30)) {
      scene.remove(n.mesh);
      nodes.splice(i, 1);
    }
  }

  for (let i = 0; i < 5; i++) addOre((i % 2 === 0 ? -1 : 1) * (16 + i * 4), 14 + i * 3, 'meadow');
  for (let i = 0; i < 7; i++) addOre((Math.random() - 0.5) * 90, -60 - Math.random() * 55, 'snow');
  for (let i = 0; i < 7; i++) addOre(-60 - Math.random() * 55, (Math.random() - 0.5) * 90, 'desert');
  for (let i = 0; i < 5; i++) addOre(60 + Math.random() * 55, (Math.random() - 0.5) * 80, 'cherry');

  // Ancient volcanic pillars flanking Alpha Boss Arena (South Gate!)
  const pilMat = new THREE.MeshStandardMaterial({ color: 0x261e26, roughness: 0.72 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const pil = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.4, 9, 8), pilMat);
    pil.position.set(Math.cos(a) * 18, 4.5, 96 + Math.sin(a) * 18);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.65, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff4500 }));
    orb.position.set(Math.cos(a) * 18, 9.6, 96 + Math.sin(a) * 18);
    scene.add(pil, orb);
  }

  return { colliders, nodes, craftTablePos };
}

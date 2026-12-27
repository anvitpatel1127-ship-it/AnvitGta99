import * as THREE from 'three';

export interface CharacterRig {
  root: THREE.Group;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  swordProp: THREE.Group;
  axeProp: THREE.Group;
  pickProp: THREE.Group;
}

export interface MonsterRig {
  root: THREE.Group;
  body: THREE.Object3D;
  hpBar?: THREE.Mesh;
}

function makeNameSprite(text: string, borderColor: string): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 60;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = 'rgba(10, 16, 26, 0.85)';
  ctx.fillRect(14, 10, 228, 40);
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 10, 228, 40);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 25px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 31);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true }));
  sp.scale.set(2.8, 0.66, 1);
  return sp;
}

export function createCharacterRig(
  shirtColor: number,
  pantsColor: number,
  nameLabel?: string,
  labelColor = '#38bdf8',
  hairColor = 0x18181b,
): CharacterRig {
  const root = new THREE.Group();
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.52, metalness: 0.14 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.72 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc98a55, roughness: 0.56 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.55 });

  // Hips + Torso + Shoulders (smooth anatomical capsule proportions)
  const hips = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.18, 6, 12), pantsMat);
  hips.rotation.z = Math.PI / 2;
  hips.position.y = 0.88;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.62, 14), shirtMat);
  torso.position.y = 1.24;
  torso.scale.set(1.12, 1, 0.78);
  torso.castShadow = true;
  const shoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.42, 6, 12), shirtMat);
  shoulders.rotation.z = Math.PI / 2;
  shoulders.position.y = 1.48;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.14, 10), skinMat);
  neck.position.y = 1.59;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), skinMat);
  head.position.y = 1.79;
  head.scale.set(0.95, 1.07, 0.98);
  head.castShadow = true;

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.19, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
    new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.72 }),
  );
  hair.position.set(0, 1.82, -0.01);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), eyeMat);
  eyeL.position.set(-0.06, 1.81, 0.16);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.06;

  root.add(hips, torso, shoulders, neck, head, hair, eyeL, eyeR);

  // Articulated legs
  const mkLeg = (sx: number) => {
    const p = new THREE.Group();
    p.position.set(sx, 0.88, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.28, 6, 10), pantsMat);
    thigh.position.y = -0.22;
    thigh.castShadow = true;
    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.28, 6, 10), pantsMat);
    calf.position.y = -0.58;
    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.12, 6, 10), shoeMat);
    shoe.rotation.x = Math.PI / 2;
    shoe.position.set(0, -0.82, 0.07);
    p.add(thigh, calf, shoe);
    return p;
  };
  const leftLeg = mkLeg(-0.12);
  const rightLeg = mkLeg(0.12);

  // Articulated arms
  const mkArm = (sx: number) => {
    const p = new THREE.Group();
    p.position.set(sx, 1.48, 0);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.2, 6, 10), shirtMat);
    upper.position.y = -0.14;
    const lower = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.22, 6, 10), skinMat);
    lower.position.y = -0.4;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), skinMat);
    hand.position.y = -0.54;
    p.add(upper, lower, hand);
    return p;
  };
  const leftArm = mkArm(-0.29);
  const rightArm = mkArm(0.29);

  // Sword Prop
  const swordProp = new THREE.Group();
  const sBlade = new THREE.Mesh(
    new THREE.BoxGeometry(0.07, 0.96, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.85, roughness: 0.15, emissive: 0x0369a1, emissiveIntensity: 0.35 }),
  );
  sBlade.position.set(0, 0.56, 0);
  const sGuard = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.06, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8 }),
  );
  sGuard.position.set(0, 0.06, 0);
  swordProp.add(sBlade, sGuard);
  swordProp.rotation.x = Math.PI / 2.2;
  swordProp.position.set(0, -0.52, 0.16);
  rightArm.add(swordProp);

  // Axe Prop
  const axeProp = new THREE.Group();
  const aHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.035, 0.9, 8),
    new THREE.MeshStandardMaterial({ color: 0x78350f }),
  );
  aHandle.position.y = 0.35;
  const aHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.28, 0.38),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.25 }),
  );
  aHead.position.set(0, 0.72, 0.14);
  axeProp.add(aHandle, aHead);
  axeProp.rotation.x = Math.PI / 2.3;
  axeProp.position.set(0, -0.52, 0.12);
  axeProp.visible = false;
  rightArm.add(axeProp);

  // Pickaxe Prop
  const pickProp = new THREE.Group();
  const pHandle = aHandle.clone();
  const pHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.14, 0.7),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.28 }),
  );
  pHead.position.set(0, 0.75, 0.04);
  pickProp.add(pHandle, pHead);
  pickProp.rotation.x = Math.PI / 2.3;
  pickProp.position.set(0, -0.52, 0.12);
  pickProp.visible = false;
  rightArm.add(pickProp);

  root.add(leftLeg, rightLeg, leftArm, rightArm);

  if (nameLabel) {
    const sp = makeNameSprite(nameLabel, labelColor);
    sp.position.y = 2.48;
    root.add(sp);
  }

  return { root, leftLeg, rightLeg, leftArm, rightArm, swordProp, axeProp, pickProp };
}

export function createMonsterRig(
  kind: 'meadow_puff' | 'cherry_fox' | 'snow_yeti' | 'desert_golem' | 'alpha_dragon',
): MonsterRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  if (kind === 'meadow_puff') {
    // Cute Palworld-style round forest creature
    const fur = new THREE.MeshStandardMaterial({ color: 0x2dd4bf, roughness: 0.5 });
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.88, 16, 14), fur);
    core.position.y = 0.9;
    core.castShadow = true;
    const earGeo = new THREE.ConeGeometry(0.24, 0.65, 10);
    const eL = new THREE.Mesh(earGeo, new THREE.MeshStandardMaterial({ color: 0xfef08a }));
    eL.position.set(-0.45, 1.75, 0);
    eL.rotation.z = 0.28;
    const eR = eL.clone();
    eR.position.x = 0.45;
    eR.rotation.z = -0.28;
    const eyeM = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const eye1 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), eyeM);
    eye1.position.set(-0.28, 1.05, 0.78);
    const eye2 = eye1.clone();
    eye2.position.x = 0.28;
    body.add(core, eL, eR, eye1, eye2);
  } else if (kind === 'cherry_fox') {
    const coat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.48 });
    const belly = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 0.95, 8, 14), coat);
    belly.rotation.x = Math.PI / 2;
    belly.position.y = 0.85;
    belly.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.48, 14, 12), coat);
    head.position.set(0, 1.28, 0.78);
    const earG = new THREE.ConeGeometry(0.2, 0.58, 10);
    const earL = new THREE.Mesh(earG, new THREE.MeshStandardMaterial({ color: 0xfce7f3 }));
    earL.position.set(-0.25, 1.72, 0.75);
    const earR = earL.clone();
    earR.position.x = 0.25;
    const tail = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.26, 0.8, 6, 10),
      new THREE.MeshStandardMaterial({ color: 0xbe185d }),
    );
    tail.rotation.x = -0.65;
    tail.position.set(0, 1.25, -0.95);
    body.add(belly, head, earL, earR, tail);
  } else if (kind === 'snow_yeti') {
    // Huge Frost Yeti!
    const iceFur = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.58 });
    const crystal = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.55 });
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(1.1, 1.4, 8, 16), iceFur);
    torso.position.y = 1.9;
    torso.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.72, 14, 12), iceFur);
    head.position.set(0, 3.2, 0.35);
    const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.85, 8), crystal);
    hornL.position.set(-0.55, 3.7, 0.35);
    hornL.rotation.z = 0.35;
    const hornR = hornL.clone();
    hornR.position.x = 0.55;
    hornR.rotation.z = -0.35;
    const eye1 = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
    eye1.position.set(-0.26, 3.25, 0.98);
    const eye2 = eye1.clone();
    eye2.position.x = 0.26;
    body.add(torso, head, hornL, hornR, eye1, eye2);
  } else if (kind === 'desert_golem') {
    const sand = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.78 });
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.68),
      new THREE.MeshBasicMaterial({ color: 0xfef08a }),
    );
    core.position.y = 1.9;
    const chest = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15), sand);
    chest.position.y = 1.85;
    chest.castShadow = true;
    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.45, 1.9, 10), sand);
    armL.position.set(-1.35, 1.65, 0);
    const armR = armL.clone();
    armR.position.x = 1.35;
    body.add(chest, core, armL, armR);
  } else {
    // Gigantic South Gate ALPHA DRAGON BOSS!
    const scales = new THREE.MeshStandardMaterial({ color: 0x1e1326, roughness: 0.42, metalness: 0.45 });
    const glow = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(1.5, 2.5, 10, 18), scales);
    torso.position.y = 2.9;
    torso.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(1.0, 16, 14), scales);
    head.scale.set(1, 0.9, 1.35);
    head.position.set(0, 4.9, 0.85);
    for (const sx of [-0.7, 0.7]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.6, 8), glow);
      horn.position.set(sx, 5.7, 0.4);
      horn.rotation.z = sx < 0 ? 0.35 : -0.35;
      body.add(horn);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.25, 2.2), new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.45 }));
      wing.position.set(sx * 3.8, 3.8, -0.6);
      wing.rotation.z = sx < 0 ? 0.3 : -0.3;
      body.add(wing);
    }
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), glow);
    eyeL.position.set(-0.36, 5.0, 1.9);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.36;
    body.add(torso, head, eyeL, eyeR);
  }

  return { root, body };
}

import * as THREE from 'three';
import { PalRealmSound } from './audio';
import { createCharacterRig, createMonsterRig, type CharacterRig, type MonsterRig } from './models';
import { createRealmTextures, type RealmTextures } from './textures';
import {
  HALF_WORLD,
  ITEMS,
  LANDMARKS,
  RECIPES,
  loadPalStats,
  savePalStats,
  type BiomeId,
  type CompanionMode,
  type GamePhase,
  type HudSnapshot,
  type InventorySlot,
  type ItemId,
  type MinimapData,
  type MinimapEntity,
} from './types';
import { buildPalWorld, type Collider, type HarvestNode } from './world';

interface MonsterEntity {
  id: number;
  kind: 'meadow_puff' | 'cherry_fox' | 'snow_yeti' | 'desert_golem' | 'alpha_dragon';
  name: string;
  biome: BiomeId;
  x: number;
  z: number;
  yaw: number;
  hp: number;
  maxHp: number;
  damage: number;
  speed: number;
  alive: boolean;
  homeX: number;
  homeZ: number;
  attackCd: number;
  wanderTimer: number;
  respawnTimer: number;
  rig: MonsterRig;
}

interface NpcFighter {
  id: number;
  name: string;
  x: number;
  z: number;
  yaw: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  attackCd: number;
  walkPhase: number;
  wanderTimer: number;
  rig: CharacterRig;
}

interface Particle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
}

export class PalRealmEngine {
  private container: HTMLElement;
  private onHud: (s: HudSnapshot) => void;
  private onMap: (m: MinimapData) => void;

  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private tex: RealmTextures;
  private sound = new PalRealmSound();

  private colliders: Collider[] = [];
  private nodes: HarvestNode[] = [];
  private craftTablePos = { x: 8, z: -6 };
  private monsters: MonsterEntity[] = [];
  private npcs: NpcFighter[] = [];
  private particles: Particle[] = [];
  private pGeo = new THREE.BoxGeometry(0.24, 0.24, 0.24);

  // Player & Companion Naitik Patel
  private playerRig: CharacterRig;
  private naitikRig: CharacterRig;
  private naitikX = 3.2;
  private naitikZ = 2;
  private naitikYaw = 0;
  private naitikHp = 120;
  private naitikMaxHp = 120;
  private naitikAtkCd = 0;
  private naitikWalk = 0;
  private companionMode: CompanionMode = 'follow';

  private phase: GamePhase = 'lobby';
  private px = 0;
  private py = 0;
  private pz = 2;
  private vy = 0;
  private pYaw = 0;
  private camYaw = Math.PI;
  private camPitch = 0.26;
  private grounded = true;
  private walkPhase = 0;
  private swingTimer = 0;

  private hp = 120;
  private maxHp = 120;
  private level = 1;
  private xp = 0;
  private xpNext = 80;
  private monstersSlain = 0;
  private treesChopped = 0;
  private npcsDefeated = 0;
  private damageFlash = 0;
  private toastText: string | null = null;
  private toastTimer = 0;

  // Inventory (Hotbar 5 + Visual Backpack 20!)
  private hotbar: Array<InventorySlot | null> = new Array(5).fill(null);
  private backpack: Array<InventorySlot | null> = new Array(20).fill(null);
  private activeSlot = 0;
  private backpackOpen = false;
  private mapOpen = false;
  private craftingOpen = false;

  // Input
  private keys: Record<string, boolean> = {};
  private joyX = 0;
  private joyY = 0;
  private sprintHeld = false;
  private dragLook = false;
  private lastDragX = 0;
  private lastDragY = 0;
  private pointerLocked = false;

  private nextId = 1;
  private rafId = 0;
  private lastTime = 0;
  private elapsed = 0;
  private hudTimer = 0;
  private disposed = false;

  private onResizeB: () => void;
  private onKeyDownB: (e: KeyboardEvent) => void;
  private onKeyUpB: (e: KeyboardEvent) => void;
  private onMouseMoveB: (e: MouseEvent) => void;
  private onMouseDownB: (e: MouseEvent) => void;
  private onMouseUpB: () => void;
  private onLockB: () => void;
  private onCtxB: (e: MouseEvent) => void;

  constructor(
    container: HTMLElement,
    onHud: (s: HudSnapshot) => void,
    onMap: (m: MinimapData) => void,
  ) {
    this.container = container;
    this.onHud = onHud;
    this.onMap = onMap;

    const w = container.clientWidth || window.innerWidth;
    const h = Math.max(1, container.clientHeight || window.innerHeight);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    const gl = this.renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const renStr = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
    this.isSoftwareGl = /swiftshader|llvmpipe|software/i.test(renStr);

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isSoftwareGl ? 1 : 2));
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x74b9f0);
    this.scene.fog = new THREE.FogExp2(0xa5d1f2, 0.0042);

    this.camera = new THREE.PerspectiveCamera(64, w / h, 0.4, 420);

    const hemi = new THREE.HemisphereLight(0xfef9c3, 0x3b5249, 1.0);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff4d6, 2.05);
    sun.position.set(80, 120, 65);
    if (!this.isSoftwareGl) {
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      sun.shadow.camera.near = 15;
      sun.shadow.camera.far = 280;
      const d = 110;
      sun.shadow.camera.left = -d;
      sun.shadow.camera.right = d;
      sun.shadow.camera.top = d;
      sun.shadow.camera.bottom = -d;
    }
    this.scene.add(sun);

    this.tex = createRealmTextures();
    const built = buildPalWorld(this.scene, this.tex);
    this.colliders = built.colliders;
    this.nodes = built.nodes;
    this.craftTablePos = built.craftTablePos;

    // Player Adventurer Rig
    this.playerRig = createCharacterRig(0x059669, 0x1e293b);
    this.scene.add(this.playerRig.root);

    // Loyal Companion: Naitik Patel (नैतिक पटेल)
    this.naitikRig = createCharacterRig(0x2563eb, 0x0f172a, 'Naitik Patel', '#facc15', 0x271c15);
    this.naitikRig.root.position.set(this.naitikX, 0, this.naitikZ);
    this.scene.add(this.naitikRig.root);

    this.spawnMonsters();
    this.spawnNpcs();
    this.initStarterGear();

    this.onResizeB = () => this.handleResize();
    this.onKeyDownB = (e) => this.handleKeyDown(e);
    this.onKeyUpB = (e) => this.handleKeyUp(e);
    this.onMouseMoveB = (e) => this.handleMouseMove(e);
    this.onMouseDownB = (e) => this.handleMouseDown(e);
    this.onMouseUpB = () => {
      this.dragLook = false;
    };
    this.onLockB = () => {
      this.pointerLocked = document.pointerLockElement === this.renderer.domElement;
    };
    this.onCtxB = (e) => e.preventDefault();

    window.addEventListener('resize', this.onResizeB);
    window.addEventListener('keydown', this.onKeyDownB);
    window.addEventListener('keyup', this.onKeyUpB);
    window.addEventListener('mousemove', this.onMouseMoveB);
    this.renderer.domElement.addEventListener('mousedown', this.onMouseDownB);
    window.addEventListener('mouseup', this.onMouseUpB);
    document.addEventListener('pointerlockchange', this.onLockB);
    this.renderer.domElement.addEventListener('contextmenu', this.onCtxB);

    this.lastTime = performance.now();
    this.emitHud();
    this.tick();
  }

  private initStarterGear(): void {
    this.hotbar = [
      { id: 'wood_sword', count: 1 },
      { id: 'wood_axe', count: 1 },
      { id: 'wood_pickaxe', count: 1 },
      { id: 'berry', count: 6 },
      { id: 'potion', count: 2 },
    ];
    this.backpack = new Array(20).fill(null);
    this.backpack[0] = { id: 'wood', count: 6 };
    this.backpack[1] = { id: 'stone', count: 4 };
    this.backpack[2] = { id: 'iron_ore', count: 2 };
    this.activeSlot = 0;
    this.updateHeldProp();
  }

  private spawnMonsters(): void {
    const specs: Array<{
      kind: MonsterEntity['kind'];
      name: string;
      biome: BiomeId;
      x: number;
      z: number;
      hp: number;
      dmg: number;
      speed: number;
    }> = [
      // Meadow cute monsters
      { kind: 'meadow_puff', name: 'Meadow Puff', biome: 'meadow', x: 18, z: 16, hp: 55, dmg: 6, speed: 3.4 },
      { kind: 'meadow_puff', name: 'Meadow Puff', biome: 'meadow', x: -18, z: 18, hp: 55, dmg: 6, speed: 3.4 },
      { kind: 'meadow_puff', name: 'Meadow Puff', biome: 'meadow', x: 24, z: -18, hp: 55, dmg: 6, speed: 3.4 },
      // Cherry Blossom Biome (East Gate)
      { kind: 'cherry_fox', name: 'Sakura Fox', biome: 'cherry', x: 72, z: -16, hp: 90, dmg: 10, speed: 5.2 },
      { kind: 'cherry_fox', name: 'Sakura Fox', biome: 'cherry', x: 86, z: 18, hp: 90, dmg: 10, speed: 5.2 },
      { kind: 'cherry_fox', name: 'Sakura Fox', biome: 'cherry', x: 104, z: -6, hp: 100, dmg: 11, speed: 5.2 },
      { kind: 'cherry_fox', name: 'Sakura Fox', biome: 'cherry', x: 96, z: 32, hp: 95, dmg: 11, speed: 5.2 },
      // Snow Biome (North Gate) — Strong Frost Yetis!
      { kind: 'snow_yeti', name: 'Frost Yeti', biome: 'snow', x: -24, z: -78, hp: 165, dmg: 16, speed: 4.5 },
      { kind: 'snow_yeti', name: 'Frost Yeti', biome: 'snow', x: 26, z: -88, hp: 165, dmg: 16, speed: 4.5 },
      { kind: 'snow_yeti', name: 'Ice Alpha Yeti', biome: 'snow', x: 0, z: -108, hp: 230, dmg: 20, speed: 4.8 },
      // Desert Biome (West Gate) — Strong Dune Golems!
      { kind: 'desert_golem', name: 'Dune Golem', biome: 'desert', x: -74, z: -22, hp: 160, dmg: 15, speed: 4.0 },
      { kind: 'desert_golem', name: 'Dune Golem', biome: 'desert', x: -94, z: 22, hp: 160, dmg: 15, speed: 4.0 },
      { kind: 'desert_golem', name: 'Sand Titan', biome: 'desert', x: -108, z: 0, hp: 215, dmg: 19, speed: 4.3 },
      // South Gate Ruins — SUPER STRONG ALPHA DRAGON BOSS!
      { kind: 'alpha_dragon', name: 'Alpha Shadow Dragon', biome: 'ruins', x: 0, z: 96, hp: 420, dmg: 24, speed: 5.0 },
    ];

    for (const s of specs) {
      const rig = createMonsterRig(s.kind);
      rig.root.position.set(s.x, 0, s.z);
      this.scene.add(rig.root);
      this.monsters.push({
        id: this.nextId++,
        kind: s.kind,
        name: s.name,
        biome: s.biome,
        x: s.x,
        z: s.z,
        homeX: s.x,
        homeZ: s.z,
        yaw: 0,
        hp: s.hp,
        maxHp: s.hp,
        damage: s.dmg,
        speed: s.speed,
        alive: true,
        attackCd: 0,
        wanderTimer: Math.random() * 3,
        respawnTimer: 0,
        rig,
      });
    }
  }

  private spawnNpcs(): void {
    const spots = [
      { name: 'Gate Bandit', x: 30, z: 8, shirt: 0xb91c1c },
      { name: 'East Rogue', x: 54, z: -10, shirt: 0x991b1b },
      { name: 'South Raider', x: -12, z: 54, shirt: 0x7c2d12 },
      { name: 'Desert Nomad', x: -58, z: 12, shirt: 0xa16207 },
      { name: 'Snow Hunter', x: 14, z: -58, shirt: 0x475569 },
    ];
    for (const sp of spots) {
      const rig = createCharacterRig(sp.shirt, 0x1e293b, sp.name, '#f87171');
      rig.root.position.set(sp.x, 0, sp.z);
      this.scene.add(rig.root);
      this.npcs.push({
        id: this.nextId++,
        name: sp.name,
        x: sp.x,
        z: sp.z,
        yaw: 0,
        hp: 85,
        maxHp: 85,
        alive: true,
        attackCd: 0,
        walkPhase: 0,
        wanderTimer: 2,
        rig,
      });
    }
  }

  private updateHeldProp(): void {
    const slot = this.hotbar[this.activeSlot];
    const id = slot?.id;
    const isAxe = id === 'wood_axe' || id === 'iron_axe';
    const isPick = id === 'wood_pickaxe' || id === 'iron_pickaxe';
    const isSword = id === 'wood_sword' || id === 'iron_sword' || id === 'crystal_sword';
    this.playerRig.axeProp.visible = isAxe;
    this.playerRig.pickProp.visible = isPick;
    this.playerRig.swordProp.visible = isSword;
  }

  public addItem(id: ItemId, count: number): void {
    let rem = count;
    const pools = [this.hotbar, this.backpack];
    for (const arr of pools) {
      for (let i = 0; i < arr.length && rem > 0; i++) {
        if (arr[i]?.id === id) {
          arr[i]!.count += rem;
          rem = 0;
        }
      }
    }
    if (rem > 0) {
      for (const arr of pools) {
        for (let i = 0; i < arr.length && rem > 0; i++) {
          if (!arr[i]) {
            arr[i] = { id, count: rem };
            rem = 0;
          }
        }
      }
    }
    this.updateHeldProp();
  }

  public getItemCount(id: ItemId): number {
    let total = 0;
    for (const s of this.hotbar) if (s?.id === id) total += s.count;
    for (const s of this.backpack) if (s?.id === id) total += s.count;
    return total;
  }

  private removeItem(id: ItemId, count: number): void {
    let rem = count;
    for (const arr of [this.backpack, this.hotbar]) {
      for (let i = 0; i < arr.length && rem > 0; i++) {
        const s = arr[i];
        if (s && s.id === id) {
          if (s.count <= rem) {
            rem -= s.count;
            arr[i] = null;
          } else {
            s.count -= rem;
            rem = 0;
          }
        }
      }
    }
    this.updateHeldProp();
  }

  public craftRecipe(recipeId: string): void {
    const r = RECIPES.find((x) => x.id === recipeId);
    if (!r) return;
    for (const ing of r.in) {
      if (this.getItemCount(ing.id) < ing.count) {
        this.showToast(`${ITEMS[ing.id].hindi} कम है!`);
        return;
      }
    }
    for (const ing of r.in) this.removeItem(ing.id, ing.count);
    this.addItem(r.out, r.outCount);
    this.sound.playCraft();
    this.showToast(`Crafted ${r.outCount}× ${ITEMS[r.out].name}!`);
    this.emitHud();
  }

  public swapBackpackToActiveHotbar(bpIdx: number): void {
    const tmp = this.hotbar[this.activeSlot];
    this.hotbar[this.activeSlot] = this.backpack[bpIdx];
    this.backpack[bpIdx] = tmp;
    this.updateHeldProp();
    this.sound.playPickup();
    this.emitHud();
  }

  public selectHotbar(idx: number): void {
    this.activeSlot = (idx + 5) % 5;
    this.updateHeldProp();
    this.emitHud();
  }

  public useActiveItem(): void {
    const slot = this.hotbar[this.activeSlot];
    if (!slot) return;
    const def = ITEMS[slot.id];
    if (def.heal) {
      this.hp = Math.min(this.maxHp, this.hp + def.heal);
      this.removeItem(slot.id, 1);
      this.sound.playPickup();
      this.showToast(`+${def.heal} HP (${def.name})`);
      this.emitHud();
    } else if (slot.id === 'crafting_table') {
      this.setCraftingOpen(true);
    }
  }

  public startGame(): void {
    this.sound.unlock();
    this.phase = 'playing';
    this.px = 0;
    this.pz = 2;
    this.py = 0;
    this.vy = 0;
    this.naitikX = 3.2;
    this.naitikZ = 2;
    this.hp = 120;
    this.maxHp = 120;
    this.level = 1;
    this.xp = 0;
    this.monstersSlain = 0;
    this.treesChopped = 0;
    this.npcsDefeated = 0;
    this.backpackOpen = false;
    this.mapOpen = false;
    this.craftingOpen = false;
    this.initStarterGear();
    this.showToast('साथी Naitik Patel तैयार है! East/South Gate से नए बायोम एक्सप्लोर करें!');
    this.requestLockSafe();
    this.emitHud();
  }

  public togglePause(): void {
    if (this.phase === 'playing') {
      this.phase = 'paused';
      if (document.pointerLockElement) document.exitPointerLock();
    } else if (this.phase === 'paused') {
      this.phase = 'playing';
      this.requestLockSafe();
    }
    this.emitHud();
  }

  public setMuted(m: boolean): void {
    this.sound.muted = m;
    this.emitHud();
  }

  public setBackpackOpen(open: boolean): void {
    this.backpackOpen = open;
    if (open) {
      this.mapOpen = false;
      this.craftingOpen = false;
      if (document.pointerLockElement) document.exitPointerLock();
    } else if (this.phase === 'playing') this.requestLockSafe();
    this.emitHud();
  }

  public setMapOpen(open: boolean): void {
    this.mapOpen = open;
    if (open) {
      this.backpackOpen = false;
      this.craftingOpen = false;
      if (document.pointerLockElement) document.exitPointerLock();
    } else if (this.phase === 'playing') this.requestLockSafe();
    this.emitHud();
  }

  public setCraftingOpen(open: boolean): void {
    this.craftingOpen = open;
    if (open) {
      this.backpackOpen = false;
      this.mapOpen = false;
      if (document.pointerLockElement) document.exitPointerLock();
    } else if (this.phase === 'playing') this.requestLockSafe();
    this.emitHud();
  }

  public cycleCompanionMode(): void {
    const order: CompanionMode[] = ['follow', 'attack', 'stay'];
    const next = order[(order.indexOf(this.companionMode) + 1) % order.length];
    this.companionMode = next;
    this.showToast(`Naitik Patel: ${next.toUpperCase()} mode`);
    this.emitHud();
  }

  public teleportLandmark(id: string): void {
    const lm = LANDMARKS.find((l) => l.id === id);
    if (!lm) return;
    this.px = lm.x;
    this.pz = lm.id === 'town_hall' ? 2 : lm.z;
    this.naitikX = this.px + 2.8;
    this.naitikZ = this.pz + 1.5;
    this.mapOpen = false;
    this.showToast(`${lm.name} (${lm.hindi})`);
    this.emitHud();
  }

  public setJoystick(x: number, y: number): void {
    this.joyX = THREE.MathUtils.clamp(x, -1, 1);
    this.joyY = THREE.MathUtils.clamp(y, -1, 1);
  }

  public addLookDelta(dx: number, dy: number): void {
    if (this.phase !== 'playing' || this.backpackOpen || this.mapOpen || this.craftingOpen) return;
    this.camYaw -= dx * 0.0052;
    this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.004, -0.25, 1.1);
  }

  public setSprintHeld(held: boolean): void {
    this.sprintHeld = held;
  }

  public triggerJump(): void {
    if (this.phase !== 'playing' || !this.grounded) return;
    this.vy = 9.5;
    this.grounded = false;
  }

  private gainXp(amount: number): void {
    this.xp += amount;
    if (this.xp >= this.xpNext) {
      this.xp -= this.xpNext;
      this.level++;
      this.xpNext = Math.round(this.xpNext * 1.4);
      this.maxHp += 20;
      this.hp = this.maxHp;
      this.sound.playVictory();
      this.showToast(`Level Up! Lv.${this.level} (+20 Max HP)`);
    }
  }

  private showToast(msg: string): void {
    this.toastText = msg;
    this.toastTimer = 2.6;
  }

  private spawnBurst(x: number, y: number, z: number, colorHex: number, count = 7): void {
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(this.pGeo, mat);
      m.position.set(x, y, z);
      this.scene.add(m);
      this.particles.push({
        mesh: m,
        vel: new THREE.Vector3((Math.random() - 0.5) * 6, 2 + Math.random() * 5, (Math.random() - 0.5) * 6),
        life: 0.45,
      });
    }
  }

  public triggerAttackOrHarvest(): void {
    if (this.phase !== 'playing' || this.backpackOpen || this.mapOpen || this.craftingOpen) return;
    this.sound.unlock();
    this.swingTimer = 0.25;

    const held = this.hotbar[this.activeSlot];
    const def = held ? ITEMS[held.id] : null;
    if (def?.heal) {
      this.useActiveItem();
      return;
    }

    const dmg = def?.damage ?? 14;
    const chop = (def?.chopPower ?? 1) * 20;
    const mine = (def?.minePower ?? 1) * 20;

    // 1. Check nearby Monster
    let bestMon: MonsterEntity | null = null;
    let bestD = 5.4;
    for (const m of this.monsters) {
      if (!m.alive) continue;
      const d = Math.hypot(m.x - this.px, m.z - this.pz);
      if (d < bestD + (m.kind === 'alpha_dragon' ? 2.6 : 0)) {
        bestD = d;
        bestMon = m;
      }
    }
    if (bestMon) {
      this.pYaw = Math.atan2(bestMon.x - this.px, bestMon.z - this.pz);
      bestMon.hp -= dmg;
      this.sound.playHit(bestMon.kind === 'alpha_dragon');
      this.spawnBurst(bestMon.x, 1.8, bestMon.z, 0xef4444, 8);
      if (bestMon.hp <= 0) {
        bestMon.alive = false;
        bestMon.rig.root.visible = false;
        bestMon.respawnTimer = bestMon.kind === 'alpha_dragon' ? 999 : 25;
        this.monstersSlain++;
        this.addItem('monster_core', bestMon.kind === 'alpha_dragon' ? 4 : 1);
        if (bestMon.kind === 'snow_yeti') this.addItem('snow_crystal', 2);
        else if (bestMon.kind === 'desert_golem') this.addItem('desert_gem', 2);
        else if (bestMon.kind === 'cherry_fox') this.addItem('cherry_petal', 2);
        else if (bestMon.kind === 'meadow_puff') this.addItem('berry', 2);
        this.gainXp(bestMon.kind === 'alpha_dragon' ? 140 : 32);
        if (bestMon.kind === 'alpha_dragon') {
          this.addItem('alpha_trophy', 1);
          this.sound.playVictory();
          const st = loadPalStats();
          st.bossDefeated = true;
          st.bestSlain = Math.max(st.bestSlain, this.monstersSlain);
          st.bestLevel = Math.max(st.bestLevel, this.level);
          savePalStats(st);
          this.phase = 'victory';
        } else {
          this.sound.playPickup();
          this.showToast(`${bestMon.name} Defeated! Loot Collected`);
        }
      }
      this.emitHud();
      return;
    }

    // 2. Check nearby hostile NPC
    for (const n of this.npcs) {
      if (!n.alive) continue;
      if (Math.hypot(n.x - this.px, n.z - this.pz) < 4.5) {
        this.pYaw = Math.atan2(n.x - this.px, n.z - this.pz);
        n.hp -= dmg;
        this.sound.playHit(false);
        this.spawnBurst(n.x, 1.4, n.z, 0xdc2626, 6);
        if (n.hp <= 0) {
          n.alive = false;
          n.rig.root.visible = false;
          this.npcsDefeated++;
          this.addItem('iron_ore', 2);
          this.addItem('potion', 1);
          this.gainXp(28);
          this.sound.playPickup();
          this.showToast(`${n.name} Defeated! +2 Iron, +1 Potion`);
        }
        this.emitHud();
        return;
      }
    }

    // 3. Check nearby Tree / Ore Harvest Node
    for (const node of this.nodes) {
      if (!node.alive) continue;
      if (Math.hypot(node.x - this.px, node.z - this.pz) < 4.8) {
        this.pYaw = Math.atan2(node.x - this.px, node.z - this.pz);
        if (node.kind === 'tree') {
          node.hp -= chop;
          this.sound.playChop();
          this.spawnBurst(node.x, 1.5, node.z, node.biome === 'cherry' ? 0xf9a8d4 : 0x8b5a2b, 6);
          if (node.hp <= 0) {
            node.alive = false;
            node.mesh.visible = false;
            node.respawnTimer = 28;
            this.treesChopped++;
            this.addItem('wood', 3);
            if (node.biome === 'cherry') this.addItem('cherry_petal', 2);
            else this.addItem('berry', 1);
            this.gainXp(12);
            this.showToast(node.biome === 'cherry' ? '+3 Wood, +2 Cherry Blossom!' : '+3 Oak Wood, +1 Berry');
          }
        } else {
          node.hp -= mine;
          this.sound.playMine();
          this.spawnBurst(node.x, 1.1, node.z, 0x38bdf8, 6);
          if (node.hp <= 0) {
            node.alive = false;
            node.mesh.visible = false;
            node.respawnTimer = 30;
            this.addItem('stone', 2);
            this.addItem('iron_ore', 2);
            if (node.biome === 'snow') this.addItem('snow_crystal', 1);
            if (node.biome === 'desert') this.addItem('desert_gem', 1);
            this.gainXp(16);
            this.showToast(
              node.biome === 'snow'
                ? '+2 Stone, +2 Iron, +1 Frost Crystal!'
                : node.biome === 'desert'
                  ? '+2 Stone, +2 Iron, +1 Desert Amber!'
                  : '+2 Stone, +2 Iron Ore!',
            );
          }
        }
        this.emitHud();
        return;
      }
    }

    this.sound.playSwing(def?.chopPower ? 'axe' : def?.minePower ? 'pick' : 'sword');
  }

  private getCurrentBiome(): { id: BiomeId; name: string; hindi: string } {
    if (this.pz < -44) return { id: 'snow', name: 'Snow Biome', hindi: 'स्नो बायोम' };
    if (this.px < -44) return { id: 'desert', name: 'Desert Biome', hindi: 'डेजर्ट बायोम' };
    if (this.px > 42) return { id: 'cherry', name: 'Cherry Biome', hindi: 'चेरी ब्लॉसम बायोम' };
    if (this.pz > 44) return { id: 'ruins', name: 'Alpha Ruins', hindi: 'साउथ गेट · डेंजर बॉस ज़ोन' };
    return { id: 'meadow', name: 'Town Hall Meadow', hindi: 'टाउन हॉल वैली' };
  }

  private updateSimulation(dt: number): void {
    let fwd = 0;
    let strafe = 0;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) fwd += 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) fwd -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) strafe += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) strafe -= 1;
    if (Math.abs(this.joyX) > 0.08 || Math.abs(this.joyY) > 0.08) {
      strafe += this.joyX;
      fwd += this.joyY;
    }

    const sprint = this.sprintHeld || this.keys['ShiftLeft'] || this.keys['ShiftRight'];
    const speed = sprint ? 14 : 8.5;

    const camFwdX = -Math.sin(this.camYaw);
    const camFwdZ = -Math.cos(this.camYaw);
    const camRightX = Math.cos(this.camYaw);
    const camRightZ = -Math.sin(this.camYaw);

    let mx = camFwdX * fwd + camRightX * strafe;
    let mz = camFwdZ * fwd + camRightZ * strafe;
    const len = Math.hypot(mx, mz);
    if (len > 0.01) {
      mx /= len;
      mz /= len;
      let nx = THREE.MathUtils.clamp(this.px + mx * speed * dt, -HALF_WORLD + 8, HALF_WORLD - 8);
      let nz = THREE.MathUtils.clamp(this.pz + mz * speed * dt, -HALF_WORLD + 8, HALF_WORLD - 8);
      for (const c of this.colliders) {
        if (nx > c.minX - 0.6 && nx < c.maxX + 0.6 && nz > c.minZ - 0.6 && nz < c.maxZ + 0.6) {
          nx = this.px;
          nz = this.pz;
        }
      }
      this.px = nx;
      this.pz = nz;
      this.pYaw = Math.atan2(mx, mz);
      this.walkPhase += dt * (sprint ? 14 : 9.5);
      this.playerRig.leftLeg.rotation.x = Math.sin(this.walkPhase) * 0.6;
      this.playerRig.rightLeg.rotation.x = -Math.sin(this.walkPhase) * 0.6;
      this.playerRig.leftArm.rotation.x = -Math.sin(this.walkPhase) * 0.5;
    } else {
      this.playerRig.leftLeg.rotation.x *= 0.8;
      this.playerRig.rightLeg.rotation.x *= 0.8;
    }

    if (this.swingTimer > 0) {
      this.swingTimer -= dt;
      this.playerRig.rightArm.rotation.x = -1.6 + Math.sin(this.swingTimer * 24) * 0.8;
    } else {
      this.playerRig.rightArm.rotation.x *= 0.82;
    }

    if (!this.grounded) {
      this.vy -= 24 * dt;
      this.py += this.vy * dt;
      if (this.py <= 0) {
        this.py = 0;
        this.vy = 0;
        this.grounded = true;
      }
    }

    this.playerRig.root.position.set(this.px, this.py, this.pz);
    this.playerRig.root.rotation.y = this.pYaw;

    // 3rd-person Free Fire style follow camera!
    const camDist = 7.4;
    const cx = this.px + Math.sin(this.camYaw) * Math.cos(this.camPitch) * camDist;
    const cz = this.pz + Math.cos(this.camYaw) * Math.cos(this.camPitch) * camDist;
    const cy = Math.max(1.8, this.py + 2.5 + Math.sin(this.camPitch) * camDist);
    this.camera.position.lerp(new THREE.Vector3(cx, cy, cz), Math.min(1, dt * 12));
    this.camera.lookAt(this.px, this.py + 1.55, this.pz);

    // Subtle sky color shift based on biome!
    const b = this.getCurrentBiome().id;
    const skyCol =
      b === 'snow' ? 0xdbeafe : b === 'desert' ? 0xfde68a : b === 'cherry' ? 0xfbcfe8 : b === 'ruins' ? 0x3f2e3e : 0x74b9f0;
    (this.scene.background as THREE.Color).lerp(new THREE.Color(skyCol), dt * 1.4);
    (this.scene.fog as THREE.FogExp2).color.lerp(new THREE.Color(skyCol), dt * 1.4);

    // === COMPANION AI: NAITIK PATEL (नैतिक पटेल) ===
    if (this.naitikAtkCd > 0) this.naitikAtkCd -= dt;
    let targetEnemy: { x: number; z: number; hit: () => void } | null = null;
    if (this.companionMode !== 'stay') {
      const scanR = this.companionMode === 'attack' ? 32 : 16;
      for (const m of this.monsters) {
        if (!m.alive) continue;
        if (Math.hypot(m.x - this.px, m.z - this.pz) < scanR) {
          targetEnemy = {
            x: m.x,
            z: m.z,
            hit: () => {
              m.hp -= 16;
              this.spawnBurst(m.x, 1.5, m.z, 0x38bdf8, 5);
              if (m.hp <= 0) {
                m.alive = false;
                m.rig.root.visible = false;
                this.monstersSlain++;
                this.addItem('monster_core', 1);
                this.gainXp(25);
                this.showToast(`Naitik Patel defeated ${m.name}!`);
              }
            },
          };
          break;
        }
      }
    }

    if (targetEnemy) {
      const d = Math.hypot(targetEnemy.x - this.naitikX, targetEnemy.z - this.naitikZ);
      const ang = Math.atan2(targetEnemy.x - this.naitikX, targetEnemy.z - this.naitikZ);
      this.naitikYaw = ang;
      if (d > 2.6) {
        this.naitikX += Math.sin(ang) * 7.8 * dt;
        this.naitikZ += Math.cos(ang) * 7.8 * dt;
        this.naitikWalk += dt * 11;
      } else if (this.naitikAtkCd <= 0) {
        this.naitikAtkCd = 0.9;
        targetEnemy.hit();
        this.naitikRig.rightArm.rotation.x = -1.7;
      }
    } else if (this.companionMode === 'follow') {
      const goalX = this.px + 2.8;
      const goalZ = this.pz + 1.4;
      const d = Math.hypot(goalX - this.naitikX, goalZ - this.naitikZ);
      if (d > 2.2) {
        const ang = Math.atan2(goalX - this.naitikX, goalZ - this.naitikZ);
        this.naitikYaw = ang;
        this.naitikX += Math.sin(ang) * Math.min(10, d * 2.5) * dt;
        this.naitikZ += Math.cos(ang) * Math.min(10, d * 2.5) * dt;
        this.naitikWalk += dt * 9;
      }
    }
    this.naitikRig.leftLeg.rotation.x = Math.sin(this.naitikWalk) * 0.48;
    this.naitikRig.rightLeg.rotation.x = -Math.sin(this.naitikWalk) * 0.48;
    this.naitikRig.rightArm.rotation.x *= 0.85;
    this.naitikRig.root.position.set(this.naitikX, 0, this.naitikZ);
    this.naitikRig.root.rotation.y = this.naitikYaw;

    // === MONSTERS AI ===
    for (const m of this.monsters) {
      if (!m.alive) {
        if (m.respawnTimer < 500) {
          m.respawnTimer -= dt;
          if (m.respawnTimer <= 0) {
            m.alive = true;
            m.hp = m.maxHp;
            m.x = m.homeX;
            m.z = m.homeZ;
            m.rig.root.visible = true;
          }
        }
        continue;
      }
      const d = Math.hypot(this.px - m.x, this.pz - m.z);
      if (d < 22) {
        const ang = Math.atan2(this.px - m.x, this.pz - m.z);
        m.yaw = ang;
        const stopD = m.kind === 'alpha_dragon' ? 4.2 : 2.3;
        if (d > stopD) {
          m.x += Math.sin(ang) * m.speed * dt;
          m.z += Math.cos(ang) * m.speed * dt;
        } else {
          m.attackCd -= dt;
          if (m.attackCd <= 0) {
            m.attackCd = 1.35;
            this.hp -= m.damage;
            this.damageFlash = 0.65;
            this.sound.playHit(true);
            if (this.hp <= 0) {
              this.hp = 0;
              this.phase = 'gameover';
              if (document.pointerLockElement) document.exitPointerLock();
            }
          }
        }
      } else {
        m.wanderTimer -= dt;
        if (m.wanderTimer <= 0) {
          m.wanderTimer = 2 + Math.random() * 4;
          m.yaw += (Math.random() - 0.5) * 2;
        }
        m.x += Math.sin(m.yaw) * 1.4 * dt;
        m.z += Math.cos(m.yaw) * 1.4 * dt;
      }
      m.rig.body.position.y = Math.sin(this.elapsed * 3.5 + m.id) * 0.14;
      m.rig.root.position.set(m.x, 0, m.z);
      m.rig.root.rotation.y = m.yaw;
    }

    // === HOSTILE NPCS ===
    for (const n of this.npcs) {
      if (!n.alive) continue;
      const d = Math.hypot(this.px - n.x, this.pz - n.z);
      if (d < 15) {
        const ang = Math.atan2(this.px - n.x, this.pz - n.z);
        n.yaw = ang;
        if (d > 2.4) {
          n.x += Math.sin(ang) * 4.5 * dt;
          n.z += Math.cos(ang) * 4.5 * dt;
          n.walkPhase += dt * 8;
        } else {
          n.attackCd -= dt;
          if (n.attackCd <= 0) {
            n.attackCd = 1.4;
            this.hp -= 8;
            this.damageFlash = 0.5;
            if (this.hp <= 0) {
              this.hp = 0;
              this.phase = 'gameover';
            }
          }
        }
      }
      n.rig.leftLeg.rotation.x = Math.sin(n.walkPhase) * 0.4;
      n.rig.rightLeg.rotation.x = -Math.sin(n.walkPhase) * 0.4;
      n.rig.root.position.set(n.x, 0, n.z);
      n.rig.root.rotation.y = n.yaw;
    }

    // Respawn trees & ores
    for (const nd of this.nodes) {
      if (!nd.alive) {
        nd.respawnTimer -= dt;
        if (nd.respawnTimer <= 0) {
          nd.alive = true;
          nd.hp = nd.maxHp;
          nd.mesh.visible = true;
        }
      }
    }

    // Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.particles.splice(i, 1);
      } else {
        p.vel.y -= 14 * dt;
        p.mesh.position.addScaledVector(p.vel, dt);
        p.mesh.scale.multiplyScalar(0.92);
      }
    }

    if (this.damageFlash > 0) this.damageFlash = Math.max(0, this.damageFlash - dt * 2.2);
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.toastText = null;
    }
  }

  private emitHud(): void {
    const bio = this.getCurrentBiome();
    const nearCraft = Math.hypot(this.px - this.craftTablePos.x, this.pz - this.craftTablePos.z) < 5.5;
    const boss = this.monsters.find((m) => m.kind === 'alpha_dragon' && m.alive);
    const bossNear = boss && Math.hypot(this.px - boss.x, this.pz - boss.z) < 42;

    let targetName: string | null = null;
    let targetHpPct = 100;
    for (const m of this.monsters) {
      if (m.alive && Math.hypot(m.x - this.px, m.z - this.pz) < 6.5) {
        targetName = m.name;
        targetHpPct = (m.hp / m.maxHp) * 100;
        break;
      }
    }
    if (!targetName) {
      for (const nd of this.nodes) {
        if (nd.alive && Math.hypot(nd.x - this.px, nd.z - this.pz) < 5) {
          targetName = nd.kind === 'tree' ? `${nd.biome.toUpperCase()} Tree` : `${nd.biome.toUpperCase()} Ore`;
          targetHpPct = (nd.hp / nd.maxHp) * 100;
          break;
        }
      }
    }

    this.onHud({
      phase: this.phase,
      hp: Math.round(this.hp),
      maxHp: this.maxHp,
      level: this.level,
      xp: this.xp,
      xpNext: this.xpNext,
      biome: bio.id,
      biomeName: bio.name,
      biomeHindi: bio.hindi,
      companionName: 'Naitik Patel',
      companionHp: this.naitikHp,
      companionMaxHp: this.naitikMaxHp,
      companionMode: this.companionMode,
      hotbar: this.hotbar.map((s) => (s ? { ...s } : null)),
      activeSlot: this.activeSlot,
      backpack: this.backpack.map((s) => (s ? { ...s } : null)),
      backpackOpen: this.backpackOpen,
      mapOpen: this.mapOpen,
      craftingOpen: this.craftingOpen,
      nearCraftTable: nearCraft,
      targetName,
      targetHpPct,
      bossName: bossNear ? boss!.name : null,
      bossHp: bossNear ? Math.max(0, Math.round(boss!.hp)) : 0,
      bossMaxHp: boss ? boss.maxHp : 420,
      monstersSlain: this.monstersSlain,
      treesChopped: this.treesChopped,
      npcsDefeated: this.npcsDefeated,
      damageFlash: this.damageFlash,
      toastText: this.toastText,
      muted: this.sound.muted,
      px: Math.round(this.px),
      pz: Math.round(this.pz),
    });

    const entities: MinimapEntity[] = [];
    entities.push({ x: this.naitikX, z: this.naitikZ, kind: 'companion' });
    for (const m of this.monsters) {
      if (m.alive) entities.push({ x: m.x, z: m.z, kind: m.kind === 'alpha_dragon' ? 'boss' : 'monster' });
    }
    for (const n of this.npcs) {
      if (n.alive) entities.push({ x: n.x, z: n.z, kind: 'npc' });
    }
    this.onMap({ px: this.px, pz: this.pz, yaw: this.camYaw + Math.PI, entities });
  }

  private handleResize(): void {
    const w = this.container.clientWidth || window.innerWidth;
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.emitHud();
  }

  private handleKeyDown(e: KeyboardEvent): void {
    this.keys[e.code] = true;
    if (e.code === 'KeyB' || e.code === 'KeyE' || e.code === 'Tab') {
      if (this.phase === 'playing') {
        e.preventDefault();
        this.setBackpackOpen(!this.backpackOpen);
      }
      return;
    }
    if (e.code === 'KeyC' && this.phase === 'playing') {
      this.setCraftingOpen(!this.craftingOpen);
      return;
    }
    if (e.code === 'KeyM' && this.phase === 'playing') {
      this.setMapOpen(!this.mapOpen);
      return;
    }
    if (e.code === 'Escape') {
      if (this.backpackOpen) this.setBackpackOpen(false);
      else if (this.craftingOpen) this.setCraftingOpen(false);
      else if (this.mapOpen) this.setMapOpen(false);
      else if (this.phase === 'playing' || this.phase === 'paused') this.togglePause();
      return;
    }
    if (this.phase !== 'playing' || this.backpackOpen || this.mapOpen || this.craftingOpen) return;

    if (e.code === 'Space') {
      e.preventDefault();
      this.triggerJump();
    } else if (e.code === 'KeyF') {
      this.triggerAttackOrHarvest();
    } else if (e.code === 'KeyQ') {
      this.cycleCompanionMode();
    } else if (e.code.startsWith('Digit')) {
      const n = parseInt(e.code.replace('Digit', ''), 10);
      if (n >= 1 && n <= 5) this.selectHotbar(n - 1);
    }
  }

  private handleKeyUp(e: KeyboardEvent): void {
    this.keys[e.code] = false;
  }

  private handleMouseMove(e: MouseEvent): void {
    if (this.phase !== 'playing' || this.backpackOpen || this.mapOpen || this.craftingOpen) return;
    if (this.pointerLocked) {
      this.camYaw -= e.movementX * 0.0028;
      this.camPitch = THREE.MathUtils.clamp(this.camPitch + e.movementY * 0.0024, -0.25, 1.1);
    } else if (this.dragLook) {
      this.addLookDelta((e.clientX - this.lastDragX) * 0.9, (e.clientY - this.lastDragY) * 0.9);
      this.lastDragX = e.clientX;
      this.lastDragY = e.clientY;
    }
  }

  private handleMouseDown(e: MouseEvent): void {
    if (this.phase !== 'playing' || this.backpackOpen || this.mapOpen || this.craftingOpen) return;
    this.sound.unlock();
    if (e.button === 0) {
      this.triggerAttackOrHarvest();
      if (!this.pointerLocked) {
        this.dragLook = true;
        this.lastDragX = e.clientX;
        this.lastDragY = e.clientY;
        this.requestLockSafe();
      }
    }
  }

  private requestLockSafe(): void {
    if ('ontouchstart' in window && window.innerWidth < 960) return;
    try {
      const p = this.renderer.domElement.requestPointerLock?.() as unknown as Promise<void> | undefined;
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch {
      // drag look works seamlessly
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (st === gl.UNSIGNALED) this.rafId = window.setTimeout(poll, 5);
      else {
        if (sync) gl.deleteSync(sync);
        this.rafId = window.setTimeout(cb, 80);
      }
    };
    this.rafId = window.setTimeout(poll, 5);
  }

  private tick = (): void => {
    if (this.disposed) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.elapsed += dt;

    if (this.phase === 'lobby') {
      const oa = this.elapsed * 0.16;
      this.camera.position.set(Math.sin(oa) * 64, 24, Math.cos(oa) * 64 - 8);
      this.camera.lookAt(0, 6, -8);
    } else if (this.phase === 'playing') {
      this.updateSimulation(dt);
    }

    this.hudTimer += dt;
    if (this.hudTimer >= 0.08) {
      this.hudTimer = 0;
      this.emitHud();
    }

    this.renderer.render(this.scene, this.camera);
    if (this.isSoftwareGl) this.afterDraw(this.tick);
    else this.rafId = requestAnimationFrame(this.tick);
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    clearTimeout(this.rafId);
    window.removeEventListener('resize', this.onResizeB);
    window.removeEventListener('keydown', this.onKeyDownB);
    window.removeEventListener('keyup', this.onKeyUpB);
    window.removeEventListener('mousemove', this.onMouseMoveB);
    this.renderer.domElement.removeEventListener('mousedown', this.onMouseDownB);
    window.removeEventListener('mouseup', this.onMouseUpB);
    document.removeEventListener('pointerlockchange', this.onLockB);
    this.renderer.domElement.removeEventListener('contextmenu', this.onCtxB);

    this.tex.dispose();
    this.sound.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

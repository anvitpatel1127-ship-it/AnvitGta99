import * as THREE from 'three';

function mk(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function fin(c: HTMLCanvasElement, rx = 1, ry = 1): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  return t;
}

export interface RealmTextures {
  meadow: THREE.CanvasTexture;
  snow: THREE.CanvasTexture;
  desert: THREE.CanvasTexture;
  cherry: THREE.CanvasTexture;
  ruins: THREE.CanvasTexture;
  cobble: THREE.CanvasTexture;
  stoneWall: THREE.CanvasTexture;
  dispose: () => void;
}

export function createRealmTextures(): RealmTextures {
  // Meadow lush grass
  const [mc, mctx] = mk(256, 256);
  mctx.fillStyle = '#4f9c45';
  mctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    mctx.fillStyle = Math.random() > 0.55 ? '#64b851' : '#3d8237';
    mctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  const meadow = fin(mc, 12, 12);

  // Snow biome frost ground
  const [sc, sctx] = mk(256, 256);
  sctx.fillStyle = '#e6f2fa';
  sctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2000; i++) {
    sctx.fillStyle = Math.random() > 0.5 ? '#ffffff' : '#c5e2f5';
    sctx.fillRect(Math.random() * 256, Math.random() * 256, 4, 4);
  }
  const snow = fin(sc, 10, 10);

  // Desert golden dunes
  const [dc, dctx] = mk(256, 256);
  dctx.fillStyle = '#e3b964';
  dctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) {
    dctx.fillStyle = 'rgba(255,240,195,0.22)';
    dctx.fillRect(0, y, 256, 5);
  }
  for (let i = 0; i < 2200; i++) {
    dctx.fillStyle = Math.random() > 0.5 ? '#f0ca7d' : '#c89b44';
    dctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  const desert = fin(dc, 10, 10);

  // Cherry Blossom meadow with pink petals
  const [cc, cctx] = mk(256, 256);
  cctx.fillStyle = '#6ea858';
  cctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    cctx.fillStyle = Math.random() > 0.35 ? '#f9a8d4' : '#fbcfe8';
    cctx.fillRect(Math.random() * 256, Math.random() * 256, 3 + Math.random() * 3, 2 + Math.random() * 2);
  }
  const cherry = fin(cc, 10, 10);

  // Volcanic Ruins Boss Zone
  const [rc, rctx] = mk(256, 256);
  rctx.fillStyle = '#362d36';
  rctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    const k = Math.random();
    rctx.fillStyle = k > 0.9 ? '#ea580c' : k > 0.45 ? '#4c3b4c' : '#261e26';
    rctx.fillRect(Math.random() * 256, Math.random() * 256, 4, 4);
  }
  const ruins = fin(rc, 10, 10);

  // Cobble Path
  const [pc, pctx] = mk(256, 256);
  pctx.fillStyle = '#9ca3af';
  pctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 32) {
      pctx.fillStyle = Math.random() > 0.5 ? '#b4bcc6' : '#858d99';
      pctx.fillRect(x + 2, y + 2, 28, 28);
    }
  }
  const cobble = fin(pc, 4, 16);

  // Town Hall Stone Brick Wall
  const [wc, wctx] = mk(256, 256);
  wctx.fillStyle = '#c8c2b4';
  wctx.fillRect(0, 0, 256, 256);
  wctx.strokeStyle = '#78716c';
  wctx.lineWidth = 3;
  for (let y = 0; y < 256; y += 32) {
    const off = (y / 32) % 2 === 0 ? 0 : 32;
    for (let x = -32; x < 256; x += 64) {
      wctx.strokeRect(x + off, y, 64, 32);
    }
  }
  const stoneWall = fin(wc, 2, 1);

  return {
    meadow,
    snow,
    desert,
    cherry,
    ruins,
    cobble,
    stoneWall,
    dispose: () => {
      meadow.dispose();
      snow.dispose();
      desert.dispose();
      cherry.dispose();
      ruins.dispose();
      cobble.dispose();
      stoneWall.dispose();
    },
  };
}

export function createGateSign(title: string, sub: string, bg: string, accent: string): THREE.CanvasTexture {
  const [c, ctx] = mk(512, 144);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 144);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 500, 132);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 46px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 54);
  ctx.fillStyle = accent;
  ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(sub, 256, 102);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

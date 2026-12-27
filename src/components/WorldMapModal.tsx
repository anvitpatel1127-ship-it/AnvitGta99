import { Compass, MapPin, X } from 'lucide-react';
import { useEffect, useRef, type MutableRefObject } from 'react';
import { HALF_WORLD, LANDMARKS, WORLD_SIZE, type MinimapData } from '../game/types';

function drawPalMap(canvas: HTMLCanvasElement, data: MinimapData, detailed: boolean) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const toX = (wx: number) => ((wx + HALF_WORLD) / WORLD_SIZE) * w;
  const toY = (wz: number) => ((wz + HALF_WORLD) / WORLD_SIZE) * h;

  ctx.fillStyle = '#3b7d39';
  ctx.fillRect(0, 0, w, h);

  const zone = (x: number, z: number, ww: number, dd: number, col: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(toX(x - ww / 2), toY(z - dd / 2), (ww / WORLD_SIZE) * w, (dd / WORLD_SIZE) * h);
  };
  zone(0, -92, 180, 96, '#dceef9'); // Snow
  zone(-92, 0, 96, 180, '#d9b15f'); // Desert
  zone(92, 0, 96, 180, '#f29bc5'); // Cherry
  zone(0, 92, 180, 96, '#3b2d3c'); // Ruins
  zone(0, 0, 88, 88, '#4f9c45'); // Meadow

  // Roads
  ctx.fillStyle = '#9ca3af';
  ctx.fillRect(toX(-4.5), toY(-110), (9 / WORLD_SIZE) * w, (220 / WORLD_SIZE) * h);
  ctx.fillRect(toX(-110), toY(-4.5), (220 / WORLD_SIZE) * w, (9 / WORLD_SIZE) * h);

  // Entities
  for (const e of data.entities) {
    const ex = toX(e.x);
    const ey = toY(e.z);
    if (e.kind === 'companion') {
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(ex, ey, detailed ? 5 : 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else if (e.kind === 'boss') {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(ex, ey, detailed ? 7 : 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    } else if (e.kind === 'monster') {
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(ex, ey, detailed ? 3.5 : 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'npc') {
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(ex - 2, ey - 2, detailed ? 5 : 3, detailed ? 5 : 3);
    }
  }

  if (detailed) {
    ctx.font = 'bold 10px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    for (const lm of LANDMARKS) {
      const lx = toX(lm.x);
      const ly = toY(lm.z);
      ctx.fillStyle = lm.color;
      ctx.beginPath();
      ctx.arc(lx, ly, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(10,14,22,0.86)';
      const tw = ctx.measureText(lm.name).width + 8;
      ctx.fillRect(lx - tw / 2, ly - 19, tw, 13);
      ctx.fillStyle = '#fff';
      ctx.fillText(lm.name, lx, ly - 9);
    }
  }

  const px = toX(data.px);
  const py = toY(data.pz);
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(-data.yaw + Math.PI);
  const s = detailed ? 8 : 5.5;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.lineTo(s * 0.7, s * 0.75);
  ctx.lineTo(0, s * 0.25);
  ctx.lineTo(-s * 0.7, s * 0.75);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function BiomeMiniMap({
  dataRef,
  biomeName,
  onOpen,
}: {
  dataRef: MutableRefObject<MinimapData | null>;
  biomeName: string;
  onOpen: () => void;
}) {
  const cRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    let raf = 0;
    let last = 0;
    const loop = (t: number) => {
      if (t - last > 120) {
        last = t;
        if (cRef.current && dataRef.current) drawPalMap(cRef.current, dataRef.current, false);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [dataRef]);

  return (
    <button
      type="button"
      onClick={onOpen}
      className="relative rounded-md border-2 border-amber-400/75 bg-[#12161d] overflow-hidden shadow-xl cursor-pointer"
    >
      <canvas ref={cRef} width={104} height={104} className="block w-[80px] h-[80px] sm:w-[96px] sm:h-[96px]" />
      <div
        className="absolute inset-x-0 bottom-0 px-1 py-[1px] flex items-center justify-between text-[9px] font-mono font-bold uppercase text-white"
        style={{ backgroundColor: 'rgba(10,14,22,0.84)' }}
      >
        <span className="truncate max-w-[66px]">{biomeName}</span>
        <span className="text-amber-300">M</span>
      </div>
    </button>
  );
}

export function FullBiomeMapModal({
  dataRef,
  onClose,
  onTeleport,
}: {
  dataRef: MutableRefObject<MinimapData | null>;
  onClose: () => void;
  onTeleport: (id: string) => void;
}) {
  const cRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const draw = () => {
      if (cRef.current && dataRef.current) drawPalMap(cRef.current, dataRef.current, true);
    };
    draw();
    const id = window.setInterval(draw, 180);
    return () => window.clearInterval(id);
  }, [dataRef]);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-2 sm:p-4"
      style={{ backgroundColor: 'rgba(7,10,16,0.84)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[780px] max-h-[92vh] flex flex-col rounded-lg border-2 border-amber-400/75 text-slate-100 shadow-2xl overflow-hidden"
        style={{ backgroundColor: '#161c26' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-3.5 py-2 border-b border-slate-700 bg-[#1f2836]">
          <div className="flex items-center gap-2">
            <Compass size={16} className="text-amber-300" />
            <span className="font-display text-sm sm:text-base font-bold uppercase tracking-wide">
              World Biome Map (Snow · Desert · Cherry · Gates)
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1 rounded-sm border border-slate-600 bg-slate-700 px-2.5 py-1 text-xs font-bold text-white cursor-pointer"
          >
            <X size={14} /> Close
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto grid grid-cols-1 sm:grid-cols-[1fr_225px] gap-3 p-3">
          <div className="flex items-center justify-center">
            <div className="w-full max-w-[400px] aspect-square rounded-md border-2 border-slate-600 overflow-hidden bg-[#0e1218]">
              <canvas ref={cRef} width={400} height={400} className="w-full h-full block" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5 overflow-y-auto">
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-0.5">
              Fast Travel Gates & Biomes
            </div>
            {LANDMARKS.map((lm) => (
              <button
                key={lm.id}
                type="button"
                onClick={() => onTeleport(lm.id)}
                className="flex items-center justify-between gap-2 rounded-sm border border-slate-700 bg-[#1c2330] hover:border-amber-400 px-2.5 py-1.5 text-left cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-white truncate">
                    <MapPin size={13} style={{ color: lm.color }} className="shrink-0" />
                    <span className="truncate">{lm.name}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 truncate pl-4">{lm.hindi}</div>
                </div>
                <span className="text-[10px] font-mono text-amber-300">GO</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

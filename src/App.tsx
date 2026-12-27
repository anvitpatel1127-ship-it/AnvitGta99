import {
  Compass,
  Monitor,
  Play,
  RotateCcw,
  Skull,
  Smartphone,
  Trophy,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { GameHUD } from './components/GameHUD';
import { PalRealmEngine } from './game/engine';
import type { HudSnapshot, MinimapData } from './game/types';

const INITIAL_HUD: HudSnapshot = {
  phase: 'lobby',
  hp: 120,
  maxHp: 120,
  level: 1,
  xp: 0,
  xpNext: 80,
  biome: 'meadow',
  biomeName: 'Town Hall Meadow',
  biomeHindi: 'टाउन हॉल वैली',
  companionName: 'Naitik Patel',
  companionHp: 120,
  companionMaxHp: 120,
  companionMode: 'follow',
  hotbar: new Array(5).fill(null),
  activeSlot: 0,
  backpack: new Array(20).fill(null),
  backpackOpen: false,
  mapOpen: false,
  craftingOpen: false,
  nearCraftTable: false,
  targetName: null,
  targetHpPct: 100,
  bossName: null,
  bossHp: 0,
  bossMaxHp: 420,
  monstersSlain: 0,
  treesChopped: 0,
  npcsDefeated: 0,
  damageFlash: 0,
  toastText: null,
  muted: false,
  px: 0,
  pz: 2,
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<PalRealmEngine | null>(null);
  const minimapRef = useRef<MinimapData | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [touchMode, setTouchMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  });

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const engine = new PalRealmEngine(
      el,
      (snap) => setHud(snap),
      (map) => {
        minimapRef.current = map;
      },
    );
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0b1015] select-none">
      {/* Isolated Full-Screen WebGL canvas */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Lobby Screen */}
      {hud.phase === 'lobby' && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center p-4"
          style={{
            background: 'linear-gradient(180deg, rgba(8,14,22,0.18) 0%, rgba(8,14,22,0.72) 100%)',
          }}
        >
          <div
            className="w-full max-w-[490px] rounded-lg border-2 border-amber-400/80 p-5 text-center shadow-2xl"
            style={{ backgroundColor: 'rgba(16, 22, 32, 0.92)' }}
          >
            <div className="text-[11px] font-mono font-bold uppercase tracking-[0.25em] text-amber-300">
              Companion: Naitik Patel
            </div>
            <h1 className="mt-1 font-display text-4xl sm:text-5xl font-bold uppercase tracking-wider text-white drop-shadow-[0_3px_0_rgba(0,0,0,0.9)]">
              Pal<span className="text-emerald-400">Realms</span>
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-slate-200 leading-relaxed">
              टाउन हॉल, ईस्ट गेट और साउथ गेट के पार **स्नो बायोम, डेजर्ट बायोम, चेरी बायोम व अल्फा बॉस एरीना** में जाएं। अपने साथी **नैतिक पटेल** के साथ पेड़ काटें, क्राफ्टिंग टेबल से टूल्स बनाएं, मॉन्स्टर्स व NPCs को मारें और पिक्चर वाले बैकपैक का मज़ा लें!
            </p>

            <div className="mt-4 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setTouchMode(false)}
                className={`flex items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                  !touchMode
                    ? 'border-emerald-400 bg-emerald-600/30 text-emerald-100'
                    : 'border-slate-600 bg-[#141a24] text-slate-300'
                }`}
              >
                <Monitor size={14} /> PC
              </button>
              <button
                type="button"
                onClick={() => setTouchMode(true)}
                className={`flex items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                  touchMode
                    ? 'border-amber-400 bg-amber-500/25 text-amber-100'
                    : 'border-slate-600 bg-[#141a24] text-slate-300'
                }`}
              >
                <Smartphone size={14} /> Mobile (Free Fire Mode)
              </button>
            </div>

            <button
              type="button"
              onClick={() => engineRef.current?.startGame()}
              className="mt-5 w-full flex items-center justify-center gap-2 rounded-sm border-2 border-emerald-300 bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] py-3 text-base font-display font-bold uppercase tracking-widest text-white shadow-lg cursor-pointer"
            >
              <Play size={18} className="fill-white" /> Enter World
            </button>

            <div className="mt-3 text-[10px] font-mono text-slate-400 flex flex-wrap justify-center gap-x-3 gap-y-1">
              <span>WASD Move</span>
              <span>Click Hit/Cut</span>
              <span>B Backpack</span>
              <span>C Craft Table</span>
              <span>Q Naitik Mode</span>
              <span>M Map</span>
            </div>
          </div>
        </div>
      )}

      {/* Active HUD */}
      {hud.phase === 'playing' && (
        <GameHUD
          hud={hud}
          minimapRef={minimapRef}
          touchMode={touchMode}
          onToggleTouch={() => setTouchMode((v) => !v)}
          onToggleMute={() => engineRef.current?.setMuted(!hud.muted)}
          onTogglePause={() => engineRef.current?.togglePause()}
          onSelectHotbar={(idx) => engineRef.current?.selectHotbar(idx)}
          onSwapBackpack={(idx) => engineRef.current?.swapBackpackToActiveHotbar(idx)}
          onUseActive={() => engineRef.current?.useActiveItem()}
          onCraft={(id) => engineRef.current?.craftRecipe(id)}
          onSetBackpackOpen={(o) => engineRef.current?.setBackpackOpen(o)}
          onSetCraftingOpen={(o) => engineRef.current?.setCraftingOpen(o)}
          onSetMapOpen={(o) => engineRef.current?.setMapOpen(o)}
          onTeleport={(id) => engineRef.current?.teleportLandmark(id)}
          onCycleCompanion={() => engineRef.current?.cycleCompanionMode()}
          onJoystick={(x, y) => engineRef.current?.setJoystick(x, y)}
          onLookDelta={(dx, dy) => engineRef.current?.addLookDelta(dx, dy)}
          onAttack={() => engineRef.current?.triggerAttackOrHarvest()}
          onJump={() => engineRef.current?.triggerJump()}
          onSprintHeld={(h) => engineRef.current?.setSprintHeld(h)}
        />
      )}

      {/* Pause */}
      {hud.phase === 'paused' && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(8,12,18,0.78)' }}
        >
          <div
            className="w-full max-w-[320px] rounded-md border-2 border-amber-400/75 p-5 text-center shadow-2xl flex flex-col gap-2.5"
            style={{ backgroundColor: '#1a2230' }}
          >
            <h2 className="font-display text-2xl font-bold uppercase text-white">Paused</h2>
            <button
              type="button"
              onClick={() => engineRef.current?.togglePause()}
              className="rounded-sm bg-emerald-600 hover:bg-emerald-500 py-2 text-sm font-bold uppercase text-white cursor-pointer"
            >
              Resume
            </button>
            <button
              type="button"
              onClick={() => {
                engineRef.current?.togglePause();
                engineRef.current?.setMapOpen(true);
              }}
              className="flex items-center justify-center gap-1.5 rounded-sm border border-slate-600 bg-[#253042] py-2 text-sm font-semibold text-amber-200 cursor-pointer"
            >
              <Compass size={15} /> World Map
            </button>
            <button
              type="button"
              onClick={() => engineRef.current?.startGame()}
              className="flex items-center justify-center gap-1.5 rounded-sm border border-slate-600 bg-[#253042] py-2 text-sm font-semibold text-slate-200 cursor-pointer"
            >
              <RotateCcw size={14} /> Restart
            </button>
          </div>
        </div>
      )}

      {/* Victory */}
      {hud.phase === 'victory' && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(20,10,24,0.88)' }}
        >
          <div
            className="w-full max-w-[360px] rounded-lg border-2 border-amber-300 p-6 text-center shadow-2xl"
            style={{ backgroundColor: '#1f1829' }}
          >
            <Trophy size={44} className="mx-auto text-amber-300 mb-2" />
            <h2 className="font-display text-3xl font-bold uppercase text-white">
              Alpha Defeated!
            </h2>
            <p className="mt-1 text-xs text-amber-200">
              तुमने और Naitik Patel ने Alpha Shadow Dragon को हरा दिया!
            </p>
            <div className="mt-3 flex justify-center gap-4 font-mono text-xs text-slate-200">
              <span>Monsters: {hud.monstersSlain}</span>
              <span>Trees: {hud.treesChopped}</span>
              <span>LV.{hud.level}</span>
            </div>
            <button
              type="button"
              onClick={() => engineRef.current?.startGame()}
              className="mt-5 w-full rounded-sm bg-amber-500 hover:bg-amber-400 py-2.5 text-sm font-bold uppercase text-slate-950 cursor-pointer"
            >
              Play Again
            </button>
          </div>
        </div>
      )}

      {/* Game Over */}
      {hud.phase === 'gameover' && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(24,6,8,0.86)' }}
        >
          <div
            className="w-full max-w-[340px] rounded-lg border-2 border-red-500 p-6 text-center shadow-2xl"
            style={{ backgroundColor: '#221316' }}
          >
            <Skull size={42} className="mx-auto text-red-400 mb-2" />
            <h2 className="font-display text-3xl font-bold uppercase text-red-400">Defeated</h2>
            <div className="mt-3 flex justify-center gap-4 font-mono text-xs text-slate-300">
              <span>Monsters: {hud.monstersSlain}</span>
              <span>NPCs: {hud.npcsDefeated}</span>
            </div>
            <button
              type="button"
              onClick={() => engineRef.current?.startGame()}
              className="mt-5 w-full rounded-sm bg-red-600 hover:bg-red-500 py-2.5 text-sm font-bold uppercase text-white cursor-pointer"
            >
              Respawn at Town Hall
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

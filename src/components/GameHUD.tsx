import {
  Backpack,
  Compass,
  Hammer,
  Pause,
  Shield,
  Skull,
  Smartphone,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { MutableRefObject } from 'react';
import { ITEMS, type HudSnapshot, type MinimapData } from '../game/types';
import { BackpackModal } from './BackpackModal';
import { ItemPicture } from './ItemPicture';
import { MobileControls } from './MobileControls';
import { BiomeMiniMap, FullBiomeMapModal } from './WorldMapModal';

interface Props {
  hud: HudSnapshot;
  minimapRef: MutableRefObject<MinimapData | null>;
  touchMode: boolean;
  onToggleTouch: () => void;
  onToggleMute: () => void;
  onTogglePause: () => void;
  onSelectHotbar: (idx: number) => void;
  onSwapBackpack: (idx: number) => void;
  onUseActive: () => void;
  onCraft: (recipeId: string) => void;
  onSetBackpackOpen: (o: boolean) => void;
  onSetCraftingOpen: (o: boolean) => void;
  onSetMapOpen: (o: boolean) => void;
  onTeleport: (id: string) => void;
  onCycleCompanion: () => void;
  onJoystick: (x: number, y: number) => void;
  onLookDelta: (dx: number, dy: number) => void;
  onAttack: () => void;
  onJump: () => void;
  onSprintHeld: (h: boolean) => void;
}

export function GameHUD({
  hud,
  minimapRef,
  touchMode,
  onToggleTouch,
  onToggleMute,
  onTogglePause,
  onSelectHotbar,
  onSwapBackpack,
  onUseActive,
  onCraft,
  onSetBackpackOpen,
  onSetCraftingOpen,
  onSetMapOpen,
  onTeleport,
  onCycleCompanion,
  onJoystick,
  onLookDelta,
  onAttack,
  onJump,
  onSprintHeld,
}: Props) {
  const hpPct = Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100));
  const bossPct = hud.bossName ? Math.max(0, Math.min(100, (hud.bossHp / hud.bossMaxHp) * 100)) : 0;

  return (
    <>
      {hud.damageFlash > 0.02 && (
        <div
          className="fixed inset-0 z-10 pointer-events-none"
          style={{
            background: `radial-gradient(circle, transparent 48%, rgba(220,38,38,${hud.damageFlash * 0.6}) 100%)`,
          }}
        />
      )}

      {/* Top-Left: Biome Radar + Naitik Patel Companion Card */}
      <div className="fixed top-2.5 left-2.5 z-20 flex items-start gap-2">
        <BiomeMiniMap dataRef={minimapRef} biomeName={hud.biomeName} onOpen={() => onSetMapOpen(true)} />
        <div className="flex flex-col gap-1">
          <div
            className="rounded-sm border border-amber-400/60 px-2 py-0.5 pointer-events-none"
            style={{ backgroundColor: 'rgba(12,18,26,0.84)' }}
          >
            <div className="text-[11px] font-display font-bold uppercase text-amber-300 leading-tight">
              {hud.biomeName}
            </div>
            <div className="text-[10px] text-slate-300 leading-tight">{hud.biomeHindi}</div>
          </div>

          <button
            type="button"
            onClick={onCycleCompanion}
            title="Switch Naitik Patel AI Mode (Q)"
            className="rounded-sm border border-sky-400/75 px-2 py-1 flex items-center gap-1.5 text-left cursor-pointer"
            style={{ backgroundColor: 'rgba(12,24,38,0.88)' }}
          >
            <Shield size={13} className="text-amber-300 shrink-0" />
            <div className="leading-none">
              <div className="text-[10px] font-bold text-white">{hud.companionName}</div>
              <div className="text-[9px] font-mono uppercase text-sky-300">{hud.companionMode}</div>
            </div>
          </button>
        </div>
      </div>

      {/* Top-Center: Alpha Dragon Boss Bar OR Toast */}
      <div className="fixed top-2.5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5 w-[min(340px,52vw)] pointer-events-none">
        {hud.bossName && (
          <div
            className="w-full rounded-sm border-2 border-red-400 px-2.5 py-1 shadow-xl"
            style={{ backgroundColor: 'rgba(28,10,16,0.92)' }}
          >
            <div className="flex items-center justify-between text-[11px] font-bold uppercase text-red-200 mb-0.5">
              <span className="flex items-center gap-1">
                <Skull size={13} className="text-red-400" /> {hud.bossName}
              </span>
              <span className="font-mono">{hud.bossHp}/{hud.bossMaxHp}</span>
            </div>
            <div className="w-full h-2.5 bg-black/70 rounded-[2px] overflow-hidden border border-red-500/50">
              <div
                className="h-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-300 transition-all duration-150"
                style={{ width: `${bossPct}%` }}
              />
            </div>
          </div>
        )}
        {hud.toastText && (
          <div
            className="toast-in rounded-sm border border-amber-400/80 px-3 py-1 text-xs font-bold text-white text-center shadow-xl"
            style={{ backgroundColor: 'rgba(12,18,26,0.9)' }}
          >
            {hud.toastText}
          </div>
        )}
      </div>

      {/* Top-Right: Level + Controls */}
      <div className="fixed top-2.5 right-2.5 z-20 flex items-center gap-1.5">
        <div
          className="hidden sm:flex items-center gap-2 rounded-sm border border-amber-400/60 px-2.5 py-1 font-mono text-xs font-bold text-amber-200"
          style={{ backgroundColor: 'rgba(14,18,24,0.85)' }}
        >
          <span>LV.{hud.level}</span>
          <span className="text-red-300 flex items-center gap-1">
            <Skull size={12} /> {hud.monstersSlain}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onSetBackpackOpen(true)}
          title="Backpack (B / E)"
          className="h-8 px-2 rounded-sm border border-amber-400/75 bg-[#2a2012] text-amber-200 flex items-center gap-1 text-[11px] font-bold cursor-pointer"
        >
          <Backpack size={14} />
          <span className="hidden sm:inline">Bag</span>
        </button>
        <button
          type="button"
          onClick={() => onSetCraftingOpen(true)}
          title="Crafting Table (C)"
          className="h-8 px-2 rounded-sm border border-emerald-400/75 bg-[#122a22] text-emerald-200 flex items-center gap-1 text-[11px] font-bold cursor-pointer"
        >
          <Hammer size={14} />
          <span className="hidden sm:inline">Craft</span>
        </button>
        <button
          type="button"
          onClick={() => onSetMapOpen(true)}
          title="Map (M)"
          className="h-8 w-8 rounded-sm border border-slate-500 bg-[#1a2230] text-amber-300 flex items-center justify-center cursor-pointer"
        >
          <Compass size={14} />
        </button>
        <button
          type="button"
          onClick={onToggleTouch}
          className={`h-8 w-8 rounded-sm border flex items-center justify-center cursor-pointer ${
            touchMode ? 'border-amber-300 bg-amber-500/25 text-amber-200' : 'border-slate-500 bg-[#1a2230] text-slate-300'
          }`}
        >
          <Smartphone size={14} />
        </button>
        <button
          type="button"
          onClick={onToggleMute}
          className="h-8 w-8 rounded-sm border border-slate-500 bg-[#1a2230] text-slate-200 flex items-center justify-center cursor-pointer"
        >
          {hud.muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
        </button>
        <button
          type="button"
          onClick={onTogglePause}
          className="h-8 w-8 rounded-sm border border-slate-500 bg-[#1a2230] text-slate-200 flex items-center justify-center cursor-pointer"
        >
          <Pause size={14} />
        </button>
      </div>

      {/* Nearby Crafting Table Prompt */}
      {hud.nearCraftTable && !hud.backpackOpen && !hud.craftingOpen && !hud.mapOpen && (
        <div className="fixed bottom-[94px] left-1/2 -translate-x-1/2 z-20">
          <button
            type="button"
            onClick={() => onSetCraftingOpen(true)}
            className="flex items-center gap-1.5 rounded-sm border-2 border-cyan-300 bg-cyan-950/95 px-3 py-1.5 text-xs font-bold text-cyan-100 shadow-xl cursor-pointer"
          >
            <Hammer size={14} /> [C] Open Crafting Table
          </button>
        </div>
      )}

      {/* Nearby Target Health Readout */}
      {hud.targetName && !hud.backpackOpen && !hud.craftingOpen && !hud.mapOpen && (
        <div
          className="fixed top-[58%] left-1/2 -translate-x-1/2 z-10 rounded-sm border border-slate-600 px-2.5 py-1 flex flex-col items-center pointer-events-none"
          style={{ backgroundColor: 'rgba(12,16,24,0.82)' }}
        >
          <span className="text-[10px] font-bold text-white">{hud.targetName}</span>
          <div className="w-24 h-1.5 bg-slate-900 mt-0.5 rounded-[1px] overflow-hidden">
            <div className="h-full bg-amber-400" style={{ width: `${hud.targetHpPct}%` }} />
          </div>
        </div>
      )}

      {/* Bottom-Center: HP Bar + 5-Slot Pictured Hotbar */}
      <div className="fixed bottom-2 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1">
        <div className="flex items-center gap-2 w-[250px] sm:w-[290px]">
          <div className="flex-1 h-2.5 rounded-[2px] border border-slate-700 bg-black/80 overflow-hidden">
            <div
              className="h-full transition-all duration-150"
              style={{
                width: `${hpPct}%`,
                background: hpPct > 35 ? 'linear-gradient(90deg,#10b981,#4ade80)' : '#ef4444',
              }}
            />
          </div>
          <span
            className="text-[10px] font-mono font-bold text-white px-1.5 rounded-[2px]"
            style={{ backgroundColor: 'rgba(12,16,24,0.84)' }}
          >
            HP {hud.hp}/{hud.maxHp}
          </span>
        </div>

        <div
          className="flex items-center gap-1.5 p-1 rounded-md border-2 border-slate-600 shadow-2xl"
          style={{ backgroundColor: 'rgba(16, 22, 30, 0.92)' }}
        >
          {hud.hotbar.map((slot, i) => {
            const active = i === hud.activeSlot;
            const def = slot ? ITEMS[slot.id] : null;
            return (
              <button
                key={i}
                type="button"
                onClick={() => onSelectHotbar(i)}
                title={def?.name ?? `Slot ${i + 1}`}
                className={`relative w-[44px] h-[44px] rounded-md border-2 flex items-center justify-center cursor-pointer transition-transform ${
                  active ? 'border-amber-300 scale-105 bg-[#2a3444]' : 'border-slate-700 bg-[#111720]'
                }`}
              >
                <span className="absolute top-0 left-1 text-[8px] font-mono text-slate-400">
                  {i + 1}
                </span>
                {slot && (
                  <>
                    <ItemPicture id={slot.id} size={30} />
                    {slot.count > 1 && (
                      <span className="absolute bottom-0 right-1 font-mono text-[9px] font-bold text-amber-200">
                        {slot.count}
                      </span>
                    )}
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Free Fire Style Mobile Horizontal Controls */}
      {touchMode && !hud.backpackOpen && !hud.craftingOpen && !hud.mapOpen && (
        <MobileControls
          onJoystick={onJoystick}
          onLookDelta={onLookDelta}
          onAttack={onAttack}
          onJump={onJump}
          onSprintHeld={onSprintHeld}
          onOpenBackpack={() => onSetBackpackOpen(true)}
          onOpenCrafting={() => onSetCraftingOpen(true)}
        />
      )}

      {/* Visual Pictured Backpack & Crafting Modal */}
      {(hud.backpackOpen || hud.craftingOpen) && (
        <BackpackModal
          hud={hud}
          initialTab={hud.craftingOpen ? 'craft' : 'bag'}
          onClose={() => {
            onSetBackpackOpen(false);
            onSetCraftingOpen(false);
          }}
          onSelectHotbar={onSelectHotbar}
          onSwapBackpack={onSwapBackpack}
          onUseActive={onUseActive}
          onCraft={onCraft}
        />
      )}

      {/* Full World Biome Map */}
      {hud.mapOpen && (
        <FullBiomeMapModal
          dataRef={minimapRef}
          onClose={() => onSetMapOpen(false)}
          onTeleport={onTeleport}
        />
      )}
    </>
  );
}

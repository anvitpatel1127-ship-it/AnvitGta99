import { Backpack, Hammer, X } from 'lucide-react';
import { useState } from 'react';
import { ITEMS, RECIPES, type HudSnapshot, type ItemId } from '../game/types';
import { ItemPicture } from './ItemPicture';

const RARITY_BORDER: Record<string, string> = {
  common: 'border-slate-500/80',
  rare: 'border-sky-400/90',
  epic: 'border-fuchsia-400/90',
  legendary: 'border-amber-300',
};

const RARITY_BG: Record<string, string> = {
  common: 'rgba(30, 38, 48, 0.9)',
  rare: 'rgba(14, 42, 68, 0.88)',
  epic: 'rgba(54, 20, 68, 0.88)',
  legendary: 'rgba(68, 44, 12, 0.9)',
};

export function BackpackModal({
  hud,
  initialTab = 'bag',
  onClose,
  onSelectHotbar,
  onSwapBackpack,
  onUseActive,
  onCraft,
}: {
  hud: HudSnapshot;
  initialTab?: 'bag' | 'craft';
  onClose: () => void;
  onSelectHotbar: (idx: number) => void;
  onSwapBackpack: (bpIdx: number) => void;
  onUseActive: () => void;
  onCraft: (recipeId: string) => void;
}) {
  const [tab, setTab] = useState<'bag' | 'craft'>(initialTab);
  const [selectedId, setSelectedId] = useState<ItemId | null>(hud.hotbar[hud.activeSlot]?.id ?? null);

  const countItem = (id: ItemId): number => {
    let t = 0;
    for (const s of hud.hotbar) if (s?.id === id) t += s.count;
    for (const s of hud.backpack) if (s?.id === id) t += s.count;
    return t;
  };

  const selDef = selectedId ? ITEMS[selectedId] : null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-2 sm:p-4"
      style={{ backgroundColor: 'rgba(7, 10, 16, 0.82)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[780px] max-h-[92vh] flex flex-col rounded-lg border-2 border-amber-400/75 text-slate-100 shadow-2xl overflow-hidden"
        style={{ backgroundColor: '#161c26' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-4 py-2.5 border-b border-slate-700"
          style={{ backgroundColor: '#1f2836' }}
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('bag')}
              className={`flex items-center gap-1.5 rounded-sm px-3 py-1 text-xs font-bold uppercase cursor-pointer ${
                tab === 'bag'
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-[#2a3444] text-slate-300 hover:text-white'
              }`}
            >
              <Backpack size={14} /> Backpack (बैकपैक)
            </button>
            <button
              type="button"
              onClick={() => setTab('craft')}
              className={`flex items-center gap-1.5 rounded-sm px-3 py-1 text-xs font-bold uppercase cursor-pointer ${
                tab === 'craft'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-[#2a3444] text-slate-300 hover:text-white'
              }`}
            >
              <Hammer size={14} /> Crafting Table
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1 rounded-sm border border-slate-600 bg-slate-700 px-2.5 py-1 text-xs font-bold text-white cursor-pointer"
          >
            <X size={14} /> Close
          </button>
        </div>

        {tab === 'bag' ? (
          <div className="flex-1 min-h-0 overflow-y-auto grid grid-cols-1 sm:grid-cols-[1fr_235px] gap-3 p-3.5">
            {/* Left: Backpack Grid with REAL Pictures */}
            <div className="flex flex-col gap-3">
              <div>
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1.5">
                  <span>Backpack Storage (20 Slots)</span>
                  <span className="text-[10px] text-slate-400 font-normal">
                    Tap to swap with Hotbar #{hud.activeSlot + 1}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {hud.backpack.map((slot, i) => {
                    const def = slot ? ITEMS[slot.id] : null;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          if (slot) setSelectedId(slot.id);
                          onSwapBackpack(i);
                        }}
                        className={`relative aspect-square rounded-md border-2 flex flex-col items-center justify-center p-1 cursor-pointer transition-transform hover:scale-[1.03] ${
                          def ? RARITY_BORDER[def.rarity] : 'border-slate-700/80'
                        }`}
                        style={{ backgroundColor: def ? RARITY_BG[def.rarity] : '#0f141c' }}
                      >
                        {slot && (
                          <>
                            <ItemPicture id={slot.id} size={36} />
                            <span className="mt-0.5 text-[9px] leading-none font-semibold text-slate-200 truncate w-full text-center">
                              {def?.name.split(' ')[0]}
                            </span>
                            {slot.count > 1 && (
                              <span className="absolute top-1 right-1.5 font-mono text-[10px] font-bold text-amber-200 drop-shadow-[0_1px_1px_rgba(0,0,0,1)]">
                                ×{slot.count}
                              </span>
                            )}
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Hotbar strip inside Backpack */}
              <div className="border-t border-slate-700/80 pt-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 mb-1.5">
                  Equipped Tools & Hotbar (1–5)
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {hud.hotbar.map((slot, i) => {
                    const active = i === hud.activeSlot;
                    const def = slot ? ITEMS[slot.id] : null;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          if (slot) setSelectedId(slot.id);
                          onSelectHotbar(i);
                        }}
                        className={`relative aspect-square rounded-md border-2 flex flex-col items-center justify-center p-1 cursor-pointer ${
                          active ? 'border-amber-300 ring-2 ring-amber-400/50' : def ? RARITY_BORDER[def.rarity] : 'border-slate-700'
                        }`}
                        style={{ backgroundColor: def ? RARITY_BG[def.rarity] : '#0f141c' }}
                      >
                        <span className="absolute top-0.5 left-1 font-mono text-[9px] text-slate-400">
                          {i + 1}
                        </span>
                        {slot && (
                          <>
                            <ItemPicture id={slot.id} size={34} />
                            {slot.count > 1 && (
                              <span className="absolute bottom-0.5 right-1 font-mono text-[10px] font-bold text-white">
                                ×{slot.count}
                              </span>
                            )}
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Big Picture Item Inspector */}
            <div
              className="rounded-md border border-slate-700 p-3.5 flex flex-col items-center text-center gap-2.5"
              style={{ backgroundColor: '#10151e' }}
            >
              {selDef ? (
                <>
                  <div
                    className={`w-24 h-24 rounded-lg border-2 flex items-center justify-center shadow-lg ${RARITY_BORDER[selDef.rarity]}`}
                    style={{ backgroundColor: RARITY_BG[selDef.rarity] }}
                  >
                    <ItemPicture id={selDef.id} size={74} />
                  </div>
                  <div>
                    <div className="font-display text-base font-bold text-white">{selDef.name}</div>
                    <div className="text-xs text-amber-300">{selDef.hindi}</div>
                    <div className="mt-1 text-[10px] font-mono uppercase tracking-wider text-slate-400">
                      {selDef.rarity} · {selDef.category}
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{selDef.desc}</p>
                  <div className="flex flex-wrap justify-center gap-1.5 text-[11px] font-mono">
                    {selDef.damage ? (
                      <span className="rounded-sm bg-red-950 border border-red-600/60 px-2 py-0.5 text-red-200">
                        ATK {selDef.damage}
                      </span>
                    ) : null}
                    {selDef.chopPower ? (
                      <span className="rounded-sm bg-amber-950 border border-amber-600/60 px-2 py-0.5 text-amber-200">
                        CHOP {selDef.chopPower}×
                      </span>
                    ) : null}
                    {selDef.minePower ? (
                      <span className="rounded-sm bg-cyan-950 border border-cyan-600/60 px-2 py-0.5 text-cyan-200">
                        MINE {selDef.minePower}×
                      </span>
                    ) : null}
                    {selDef.heal ? (
                      <span className="rounded-sm bg-emerald-950 border border-emerald-600/60 px-2 py-0.5 text-emerald-200">
                        +{selDef.heal} HP
                      </span>
                    ) : null}
                  </div>
                  {selDef.heal && (
                    <button
                      type="button"
                      onClick={onUseActive}
                      className="mt-auto w-full rounded-sm bg-emerald-600 hover:bg-emerald-500 py-2 text-xs font-bold uppercase text-white cursor-pointer"
                    >
                      Use / Heal Now
                    </button>
                  )}
                </>
              ) : (
                <div className="text-xs text-slate-500 my-auto">
                  किसी भी चीज़ की बड़ी पिक्चर और जानकारी देखने के लिए उस पर टैप करें।
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 min-h-0 overflow-y-auto p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {RECIPES.map((r) => {
              const out = ITEMS[r.out];
              const can = r.in.every((ing) => countItem(ing.id) >= ing.count);
              return (
                <div
                  key={r.id}
                  className={`rounded-md border-2 p-2.5 flex items-center justify-between gap-2.5 ${
                    can ? 'border-emerald-500/80 bg-[#14251e]' : 'border-slate-700 bg-[#11161f]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-12 h-12 rounded-md border flex items-center justify-center shrink-0 ${RARITY_BORDER[out.rarity]}`}
                      style={{ backgroundColor: RARITY_BG[out.rarity] }}
                    >
                      <ItemPicture id={r.out} size={38} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        {r.outCount > 1 ? `${r.outCount}× ` : ''}
                        {out.name}
                      </div>
                      <div className="text-[10px] text-amber-300 truncate">{out.hindi}</div>
                      <div className="flex flex-wrap gap-x-2 text-[10px] font-mono mt-0.5">
                        {r.in.map((ing) => {
                          const have = countItem(ing.id);
                          return (
                            <span
                              key={ing.id}
                              className={have >= ing.count ? 'text-emerald-300' : 'text-rose-300'}
                            >
                              {ITEMS[ing.id].name.split(' ')[0]} {have}/{ing.count}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!can}
                    onClick={() => onCraft(r.id)}
                    className={`px-3 py-1.5 rounded-sm text-xs font-bold uppercase shrink-0 ${
                      can
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    Craft
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

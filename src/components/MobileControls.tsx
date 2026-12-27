import { ArrowUp, Backpack, Hammer, Sword, Zap } from 'lucide-react';
import { useRef, useState } from 'react';

interface Props {
  onJoystick: (x: number, y: number) => void;
  onLookDelta: (dx: number, dy: number) => void;
  onAttack: () => void;
  onJump: () => void;
  onSprintHeld: (held: boolean) => void;
  onOpenBackpack: () => void;
  onOpenCrafting: () => void;
}

/** Free Fire style full-screen horizontal mobile controls! */
export function MobileControls({
  onJoystick,
  onLookDelta,
  onAttack,
  onJump,
  onSprintHeld,
  onOpenBackpack,
  onOpenCrafting,
}: Props) {
  const padRef = useRef<HTMLDivElement | null>(null);
  const joyId = useRef<number | null>(null);
  const lookId = useRef<number | null>(null);
  const lastLook = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [knob, setKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const MAX_R = 38;
  const updateStick = (cx: number, cy: number) => {
    const el = padRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = cx - (r.left + r.width / 2);
    const dy = cy - (r.top + r.height / 2);
    const dist = Math.hypot(dx, dy);
    const scale = dist > MAX_R ? MAX_R / dist : 1;
    const kx = dx * scale;
    const ky = dy * scale;
    setKnob({ x: kx, y: ky });
    onJoystick(kx / MAX_R, -ky / MAX_R);
  };

  return (
    <div className="fixed inset-0 z-20 pointer-events-none select-none">
      {/* Free Fire style right-half swipe aim pad */}
      <div
        className="fixed inset-y-0 right-0 left-[36%] pointer-events-auto"
        style={{ touchAction: 'none' }}
        onPointerDown={(e) => {
          if (lookId.current !== null) return;
          lookId.current = e.pointerId;
          lastLook.current = { x: e.clientX, y: e.clientY };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (lookId.current !== e.pointerId) return;
          onLookDelta(e.clientX - lastLook.current.x, e.clientY - lastLook.current.y);
          lastLook.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          if (lookId.current === e.pointerId) lookId.current = null;
        }}
        onPointerCancel={() => {
          lookId.current = null;
        }}
      />

      {/* Left Movement Virtual Joystick */}
      <div
        ref={padRef}
        className="fixed left-5 bottom-16 w-[112px] h-[112px] rounded-full border-2 border-white/40 flex items-center justify-center pointer-events-auto"
        style={{ backgroundColor: 'rgba(12, 18, 26, 0.36)', touchAction: 'none' }}
        onPointerDown={(e) => {
          if (joyId.current !== null) return;
          joyId.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (joyId.current !== e.pointerId) return;
          updateStick(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (joyId.current === e.pointerId) {
            joyId.current = null;
            setKnob({ x: 0, y: 0 });
            onJoystick(0, 0);
          }
        }}
        onPointerCancel={() => {
          joyId.current = null;
          setKnob({ x: 0, y: 0 });
          onJoystick(0, 0);
        }}
      >
        <div
          className="w-12 h-12 rounded-full border-2 border-amber-300 shadow-md"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.28)',
            transform: `translate(${knob.x}px, ${knob.y}px)`,
          }}
        />
      </div>

      {/* Free Fire style Right Action Arc */}
      <div className="fixed right-5 bottom-14 flex items-end gap-2.5 pointer-events-auto">
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              onOpenCrafting();
            }}
            className="w-11 h-11 rounded-full border-2 border-emerald-300/80 flex items-center justify-center text-emerald-100 active:scale-95"
            style={{ backgroundColor: 'rgba(12, 42, 34, 0.78)' }}
          >
            <Hammer size={17} />
          </button>
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              onOpenBackpack();
            }}
            className="w-11 h-11 rounded-full border-2 border-amber-300/80 flex items-center justify-center text-amber-100 active:scale-95"
            style={{ backgroundColor: 'rgba(42, 30, 12, 0.78)' }}
          >
            <Backpack size={17} />
          </button>
        </div>

        <div className="flex flex-col items-end gap-2">
          <div className="flex gap-2">
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                onSprintHeld(true);
              }}
              onPointerUp={() => onSprintHeld(false)}
              onPointerCancel={() => onSprintHeld(false)}
              className="w-12 h-12 rounded-full border-2 border-cyan-300/80 flex flex-col items-center justify-center text-[8px] font-bold uppercase text-cyan-100 active:scale-95"
              style={{ backgroundColor: 'rgba(10, 44, 58, 0.78)' }}
            >
              <Zap size={16} />
              Run
            </button>
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                onJump();
              }}
              className="w-12 h-12 rounded-full border-2 border-white/75 flex flex-col items-center justify-center text-[8px] font-bold uppercase text-white active:scale-95"
              style={{ backgroundColor: 'rgba(20, 28, 38, 0.78)' }}
            >
              <ArrowUp size={17} />
              Jump
            </button>
          </div>
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              onAttack();
            }}
            className="w-[74px] h-[74px] rounded-full border-[3px] border-amber-200 flex flex-col items-center justify-center text-[9px] font-extrabold uppercase text-slate-950 shadow-2xl active:scale-95"
            style={{ backgroundColor: 'rgba(250, 204, 21, 0.94)' }}
          >
            <Sword size={26} />
            Hit / Cut
          </button>
        </div>
      </div>
    </div>
  );
}

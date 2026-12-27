import type { ItemId } from '../game/types';

interface Props {
  id: ItemId;
  size?: number;
}

/** Rich custom-illustrated SVG pictures for EVERY item in Backpack, Hotbar & Crafting Table! */
export function ItemPicture({ id, size = 34 }: Props) {
  switch (id) {
    case 'wood':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48">
          <rect x="6" y="16" width="32" height="16" rx="6" fill="#8b5a2b" stroke="#452811" strokeWidth="2.5" />
          <ellipse cx="38" cy="24" rx="5" ry="8" fill="#d4a373" stroke="#452811" strokeWidth="2" />
          <ellipse cx="38" cy="24" rx="2.3" ry="4" fill="none" stroke="#8b5a2b" strokeWidth="1.5" />
          <path d="M12 20h18M14 27h16" stroke="#5c3818" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'stone':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48">
          <polygon points="10,34 8,20 20,10 36,14 40,28 30,38" fill="#94a3b8" stroke="#334155" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="20,10 36,14 28,24 14,22" fill="#cbd5e1" opacity="0.7" />
          <polygon points="10,34 14,22 28,24 30,38" fill="#64748b" opacity="0.6" />
        </svg>
      );
    case 'iron_ore':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48">
          <polygon points="10,34 8,20 22,10 38,16 39,30 28,39" fill="#64748b" stroke="#1e293b" strokeWidth="2.5" />
          <rect x="16" y="17" width="8" height="6" rx="1" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
          <rect x="26" y="24" width="7" height="6" rx="1" fill="#f8fafc" stroke="#475569" strokeWidth="1.5" />
          <circle cx="20" cy="29" r="3" fill="#cbd5e1" />
        </svg>
      );
    case 'cherry_petal':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48">
          <g transform="translate(24,24)">
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} rx="6" ry="11" cy="-10" transform={`rotate(${a})`} fill="#f9a8d4" stroke="#db2777" strokeWidth="1.5" />
            ))}
            <circle r="4.5" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.5" />
          </g>
        </svg>
      );
    case 'snow_crystal':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48">
          <polygon points="24,4 36,18 28,44 20,44 12,18" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.2" />
          <polygon points="24,4 30,20 24,40 18,20" fill="#bae6fd" opacity="0.85" />
        </svg>
      );
    case 'desert_gem':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48">
          <polygon points="24,5 40,22 24,43 8,22" fill="#f59e0b" stroke="#78350f" strokeWidth="2.5" />
          <polygon points="24,5 32,22 24,35 16,22" fill="#fef08a" opacity="0.8" />
        </svg>
      );
    case 'monster_core':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48">
          <circle cx="24" cy="24" r="15" fill="#7c3aed" stroke="#3b0764" strokeWidth="2.5" />
          <circle cx="24" cy="24" r="9" fill="#e879f9" />
          <circle cx="20" cy="19" r="3.5" fill="#ffffff" opacity="0.85" />
        </svg>
      );
    case 'berry':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48">
          <path d="M24 14 Q28 6 35 10 Q30 17 24 14 Z" fill="#22c55e" stroke="#14532d" strokeWidth="1.5" />
          <circle cx="19" cy="27" r="9" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" />
          <circle cx="29" cy="28" r="9" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2" />
          <circle cx="16" cy="24" r="2.5" fill="#fecaca" />
          <circle cx="26" cy="25" r="2.5" fill="#fecaca" />
        </svg>
      );
    case 'potion':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48">
          <rect x="19" y="6" width="10" height="7" rx="2" fill="#b45309" stroke="#451a03" strokeWidth="2" />
          <path d="M18 13 L18 18 L9 32 Q7 40 16 42 L32 42 Q41 40 39 32 L30 18 L30 13 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2.2" />
          <path d="M14 29 Q24 25 34 29 L36 37 Q24 41 12 37 Z" fill="#fca5a5" opacity="0.55" />
          <circle cx="18" cy="34" r="2.5" fill="#ffffff" opacity="0.8" />
        </svg>
      );
    case 'wood_sword':
    case 'iron_sword':
    case 'crystal_sword': {
      const blade = id === 'wood_sword' ? '#c6935c' : id === 'iron_sword' ? '#e2e8f0' : '#22d3ee';
      const edge = id === 'wood_sword' ? '#5c3818' : id === 'iron_sword' ? '#334155' : '#0284c7';
      const guard = id === 'crystal_sword' ? '#facc15' : '#92400e';
      return (
        <svg width={size} height={size} viewBox="0 0 48 48">
          <g transform="rotate(42 24 24)">
            <polygon points="24,3 29,12 28,31 20,31 19,12" fill={blade} stroke={edge} strokeWidth="2" />
            <rect x="13" y="30" width="22" height="5" rx="2" fill={guard} stroke="#1e293b" strokeWidth="1.8" />
            <rect x="21" y="35" width="6" height="9" rx="1.5" fill="#78350f" stroke="#1e293b" strokeWidth="1.6" />
          </g>
        </svg>
      );
    }
    case 'wood_axe':
    case 'iron_axe': {
      const head = id === 'wood_axe' ? '#b88652' : '#e2e8f0';
      return (
        <svg width={size} height={size} viewBox="0 0 48 48">
          <g transform="rotate(38 24 24)">
            <rect x="21" y="8" width="6" height="34" rx="2" fill="#8b5a2b" stroke="#452811" strokeWidth="2" />
            <path d="M24 9 L38 11 Q42 18 37 25 L24 23 Z" fill={head} stroke="#334155" strokeWidth="2" />
          </g>
        </svg>
      );
    }
    case 'wood_pickaxe':
    case 'iron_pickaxe': {
      const head = id === 'wood_pickaxe' ? '#b88652' : '#cbd5e1';
      return (
        <svg width={size} height={size} viewBox="0 0 48 48">
          <g transform="rotate(38 24 24)">
            <rect x="21" y="12" width="6" height="30" rx="2" fill="#8b5a2b" stroke="#452811" strokeWidth="2" />
            <path d="M7 18 Q24 5 41 18 L37 22 Q24 13 11 22 Z" fill={head} stroke="#334155" strokeWidth="2" />
          </g>
        </svg>
      );
    }
    case 'crafting_table':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48">
          <polygon points="24,6 42,15 24,24 6,15" fill="#d9a066" stroke="#451a03" strokeWidth="2" />
          <polygon points="6,15 24,24 24,42 6,33" fill="#9a5b25" stroke="#451a03" strokeWidth="2" />
          <polygon points="24,24 42,15 42,33 24,42" fill="#7c4418" stroke="#451a03" strokeWidth="2" />
          <line x1="15" y1="10.5" x2="33" y2="19.5" stroke="#451a03" strokeWidth="1.5" />
          <line x1="33" y1="10.5" x2="15" y2="19.5" stroke="#451a03" strokeWidth="1.5" />
        </svg>
      );
    case 'alpha_trophy':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48">
          <polygon points="8,34 10,14 18,24 24,10 30,24 38,14 40,34" fill="#facc15" stroke="#78350f" strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="8" y="33" width="32" height="7" rx="2" fill="#f59e0b" stroke="#78350f" strokeWidth="2" />
          <circle cx="24" cy="28" r="3.5" fill="#ef4444" />
        </svg>
      );
  }
}

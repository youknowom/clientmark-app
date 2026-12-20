import React from 'react'

/**
 * NavbarWinterVignette — Playful yet refined seasonal winter scene
 * tucked into the empty horizontal spaces of the floating pill navbar:
 * - Soft snowy ground drift along the bottom rim
 * - Left gap: Christmas pine trees with twinkling ornaments, tiny bundled-up
 *   person & snowman
 * - Right gap: Small reindeer, pine tree & winter bird
 */
export function NavbarWinterVignette({ active = true }) {
  if (!active) return null

  return (
    <div className="mj-nav-winter-layer" aria-hidden="true">
      {/* Subtle snowy ground drift across bottom rim */}
      <svg
        className="mj-nav-snow-floor"
        viewBox="0 0 1200 22"
        preserveAspectRatio="none"
      >
        <path
          d="M0 14 Q140 6 290 13 T610 12 T920 14 T1200 11 L1200 22 L0 22 Z"
          fill="rgba(226, 232, 240, 0.55)"
        />
        <path
          d="M0 17 Q180 11 360 16 T760 15 T1200 16 L1200 22 L0 22 Z"
          fill="rgba(241, 245, 249, 0.85)"
        />
      </svg>

      {/* LEFT GAP SCENE: Pine Trees + Tiny Person + Snowman */}
      <svg
        className="mj-nav-scene-left"
        viewBox="0 0 210 56"
        fill="none"
      >
        {/* Back pine tree */}
        <g transform="translate(14, 10)" opacity="0.88">
          <polygon points="14,3 3,21 25,21" fill="#2F5C42" />
          <polygon points="14,11 1,31 27,31" fill="#0E3B31" />
          <polygon points="14,20 -1,41 29,41" fill="#0E3B31" />
          {/* Snow tips */}
          <path d="M14 3 L10 10 Q14 12 18 10 Z" fill="#FFFFFF" opacity="0.9" />
          <rect x="12" y="41" width="4" height="5" rx="1" fill="#635D4E" />
          {/* Star + ornaments */}
          <circle cx="14" cy="2" r="2" fill="#E3A94F" className="mj-twinkle" />
          <circle cx="10" cy="24" r="1.5" fill="#E05E3A" className="mj-twinkle-delay" />
          <circle cx="18" cy="32" r="1.5" fill="#18E299" className="mj-twinkle" />
        </g>

        {/* Smaller foreground pine */}
        <g transform="translate(46, 20)" opacity="0.82">
          <polygon points="10,2 2,16 18,16" fill="#0FA76E" />
          <polygon points="10,10 0,27 20,27" fill="#2F5C42" />
          <rect x="8.5" y="27" width="3" height="4" rx="1" fill="#635D4E" />
          <circle cx="10" cy="18" r="1.3" fill="#E3A94F" className="mj-twinkle-delay" />
        </g>

        {/* Tiny bundled-up winter person waving */}
        <g transform="translate(76, 22)">
          {/* Boots/legs */}
          <line x1="6" y1="22" x2="5" y2="29" stroke="#26251F" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="10" y1="22" x2="11" y2="29" stroke="#26251F" strokeWidth="2.2" strokeLinecap="round" />
          {/* Coat */}
          <path d="M3 13 C3 10, 13 10, 13 13 L14 23 L2 23 Z" fill="#0E3B31" />
          {/* Scarf */}
          <rect x="4" y="10.5" width="8" height="2.4" rx="1.2" fill="#E05E3A" />
          {/* Waving arm */}
          <line x1="12" y1="14" x2="17" y2="9" stroke="#0E3B31" strokeWidth="2" strokeLinecap="round" />
          {/* Head + beanie */}
          <circle cx="8" cy="7.5" r="3.4" fill="#FDE68A" opacity="0.92" />
          <path d="M4.5 6.8 C5 3.5, 11 3.5, 11.5 6.8 Z" fill="#E05E3A" />
          <circle cx="8" cy="3.2" r="1.3" fill="#FFFFFF" />
        </g>

        {/* Cute mini snowman */}
        <g transform="translate(103, 21)">
          <circle cx="9" cy="23" r="6.2" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.9" />
          <circle cx="9" cy="14" r="4.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.9" />
          {/* Scarf */}
          <rect x="5.2" y="17.2" width="7.6" height="2.1" rx="1" fill="#0FA76E" />
          {/* Carrot nose & eyes */}
          <circle cx="7.6" cy="13" r="0.65" fill="#0D0D0D" />
          <circle cx="10.4" cy="13" r="0.65" fill="#0D0D0D" />
          <polygon points="9,14 13,14.7 9,15.3" fill="#E05E3A" />
          {/* Tiny top hat */}
          <rect x="5" y="9" width="8" height="1.5" rx="0.7" fill="#26251F" />
          <rect x="6.5" y="5.5" width="5" height="3.8" rx="0.7" fill="#26251F" />
        </g>

        {/* Tiny drifting sparkles */}
        <circle cx="138" cy="14" r="1.6" fill="#94A3B8" opacity="0.55" className="mj-twinkle" />
        <circle cx="158" cy="24" r="1.3" fill="#0FA76E" opacity="0.45" className="mj-twinkle-delay" />
      </svg>

      {/* RIGHT GAP SCENE: Small Reindeer + Pine Tree + Winter Bird */}
      <svg
        className="mj-nav-scene-right"
        viewBox="0 0 185 56"
        fill="none"
      >
        {/* Small pine tree */}
        <g transform="translate(124, 15)" opacity="0.85">
          <polygon points="12,2 3,18 21,18" fill="#0FA76E" />
          <polygon points="12,10 1,30 23,30" fill="#0E3B31" />
          <rect x="10" y="30" width="4" height="5" rx="1" fill="#635D4E" />
          <circle cx="12" cy="1.5" r="1.8" fill="#E3A94F" className="mj-twinkle" />
          <circle cx="8" cy="22" r="1.4" fill="#E05E3A" className="mj-twinkle-delay" />
        </g>

        {/* Cute minimalist reindeer */}
        <g transform="translate(66, 20)">
          {/* Legs */}
          <line x1="9" y1="22" x2="8" y2="30" stroke="#785233" strokeWidth="2" strokeLinecap="round" />
          <line x1="13" y1="22" x2="14" y2="30" stroke="#785233" strokeWidth="2" strokeLinecap="round" />
          <line x1="21" y1="22" x2="20" y2="30" stroke="#785233" strokeWidth="2" strokeLinecap="round" />
          <line x1="25" y1="22" x2="26" y2="30" stroke="#785233" strokeWidth="2" strokeLinecap="round" />
          {/* Body */}
          <rect x="7" y="14" width="21" height="10" rx="5" fill="#9A6B44" />
          {/* Tail */}
          <circle cx="28.5" cy="16.5" r="1.8" fill="#FFFFFF" />
          {/* Neck & Head */}
          <path d="M9 17 L6 9 L12 8 L14 16 Z" fill="#9A6B44" />
          <ellipse cx="6.5" cy="9" rx="4.6" ry="3.4" fill="#9A6B44" />
          {/* Festive collar */}
          <rect x="7.5" y="13.5" width="6" height="2" rx="1" fill="#0FA76E" />
          {/* Antlers */}
          <path d="M8 6 L7 1.5 M7 3.5 L4.5 2.5 M10.5 6 L12 1.5 M11.5 3.5 L14 2.8" stroke="#635D4E" strokeWidth="1.3" strokeLinecap="round" />
          {/* Eye & glowing red nose */}
          <circle cx="5.8" cy="8.2" r="0.7" fill="#0D0D0D" />
          <circle cx="2" cy="9.2" r="1.7" fill="#E05E3A" className="mj-twinkle" />
        </g>

        {/* Tiny winter robin bird */}
        <g transform="translate(36, 34)">
          <ellipse cx="7" cy="7" rx="5" ry="3.8" fill="#64748B" />
          <ellipse cx="5.5" cy="7.8" rx="2.8" ry="2.2" fill="#E05E3A" />
          <circle cx="3.8" cy="5.8" r="0.65" fill="#0D0D0D" />
          <polygon points="2,6.5 -0.8,7.2 2,8" fill="#E3A94F" />
          <line x1="6" y1="10.5" x2="6" y2="14" stroke="#26251F" strokeWidth="1.1" />
          <line x1="8.5" y1="10.5" x2="8.5" y2="14" stroke="#26251F" strokeWidth="1.1" />
        </g>

        <circle cx="18" cy="20" r="1.5" fill="#94A3B8" opacity="0.55" className="mj-twinkle-delay" />
        <circle cx="162" cy="18" r="1.4" fill="#0FA76E" opacity="0.45" className="mj-twinkle" />
      </svg>
    </div>
  )
}

export default NavbarWinterVignette

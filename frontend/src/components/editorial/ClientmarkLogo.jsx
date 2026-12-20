import React, { useState } from 'react'

/**
 * Clientmark Master Logo — Hexagonal 'C' + Checkmark Apex
 * Pairs with Anthropic-style crisp SVG stroke-draw animation on mount & hover.
 * Optional `festive` prop adds a subtle Santa cap + snow dusting for Winter mode.
 */
export function ClientmarkLogo({ size = 28, showWordmark = true, light = false, festive = false }) {
  const [hoverTick, setHoverTick] = useState(0)

  return (
    <span
      className="cm-logo-wrap"
      onMouseEnter={() => setHoverTick((t) => t + 1)}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="cm-logo-svg"
        style={{ overflow: 'visible' }}
        aria-hidden="true"
      >
        {/* Hexagonal 'C' frame */}
        <path
          d="M23.5 9.2 L16 4.8 L6.8 10.1 L6.8 21.9 L16 27.2 L23.5 22.8"
          stroke={light ? '#F8F1DF' : '#0E3B31'}
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength="100"
          className="cm-logo-hex"
        />
        {/* Emerald milestone checkmark cutting cleanly through the opening */}
        <path
          key={hoverTick}
          d="M13.5 16.4 L17.4 20.3 L27.2 10.6"
          stroke={light ? '#18E299' : '#0FA76E'}
          strokeWidth="4.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength="100"
          className="cm-logo-check"
        />

        {/* Festive Winter Snow Dusting + Santa Cap */}
        {festive && (
          <g className="cm-logo-festive">
            {/* Subtle snow dusting on top-right edge of C */}
            <path
              d="M17.2 4.2 Q20.5 5.4 23.8 7.8"
              stroke="#FFFFFF"
              strokeWidth="2.1"
              strokeLinecap="round"
              opacity="0.95"
            />
            {/* Tilted Santa Cap perched on top-left peak */}
            <g transform="translate(0.5, -5.8) rotate(-14 11 10)">
              {/* Red hat cone */}
              <path
                d="M5.5 11.5 C6.8 4.8, 12.2 2.4, 17.5 6.8 C15.2 8.2, 14.5 9.6, 15.6 11.5 Z"
                fill="#E05E3A"
                stroke="#B83B1B"
                strokeWidth="0.6"
              />
              {/* Fluffy white brim */}
              <rect
                x="4.5"
                y="10.4"
                width="12"
                height="3.2"
                rx="1.6"
                fill="#FFFFFF"
                stroke="#E2E8F0"
                strokeWidth="0.6"
              />
              {/* White pom-pom */}
              <circle
                cx="17.8"
                cy="6.8"
                r="2.1"
                fill="#FFFFFF"
                stroke="#E2E8F0"
                strokeWidth="0.6"
              />
            </g>
          </g>
        )}
      </svg>

      {showWordmark && (
        <span
          style={{
            fontFamily: "var(--font-display, 'Sora', sans-serif)",
            fontWeight: 700,
            fontSize: size >= 28 ? '17.5px' : '16px',
            letterSpacing: '-0.03em',
            color: light ? '#F8F1DF' : '#0D0D0D',
            lineHeight: 1,
          }}
        >
          Client<span style={{ color: light ? '#18E299' : '#0FA76E' }}>mark</span>
        </span>
      )}
    </span>
  )
}

export default ClientmarkLogo

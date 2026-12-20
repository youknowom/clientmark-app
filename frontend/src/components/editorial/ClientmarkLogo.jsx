import React, { useState } from 'react'

/**
 * Clientmark Master Logo — Hexagonal 'C' + Checkmark Apex
 * Pairs with Anthropic-style crisp SVG stroke-draw animation on mount & hover.
 */
export function ClientmarkLogo({ size = 28, showWordmark = true, light = false }) {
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

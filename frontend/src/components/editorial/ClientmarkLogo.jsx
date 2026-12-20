import React, { useState } from 'react'

/**
 * Clientmark Master Logo — Hexagonal 'C' + Checkmark Apex
 * `festive` adds a properly proportioned, non-jumping Santa cap + soft snow
 * resting naturally on top of the Hexagonal 'C'.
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

        {/* Proper, Smoothly Swaying Santa Cap (No Jumping) */}
        {festive && (
          <g transform="translate(-0.5, -7)">
            <g className="cm-cap-group">
              {/* Subtle base shadow */}
              <ellipse cx="12" cy="12.4" rx="8.8" ry="1.6" fill="rgba(0,0,0,0.28)" />
              {/* Cap cone */}
              <path
                d="M3.2 11.8 C5.2 1.4, 14.5 -1.4, 23.2 4.8 C19.8 7.4, 18.2 9.4, 19.8 11.8 Z"
                fill="#E05E3A"
                stroke="#A83214"
                strokeWidth="0.65"
              />
              {/* Soft fabric highlight */}
              <path
                d="M7.4 9.5 C9.4 4.2, 14.2 2.6, 18.2 4.9"
                stroke="rgba(255,255,255,0.34)"
                strokeWidth="1.15"
                strokeLinecap="round"
                fill="none"
              />
              {/* Fluffy white brim */}
              <rect
                x="1.8"
                y="10.4"
                width="18.6"
                height="4.4"
                rx="2.2"
                fill="#FFFFFF"
                stroke="#CBD5E1"
                strokeWidth="0.65"
              />
              {/* Smooth pom-pom */}
              <circle
                cx="23.4"
                cy="5"
                r="3.1"
                fill="#FFFFFF"
                stroke="#CBD5E1"
                strokeWidth="0.65"
                className="cm-cap-pom"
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
            color: light ? '#F8FAFC' : '#0D0D0D',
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

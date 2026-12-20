import React, { useState } from 'react'

/**
 * Clientmark Master Brand Monogram & Wordmark — Hexagonal 'C' + Checkmark Apex
 * Unified across auth screens, sidebar, and marketing pages with crisp SVG stroke animation.
 */
export const ClientmarkMark = ({
  size = 32,
  className = '',
  style,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`cm-logo-svg ${className}`}
      style={{
        display: 'inline-block',
        verticalAlign: 'middle',
        flexShrink: 0,
        ...style,
      }}
    >
      <path
        d="M23.5 9.2 L16 4.8 L6.8 10.1 L6.8 21.9 L16 27.2 L23.5 22.8"
        stroke="var(--cm-primary, #0E3B31)"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength="100"
        className="cm-logo-hex"
      />
      <path
        d="M13.5 16.4 L17.4 20.3 L27.2 10.6"
        stroke="var(--cm-brand-500, #0FA76E)"
        strokeWidth="4.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength="100"
        className="cm-logo-check"
      />
    </svg>
  )
}

export const ClientmarkLogo = ({
  size = 32,
  showWordmark = true,
  wordmarkColor,
  tagline = null,
  className = '',
  style,
  ...props
}) => {
  const [hoverTick, setHoverTick] = useState(0)

  return (
    <div
      className={`cm-logo-wrap ${className}`}
      onMouseEnter={() => setHoverTick((t) => t + 1)}
      style={{
        userSelect: 'none',
        display: 'inline-flex',
        alignItems: 'center',
        gap: `${Math.max(8, Math.round(size * 0.3))}px`,
        ...style,
      }}
      {...props}
    >
      <ClientmarkMark key={hoverTick} size={size} />

      {showWordmark && (
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
          <div
            style={{
              fontFamily: "var(--font-display, 'Sora', sans-serif)",
              fontSize: `${Math.round(size * 0.56)}px`,
              letterSpacing: '-0.03em',
              lineHeight: 1,
              color: wordmarkColor || '#0D0D0D',
              display: 'flex',
              alignItems: 'center',
              fontWeight: 700,
            }}
          >
            <span>Client</span>
            <span style={{ color: 'var(--cm-brand-500, #0FA76E)' }}>mark</span>
          </div>
          {tagline && (
            <span
              style={{
                fontSize: `${Math.max(9, Math.round(size * 0.28))}px`,
                fontWeight: 600,
                color: '#8A857A',
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                marginTop: '3px',
              }}
            >
              {tagline}
            </span>
          )}
        </div>
      )}
    </div>
  )
}

export default ClientmarkLogo

import React from 'react'

/**
 * Animated Clientmark AI Logo
 * Pure geometric product-sync mark: Clientmark's closed hexagonal shield
 * paired with an animated emerald AI neural spark & orbiting pulse node.
 */
export const ClientmarkAiLogo = ({
  size = 32,
  variant = 'badge', // 'badge' | 'hero' | 'launcher' | 'bare'
  animated = true,
  className = '',
}) => {
  const uid = React.useId().replace(/:/g, '')

  if (variant === 'hero') {
    return (
      <div
        className={`cm-ai-logo-hero ${className}`}
        style={{
          width: size,
          height: size,
          position: 'relative',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg
          width={size}
          height={size}
          viewBox="0 0 80 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          style={{ overflow: 'visible' }}
        >
          <defs>
            <linearGradient id={`cmAiBg-${uid}`} x1="8" y1="8" x2="72" y2="72" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0E3B31" />
              <stop offset="100%" stopColor="#0FA76E" />
            </linearGradient>
            <linearGradient id={`cmAiSpark-${uid}`} x1="28" y1="24" x2="54" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#A7F3D0" />
            </linearGradient>
          </defs>

          {/* Rotating dashed halo ring */}
          <circle
            cx="40"
            cy="40"
            r="36"
            stroke="#0FA76E"
            strokeOpacity="0.28"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          >
            {animated && (
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="0 40 40"
                to="360 40 40"
                dur="14s"
                repeatCount="indefinite"
              />
            )}
          </circle>

          {/* Orbiting emerald AI node */}
          {animated && (
            <g>
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="0 40 40"
                to="360 40 40"
                dur="4.2s"
                repeatCount="indefinite"
              />
              <circle cx="40" cy="4" r="3.2" fill="#0FA76E" />
              <circle cx="40" cy="4" r="6" fill="#0FA76E" fillOpacity="0.22" />
            </g>
          )}

          {/* Core emerald squircle */}
          <rect x="12" y="12" width="56" height="56" rx="18" fill={`url(#cmAiBg-${uid})`} />
          <rect
            x="12.75"
            y="12.75"
            width="54.5"
            height="54.5"
            rx="17.25"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="1.5"
          />

          {/* Closed Clientmark Geometric Hexagon */}
          <polygon
            points="40,22.5 55,31.2 55,48.8 40,57.5 25,48.8 25,31.2"
            stroke="rgba(255,255,255,0.9)"
            strokeWidth="2.6"
            strokeLinejoin="round"
            fill="rgba(255,255,255,0.06)"
          />

          {/* Centered Animated AI 4-point Spark */}
          <g style={{ transformOrigin: '40px 40px' }}>
            {animated && (
              <animateTransform
                attributeName="transform"
                type="scale"
                values="1;1.16;1"
                dur="2.2s"
                repeatCount="indefinite"
              />
            )}
            <path
              d="M40 29.5L42.3 37.7L50.5 40L42.3 42.3L40 50.5L37.7 42.3L29.5 40L37.7 37.7L40 29.5Z"
              fill={`url(#cmAiSpark-${uid})`}
            />
          </g>

          {/* Secondary sync pulse node */}
          <circle cx="51" cy="29" r="2.1" fill="#A7F3D0">
            {animated && (
              <animate attributeName="opacity" values="0.35;1;0.35" dur="1.8s" repeatCount="indefinite" />
            )}
          </circle>
        </svg>
      </div>
    )
  }

  if (variant === 'launcher') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <polygon
          points="16,3.5 26.8,9.8 26.8,22.2 16,28.5 5.2,22.2 5.2,9.8"
          stroke="rgba(255,255,255,0.92)"
          strokeWidth="2"
          strokeLinejoin="round"
          fill="rgba(255,255,255,0.08)"
        />
        <path
          d="M16 9L17.6 14.4L23 16L17.6 17.6L16 23L14.4 17.6L9 16L14.4 14.4L16 9Z"
          fill="#A7F3D0"
        >
          {animated && (
            <animate attributeName="opacity" values="0.75;1;0.75" dur="2s" repeatCount="indefinite" />
          )}
        </path>
        <circle cx="23.5" cy="8.5" r="1.7" fill="#6EE7B7">
          {animated && (
            <animate attributeName="opacity" values="0.35;1;0.35" dur="1.5s" repeatCount="indefinite" />
          )}
        </circle>
      </svg>
    )
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`cmAiBadge-${uid}`} x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0E3B31" />
          <stop offset="100%" stopColor="#145344" />
        </linearGradient>
      </defs>
      {variant === 'badge' && (
        <>
          <rect x="1" y="1" width="34" height="34" rx="10" fill={`url(#cmAiBadge-${uid})`} />
          <rect x="1.5" y="1.5" width="33" height="33" rx="9.5" stroke="rgba(167,243,208,0.22)" />
        </>
      )}
      <polygon
        points="18,7.5 27,12.7 27,23.3 18,28.5 9,23.3 9,12.7"
        stroke={variant === 'bare' ? '#0E3B31' : 'rgba(255,255,255,0.9)'}
        strokeWidth="2"
        strokeLinejoin="round"
        fill="rgba(15,167,110,0.12)"
      />
      <path
        d="M18 11.8L19.4 16.6L24.2 18L19.4 19.4L18 24.2L16.6 19.4L11.8 18L16.6 16.6L18 11.8Z"
        fill="#0FA76E"
      >
        {animated && (
          <animate attributeName="opacity" values="0.75;1;0.75" dur="2.2s" repeatCount="indefinite" />
        )}
      </path>
      <circle cx="25.5" cy="10.5" r="1.4" fill="#6EE7B7">
        {animated && (
          <animate attributeName="opacity" values="0.3;1;0.3" dur="1.6s" repeatCount="indefinite" />
        )}
      </circle>
    </svg>
  )
}

export default ClientmarkAiLogo

import React from 'react'

/**
 * Ambient SVG workflow backdrop for Auth left panels.
 * Mirrors the landing page's living pipeline flow with curved emerald & amber paths,
 * traveling data particles, and softly pulsing nodes.
 */
export const AuthFlowBackdrop = () => {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 600 900"
      preserveAspectRatio="xMidYMid slice"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 1,
        pointerEvents: 'none',
        opacity: 0.72,
      }}
    >
      <defs>
        <linearGradient id="authFlowEmerald" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0FA76E" stopOpacity="0.06" />
          <stop offset="50%" stopColor="#0FA76E" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#0E3B31" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id="authFlowAmber" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#E3A94F" stopOpacity="0.05" />
          <stop offset="55%" stopColor="#E3A94F" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#0FA76E" stopOpacity="0.06" />
        </linearGradient>
        <radialGradient id="authNodeGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0FA76E" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#0FA76E" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Curved Workflow Paths */}
      <path
        id="auth-path-1"
        d="M -30 160 C 180 120, 260 320, 480 280 C 560 265, 610 210, 640 190"
        fill="none"
        stroke="url(#authFlowEmerald)"
        strokeWidth="1.6"
        strokeDasharray="6 6"
      />
      <path
        id="auth-path-2"
        d="M 630 390 C 440 430, 320 560, 140 530 C 40 515, -10 580, -40 620"
        fill="none"
        stroke="url(#authFlowAmber)"
        strokeWidth="1.5"
      />
      <path
        id="auth-path-3"
        d="M -20 740 C 140 690, 290 790, 460 720 C 540 685, 590 740, 630 770"
        fill="none"
        stroke="url(#authFlowEmerald)"
        strokeWidth="1.5"
      />

      {/* Glowing Junction Nodes */}
      <g>
        <circle cx="480" cy="280" r="18" fill="url(#authNodeGlow)" />
        <circle cx="480" cy="280" r="4" fill="#0FA76E" fillOpacity="0.65">
          <animate attributeName="r" values="3.5;5.5;3.5" dur="3.4s" repeatCount="indefinite" />
        </circle>
      </g>

      <g>
        <circle cx="140" cy="530" r="16" fill="url(#authNodeGlow)" />
        <circle cx="140" cy="530" r="3.5" fill="#E3A94F" fillOpacity="0.75">
          <animate attributeName="r" values="3;5;3" dur="4s" repeatCount="indefinite" />
        </circle>
      </g>

      <g>
        <circle cx="460" cy="720" r="18" fill="url(#authNodeGlow)" />
        <circle cx="460" cy="720" r="4" fill="#0FA76E" fillOpacity="0.65">
          <animate attributeName="r" values="3.5;5.2;3.5" dur="3.8s" repeatCount="indefinite" />
        </circle>
      </g>

      {/* Traveling Workflow Particles */}
      <circle r="3.6" fill="#0FA76E" fillOpacity="0.85">
        <animateMotion dur="7.5s" repeatCount="indefinite">
          <mpath href="#auth-path-1" />
        </animateMotion>
      </circle>
      <circle r="2.4" fill="#0E3B31" fillOpacity="0.45">
        <animateMotion dur="7.5s" begin="3.6s" repeatCount="indefinite">
          <mpath href="#auth-path-1" />
        </animateMotion>
      </circle>

      <circle r="3.4" fill="#E3A94F" fillOpacity="0.85">
        <animateMotion dur="8.5s" repeatCount="indefinite">
          <mpath href="#auth-path-2" />
        </animateMotion>
      </circle>

      <circle r="3.6" fill="#0FA76E" fillOpacity="0.85">
        <animateMotion dur="6.8s" begin="1.2s" repeatCount="indefinite">
          <mpath href="#auth-path-3" />
        </animateMotion>
      </circle>
    </svg>
  )
}

export default AuthFlowBackdrop

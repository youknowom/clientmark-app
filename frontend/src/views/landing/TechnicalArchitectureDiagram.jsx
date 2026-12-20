import React, { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger)

/**
 * TechnicalArchitectureDiagram — Verified Multi-Tenant Security & Isolation
 * 
 * Verifiable Architectural Facts:
 * 1. Compound Indexing on (tenantId + _id) guarantees zero cross-tenant leakage.
 * 2. Deterministic middleware gate: verifyToken -> checkPermission(atomicPrivilege).
 * 3. Client Portal Gateway: SHA-256 tokenized lookup without credential fatigue.
 */
export default function TechnicalArchitectureDiagram() {
  const containerRef = useRef(null)

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (prefersReduced) return

      // Animate line connectors drawing across the architecture diagram
      gsap.fromTo(
        '.arch-connector-path',
        { strokeDashoffset: 300, strokeDasharray: 300 },
        {
          strokeDashoffset: 0,
          duration: 1.5,
          ease: 'power2.out',
          stagger: 0.2,
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 75%',
          },
        }
      )

      gsap.from('.arch-node-box', {
        y: 20,
        opacity: 0,
        duration: 0.6,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 75%',
        },
      })
    },
    { scope: containerRef }
  )

  return (
    <div ref={containerRef} style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 24px' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <div className="saas-pill" style={{ display: 'inline-flex', marginBottom: '12px' }}>
          <span className="saas-pulse-dot" style={{ background: '#38BDF8' }} />
          <span style={{ fontSize: '11px', fontWeight: 600, color: '#E2E8F0' }}>
            Multi-Tenant Security Architecture
          </span>
        </div>
        <h2 className="saas-h2">
          Strict Multi-Tenant Isolation by Design. <br />
          <span className="saas-accent-text">Verifiable at the database and middleware layers.</span>
        </h2>
        <p className="saas-lead" style={{ maxWidth: '720px', margin: '14px auto 0' }}>
          Every query, mutation, and client preview request is bounded by deterministic tenancy constraints.
          Zero shared tables without compound keys.
        </p>
      </div>

      {/* Interactive Architectural Canvas */}
      <div
        style={{
          background: '#0B0E15',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '16px',
          padding: '36px 28px',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.6)',
          position: 'relative',
        }}
      >
        {/* Top Architecture Specs Row */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '20px',
            marginBottom: '36px',
          }}
        >
          {/* Node 1: Ingestion & Auth Gate */}
          <div
            className="arch-node-box"
            style={{
              background: '#121622',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              borderRadius: '10px',
              padding: '20px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#38BDF8' }} />
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#38BDF8', fontFamily: 'var(--cm-font-mono)' }}>
                LAYER 01 // AUTHENTICATION GATE
              </span>
            </div>
            <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#FFFFFF', margin: 0 }}>
              Deterministic Middleware Gate
            </h4>
            <p style={{ fontSize: '12.5px', color: '#94A3B8', marginTop: '8px', lineHeight: 1.5 }}>
              Requests validate JWT signature, verify active workspace tenant membership, and match atomic permissions before hitting route controllers.
            </p>
            <div style={{ marginTop: '14px', background: 'rgba(0, 0, 0, 0.3)', padding: '10px', borderRadius: '6px', fontSize: '11px', fontFamily: 'var(--cm-font-mono)', color: '#38BDF8' }}>
              verifyToken() ➔ checkPermission()
            </div>
          </div>

          {/* Node 2: Database Partitioning */}
          <div
            className="arch-node-box"
            style={{
              background: '#121622',
              border: '1px solid rgba(255, 87, 52, 0.3)',
              borderRadius: '10px',
              padding: '20px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#FF5734' }} />
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#FF5734', fontFamily: 'var(--cm-font-mono)' }}>
                LAYER 02 // DATA SHARD ISOLATION
              </span>
            </div>
            <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#FFFFFF', margin: 0 }}>
              Compound Tenant Indexing
            </h4>
            <p style={{ fontSize: '12.5px', color: '#94A3B8', marginTop: '8px', lineHeight: 1.5 }}>
              Every MongoDB document (Lead, Pipeline, Project, Stage) enforces compound indexing on <code>{`{ tenantId: 1, _id: 1 }`}</code>.
            </p>
            <div style={{ marginTop: '14px', background: 'rgba(0, 0, 0, 0.3)', padding: '10px', borderRadius: '6px', fontSize: '11px', fontFamily: 'var(--cm-font-mono)', color: '#FF5734' }}>
              db.leads.createIndex({`{ tenantId: 1 }`})
            </div>
          </div>

          {/* Node 3: Client Portal Token Isolation */}
          <div
            className="arch-node-box"
            style={{
              background: '#121622',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              borderRadius: '10px',
              padding: '20px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10B981' }} />
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#10B981', fontFamily: 'var(--cm-font-mono)' }}>
                LAYER 03 // CLIENT PORTAL GATEWAY
              </span>
            </div>
            <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#FFFFFF', margin: 0 }}>
              SHA-256 Tokenized Access
            </h4>
            <p style={{ fontSize: '12.5px', color: '#94A3B8', marginTop: '8px', lineHeight: 1.5 }}>
              External clients view delivery milestones through cryptographically salted tokens. Client never sees internal CRM notes or profit margins.
            </p>
            <div style={{ marginTop: '14px', background: 'rgba(0, 0, 0, 0.3)', padding: '10px', borderRadius: '6px', fontSize: '11px', fontFamily: 'var(--cm-font-mono)', color: '#10B981' }}>
              /project-preview/:token (Salted SHA-256)
            </div>
          </div>
        </div>

        {/* Technical Flow SVG Diagram with DrawSVG Line Animation */}
        <div
          style={{
            background: '#07090E',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            borderRadius: '10px',
            padding: '24px',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <span style={{ fontSize: '12px', color: '#94A3B8', fontFamily: 'var(--cm-font-mono)' }}>
              TRANSACTION FLOW TELEMETRY
            </span>
            <span style={{ fontSize: '11px', color: '#10B981', background: 'rgba(16, 185, 129, 0.1)', padding: '2px 8px', borderRadius: '4px', fontFamily: 'var(--cm-font-mono)' }}>
              Zero Shared Data Leakage
            </span>
          </div>

          <svg width="100%" height="90" viewBox="0 0 900 90" fill="none" style={{ overflow: 'visible' }}>
            {/* Horizontal Connector Line */}
            <path
              className="arch-connector-path"
              d="M 50 45 L 850 45"
              stroke="rgba(255, 255, 255, 0.15)"
              strokeWidth="2"
              strokeDasharray="6 6"
            />
            {/* Active Highlight Line */}
            <path
              className="arch-connector-path"
              d="M 50 45 L 850 45"
              stroke="url(#lineGradient)"
              strokeWidth="2.5"
            />

            {/* Gradient */}
            <defs>
              <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="50%" stopColor="#FF5734" />
                <stop offset="100%" stopColor="#10B981" />
              </linearGradient>
            </defs>

            {/* Key Nodes on Diagram */}
            <g transform="translate(100, 45)">
              <circle r="8" fill="#38BDF8" />
              <circle r="14" stroke="#38BDF8" strokeWidth="1" opacity="0.4" />
              <text y="28" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily="var(--cm-font-mono)">Client Request</text>
            </g>

            <g transform="translate(350, 45)">
              <circle r="8" fill="#FF5734" />
              <circle r="14" stroke="#FF5734" strokeWidth="1" opacity="0.4" />
              <text y="28" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily="var(--cm-font-mono)">tenantId Auth Gate</text>
            </g>

            <g transform="translate(600, 45)">
              <circle r="8" fill="#8B5CF6" />
              <circle r="14" stroke="#8B5CF6" strokeWidth="1" opacity="0.4" />
              <text y="28" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily="var(--cm-font-mono)">Role Perm Check</text>
            </g>

            <g transform="translate(800, 45)">
              <circle r="8" fill="#10B981" />
              <circle r="14" stroke="#10B981" strokeWidth="1" opacity="0.4" />
              <text y="28" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily="var(--cm-font-mono)">Scoped Shard</text>
            </g>
          </svg>
        </div>
      </div>
    </div>
  )
}

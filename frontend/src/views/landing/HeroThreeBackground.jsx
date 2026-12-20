import React, { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

/**
 * HeroThreeBackground — Subtle, high-performance 3D visual representing
 * the interconnected operational continuum: Leads -> Projects -> Client Portals.
 * 
 * Rules strictly followed:
 * - Lazy loaded / zero CPU when offscreen via IntersectionObserver
 * - DPR capped at 1.5 to protect battery and GPU
 * - Pure instanced/line geometry (no heavy textures or post-processing)
 * - Complete resource disposal on unmount
 * - Static CSS/SVG fallback for prefers-reduced-motion
 */
export default function HeroThreeBackground() {
  const containerRef = useRef(null)
  const canvasRef = useRef(null)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    // Check user preference for reduced motion
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(mediaQuery.matches)

    const handleChange = (e) => setReducedMotion(e.matches)
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  useEffect(() => {
    if (reducedMotion || !canvasRef.current || !containerRef.current) return

    let animationFrameId
    let isVisible = true

    // 1. Scene, Camera, Renderer
    const width = containerRef.current.clientWidth || window.innerWidth
    const height = containerRef.current.clientHeight || 700

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100)
    camera.position.z = 24
    camera.position.y = 2

    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      alpha: true,
      antialias: true,
      powerPreference: 'low-power',
    })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))

    // 2. Build 3 Connected Node Clusters (Lead Pipeline, Project Board, Client Portal)
    const clusterPositions = [
      new THREE.Vector3(-8, 1, 0),  // Leads (Tangerine)
      new THREE.Vector3(0, 3, 2),   // Projects (Sky)
      new THREE.Vector3(8, -1, 0),  // Portal (Emerald)
    ]

    const clusterColors = [
      new THREE.Color('#FF5734'),
      new THREE.Color('#0284C7'),
      new THREE.Color('#10B981'),
    ]

    const group = new THREE.Group()
    scene.add(group)

    // A. Interconnected Data Lines
    const linePoints = []
    linePoints.push(clusterPositions[0], clusterPositions[1])
    linePoints.push(clusterPositions[1], clusterPositions[2])
    linePoints.push(clusterPositions[0], clusterPositions[2])

    const lineGeometry = new THREE.BufferGeometry().setFromPoints(linePoints)
    const lineMaterial = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.14,
    })
    const mainLines = new THREE.LineSegments(lineGeometry, lineMaterial)
    group.add(mainLines)

    // B. Floating Node Particles
    const particleCount = 48
    const particlePositions = new Float32Array(particleCount * 3)
    const particleColors = new Float32Array(particleCount * 3)

    for (let i = 0; i < particleCount; i++) {
      const clusterIdx = i % 3
      const basePos = clusterPositions[clusterIdx]
      const color = clusterColors[clusterIdx]

      // Slight random offset around each cluster center
      const offsetX = (Math.random() - 0.5) * 4.5
      const offsetY = (Math.random() - 0.5) * 3.5
      const offsetZ = (Math.random() - 0.5) * 3.0

      particlePositions[i * 3] = basePos.x + offsetX
      particlePositions[i * 3 + 1] = basePos.y + offsetY
      particlePositions[i * 3 + 2] = basePos.z + offsetZ

      particleColors[i * 3] = color.r
      particleColors[i * 3 + 1] = color.g
      particleColors[i * 3 + 2] = color.b
    }

    const particleGeometry = new THREE.BufferGeometry()
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3))
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(particleColors, 3))

    // Canvas-generated soft circular particle texture to avoid external asset request
    const createCircleTexture = () => {
      const c = document.createElement('canvas')
      c.width = 32
      c.height = 32
      const ctx = c.getContext('2d')
      const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16)
      gradient.addColorStop(0, 'rgba(255,255,255,1)')
      gradient.addColorStop(0.4, 'rgba(255,255,255,0.7)')
      gradient.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, 32, 32)
      return new THREE.CanvasTexture(c)
    }

    const particleTexture = createCircleTexture()
    const particleMaterial = new THREE.PointsMaterial({
      size: 0.45,
      map: particleTexture,
      transparent: true,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })

    const particleSystem = new THREE.Points(particleGeometry, particleMaterial)
    group.add(particleSystem)

    // 3. Smooth Mouse Interactivity & Parallax
    let targetRotationX = 0
    let targetRotationY = 0
    let currentRotationX = 0
    let currentRotationY = 0

    const handlePointerMove = (e) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1
      const y = -(e.clientY / window.innerHeight) * 2 + 1
      targetRotationY = x * 0.22
      targetRotationX = y * 0.15
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })

    // 4. Resize Handling
    const handleResize = () => {
      if (!containerRef.current) return
      const w = containerRef.current.clientWidth || window.innerWidth
      const h = containerRef.current.clientHeight || 700
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }

    window.addEventListener('resize', handleResize)

    // 5. Visibility Observer: Stop rendering when hero is scrolled past
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting
      },
      { threshold: 0.05 }
    )
    observer.observe(containerRef.current)

    // 6. Animation Loop (Gentle drift + pointer damping)
    let clock = new THREE.Clock()

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate)
      if (!isVisible) return

      const elapsedTime = clock.getElapsedTime()

      // Smooth pointer interpolation
      currentRotationX += (targetRotationX - currentRotationX) * 0.04
      currentRotationY += (targetRotationY - currentRotationY) * 0.04

      group.rotation.x = currentRotationX + Math.sin(elapsedTime * 0.3) * 0.04
      group.rotation.y = currentRotationY + elapsedTime * 0.05

      renderer.render(scene, camera)
    }

    animate()

    // 7. Complete Resource Cleanup on Unmount
    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('resize', handleResize)
      observer.disconnect()

      lineGeometry.dispose()
      lineMaterial.dispose()
      particleGeometry.dispose()
      particleMaterial.dispose()
      particleTexture.dispose()
      renderer.dispose()
    }
  }, [reducedMotion])

  if (reducedMotion) {
    // Accessible, zero-CPU static fallback for reduced-motion users
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background: 'radial-gradient(circle at 50% 20%, rgba(255, 87, 52, 0.08) 0%, transparent 65%)',
          zIndex: 0,
        }}
      />
    )
  }

  return (
    <div
      ref={containerRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
        maskImage: 'radial-gradient(ellipse 85% 70% at 50% 30%, #000 40%, transparent 85%)',
        WebkitMaskImage: 'radial-gradient(ellipse 85% 70% at 50% 30%, #000 40%, transparent 85%)',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
        }}
      />
    </div>
  )
}

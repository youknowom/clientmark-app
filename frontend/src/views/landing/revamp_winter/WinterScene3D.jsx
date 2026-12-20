import React, { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

/**
 * WinterScene3D — Real-time Three.js Christmas & Winter atmosphere
 * tailored for Clientmark's dark obsidian (#08090D) revamp landing page.
 *
 * Includes:
 * - Stylized faceted 3D Christmas tree with glowing fairy-light ornaments & rotating star
 * - Floating glass-like 3D baubles & crystalline snowflakes around the flanks
 * - Multi-depth drifting snowfall with gentle sinusoidal wind sway
 * - Smooth cursor parallax & prefers-reduced-motion fallback
 * - Full WebGL disposal on unmount & DPR capped at 1.5
 */
function createSnowflakeTexture() {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  )
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)')
  grad.addColorStop(0.35, 'rgba(224, 242, 254, 0.85)')
  grad.addColorStop(0.7, 'rgba(186, 230, 253, 0.25)')
  grad.addColorStop(1, 'rgba(186, 230, 253, 0)')

  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

function createStarGeometry(outerR = 0.52, innerR = 0.23, depth = 0.16, points = 5) {
  const shape = new THREE.Shape()
  for (let i = 0; i < points * 2; i++) {
    const angle = (i * Math.PI) / points - Math.PI / 2
    const r = i % 2 === 0 ? outerR : innerR
    const x = Math.cos(angle) * r
    const y = Math.sin(angle) * r
    if (i === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  }
  shape.closePath()

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 2,
  })
  geom.center()
  return geom
}

function buildStylizedTree() {
  const tree = new THREE.Group()

  // Subtle dark-pine faceted material with icy rim specular
  const tierMaterial = new THREE.MeshStandardMaterial({
    color: 0x0b2926,
    emissive: 0x06201f,
    emissiveIntensity: 0.55,
    roughness: 0.42,
    metalness: 0.28,
    flatShading: true,
  })

  // Delicate icy snow cap material on cone edges
  const snowCapMaterial = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x1e3a5f,
    emissiveIntensity: 0.28,
    roughness: 0.5,
    metalness: 0.1,
    flatShading: true,
    transparent: true,
    opacity: 0.65,
  })

  const tiers = [
    { y: 0.45, radius: 2.35, height: 2.0, seg: 7 },
    { y: 1.65, radius: 1.85, height: 1.85, seg: 7 },
    { y: 2.8, radius: 1.35, height: 1.65, seg: 7 },
    { y: 3.82, radius: 0.85, height: 1.35, seg: 6 },
  ]

  tiers.forEach((t, idx) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(t.radius, t.height, t.seg), tierMaterial)
    cone.position.y = t.y
    cone.rotation.y = idx * 0.45
    tree.add(cone)

    // Wireframe frost shimmer outline around each tier
    const wire = new THREE.LineSegments(
      new THREE.EdgesGeometry(cone.geometry),
      new THREE.LineBasicMaterial({
        color: idx === tiers.length - 1 ? 0x7dd3fc : 0x34d399,
        transparent: true,
        opacity: 0.22,
      })
    )
    wire.position.copy(cone.position)
    wire.rotation.copy(cone.rotation)
    tree.add(wire)

    // Subtle frosted snow ring sitting near the lower crown of each tier
    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(t.radius * 0.99, t.height * 0.36, t.seg),
      snowCapMaterial
    )
    cap.position.y = t.y + t.height * 0.33
    cap.rotation.y = cone.rotation.y
    tree.add(cap)
  })

  // Sleek metallic trunk
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.38, 1.0, 6),
    new THREE.MeshStandardMaterial({
      color: 0x292524,
      roughness: 0.7,
      metalness: 0.2,
      flatShading: true,
    })
  )
  trunk.position.y = -0.85
  tree.add(trunk)

  // Luminous glowing star topper
  const starGeom = createStarGeometry(0.5, 0.22, 0.14, 5)
  const starMat = new THREE.MeshStandardMaterial({
    color: 0xffd166,
    emissive: 0xff8c42,
    emissiveIntensity: 1.5,
    roughness: 0.2,
    metalness: 0.7,
  })
  const star = new THREE.Mesh(starGeom, starMat)
  star.position.y = 4.78
  tree.add(star)

  // Soft outer halo behind the star
  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 16, 16),
    new THREE.MeshBasicMaterial({
      color: 0xffbe55,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    })
  )
  halo.position.y = 4.78
  tree.add(halo)

  // Twinkling fairy-light ornaments spiraled around the tree
  const ornamentColors = [0xff5734, 0x38bdf8, 0xfbbf24, 0x34d399, 0xf8fafc]
  const ornamentMeshes = []
  const bulbGeom = new THREE.SphereGeometry(0.115, 12, 12)
  const lightCount = 34

  for (let i = 0; i < lightCount; i++) {
    const t = i / (lightCount - 1) // 0 bottom -> 1 top
    const angle = t * Math.PI * 7.2
    const y = -0.25 + t * 4.25
    const maxR = THREE.MathUtils.lerp(2.25, 0.36, Math.pow(t, 0.92))
    const color = ornamentColors[i % ornamentColors.length]

    const mat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 1.15,
      roughness: 0.2,
      metalness: 0.4,
    })
    const bulb = new THREE.Mesh(bulbGeom, mat)
    bulb.position.set(Math.cos(angle) * maxR, y, Math.sin(angle) * maxR)
    bulb.userData = { phase: i * 0.75, baseIntensity: 0.95 + (i % 3) * 0.25 }
    tree.add(bulb)
    ornamentMeshes.push(bulb)
  }

  return { tree, star, halo, ornamentMeshes }
}

function buildCrystalFlake(size = 0.55, color = 0x7dd3fc) {
  const flake = new THREE.Group()
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: 0x0c4a6e,
    emissiveIntensity: 0.65,
    roughness: 0.15,
    metalness: 0.85,
    transparent: true,
    opacity: 0.75,
  })
  const armGeom = new THREE.BoxGeometry(size * 2, size * 0.09, size * 0.09)
  for (let i = 0; i < 3; i++) {
    const arm = new THREE.Mesh(armGeom, mat)
    arm.rotation.z = (i * Math.PI) / 3
    flake.add(arm)
  }
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(size * 0.22, 0), mat)
  flake.add(core)
  return flake
}

export default function WinterScene3D({ active = true }) {
  const containerRef = useRef(null)
  const canvasRef = useRef(null)
  const activeRef = useRef(active)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    activeRef.current = active
  }, [active])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(mq.matches)
    const onChange = (e) => setReducedMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (reducedMotion || !canvasRef.current || !containerRef.current) return

    const container = containerRef.current
    const width = container.clientWidth || window.innerWidth
    const height = container.clientHeight || window.innerHeight

    // Scene & Camera
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 120)
    camera.position.set(0, 1.5, 16)

    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      alpha: true,
      antialias: true,
      powerPreference: 'low-power',
    })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))

    // Lighting — Nordic icy cyan key + warm tangerine holiday rim
    const ambient = new THREE.AmbientLight(0x93c5fd, 0.55)
    scene.add(ambient)

    const frostLight = new THREE.PointLight(0x38bdf8, 42, 32)
    frostLight.position.set(-9, 6, 8)
    scene.add(frostLight)

    const warmLight = new THREE.PointLight(0xff5734, 38, 28)
    warmLight.position.set(8, 3.5, 9)
    scene.add(warmLight)

    const starLight = new THREE.PointLight(0xfbbf24, 24, 18)
    starLight.position.set(6.8, 3.2, -1)
    scene.add(starLight)

    // Master parallax group
    const world = new THREE.Group()
    scene.add(world)

    // 1. Stylized 3D Christmas Tree (Right Flank — framing hero typography)
    const { tree, star, halo, ornamentMeshes } = buildStylizedTree()
    const isNarrow = width < 960
    tree.position.set(isNarrow ? 2.6 : 6.9, isNarrow ? -2.9 : -2.25, isNarrow ? -4.5 : -2.2)
    tree.scale.setScalar(isNarrow ? 0.68 : 0.96)
    world.add(tree)

    // 2. Floating 3D Christmas Baubles (Left Flank — balanced framing)
    const floaters = []
    const baubleSpecs = [
      { pos: [-7.4, 2.2, -2.5], r: 0.72, color: 0xff5734, speed: 0.6 },
      { pos: [-5.6, -1.9, -1.2], r: 0.46, color: 0x38bdf8, speed: 0.85 },
      { pos: [-8.2, -0.8, -4.0], r: 0.55, color: 0x10b981, speed: 0.5 },
      { pos: [4.2, 3.8, -4.8], r: 0.42, color: 0xfbbf24, speed: 0.72 },
      { pos: [-3.4, 3.6, -5.2], r: 0.34, color: 0xf8fafc, speed: 0.95 },
    ]

    baubleSpecs.forEach((b, i) => {
      if (isNarrow && i > 2) return
      const holder = new THREE.Group()
      holder.position.set(isNarrow ? b.pos[0] * 0.45 : b.pos[0], b.pos[1], b.pos[2])

      // Faceted glass-metal bauble
      const sphere = new THREE.Mesh(
        new THREE.IcosahedronGeometry(b.r, 1),
        new THREE.MeshStandardMaterial({
          color: b.color,
          emissive: b.color,
          emissiveIntensity: 0.25,
          roughness: 0.22,
          metalness: 0.78,
          flatShading: true,
          transparent: true,
          opacity: 0.86,
        })
      )
      holder.add(sphere)

      // Delicate wireframe halo
      const cage = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(b.r * 1.16, 1)),
        new THREE.LineBasicMaterial({
          color: 0xe0f2fe,
          transparent: true,
          opacity: 0.16,
        })
      )
      holder.add(cage)

      // Tiny metallic ornament cap
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(b.r * 0.2, b.r * 0.24, b.r * 0.22, 8),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.2 })
      )
      cap.position.y = b.r * 1.02
      holder.add(cap)

      holder.userData = { baseY: holder.position.y, speed: b.speed, phase: i * 1.4 }
      world.add(holder)
      floaters.push(holder)
    })

    // 3. Rotating 3D Crystalline Snowflakes
    const crystalSpecs = [
      { pos: [-5.9, 1.0, -3.5], size: 0.62, color: 0x7dd3fc },
      { pos: [3.2, -2.5, -3.8], size: 0.5, color: 0xbae6fd },
      { pos: [8.8, 3.0, -5.0], size: 0.45, color: 0xe0f2fe },
      { pos: [-1.8, -3.2, -4.5], size: 0.38, color: 0x7dd3fc },
    ]
    crystalSpecs.forEach((c, i) => {
      const flake = buildCrystalFlake(c.size, c.color)
      flake.position.set(isNarrow ? c.pos[0] * 0.5 : c.pos[0], c.pos[1], c.pos[2])
      flake.userData = { baseY: c.pos[1], speed: 0.45 + i * 0.12, phase: i * 2.1, spin: true }
      world.add(flake)
      floaters.push(flake)
    })

    // 4. Multi-depth Soft Falling 3D Snowfall
    const snowTexture = createSnowflakeTexture()
    const snowCount = isNarrow ? 180 : 320
    const snowPositions = new Float32Array(snowCount * 3)
    const snowSpeeds = new Float32Array(snowCount)
    const snowDrift = new Float32Array(snowCount)

    for (let i = 0; i < snowCount; i++) {
      snowPositions[i * 3] = (Math.random() - 0.5) * 34
      snowPositions[i * 3 + 1] = (Math.random() - 0.5) * 20
      snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 18 - 2
      snowSpeeds[i] = 0.015 + Math.random() * 0.028
      snowDrift[i] = Math.random() * Math.PI * 2
    }

    const snowGeom = new THREE.BufferGeometry()
    snowGeom.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3))

    const snowMat = new THREE.PointsMaterial({
      size: isNarrow ? 0.24 : 0.26,
      map: snowTexture,
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const snowPoints = new THREE.Points(snowGeom, snowMat)
    scene.add(snowPoints)

    // Pointer parallax target
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
    const handlePointerMove = (e) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1
      pointer.ty = -(e.clientY / window.innerHeight) * 2 + 1
    }
    window.addEventListener('pointermove', handlePointerMove, { passive: true })

    // Resize handler
    const handleResize = () => {
      if (!container) return
      const w = container.clientWidth || window.innerWidth
      const h = container.clientHeight || window.innerHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
      const narrow = w < 960
      tree.position.set(narrow ? 2.6 : 6.9, narrow ? -2.9 : -2.25, narrow ? -4.5 : -2.2)
      tree.scale.setScalar(narrow ? 0.68 : 0.96)
    }
    window.addEventListener('resize', handleResize)

    // Animation loop
    let animId
    let elapsed = 0
    const clock = new THREE.Clock()

    const animate = () => {
      animId = requestAnimationFrame(animate)
      const delta = Math.min(clock.getDelta(), 0.05)
      elapsed += delta

      // Smooth snow toggle fade
      const targetOpacity = activeRef.current ? 0.78 : 0.0
      snowMat.opacity += (targetOpacity - snowMat.opacity) * 0.08
      snowPoints.visible = snowMat.opacity > 0.01

      // Parallax interpolation
      pointer.x += (pointer.tx - pointer.x) * 0.04
      pointer.y += (pointer.ty - pointer.y) * 0.04
      world.rotation.y = pointer.x * 0.14
      world.rotation.x = pointer.y * -0.05

      // Tree gentle idle turn + star pulse
      tree.rotation.y = Math.sin(elapsed * 0.25) * 0.28 + elapsed * 0.08
      star.rotation.y = elapsed * 0.9
      const starPulse = 1 + Math.sin(elapsed * 2.4) * 0.09
      halo.scale.setScalar(starPulse)
      star.material.emissiveIntensity = 1.35 + Math.sin(elapsed * 2.4) * 0.35

      // Twinkle fairy lights
      ornamentMeshes.forEach((bulb) => {
        bulb.material.emissiveIntensity =
          bulb.userData.baseIntensity + Math.sin(elapsed * 2.8 + bulb.userData.phase) * 0.55
      })

      // Bob & rotate floating baubles + crystal flakes
      floaters.forEach((f) => {
        f.position.y = f.userData.baseY + Math.sin(elapsed * f.userData.speed + f.userData.phase) * 0.32
        f.rotation.y += delta * (f.userData.spin ? 0.35 : 0.22)
        f.rotation.x += delta * (f.userData.spin ? 0.2 : 0.08)
      })

      // Animate falling snowfall
      if (snowPoints.visible) {
        const posArr = snowGeom.attributes.position.array
        for (let i = 0; i < snowCount; i++) {
          posArr[i * 3 + 1] -= snowSpeeds[i] * (delta * 60)
          posArr[i * 3] += Math.sin(elapsed * 0.7 + snowDrift[i]) * 0.008
          if (posArr[i * 3 + 1] < -10) {
            posArr[i * 3 + 1] = 10.5
            posArr[i * 3] = (Math.random() - 0.5) * 34
          }
        }
        snowGeom.attributes.position.needsUpdate = true
      }

      renderer.render(scene, camera)
    }
    animate()

    // Full GPU cleanup
    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('resize', handleResize)
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose()
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose())
          else obj.material.dispose()
        }
      })
      snowTexture.dispose()
      renderer.dispose()
    }
  }, [reducedMotion])

  return (
    <div ref={containerRef} className="rw-three-wrap" aria-hidden="true">
      {!reducedMotion && <canvas ref={canvasRef} className="rw-three-canvas" />}
    </div>
  )
}

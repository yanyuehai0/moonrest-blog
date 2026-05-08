'use client'

import { useEffect, useRef } from 'react'

export function CyberBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationId: number
    let time = 0

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    resize()
    window.addEventListener('resize', resize)

    // Generate stars - more visible and varied
    const stars: { x: number; y: number; size: number; brightness: number; twinkle: number; speed: number; color: string }[] = []
    const starColors = ['#ffffff', '#88ccff', '#ffcc88', '#ff88cc', '#88ffcc']
    for (let i = 0; i < 300; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height * 0.65,
        size: Math.random() * 2 + 0.5,
        brightness: Math.random() * 0.5 + 0.5,
        twinkle: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.2 + 0.05,
        color: starColors[Math.floor(Math.random() * starColors.length)],
      })
    }

    // Shooting stars
    const shootingStars: { x: number; y: number; length: number; speed: number; opacity: number; angle: number }[] = []

    // Building types for realistic silhouettes
    interface BuildingStyle {
      roofType: 'flat' | 'pointed' | 'dome' | 'stepped' | 'antenna'
      hasCrown: boolean      // decorative top
      crownType: number     // 0-3 different crown styles
      hasBase: boolean      // wider base section
    }

    // Generate a realistic building with style
    const generateBuildingStyle = (h: number): BuildingStyle => {
      const types: BuildingStyle['roofType'][] = ['flat', 'pointed', 'dome', 'stepped']
      const roofType = types[Math.floor(Math.random() * types.length)]
      return {
        roofType,
        hasCrown: h > 100 && Math.random() > 0.5,
        crownType: Math.floor(Math.random() * 4),
        hasBase: Math.random() > 0.7,
      }
    }

    // City buildings data - multi-layer realistic buildings
    interface Building {
      x: number
      w: number
      h: number
      depth: number // 0.1 = far back, 1.0 = front
      windows: { lx: number; ly: number; on: boolean; color: string }[]
      style: BuildingStyle
      roofH: number  // extra height for roof features
      antennaH: number
      antennaBlink: number
    }

    const generateBuildings = (): Building[] => {
      const buildings: Building[] = []
      let x = 0
      while (x < canvas.width + 100) {
        // Cluster-based generation for natural grouping
        const clusterSize = Math.floor(Math.random() * 4) + 2
        let clusterX = x

        for (let c = 0; c < clusterSize && clusterX < canvas.width + 100; c++) {
          // Depth - creates layered effect (far, mid, near)
          const depthRand = Math.random()
          let depth: number
          if (depthRand < 0.15) depth = 0.15 + Math.random() * 0.15      // far
          else if (depthRand < 0.6) depth = 0.4 + Math.random() * 0.3      // mid
          else depth = 0.75 + Math.random() * 0.25                         // near

          // Height varies by depth and randomness
          const baseH = 80 + depth * 200
          const h = baseH + Math.random() * 100
          const w = 40 + Math.random() * 60

          // Window grid - realistic window proportions
          const windowCols = Math.floor(w / 12)
          const windowRows = Math.floor(h / 18)
          const windows: { lx: number; ly: number; on: boolean; color: string }[] = []

          // Window colors - warm interior lights
          const windowColors = [
            '#ffcc88', '#ffdd99', '#ffaa66', '#ffffff',
            '#ffffcc', '#ff9966', '#ffbb77', '#ffeecc'
          ]

          for (let row = 0; row < windowRows; row++) {
            for (let col = 0; col < windowCols; col++) {
              // Skip some windows for realism (ventilation, stairwells, etc.)
              const skipChance = row === 0 && Math.random() > 0.7 ? 0.4 : 0.15
              windows.push({
                lx: 6 + col * 12,
                ly: 10 + row * 18,
                on: Math.random() > skipChance,
                color: windowColors[Math.floor(Math.random() * windowColors.length)],
              })
            }
          }

          const style = generateBuildingStyle(h)
          let roofH = 0
          let antennaH = 0

          // Calculate roof height based on style
          if (style.roofType === 'pointed') roofH = 15 + Math.random() * 20
          else if (style.roofType === 'dome') roofH = 8 + Math.random() * 12
          else if (style.roofType === 'stepped') roofH = 10 + Math.random() * 15
          else if (style.hasCrown) roofH = 8 + Math.random() * 15

          // Antenna for tall buildings
          if (h > 140 && Math.random() > 0.6) {
            antennaH = 20 + Math.random() * 30
          }

          buildings.push({
            x: clusterX,
            w,
            h,
            depth,
            windows,
            style,
            roofH,
            antennaH,
            antennaBlink: Math.random() * Math.PI * 2,
          })

          clusterX += w + Math.random() * 6 + 2
        }

        x = clusterX + Math.random() * 15 + 8
      }
      return buildings
    }

    let buildings = generateBuildings()

    const draw = () => {
      time += 0.016

      // Resize handler for buildings
      if (canvas.width !== window.innerWidth) {
        resize()
        buildings = generateBuildings()
      }

      // Sky gradient - deep purple cyberpunk sky
      const skyGradient = ctx.createLinearGradient(0, 0, 0, canvas.height * 0.85)
      skyGradient.addColorStop(0, '#050010')
      skyGradient.addColorStop(0.3, '#0a0020')
      skyGradient.addColorStop(0.5, '#150030')
      skyGradient.addColorStop(0.7, '#1a0035')
      skyGradient.addColorStop(1, '#0f0820')
      ctx.fillStyle = skyGradient
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Nebula clouds - wispy cyberpunk clouds
      ctx.globalAlpha = 0.15
      // Cyan nebula cloud
      const cloud1 = ctx.createRadialGradient(
        canvas.width * 0.2,
        canvas.height * 0.25,
        0,
        canvas.width * 0.2,
        canvas.height * 0.25,
        canvas.width * 0.4
      )
      cloud1.addColorStop(0, '#00ffff')
      cloud1.addColorStop(0.3, '#0088aa')
      cloud1.addColorStop(0.7, '#004466')
      cloud1.addColorStop(1, 'transparent')
      ctx.fillStyle = cloud1
      ctx.fillRect(0, 0, canvas.width, canvas.height * 0.6)

      // Magenta nebula cloud
      const cloud2 = ctx.createRadialGradient(
        canvas.width * 0.7,
        canvas.height * 0.2,
        0,
        canvas.width * 0.7,
        canvas.height * 0.2,
        canvas.width * 0.35
      )
      cloud2.addColorStop(0, '#ff00aa')
      cloud2.addColorStop(0.4, '#aa0066')
      cloud2.addColorStop(1, 'transparent')
      ctx.fillStyle = cloud2
      ctx.fillRect(0, 0, canvas.width, canvas.height * 0.5)

      // Pink horizon glow
      const horizonGlow = ctx.createRadialGradient(
        canvas.width * 0.5,
        canvas.height * 0.75,
        0,
        canvas.width * 0.5,
        canvas.height * 0.75,
        canvas.width * 0.6
      )
      horizonGlow.addColorStop(0, 'rgba(255, 0, 150, 0.2)')
      horizonGlow.addColorStop(0.5, 'rgba(255, 0, 100, 0.1)')
      horizonGlow.addColorStop(1, 'transparent')
      ctx.fillStyle = horizonGlow
      ctx.fillRect(0, canvas.height * 0.5, canvas.width, canvas.height * 0.5)

      ctx.globalAlpha = 1

      // Moon - large realistic moon with atmosphere
    const moon = {
      x: canvas.width * 0.25,
      y: canvas.height * 0.22,
      radius: Math.min(canvas.width, canvas.height) * 0.1,
      glow: Math.min(canvas.width, canvas.height) * 0.35,
    }

    // Moon glow (outer atmosphere)
    const moonGlowOuter = ctx.createRadialGradient(
      moon.x, moon.y, moon.radius * 0.8,
      moon.x, moon.y, moon.glow
    )
    moonGlowOuter.addColorStop(0, 'rgba(255, 150, 200, 0.5)')
    moonGlowOuter.addColorStop(0.2, 'rgba(255, 100, 180, 0.3)')
    moonGlowOuter.addColorStop(0.5, 'rgba(200, 80, 150, 0.15)')
    moonGlowOuter.addColorStop(1, 'transparent')
    ctx.fillStyle = moonGlowOuter
    ctx.beginPath()
    ctx.arc(moon.x, moon.y, moon.glow, 0, Math.PI * 2)
    ctx.fill()

    // Moon inner glow
    const moonGlowInner = ctx.createRadialGradient(
      moon.x, moon.y, moon.radius * 0.3,
      moon.x, moon.y, moon.radius * 1.5
    )
    moonGlowInner.addColorStop(0, 'rgba(255, 220, 240, 0.8)')
    moonGlowInner.addColorStop(0.5, 'rgba(255, 180, 220, 0.4)')
    moonGlowInner.addColorStop(1, 'transparent')
    ctx.fillStyle = moonGlowInner
    ctx.beginPath()
    ctx.arc(moon.x, moon.y, moon.radius * 1.5, 0, Math.PI * 2)
    ctx.fill()

    // Moon body - gradient for 3D effect
    const moonBody = ctx.createRadialGradient(
      moon.x - moon.radius * 0.4, moon.y - moon.radius * 0.4, 0,
      moon.x, moon.y, moon.radius
    )
    moonBody.addColorStop(0, '#ffeeff')
    moonBody.addColorStop(0.3, '#ffddee')
    moonBody.addColorStop(0.7, '#ffbbdd')
    moonBody.addColorStop(1, '#ee88aa')
    ctx.fillStyle = moonBody
    ctx.beginPath()
    ctx.arc(moon.x, moon.y, moon.radius, 0, Math.PI * 2)
    ctx.fill()

    // Moon surface details (craters) - subtle
    ctx.globalAlpha = 0.12
    ctx.fillStyle = '#cc6688'
    ctx.beginPath()
    ctx.arc(moon.x - moon.radius * 0.25, moon.y + moon.radius * 0.15, moon.radius * 0.18, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(moon.x + moon.radius * 0.3, moon.y - moon.radius * 0.2, moon.radius * 0.12, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(moon.x - moon.radius * 0.1, moon.y - moon.radius * 0.35, moon.radius * 0.1, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(moon.x + moon.radius * 0.15, moon.y + moon.radius * 0.35, moon.radius * 0.15, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 1

      // Stars with color variation
      stars.forEach(star => {
        star.twinkle += star.speed * 0.03
        const twinkleBrightness = star.brightness * (0.5 + 0.5 * Math.sin(star.twinkle))

        // Star glow - create radial glow
        const glowRadius = star.size * 4
        const glow = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, glowRadius)
        glow.addColorStop(0, star.color)
        glow.addColorStop(0.3, star.color)
        glow.addColorStop(1, 'transparent')
        ctx.globalAlpha = twinkleBrightness * 0.3
        ctx.fillStyle = glow
        ctx.beginPath()
        ctx.arc(star.x, star.y, glowRadius, 0, Math.PI * 2)
        ctx.fill()

        // Star core
        ctx.globalAlpha = twinkleBrightness
        ctx.beginPath()
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2)
        ctx.fillStyle = star.color
        ctx.fill()
        ctx.globalAlpha = 1
      })

      // Shooting stars - more frequent and brighter
      if (Math.random() < 0.005 && shootingStars.length < 3) {
        shootingStars.push({
          x: Math.random() * canvas.width * 0.9,
          y: Math.random() * canvas.height * 0.4,
          length: 100 + Math.random() * 80,
          speed: 20 + Math.random() * 15,
          opacity: 1,
          angle: -Math.PI * 0.1 - Math.random() * Math.PI * 0.1,
        })
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const ss = shootingStars[i]
        ss.x += Math.cos(ss.angle) * ss.speed
        ss.y += Math.sin(ss.angle) * ss.speed
        ss.opacity -= 0.01

        if (ss.opacity <= 0 || ss.x > canvas.width) {
          shootingStars.splice(i, 1)
          continue
        }

        const endX = ss.x - Math.cos(ss.angle) * ss.length
        const endY = ss.y - Math.sin(ss.angle) * ss.length
        const gradient = ctx.createLinearGradient(endX, endY, ss.x, ss.y)
        gradient.addColorStop(0, 'transparent')
        gradient.addColorStop(1, `rgba(255, 255, 255, ${ss.opacity})`)
        ctx.strokeStyle = gradient
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(endX, endY)
        ctx.lineTo(ss.x, ss.y)
        ctx.stroke()
      }

      // Sort buildings by depth - far buildings drawn first
      const sortedBuildings = [...buildings].sort((a, b) => a.depth - b.depth)

      sortedBuildings.forEach(b => {
        const depthFactor = b.depth
        const bottomY = canvas.height
        const buildingTop = bottomY - b.h

        // Building body - darker for far, more detailed for near
        const baseBrightness = Math.floor(15 + depthFactor * 25)

        // Draw wider base if present
        if (b.style.hasBase) {
          const baseW = b.w * 1.15
          const baseH = 15 + depthFactor * 10
          const baseGradient = ctx.createLinearGradient(b.x - (baseW - b.w) / 2, bottomY, b.x - (baseW - b.w) / 2, bottomY - baseH)
          baseGradient.addColorStop(0, `rgb(${baseBrightness - 5}, ${baseBrightness - 5}, ${baseBrightness + 5})`)
          baseGradient.addColorStop(1, `rgb(${baseBrightness - 8}, ${baseBrightness - 8}, ${baseBrightness})`)
          ctx.fillStyle = baseGradient
          ctx.fillRect(b.x - (baseW - b.w) / 2, bottomY - baseH, baseW, baseH)
        }

        // Main building body with gradient
        const buildingGradient = ctx.createLinearGradient(b.x, buildingTop, b.x, bottomY)
        buildingGradient.addColorStop(0, `rgb(${baseBrightness + 8}, ${baseBrightness + 8}, ${baseBrightness + 18})`)
        buildingGradient.addColorStop(0.5, `rgb(${baseBrightness}, ${baseBrightness}, ${baseBrightness + 10})`)
        buildingGradient.addColorStop(1, `rgb(${baseBrightness - 8}, ${baseBrightness - 8}, ${baseBrightness + 5})`)
        ctx.fillStyle = buildingGradient
        ctx.fillRect(b.x, buildingTop, b.w, b.h)

        // Building edge details - more visible for near buildings
        if (depthFactor > 0.4) {
          const edgeAlpha = (depthFactor - 0.4) * 0.8
          ctx.strokeStyle = `rgba(${60 + depthFactor * 50}, ${60 + depthFactor * 50}, ${80 + depthFactor * 60}, ${edgeAlpha})`
          ctx.lineWidth = 1
          ctx.strokeRect(b.x, buildingTop, b.w, b.h)
        }

        // Roof structure based on style
        if (b.style.roofType === 'pointed') {
          // Spire/pointed roof
          ctx.beginPath()
          ctx.moveTo(b.x, buildingTop)
          ctx.lineTo(b.x + b.w / 2, buildingTop - b.roofH)
          ctx.lineTo(b.x + b.w, buildingTop)
          const roofGrad = ctx.createLinearGradient(b.x, buildingTop - b.roofH, b.x, buildingTop)
          roofGrad.addColorStop(0, `rgb(${baseBrightness + 15}, ${baseBrightness + 15}, ${baseBrightness + 25})`)
          roofGrad.addColorStop(1, `rgb(${baseBrightness}, ${baseBrightness}, ${baseBrightness + 10})`)
          ctx.fillStyle = roofGrad
          ctx.fill()
        } else if (b.style.roofType === 'dome') {
          // Dome top
          ctx.beginPath()
          ctx.arc(b.x + b.w / 2, buildingTop, b.w / 2, Math.PI, 0, false)
          ctx.fillStyle = `rgb(${baseBrightness + 5}, ${baseBrightness + 5}, ${baseBrightness + 15})`
          ctx.fill()
        } else if (b.style.roofType === 'stepped') {
          // Stepped roof (setback)
          const stepW = b.w * 0.7
          const stepH = b.roofH
          ctx.fillStyle = `rgb(${baseBrightness}, ${baseBrightness}, ${baseBrightness + 10})`
          ctx.fillRect(b.x + (b.w - stepW) / 2, buildingTop - stepH, stepW, stepH)
        }

        // Decorative crown on top
        if (b.style.hasCrown) {
          const crownH = 6 + b.style.crownType * 3
          const crownW = b.w * 0.6
          ctx.fillStyle = `rgba(${baseBrightness + 20}, ${baseBrightness + 20}, ${baseBrightness + 30}, 0.9)`
          ctx.fillRect(b.x + (b.w - crownW) / 2, buildingTop - crownH, crownW, crownH)

          // Crown details
          if (b.style.crownType === 1) {
            // Three peaks
            for (let i = 0; i < 3; i++) {
              const px = b.x + (b.w - crownW) / 2 + crownW * (i + 0.5) / 3
              ctx.beginPath()
              ctx.moveTo(px - 4, buildingTop - crownH)
              ctx.lineTo(px, buildingTop - crownH - 8)
              ctx.lineTo(px + 4, buildingTop - crownH)
              ctx.fillStyle = `rgba(${baseBrightness + 25}, ${baseBrightness + 25}, ${baseBrightness + 35}, 0.9)`
              ctx.fill()
            }
          } else if (b.style.crownType === 2) {
            // Rounded top
            ctx.beginPath()
            ctx.arc(b.x + b.w / 2, buildingTop - crownH, crownW / 2, Math.PI, 0, false)
            ctx.fill()
          }
        }

        // Antenna
        if (b.antennaH > 0) {
          const antennaTop = buildingTop - b.roofH - b.antennaH
          ctx.strokeStyle = `rgba(${80 + depthFactor * 40}, ${80 + depthFactor * 40}, ${100 + depthFactor * 40}, 0.9)`
          ctx.lineWidth = 1.5 + depthFactor
          ctx.beginPath()
          ctx.moveTo(b.x + b.w / 2, buildingTop - b.roofH)
          ctx.lineTo(b.x + b.w / 2, antennaTop)
          ctx.stroke()

          // Blinking light
          b.antennaBlink += 0.08
          if (Math.sin(b.antennaBlink) > 0.3) {
            const blinkAlpha = 0.5 + depthFactor * 0.5
            ctx.fillStyle = `rgba(255, 50, 80, ${blinkAlpha})`
            ctx.shadowColor = '#ff3355'
            ctx.shadowBlur = 10 + depthFactor * 15
            ctx.beginPath()
            ctx.arc(b.x + b.w / 2, antennaTop, 2 + depthFactor * 2, 0, Math.PI * 2)
            ctx.fill()
            ctx.shadowBlur = 0
          }
        }

        // Windows - only on near and mid buildings
        if (depthFactor > 0.3) {
          const windowIntensity = Math.min(1, (depthFactor - 0.3) * 1.5)
          b.windows.forEach(w => {
            if (!w.on) return
            // Flicker occasionally
            if (Math.sin(time * 2.5 + w.lx * 0.3 + w.ly * 0.5) < -0.8) return

            // Window glow
            if (depthFactor > 0.5) {
              ctx.shadowColor = w.color
              ctx.shadowBlur = 3 + depthFactor * 6
            }
            ctx.fillStyle = w.color
            ctx.globalAlpha = (0.3 + windowIntensity * 0.5) * (0.8 + Math.random() * 0.2)
            ctx.fillRect(b.x + w.lx, buildingTop + w.ly, 6, 9)
            ctx.globalAlpha = 1
            ctx.shadowBlur = 0
          })
        }
      })

      // Horizon reflection - wet street effect
      const bottomY = canvas.height
      const reflectionHeight = canvas.height - bottomY

      // Dark ground
      ctx.fillStyle = '#050208'
      ctx.fillRect(0, bottomY, canvas.width, canvas.height - bottomY)

      // Gradient reflection from buildings
      const reflectionGradient = ctx.createLinearGradient(0, bottomY, 0, canvas.height)
      reflectionGradient.addColorStop(0, 'rgba(0, 255, 255, 0.08)')
      reflectionGradient.addColorStop(0.3, 'rgba(255, 0, 150, 0.05)')
      reflectionGradient.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = reflectionGradient
      ctx.fillRect(0, bottomY, canvas.width, reflectionHeight * 0.7)

      // Subtle horizontal lines (wet surface)
      ctx.strokeStyle = 'rgba(100, 150, 200, 0.03)'
      ctx.lineWidth = 1
      for (let i = 0; i < 8; i++) {
        const y = bottomY + i * 3 + Math.sin(time + i) * 0.5
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(canvas.width, y)
        ctx.stroke()
      }

      animationId = requestAnimationFrame(draw)
    }

    draw()

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: -1 }}
    />
  )
}
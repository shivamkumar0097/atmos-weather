import { useEffect, useRef } from 'react'

export default function WeatherCanvas({ kind, isDay }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 0
    let height = 0
    let frame = 0
    let raf = 0
    const precip = kind === 'rain' || kind === 'snow' || kind === 'storm'
    const isClear = kind === 'clear'
    const starry = isClear && !isDay
    const cloudy = kind === 'cloud' || kind === 'fog' || (isClear && isDay)
    let meteors = []
    let nextMeteorFrame = 240 + Math.floor(Math.random() * 240)

    const resize = () => {
      width = canvas.clientWidth || window.innerWidth
      height = canvas.clientHeight || window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const spawn = () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: precip ? (kind === 'snow' ? 1.4 + Math.random() * 2.4 : 0.8 + Math.random() * 0.8) : 0.6 + Math.random() * 1.5,
      vy: precip ? (kind === 'snow' ? 0.4 + Math.random() * 0.8 : 5 + Math.random() * 8) : -(0.05 + Math.random() * 0.16),
      vx: precip ? (kind === 'snow' ? -0.3 + Math.random() * 0.6 : 1.3 + Math.random()) : (Math.random() - 0.5) * 0.12,
      phase: Math.random() * Math.PI * 2,
      speed: 0.008 + Math.random() * 0.02,
      bright: Math.random() < 0.09,
    })

    const spawnCloud = () => ({
      x: Math.random() * width,
      y: kind === 'fog' ? height * (0.25 + Math.random() * 0.6) : height * (0.05 + Math.random() * 0.55),
      r: 90 + Math.random() * 170,
      vx: 0.06 + Math.random() * 0.14,
      alpha: kind === 'fog' ? 0.1 + Math.random() * 0.08 : kind === 'clear' ? 0.06 + Math.random() * 0.06 : 0.13 + Math.random() * 0.1,
    })

    resize()
    const count = precip ? (reduce ? 60 : 170) : starry ? (reduce ? 45 : 130) : reduce ? 20 : 48
    const particles = Array.from({ length: count }, spawn)
    const clouds = cloudy ? Array.from({ length: kind === 'fog' ? 9 : kind === 'clear' ? 4 : 7 }, spawnCloud) : []
    window.addEventListener('resize', resize)

    const drawClouds = () => {
      for (const cloud of clouds) {
        cloud.x += cloud.vx
        if (cloud.x - cloud.r > width) cloud.x = -cloud.r
        const gradient = ctx.createRadialGradient(cloud.x, cloud.y, 0, cloud.x, cloud.y, cloud.r)
        gradient.addColorStop(0, `rgba(255,255,255,${cloud.alpha})`)
        gradient.addColorStop(1, 'rgba(255,255,255,0)')
        ctx.save()
        ctx.translate(cloud.x, cloud.y)
        ctx.scale(1, 0.5)
        ctx.translate(-cloud.x, -cloud.y)
        ctx.fillStyle = gradient
        ctx.beginPath()
        ctx.arc(cloud.x, cloud.y, cloud.r, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
    }

    const drawPrecip = () => {
      ctx.lineCap = 'round'
      for (const p of particles) {
        p.x += p.vx
        p.y += p.vy
        if (p.y > height + 20) {
          p.y = -20
          p.x = Math.random() * width
        }
        if (p.x > width + 20) p.x = -20
        if (kind === 'snow') {
          ctx.beginPath()
          ctx.fillStyle = 'rgba(255,255,255,0.85)'
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
          ctx.fill()
        } else {
          ctx.beginPath()
          ctx.strokeStyle = kind === 'storm' ? 'rgba(205,212,255,0.6)' : 'rgba(210,232,255,0.62)'
          ctx.lineWidth = p.r
          ctx.moveTo(p.x, p.y)
          ctx.lineTo(p.x - p.vx * 2.2, p.y - p.vy * 2.2)
          ctx.stroke()
        }
      }
      if (kind === 'storm' && frame % 160 < 4) {
        ctx.fillStyle = 'rgba(220,225,255,0.18)'
        ctx.fillRect(0, 0, width, height)
      }
    }

    const drawSkyParticles = () => {
      for (const p of particles) {
        p.x += p.vx
        p.y += p.vy
        if (p.y < -10) {
          p.y = height + 10
          p.x = Math.random() * width
        }
        const shimmer = 0.5 + 0.5 * Math.sin(frame * p.speed + p.phase)
        const alpha = starry
          ? (p.bright ? 0.35 + shimmer * 0.5 : 0.12 + shimmer * 0.38)
          : 0.05 + shimmer * 0.12
        ctx.beginPath()
        ctx.fillStyle = starry
          ? `rgba(238,244,255,${alpha})`
          : `rgba(255,255,255,${alpha})`
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
        if (starry && p.bright && shimmer > 0.55) {
          const flare = (shimmer - 0.55) * 6
          ctx.strokeStyle = `rgba(238,244,255,${alpha * 0.55})`
          ctx.lineWidth = 0.8
          ctx.beginPath()
          ctx.moveTo(p.x - flare, p.y)
          ctx.lineTo(p.x + flare, p.y)
          ctx.moveTo(p.x, p.y - flare)
          ctx.lineTo(p.x, p.y + flare)
          ctx.stroke()
        }
      }
    }

    const spawnMeteor = () => {
      meteors.push({
        x: width * (0.55 + Math.random() * 0.45),
        y: -20 + Math.random() * height * 0.32,
        vx: -(8 + Math.random() * 3),
        vy: 4 + Math.random() * 2.5,
        life: 0,
        maxLife: 85 + Math.random() * 45,
        length: 65 + Math.random() * 75,
      })
    }

    const drawMeteors = () => {
      if (frame > nextMeteorFrame) {
        spawnMeteor()
        if (Math.random() > 0.55) spawnMeteor()
        nextMeteorFrame = frame + 380 + Math.floor(Math.random() * 460)
      }
      meteors = meteors.filter((meteor) => meteor.life < meteor.maxLife && meteor.x > -100 && meteor.x < width + 100 && meteor.y < height + 100)
      for (const meteor of meteors) {
        meteor.x += meteor.vx
        meteor.y += meteor.vy
        meteor.life += 1
        const fade = Math.sin((meteor.life / meteor.maxLife) * Math.PI)
        const alpha = fade * (isDay ? 0.32 : 0.9)
        const tailX = meteor.x - meteor.vx * (meteor.length / 10)
        const tailY = meteor.y - meteor.vy * (meteor.length / 10)
        const gradient = ctx.createLinearGradient(meteor.x, meteor.y, tailX, tailY)
        gradient.addColorStop(0, `rgba(255,255,255,${alpha})`)
        gradient.addColorStop(1, 'rgba(255,255,255,0)')
        ctx.strokeStyle = gradient
        ctx.lineWidth = 2
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(meteor.x, meteor.y)
        ctx.lineTo(tailX, tailY)
        ctx.stroke()
        ctx.fillStyle = `rgba(255,255,255,${alpha})`
        ctx.beginPath()
        ctx.arc(meteor.x, meteor.y, 1.7, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const draw = () => {
      frame += 1
      ctx.clearRect(0, 0, width, height)
      if (clouds.length) drawClouds()
      if (precip) drawPrecip()
      else drawSkyParticles()
      if (isClear && !reduce) drawMeteors()
      raf = requestAnimationFrame(draw)
    }

    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [kind, isDay])

  return <canvas ref={canvasRef} className="sky-canvas" aria-hidden="true" />
}

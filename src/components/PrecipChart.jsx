import React, { useEffect, useRef, useState, useMemo } from 'react'
import styles from './PrecipChart.module.css'

function useInView(ref, threshold = 0.3) {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if(!el) return
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true) },
      { threshold }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [ref, threshold])
  return inView
}

//smooth spline through points
function catmullRomPath(pts) {
  if(pts.length < 2) return ''
  const cmds = [`M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`]
  for(let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[Math.min(pts.length - 1, i + 2)]
    const cp1x = p1.x + (p2.x - p0.x) / 6
    const cp1y = p1.y + (p2.y - p0.y) / 6
    const cp2x = p2.x - (p3.x - p1.x) / 6
    const cp2y = p2.y - (p3.y - p1.y) / 6
    cmds.push(`C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`)
  }
  return cmds.join(' ')
}

export default function PrecipChart({ weather }) {
  const ref = useRef(null)
  const inView = useInView(ref)
  const [animated, setAnimated] = useState(false)
  const [tick, setTick] = useState(0)
  const tickRef = useRef(0)
  const rafRef = useRef(null)

  useEffect(() => {
    if(inView && !animated) {
      const t = setTimeout(() => setAnimated(true), 200)
      return () => clearTimeout(t)
    }
  }, [inView, animated])

  //slow animation for the breathing effect
  useEffect(() => {
    if(!animated) return
    const start = performance.now()
    function loop(now) {
      tickRef.current = (now - start) / 1000 //seconds
      setTick(tickRef.current)
      rafRef.current = requestAnimationFrame(loop)
    }
    rafRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafRef.current)
  }, [animated])

  //build base chart data from hourly for next 24 hours
  const { labels, precip, prob, maxPrecip } = useMemo(() => {
    if(!weather?.hourly) return { labels: [], precip: [], prob: [], maxPrecip: 1 }
    const now = new Date()
    const times = weather.hourly.time || []
    const precipArr = weather.hourly.precipitation || []
    const probArr = weather.hourly.precipitation_probability || []

    let start = times.findIndex(t => new Date(t) >= now)
    if(start < 0) start = 0

    const t24 = times.slice(start, start + 24)
    const p24 = precipArr.slice(start, start + 24)
    const pr24 = probArr.slice(start, start + 24)

    const labels = t24.map(t => {
      const d = new Date(t).toLocaleTimeString([], { hour: '2-digit', hour12: true })
      if(d === '12 AM') return 'Midnight'
      if(d === '12 PM') return 'Noon'
      return parseInt(d.slice(0, 2), 10) % 2 === 0 ? d : ''
    })

    const maxP = Math.max(...p24, 0.5)
    return { labels, precip: p24, prob: pr24, maxPrecip: maxP }
  }, [weather])

  if(!labels.length) return null

  //svg dimensions
  const W = 600, H = 200
  const PAD = { top: 24, right: 20, bottom: 44, left: 40 }
  const chartW = W - PAD.left - PAD.right
  const chartH = H - PAD.top - PAD.bottom

  function xPos(i) {
    return PAD.left + (i / (precip.length - 1)) * chartW
  }
  function yPos(val) {
    return PAD.top + chartH - (val / maxPrecip) * chartH
  }

  //animation points
  const animatedPts = precip.map((v, i) => {
    const probFrac = (prob[i] ?? 0) / 100
    //max sway 18 percent
    const maxSway = chartH * 0.18 * probFrac
    //give each point a different freq
    const freq = 0.35 + (i % 5) * 0.07
    const phase = (i * 1.618) % (Math.PI * 2)
    const sway = animated ? Math.sin(tick * freq + phase) * maxSway : 0
    return {
      x: xPos(i),
      y: Math.min(PAD.top + chartH, Math.max(PAD.top, yPos(v) + sway)),
    }
  })

  const linePath = catmullRomPath(animatedPts)
  const last = animatedPts[animatedPts.length - 1]
  const first = animatedPts[0]
  const areaPath = `${linePath} L ${last.x.toFixed(2)} ${(PAD.top + chartH).toFixed(2)} L ${first.x.toFixed(2)} ${(PAD.top + chartH).toFixed(2)} Z`

  //draw on animation
  const pathRef = useRef(null)
  const [lineLen, setLineLen] = useState(2000)
  useEffect(() => {
    if(pathRef.current) setLineLen(pathRef.current.getTotalLength())
  }, [])

  const isSnow = weather?.current?.weather_code >= 71 && weather?.current?.weather_code <= 77
  const dropColor = isSnow ? '#a8d8f0' : '#4fa3e8'
  const dropColorLight = isSnow ? '#d0eeff' : '#93d0ff'

  return (
    <div ref={ref} className={`${styles.chartWrapper} ${inView ? styles.visible : ''}`}>
      <div className={styles.header}>
        <span className={styles.icon}>{isSnow ? '❄️' : '🌧️'}</span>
        <div>
          <h3 className={styles.title}>{isSnow ? 'Snowfall' : 'Precipitation'} — Next 24 Hours</h3>
          <p className={styles.sub}>Line shows hourly accumulation (inch) · movement reflects chance of rain</p>
        </div>
      </div>

      <div className={styles.svgContainer}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width="100%"
          preserveAspectRatio="xMidYMid meet"
          className={styles.svg}
        >
          <defs>
            <linearGradient id="precipGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={dropColor} stopOpacity="0.45" />
              <stop offset="100%" stopColor={dropColor} stopOpacity="0.03" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/*grid lines*/}
          {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
            const y = PAD.top + chartH * (1 - frac)
            return (
              <g key={frac}>
                <line
                  x1={PAD.left} y1={y} x2={W - PAD.right} y2={y}
                  stroke="rgba(150,200,255,0.07)" strokeWidth="1"
                  strokeDasharray={frac === 0 ? undefined : '3 5'}
                />
                {frac > 0 && (
                  <text x={PAD.left - 5} y={y + 3.5} textAnchor="end"
                    fontSize="8" fill="rgba(150,200,255,0.32)">
                    {(maxPrecip * frac).toFixed(1)}
                  </text>
                )}
              </g>
            )
          })}

          {/*y axis unit label*/}
          <text
            x={PAD.left - 26} y={PAD.top + chartH / 2}
            textAnchor="middle" fontSize="7.5"
            fill="rgba(150,200,255,0.28)"
            transform={`rotate(-90, ${PAD.left - 26}, ${PAD.top + chartH / 2})`}
          >
            inch
          </text>

          {/*area fill*/}
          <path
            d={areaPath}
            fill="url(#precipGrad)"
            className={`${styles.areaPath} ${animated ? styles.areaIn : ''}`}
          />

          {/*precipitation line*/}
          <path
            ref={pathRef}
            d={linePath}
            fill="none"
            stroke={dropColor}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#glow)"
            style={!animated ? {
              strokeDasharray: lineLen,
              strokeDashoffset: lineLen,
            } : undefined}
            className={animated ? styles.lineAnimated : styles.lineDrawing}
          />

          {/*peak dots*/}
          {animatedPts.map((pt, i) => {
            if(precip[i] < maxPrecip * 0.2) return null
            return (
              <circle key={i} cx={pt.x} cy={pt.y} r="3"
                fill={dropColorLight}
                opacity={animated ? 0.85 : 0}
                style={{ transition: `opacity 0.3s ease ${1.4 + i * 0.04}s` }}
              />
            )
          })}

          {/*x axis labels*/}
          {labels.map((label, i) => {
            if(!label) return null
            return (
              <text key={i} x={xPos(i)} y={H - 8}
                textAnchor="middle" fontSize="8.5"
                fill="rgba(150,200,255,0.38)">
                {label}
              </text>
            )
          })}

          {/*baseline*/}
          <line
            x1={PAD.left} y1={PAD.top + chartH}
            x2={W - PAD.right} y2={PAD.top + chartH}
            stroke="rgba(150,200,255,0.14)" strokeWidth="1"
          />
        </svg>
      </div>

      <div className={styles.legend}>
        <div className={styles.legendItem}>
          <span className={styles.legendLine} style={{ background: dropColor }} />
          <span>Hourly accumulation (inch)</span>
        </div>
        <div className={styles.legendItem}>
          <span className={styles.legendNote}>↕ amplitude = chance of rain</span>
        </div>
      </div>
    </div>
  )
}
import React, { useRef } from 'react'
import styles from './SunMoonPanel.module.css'

function useInView(ref, threshold = 0.2) {
  const [inView, setInView] = React.useState(false)
  React.useEffect(() => {
    const el = ref.current
    if(!el) return
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setInView(true) },
      { threshold }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [ref, threshold])
  return inView
}

export default function SunMoonPanel({ weather }) {
  const ref = useRef(null)
  const inView = useInView(ref)

  if(!weather?.daily?.sunrise?.length) return null

  const sunrise = new Date(weather.daily.sunrise[0])
  const sunset = new Date(weather.daily.sunset[0])
  const now = new Date()

  //daylight arc
  const totalMs = sunset - sunrise
  const elapsedMs = now - sunrise
  const sunProgress = Math.min(1, Math.max(0, elapsedMs / totalMs))
  const isDay = weather.current?.is_day === 1

  //svg arc
  const W = 300, H = 140
  const cx = 150, cy = 130, r = 100
  //arc goes from sunrise to sunset in a circle
  const startAngle = Math.PI //left is 180
  const endAngle = 0 //right is 0
  function polarToXY(angle) {
    return { x: cx + r * Math.cos(angle), y: cy - r * Math.sin(angle) }
  }
  const start = polarToXY(startAngle)
  const end = polarToXY(endAngle)
  const sunAngle = Math.PI - sunProgress * Math.PI
  const sunPos = polarToXY(sunAngle)

  const arcPath = `M ${start.x} ${start.y} A ${r} ${r} 0 0 1 ${end.x} ${end.y}`
  const progressAngle = Math.PI - sunProgress * Math.PI
  const progressEnd = polarToXY(progressAngle)
  const progressArc = `M ${start.x} ${start.y} A ${r} ${r} 0 0 1 ${progressEnd.x} ${progressEnd.y}`

  function fmtTime(d) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  //daylight duration
  const durationMs = sunset - sunrise
  const durationH = Math.floor(durationMs / 3600000)
  const durationM = Math.floor((durationMs % 3600000) / 60000)

  return (
    <div ref={ref} className={`${styles.wrapper} ${inView ? styles.visible : ''}`}>
      <div className={styles.titleRow}>
        <span className={styles.sectionIcon}>{isDay ? '☀️' : '🌙'}</span>
        <h3 className={styles.title}>Sun & Daylight</h3>
      </div>

      <div className={styles.inner}>
        {/*arc svg*/}
        <div className={styles.arcBox}>
          <svg viewBox={`0 0 ${W} ${H}`} className={styles.arcSvg}>
            <defs>
              <linearGradient id="arcProgress" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ff9640" />
                <stop offset="100%" stopColor="#ffe066" />
              </linearGradient>
              <filter id="sunGlowFilter">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/*horizon line*/}
            <line x1="50" y1={cy} x2={W - 50} y2={cy}
              stroke="rgba(255,200,100,0.12)" strokeWidth="1" />

            {/*full arc track*/}
            <path d={arcPath} fill="none"
              stroke="rgba(255,200,100,0.1)" strokeWidth="2"
              strokeLinecap="round" />

            {/*progress arc*/}
            <path
              d={progressArc}
              fill="none"
              stroke="url(#arcProgress)"
              strokeWidth="2.5"
              strokeLinecap="round"
              className={styles.progressArc}
              style={{
                strokeDasharray: inView ? 'none' : `${r * Math.PI}`,
                strokeDashoffset: inView ? 0 : `${r * Math.PI}`,
              }}
            />

            {/*sun/moon dot*/}
            {isDay && (
              <g>
                <circle cx={sunPos.x} cy={sunPos.y} r="10"
                  fill="rgba(255,220,80,0.2)" filter="url(#sunGlowFilter)" />
                <circle cx={sunPos.x} cy={sunPos.y} r="6"
                  fill="#ffe066" className={styles.sunDot} />
              </g>
            )}

            {/*sunrise label*/}
            <text x={start.x} y={cy + 18} textAnchor="middle"
              fontSize="9" fill="rgba(255,180,80,0.6)">
              {fmtTime(sunrise)}
            </text>
            <text x={start.x} y={cy + 28} textAnchor="middle"
              fontSize="8" fill="rgba(255,180,80,0.4)">
              sunrise
            </text>

            {/*sunset label*/}
            <text x={end.x} y={cy + 18} textAnchor="middle"
              fontSize="9" fill="rgba(255,120,40,0.6)">
              {fmtTime(sunset)}
            </text>
            <text x={end.x} y={cy + 28} textAnchor="middle"
              fontSize="8" fill="rgba(255,120,40,0.4)">
              sunset
            </text>
          </svg>
        </div>

        {/*stats*/}
        <div className={styles.stats}>
          <div className={styles.statItem}>
            <div className={styles.statValue}>{durationH}h {durationM}m</div>
            <div className={styles.statLabel}>Daylight</div>
          </div>
          <div className={styles.statItem}>
            <div className={styles.statValue}>{fmtTime(sunrise)}</div>
            <div className={styles.statLabel}>🌅 Sunrise</div>
          </div>
          <div className={styles.statItem}>
            <div className={styles.statValue}>{fmtTime(sunset)}</div>
            <div className={styles.statLabel}>🌇 Sunset</div>
          </div>
        </div>
      </div>
    </div>
  )
}
import React, { useRef } from 'react'
import { getWindDirection } from '../utils/weather'
import styles from './AtmospherePanel.module.css'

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

function WindCompass({ degrees, speed, inView }) {
  const dir = getWindDirection(degrees)
  const cx = 55, cy = 55, r = 48

  return (
    <div className={styles.compass}>
      <svg viewBox="0 0 110 110" width="110" height="110" className={styles.compassSvg}>
        <defs>
          <radialGradient id="ringBg" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(20,40,70,0.8)" />
            <stop offset="100%" stopColor="rgba(10,20,40,0.6)" />
          </radialGradient>
          <filter id="needleGlow">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/*ring background*/}
        <circle cx={cx} cy={cy} r={r} fill="url(#ringBg)"
          stroke="rgba(100,180,255,0.2)" strokeWidth="1.5" />

        {/*tick marks*/}
        {[...Array(36)].map((_, i) => {
          const angle = (i * 10 * Math.PI) / 180
          const isMajor = i % 9 === 0
          const inner = isMajor ? r - 9 : r - 5
          const x1 = cx + inner * Math.sin(angle)
          const y1 = cy - inner * Math.cos(angle)
          const x2 = cx + r * Math.sin(angle)
          const y2 = cy - r * Math.cos(angle)
          return (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
              stroke={isMajor ? 'rgba(150,200,255,0.4)' : 'rgba(100,160,220,0.18)'}
              strokeWidth={isMajor ? 1.2 : 0.7} />
          )
        })}

        {/*cardinal labels*/}
        {[
          { label: 'N', angle: 0, color: 'rgba(220,90,90,0.85)' },
          { label: 'E', angle: 90, color: 'rgba(150,200,240,0.6)' },
          { label: 'S', angle: 180, color: 'rgba(150,200,240,0.6)' },
          { label: 'W', angle: 270, color: 'rgba(150,200,240,0.6)' },
        ].map(({ label, angle, color }) => {
          const rad = (angle * Math.PI) / 180
          const lx = cx + (r - 16) * Math.sin(rad)
          const ly = cy - (r - 16) * Math.cos(rad)
          return (
            <text key={label} x={lx} y={ly + 3.5} textAnchor="middle"
              fontSize="8" fontWeight="700" fill={color}
              fontFamily="var(--font-sans)">
              {label}
            </text>
          )
        })}

        {/*needle*/}
        <g
          style={{
            transformOrigin: `${cx}px ${cy}px`,
            transform: `rotate(${inView ? degrees : 0}deg)`,
            transition: inView
              ? 'transform 1.4s cubic-bezier(0.34, 1.4, 0.64, 1) 0.3s'
              : 'none',
          }}
          filter="url(#needleGlow)"
        >
          {/*tip*/}
          <polygon
            points={`${cx},${cy - 30} ${cx - 5},${cy + 10} ${cx + 5},${cy + 10}`}
            fill="rgba(100,200,255,0.9)"
          />
          {/*tail*/}
          <polygon
            points={`${cx},${cy + 28} ${cx - 3.5},${cy + 10} ${cx + 3.5},${cy + 10}`}
            fill="rgba(60,90,140,0.55)"
          />
        </g>

        {/*center dot*/}
        <circle cx={cx} cy={cy} r="5" fill="#c8e0ff"
          stroke="rgba(60,120,200,0.4)" strokeWidth="1" />
        <circle cx={cx} cy={cy} r="2.5" fill="white" opacity="0.9" />
      </svg>

      <div className={styles.compassInfo}>
        <span className={styles.compassDir}>{dir}</span>
        <span className={styles.compassSpeed}>{Math.round(speed)} mph</span>
      </div>
    </div>
  )
}

function StatBar({ label, value, max, unit, color, delay }) {
  const pct = Math.min(100, (value / max) * 100)
  return (
    <div>
      <div className={styles.statBarHeader}>
        <span className={styles.statBarLabel}>{label}</span>
        <span className={styles.statBarValue}>{value}{unit}</span>
      </div>
      <div className={styles.statBarTrack}>
        <div
          className={styles.statBarFill}
          style={{
            width: `${pct}%`,
            background: color,
            transitionDelay: delay,
          }}
        />
      </div>
    </div>
  )
}

export default function AtmospherePanel({ weather }) {
  const ref = useRef(null)
  const inView = useInView(ref)

  if(!weather?.current) return null
  const c = weather.current

  return (
    <div ref={ref} className={`${styles.wrapper} ${inView ? styles.visible : ''}`}>
      <div className={styles.titleRow}>
        <span className={styles.sectionIcon}>🌬️</span>
        <h3 className={styles.title}>Wind & Atmosphere</h3>
      </div>

      <div className={styles.grid}>
        {/*wind compass*/}
        <div className={styles.compassCard}>
          <WindCompass
            degrees={c.wind_direction_10m || 0}
            speed={c.wind_speed_10m || 0}
            inView={inView}
          />
          {c.wind_gusts_10m > 0 && (
            <div className={styles.gustBadge}>
              Gusts up to {Math.round(c.wind_gusts_10m)} mph
            </div>
          )}
        </div>

        {/*stat bars*/}
        <div className={styles.bars}>
          <StatBar
            label="Humidity"
            value={c.relative_humidity_2m}
            max={100}
            unit="%"
            color="linear-gradient(to right, #4fa8d8, #80d4f0)"
            delay="0.1s"
          />
          <StatBar
            label="Cloud Cover"
            value={c.cloud_cover}
            max={100}
            unit="%"
            color="linear-gradient(to right, #8090a8, #b0c4d8)"
            delay="0.2s"
          />
          {c.visibility !== undefined && (
            <StatBar
              label="Visibility"
              value={Math.round(c.visibility / 1610)}
              max={20}
              unit=" miles"
              color="linear-gradient(to right, #60d8a8, #a0f0c8)"
              delay="0.3s"
            />
          )}
        </div>
      </div>
    </div>
  )
}
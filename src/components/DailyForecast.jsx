import React, { useRef } from 'react'
import { getWeatherInfo } from '../hooks/useWeather'
import { formatTemp, formatDay } from '../utils/weather'
import styles from './DailyForecast.module.css'

function useInView(ref, threshold = 0.15) {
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

export default function DailyForecast({ weather }) {
  const ref = useRef(null)
  const inView = useInView(ref)

  if(!weather?.daily) return null

  const d = weather.daily
  const days = (d.time || []).map((t, i) => ({
    time: t,
    code: d.weather_code?.[i],
    max: d.temperature_2m_max?.[i],
    min: d.temperature_2m_min?.[i],
    precip: d.precipitation_sum?.[i],
    wind: d.wind_speed_10m_max?.[i],
    sunrise: d.sunrise?.[i],
    sunset: d.sunset?.[i],
  }))

  //global min and max for bar scaling
  const allMax = Math.max(...days.map(d => d.max || 0))
  const allMin = Math.min(...days.map(d => d.min || 0))
  const range = allMax - allMin || 1

  return (
    <div ref={ref} className={`${styles.wrapper} ${inView ? styles.visible : ''}`}>
      <div className={styles.titleRow}>
        <span className={styles.sectionIcon}>📅</span>
        <h3 className={styles.title}>7-Day Outlook</h3>
      </div>

      <div className={styles.rows}>
        {days.map((day, i) => {
          const info = getWeatherInfo(day.code)
          const maxFrac = (day.max - allMin) / range
          const minFrac = (day.min - allMin) / range
          const barLeft = minFrac * 100
          const barWidth = (maxFrac - minFrac) * 100

          //sunrise and sunset
          const fmtTime = (iso) => {
            if(!iso) return ''
            const d = new Date(iso)
            return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }

          return (
            <div
              key={day.time}
              className={styles.row}
              style={{ '--i': i }}
            >
              <div className={styles.dayLabel}>
                <span className={styles.dayName}>{formatDay(day.time)}</span>
                {i === 0 && <span className={styles.todayBadge}>Today</span>}
              </div>
              <div className={styles.icon}>{info.icon}</div>
              <div className={styles.condLabel}>{info.label}</div>
              <div className={styles.tempRange}>
                <span className={styles.minTemp}>{formatTemp(day.min)}F</span>
                <div className={styles.rangeTrack}>
                  <div
                    className={styles.rangeFill}
                    style={{ left: `${barLeft}%`, width: `${Math.max(barWidth, 8)}%` }}
                  />
                </div>
                <span className={styles.maxTemp}>{formatTemp(day.max)}F</span>
              </div>
              <div className={styles.extras}>
                {day.precip > 0 && (
                  <span className={styles.extraChip}>
                    💧 {day.precip.toFixed(1)} inch
                  </span>
                )}
                {day.wind > 0 && (
                  <span className={styles.extraChip}>
                    💨 {Math.round(day.wind)} mph
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
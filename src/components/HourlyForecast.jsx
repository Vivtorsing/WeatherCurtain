import React, { useRef } from 'react'
import { getWeatherInfo } from '../hooks/useWeather'
import { formatTemp } from '../utils/weather'
import styles from './HourlyForecast.module.css'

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

export default function HourlyForecast({ weather }) {
  const ref = useRef(null)
  const inView = useInView(ref)

  if(!weather?.hourly) return null

  const now = new Date()
  const times = weather.hourly.time || []
  let start = times.findIndex(t => new Date(t) >= now)
  if(start < 0) start = 0

  const hours = times.slice(start, start + 24).map((t, i) => ({
    time: t,
    temp: weather.hourly.temperature_2m?.[start + i],
    prob: weather.hourly.precipitation_probability?.[start + i],
    code: weather.hourly.weather_code?.[start + i],
    wind: weather.hourly.wind_speed_10m?.[start + i],
  }))

  //min and max temp for bar chart
  const temps = hours.map(h => h.temp).filter(Boolean)
  const minT = Math.min(...temps)
  const maxT = Math.max(...temps)

  return (
    <div ref={ref} className={`${styles.wrapper} ${inView ? styles.visible : ''}`}>
      <div className={styles.titleRow}>
        <span className={styles.sectionIcon}>🕐</span>
        <h3 className={styles.title}>Hourly Forecast</h3>
      </div>
      <div className={styles.strip}>
        {hours.map((h, i) => {
          const d = new Date(h.time).toLocaleTimeString([], { hour: '2-digit', hour12: true })
          const label = d === '12 AM' ? 'Mid' : d === '12 PM' ? 'Noon' : d;
          const info = getWeatherInfo(h.code)
          const tempFrac = maxT > minT ? (h.temp - minT) / (maxT - minT) : 0.5
          const isNow = i === 0

          return (
            <div
              key={h.time}
              className={`${styles.card} ${isNow ? styles.nowCard : ''}`}
              style={{ '--i': i, '--temp-frac': tempFrac }}
            >
              <div className={styles.timeLabel}>{isNow ? 'Now' : label}</div>
              <div className={styles.condIcon}>{info.icon}</div>
              <div className={styles.temp}>{formatTemp(h.temp)}F</div>
              {/*temperature bar*/}
              <div className={styles.barTrack}>
                <div
                  className={styles.barFill}
                  style={{ height: `${Math.max(6, tempFrac * 40)}px` }}
                />
              </div>
              {/*precipitation probability*/}
              {h.prob > 10 && (
                <div className={styles.prob}>
                  <span className={styles.probDrop}>💧</span>
                  <span>{h.prob}%</span>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
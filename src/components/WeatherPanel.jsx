import React from 'react'
import { getWeatherInfo } from '../hooks/useWeather'
import { getWindDirection, formatTemp } from '../utils/weather'
import styles from './WeatherPanel.module.css'

export default function WeatherPanel({ weather, location, visible = false }) {
  if(!weather?.current) return null

  const c = weather.current
  const info = getWeatherInfo(c.weather_code)
  const windDir = getWindDirection(c.wind_direction_10m)

  return (
    <div className={`${styles.panel} ${visible ? styles.visible : ''}`}>
      {/*location and condition*/}
      <div className={styles.header}>
        <div className={styles.location}>
          <span className={styles.pin}>◈</span>
          <span>{location?.name || 'Somewhere Beautiful'}</span>
        </div>
        <div className={styles.condition}>
          <span className={styles.conditionIcon}>{info.icon}</span>
          <span className={styles.conditionLabel}>{info.label}</span>
        </div>
      </div>

      {/*main temperature*/}
      <div className={styles.tempBlock}>
        <div className={styles.mainTemp}>{formatTemp(c.temperature_2m)}F</div>
        <div className={styles.feelsLike}>
          feels like {formatTemp(c.apparent_temperature)}F
        </div>
      </div>

      {/*stats grid*/}
      <div className={styles.statsGrid}>
        <div className={styles.stat}>
          <div className={styles.statIcon}>💨</div>
          <div className={styles.statValue}>{Math.round(c.wind_speed_10m)} mph</div>
          <div className={styles.statLabel}>{windDir} Wind</div>
        </div>
        <div className={styles.stat}>
          <div className={styles.statIcon}>💧</div>
          <div className={styles.statValue}>{c.relative_humidity_2m}%</div>
          <div className={styles.statLabel}>Humidity</div>
        </div>
        <div className={styles.stat}>
          <div className={styles.statIcon}>☁️</div>
          <div className={styles.statValue}>{c.cloud_cover}%</div>
          <div className={styles.statLabel}>Cloud Cover</div>
        </div>
        {c.wind_gusts_10m > 0 && (
          <div className={styles.stat}>
            <div className={styles.statIcon}>🌬️</div>
            <div className={styles.statValue}>{Math.round(c.wind_gusts_10m)} mph</div>
            <div className={styles.statLabel}>Gusts</div>
          </div>
        )}
      </div>

      {/*scroll hint*/}
      <div className={styles.scrollHint}>
        <span>Scroll to explore</span>
        <span className={styles.arrow}>↓</span>
      </div>
    </div>
  )
}
import React, { useRef } from 'react'
import { getCategory } from '../utils/weather'
import PrecipChart from './PrecipChart'
import HourlyForecast from './HourlyForecast'
import DailyForecast from './DailyForecast'
import SunMoonPanel from './SunMoonPanel'
import AtmospherePanel from './AtmospherePanel'
import styles from './ForecastSection.module.css'

function useInView(ref, threshold = 0.1) {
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

export default function ForecastSection({ weather, location }) {
  const heroRef = useRef(null)
  const heroInView = useInView(heroRef)

  if(!weather) return null

  const category = getCategory(weather?.current?.weather_code ?? 0)
  const hasPrecip = ['rain', 'storm', 'snow'].includes(category)

  //check if there is hourly precip data
  const hourlyPrecip = weather?.hourly?.precipitation || []
  const anyPrecip = hourlyPrecip.some(v => v > 0.05)
  const showPrecipChart = hasPrecip || anyPrecip

  return (
    <section className={styles.section}>
      <div className={styles.topBleed} />

      {/*hero heading*/}
      <div
        ref={heroRef}
        className={`${styles.hero} ${heroInView ? styles.heroVisible : ''}`}
      >
        <div className={styles.heroEyebrow}>
          <span className={styles.eyebrowDot} />
          Full Forecast
          <span className={styles.eyebrowDot} />
        </div>
        <h2 className={styles.heroTitle}>
          {location?.name || 'Your Location'}
        </h2>
        <p className={styles.heroSub}>
          Scroll to explore what the sky has in store
        </p>
      </div>

      {/*forecast cards*/}
      <div className={styles.content}>

        {/*precip chart*/}
        {showPrecipChart && (
          <div className={styles.card}>
            <PrecipChart weather={weather} />
          </div>
        )}

        {/*hourly*/}
        <div className={styles.card}>
          <HourlyForecast weather={weather} />
        </div>

        {/*daily with sun and moon on the side*/}
        <div className={`${styles.card} ${styles.twoCol}`}>
          <DailyForecast weather={weather} />
          <div className={styles.aside}>
            <SunMoonPanel weather={weather} />
            <AtmospherePanel weather={weather} />
          </div>
        </div>

      </div>

      {/*footer*/}
      <div className={styles.footer}>
        <p className={styles.footerText}>Data from Open-Meteo · Updates on location change</p>
      </div>
    </section>
  )
}
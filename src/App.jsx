import React, { useRef, useState } from 'react'
import { useLenis } from './hooks/useLenis'
import { useWeather } from './hooks/useWeather'
import InteriorScene from './components/InteriorScene'
import OutdoorScene from './components/OutdoorScene'
import WeatherPanel from './components/WeatherPanel'
import LocationSearch from './components/LocationSearch'
import TestWeatherPanel from './components/TestWeatherPanel'
import ForecastSection from './components/ForecastSection'
import { makeTestWeather } from './utils/testWeatherData'
import styles from './App.module.css'

function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max)
}

export default function App() {
  const { scrollY, scrollProgress } = useLenis()
  const { location, weather, loading, error, searchQuery, setSearchQuery, searchLocation } = useWeather()

  //test mode
  const [testEnabled, setTestEnabled] = useState(false)
  const [testPreset, setTestPreset] = useState('Clear Day')
  const activeWeather = testEnabled ? makeTestWeather(testPreset) : weather
  const activeLocation = testEnabled ? { name: `Test — ${testPreset}` } : location

  //window open progress
  const windowSectionHeight = typeof window !== 'undefined' ? window.innerHeight * 1.6 : 900
  const openProgress = clamp(scrollY / windowSectionHeight, 0, 1)
  const panelVisible = openProgress > 0.75
  const outdoorParallax = -openProgress * 30

  return (
    <div className={styles.app}>
      <LocationSearch
        value={searchQuery}
        onChange={setSearchQuery}
        onSearch={searchLocation}
        loading={loading}
      />

      {/*window scene*/}
      <section className={styles.windowSection}>
        <div className={styles.stickyViewport}>
          <div
            className={styles.interiorLayer}
            style={{ opacity: clamp(1 - openProgress * 1.6, 0, 1) }}
          >
            <InteriorScene openProgress={openProgress}>
              <div style={{ transform: `translateY(${outdoorParallax}px)`, height: '130%', marginTop: '-15%' }}>
                <OutdoorScene weather={activeWeather} scrollProgress={openProgress} />
              </div>
            </InteriorScene>
          </div>

          <div
            className={styles.outdoorLayer}
            style={{ opacity: clamp((openProgress - 0.5) * 2.5, 0, 1) }}
          >
            <OutdoorScene weather={activeWeather} scrollProgress={openProgress} />
          </div>

          <WeatherPanel
            weather={activeWeather}
            location={activeLocation}
            visible={panelVisible && (!loading || testEnabled)}
          />

          {loading && (
            <div className={styles.loadingOverlay}>
              <div className={styles.loadingDot} />
              <div className={styles.loadingDot} />
              <div className={styles.loadingDot} />
            </div>
          )}

          {openProgress < 0.05 && !loading && (
            <div className={styles.scrollPrompt}>
              <div className={styles.scrollText}>scroll to open the window</div>
              <div className={styles.scrollMouse}>
                <div className={styles.scrollWheel} />
              </div>
            </div>
          )}

          {error && (
            <div className={styles.errorToast}>
              <span>⚠</span> {error}
            </div>
          )}
        </div>
      </section>

      {/*forecast scene*/}
      {(activeWeather || loading) && (
        <ForecastSection
          weather={activeWeather}
          location={activeLocation}
        />
      )}

      {/*test weather panel*/}
      {/*<TestWeatherPanel
        enabled={testEnabled}
        onToggle={setTestEnabled}
        activePreset={testPreset}
        onPresetChange={setTestPreset}
      />*/}
    </div>
  )
}
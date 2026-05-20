import React, { useState } from 'react'
import { TEST_PRESETS } from '../utils/testWeatherData'
import styles from './TestWeatherPanel.module.css'

export default function TestWeatherPanel({ enabled, onToggle, activePreset, onPresetChange }) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className={`${styles.panel} ${collapsed ? styles.collapsed : ''}`}>
      {/*header row*/}
      <div className={styles.header}>
        <label className={styles.toggleLabel}>
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => onToggle(e.target.checked)}
            className={styles.checkbox}
          />
          <span className={styles.toggleTrack}>
            <span className={styles.toggleThumb} />
          </span>
          <span className={styles.labelText}>Test Mode</span>
        </label>
        <button
          className={styles.collapseBtn}
          onClick={() => setCollapsed(v => !v)}
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          {collapsed ? '▸' : '▾'}
        </button>
      </div>

      {/*preset grid*/}
      {!collapsed && (
        <div className={styles.body}>
          <p className={styles.hint}>Select a preset to override live weather</p>
          <div className={styles.grid}>
            {Object.keys(TEST_PRESETS).map((name) => (
              <button
                key={name}
                className={`${styles.preset} ${activePreset === name && enabled ? styles.active : ''}`}
                onClick={() => { onPresetChange(name); if (!enabled) onToggle(true) }}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
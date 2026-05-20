import React, { useState, useRef } from 'react'
import styles from './LocationSearch.module.css'

export default function LocationSearch({ value, onChange, onSearch, loading }) {
  const [focused, setFocused] = useState(false)
  const inputRef = useRef(null)

  function handleKeyDown(e) {
    if(e.key === 'Enter') {
      onSearch(value)
    }
  }

  return (
    <div className={`${styles.wrapper} ${focused ? styles.focused : ''}`}>
      <div className={styles.inner}>
        <span className={styles.searchIcon}>
          {loading ? (
            <span className={styles.spinner} />
          ) : (
            '⌕'
          )}
        </span>
        <input
          ref={inputRef}
          type="text"
          className={styles.input}
          placeholder="Search a location..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          spellCheck={false}
        />
        {value && (
          <button className={styles.clearBtn} onClick={() => onChange('')}>
            ×
          </button>
        )}
        <button
          className={styles.searchBtn}
          onClick={() => onSearch(value)}
          disabled={loading || !value.trim()}
        >
          Go
        </button>
      </div>
    </div>
  )
}
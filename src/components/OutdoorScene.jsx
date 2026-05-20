import React, { useEffect, useRef, useMemo } from 'react'
import { getSkyColors, getCategory, getWindIntensity } from '../utils/weather'
import styles from './OutdoorScene.module.css'

function Cloud({ x, y, scale = 1, opacity = 0.85, speed = 1, index = 0 }) {
  return (
    <g
      className={styles.cloud}
      style={{
        '--cloud-x': `${x}px`,
        '--cloud-y': `${y}px`,
        '--cloud-scale': scale,
        '--cloud-opacity': opacity,
        '--cloud-speed': `${speed}s`,
        '--cloud-delay': `${index * -4}s`,
      }}
    >
      <ellipse cx="0" cy="0" rx="60" ry="28" fill="currentColor" />
      <ellipse cx="-30" cy="8" rx="38" ry="22" fill="currentColor" />
      <ellipse cx="32" cy="10" rx="42" ry="20" fill="currentColor" />
      <ellipse cx="0" cy="12" rx="55" ry="18" fill="currentColor" />
    </g>
  )
}

function RainDrops({ intensity = 0.5, windAngle = 10 }) {
  const drops = useMemo(() => {
    const count = Math.floor(intensity * 80)
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * 120 - 10,
      delay: Math.random() * 1.5,
      length: 8 + Math.random() * 12,
      speed: 0.4 + Math.random() * 0.4,
      opacity: 0.3 + Math.random() * 0.5,
    }))
  }, [intensity])

  if(intensity < 0.1) return null

  return (
    <g className={styles.rain} style={{ '--wind-angle': `${windAngle}deg` }}>
      {drops.map((d) => (
        <line
          key={d.id}
          className={styles.raindrop}
          x1={`${d.x}%`}
          y1="-5%"
          x2={`${d.x - 2}%`}
          y2={`${-5 + d.length}%`}
          stroke="rgba(160,200,240,0.7)"
          strokeWidth="0.8"
          style={{
            '--drop-delay': `${d.delay}s`,
            '--drop-speed': `${d.speed}s`,
            opacity: d.opacity,
          }}
        />
      ))}
    </g>
  )
}

function SnowFlakes({ intensity = 0.5 }) {
  const flakes = useMemo(() => {
    const count = Math.floor(intensity * 60)
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * 110 - 5,
      r: 0.55 + Math.random() * 0.7,
      size: 2 + Math.random() * 4,
      delay: Math.random() * 4,
      speed: 2 + Math.random() * 3,
      drift: (Math.random() - 0.5) * 30,
    }))
  }, [intensity])

  if(intensity < 0.1) return null

  return (
    <g className={styles.snow}>
      {flakes.map((f) => (
        <circle
          key={f.id}
          className={styles.snowflake}
          cx={`${f.x}%`}
          cy="-5%"
          r={f.size}
          fill="rgba(220,240,255,0.85)"
          style={{
            '--flake-delay': `${f.delay}s`,
            '--flake-speed': `${f.speed}s`,
            '--flake-drift': `${f.drift}px`,
          }}
        />
      ))}
    </g>
  )
}

//animated tree with wind effect
function WindTree({ windIntensity = 0.1, x = 70, y = 84, isDay = true }) {
  const swayAmount = windIntensity * 12
  //trunk height
  const trunkH = 10
  const trunkW = 1.8

  const leafDark = isDay ? '#1f4a28' : '#14281a'
  const leafMid = isDay ? '#2d6b38' : '#1c3820'
  const leafLight = isDay ? '#3d8a4a' : '#264a2c'
  const leafTop = isDay ? '#4a9a55' : '#2d5835'
  const trunk = isDay ? '#2d1a08' : '#160d04'
  const trunkSecond = isDay ? '#3d2510' : '#1e1008'

  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        x={-trunkW / 2} y={-trunkH}
        width={trunkW} height={trunkH}
        fill={trunk} rx="0.4"
      />
      <rect
        x={-trunkW * 0.4} y={-trunkH}
        width={trunkW * 0.8} height={trunkH}
        fill={trunkSecond} rx="0.3"
      />

      <g
        className={styles.treeBranches}
        style={{
          '--sway': `${swayAmount}deg`,
          '--sway-speed': `${1.8 - windIntensity * 0.8}s`,
          transformOrigin: `0px ${-trunkH}px`,
        }}
      >
        {/*lower foliage cluster*/}
        <ellipse cx="0" cy={-trunkH - 4} rx="7" ry="4.5" fill={leafDark} />
        <ellipse cx="-4" cy={-trunkH - 3} rx="5.5" ry="3.5" fill={leafMid} />
        <ellipse cx="4" cy={-trunkH - 2.5} rx="6" ry="3.8" fill={leafDark} />

        {/*mid foliage*/}
        <ellipse cx="0" cy={-trunkH - 10} rx="5.5" ry="4" fill={leafMid} />
        <ellipse cx="-3" cy={-trunkH - 9} rx="4.5" ry="3.2" fill={leafLight} />
        <ellipse cx="3" cy={-trunkH - 8.5} rx="5" ry="3.5" fill={leafMid} />

        {/*upper foliage*/}
        <ellipse cx="0" cy={-trunkH - 16} rx="4" ry="3.2" fill={leafLight} />
        <ellipse cx="-2" cy={-trunkH - 15.5} rx="3.5" ry="2.5" fill={leafTop} />
        <ellipse cx="2" cy={-trunkH - 15} rx="3.8" ry="3" fill={leafLight} />

        {/*top tuft*/}
        <ellipse cx="0" cy={-trunkH - 20} rx="2.5" ry="2.5" fill={leafTop} />

        {/*individual fluttering leaves*/}
        {[...Array(8)].map((_, i) => (
          <ellipse
            key={i}
            className={styles.leaf}
            cx={(i % 4 - 1.5) * 3.5}
            cy={-trunkH - 6 - (i % 3) * 5}
            rx="1.4" ry="0.9"
            fill={leafMid}
            style={{
              '--leaf-delay': `${i * 0.15}s`,
              '--leaf-sway': `${swayAmount * 1.4}deg`,
              transformOrigin: `${(i % 4 - 1.5) * 3.5}px ${-trunkH - 6 - (i % 3) * 5 + 0.9}px`,
            }}
          />
        ))}
      </g>
    </g>
  )
}

//small bushes
function Bush({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x}%, ${y}%) scale(${scale})`}>
      <ellipse cx="0" cy="0" rx="6%" ry="3.5%" fill="#388d4a" />
      <ellipse cx="-3%" cy="1%" rx="4%" ry="2.5%" fill="#2d6b38" />
      <ellipse cx="3%" cy="0.5%" rx="5%" ry="3%" fill="#1f4a28" />
      <ellipse cx="0" cy="-1%" rx="4%" ry="2.5%" fill="#2d6b38" />
    </g>
  )
}

//wildflowers
function Flowers({ windIntensity = 0.1, isDay = true }) {
  const flowers = useMemo(() => [
    { x: 15, y: 79, color: '#e8c56a', stemH: 3.8 },
    { x: 22, y: 82, color: '#f08080', stemH: 3.2 },
    { x: 35, y: 81, color: '#f4a460', stemH: 4.2 },
    { x: 58, y: 83, color: '#f08080', stemH: 3.0 },
    { x: 88, y: 80, color: '#d4a0d4', stemH: 4.5 },
    { x: 92, y: 78, color: '#e8c56a', stemH: 3.6 },
  ], [])

  const stemColor = isDay ? '#4a8c52' : '#264830'
  const leafColor = isDay ? '#3d7a45' : '#1e3820'
  const petalAlpha = isDay ? 0.92 : 0.38
  const centerColor = isDay ? '#fff9e0' : '#8a7840'

  return (
    <g>
      {flowers.map((f, i) => (
        <g
          key={i}
          className={styles.flower}
          style={{
            '--flower-sway': `${windIntensity * 14}deg`,
            '--flower-delay': `${i * 0.22}s`,
            '--flower-speed': `${1.4 + (i % 3) * 0.2 - windIntensity * 0.4}s`,
            transformOrigin: `${f.x}px ${f.y}px`,
          }}
        >
          {/*stem*/}
          <line
            x1={f.x} y1={f.y}
            x2={f.x} y2={f.y - f.stemH}
            stroke={stemColor}
            strokeWidth="0.45"
            strokeLinecap="round"
          />
          {/*small leaf*/}
          <ellipse
            cx={f.x + 0.8}
            cy={f.y - f.stemH * 0.55}
            rx="1.1" ry="0.55"
            fill={leafColor}
            transform={`rotate(-30, ${f.x + 0.8}, ${f.y - f.stemH * 0.55})`}
          />
          {/*flower head*/}
          <circle cx={f.x} cy={f.y - f.stemH} r="1.1" fill={f.color} opacity={petalAlpha} />
          <circle cx={f.x} cy={f.y - f.stemH} r="0.45" fill={centerColor} opacity={petalAlpha} />
        </g>
      ))}
    </g>
  )
}

export default function OutdoorScene({ weather, scrollProgress = 0 }) {
  const svgRef = useRef(null)

  const currentWeather = weather?.current
  const weatherCode = currentWeather?.weather_code ?? 0
  const isDay = currentWeather?.is_day ?? 1
  const windSpeed = currentWeather?.wind_speed_10m ?? 5
  const cloudCover = currentWeather?.cloud_cover ?? 20

  const skyColors = getSkyColors(weatherCode, isDay, cloudCover)
  const category = getCategory(weatherCode)
  const windIntensity = getWindIntensity(windSpeed)

  const isRaining = category === 'rain' || category === 'storm'
  const isSnowing = category === 'snow'
  const rainIntensity = isRaining ? Math.min(1, windSpeed / 30 + 0.3) : 0
  const snowIntensity = isSnowing ? 0.6 : 0

  //fog
  const fogOpacity = category === 'fog' ? 0.5 : 0

  //star visibility
  const showStars = !isDay && (category === 'clear' || category === 'cloudy')

  //moon
  const showMoon = !isDay

  const stars = useMemo(() => {
    return Array.from({ length: 60 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 45,
      size: 0.5 + Math.random() * 1.5,
      twinkleDelay: Math.random() * 4,
    }))
  }, [])

  const sunX = isDay ? 75 : 20
  const sunY = 18

  return (
    <div className={styles.scene}>
      <svg
        ref={svgRef}
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid slice"
        className={styles.svg}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/*sky gradient*/}
          <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={skyColors.top} />
            <stop offset="50%" stopColor={skyColors.mid} />
            <stop offset="100%" stopColor={skyColors.bottom} />
          </linearGradient>

          {/*hill gradients*/}
          <linearGradient id="hillFar" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={isDay ? '#2a5c35' : '#1a2e20'} />
            <stop offset="100%" stopColor={isDay ? '#1f4228' : '#141e18'} />
          </linearGradient>
          <linearGradient id="hillMid" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={isDay ? '#3d7a45' : '#253028'} />
            <stop offset="100%" stopColor={isDay ? '#2d5c35' : '#1a2520'} />
          </linearGradient>
          <linearGradient id="hillFront" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={isDay ? '#4a8c52' : '#2d3d30'} />
            <stop offset="100%" stopColor={isDay ? '#3a6e42' : '#222c24'} />
          </linearGradient>
          <linearGradient id="groundGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={isDay ? '#4a8c52' : '#2a3a2c'} />
            <stop offset="100%" stopColor={isDay ? '#3d7a45' : '#1f2d20'} />
          </linearGradient>

          {/*sun glow*/}
          <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={isDay ? '#fffde0' : '#fffae0'} stopOpacity="1" />
            <stop offset="40%" stopColor={isDay ? '#ffd54f' : '#fff3cd'} stopOpacity="0.9" />
            <stop offset="100%" stopColor={isDay ? '#ff8f00' : '#ffd54f'} stopOpacity="0" />
          </radialGradient>

          {/*crescent moon*/}
          <mask id="moonMask">
            {/*full visible area*/}
            <rect width="100%" height="100%" fill="white" />

            {/*cutout*/}
            <circle
              cx={`${sunX + 1.2}%`}
              cy={`${sunY - 0.5}%`}
              r="2.8%"
              fill="black"
            />
          </mask>

          <clipPath id="moonClip">
            <circle
              cx={`${sunX}%`}
              cy={`${sunY}%`}
              r="3.5%"
            />
          </clipPath>

          {/*moon glow*/}
          <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f0f0e0" stopOpacity="1" />
            <stop offset="60%" stopColor="#d0d0c0" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#a0a090" stopOpacity="0" />
          </radialGradient>

          {/*fog filter*/}
          <filter id="fogFilter">
            <feTurbulence type="fractalNoise" baseFrequency="0.015" numOctaves="3" seed="2" />
            <feDisplacementMap in="SourceGraphic" scale="3" />
          </filter>

          {/*clip path for scene*/}
          <clipPath id="sceneClip">
            <rect x="0" y="0" width="100" height="100" />
          </clipPath>
        </defs>

        {/*sky*/}
        <rect x="0" y="0" width="100" height="100" fill="url(#skyGrad)" />

        {/*stars*/}
        {showStars && (
          <g className={styles.stars}>
            {stars.map((s) => (
              <circle
                key={s.id}
                className={styles.star}
                cx={`${s.x}%`}
                cy={`${s.y}%`}
                r={`${s.size * 0.3}%`}
                fill="white"
                style={{ '--twinkle-delay': `${s.twinkleDelay}s` }}
              />
            ))}
          </g>
        )}

        {/*sun or moon*/}
        {isDay ? (
          <g>
            <ellipse cx={`${sunX}%`} cy={`${sunY}%`} rx="12%" ry="12%" fill="url(#sunGlow)" opacity="0.6" />
            <circle cx={`${sunX}%`} cy={`${sunY}%`} r="4%" fill="#fffde0" />
            <circle cx={`${sunX}%`} cy={`${sunY}%`} r="3.5%" fill="#ffd54f" />
          </g>
        ) : (
          <g>
            <ellipse cx={`${sunX}%`} cy={`${sunY}%`} rx="8%" ry="8%" fill="url(#moonGlow)" opacity="0.5" />
            <circle cx={`${sunX}%`} cy={`${sunY}%`} r="3.5%" fill="#f0f0e0" />
            <circle cx={`${sunX + 1.2}%`} cy={`${sunY - 0.5}%`} r="2.8%" fill={skyColors.top} clip-path="url(#moonClip)" />
          </g>
        )}

        {/*clouds*/}
        {cloudCover > 10 && (
          <g
            className={styles.clouds}
            style={{ color: isDay ? 'rgba(240,248,255,0.88)' : 'rgba(80,90,110,0.7)' }}
          >
            <Cloud x={15} y={12} scale={1.1} opacity={0.75} speed={35} index={0} />
            <Cloud x={45} y={8} scale={0.85} opacity={0.65} speed={45} index={1} />
            <Cloud x={70} y={15} scale={1.2} opacity={0.8} speed={40} index={2} />
            {cloudCover > 40 && (
              <>
                <Cloud x={25} y={20} scale={0.9} opacity={0.6} speed={50} index={3} />
                <Cloud x={58} y={22} scale={1.0} opacity={0.7} speed={38} index={4} />
              </>
            )}
            {cloudCover > 70 && (
              <>
                <Cloud x={35} y={25} scale={1.3} opacity={.75} speed={42} index={5} />
                <Cloud x={82} y={18} scale={1.1} opacity={.8} speed={55} index={6} />
              </>
            )}
          </g>
        )}

        {/*rain*/}
        {isRaining && (
          <g clipPath="url(#sceneClip)">
            <RainDrops intensity={rainIntensity} windAngle={15} />
          </g>
        )}

        {/*snow*/}
        {isSnowing && (
          <g clipPath="url(#sceneClip)">
            <SnowFlakes intensity={snowIntensity} />
          </g>
        )}

        {/*far hills*/}
        <path
          d="M -5 65 Q 15 50 30 58 Q 45 52 60 60 Q 75 48 90 57 Q 105 55 110 62 L 110 100 L -5 100 Z"
          fill="url(#hillFar)"
          opacity="0.85"
        />

        {/*mid hills*/}
        <path
          d="M -5 72 Q 10 60 25 68 Q 40 58 55 66 Q 68 58 80 67 Q 95 62 110 70 L 110 100 L -5 100 Z"
          fill="url(#hillMid)"
        />

        {/*front hills*/}
        <path
          d="M -5 80 Q 15 73 30 78 Q 48 72 65 79 Q 82 74 110 80 L 110 100 L -5 100 Z"
          fill="url(#hillFront)"
        />

        {/*ground*/}
        <rect x="-5" y="84" width="115" height="20" fill="url(#groundGrad)" />

        {/*grass texture lines*/}
        {isDay && (
          <g opacity="0.3">
            {[...Array(12)].map((_, i) => (
              <line
                key={i}
                x1={`${i * 9}%`}
                y1="84%"
                x2={`${i * 9 + 1}%`}
                y2="81%"
                stroke="#5aaa62"
                strokeWidth="0.4%"
                opacity={0.5 + Math.random() * 0.5}
              />
            ))}
          </g>
        )}

        {/*bushes*/}
        <Bush x={8} y={79} scale={0.9} />
        <Bush x={38} y={81} scale={0.7} />
        <Bush x={55} y={80} scale={1.1} />
        <Bush x={85} y={78} scale={0.8} />
        <Bush x={95} y={82} scale={0.6} />

        {/*flowers*/}
        <Flowers windIntensity={windIntensity} isDay={isDay} />

        {/*main tree*/}
        <WindTree windIntensity={windIntensity} x={70} y={84} isDay={isDay} />

        {/*smaller tree*/}
        <g transform="scale(0.62)" style={{ transformOrigin: '28px 72px' }}>
          <WindTree windIntensity={windIntensity * 0.8} x={28} y={72} isDay={isDay} />
        </g>

        {/*fog overlay*/}
        {fogOpacity > 0 && (
          <rect
            x="0"
            y="50%"
            width="100%"
            height="55%"
            fill="rgba(180,180,190,0.4)"
            filter="url(#fogFilter)"
            opacity={fogOpacity}
          />
        )}

        {/*lightning*/}
        {category === 'storm' && (
          <g className={styles.lightning}>
            <polyline
              points="52,20 49,38 53,38 48,60"
              stroke="rgba(252, 192, 30, 0.9)"
              strokeWidth="0.8%"
              fill="none"
              strokeLinecap="round"
            />
          </g>
        )}
      </svg>
    </div>
  )
}
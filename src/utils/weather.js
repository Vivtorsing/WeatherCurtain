export function getWindDirection(degrees) {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  return dirs[Math.round(degrees / 45) % 8]
}

export function getSkyColors(weatherCode, isDay, cloudCover = 0) {
  const category = getCategory(weatherCode)
  const nightFactor = isDay ? 1 : 0

  if(!isDay) {
    return {
      top: '#0a0e1a',
      mid: '#0f1525',
      bottom: '#1a2035',
    }
  }

  switch (category) {
    case 'clear':
      return {
        top: '#1a3a6e',
        mid: '#2d6ea8',
        bottom: '#87ceeb',
      }
    case 'cloudy':
      return {
        top: '#2a3a50',
        mid: '#3a5068',
        bottom: '#6a8aa0',
      }
    case 'rain':
    case 'storm':
      return {
        top: '#1a2030',
        mid: '#252d3d',
        bottom: '#3a4555',
      }
    case 'snow':
      return {
        top: '#2a3545',
        mid: '#4a5a70',
        bottom: '#8a9aaa',
      }
    case 'fog':
      return {
        top: '#3a3a3a',
        mid: '#5a5a5a',
        bottom: '#8a8a8a',
      }
    default:
      return {
        top: '#1a3a6e',
        mid: '#2d6ea8',
        bottom: '#87ceeb',
      }
  }
}

export function getCategory(weatherCode) {
  //console.log(weatherCode)
  if(weatherCode === 0 || weatherCode === 1) return 'clear'
  if(weatherCode === 2 || weatherCode === 3) return 'cloudy'
  if(weatherCode === 45 || weatherCode === 48) return 'fog'
  if(weatherCode >= 51 && weatherCode <= 67) return 'rain'
  if(weatherCode >= 71 && weatherCode <= 77) return 'snow'
  if(weatherCode >= 80 && weatherCode <= 82) return 'rain'
  if(weatherCode >= 85 && weatherCode <= 86) return 'snow'
  if(weatherCode >= 95) return 'storm'
  return 'clear'
}

export function formatTemp(temp) {
  return `${Math.round(temp)}°`
}

export function formatTime(isoString) {
  const date = new Date(isoString)
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export function formatDay(isoString) {
  const date = new Date(isoString)
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  if(date.toDateString() === today.toDateString()) return 'Today'
  if(date.toDateString() === tomorrow.toDateString()) return 'Tomorrow'
  return date.toLocaleDateString([], { weekday: 'long' })
}

export function getWindIntensity(windSpeed) {
  if(windSpeed < 5) return 0.05
  if(windSpeed < 10) return 0.15
  if(windSpeed < 20) return 0.3
  if(windSpeed < 30) return 0.5
  if(windSpeed < 45) return 0.7
  return 0.95
}
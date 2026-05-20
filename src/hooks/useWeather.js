import { useState, useEffect, useCallback } from 'react'

const WMO_CODES = {
  0: { label: 'Clear Sky', icon: '☀️', category: 'clear' },
  1: { label: 'Mainly Clear', icon: '🌤️', category: 'clear' },
  2: { label: 'Partly Cloudy', icon: '⛅', category: 'cloudy' },
  3: { label: 'Overcast', icon: '☁️', category: 'cloudy' },
  45: { label: 'Foggy', icon: '🌫️', category: 'fog' },
  48: { label: 'Icy Fog', icon: '🌫️', category: 'fog' },
  51: { label: 'Light Drizzle', icon: '🌦️', category: 'rain' },
  53: { label: 'Drizzle', icon: '🌦️', category: 'rain' },
  55: { label: 'Heavy Drizzle', icon: '🌧️', category: 'rain' },
  61: { label: 'Light Rain', icon: '🌧️', category: 'rain' },
  63: { label: 'Rain', icon: '🌧️', category: 'rain' },
  65: { label: 'Heavy Rain', icon: '🌧️', category: 'rain' },
  71: { label: 'Light Snow', icon: '🌨️', category: 'snow' },
  73: { label: 'Snow', icon: '❄️', category: 'snow' },
  75: { label: 'Heavy Snow', icon: '❄️', category: 'snow' },
  77: { label: 'Snow Grains', icon: '🌨️', category: 'snow' },
  80: { label: 'Light Showers', icon: '🌦️', category: 'rain' },
  81: { label: 'Showers', icon: '🌧️', category: 'rain' },
  82: { label: 'Heavy Showers', icon: '⛈️', category: 'rain' },
  85: { label: 'Snow Showers', icon: '🌨️', category: 'snow' },
  86: { label: 'Heavy Snow Showers', icon: '❄️', category: 'snow' },
  95: { label: 'Thunderstorm', icon: '⛈️', category: 'storm' },
  96: { label: 'Thunderstorm w/ Hail', icon: '⛈️', category: 'storm' },
  99: { label: 'Thunderstorm w/ Heavy Hail', icon: '⛈️', category: 'storm' },
}

export function getWeatherInfo(code) {
  return WMO_CODES[code] || { label: 'Unknown', icon: '🌡️', category: 'clear' }
}

//default random locations to start at
const DEFAULT_LOCATIONS = [
  { name: 'Scottish Highlands', lat: 57.12, lon: -4.71 },
  { name: 'Tuscany, Italy', lat: 43.47, lon: 11.15 },
  { name: 'Black Forest, Germany', lat: 48.0, lon: 8.0 },
  { name: 'Kyoto, Japan', lat: 35.01, lon: 135.77 },
  { name: 'Vermont, USA', lat: 44.26, lon: -72.58 },
  { name: 'New Zealand Alps', lat: -43.74, lon: 170.1 },
  { name: 'Norwegian Fjords', lat: 61.1, lon: 6.8 },
  { name: 'Patagonia, Argentina', lat: -41.14, lon: -71.31 },
]

export function useWeather() {
  const [location, setLocation] = useState(null)
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')

  const fetchWeather = useCallback(async (lat, lon) => {
    setLoading(true)
    setError(null)
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m,weather_code,cloud_cover,visibility,is_day&hourly=temperature_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,sunrise,sunset&wind_speed_unit=mph&temperature_unit=fahrenheit&precipitation_unit=inch&timezone=auto&forecast_days=7`
      const res = await fetch(url)
      if(!res.ok) throw new Error('Weather fetch failed')
      const data = await res.json()
      //console.log(data);
      setWeather(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  const searchLocation = useCallback(async (query) => {
    if(!query.trim()) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=jsonv2&limit=1`,
        { headers: { 'Accept-Language': 'en' } }
      )
      if(!res.ok) throw new Error('Location search failed')
      const data = await res.json()
      //console.log(data);
      if(!data.length) throw new Error('Location not found')
      const place = data[0]
      const newLocation = {
        name: place.display_name.split(',').slice(0, 2).join(',').trim(),
        lat: parseFloat(place.lat),
        lon: parseFloat(place.lon),
      }
      setLocation(newLocation)
      await fetchWeather(newLocation.lat, newLocation.lon)
    } catch (e) {
      setError(e.message)
      setLoading(false)
    }
  }, [fetchWeather])

  //start the page with a random location
  useEffect(() => {
    const random = DEFAULT_LOCATIONS[Math.floor(Math.random() * DEFAULT_LOCATIONS.length)]
    setLocation(random)
    fetchWeather(random.lat, random.lon)
  }, [fetchWeather])

  return {
    location,
    weather,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    searchLocation,
  }
}
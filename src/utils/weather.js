const CODES = {
  0: { label: 'Clear sky', kind: 'clear' },
  1: { label: 'Mainly clear', kind: 'clear' },
  2: { label: 'Partly cloudy', kind: 'cloud' },
  3: { label: 'Overcast', kind: 'cloud' },
  45: { label: 'Fog', kind: 'fog' },
  48: { label: 'Depositing rime fog', kind: 'fog' },
  51: { label: 'Light drizzle', kind: 'rain' },
  53: { label: 'Moderate drizzle', kind: 'rain' },
  55: { label: 'Dense drizzle', kind: 'rain' },
  56: { label: 'Light freezing drizzle', kind: 'rain' },
  57: { label: 'Dense freezing drizzle', kind: 'rain' },
  61: { label: 'Slight rain', kind: 'rain' },
  63: { label: 'Moderate rain', kind: 'rain' },
  65: { label: 'Heavy rain', kind: 'rain' },
  66: { label: 'Light freezing rain', kind: 'rain' },
  67: { label: 'Heavy freezing rain', kind: 'rain' },
  71: { label: 'Slight snowfall', kind: 'snow' },
  73: { label: 'Moderate snowfall', kind: 'snow' },
  75: { label: 'Heavy snowfall', kind: 'snow' },
  77: { label: 'Snow grains', kind: 'snow' },
  80: { label: 'Slight rain showers', kind: 'rain' },
  81: { label: 'Moderate rain showers', kind: 'rain' },
  82: { label: 'Violent rain showers', kind: 'rain' },
  85: { label: 'Slight snow showers', kind: 'snow' },
  86: { label: 'Heavy snow showers', kind: 'snow' },
  95: { label: 'Thunderstorm', kind: 'storm' },
  96: { label: 'Thunderstorm with hail', kind: 'storm' },
  99: { label: 'Thunderstorm with hail', kind: 'storm' },
}

export function describeWeather(code) {
  return CODES[code] || { label: 'Unknown', kind: 'cloud' }
}

export function moodLabel(code, isDay) {
  const { kind } = describeWeather(code)
  if (kind === 'clear') return isDay ? 'Clear sunshine' : 'Clear moonlight'
  if (kind === 'cloud') {
    if (isDay) return code === 2 ? 'Partly sunny' : 'Cloudy skies'
    return 'Hazy moonlight'
  }
  if (kind === 'fog') return isDay ? 'Misty morning' : 'Misty moonlight'
  if (kind === 'rain') return isDay ? 'Gentle showers' : 'Night showers'
  if (kind === 'snow') return isDay ? 'Snowfall' : 'Snow at night'
  if (kind === 'storm') return 'Thunderstorm'
  return 'Hazy moonlight'
}

export function toUnit(celsius, unit) {
  if (celsius == null || Number.isNaN(celsius)) return '--'
  return Math.round(unit === 'F' ? celsius * 9 / 5 + 32 : celsius)
}

export function hourOf(value) {
  return Number(String(value).slice(11, 13))
}

export function timePart(value) {
  return String(value || '').slice(11, 16) || '--:--'
}

export function dayLabel(dateStr, todayStr) {
  if (!dateStr) return ''
  if (dateStr === todayStr) return 'Today'
  const [y, m, d] = dateStr.split('-').map(Number)
  const [ty, tm, td] = String(todayStr).slice(0, 10).split('-').map(Number)
  const diff = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(ty, tm - 1, td)) / 86400000)
  if (diff === 1) return 'Tomorrow'
  if (diff === -1) return 'Yesterday'
  if (diff < -1 || diff > 13) return `${d}/${m}`
  return new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)))
}

export function aqiInfo(value) {
  if (value == null) return { label: 'No data', color: '#94a3b8', tip: 'Air quality data unavailable.' }
  if (value <= 50) return { label: 'Good', color: '#4ade80', tip: 'The air is fresh and clean.' }
  if (value <= 100) return { label: 'Moderate', color: '#fbbf24', tip: 'Air quality is acceptable.' }
  if (value <= 150) return { label: 'Moderately polluted', color: '#fb923c', tip: 'Sensitive groups should take care.' }
  if (value <= 200) return { label: 'Unhealthy', color: '#f87171', tip: 'Limit long outdoor activity.' }
  if (value <= 300) return { label: 'Very unhealthy', color: '#c084fc', tip: 'Avoid outdoor exertion.' }
  return { label: 'Hazardous', color: '#f43f5e', tip: 'Stay indoors if possible.' }
}

export function comfortLabel(value) {
  if (value == null) return 'Comfortable'
  if (value < 5) return 'Freezing'
  if (value < 12) return 'Cold'
  if (value < 19) return 'Cool'
  if (value < 27) return 'Comfortable'
  if (value < 33) return 'Warm'
  return 'Hot'
}

export function compass(deg) {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']
  return dirs[Math.round(deg / 22.5) % 16]
}

export function cityKey(city) {
  return `${Number(city.latitude).toFixed(2)},${Number(city.longitude).toFixed(2)}`
}

import { useCallback, useEffect, useRef, useState } from 'react'
import WeatherCanvas from './components/WeatherCanvas.jsx'
import WeatherScreen from './components/WeatherScreen.jsx'
import CityManagement from './components/CityManagement.jsx'
import LocationGate from './components/LocationGate.jsx'
import { cityKey, describeWeather } from './utils/weather.js'

function loadCities() {
  try {
    const value = JSON.parse(localStorage.getItem('atmos-cities'))
    if (Array.isArray(value)) return value
  } catch {
    return []
  }
  return []
}

async function fetchCity(city) {
  const forecastParams = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,visibility,surface_pressure,dew_point_2m',
    hourly: 'temperature_2m,precipitation_probability,weather_code,is_day,relative_humidity_2m,cloud_cover,wind_speed_10m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,moonrise,moonset,uv_index_max,precipitation_probability_max',
    timezone: 'auto',
    past_days: '1',
    forecast_days: '14',
  })
  const airParams = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    current: 'us_aqi,pm2_5,pm10,sulphur_dioxide,carbon_monoxide,ozone,nitrogen_dioxide',
    timezone: 'auto',
  })
  const [forecastRes, airRes] = await Promise.all([
    fetch(`https://api.open-meteo.com/v1/forecast?${forecastParams}`),
    fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?${airParams}`),
  ])
  if (!forecastRes.ok) throw new Error('Weather service is unavailable right now.')
  return {
    forecast: await forecastRes.json(),
    air: airRes.ok ? await airRes.json() : null,
    fetchedAt: Date.now(),
  }
}

export default function App() {
  const [cities, setCities] = useState(loadCities)
  const [activeIndex, setActiveIndex] = useState(() => {
    const value = Number(localStorage.getItem('atmos-active'))
    return Number.isInteger(value) && value >= 0 ? value : 0
  })
  const [unit, setUnit] = useState(() => localStorage.getItem('atmos-unit') || 'C')
  const [screen, setScreen] = useState('weather')
  const [cache, setCache] = useState({})
  const [activeData, setActiveData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const [gate, setGate] = useState('checking')
  const [scrolled, setScrolled] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const requestRef = useRef(0)
  const initRef = useRef(false)

  const activeCity = cities[Math.min(activeIndex, cities.length - 1)]

  useEffect(() => {
    localStorage.setItem('atmos-cities', JSON.stringify(cities))
  }, [cities])

  useEffect(() => {
    localStorage.setItem('atmos-active', String(activeIndex))
  }, [activeIndex])

  useEffect(() => {
    localStorage.setItem('atmos-unit', unit)
  }, [unit])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const locateAndAdd = useCallback(() => {
    if (!navigator.geolocation) {
      setGate('ask')
      return
    }
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const city = {
          name: 'My location',
          admin1: '',
          country: '',
          latitude: Number(coords.latitude.toFixed(3)),
          longitude: Number(coords.longitude.toFixed(3)),
        }
        try {
          const params = new URLSearchParams({
            latitude: String(city.latitude),
            longitude: String(city.longitude),
            localityLanguage: 'en',
          })
          const response = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?${params}`)
          if (response.ok) {
            const data = await response.json()
            city.name = data.city || data.locality || data.principalSubdivision || 'My location'
            city.admin1 = data.principalSubdivision || ''
            city.country = data.countryName || ''
          }
        } catch {
          city.name = `${city.latitude}, ${city.longitude}`
        }
        const key = cityKey(city)
        const existing = cities.findIndex((item) => cityKey(item) === key)
        if (existing >= 0) setActiveIndex(existing)
        else {
          setCities((previous) => [...previous, city])
          setActiveIndex(cities.length)
        }
        setGate(null)
        setScreen('weather')
      },
      (err) => setGate(err.code === 1 ? 'denied' : 'ask'),
      { timeout: 10000 },
    )
  }, [cities])

  useEffect(() => {
    if (initRef.current) return
    initRef.current = true
    if (!navigator.permissions?.query) {
      if (!cities.length) setGate('ask')
      return
    }
    navigator.permissions.query({ name: 'geolocation' })
      .then((status) => {
        if (status.state === 'granted') locateAndAdd()
        else if (!cities.length) setGate(status.state === 'denied' ? 'denied' : 'ask')
      })
      .catch(() => { if (!cities.length) setGate('ask') })
  }, [cities.length, locateAndAdd])

  useEffect(() => {
    if (gate !== 'denied' || cities.length) return undefined
    const recheck = () => {
      navigator.permissions?.query({ name: 'geolocation' })
        .then((status) => { if (status.state === 'granted') locateAndAdd() })
        .catch(() => {})
    }
    window.addEventListener('focus', recheck)
    return () => window.removeEventListener('focus', recheck)
  }, [gate, cities.length, locateAndAdd])

  useEffect(() => {
    if (!activeCity) return undefined
    const requestId = ++requestRef.current
    setLoading(true)
    setError('')
    fetchCity(activeCity)
      .then((data) => {
        if (requestId !== requestRef.current) return
        setActiveData(data)
        setCache((previous) => ({ ...previous, [cityKey(activeCity)]: data }))
        setLoading(false)
      })
      .catch((err) => {
        if (requestId !== requestRef.current) return
        setError(err.message || 'Something went wrong.')
        setLoading(false)
      })
    return undefined
  }, [activeCity, refreshKey])

  useEffect(() => {
    if (screen !== 'cities') return undefined
    const missing = cities.filter((city) => !cache[cityKey(city)])
    if (!missing.length) return undefined
    let alive = true
    Promise.allSettled(missing.map((city) => fetchCity(city))).then((results) => {
      if (!alive) return
      const next = {}
      results.forEach((result, index) => {
        if (result.status === 'fulfilled') next[cityKey(missing[index])] = result.value
      })
      setCache((previous) => ({ ...previous, ...next }))
    })
    return () => { alive = false }
  }, [screen, cities, cache])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(''), 2600)
    return () => clearTimeout(timer)
  }, [toast])

  const switchCity = useCallback((index) => {
    if (index < 0 || index >= cities.length) return
    setActiveIndex(index)
    setScreen('weather')
  }, [cities.length])

  const addCity = useCallback((result) => {
    const city = {
      name: result.name,
      admin1: result.admin1 || '',
      country: result.country || '',
      latitude: result.latitude,
      longitude: result.longitude,
    }
    const key = cityKey(city)
    if (cities.some((item) => cityKey(item) === key)) {
      setToast(`${city.name} is already in your cities`)
      setScreen(cities.length ? 'weather' : 'cities')
      return
    }
    setCities((previous) => [...previous, city])
    setActiveIndex(cities.length)
    setScreen('weather')
    setGate(null)
    setToast(`${city.name} added`)
  }, [cities])

  const removeCity = useCallback((index) => {
    if (cities.length <= 1) {
      setToast('Keep at least one city')
      return
    }
    setCities((previous) => previous.filter((_, i) => i !== index))
    if (index === activeIndex) setActiveIndex(0)
    else if (index < activeIndex) setActiveIndex((value) => value - 1)
    setCache((previous) => {
      const next = { ...previous }
      delete next[cityKey(cities[index])]
      return next
    })
  }, [cities, activeIndex])

  const shareWeather = useCallback(async () => {
    if (!activeData || !activeCity) return
    const current = activeData.forecast.current
    const text = `${activeCity.name}: ${current.temperature_2m.toFixed(0)}°C, ${describeWeather(current.weather_code).label}. Feels like ${current.apparent_temperature.toFixed(0)}°.`
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Weather', text })
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(text)
        setToast('Weather copied to clipboard')
      } else {
        setToast(text)
      }
    } catch {
      setToast('Share cancelled')
    }
  }, [activeCity, activeData])

  const currentCode = activeData?.forecast?.current?.weather_code ?? 3
  const isDay = activeData?.forecast?.current?.is_day !== 0
  const kind = describeWeather(currentCode).kind

  return (
    <div className={`app kind-${kind} ${isDay ? 'is-day' : 'is-night'} ${scrolled ? 'scrolled' : ''}`}>
      <WeatherCanvas kind={kind} isDay={isDay} />
      <div className="bg-blur" aria-hidden="true" />
      {screen === 'cities' ? (
        <CityManagement
          cities={cities}
          cache={cache}
          unit={unit}
          activeIndex={activeIndex}
          onBack={() => setScreen('weather')}
          onSelect={switchCity}
          onAdd={addCity}
          onRemove={removeCity}
          onAddCurrent={locateAndAdd}
        />
      ) : cities.length === 0 ? (
        <LocationGate
          state={gate}
          onEnable={locateAndAdd}
          onRetry={() => { setGate('ask'); locateAndAdd() }}
          onSearch={() => setScreen('cities')}
        />
      ) : (
        <WeatherScreen
          city={activeCity}
          data={activeData}
          loading={loading}
          error={error}
          unit={unit}
          setUnit={setUnit}
          cityCount={cities.length}
          activeIndex={Math.min(activeIndex, cities.length - 1)}
          onSwitch={switchCity}
          onOpenCities={() => setScreen('cities')}
          onShare={shareWeather}
          onRefresh={() => setRefreshKey((value) => value + 1)}
          onToast={setToast}
        />
      )}
      {toast && <button type="button" className="toast" onClick={() => setToast('')}>{toast}</button>}
    </div>
  )
}

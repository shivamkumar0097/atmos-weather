import { useEffect, useState } from 'react'
import WeatherIcon from './WeatherIcon.jsx'
import { cityKey, describeWeather, moodLabel, toUnit } from '../utils/weather.js'

export default function CityManagement({
  cities,
  cache,
  unit,
  activeIndex,
  onBack,
  onSelect,
  onAdd,
  onRemove,
  onAddCurrent,
}) {
  const [term, setTerm] = useState('')
  const [results, setResults] = useState([])
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    const value = term.trim()
    if (value.length < 2) {
      setResults([])
      return undefined
    }
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ name: value, count: '8', language: 'en', format: 'json' })
        const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`)
        const data = await response.json()
        setResults(data.results || [])
      } catch {
        setResults([])
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [term])

  return (
    <div className="screen city-screen">
      <header className="city-head">
        <button type="button" className="icon-btn" onClick={onBack} aria-label="Back to weather">
          <svg viewBox="0 0 24 24" width="21" height="21" fill="none" aria-hidden="true">
            <path d="m15 5-7 7 7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <h1>City management</h1>
        <button type="button" className={`icon-btn ${editing ? 'active' : ''}`} onClick={() => setEditing((value) => !value)} aria-label="Edit cities">
          <svg viewBox="0 0 24 24" width="19" height="19" fill="none" aria-hidden="true">
            <path d="m4 20 1-4L16 5l3 3L8 19z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="m14 7 3 3" stroke="currentColor" strokeWidth="1.7" />
          </svg>
        </button>
      </header>

      <div className="city-search-wrap">
        <div className="city-search">
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" aria-hidden="true">
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
            <path d="m20 20-3.6-3.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <input value={term} onChange={(event) => setTerm(event.target.value)} placeholder="Search for city" aria-label="Search for city" autoComplete="off" />
          {term && <button type="button" onClick={() => { setTerm(''); setResults([]) }} aria-label="Clear search">×</button>}
        </div>
        {results.length > 0 && (
          <ul className="city-results">
            {results.map((result) => (
              <li key={`${result.id}-${result.latitude}`}>
                <button type="button" onClick={() => { onAdd(result); setTerm(''); setResults([]) }}>
                  <span>{result.name}</span>
                  <small>{[result.admin1, result.country].filter(Boolean).join(', ')}</small>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="city-note">
        Add cities for automatic location and weather updates based on your location.{' '}
        <button type="button" onClick={onAddCurrent}>Add current city</button>
      </p>

      <div className="city-list">
        {cities.map((city, index) => {
          const data = cache[cityKey(city)]
          const forecast = data?.forecast
          const code = forecast?.current?.weather_code ?? 3
          const cityUnit = (value) => toUnit(value, unit)
          return (
            <div
              className={`city-card kind-${describeWeather(code).kind} ${index === activeIndex ? 'current' : ''}`}
              key={cityKey(city)}
            >
              {editing && (
                <button type="button" className="city-remove" onClick={() => onRemove(index)} aria-label={`Remove ${city.name}`}>×</button>
              )}
              <button type="button" className="city-card-main" onClick={() => onSelect(index)}>
                <div className="city-card-top">
                  <strong>{city.name}</strong>
                  <span>{forecast ? moodLabel(code, forecast.current.is_day !== 0) : 'Loading...'}</span>
                </div>
                <div className="city-card-bottom">
                  <span>{forecast ? `${cityUnit(forecast.daily.temperature_2m_min[1])} ~ ${cityUnit(forecast.daily.temperature_2m_max[1])}°${unit}` : ''}</span>
                  <strong>{forecast ? `${cityUnit(forecast.current.temperature_2m)}°` : '--'}</strong>
                </div>
              </button>
              <WeatherIcon code={code} isDay size={72} className="city-card-icon" />
            </div>
          )
        })}
      </div>
    </div>
  )
}

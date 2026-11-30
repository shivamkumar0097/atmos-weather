import { useMemo, useRef, useState } from 'react'
import WeatherIcon from './WeatherIcon.jsx'
import {
  aqiInfo,
  comfortLabel,
  compass,
  dayLabel,
  describeWeather,
  hourOf,
  moodLabel,
  timePart,
  toUnit,
} from '../utils/weather.js'

function Skeleton() {
  return (
    <div className="skeleton-wrap">
      <div className="sk sk-line" />
      <div className="sk sk-temp" />
      <div className="sk sk-graph" />
      <div className="sk sk-week" />
    </div>
  )
}

function HourlyGraph({ hours, selected, onSelect, unit }) {
  const temps = hours.map((hour) => toUnit(hour.temperature_2m, unit))
  const low = Math.min(...temps) - 1
  const high = Math.max(...temps) + 1
  const step = 100
  const height = 120
  const points = temps.map((temp, index) => [
    index * step + 18,
    height - ((temp - low) / Math.max(high - low, 1)) * (height - 40) - 14,
  ])
  const line = points.map((point, index) => `${index === 0 ? 'M' : 'L'}${point[0]},${point[1].toFixed(1)}`).join(' ')
  const marker = points[selected] || points[0]
  const drag = useRef(null)

  const handleDown = (event) => {
    drag.current = { x: event.clientX, index: selected }
    if (event.currentTarget.setPointerCapture) event.currentTarget.setPointerCapture(event.pointerId)
  }
  const handleMove = (event) => {
    if (!drag.current) return
    const delta = drag.current.x - event.clientX
    const next = Math.max(0, Math.min(hours.length - 1, drag.current.index + Math.round(delta / 42)))
    onSelect(next)
  }
  const handleUp = () => { drag.current = null }

  return (
    <div className="graph" onPointerDown={handleDown} onPointerMove={handleMove} onPointerUp={handleUp} onPointerCancel={handleUp}>
      <svg viewBox="0 0 480 120" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="tempLine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#f3c176" />
            <stop offset="55%" stopColor="#e2d08a" />
            <stop offset="100%" stopColor="#9bd6a4" />
          </linearGradient>
        </defs>
        <g transform={`translate(${-selected * step},0)`}>
          <path d={line} fill="none" stroke="url(#tempLine)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </g>
        <line x1="0" y1={marker[1]} x2="480" y2={marker[1]} stroke="rgba(255,255,255,0.24)" strokeWidth="1" strokeDasharray="5 6" vectorEffect="non-scaling-stroke" />
        <line x1="18" y1={marker[1]} x2="18" y2="120" stroke="rgba(255,255,255,0.3)" strokeWidth="1" strokeDasharray="4 5" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="graph-marker" style={{ top: `${(marker[1] / height) * 100}%` }}>{temps[selected]}°</div>
      <span className="graph-now">Now</span>
    </div>
  )
}

function CompassDial({ degrees, label }) {
  return (
    <div className="compass-wrap">
      <div className="compass">
        <span className="compass-n">N</span>
        <span className="compass-e">E</span>
        <span className="compass-s">S</span>
        <span className="compass-w">W</span>
        <div className="compass-arrow" style={{ transform: `rotate(${degrees}deg)` }}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path d="M12 2 7 20l5-4 5 4z" fill="#f4f1ec" />
          </svg>
        </div>
        <div className="compass-center" />
      </div>
      <small>{label}</small>
    </div>
  )
}

function SunArc({ sunrise, sunset, now }) {
  const minutes = (value) => {
    const [hour, minute] = String(value || '00:00').slice(11, 16).split(':').map(Number)
    return hour * 60 + minute
  }
  const start = minutes(sunrise)
  const end = minutes(sunset)
  const fraction = Math.max(0, Math.min(1, (minutes(now) - start) / Math.max(end - start, 1)))
  const x = 20 + fraction * 440
  const y = 88 - Math.sin(fraction * Math.PI) * 66
  return (
    <svg className="sun-arc" viewBox="0 0 480 110" preserveAspectRatio="none" aria-hidden="true">
      <path d="M20 88 Q240 -10 460 88" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" strokeDasharray="4 5" vectorEffect="non-scaling-stroke" />
      <circle cx={x} cy={y} r="7" fill="#ffd166" />
      <circle cx={x} cy={y} r="14" fill="#ffd166" opacity="0.18" />
    </svg>
  )
}

function ActivityIcon({ name }) {
  const common = { viewBox: '0 0 24 24', width: 22, height: 22, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
  if (name === 'Outdoor activities') return <svg {...common}><path d="M12 21v-6M12 15c-4 0-6-2-6-6 0-3 2-6 6-6s6 3 6 6c0 4-2 6-6 6z" /><path d="M9 18h6" /></svg>
  if (name === 'Stargazing') return <svg {...common}><path d="m12 3 1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z" /><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" /></svg>
  if (name === 'Fishing') return <svg {...common}><path d="M4 5v14M4 8h6v3H4" /><path d="M10 10c6 0 10 3 10 8 0 2-2 3-4 3H8" /><circle cx="17" cy="16" r="1" /></svg>
  if (name === 'Sailing') return <svg {...common}><path d="M12 3v15M5 18h14l-2 3H7z" /><path d="M12 4 6 16h6z" /></svg>
  if (name === 'Cold') return <svg {...common}><path d="M12 2v20M4 7l16 10M20 7 4 17" /><path d="m9 4 3 3 3-3M9 20l3-3 3 3" /></svg>
  return <svg {...common}><path d="M12 21c-3 0-5-2-5-5V9a5 5 0 0 1 10 0v7c0 3-2 5-5 5z" /><path d="M9 6 5 3M15 6l4-3M9 21l-2 2M15 21l2 2" /></svg>
}

function valueColor(value) {
  if (['Ideal', 'Suitable', 'Good', 'Low'].includes(value)) return '#8fd6a4'
  if (['Fair', 'Moderate'].includes(value)) return '#f0c66f'
  return '#e6a08f'
}

function buildActivities(current, daily, air) {
  const rain = daily?.precipitation_probability_max?.[1] ?? 0
  const cloud = current?.cloud_cover ?? 0
  const wind = current?.wind_speed_10m ?? 0
  const aqi = air?.current?.us_aqi ?? 0
  const feels = current?.apparent_temperature ?? 0
  const humidity = current?.relative_humidity_2m ?? 0
  return [
    { name: 'Outdoor activities', value: rain > 50 || aqi > 150 ? 'Less suitable' : rain > 25 ? 'Fair' : 'Suitable' },
    { name: 'Stargazing', value: current?.is_day === 0 && cloud < 35 ? 'Ideal' : cloud < 60 ? 'Fair' : 'Less suitable' },
    { name: 'Fishing', value: wind < 15 && rain < 40 ? 'Suitable' : 'Less suitable' },
    { name: 'Sailing', value: wind >= 5 && wind <= 25 ? 'Suitable' : 'Less suitable' },
    { name: 'Cold', value: feels < 10 ? 'Likely' : 'Unlikely' },
    { name: 'Mosquito activity', value: feels > 22 && humidity > 60 ? 'High' : feels > 18 ? 'Moderate' : 'Low' },
  ]
}

export default function WeatherScreen({
  city,
  data,
  loading,
  error,
  unit,
  setUnit,
  cityCount,
  activeIndex,
  onSwitch,
  onOpenCities,
  onShare,
  onRefresh,
  onToast,
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [weekExpanded, setWeekExpanded] = useState(false)
  const [selectedHour, setSelectedHour] = useState(0)
  const touch = useRef(null)

  const forecast = data?.forecast
  const air = data?.air
  const current = forecast?.current
  const hourly = forecast?.hourly
  const daily = forecast?.daily
  const code = current?.weather_code ?? 3
  const isDay = current?.is_day !== 0
  const today = current?.time?.slice(0, 10) || ''
  const todayIndex = 1
  const hours = useMemo(() => {
    if (!hourly?.time?.length) return []
    let start = hourly.time.findIndex((time) => time.slice(0, 13) === String(current?.time || '').slice(0, 13))
    if (start < 0) start = 0
    return hourly.time.slice(start, start + 24).map((time, index) => ({
      time,
      temperature_2m: hourly.temperature_2m[start + index],
      precipitation_probability: hourly.precipitation_probability?.[start + index] ?? 0,
      weather_code: hourly.weather_code[start + index],
      is_day: hourly.is_day[start + index],
    }))
  }, [hourly, current])
  const quality = air?.current?.us_aqi
  const airInfo = aqiInfo(quality)
  const activities = current && daily ? buildActivities(current, daily, air) : []
  const visibleDays = weekExpanded ? daily?.time?.length || 0 : Math.min(7, daily?.time?.length || 0)

  const handleTouchStart = (event) => {
    touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }
  }
  const handleTouchEnd = (event) => {
    if (!touch.current) return
    const dx = event.changedTouches[0].clientX - touch.current.x
    const dy = event.changedTouches[0].clientY - touch.current.y
    touch.current = null
    if (Math.abs(dx) < 70 || Math.abs(dy) > 60) return
    if (dx < 0) onSwitch((activeIndex + 1) % cityCount)
    else onSwitch((activeIndex - 1 + cityCount) % cityCount)
  }

  return (
    <div className="screen" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
      <header className="topbar">
        <div className="place-block">
          <h1>{city?.name || 'Weather'}</h1>
          <span>{[city?.admin1, city?.country].filter(Boolean).join(', ')}</span>
        </div>
        <div className="top-actions">
          <button
            type="button"
            className={`icon-btn ${weekExpanded ? 'active' : ''}`}
            onClick={() => setWeekExpanded((value) => !value)}
            aria-label="Toggle forecast list"
            title="Forecast list"
          >
            <svg viewBox="0 0 24 24" width="21" height="21" fill="none" aria-hidden="true">
              <path d="M4 7h11M4 12h11M4 17h11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M18 5v14M20 5v14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
          <button type="button" className="icon-btn" onClick={() => setMenuOpen((value) => !value)} aria-label="Menu" title="Menu">
            <svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true">
              <circle cx="12" cy="5" r="1.7" /><circle cx="12" cy="12" r="1.7" /><circle cx="12" cy="19" r="1.7" />
            </svg>
          </button>
          {menuOpen && (
            <div className="menu">
              <button type="button" onClick={() => { setMenuOpen(false); onShare() }}>Share weather</button>
              <button type="button" onClick={() => { setMenuOpen(false); setSettingsOpen(true) }}>Settings</button>
            </div>
          )}
        </div>
      </header>

      {settingsOpen && (
        <div className="sheet-backdrop" onClick={() => setSettingsOpen(false)}>
          <div className="settings-sheet" onClick={(event) => event.stopPropagation()}>
            <div className="sheet-head">
              <strong>Settings</strong>
              <button type="button" onClick={() => setSettingsOpen(false)} aria-label="Close settings">×</button>
            </div>
            <div className="setting-row">
              <span>Temperature unit</span>
              <div className="unit-switch">
                <button type="button" className={unit === 'C' ? 'on' : ''} onClick={() => setUnit('C')}>°C</button>
                <button type="button" className={unit === 'F' ? 'on' : ''} onClick={() => setUnit('F')}>°F</button>
              </div>
            </div>
            <button type="button" className="setting-action" onClick={() => { setSettingsOpen(false); onRefresh(); onToast('Refreshing weather...') }}>Refresh data</button>
            <button type="button" className="setting-action" onClick={() => { setSettingsOpen(false); onOpenCities() }}>Manage cities</button>
          </div>
        </div>
      )}

      <main className="content">
        {error && (
          <div className="error-banner">
            <span>{error}</span>
            <button type="button" onClick={onRefresh}>Retry</button>
          </div>
        )}
        {loading && !data && <Skeleton />}

        {!loading && data && (
          <>
            <button type="button" className="aqi-pill" onClick={() => document.querySelector('.air-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
              <span className="aqi-dot" style={{ background: airInfo.color }} />
              <span>AQI</span>
              <strong style={{ color: airInfo.color }}>{quality ?? '--'}</strong>
            </button>

            <section className="hero">
              <h2>{moodLabel(code, isDay)}</h2>
              <p className="range-line">
                {toUnit(daily.temperature_2m_min[todayIndex], unit)} ~ {toUnit(daily.temperature_2m_max[todayIndex], unit)}°{unit}
                <span>Feels like {toUnit(current.apparent_temperature, unit)}°</span>
              </p>
              <div className="big-temp">{toUnit(current.temperature_2m, unit)}<sup>°{unit}</sup></div>
            </section>

            <section className="hour-section">
              {hours.length > 0 && <HourlyGraph hours={hours} selected={selectedHour} onSelect={setSelectedHour} unit={unit} />}
              <div className="hour-row">
                {hours.slice(selectedHour, selectedHour + 5).map((hour, index) => (
                  <button type="button" className="hour-item" key={hour.time} onClick={() => setSelectedHour(Math.min(selectedHour + index, hours.length - 1))}>
                    <WeatherIcon code={hour.weather_code} isDay={hour.is_day !== 0} size={34} />
                    <span>{index === 0 ? 'Now' : `${String(hourOf(hour.time)).padStart(2, '0')}:00`}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="week-card">
              {daily.time.slice(0, visibleDays).map((date, index) => (
                <div className={`week-row ${index === 0 ? 'past' : ''} ${index === todayIndex ? 'today' : ''}`} key={date}>
                  <span className="week-date">{date.slice(5).replace('-', '/')}</span>
                  <span className="week-name">{dayLabel(date, today)}</span>
                  <WeatherIcon code={daily.weather_code[index]} isDay size={28} />
                  <span className="week-lo">{toUnit(daily.temperature_2m_min[index], unit)}</span>
                  <span className="week-hi">{toUnit(daily.temperature_2m_max[index], unit)}</span>
                </div>
              ))}
              <button type="button" className="week-toggle" onClick={() => setWeekExpanded((value) => !value)}>
                {weekExpanded ? 'Collapse' : 'View more'}
              </button>
            </section>

            <section className="feel-section">
              <h3>Feels like</h3>
              <div className="feel-main">
                <div className="feel-temp">
                  <strong>{toUnit(current.apparent_temperature, unit)}°{unit}</strong>
                  <span>{comfortLabel(current.apparent_temperature)}</span>
                </div>
                <div className="thermo">
                  <div className="thermo-track">
                    <span style={{ left: `${Math.max(2, Math.min(98, ((current.apparent_temperature + 10) / 50) * 100))}%` }} />
                  </div>
                  <div className="thermo-scale"><span>-10°</span><span>40°</span></div>
                </div>
                <CompassDial degrees={current.wind_direction_10m} label={`${Math.round(current.wind_speed_10m)} km/h ${compass(current.wind_direction_10m)}`} />
              </div>
              <div className="feel-grid">
                <div><span>Humidity</span><strong>{current.relative_humidity_2m}%</strong></div>
                <div><span>UV index</span><strong>{daily.uv_index_max[todayIndex]?.toFixed(1) ?? '--'}</strong></div>
                <div><span>Wind</span><strong>{Math.round(current.wind_speed_10m)} km/h</strong></div>
                <div><span>Visibility</span><strong>{(current.visibility / 1000).toFixed(1)} km</strong></div>
                <div><span>Cloud cover</span><strong>{current.cloud_cover}%</strong></div>
                <div><span>Updated</span><strong>{timePart(current.time)}</strong></div>
              </div>
            </section>

            <section className="air-card">
              <div className="card-head"><strong>Air quality</strong><span style={{ color: airInfo.color }}>{airInfo.label}</span></div>
              <div className="air-main">
                <div className="air-ring" style={{ '--ring-color': airInfo.color, '--ring-fill': `${Math.min((quality ?? 0) / 300, 1) * 100}%` }}>
                  <div><strong>{quality ?? '--'}</strong><span>US AQI</span></div>
                </div>
                <div className="pollutants">
                  <div><span>PM2.5</span><strong>{Math.round(air?.current?.pm2_5 ?? 0)}</strong></div>
                  <div><span>PM10</span><strong>{Math.round(air?.current?.pm10 ?? 0)}</strong></div>
                  <div><span>SO₂</span><strong>{Math.round(air?.current?.sulphur_dioxide ?? 0)}</strong></div>
                  <div><span>CO</span><strong>{Math.round(air?.current?.carbon_monoxide ?? 0)}</strong></div>
                </div>
              </div>
              <p className="air-tip">{airInfo.tip}</p>
            </section>

            <section className="sun-card">
              <div className="card-head"><strong>Sunrise &amp; sunset</strong><span>{describeWeather(code).label}</span></div>
              <SunArc sunrise={daily.sunrise[todayIndex]} sunset={daily.sunset[todayIndex]} now={current.time} />
              <div className="sun-grid">
                <div><span>Sunrise</span><strong>{timePart(daily.sunrise[todayIndex])}</strong></div>
                <div><span>Sunset</span><strong>{timePart(daily.sunset[todayIndex])}</strong></div>
                <div><span>Moonrise</span><strong>{timePart(daily.moonrise[todayIndex])}</strong></div>
                <div><span>Moonset</span><strong>{timePart(daily.moonset[todayIndex])}</strong></div>
              </div>
            </section>

            <section className="activities">
              {activities.map((activity) => (
                <div className="activity" key={activity.name}>
                  <ActivityIcon name={activity.name} />
                  <span>{activity.name}</span>
                  <strong style={{ color: valueColor(activity.value) }}>{activity.value}</strong>
                </div>
              ))}
            </section>
          </>
        )}
      </main>

      <div className="bottom-nav">
        <button type="button" className="pin-btn" onClick={onOpenCities} aria-label="Manage cities" title="Manage cities">
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" aria-hidden="true">
            <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="12" cy="10" r="2.4" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
        <div className="dots">
          {Array.from({ length: cityCount }, (_, index) => (
            <i key={index} className={index === activeIndex ? 'on' : ''} onClick={() => onSwitch(index)} />
          ))}
        </div>
      </div>
    </div>
  )
}

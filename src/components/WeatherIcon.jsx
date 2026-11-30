import { describeWeather } from '../utils/weather.js'

function Cloud({ y = 0, fill = '#c9d6f5' }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <circle cx="24" cy="34" r="11" fill={fill} />
      <circle cx="38" cy="30" r="14" fill={fill} />
      <rect x="16" y="34" width="32" height="12" rx="6" fill={fill} />
    </g>
  )
}

function Sun({ cx = 32, cy = 24, r = 11 }) {
  return (
    <g className="icon-sun">
      {Array.from({ length: 8 }, (_, i) => {
        const angle = (i * Math.PI) / 4
        return (
          <line
            key={i}
            x1={cx + Math.cos(angle) * (r + 4)}
            y1={cy + Math.sin(angle) * (r + 4)}
            x2={cx + Math.cos(angle) * (r + 9)}
            y2={cy + Math.sin(angle) * (r + 9)}
            stroke="#ffd166"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        )
      })}
      <circle cx={cx} cy={cy} r={r} fill="#ffd166" />
    </g>
  )
}

export default function WeatherIcon({ code, isDay = true, size = 64, className = '' }) {
  const { kind } = describeWeather(code)

  return (
    <svg
      className={`weather-icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      {kind === 'clear' && isDay && <Sun />}
      {kind === 'clear' && !isDay && (
        <g className="icon-moon">
          <path d="M41 12a19 19 0 1 0 11 34 17 17 0 1 1-11-34z" fill="#dbe7ff" />
          <circle cx="19" cy="16" r="1.6" fill="#dbe7ff" opacity="0.8" />
          <circle cx="27" cy="10" r="1" fill="#dbe7ff" opacity="0.6" />
          <circle cx="12" cy="28" r="1" fill="#dbe7ff" opacity="0.5" />
        </g>
      )}
      {kind === 'cloud' && isDay && code === 2 && (
        <>
          <Sun cx={21} cy={19} r={8} />
          <Cloud y={8} fill="#b9c8ea" />
        </>
      )}
      {kind === 'cloud' && !isDay && (
        <>
          <g transform="translate(8 -4) scale(0.72)">
            <path d="M41 12a19 19 0 1 0 11 34 17 17 0 1 1-11-34z" fill="#dbe7ff" />
          </g>
          <Cloud y={6} fill="#aebbd4" />
        </>
      )}
      {kind === 'cloud' && isDay && code !== 2 && <Cloud />}
      {kind === 'fog' && (
        <>
          <Cloud y={-6} />
          <g stroke="#dbe7ff" strokeWidth="3" strokeLinecap="round" opacity="0.75">
            <line x1="14" y1="48" x2="50" y2="48" />
            <line x1="20" y1="56" x2="44" y2="56" />
          </g>
        </>
      )}
      {kind === 'rain' && (
        <>
          <Cloud y={-4} />
          <g stroke="#7dd3fc" strokeWidth="3" strokeLinecap="round">
            <line x1="22" y1="48" x2="19" y2="56" />
            <line x1="33" y1="48" x2="30" y2="56" />
            <line x1="44" y1="48" x2="41" y2="56" />
          </g>
        </>
      )}
      {kind === 'snow' && (
        <>
          <Cloud y={-4} />
          <g fill="#e6f2ff">
            <circle cx="22" cy="52" r="2.4" />
            <circle cx="33" cy="55" r="2.4" />
            <circle cx="44" cy="52" r="2.4" />
          </g>
        </>
      )}
      {kind === 'storm' && (
        <>
          <Cloud y={-4} fill="#9aa9d4" />
          <path d="M35 45 25 60h9l-4 7 15-16h-9l3-6z" fill="#ffd166" />
        </>
      )}
    </svg>
  )
}

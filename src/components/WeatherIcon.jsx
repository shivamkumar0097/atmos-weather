function Sun({ cx = 32, cy = 24, r = 13 }) {
  return (
    <g className="icon-sun">
      {Array.from({ length: 8 }, (_, index) => {
        const angle = (index * Math.PI) / 4
        return (
          <line
            key={index}
            x1={cx + Math.cos(angle) * (r + 5)}
            y1={cy + Math.sin(angle) * (r + 5)}
            x2={cx + Math.cos(angle) * (r + 11)}
            y2={cy + Math.sin(angle) * (r + 11)}
            stroke="#ffc23d"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        )
      })}
      <circle cx={cx} cy={cy} r={r} fill="url(#sunGrad)" />
      <circle cx={cx - 3} cy={cy - 3} r={r * 0.45} fill="#fff3c4" opacity="0.55" />
    </g>
  )
}

function Moon() {
  return (
    <g className="icon-moon">
      <path d="M40 10a20 20 0 1 0 12 36 16 16 0 1 1-12-36z" fill="url(#moonGrad)" />
      <circle cx="21" cy="23" r="3" fill="#aab8d4" opacity="0.35" />
      <circle cx="29" cy="34" r="2" fill="#aab8d4" opacity="0.3" />
      <circle cx="17" cy="34" r="1.6" fill="#aab8d4" opacity="0.28" />
    </g>
  )
}

function Cloud({ y = 0, dim = false }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <circle cx="23" cy="33" r="12.5" fill={dim ? 'url(#cloudDim)' : 'url(#cloudGrad)'} />
      <circle cx="39" cy="29" r="15.5" fill={dim ? 'url(#cloudDim)' : 'url(#cloudGrad)'} />
      <rect x="14" y="33" width="36" height="14" rx="7" fill={dim ? 'url(#cloudDim)' : 'url(#cloudGrad)'} />
      <circle cx="30" cy="26" r="6" fill="#ffffff" opacity="0.45" />
      <path d="M15 43h34a7 7 0 0 1-7 4H22a7 7 0 0 1-7-4z" fill="#8fa3c6" opacity="0.28" />
    </g>
  )
}

export default function WeatherIcon({ code, isDay = true, size = 64, className = '' }) {
  const kinds = {
    0: 'clear', 1: 'clear', 2: 'cloud', 3: 'cloud',
    45: 'fog', 48: 'fog',
    51: 'rain', 53: 'rain', 55: 'rain', 56: 'rain', 57: 'rain',
    61: 'rain', 63: 'rain', 65: 'rain', 66: 'rain', 67: 'rain',
    71: 'snow', 73: 'snow', 75: 'snow', 77: 'snow',
    80: 'rain', 81: 'rain', 82: 'rain', 85: 'snow', 86: 'snow',
    95: 'storm', 96: 'storm', 99: 'storm',
  }
  const kind = kinds[code] || 'cloud'

  return (
    <svg
      className={`weather-icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sunGrad" x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="#fff0b3" />
          <stop offset="100%" stopColor="#ffb62e" />
        </linearGradient>
        <linearGradient id="moonGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fffdf0" />
          <stop offset="100%" stopColor="#cddcf7" />
        </linearGradient>
        <linearGradient id="cloudGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#b9c8e6" />
        </linearGradient>
        <linearGradient id="cloudDim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d8e1f2" />
          <stop offset="100%" stopColor="#96a7c6" />
        </linearGradient>
        <linearGradient id="dropGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c5f0ff" />
          <stop offset="100%" stopColor="#48a9ef" />
        </linearGradient>
        <linearGradient id="boltGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff2a8" />
          <stop offset="100%" stopColor="#ffb52e" />
        </linearGradient>
      </defs>

      {kind === 'clear' && isDay && <Sun />}
      {kind === 'clear' && !isDay && <Moon />}

      {kind === 'cloud' && isDay && code === 2 && (
        <>
          <Sun cx={21} cy={18} r={8.5} />
          <Cloud y={9} />
        </>
      )}
      {kind === 'cloud' && !isDay && (
        <>
          <g transform="translate(10 -6) scale(0.68)"><Moon /></g>
          <Cloud y={6} dim />
        </>
      )}
      {kind === 'cloud' && isDay && code !== 2 && <Cloud />}

      {kind === 'fog' && (
        <>
          <Cloud y={-9} />
          <g stroke="#e8eefc" strokeWidth="4" strokeLinecap="round" opacity="0.85">
            <line x1="12" y1="48" x2="52" y2="48" />
            <line x1="19" y1="57" x2="45" y2="57" />
          </g>
        </>
      )}

      {kind === 'rain' && (
        <>
          <Cloud y={-5} />
          <g stroke="url(#dropGrad)" strokeWidth="4.5" strokeLinecap="round">
            <line x1="22" y1="49" x2="19" y2="58" />
            <line x1="33" y1="49" x2="30" y2="58" />
            <line x1="44" y1="49" x2="41" y2="58" />
          </g>
        </>
      )}

      {kind === 'snow' && (
        <>
          <Cloud y={-5} />
          <g stroke="#eef7ff" strokeWidth="2.2" strokeLinecap="round">
            {[22, 33, 44].map((x) => (
              <g key={x}>
                <line x1={x - 4} y1="53" x2={x + 4} y2="53" />
                <line x1={x} y1="49" x2={x} y2="57" />
                <line x1={x - 3} y1="50" x2={x + 3} y2="56" />
                <line x1={x + 3} y1="50" x2={x - 3} y2="56" />
              </g>
            ))}
          </g>
        </>
      )}

      {kind === 'storm' && (
        <>
          <Cloud y={-6} dim />
          <path d="M36 44 23 61h11l-5 8 18-19H36l4-6z" fill="url(#boltGrad)" />
        </>
      )}
    </svg>
  )
}

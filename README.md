# Atmos — Weather, alive

A cinematic, location-first weather app that turns live forecast data into an animated sky. No API keys, no backend, no sign-up — open it and it knows where you are.

![Atmos preview](docs/preview.gif)

## Features

- **Location on launch** — checks geolocation permission, fetches your area automatically, and shows a friendly enable-location prompt when access is off.
- **Seven living skies** — clear blue daylight, starry night, drifting clouds, rain, snow, thunderstorm flashes, and fog. Every condition has its own animated Canvas 2D layer.
- **Scroll-aware visuals** — the sky animation fades out and the background blurs as you scroll down; scrolling back to the top restores it.
- **Interactive hourly graph** — drag the chart or tap an hour to move the temperature marker; the forecast strip follows it.
- **14-day outlook** — collapsible list with yesterday included, weather icons, and high/low temperatures.
- **Feels like panel** — comfort label, temperature thermometer, and a live wind compass, plus humidity, UV, visibility, cloud cover, and update time.
- **Air quality** — US AQI gauge with PM2.5, PM10, SO₂, and CO readings.
- **Sun & moon** — arc showing the sun's current position with sunrise, sunset, moonrise, and moonset.
- **Activity suggestions** — outdoor, stargazing, fishing, sailing, cold, and mosquito activity computed from live conditions.
- **Multi-city management** — search any city, add/remove cities, use current location, and swipe between saved places. Cities persist in `localStorage`.
- **Share & units** — native share (or clipboard fallback) and a °C/°F toggle.
- **Mobile-first** — a focused 480px layout that also looks intentional on desktop.

## Stack

| Layer | Choice |
| --- | --- |
| UI | React 19, Vite 8, plain CSS |
| Animation | Canvas 2D particles, CSS transitions |
| Weather + air quality | [Open-Meteo](https://open-meteo.com/) (free, no key) |
| City search | Open-Meteo Geocoding API |
| Reverse geocoding | BigDataCloud free client API |
| Storage | `localStorage` only |

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

```bash
npm run build     # production build into dist/
npm run preview   # serve the production build
```

No `.env` file is needed. Location works on `localhost` and on HTTPS deployments.

## How location works

1. On first load the app queries `navigator.permissions` for `geolocation`.
2. If already granted, it fetches the current position, reverse-geocodes it, and shows that city.
3. If denied or unresolved, an onboarding screen offers **Use my location** or **Search for a city instead**.
4. Cities you add from **City management** are the only ones in the swipe carousel — there are no hardcoded default cities.

## Project structure

```text
weather-app/
├── docs/preview.gif
├── src/
│   ├── components/
│   │   ├── CityManagement.jsx
│   │   ├── LocationGate.jsx
│   │   ├── WeatherCanvas.jsx
│   │   ├── WeatherIcon.jsx
│   │   └── WeatherScreen.jsx
│   ├── utils/weather.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── vite.config.js
└── package.json
```

## Deploy

Static build — works on Vercel, Netlify, GitHub Pages, or any static host.

- Build command: `npm run build`
- Output directory: `dist`
- SPA fallback: not required (single page, hash-free)

## Privacy

Everything runs in the browser. No account, no analytics, no server, and no API keys. Saved cities stay on your device; weather requests go directly to Open-Meteo.

## License

MIT — use it, fork it, improve it.

Built by [Shivam Kumar](https://github.com/shivamkumar0097).

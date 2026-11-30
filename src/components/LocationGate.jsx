export default function LocationGate({ state, onEnable, onRetry, onSearch }) {
  const denied = state === 'denied'
  const checking = state === 'checking'

  return (
    <div className="screen gate-screen">
      <div className="gate-body">
        <div className="gate-icon">
          <svg viewBox="0 0 24 24" width="34" height="34" fill="none" aria-hidden="true">
            <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="12" cy="10" r="2.4" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </div>
        <h1>{denied ? 'Location is turned off' : checking ? 'Finding your location...' : 'Enable location'}</h1>
        <p>
          {denied
            ? 'Location access is blocked for this site. Turn it on in your browser settings, then tap Retry.'
            : checking
              ? 'Checking your location permission...'
              : 'Turn on location to see the weather for your area. You can add more cities anytime.'}
        </p>
        {!checking && (
          <div className="gate-actions">
            <button type="button" className="gate-primary" onClick={denied ? onRetry : onEnable}>
              {denied ? 'Retry location' : 'Use my location'}
            </button>
            <button type="button" className="gate-secondary" onClick={onSearch}>Search for a city instead</button>
          </div>
        )}
        <small>Your cities are saved on this device.</small>
      </div>
    </div>
  )
}

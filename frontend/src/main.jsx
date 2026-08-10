import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ConvexProvider, ConvexReactClient } from 'convex/react'
import './index.css'
import App from './App.jsx'

// Convex connection URL. It is written to frontend/.env.local automatically by
// `convex dev` (or injected by the hosting platform) as VITE_CONVEX_URL.
const configuredUrl = import.meta.env.VITE_CONVEX_URL

// The local Convex backend (`http://127.0.0.1:3210`, written by `convex dev`)
// is only reachable from inside this sandbox. When a visitor opens the preview
// through Freebuff, `127.0.0.1` points at their own device and every query
// would hang forever. In that case, connect to the SAME origin that served the
// page: the preview host proxies to the sandbox, and Vite forwards `/api`
// (HTTP + WebSocket) to the local Convex backend (see vite.config.js).
// Cloud deployments (https://*.convex.cloud) are used as-is.
function resolveConvexUrl() {
  const localBackend =
    typeof window !== 'undefined' &&
    configuredUrl &&
    /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/.test(configuredUrl)
  if (localBackend) {
    return window.location.origin
  }
  return configuredUrl
}

const convexUrl = resolveConvexUrl()
const convex = convexUrl ? new ConvexReactClient(convexUrl) : null

function Root() {
  if (!convex) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#000',
          color: '#fff',
          fontFamily: 'monospace',
          padding: 24,
          textAlign: 'center',
        }}
      >
        <div>
          <h1 style={{ fontSize: 20, marginBottom: 12 }}>CONVEX_NOT_CONFIGURED</h1>
          <p style={{ fontSize: 13, color: '#999', lineHeight: 1.6 }}>
            Set <code>VITE_CONVEX_URL</code> in <code>frontend/.env.local</code>.
            <br />
            It is written there automatically when you run <code>convex dev</code>.
          </p>
        </div>
      </div>
    )
  }

  return (
    <StrictMode>
      <ConvexProvider client={convex}>
        <App />
      </ConvexProvider>
    </StrictMode>
  )
}

createRoot(document.getElementById('root')).render(<Root />)

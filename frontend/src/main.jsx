import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ConvexProvider, ConvexReactClient } from 'convex/react'
import './index.css'
import App from './App.jsx'

// Convex connection URL. It is written to frontend/.env.local automatically by
// `convex dev` (or injected by the hosting platform) as VITE_CONVEX_URL.
const convexUrl = import.meta.env.VITE_CONVEX_URL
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

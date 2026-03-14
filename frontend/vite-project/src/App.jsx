// src/App.jsx
// Root component — renders Auth or Dashboard based on login state

import { AuthProvider, useAuth } from './utils/AuthContext'
import AuthPage   from './pages/AuthPage'
import Dashboard  from './pages/Dashboard'

function AppContent() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px',
        background: 'var(--bg-base)',
      }}>
        <div style={{
          width: 40, height: 40,
          border: '3px solid #2a2a2a',
          borderTopColor: '#f5a623',
          borderRadius: '50%',
          animation: 'spin 0.7s linear infinite',
        }} />
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading…</p>
      </div>
    )
  }

  return user ? <Dashboard /> : <AuthPage />
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
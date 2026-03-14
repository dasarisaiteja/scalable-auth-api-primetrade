// src/main.jsx
// Vite entry point — mounts React app into the DOM

import React from 'react'
import ReactDOM from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* Global toast notifications — success/error popups */}
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          background: '#1c1c1c',
          color: '#f0ede8',
          border: '1px solid #2a2a2a',
          fontFamily: "'DM Sans', sans-serif",
          fontSize: '14px',
        },
        success: { iconTheme: { primary: '#3ecf8e', secondary: '#0d0d0d' } },
        error:   { iconTheme: { primary: '#e84040', secondary: '#0d0d0d' } },
      }}
    />
    <App />
  </React.StrictMode>
)
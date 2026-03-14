// src/utils/AuthContext.jsx
// Global authentication state shared across all components

import { createContext, useContext, useState, useEffect } from 'react'
import { loginUser, registerUser, getMe } from './api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [loading, setLoading] = useState(true) // checking saved session

  // On page load — restore session from saved token
  useEffect(() => {
    const restore = async () => {
      const token = localStorage.getItem('token')
      if (token) {
        try {
          const { data } = await getMe()
          setUser(data.user)
        } catch {
          localStorage.removeItem('token') // expired/invalid
        }
      }
      setLoading(false)
    }
    restore()
  }, [])

  const login = async (email, password) => {
    const { data } = await loginUser({ email, password })
    localStorage.setItem('token', data.token)
    setUser(data.user)
    return data
  }

  const register = async (name, email, password) => {
    const { data } = await registerUser({ name, email, password })
    localStorage.setItem('token', data.token)
    setUser(data.user)
    return data
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// Custom hook — usage: const { user, login } = useAuth()
export const useAuth = () => useContext(AuthContext)
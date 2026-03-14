// src/pages/AuthPage.jsx
// Login & Register page

import { useState } from 'react'
import { useAuth } from '../utils/AuthContext'
import toast from 'react-hot-toast'
import styles from './AuthPage.module.css'
import ui from '../components/ui.module.css'

export default function AuthPage() {
  const [mode,    setMode]    = useState('login') // 'login' | 'register'
  const [loading, setLoading] = useState(false)
  const [form,    setForm]    = useState({ name: '', email: '', password: '' })

  const { login, register } = useAuth()

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (mode === 'login') {
        await login(form.email, form.password)
        toast.success('Welcome back!')
      } else {
        if (!form.name.trim()) { toast.error('Name is required'); setLoading(false); return }
        await register(form.name, form.email, form.password)
        toast.success('Account created!')
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const switchMode = () => {
    setMode(m => m === 'login' ? 'register' : 'login')
    setForm({ name: '', email: '', password: '' })
  }

  return (
    <div className={styles.page}>
      {/* Left decorative panel */}
      <div className={styles.left}>
        <div className={styles.leftInner}>
          <div className={styles.wordmark}>⚡ TaskAPI</div>
          <h1 className={styles.hero}>Manage tasks.<br />Ship faster.</h1>
          <p className={styles.heroSub}>
            A secure REST API playground with JWT auth,<br />role-based access, and full CRUD.
          </p>
          <div className={styles.pillRow}>
            {['JWT Auth', 'RBAC', 'REST API', 'MongoDB', 'Express'].map(p => (
              <span key={p} className={styles.pill}>{p}</span>
            ))}
          </div>
        </div>
        <div className={styles.grid} aria-hidden="true" />
      </div>

      {/* Right form panel */}
      <div className={styles.right}>
        <div className={styles.formWrap}>
          <div className={styles.formHeader}>
            <h2 className={styles.formTitle}>
              {mode === 'login' ? 'Sign in' : 'Create account'}
            </h2>
            <p className={styles.formSub}>
              {mode === 'login'
                ? "Don't have an account? "
                : 'Already have an account? '}
              <button className={styles.switchBtn} onClick={switchMode}>
                {mode === 'login' ? 'Register' : 'Login'}
              </button>
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            {mode === 'register' && (
              <div className={ui.field} style={{ animation: 'fadeUp 0.3s ease' }}>
                <label className={ui.label}>Full Name</label>
                <input
                  className={ui.input}
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={update}
                  placeholder="John Doe"
                  autoComplete="name"
                />
              </div>
            )}

            <div className={ui.field}>
              <label className={ui.label}>Email</label>
              <input
                className={ui.input}
                type="email"
                name="email"
                value={form.email}
                onChange={update}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </div>

            <div className={ui.field}>
              <label className={ui.label}>Password</label>
              <input
                className={ui.input}
                type="password"
                name="password"
                value={form.password}
                onChange={update}
                placeholder="Min 6 characters"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
              />
            </div>

            <button
              type="submit"
              className={`${ui.btn} ${ui.btnPrimary} ${ui.btnFull}`}
              style={{ marginTop: '8px', padding: '13px', fontSize: '15px' }}
              disabled={loading}
            >
              {loading
                ? <><span className={ui.spinner} style={{ width: 16, height: 16 }} /> Please wait…</>
                : mode === 'login' ? 'Sign In →' : 'Create Account →'
              }
            </button>
          </form>

          <div className={styles.hint}>
            <span className={styles.hintIcon}>💡</span>
            <span>Register with any email to try. To test admin features, update your role in MongoDB.</span>
          </div>
        </div>
      </div>
    </div>
  )
}
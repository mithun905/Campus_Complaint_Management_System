import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { authApi } from '../services/api.js'
import { homeFor } from '../components/ProtectedRoute.jsx'

const PORTAL_META = {
  STUDENT: {
    pill: 'Student Support Portal',
    heading: 'Student Login',
    subtitle: 'Report and track campus maintenance issues',
    themeClass: 'student',
  },
  ADMIN: {
    pill: 'Faculty & Admin Portal',
    heading: 'Admin Login',
    subtitle: 'Manage and resolve campus complaints',
    themeClass: 'admin',
  },
  WORKER: {
    pill: 'Technician & Worker Desk',
    heading: 'Worker Login',
    subtitle: 'View assigned repairs and update task progress',
    themeClass: 'student',
  },
}

export default function Login({ portal = 'STUDENT' }) {
  const meta = PORTAL_META[portal] || PORTAL_META.STUDENT
  const isStudent = portal === 'STUDENT'

  const { user, login } = useAuth()
  const nav = useNavigate()

  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const [resetMode, setResetMode] = useState(false)
  const [resetForm, setResetForm] = useState({
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [resetMsg, setResetMsg] = useState(null)
  const [resetBusy, setResetBusy] = useState(false)

  if (user) return <Navigate to={homeFor(user)} replace />

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const u = await login(form.email, form.password, portal)
      nav(homeFor(u), { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const submitReset = async (e) => {
    e.preventDefault()
    setResetMsg(null)
    if (resetForm.newPassword !== resetForm.confirmPassword) {
      setResetMsg({ type: 'error', text: 'New password and confirm password do not match' })
      return
    }
    setResetBusy(true)
    try {
      await authApi.resetPassword({
        email: resetForm.email,
        portal,
        currentPassword: resetForm.currentPassword,
        newPassword: resetForm.newPassword,
      })
      setResetMsg({ type: 'success', text: 'Password reset successfully! You can now log in.' })
      setForm(prev => ({ ...prev, email: resetForm.email, password: '' }))
      setResetForm({ email: '', currentPassword: '', newPassword: '', confirmPassword: '' })
      setTimeout(() => {
        setResetMode(false)
        setResetMsg(null)
      }, 1400)
    } catch (err) {
      setResetMsg({ type: 'error', text: err.message || 'Failed to reset password' })
    } finally {
      setResetBusy(false)
    }
  }

  return (
    <div className={`auth-page ${meta.themeClass}`}>
      <div className="bg-orb orb-1" />
      <div className="bg-orb orb-2" />
      <div className="bg-orb orb-3" />
      <div className="bg-grid" />

      <div className="auth-brand">
        <span className="brand-pill">{meta.pill}</span>
        <h1>Campus Complaint Management</h1>
      </div>

      {!resetMode ? (
        <form className="auth-card" onSubmit={submit}>
          <h2>{meta.heading}</h2>
          <p className="muted">{meta.subtitle}</p>
          {error && <div className="alert error">{error}</div>}

          <label className="stagger-1">Email
            <input
              type="email"
              placeholder="you@campus.edu"
              required
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </label>

          <label className="stagger-2">Password
            <input
              type="password"
              placeholder="Enter your password"
              required
              autoComplete="current-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </label>

          <button className="btn primary stagger-3" disabled={busy}>
            {busy ? 'Signing in…' : 'Login'}
          </button>

          <div className="auth-links stagger-4" style={{ flexWrap: 'wrap', gap: 10 }}>
            {isStudent && <Link to="/register">Create student account</Link>}
            <button
              type="button"
              onClick={() => {
                setError('')
                setResetMsg(null)
                setResetForm(prev => ({ ...prev, email: form.email }))
                setResetMode(true)
              }}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                color: '#2563eb',
                fontWeight: 700,
                fontSize: '0.9rem',
                cursor: 'pointer',
              }}
            >
              Reset password
            </button>
            <Link to="/">← All portals</Link>
          </div>
        </form>
      ) : (
        <form className="auth-card" onSubmit={submitReset}>
          <h2>Reset {portal.charAt(0) + portal.slice(1).toLowerCase()} Password</h2>
          <p className="muted">Verify your current password to set a new one</p>

          {resetMsg && (
            <div
              className={`alert ${resetMsg.type === 'error' ? 'error' : ''}`}
              style={
                resetMsg.type === 'success'
                  ? { background: '#dcfce7', color: '#14532d', border: '1px solid #86efac' }
                  : undefined
              }
            >
              {resetMsg.text}
            </div>
          )}

          <label className="stagger-1">Registered Email
            <input
              type="email"
              placeholder="you@campus.edu"
              required
              value={resetForm.email}
              onChange={(e) => setResetForm({ ...resetForm, email: e.target.value })}
            />
          </label>

          <label className="stagger-2">Current / Temporary Password
            <input
              type="password"
              placeholder="Enter current password"
              required
              value={resetForm.currentPassword}
              onChange={(e) => setResetForm({ ...resetForm, currentPassword: e.target.value })}
            />
          </label>

          <label className="stagger-3">New Password
            <input
              type="password"
              placeholder="Minimum 8 characters"
              required
              minLength={8}
              value={resetForm.newPassword}
              onChange={(e) => setResetForm({ ...resetForm, newPassword: e.target.value })}
            />
          </label>

          <label className="stagger-4">Confirm New Password
            <input
              type="password"
              placeholder="Re-enter new password"
              required
              minLength={8}
              value={resetForm.confirmPassword}
              onChange={(e) => setResetForm({ ...resetForm, confirmPassword: e.target.value })}
            />
          </label>

          <button className="btn primary" disabled={resetBusy}>
            {resetBusy ? 'Updating Password…' : 'Update Password'}
          </button>

          <div className="auth-links">
            <button
              type="button"
              onClick={() => {
                setResetMode(false)
                setResetMsg(null)
              }}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                color: '#2563eb',
                fontWeight: 700,
                fontSize: '0.9rem',
                cursor: 'pointer',
              }}
            >
              ← Back to Login
            </button>
          </div>
        </form>
      )}
    </div>
  )
}

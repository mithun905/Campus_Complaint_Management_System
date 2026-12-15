import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { authApi } from '../services/api.js'

export default function AdminProfile() {
  const { user } = useAuth()
  const emptyAdmin = { name: '', email: '', password: '' }

  const [admins, setAdmins] = useState([])
  const [loadingAdmins, setLoadingAdmins] = useState(true)
  const [showAddAdmin, setShowAddAdmin] = useState(false)

  const [form, setForm] = useState(emptyAdmin)
  const [msg, setMsg] = useState(null)
  const [busy, setBusy] = useState(false)

  const loadAdmins = async () => {
    try {
      const list = await authApi.listAdmins()
      setAdmins(Array.isArray(list) ? list : [])
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    } finally {
      setLoadingAdmins(false)
    }
  }

  useEffect(() => {
    loadAdmins()
  }, [])

  const currentAdmin = admins.find(
    (a) => (user?.id && a.id === user.id) || (user?.email && a.email?.toLowerCase() === user.email.toLowerCase())
  )
  const currentAdminId = user?.id || currentAdmin?.id

  const isDescendant = (targetAdmin) => {
    if (!currentAdminId || !targetAdmin) return false
    const byId = new Map(admins.map((a) => [a.id, a]))
    const visited = new Set()
    let parentId = targetAdmin.createdBy
    while (parentId && !visited.has(parentId)) {
      if (parentId === currentAdminId) return true
      visited.add(parentId)
      parentId = byId.get(parentId)?.createdBy
    }
    return false
  }

  const create = async (e) => {
    e.preventDefault()
    setMsg(null)
    setBusy(true)
    try {
      const u = await authApi.createAdmin(form)
      setMsg({ type: 'success', text: `Admin account created for ${u.email}` })
      setForm(emptyAdmin)
      setShowAddAdmin(false)
      await loadAdmins()
    } catch (err) {
      const detail = Object.values(err.fieldErrors || {})[0]
      setMsg({ type: 'error', text: detail || err.message })
    } finally {
      setBusy(false)
    }
  }

  const removeAdmin = async (admin) => {
    if (!window.confirm(`Remove admin "${admin.name}" (${admin.email})?`)) return
    setMsg(null)
    try {
      await authApi.deleteAdmin(admin.id)
      setMsg({ type: 'success', text: `Removed admin ${admin.name}` })
      await loadAdmins()
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    }
  }

  return (
    <div className="ap-page">
      <style>{`
        @keyframes apAurora {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes apFadeUp {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .ap-page {
          position: relative;
          overflow-x: hidden;
          min-height: calc(100vh - 60px);
          padding: 36px 20px 64px;
          background: linear-gradient(-45deg, #e0f2fe, #eef2ff, #f5f3ff, #ecfeff, #f8fafc);
          background-size: 320% 320%;
          animation: apAurora 16s ease infinite;
        }
        .ap-container {
          position: relative;
          z-index: 1;
          max-width: 780px;
          margin: 0 auto;
        }
        .ap-card {
          background: rgba(255, 255, 255, 0.86);
          backdrop-filter: blur(18px);
          border-radius: 20px;
          padding: 30px;
          margin-bottom: 24px;
          border: 1px solid rgba(255, 255, 255, 0.92);
          box-shadow: 0 20px 44px -12px rgba(15, 23, 42, 0.11), 0 0 0 1px rgba(226, 232, 240, 0.7);
          animation: apFadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .ap-subpanel {
          background: rgba(248, 250, 252, 0.92);
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          padding: 20px;
          margin-top: 20px;
        }
        .ap-field {
          display: flex;
          flex-direction: column;
          gap: 7px;
          margin-bottom: 14px;
        }
        .ap-label {
          font-size: 0.9rem;
          font-weight: 600;
          color: #1e293b;
        }
        .ap-input {
          width: 100%;
          padding: 11px 14px;
          border-radius: 12px;
          border: 1px solid #cbd5e1;
          background: #ffffff;
          font-size: 0.95rem;
          color: #0f172a;
          font-family: inherit;
          box-sizing: border-box;
        }
        .ap-btn-primary {
          padding: 10px 20px;
          background: linear-gradient(135deg, #2563eb, #4f46e5);
          color: #ffffff;
          border: none;
          border-radius: 12px;
          font-weight: 600;
          font-size: 0.92rem;
          cursor: pointer;
        }
        .ap-btn-danger {
          padding: 7px 14px;
          background: #fef2f2;
          color: #dc2626;
          border: 1px solid #fecaca;
          border-radius: 10px;
          font-weight: 600;
          font-size: 0.85rem;
          cursor: pointer;
        }
        .ap-btn-ghost {
          padding: 10px 18px;
          background: #e2e8f0;
          color: #334155;
          border: none;
          border-radius: 12px;
          font-weight: 600;
          font-size: 0.92rem;
          cursor: pointer;
        }
        .ap-admin-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 13px 16px;
          border-radius: 12px;
          background: rgba(248, 250, 252, 0.92);
          border: 1px solid #e2e8f0;
        }
      `}</style>

      <div className="ap-container">
        <div style={{ marginBottom: 20 }}>
          <span style={{
            display: 'inline-block',
            padding: '5px 13px',
            marginBottom: 8,
            fontSize: '0.74rem',
            fontWeight: 700,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: '#1d4ed8',
            background: 'rgba(255, 255, 255, 0.85)',
            border: '1px solid rgba(191, 219, 254, 0.9)',
            borderRadius: 999
          }}>
            Administration
          </span>
          <h1 style={{ margin: 0, color: '#0f172a', fontSize: '1.95rem', fontWeight: 800 }}>
            Admin Profile & Access
          </h1>
        </div>

        <div className="ap-card">
          <h2 style={{ marginTop: 0, color: '#0f172a' }}>My Profile</h2>
          <p style={{ margin: '8px 0' }}><b>Name:</b> {user?.name}</p>
          <p style={{ margin: '8px 0' }}><b>Email:</b> {user?.email}</p>
          <p style={{ margin: '8px 0 20px' }}><b>Role:</b> {user?.role || 'ADMIN'}</p>

          <button
            type="button"
            className="ap-btn-primary"
            onClick={() => {
              setMsg(null)
              setShowAddAdmin(prev => !prev)
            }}
          >
            Add Admin
          </button>

          {msg && (
            <div style={{
              padding: '12px 16px',
              borderRadius: 12,
              marginTop: 18,
              background: msg.type === 'success' ? '#dcfce7' : '#fee2e2',
              border: `1px solid ${msg.type === 'success' ? '#86efac' : '#fca5a5'}`,
              color: msg.type === 'success' ? '#14532d' : '#991b1b',
              fontWeight: 500
            }}>
              {msg.text}
            </div>
          )}

          {showAddAdmin && (
            <form className="ap-subpanel" onSubmit={create}>
              <h3 style={{ marginTop: 0, marginBottom: 6, color: '#0f172a', fontSize: '1.08rem' }}>
                Create Another Admin Account
              </h3>
              <p style={{ marginTop: 0, marginBottom: 14, color: '#475569', fontSize: '0.9rem' }}>
                Only existing admins can provision new administrator accounts.
              </p>
              <div className="ap-field">
                <label className="ap-label">Name</label>
                <input
                  className="ap-input"
                  required
                  placeholder="Enter admin full name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="ap-field">
                <label className="ap-label">Email</label>
                <input
                  type="email"
                  className="ap-input"
                  required
                  placeholder="admin@campus.edu"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="ap-field">
                <label className="ap-label">Temporary Password</label>
                <input
                  type="password"
                  className="ap-input"
                  required
                  minLength={8}
                  placeholder="Minimum 8 characters"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" className="ap-btn-primary" disabled={busy}>
                  {busy ? 'Creating…' : 'Create Admin'}
                </button>
                <button type="button" className="ap-btn-ghost" onClick={() => setShowAddAdmin(false)}>
                  Cancel
                </button>
              </div>
            </form>
          )}

          <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '24px 0 18px' }} />

          <h3 style={{ marginTop: 0, marginBottom: 12, color: '#0f172a', fontSize: '1.1rem' }}>
            Current Admins ({admins.length})
          </h3>

          {loadingAdmins ? (
            <p style={{ color: '#64748b', margin: 0 }}>Loading admins…</p>
          ) : admins.length === 0 ? (
            <p style={{ color: '#64748b', margin: 0 }}>No admins found.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {admins.map((admin) => {
                const canRemove = isDescendant(admin)
                return (
                  <div key={admin.id} className="ap-admin-row">
                    <div>
                      <div style={{ fontWeight: 700, color: '#0f172a' }}>
                        {admin.name} {admin.id === currentAdminId ? '(You)' : ''}
                      </div>
                      <div style={{ fontSize: '0.88rem', color: '#475569' }}>
                        {admin.email}
                      </div>
                    </div>
                    {canRemove && (
                      <button
                        type="button"
                        className="ap-btn-danger"
                        onClick={() => removeAdmin(admin)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

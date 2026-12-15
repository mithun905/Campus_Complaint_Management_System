import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { workerApi } from '../services/api'

const SPECIALTIES = ['Electrical', 'Carpenter', 'Plumber', 'Others']

const WORKER_ROWS = [
  { specialty: 'Electrical', title: 'Electricians', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
  { specialty: 'Plumber', title: 'Plumbers', color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc' },
  { specialty: 'Carpenter', title: 'Carpenters', color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
  { specialty: 'Others', title: 'Others', color: '#4f46e5', bg: '#eef2ff', border: '#c7d2fe' },
]

export default function AdminWorkers() {
  const navigate = useNavigate()
  const emptyForm = {
    name: '',
    phoneNumber: '',
    email: '',
    password: '',
    specialty: 'Electrical',
  }

  const [workers, setWorkers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState(null)

  async function loadWorkers() {
    try {
      setLoading(true)
      const data = await workerApi.list()
      setWorkers(Array.isArray(data) ? data : [])
      setError('')
    } catch (err) {
      setError(err.message || 'Unable to load workers')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadWorkers()
  }, [])

  async function handleCreate(e) {
    e.preventDefault()
    setMsg(null)
    setBusy(true)
    try {
      const created = await workerApi.create(form)
      setMsg({ type: 'success', text: `Worker "${created.name}" (${created.specialty}) added successfully` })
      setForm(emptyForm)
      setShowAddModal(false)
      await loadWorkers()
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Failed to add worker' })
    } finally {
      setBusy(false)
    }
  }

  async function handleRemove(e, worker) {
    e.stopPropagation()
    if (!window.confirm(`Remove worker "${worker.name}" (${worker.specialty})?`)) return
    setMsg(null)
    try {
      await workerApi.remove(worker.id)
      setMsg({ type: 'success', text: `Removed worker ${worker.name}` })
      await loadWorkers()
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Failed to remove worker' })
    }
  }

  const totalElectricians = workers.filter(w => w.specialty === 'Electrical').length
  const totalPlumbers = workers.filter(w => w.specialty === 'Plumber').length
  const totalCarpenters = workers.filter(w => w.specialty === 'Carpenter').length
  const totalOthers = workers.filter(w => w.specialty === 'Others').length
  const totalWorkers = workers.length

  const q = searchQuery.trim().toLowerCase()
  const filteredWorkers = workers.filter(w => {
    if (!q) return true
    return (
      w.name?.toLowerCase().includes(q) ||
      w.email?.toLowerCase().includes(q) ||
      w.phoneNumber?.toLowerCase().includes(q) ||
      w.specialty?.toLowerCase().includes(q)
    )
  })

  return (
    <div className="aw-page">
      <style>{`
        .shell.admin .content {
          max-width: 100% !important;
          width: 100% !important;
          padding: 0 !important;
          margin: 0 !important;
        }
        .aw-page {
          min-height: calc(100vh - 60px);
          padding: 32px 28px 64px;
          background: linear-gradient(-45deg, #e0f2fe, #eef2ff, #f5f3ff, #ecfeff, #f8fafc);
        }
        .aw-container {
          max-width: 1320px;
          margin: 0 auto;
        }
        .aw-glass {
          background: rgba(255, 255, 255, 0.88);
          backdrop-filter: blur(18px);
          border-radius: 18px;
          border: 1px solid rgba(255, 255, 255, 0.92);
          box-shadow: 0 18px 40px -12px rgba(15, 23, 42, 0.1), 0 0 0 1px rgba(226, 232, 240, 0.7);
        }
        .aw-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 20px;
        }
        .aw-search-wrap {
          flex: 1 1 320px;
          max-width: 460px;
          margin: 0 auto;
        }
        .aw-input {
          width: 100%;
          padding: 11px 15px;
          border-radius: 12px;
          border: 1px solid #cbd5e1;
          background: #ffffff;
          font-family: inherit;
          font-size: 0.95rem;
          color: #0f172a;
          box-sizing: border-box;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .aw-input:focus {
          outline: none;
          border-color: #2563eb;
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.15);
        }
        .aw-btn-green {
          padding: 11px 20px;
          background: linear-gradient(135deg, #16a34a, #15803d);
          color: #ffffff;
          border: none;
          border-radius: 12px;
          font-weight: 700;
          font-size: 0.94rem;
          cursor: pointer;
          box-shadow: 0 8px 20px -4px rgba(22, 163, 74, 0.45);
          transition: transform 0.18s ease, box-shadow 0.18s ease;
        }
        .aw-btn-green:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 12px 24px -6px rgba(22, 163, 74, 0.6);
        }
        .aw-btn-green:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }
        .aw-btn-back {
          padding: 10px 16px;
          background: rgba(255, 255, 255, 0.92);
          color: #1d4ed8;
          border: 1px solid #bfdbfe;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
        }
        .aw-summary-strip {
          display: flex;
          align-items: center;
          justify-content: space-around;
          flex-wrap: wrap;
          gap: 14px;
          padding: 14px 20px;
          margin-bottom: 24px;
          font-size: 0.96rem;
          font-weight: 700;
          color: #0f172a;
        }
        .aw-summary-pill {
          padding: 6px 14px;
          border-radius: 999px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
        }
        .aw-row-section {
          padding: 20px 22px;
          margin-bottom: 22px;
        }
        .aw-hscroll {
          display: flex;
          gap: 16px;
          overflow-x: auto;
          padding-bottom: 12px;
          scroll-behavior: smooth;
        }
        .aw-hscroll::-webkit-scrollbar {
          height: 8px;
        }
        .aw-hscroll::-webkit-scrollbar-track {
          background: #e2e8f0;
          border-radius: 999px;
        }
        .aw-hscroll::-webkit-scrollbar-thumb {
          background: #94a3b8;
          border-radius: 999px;
        }
        .aw-hscroll::-webkit-scrollbar-thumb:hover {
          background: #64748b;
        }
        .aw-worker-card {
          flex: 0 0 295px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          padding: 16px;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
        }
        .aw-worker-card:hover {
          transform: translateY(-3px);
          border-color: #93c5fd;
          box-shadow: 0 12px 24px -8px rgba(37, 99, 235, 0.22);
        }
        .aw-btn-remove {
          padding: 6px 13px;
          background: #fef2f2;
          color: #dc2626;
          border: 1px solid #fecaca;
          border-radius: 9px;
          font-size: 0.82rem;
          font-weight: 700;
          cursor: pointer;
        }
        .aw-btn-remove:hover {
          background: #fee2e2;
        }
        .aw-modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.55);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          z-index: 1000;
        }
        .aw-modal {
          width: 100%;
          max-width: 500px;
          background: #ffffff;
          border-radius: 20px;
          padding: 26px;
          box-shadow: 0 25px 50px -12px rgba(15, 23, 42, 0.28);
        }
        .aw-radio-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
          margin-top: 6px;
        }
        .aw-radio-option {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 12px;
          border-radius: 10px;
          border: 1px solid #cbd5e1;
          background: #f8fafc;
          cursor: pointer;
          font-weight: 600;
          font-size: 0.92rem;
          color: #1e293b;
        }
        .aw-radio-option.active {
          border-color: #16a34a;
          background: #f0fdf4;
          color: #15803d;
        }
      `}</style>

      <div className="aw-container">
        <div className="aw-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button type="button" className="aw-btn-back" onClick={() => navigate('/admin')}>
              ← Dashboard
            </button>
            <h1 style={{ margin: 0, color: '#0f172a', fontSize: '1.8rem', fontWeight: 800 }}>
              Workers
            </h1>
          </div>

          <div className="aw-search-wrap">
            <input
              type="text"
              className="aw-input"
              placeholder="Search workers by name, phone, email, or category..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="aw-btn-green"
            onClick={() => {
              setMsg(null)
              setShowAddModal(true)
            }}
          >
            + Add Worker
          </button>
        </div>

        <div className="aw-glass aw-summary-strip">
          <span className="aw-summary-pill">
            Total Electricians = <span style={{ color: '#2563eb' }}>{totalElectricians}</span>
          </span>
          <span className="aw-summary-pill">
            Total Plumbers = <span style={{ color: '#0891b2' }}>{totalPlumbers}</span>
          </span>
          <span className="aw-summary-pill">
            Total Carpenters = <span style={{ color: '#d97706' }}>{totalCarpenters}</span>
          </span>
          <span className="aw-summary-pill">
            Total Others = <span style={{ color: '#4f46e5' }}>{totalOthers}</span>
          </span>
          <span className="aw-summary-pill" style={{ background: '#f0fdf4', borderColor: '#bbf7d0' }}>
            Total Workers = <span style={{ color: '#16a34a' }}>{totalWorkers}</span>
          </span>
        </div>

        {msg && (
          <div style={{
            padding: '12px 16px',
            borderRadius: 12,
            marginBottom: 18,
            background: msg.type === 'success' ? '#dcfce7' : '#fee2e2',
            border: `1px solid ${msg.type === 'success' ? '#86efac' : '#fca5a5'}`,
            color: msg.type === 'success' ? '#14532d' : '#991b1b',
            fontWeight: 500
          }}>
            {msg.text}
          </div>
        )}

        {loading && <p style={{ color: '#334155' }}>Loading workers...</p>}
        {error && (
          <div style={{
            padding: '12px 16px',
            borderRadius: 12,
            background: '#fee2e2',
            border: '1px solid #fca5a5',
            color: '#991b1b',
            marginBottom: 18
          }}>
            {error}
          </div>
        )}

        {!loading && !error && WORKER_ROWS.map(row => {
          const items = filteredWorkers.filter(w => w.specialty === row.specialty)
          return (
            <section key={row.specialty} className="aw-glass aw-row-section">
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 14
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>
                    {row.title}
                  </h2>
                  <span style={{
                    padding: '3px 11px',
                    borderRadius: 999,
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    background: row.bg,
                    color: row.color,
                    border: `1px solid ${row.border}`
                  }}>
                    {items.length}
                  </span>
                </div>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Scroll →</span>
              </div>

              {items.length === 0 ? (
                <div style={{
                  padding: '20px 16px',
                  borderRadius: 12,
                  background: '#f8fafc',
                  border: '1px dashed #cbd5e1',
                  color: '#64748b',
                  textAlign: 'center',
                  fontSize: '0.92rem'
                }}>
                  No workers in {row.title}.
                </div>
              ) : (
                <div className="aw-hscroll">
                  {items.map(worker => (
                    <div
                      key={worker.id}
                      className="aw-worker-card"
                      onClick={() => navigate(`/admin/workers/${worker.id}`)}
                    >
                      <div>
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          gap: 8,
                          marginBottom: 8
                        }}>
                          <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '1.05rem' }}>
                            {worker.name}
                          </div>
                          <span style={{
                            padding: '2px 9px',
                            borderRadius: 999,
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            background: row.bg,
                            color: row.color
                          }}>
                            {worker.specialty}
                          </span>
                        </div>

                        <p style={{ margin: '5px 0', fontSize: '0.88rem', color: '#334155' }}>
                          <b>Phone:</b> {worker.phoneNumber}
                        </p>
                        <p style={{ margin: '5px 0 12px', fontSize: '0.88rem', color: '#475569', wordBreak: 'break-all' }}>
                          <b>Email:</b> {worker.email}
                        </p>
                      </div>

                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingTop: 10,
                        borderTop: '1px solid #f1f5f9'
                      }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#2563eb' }}>
                          View Works →
                        </span>
                        <button
                          type="button"
                          className="aw-btn-remove"
                          onClick={e => handleRemove(e, worker)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )
        })}
      </div>

      {showAddModal && (
        <div className="aw-modal-backdrop" onClick={() => setShowAddModal(false)}>
          <form className="aw-modal" onSubmit={handleCreate} onClick={e => e.stopPropagation()}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 16
            }}>
              <h2 style={{ margin: 0, color: '#0f172a', fontSize: '1.3rem' }}>Add New Worker</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                style={{
                  border: 'none',
                  background: '#f1f5f9',
                  borderRadius: 8,
                  padding: '6px 12px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 5, fontSize: '0.9rem' }}>
                Name
              </label>
              <input
                className="aw-input"
                required
                placeholder="Enter worker full name"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 5, fontSize: '0.9rem' }}>
                Phone Number
              </label>
              <input
                type="tel"
                className="aw-input"
                required
                placeholder="Enter phone number"
                value={form.phoneNumber}
                onChange={e => setForm({ ...form, phoneNumber: e.target.value })}
              />
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 5, fontSize: '0.9rem' }}>
                Email
              </label>
              <input
                type="email"
                className="aw-input"
                required
                placeholder="worker@campus.edu"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 5, fontSize: '0.9rem' }}>
                Temporary Password
              </label>
              <input
                type="password"
                className="aw-input"
                required
                minLength={8}
                placeholder="Minimum 8 characters"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
              />
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 4, fontSize: '0.9rem' }}>
                Category / Specialty
              </label>
              <div className="aw-radio-grid">
                {SPECIALTIES.map(spec => (
                  <label
                    key={spec}
                    className={`aw-radio-option ${form.specialty === spec ? 'active' : ''}`}
                  >
                    <input
                      type="radio"
                      name="specialty"
                      value={spec}
                      checked={form.specialty === spec}
                      onChange={e => setForm({ ...form, specialty: e.target.value })}
                    />
                    <span>{spec}</span>
                  </label>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                style={{
                  padding: '10px 18px',
                  background: '#e2e8f0',
                  color: '#334155',
                  border: 'none',
                  borderRadius: 12,
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button type="submit" className="aw-btn-green" disabled={busy}>
                {busy ? 'Creating...' : 'Create Worker'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

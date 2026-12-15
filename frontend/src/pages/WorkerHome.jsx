import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { complaintApi } from '../services/api.js'

const ROWS = [
  { key: 'NOT_STARTED', label: 'Not Started', color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
  { key: 'IN_PROGRESS', label: 'In Progress', color: '#ea580c', bg: '#fff7ed', border: '#fed7aa' },
  { key: 'COMPLETED', label: 'Completed', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
]

export default function WorkerHome() {
  const { user } = useAuth()
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [saving, setSaving] = useState(false)

  async function loadWorks() {
    try {
      setLoading(true)
      const data = await complaintApi.getWorkerComplaints()
      setComplaints(Array.isArray(data) ? data : [])
      setError('')
    } catch (err) {
      setError(err.message || 'Unable to load assigned works')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadWorks()
  }, [])

  async function handleUpdate(id, status, description, photo) {
    try {
      setSaving(true)
      const formData = new FormData()
      formData.append('status', status)
      formData.append('adminDescription', description)
      if (photo) formData.append('proofPhoto', photo)

      await complaintApi.updateWorkerStatus(id, formData)
      await loadWorks()
      setSelected(null)
      alert('Work status updated successfully!')
    } catch (err) {
      alert(err.message || 'Failed to update work status')
    } finally {
      setSaving(false)
    }
  }

  const totalAssigned = complaints.length
  const notStartedCount = complaints.filter(c => c.status === 'NOT_STARTED').length
  const inProgressCount = complaints.filter(c => c.status === 'IN_PROGRESS').length
  const completedCount = complaints.filter(c => c.status === 'COMPLETED').length

  return (
    <div className="wh-page">
      <style>{`
        .wh-page {
          min-height: calc(100vh - 60px);
          padding: 32px 28px 64px;
          background: linear-gradient(-45deg, #e0f2fe, #eef2ff, #f5f3ff, #ecfeff, #f8fafc);
        }
        .wh-container {
          max-width: 1320px;
          margin: 0 auto;
        }
        .wh-glass {
          background: rgba(255, 255, 255, 0.88);
          backdrop-filter: blur(18px);
          border-radius: 18px;
          border: 1px solid rgba(255, 255, 255, 0.92);
          box-shadow: 0 18px 40px -12px rgba(15, 23, 42, 0.1), 0 0 0 1px rgba(226, 232, 240, 0.7);
        }
        .wh-summary-row {
          display: flex;
          align-items: center;
          justify-content: space-around;
          flex-wrap: wrap;
          gap: 14px;
          padding: 16px 22px;
          margin-bottom: 24px;
          font-weight: 700;
          color: #0f172a;
        }
        .wh-pill {
          padding: 7px 16px;
          border-radius: 999px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          font-size: 0.95rem;
        }
        .wh-row-section {
          padding: 20px 22px;
          margin-bottom: 22px;
        }
        .wh-hscroll {
          display: flex;
          gap: 16px;
          overflow-x: auto;
          padding-bottom: 12px;
          scroll-behavior: smooth;
        }
        .wh-hscroll::-webkit-scrollbar {
          height: 8px;
        }
        .wh-hscroll::-webkit-scrollbar-track {
          background: #e2e8f0;
          border-radius: 999px;
        }
        .wh-hscroll::-webkit-scrollbar-thumb {
          background: #94a3b8;
          border-radius: 999px;
        }
        .wh-ticket-card {
          flex: 0 0 305px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          padding: 16px;
          cursor: pointer;
          transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .wh-ticket-card:hover {
          transform: translateY(-3px);
          border-color: #6ee7b7;
          box-shadow: 0 12px 24px -8px rgba(5, 150, 105, 0.22);
        }
      `}</style>

      <div className="wh-container">
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 14,
          marginBottom: 20,
        }}>
          <div>
            <span style={{
              display: 'inline-block',
              padding: '5px 13px',
              marginBottom: 8,
              fontSize: '0.74rem',
              fontWeight: 700,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: '#059669',
              background: 'rgba(255, 255, 255, 0.88)',
              border: '1px solid #a7f3d0',
              borderRadius: 999,
            }}>
              {user?.specialty || 'Maintenance'} Worker
            </span>
            <h1 style={{ margin: '0 0 4px', color: '#0f172a', fontSize: '1.85rem', fontWeight: 800 }}>
              Welcome, {user?.name}
            </h1>
            <p style={{ margin: 0, color: '#475569' }}>
              Click any assigned ticket below to update status, work notes, or completion proof photo.
            </p>
          </div>

          <button
            type="button"
            onClick={loadWorks}
            style={{
              padding: '10px 18px',
              background: '#ffffff',
              color: '#059669',
              border: '1px solid #a7f3d0',
              borderRadius: 12,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Refresh Works
          </button>
        </div>

        {/* Single-Row Summary for This Worker Only */}
        <div className="wh-glass wh-summary-row">
          <span className="wh-pill">
            Total Assigned = <span style={{ color: '#0f172a' }}>{totalAssigned}</span>
          </span>
          <span className="wh-pill" style={{ background: '#fef2f2', borderColor: '#fecaca' }}>
            Not Started = <span style={{ color: '#dc2626' }}>{notStartedCount}</span>
          </span>
          <span className="wh-pill" style={{ background: '#fff7ed', borderColor: '#fed7aa' }}>
            In Progress = <span style={{ color: '#ea580c' }}>{inProgressCount}</span>
          </span>
          <span className="wh-pill" style={{ background: '#f0fdf4', borderColor: '#bbf7d0' }}>
            Completed = <span style={{ color: '#16a34a' }}>{completedCount}</span>
          </span>
        </div>

        {loading && <p style={{ color: '#334155' }}>Loading your assigned works...</p>}
        {error && (
          <div style={{
            padding: '12px 16px',
            borderRadius: 12,
            background: '#fee2e2',
            border: '1px solid #fca5a5',
            color: '#991b1b',
            marginBottom: 18,
          }}>
            {error}
          </div>
        )}

        {/* 3 Status Rows */}
        {!loading && !error && ROWS.map(row => {
          const items = complaints.filter(c => c.status === row.key)
          return (
            <section key={row.key} className="wh-glass wh-row-section">
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 14,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>
                    {row.label}
                  </h2>
                  <span style={{
                    padding: '3px 11px',
                    borderRadius: 999,
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    background: row.bg,
                    color: row.color,
                    border: `1px solid ${row.border}`,
                  }}>
                    {items.length}
                  </span>
                </div>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Scroll →</span>
              </div>

              {items.length === 0 ? (
                <div style={{
                  padding: '22px 16px',
                  borderRadius: 12,
                  background: '#f8fafc',
                  border: '1px dashed #cbd5e1',
                  color: '#64748b',
                  textAlign: 'center',
                  fontSize: '0.92rem',
                }}>
                  No {row.label.toLowerCase()} works assigned to you.
                </div>
              ) : (
                <div className="wh-hscroll">
                  {items.map(c => (
                    <div
                      key={c.id}
                      className="wh-ticket-card"
                      onClick={() => setSelected(c)}
                    >
                      <div>
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 8,
                          marginBottom: 8,
                        }}>
                          <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.96rem' }}>
                            {c.studentName}
                          </span>
                          <span style={{
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            color: '#475569',
                            background: '#f1f5f9',
                            padding: '2px 8px',
                            borderRadius: 6,
                          }}>
                            {c.rollNumber}
                          </span>
                        </div>

                        <p style={{
                          margin: '0 0 12px',
                          color: '#334155',
                          fontSize: '0.9rem',
                          lineHeight: 1.45,
                          display: '-webkit-box',
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}>
                          {c.description}
                        </p>
                      </div>

                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingTop: 10,
                        borderTop: '1px solid #f1f5f9',
                        fontSize: '0.78rem',
                        color: '#64748b',
                      }}>
                        <span>{c.createdAt ? new Date(c.createdAt).toLocaleDateString() : ''}</span>
                        <span style={{ color: '#059669', fontWeight: 700 }}>
                          Update Work →
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )
        })}
      </div>

      {selected && (
        <WorkerTaskModal
          complaint={selected}
          saving={saving}
          onClose={() => setSelected(null)}
          onUpdate={handleUpdate}
        />
      )}
    </div>
  )
}

function WorkerTaskModal({ complaint: c, saving, onClose, onUpdate }) {
  const [status, setStatus] = useState(c.status || 'NOT_STARTED')
  const [description, setDescription] = useState(c.adminDescription || '')
  const [photo, setPhoto] = useState(null)

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.55)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        zIndex: 1000,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 620,
          maxHeight: '90vh',
          overflowY: 'auto',
          background: '#ffffff',
          borderRadius: 20,
          padding: 26,
          boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.28)',
        }}
      >
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 14,
        }}>
          <h2 style={{ margin: 0, color: '#0f172a', fontSize: '1.3rem', fontWeight: 800 }}>
            {c.category} Work Details
          </h2>
          <button
            type="button"
            onClick={onClose}
            style={{
              border: 'none',
              background: '#f1f5f9',
              borderRadius: 8,
              padding: '6px 12px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            ✕
          </button>
        </div>

        <p style={{ margin: '6px 0' }}><b>Student:</b> {c.studentName} ({c.rollNumber})</p>
        <p style={{ margin: '8px 0', color: '#1e293b' }}><b>Issue Description:</b> {c.description}</p>
        <p style={{ margin: '6px 0', fontSize: '0.88rem', color: '#475569' }}>
          <b>Submitted:</b> {c.createdAt ? new Date(c.createdAt).toLocaleString() : 'Unavailable'}
        </p>

        {c.photo && (
          <div style={{ marginTop: 12 }}>
            <p style={{ margin: '0 0 6px' }}><b>Student Photo:</b></p>
            <img
              src={c.photo}
              alt="Complaint"
              style={{ maxWidth: 240, maxHeight: 180, objectFit: 'contain', borderRadius: 10, border: '1px solid #e2e8f0' }}
            />
          </div>
        )}

        <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '18px 0' }} />

        <label style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>Status</label>
        <select
          value={status}
          onChange={e => setStatus(e.target.value)}
          style={{
            width: '100%',
            padding: '11px 14px',
            borderRadius: 12,
            border: '1px solid #cbd5e1',
            background: '#f8fafc',
            fontFamily: 'inherit',
            fontSize: '0.95rem',
            marginBottom: 14,
            boxSizing: 'border-box',
          }}
        >
          <option value="NOT_STARTED">Not Started</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="COMPLETED">Completed</option>
        </select>

        <label style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>Work Description</label>
        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          rows="3"
          placeholder="Describe the repair work done or current status..."
          style={{
            width: '100%',
            padding: '11px 14px',
            borderRadius: 12,
            border: '1px solid #cbd5e1',
            background: '#f8fafc',
            fontFamily: 'inherit',
            fontSize: '0.95rem',
            marginBottom: 14,
            resize: 'vertical',
            boxSizing: 'border-box',
          }}
        />

        <label style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
          Proof Photo (Optional, max 5MB)
        </label>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={e => setPhoto(e.target.files[0] || null)}
          style={{
            display: 'block',
            width: '100%',
            padding: 10,
            marginBottom: 14,
            borderRadius: 12,
            border: '1.5px dashed #94a3b8',
            background: '#f8fafc',
            boxSizing: 'border-box',
          }}
        />

        {c.proofPhoto && (
          <div style={{ marginBottom: 14 }}>
            <p style={{ margin: '0 0 6px' }}><b>Uploaded Proof Photo:</b></p>
            <img
              src={c.proofPhoto}
              alt="Completion proof"
              style={{ maxWidth: 240, maxHeight: 180, objectFit: 'contain', borderRadius: 10, border: '1px solid #e2e8f0' }}
            />
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '10px 18px',
              background: '#e2e8f0',
              color: '#334155',
              border: 'none',
              borderRadius: 12,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              if (photo && photo.size > 5 * 1024 * 1024) {
                alert('Image must be below 5MB')
                return
              }
              if (status === 'COMPLETED' && !description.trim() && !photo && !c.proofPhoto) {
                alert('Add a completion description or proof photo')
                return
              }
              onUpdate(c.id, status, description, photo)
            }}
            style={{
              padding: '11px 22px',
              background: 'linear-gradient(135deg, #059669, #047857)',
              color: '#ffffff',
              border: 'none',
              borderRadius: 12,
              fontWeight: 700,
              cursor: saving ? 'not-allowed' : 'pointer',
              opacity: saving ? 0.65 : 1,
            }}
          >
            {saving ? 'Submitting...' : 'Submit Update'}
          </button>
        </div>
      </div>
    </div>
  )
}

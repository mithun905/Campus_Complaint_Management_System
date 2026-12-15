import { useEffect, useState } from 'react'
import { complaintApi } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function StudentProfile() {
  const { user } = useAuth()

  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editCategory, setEditCategory] = useState('Electrical')
  const [editDescription, setEditDescription] = useState('')
  const [editPhoto, setEditPhoto] = useState(null)
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    loadComplaints()
  }, [])

  async function loadComplaints() {
    try {
      setLoading(true)
      const data = await complaintApi.getStudentComplaints()
      setComplaints(data)
      if (editingId) {
        const target = data.find(item => item.id === editingId)
        if (!target || target.status !== 'NOT_STARTED') {
          setEditingId(null)
          setEditPhoto(null)
        }
      }
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function startEdit(c) {
    if (c.status !== 'NOT_STARTED') return
    setEditingId(c.id)
    setEditCategory(c.category || 'Electrical')
    setEditDescription(c.description || '')
    setEditPhoto(null)
    setError('')
  }

  function cancelEdit() {
    setEditingId(null)
    setEditDescription('')
    setEditPhoto(null)
  }

  async function handleSaveEdit(c) {
    if (c.status !== 'NOT_STARTED') {
      setEditingId(null)
      setEditPhoto(null)
      setError('This complaint is already being processed and can no longer be edited.')
      return
    }
    if (!editDescription.trim()) {
      setError('Description cannot be empty')
      return
    }
    if (editPhoto && editPhoto.size > 5 * 1024 * 1024) {
      setError('Image must be below 5MB')
      return
    }

    const formData = new FormData()
    formData.append('category', editCategory)
    formData.append('description', editDescription.trim())
    if (editPhoto) {
      formData.append('photo', editPhoto)
    }

    try {
      setBusyId(c.id)
      const updated = await complaintApi.updateComplaint(c.id, formData)
      setComplaints(prev => prev.map(item => (item.id === c.id ? updated : item)))
      setEditingId(null)
      setEditPhoto(null)
      setError('')
    } catch (err) {
      setError(err.message || 'Failed to update complaint')
      loadComplaints()
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete(c) {
    if (c.status !== 'NOT_STARTED') {
      setError('This complaint is already being processed and cannot be deleted.')
      return
    }
    if (!window.confirm('Are you sure you want to delete this complaint?')) return
    try {
      setBusyId(c.id)
      await complaintApi.deleteComplaint(c.id)
      setComplaints(prev => prev.filter(item => item.id !== c.id))
      setError('')
    } catch (err) {
      setError(err.message || 'Failed to delete complaint')
      loadComplaints()
    } finally {
      setBusyId(null)
    }
  }

  const statusColor = {
    NOT_STARTED: '#dc2626',
    IN_PROGRESS: '#ea580c',
    COMPLETED: '#16a34a'
  }

  return (
    <div className="sp-page">
      <style>{`
        @keyframes spAurora {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes spOrbOne {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(36px, -26px) scale(1.07); }
        }
        @keyframes spOrbTwo {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-32px, 24px) scale(1.05); }
        }
        @keyframes spFadeUp {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .sp-page {
          position: relative;
          overflow-x: hidden;
          min-height: calc(100vh - 60px);
          padding: 36px 20px 64px;
          background: linear-gradient(-45deg, #e0f2fe, #eef2ff, #f5f3ff, #ecfeff, #f8fafc);
          background-size: 320% 320%;
          animation: spAurora 16s ease infinite;
        }
        .sp-grid {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(rgba(37, 99, 235, 0.12) 1px, transparent 1px);
          background-size: 26px 26px;
          mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.7), transparent 95%);
          -webkit-mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.7), transparent 95%);
          pointer-events: none;
        }
        .sp-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(75px);
          pointer-events: none;
          opacity: 0.65;
        }
        .sp-orb-1 {
          width: 380px;
          height: 380px;
          top: -80px;
          right: -80px;
          background: radial-gradient(circle, rgba(59, 130, 246, 0.4), rgba(147, 197, 253, 0));
          animation: spOrbOne 15s ease-in-out infinite;
        }
        .sp-orb-2 {
          width: 420px;
          height: 420px;
          bottom: -100px;
          left: -90px;
          background: radial-gradient(circle, rgba(99, 102, 241, 0.35), rgba(196, 181, 253, 0));
          animation: spOrbTwo 18s ease-in-out infinite;
        }
        .sp-container {
          position: relative;
          z-index: 1;
          max-width: 960px;
          margin: 0 auto;
        }
        .sp-glass-card {
          background: rgba(255, 255, 255, 0.86);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border-radius: 18px;
          padding: 24px;
          border: 1px solid rgba(255, 255, 255, 0.92);
          box-shadow: 0 18px 40px -12px rgba(15, 23, 42, 0.1), 0 0 0 1px rgba(226, 232, 240, 0.7);
          animation: spFadeUp 0.48s cubic-bezier(0.16, 1, 0.3, 1) both;
          transition: transform 0.22s ease, box-shadow 0.22s ease;
        }
        .sp-complaint-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 24px 48px -12px rgba(15, 23, 42, 0.14), 0 0 0 1px rgba(191, 219, 254, 0.9);
        }
        .sp-btn {
          transition: transform 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease;
        }
        .sp-btn:hover:not(:disabled) {
          transform: translateY(-1px);
        }
        .sp-input {
          width: 100%;
          padding: 10px 12px;
          border-radius: 10px;
          border: 1px solid #cbd5e1;
          background: rgba(248, 250, 252, 0.9);
          box-sizing: border-box;
          font-family: inherit;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .sp-input:focus {
          outline: none;
          border-color: #2563eb;
          background: #ffffff;
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.15);
        }
      `}</style>

      <div className="sp-grid" />
      <div className="sp-orb sp-orb-1" />
      <div className="sp-orb sp-orb-2" />

      <div className="sp-container">
        <div style={{ marginBottom: 18 }}>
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
            Student Portal
          </span>
          <h1 style={{ margin: 0, color: '#0f172a', fontSize: '1.95rem', fontWeight: 800 }}>
            My Profile
          </h1>
        </div>

        <div className="sp-glass-card">
          <h2 style={{ marginTop: 0, color: '#0f172a' }}>Student Details</h2>
          <p><b>Name:</b> {user?.name}</p>
          <p><b>Email:</b> {user?.email}</p>
          <p><b>Roll Number:</b> {user?.rollNumber}</p>
          <p style={{ marginBottom: 0 }}><b>Role:</b> {user?.role}</p>
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          marginTop: 32
        }}>
          <div>
            <h2 style={{ margin: '0 0 4px', color: '#0f172a' }}>My Complaint History</h2>
            <p style={{ margin: 0, color: '#475569' }}>
              Complaints and photos can be edited or deleted only while status is Not Started.
            </p>
          </div>

          <button
            className="sp-btn"
            onClick={loadComplaints}
            style={{
              padding: '10px 18px',
              background: 'rgba(255, 255, 255, 0.9)',
              backdropFilter: 'blur(8px)',
              color: '#1d4ed8',
              border: '1px solid rgba(191, 219, 254, 0.95)',
              borderRadius: 12,
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 6px 16px rgba(15, 23, 42, 0.06)'
            }}
          >
            Refresh
          </button>
        </div>

        {loading && <p style={{ marginTop: 16, color: '#334155' }}>Loading complaints...</p>}
        {error && (
          <div style={{
            marginTop: 16,
            padding: '12px 16px',
            borderRadius: 12,
            background: '#fee2e2',
            border: '1px solid #fca5a5',
            color: '#991b1b',
            fontWeight: 500
          }}>
            {error}
          </div>
        )}

        {!loading && !error && complaints.length === 0 && (
          <div className="sp-glass-card" style={{ marginTop: 20, textAlign: 'center', color: '#64748b' }}>
            You haven't submitted any complaints yet.
          </div>
        )}

        {complaints.map((c, idx) => {
          const canModify = c.status === 'NOT_STARTED'
          const isEditing = editingId === c.id && canModify

          return (
            <div
              key={c.id}
              className="sp-glass-card sp-complaint-card"
              style={{
                marginTop: 20,
                animationDelay: `${Math.min(idx * 0.06, 0.35)}s`
              }}
            >
              {isEditing ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <h3 style={{ margin: 0, color: '#0f172a' }}>Edit Complaint</h3>
                  <div>
                    <label style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>Category</label>
                    <select
                      className="sp-input"
                      value={editCategory}
                      onChange={e => setEditCategory(e.target.value)}
                    >
                      <option>Electrical</option>
                      <option>Carpenter</option>
                      <option>Plumber</option>
                      <option>Others</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>Description</label>
                    <textarea
                      className="sp-input"
                      rows={4}
                      value={editDescription}
                      onChange={e => setEditDescription(e.target.value)}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                      Replace / Upload Photo (Optional, max 5MB)
                    </label>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={e => setEditPhoto(e.target.files[0] || null)}
                      style={{
                        width: '100%',
                        padding: 12,
                        borderRadius: 10,
                        border: '1.5px dashed #94a3b8',
                        background: 'rgba(248, 250, 252, 0.85)',
                        boxSizing: 'border-box'
                      }}
                    />
                    {editPhoto ? (
                      <div style={{ marginTop: 10 }}>
                        <p style={{ margin: '0 0 6px', fontSize: '0.85rem', color: '#475569' }}>
                          New photo preview:
                        </p>
                        <img
                          src={URL.createObjectURL(editPhoto)}
                          alt="New preview"
                          style={{ maxWidth: 220, maxHeight: 170, objectFit: 'contain', borderRadius: 8 }}
                        />
                      </div>
                    ) : c.photo ? (
                      <div style={{ marginTop: 10 }}>
                        <p style={{ margin: '0 0 6px', fontSize: '0.85rem', color: '#475569' }}>
                          Current photo (kept if no new file is selected):
                        </p>
                        <img
                          src={c.photo}
                          alt="Current"
                          style={{ maxWidth: 220, maxHeight: 170, objectFit: 'contain', borderRadius: 8 }}
                        />
                      </div>
                    ) : null}
                  </div>

                  <div style={{ display: 'flex', gap: 10 }}>
                    <button
                      className="sp-btn"
                      onClick={() => handleSaveEdit(c)}
                      disabled={busyId === c.id}
                      style={{
                        padding: '10px 20px',
                        background: 'linear-gradient(135deg, #2563eb, #4f46e5)',
                        color: '#fff',
                        border: 'none',
                        borderRadius: 10,
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      {busyId === c.id ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button
                      className="sp-btn"
                      onClick={cancelEdit}
                      disabled={busyId === c.id}
                      style={{
                        padding: '10px 20px',
                        background: '#f1f5f9',
                        color: '#334155',
                        border: 'none',
                        borderRadius: 10,
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    flexWrap: 'wrap',
                    gap: 12
                  }}>
                    <div>
                      <h3 style={{ margin: '0 0 8px', color: '#0f172a' }}>{c.category}</h3>
                      <p style={{ margin: '0 0 12px', color: '#334155' }}>{c.description}</p>
                    </div>

                    {canModify ? (
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          className="sp-btn"
                          onClick={() => startEdit(c)}
                          disabled={busyId === c.id}
                          style={{
                            padding: '7px 14px',
                            background: '#eff6ff',
                            color: '#1d4ed8',
                            border: '1px solid #bfdbfe',
                            borderRadius: 9,
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                        >
                          Edit
                        </button>
                        <button
                          className="sp-btn"
                          onClick={() => handleDelete(c)}
                          disabled={busyId === c.id}
                          style={{
                            padding: '7px 14px',
                            background: '#fef2f2',
                            color: '#dc2626',
                            border: '1px solid #fecaca',
                            borderRadius: 9,
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                        >
                          {busyId === c.id ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    ) : (
                      <span style={{
                        padding: '5px 12px',
                        borderRadius: 999,
                        background: '#f1f5f9',
                        color: '#64748b',
                        fontSize: '0.8rem',
                        fontWeight: 600
                      }}>
                        Locked ({c.status?.replace('_', ' ')})
                      </span>
                    )}
                  </div>

                  <p style={{ margin: '6px 0' }}>
                    <b>Status: </b>
                    <span style={{
                      color: statusColor[c.status] || '#333',
                      fontWeight: 'bold'
                    }}>
                      {c.status?.replace('_', ' ')}
                    </span>
                  </p>

                  <p style={{ margin: '6px 0' }}>
                    <b>Submitted:</b>{' '}
                    {c.createdAt
                      ? new Date(c.createdAt).toLocaleString()
                      : 'Unavailable'}
                  </p>

                  {c.updatedAt && c.updatedAt !== c.createdAt && (
                    <p style={{ margin: '6px 0', color: '#475569' }}>
                      <b>Last Updated:</b>{' '}
                      {new Date(c.updatedAt).toLocaleString()}
                    </p>
                  )}

                  {c.photo && (
                    <div style={{ marginTop: 12 }}>
                      <p style={{ margin: '0 0 6px' }}><b>Complaint Photo:</b></p>
                      <img src={c.photo} alt="Complaint"
                        style={{ maxWidth: 250, maxHeight: 200, objectFit: 'contain', borderRadius: 8 }} />
                    </div>
                  )}

                  {c.adminDescription && (
                    <div style={{
                      marginTop: 14,
                      padding: 14,
                      borderRadius: 12,
                      background: 'rgba(248, 250, 252, 0.85)',
                      border: '1px solid #e2e8f0'
                    }}>
                      <h4 style={{ margin: '0 0 6px' }}>Admin Update</h4>
                      <p style={{ margin: 0 }}>{c.adminDescription}</p>
                    </div>
                  )}

                  {c.proofPhoto && (
                    <div style={{ marginTop: 12 }}>
                      <p style={{ margin: '0 0 6px' }}><b>Completion Proof:</b></p>
                      <img src={c.proofPhoto} alt="Completion proof"
                        style={{ maxWidth: 250, maxHeight: 200, objectFit: 'contain', borderRadius: 8 }} />
                    </div>
                  )}
                </>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { complaintApi } from '../services/api'

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState('')
  const [filterStatus, setFilterStatus] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')

  async function loadComplaints() {
    try {
      setLoading(true)
      const data = await complaintApi.getAll()
      setComplaints(data)
      setError('')
    } catch (err) {
      setError(err.message || 'Unable to load complaints')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadComplaints()
    const onFocus = () => loadComplaints()
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [])

  async function updateComplaint(id, status, description, photo) {
    try {
      setSaving(id)

      const formData = new FormData()
      formData.append('status', status)
      formData.append('adminDescription', description)

      if (photo) formData.append('proofPhoto', photo)

      await complaintApi.updateStatus(id, formData)
      await loadComplaints()
      alert('Complaint updated successfully!')
    } catch (err) {
      alert(err.message || 'Failed to update complaint')
    } finally {
      setSaving('')
    }
  }

  const counts = {
    total: complaints.length,
    pending: complaints.filter(c => c.status === 'NOT_STARTED').length,
    progress: complaints.filter(c => c.status === 'IN_PROGRESS').length,
    completed: complaints.filter(c => c.status === 'COMPLETED').length
  }

  const colors = {
    NOT_STARTED: '#dc2626',
    IN_PROGRESS: '#ea580c',
    COMPLETED: '#16a34a'
  }

  const filteredComplaints = complaints.filter(c => {
    const matchesStatus = filterStatus === 'ALL' || c.status === filterStatus
    const q = searchQuery.trim().toLowerCase()
    const matchesQuery =
      !q ||
      c.category?.toLowerCase().includes(q) ||
      c.description?.toLowerCase().includes(q) ||
      c.studentName?.toLowerCase().includes(q) ||
      c.rollNumber?.toLowerCase().includes(q)
    return matchesStatus && matchesQuery
  })

  return (
    <div className="ac-page">
      <style>{`
        @keyframes acAurora {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes acOrbOne {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(38px, -26px) scale(1.07); }
        }
        @keyframes acOrbTwo {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-34px, 26px) scale(1.06); }
        }
        @keyframes acFadeUp {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .ac-page {
          position: relative;
          overflow-x: hidden;
          min-height: calc(100vh - 60px);
          padding: 36px 20px 64px;
          background: linear-gradient(-45deg, #e0f2fe, #eef2ff, #f5f3ff, #ecfeff, #f8fafc);
          background-size: 320% 320%;
          animation: acAurora 16s ease infinite;
        }
        .ac-grid {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(rgba(37, 99, 235, 0.12) 1px, transparent 1px);
          background-size: 26px 26px;
          mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.7), transparent 95%);
          -webkit-mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.7), transparent 95%);
          pointer-events: none;
        }
        .ac-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(75px);
          pointer-events: none;
          opacity: 0.65;
        }
        .ac-orb-1 {
          width: 400px;
          height: 400px;
          top: -90px;
          left: -80px;
          background: radial-gradient(circle, rgba(59, 130, 246, 0.4), rgba(147, 197, 253, 0));
          animation: acOrbOne 15s ease-in-out infinite;
        }
        .ac-orb-2 {
          width: 420px;
          height: 420px;
          bottom: -110px;
          right: -90px;
          background: radial-gradient(circle, rgba(99, 102, 241, 0.35), rgba(196, 181, 253, 0));
          animation: acOrbTwo 18s ease-in-out infinite;
        }
        .ac-container {
          position: relative;
          z-index: 1;
          max-width: 1100px;
          margin: 0 auto;
        }
        .ac-glass {
          background: rgba(255, 255, 255, 0.86);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border-radius: 18px;
          border: 1px solid rgba(255, 255, 255, 0.92);
          box-shadow: 0 18px 40px -12px rgba(15, 23, 42, 0.1), 0 0 0 1px rgba(226, 232, 240, 0.7);
          animation: acFadeUp 0.48s cubic-bezier(0.16, 1, 0.3, 1) both;
          transition: transform 0.22s ease, box-shadow 0.22s ease;
        }
        .ac-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 24px 48px -12px rgba(15, 23, 42, 0.14), 0 0 0 1px rgba(191, 219, 254, 0.9);
        }
        .ac-filter-bar {
          display: flex;
          gap: 12px;
          align-items: center;
          flex-wrap: wrap;
        }
        .ac-input {
          width: 100%;
          padding: 11px 14px;
          border-radius: 12px;
          border: 1px solid #cbd5e1;
          background: rgba(248, 250, 252, 0.9);
          font-family: inherit;
          font-size: 0.95rem;
          color: #0f172a;
          box-sizing: border-box;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .ac-input:focus {
          outline: none;
          border-color: #2563eb;
          background: #ffffff;
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.15);
        }
        .ac-search-input {
          flex: 1 1 280px;
          width: auto;
        }
        .ac-filter-select {
          flex: 0 0 210px;
          width: auto;
          font-weight: 600;
          cursor: pointer;
        }
        .ac-btn {
          position: relative;
          overflow: hidden;
          padding: 11px 22px;
          background: linear-gradient(135deg, #2563eb, #4f46e5);
          color: #ffffff;
          border: none;
          border-radius: 12px;
          font-weight: 600;
          font-size: 0.92rem;
          cursor: pointer;
          box-shadow: 0 8px 20px -4px rgba(37, 99, 235, 0.42);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .ac-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 14px 26px -6px rgba(37, 99, 235, 0.58);
        }
        .ac-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }
        .ac-refresh-btn {
          padding: 10px 18px;
          background: rgba(255, 255, 255, 0.9);
          backdrop-filter: blur(8px);
          color: #1d4ed8;
          border: 1px solid rgba(191, 219, 254, 0.95);
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          box-shadow: 0 6px 16px rgba(15, 23, 42, 0.06);
          transition: transform 0.18s ease, box-shadow 0.18s ease;
        }
        .ac-refresh-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 24px rgba(29, 78, 216, 0.16);
        }
      `}</style>

      <div className="ac-grid" />
      <div className="ac-orb ac-orb-1" />
      <div className="ac-orb ac-orb-2" />

      <div className="ac-container">
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
          marginBottom: 22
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
              color: '#1d4ed8',
              background: 'rgba(255, 255, 255, 0.85)',
              border: '1px solid rgba(191, 219, 254, 0.9)',
              borderRadius: 999
            }}>
              Ticket Management
            </span>
            <h1 style={{ margin: '0 0 4px', color: '#0f172a', fontSize: '1.95rem', fontWeight: 800 }}>
              All Complaints
            </h1>
            <p style={{ margin: 0, color: '#475569' }}>
              Filter, search, and update student maintenance complaints.
            </p>
          </div>

          <button className="ac-refresh-btn" onClick={loadComplaints}>
            Refresh Complaints
          </button>
        </div>

        <div className="ac-glass ac-filter-bar" style={{ padding: 16, marginBottom: 12 }}>
          <input
            type="text"
            className="ac-input ac-search-input"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by student name, roll number, category, or description..."
          />
          <select
            className="ac-input ac-filter-select"
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="ALL">All ({counts.total})</option>
            <option value="NOT_STARTED">Not Started ({counts.pending})</option>
            <option value="IN_PROGRESS">In Progress ({counts.progress})</option>
            <option value="COMPLETED">Completed ({counts.completed})</option>
          </select>
        </div>

        {loading && <p style={{ color: '#334155', marginTop: 16 }}>Loading complaints...</p>}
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

        {!loading && !error && filteredComplaints.length === 0 && (
          <div className="ac-glass" style={{ padding: 28, marginTop: 20, textAlign: 'center', color: '#64748b' }}>
            No matching complaints found.
          </div>
        )}

        {filteredComplaints.map((c, idx) => (
          <ComplaintCard
            key={c.id}
            complaint={c}
            index={idx}
            colors={colors}
            saving={saving === c.id}
            onUpdate={updateComplaint}
          />
        ))}
      </div>
    </div>
  )
}

function ComplaintCard({ complaint: c, index, colors, saving, onUpdate }) {
  const [status, setStatus] = useState(c.status || 'NOT_STARTED')
  const [description, setDescription] = useState(c.adminDescription || '')
  const [photo, setPhoto] = useState(null)

  useEffect(() => {
    setStatus(c.status || 'NOT_STARTED')
    setDescription(c.adminDescription || '')
    setPhoto(null)
  }, [c])

  return (
    <div
      className="ac-glass ac-card"
      style={{
        padding: 26,
        marginTop: 20,
        animationDelay: `${Math.min(index * 0.06, 0.35)}s`
      }}
    >
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 10,
        marginBottom: 12
      }}>
        <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.22rem' }}>{c.category} Complaint</h3>
        <span style={{
          padding: '5px 13px',
          borderRadius: 999,
          background: 'rgba(248, 250, 252, 0.9)',
          border: '1px solid #e2e8f0',
          color: colors[c.status] || '#333',
          fontSize: '0.82rem',
          fontWeight: 700
        }}>
          {c.status?.replace('_', ' ')}
        </span>
      </div>

      <p style={{ margin: '6px 0' }}><b>Student:</b> {c.studentName} ({c.rollNumber})</p>
      <p style={{ margin: '10px 0', color: '#1e293b' }}><b>Description:</b> {c.description}</p>
      <p style={{ margin: '6px 0' }}>
        <b>Submitted:</b> {c.createdAt ? new Date(c.createdAt).toLocaleString() : 'Unavailable'}
      </p>
      {c.updatedAt && c.updatedAt !== c.createdAt && (
        <p style={{ margin: '6px 0', color: '#475569' }}>
          <b>Last Updated:</b> {new Date(c.updatedAt).toLocaleString()}
        </p>
      )}

      {c.photo && (
        <div style={{ marginTop: 12 }}>
          <p style={{ margin: '0 0 6px' }}><b>Complaint Photo:</b></p>
          <img
            src={c.photo}
            alt="Complaint"
            style={{ maxWidth: 250, maxHeight: 200, objectFit: 'contain', borderRadius: 10, border: '1px solid #e2e8f0' }}
          />
        </div>
      )}

      <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '20px 0' }} />

      <h4 style={{ margin: '0 0 12px', color: '#0f172a' }}>Update Complaint</h4>

      <label style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>Status</label>
      <select
        className="ac-input"
        value={status}
        onChange={e => setStatus(e.target.value)}
        style={{ marginBottom: 16 }}
      >
        <option value="NOT_STARTED">Not Started</option>
        <option value="IN_PROGRESS">In Progress / Assigned</option>
        <option value="COMPLETED">Completed</option>
      </select>

      <label style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>Admin Work Description</label>
      <textarea
        className="ac-input"
        value={description}
        onChange={e => setDescription(e.target.value)}
        rows="3"
        placeholder="Describe the work done or current progress..."
        style={{ marginBottom: 16, resize: 'vertical' }}
      />

      <label style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
        Completion Proof Photo (Optional, max 5MB)
      </label>
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={e => setPhoto(e.target.files[0] || null)}
        style={{
          display: 'block',
          width: '100%',
          padding: 12,
          marginBottom: 16,
          borderRadius: 12,
          border: '1.5px dashed #94a3b8',
          background: 'rgba(248, 250, 252, 0.85)',
          boxSizing: 'border-box'
        }}
      />

      {c.proofPhoto && (
        <div style={{ marginBottom: 16 }}>
          <p style={{ margin: '0 0 6px' }}><b>Uploaded Completion Proof:</b></p>
          <img
            src={c.proofPhoto}
            alt="Completion proof"
            style={{ maxWidth: 250, maxHeight: 200, objectFit: 'contain', borderRadius: 10, border: '1px solid #e2e8f0' }}
          />
        </div>
      )}

      <button
        className="ac-btn"
        disabled={saving}
        onClick={() => {
          if (photo && photo.size > 5 * 1024 * 1024) {
            alert('Image must be below 5MB')
            return
          }

          if (status === 'COMPLETED' &&
              !description.trim() && !photo && !c.proofPhoto) {
            alert('Add a completion description or proof photo')
            return
          }

          onUpdate(c.id, status, description, photo)
        }}
      >
        {saving ? 'Updating...' : 'Save Update'}
      </button>
    </div>
  )
}

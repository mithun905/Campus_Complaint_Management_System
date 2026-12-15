import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { complaintApi, workerApi } from '../services/api'
import ComplaintUpdateModal from '../components/ComplaintUpdateModal'

const ROWS = [
  { key: 'NOT_STARTED', label: 'Not Started', color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
  { key: 'IN_PROGRESS', label: 'In Progress', color: '#ea580c', bg: '#fff7ed', border: '#fed7aa' },
  { key: 'COMPLETED', label: 'Completed', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
]

export default function AdminCategoryBoard() {
  const { category } = useParams()
  const navigate = useNavigate()

  const [complaints, setComplaints] = useState([])
  const [workers, setWorkers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [saving, setSaving] = useState(false)
  const [assigning, setAssigning] = useState(false)

  async function loadData() {
    try {
      setLoading(true)
      const [allComplaints, allWorkers] = await Promise.all([
        complaintApi.getAll(),
        workerApi.list(),
      ])
      const filtered = (Array.isArray(allComplaints) ? allComplaints : []).filter(
        c => c.category?.toLowerCase() === category?.toLowerCase()
      )
      setComplaints(filtered)
      setWorkers(Array.isArray(allWorkers) ? allWorkers : [])
      setSelected(prev => (prev ? filtered.find(item => item.id === prev.id) || null : null))
      setError('')
    } catch (err) {
      setError(err.message || 'Unable to load complaints')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [category])

  async function handleUpdate(id, status, description, photo) {
    try {
      setSaving(true)
      const formData = new FormData()
      formData.append('status', status)
      formData.append('adminDescription', description)
      if (photo) formData.append('proofPhoto', photo)

      await complaintApi.updateStatus(id, formData)
      await loadData()
      setSelected(null)
      alert('Complaint updated successfully!')
    } catch (err) {
      alert(err.message || 'Failed to update complaint')
    } finally {
      setSaving(false)
    }
  }

  async function handleAssignWorker(complaintId, workerId) {
    try {
      setAssigning(true)
      await complaintApi.assignWorker(complaintId, workerId)
      await loadData()
    } catch (err) {
      alert(err.message || 'Failed to assign worker')
    } finally {
      setAssigning(false)
    }
  }

  return (
    <div className="acb-page">
      <style>{`
        .shell.admin .content {
          max-width: 100% !important;
          width: 100% !important;
          padding: 0 !important;
          margin: 0 !important;
        }
        .acb-page {
          min-height: calc(100vh - 60px);
          padding: 32px 28px 64px;
          background: linear-gradient(-45deg, #e0f2fe, #eef2ff, #f5f3ff, #ecfeff, #f8fafc);
        }
        .acb-container {
          max-width: 1320px;
          margin: 0 auto;
        }
        .acb-glass {
          background: rgba(255, 255, 255, 0.88);
          backdrop-filter: blur(18px);
          border-radius: 18px;
          border: 1px solid rgba(255, 255, 255, 0.92);
          box-shadow: 0 18px 40px -12px rgba(15, 23, 42, 0.1), 0 0 0 1px rgba(226, 232, 240, 0.7);
        }
        .acb-row-section {
          padding: 20px 22px;
          margin-bottom: 22px;
        }
        .acb-hscroll {
          display: flex;
          gap: 16px;
          overflow-x: auto;
          padding-bottom: 12px;
          scroll-behavior: smooth;
        }
        .acb-hscroll::-webkit-scrollbar {
          height: 8px;
        }
        .acb-hscroll::-webkit-scrollbar-track {
          background: #e2e8f0;
          border-radius: 999px;
        }
        .acb-hscroll::-webkit-scrollbar-thumb {
          background: #94a3b8;
          border-radius: 999px;
        }
        .acb-ticket-card {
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
        .acb-ticket-card:hover {
          transform: translateY(-3px);
          border-color: #93c5fd;
          box-shadow: 0 12px 24px -8px rgba(37, 99, 235, 0.22);
        }
        .acb-btn-back {
          padding: 9px 16px;
          background: rgba(255, 255, 255, 0.92);
          color: #1d4ed8;
          border: 1px solid #bfdbfe;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
        }
      `}</style>

      <div className="acb-container">
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 14,
          marginBottom: 24,
        }}>
          <div>
            <button type="button" className="acb-btn-back" onClick={() => navigate('/admin')}>
              ← Back to Dashboard
            </button>
            <h1 style={{ margin: '12px 0 4px', color: '#0f172a', fontSize: '1.9rem', fontWeight: 800 }}>
              {category} Works
            </h1>
            <p style={{ margin: 0, color: '#475569' }}>
              Scroll horizontally inside each row and click any card to update or assign/reassign a worker.
            </p>
          </div>
          <button type="button" className="acb-btn-back" onClick={loadData}>
            Refresh
          </button>
        </div>

        {loading && <p style={{ color: '#334155' }}>Loading {category} complaints...</p>}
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

        {!loading && !error && ROWS.map(row => {
          const items = complaints.filter(c => c.status === row.key)
          return (
            <section key={row.key} className="acb-glass acb-row-section">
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
                  No {row.label.toLowerCase()} complaints in {category}.
                </div>
              ) : (
                <div className="acb-hscroll">
                  {items.map(c => (
                    <div
                      key={c.id}
                      className="acb-ticket-card"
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
                          margin: '0 0 10px',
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

                        <div style={{ marginBottom: 10 }}>
                          {c.assignedWorkerName ? (
                            <span style={{
                              display: 'inline-block',
                              padding: '3px 9px',
                              borderRadius: 999,
                              fontSize: '0.76rem',
                              fontWeight: 700,
                              background: '#eff6ff',
                              color: '#1d4ed8',
                              border: '1px solid #bfdbfe',
                            }}>
                              Worker: {c.assignedWorkerName}
                            </span>
                          ) : (
                            <span style={{
                              display: 'inline-block',
                              padding: '3px 9px',
                              borderRadius: 999,
                              fontSize: '0.76rem',
                              fontWeight: 600,
                              background: '#f8fafc',
                              color: '#64748b',
                              border: '1px solid #e2e8f0',
                            }}>
                              Unassigned
                            </span>
                          )}
                        </div>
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
                        <span>
                          {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : ''}
                        </span>
                        <span style={{ color: '#2563eb', fontWeight: 700 }}>
                          Edit / Assign →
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
        <ComplaintUpdateModal
          complaint={selected}
          workers={workers}
          saving={saving}
          assigning={assigning}
          onClose={() => setSelected(null)}
          onUpdate={handleUpdate}
          onAssignWorker={handleAssignWorker}
        />
      )}
    </div>
  )
}

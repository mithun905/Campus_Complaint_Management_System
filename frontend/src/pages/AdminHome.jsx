import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { complaintApi } from '../services/api'

const CATEGORIES = ['Electrical', 'Carpenter', 'Plumber', 'Others']

export default function AdminHome() {
  const navigate = useNavigate()
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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

  const counts = {
    total: complaints.length,
    pending: complaints.filter(c => c.status === 'NOT_STARTED').length,
    progress: complaints.filter(c => c.status === 'IN_PROGRESS').length,
    completed: complaints.filter(c => c.status === 'COMPLETED').length
  }

  const categoryBreakdown = CATEGORIES.map(cat => {
    const items = complaints.filter(c => c.category === cat)
    return {
      category: cat,
      total: items.length,
      pending: items.filter(c => c.status === 'NOT_STARTED').length,
      progress: items.filter(c => c.status === 'IN_PROGRESS').length,
      completed: items.filter(c => c.status === 'COMPLETED').length
    }
  })

  return (
    <div className="ah-page">
      <style>{`
        @keyframes ahAurora {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes ahOrbOne {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(38px, -26px) scale(1.07); }
        }
        @keyframes ahOrbTwo {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-34px, 26px) scale(1.06); }
        }
        @keyframes ahFadeUp {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .shell.admin .content {
          max-width: 100% !important;
          width: 100% !important;
          padding: 0 !important;
          margin: 0 !important;
          height: auto !important;
          overflow: visible !important;
        }
        .ah-page {
          position: relative;
          overflow-x: hidden;
          min-height: calc(100vh - 60px);
          padding: 32px 28px 64px;
          background: linear-gradient(-45deg, #e0f2fe, #eef2ff, #f5f3ff, #ecfeff, #f8fafc);
          background-size: 320% 320%;
          animation: ahAurora 16s ease infinite;
        }
        .ah-grid {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(rgba(37, 99, 235, 0.12) 1px, transparent 1px);
          background-size: 26px 26px;
          mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.7), transparent 95%);
          -webkit-mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.7), transparent 95%);
          pointer-events: none;
        }
        .ah-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(75px);
          pointer-events: none;
          opacity: 0.65;
        }
        .ah-orb-1 {
          width: 400px;
          height: 400px;
          top: -90px;
          left: -80px;
          background: radial-gradient(circle, rgba(59, 130, 246, 0.4), rgba(147, 197, 253, 0));
          animation: ahOrbOne 15s ease-in-out infinite;
        }
        .ah-orb-2 {
          width: 420px;
          height: 420px;
          bottom: -110px;
          right: -90px;
          background: radial-gradient(circle, rgba(99, 102, 241, 0.35), rgba(196, 181, 253, 0));
          animation: ahOrbTwo 18s ease-in-out infinite;
        }
        .ah-layout {
          position: relative;
          z-index: 1;
          max-width: 1380px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 265px minmax(0, 1fr);
          gap: 28px;
          align-items: start;
        }
        @media (max-width: 920px) {
          .ah-layout {
            grid-template-columns: 1fr;
          }
        }
        .ah-sidebar {
          padding: 22px 18px;
          position: sticky;
          top: 24px;
        }
        .ah-side-title {
          margin: 0 0 18px;
          font-size: 1.15rem;
          font-weight: 800;
          color: #0f172a;
          padding-bottom: 12px;
          border-bottom: 1px solid #e2e8f0;
        }
        .ah-side-section {
          margin: 14px 0 8px;
          font-size: 0.76rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #64748b;
          padding-left: 8px;
        }
        .ah-side-list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .ah-side-item {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 12px;
          border-radius: 12px;
          border: 1px solid transparent;
          background: rgba(248, 250, 252, 0.75);
          color: #1e293b;
          font-family: inherit;
          font-size: 0.94rem;
          font-weight: 600;
          cursor: pointer;
          text-align: left;
          transition: all 0.18s ease;
        }
        .ah-side-item:hover {
          background: #ffffff;
          border-color: #bfdbfe;
          color: #1d4ed8;
          transform: translateX(3px);
          box-shadow: 0 6px 16px rgba(37, 99, 235, 0.1);
        }
        .ah-side-count {
          padding: 2px 9px;
          border-radius: 999px;
          font-size: 0.78rem;
          font-weight: 700;
          background: #e2e8f0;
          color: #334155;
        }
        .ah-side-item:hover .ah-side-count {
          background: #dbeafe;
          color: #1d4ed8;
        }
        .ah-container {
          min-width: 0;
        }
        .ah-glass {
          background: rgba(255, 255, 255, 0.86);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border-radius: 18px;
          border: 1px solid rgba(255, 255, 255, 0.92);
          box-shadow: 0 18px 40px -12px rgba(15, 23, 42, 0.1), 0 0 0 1px rgba(226, 232, 240, 0.7);
          animation: ahFadeUp 0.48s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .ah-stat-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 16px;
          margin: 24px 0;
        }
        .ah-stat-card {
          padding: 20px 22px;
        }
        .ah-table-wrap {
          overflow-x: auto;
        }
        .ah-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          font-size: 0.95rem;
        }
        .ah-table th {
          padding: 14px 18px;
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: #475569;
          background: rgba(248, 250, 252, 0.85);
          border-bottom: 1px solid #e2e8f0;
        }
        .ah-table td {
          padding: 14px 18px;
          border-bottom: 1px solid #f1f5f9;
          color: #0f172a;
        }
        .ah-table tfoot td {
          padding: 14px 18px;
          font-weight: 800;
          background: rgba(248, 250, 252, 0.92);
          border-top: 2px solid #e2e8f0;
          color: #0f172a;
        }
        .ah-badge {
          display: inline-block;
          min-width: 30px;
          padding: 4px 12px;
          border-radius: 999px;
          font-weight: 700;
          font-size: 0.85rem;
          text-align: center;
        }
        .ah-btn {
          padding: 10px 18px;
          background: linear-gradient(135deg, #2563eb, #4f46e5);
          color: #ffffff;
          border: none;
          border-radius: 12px;
          font-weight: 600;
          font-size: 0.9rem;
          cursor: pointer;
          box-shadow: 0 8px 20px -4px rgba(37, 99, 235, 0.42);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .ah-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 14px 26px -6px rgba(37, 99, 235, 0.58);
        }
        .ah-refresh-btn {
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
        .ah-refresh-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 24px rgba(29, 78, 216, 0.16);
        }
      `}</style>

      <div className="ah-grid" />
      <div className="ah-orb ah-orb-1" />
      <div className="ah-orb ah-orb-2" />

      <div className="ah-layout">
        {/* Left Sidebar: Works and Workers */}
        <aside className="ah-glass ah-sidebar">
          <h2 className="ah-side-title">Works and Workers</h2>

          <div className="ah-side-section">Works</div>
          <ul className="ah-side-list">
            {categoryBreakdown.map(item => (
              <li key={item.category}>
                <button
                  type="button"
                  className="ah-side-item"
                  onClick={() => navigate(`/admin/works/${item.category}`)}
                >
                  <span>{item.category}</span>
                  <span className="ah-side-count">{item.total}</span>
                </button>
              </li>
            ))}
          </ul>

          <div className="ah-side-section" style={{ marginTop: 22 }}>Workers</div>
          <ul className="ah-side-list">
            <li>
              <button
                type="button"
                className="ah-side-item"
                onClick={() => navigate('/admin/workers')}
              >
                <span>Workers</span>
                <span style={{ color: '#64748b', fontSize: '0.85rem' }}>→</span>
              </button>
            </li>
          </ul>
        </aside>

        {/* Right Main Dashboard Area */}
        <div className="ah-container">
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 16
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
                Operations Overview
              </span>
              <h1 style={{ margin: '0 0 4px', color: '#0f172a', fontSize: '1.95rem', fontWeight: 800 }}>
                Admin Dashboard
              </h1>
              <p style={{ margin: 0, color: '#475569' }}>
                Category-wise summary of campus maintenance tickets.
              </p>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button className="ah-refresh-btn" onClick={loadComplaints}>
                Refresh
              </button>
              <button className="ah-btn" onClick={() => navigate('/admin/complaints')}>
                Manage All Complaints →
              </button>
            </div>
          </div>

          <div className="ah-stat-grid">
            <div className="ah-glass ah-stat-card">
              <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#64748b' }}>Total Tickets</div>
              <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#0f172a', marginTop: 4 }}>
                {counts.total}
              </div>
            </div>

            <div className="ah-glass ah-stat-card">
              <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#64748b' }}>Not Started</div>
              <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#dc2626', marginTop: 4 }}>
                {counts.pending}
              </div>
            </div>

            <div className="ah-glass ah-stat-card">
              <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#64748b' }}>In Progress</div>
              <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#ea580c', marginTop: 4 }}>
                {counts.progress}
              </div>
            </div>

            <div className="ah-glass ah-stat-card">
              <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#64748b' }}>Completed</div>
              <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#16a34a', marginTop: 4 }}>
                {counts.completed}
              </div>
            </div>
          </div>

          {loading && <p style={{ color: '#334155', marginTop: 16 }}>Loading summary...</p>}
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

          <div className="ah-glass" style={{ padding: 24, marginTop: 8 }}>
            <h2 style={{ margin: '0 0 16px', fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
              Category-Wise Ticket Summary
            </h2>

            <div className="ah-table-wrap">
              <table className="ah-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th style={{ textAlign: 'center' }}>Total</th>
                    <th style={{ textAlign: 'center' }}>Not Started</th>
                    <th style={{ textAlign: 'center' }}>In Progress</th>
                    <th style={{ textAlign: 'center' }}>Completed</th>
                  </tr>
                </thead>
                <tbody>
                  {categoryBreakdown.map(row => (
                    <tr
                      key={row.category}
                      onClick={() => navigate(`/admin/works/${row.category}`)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td style={{ fontWeight: 700, color: '#1d4ed8' }}>{row.category}</td>
                      <td style={{ textAlign: 'center' }}>
                        <span className="ah-badge" style={{ background: '#f1f5f9', color: '#0f172a' }}>
                          {row.total}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span className="ah-badge" style={{ background: '#fef2f2', color: '#dc2626' }}>
                          {row.pending}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span className="ah-badge" style={{ background: '#fff7ed', color: '#ea580c' }}>
                          {row.progress}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span className="ah-badge" style={{ background: '#f0fdf4', color: '#16a34a' }}>
                          {row.completed}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td>All Categories</td>
                    <td style={{ textAlign: 'center' }}>{counts.total}</td>
                    <td style={{ textAlign: 'center', color: '#dc2626' }}>{counts.pending}</td>
                    <td style={{ textAlign: 'center', color: '#ea580c' }}>{counts.progress}</td>
                    <td style={{ textAlign: 'center', color: '#16a34a' }}>{counts.completed}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

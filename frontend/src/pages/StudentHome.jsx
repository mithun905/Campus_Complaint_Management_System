import { useState } from 'react'
import { complaintApi } from '../services/api'
import { useNavigate } from 'react-router-dom'

export default function StudentHome() {
  const navigate = useNavigate()

  const [category, setCategory] = useState('Electrical')
  const [description, setDescription] = useState('')
  const [photo, setPhoto] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setError('')

    if (!description.trim()) {
      setError('Please enter a complaint description')
      return
    }

    if (photo && photo.size > 5 * 1024 * 1024) {
      setError('Image must be below 5MB')
      return
    }

    const formData = new FormData()
    formData.append('category', category)
    formData.append('description', description.trim())

    if (photo) formData.append('photo', photo)

    try {
      setLoading(true)
      await complaintApi.create(formData)

      setMessage('Complaint submitted successfully!')
      setDescription('')
      setPhoto(null)
      e.target.reset()
      setCategory('Electrical')
    } catch (err) {
      setError(err.message || 'Failed to submit complaint')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="sh-page">
      <style>{`
        @keyframes shAurora {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes shOrbOne {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(38px, -28px) scale(1.08); }
        }
        @keyframes shOrbTwo {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-34px, 26px) scale(1.06); }
        }
        @keyframes shOrbThree {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(22px, 32px) scale(0.95); }
        }
        @keyframes shHeaderDrop {
          from { opacity: 0; transform: translateY(-16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shCardRise {
          from { opacity: 0; transform: translateY(22px) scale(0.985); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes shFieldIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shSuccessPop {
          0% { opacity: 0; transform: translateY(12px) scale(0.95); }
          70% { opacity: 1; transform: translateY(-2px) scale(1.01); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes shCheckSpin {
          0% { transform: scale(0) rotate(-45deg); }
          70% { transform: scale(1.2) rotate(6deg); }
          100% { transform: scale(1) rotate(0deg); }
        }
        @keyframes shShake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-6px); }
          75% { transform: translateX(6px); }
        }
        .sh-page {
          position: relative;
          overflow: hidden;
          min-height: calc(100vh - 60px);
          padding: 40px 20px 64px;
          background: linear-gradient(-45deg, #e0f2fe, #eef2ff, #f5f3ff, #ecfeff, #f8fafc);
          background-size: 320% 320%;
          animation: shAurora 16s ease infinite;
        }
        .sh-grid {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(rgba(37, 99, 235, 0.12) 1px, transparent 1px);
          background-size: 26px 26px;
          mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.7), transparent 92%);
          -webkit-mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.7), transparent 92%);
          pointer-events: none;
        }
        .sh-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(75px);
          pointer-events: none;
          opacity: 0.65;
        }
        .sh-orb-1 {
          width: 380px;
          height: 380px;
          top: -90px;
          left: -90px;
          background: radial-gradient(circle, rgba(59, 130, 246, 0.42), rgba(147, 197, 253, 0));
          animation: shOrbOne 14s ease-in-out infinite;
        }
        .sh-orb-2 {
          width: 420px;
          height: 420px;
          bottom: -110px;
          right: -100px;
          background: radial-gradient(circle, rgba(99, 102, 241, 0.36), rgba(196, 181, 253, 0));
          animation: shOrbTwo 17s ease-in-out infinite;
        }
        .sh-orb-3 {
          width: 280px;
          height: 280px;
          top: 42%;
          right: 12%;
          background: radial-gradient(circle, rgba(14, 165, 233, 0.28), rgba(186, 230, 253, 0));
          animation: shOrbThree 19s ease-in-out infinite;
        }
        .sh-container {
          position: relative;
          z-index: 1;
          max-width: 720px;
          margin: 0 auto;
        }
        .sh-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 16px;
          margin-bottom: 26px;
          animation: shHeaderDrop 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .sh-pill {
          display: inline-block;
          padding: 5px 13px;
          margin-bottom: 8px;
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #1d4ed8;
          background: rgba(255, 255, 255, 0.85);
          border: 1px solid rgba(191, 219, 254, 0.9);
          border-radius: 999px;
          box-shadow: 0 2px 8px rgba(37, 99, 235, 0.08);
        }
        .sh-title {
          margin: 0 0 4px;
          font-size: 1.95rem;
          font-weight: 800;
          color: #0f172a;
          letter-spacing: -0.02em;
        }
        .sh-sub {
          margin: 0;
          color: #475569;
          font-size: 0.95rem;
        }
        .sh-history-btn {
          padding: 11px 18px;
          background: rgba(255, 255, 255, 0.88);
          backdrop-filter: blur(8px);
          color: #1d4ed8;
          border: 1px solid rgba(191, 219, 254, 0.95);
          border-radius: 12px;
          font-weight: 600;
          font-size: 0.9rem;
          cursor: pointer;
          box-shadow: 0 6px 16px rgba(15, 23, 42, 0.06);
          transition: transform 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
        }
        .sh-history-btn:hover {
          background: #ffffff;
          transform: translateY(-2px);
          box-shadow: 0 10px 24px rgba(29, 78, 216, 0.16);
        }
        .sh-card {
          background: rgba(255, 255, 255, 0.86);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          padding: 34px;
          border-radius: 20px;
          border: 1px solid rgba(255, 255, 255, 0.9);
          box-shadow: 0 22px 48px -12px rgba(15, 23, 42, 0.12), 0 0 0 1px rgba(226, 232, 240, 0.7);
          display: flex;
          flex-direction: column;
          gap: 20px;
          animation: shCardRise 0.55s cubic-bezier(0.16, 1, 0.3, 1) 0.08s both;
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }
        .sh-card:hover {
          box-shadow: 0 28px 56px -12px rgba(15, 23, 42, 0.15), 0 0 0 1px rgba(191, 219, 254, 0.9);
        }
        .sh-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .sh-f1 { animation: shFieldIn 0.4s ease 0.16s both; }
        .sh-f2 { animation: shFieldIn 0.4s ease 0.24s both; }
        .sh-f3 { animation: shFieldIn 0.4s ease 0.32s both; }
        .sh-label {
          font-size: 0.92rem;
          font-weight: 600;
          color: #1e293b;
        }
        .sh-input {
          width: 100%;
          padding: 12px 14px;
          border-radius: 12px;
          border: 1px solid #cbd5e1;
          background: rgba(248, 250, 252, 0.85);
          font-size: 0.95rem;
          color: #0f172a;
          font-family: inherit;
          box-sizing: border-box;
          transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease, transform 0.15s ease;
        }
        .sh-input:focus {
          outline: none;
          border-color: #2563eb;
          background: #ffffff;
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.15);
          transform: translateY(-1px);
        }
        .sh-file {
          width: 100%;
          padding: 15px;
          border-radius: 12px;
          border: 1.5px dashed #94a3b8;
          background: rgba(248, 250, 252, 0.8);
          font-size: 0.9rem;
          color: #334155;
          box-sizing: border-box;
          cursor: pointer;
          transition: border-color 0.2s ease, background-color 0.2s ease;
        }
        .sh-file:hover {
          border-color: #2563eb;
          background: rgba(239, 246, 255, 0.9);
        }
        .sh-preview {
          padding: 14px;
          border-radius: 12px;
          background: rgba(248, 250, 252, 0.9);
          border: 1px solid #e2e8f0;
          animation: shSuccessPop 0.35s ease both;
        }
        .sh-preview img {
          max-width: 240px;
          max-height: 180px;
          object-fit: contain;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          background: #ffffff;
        }
        .sh-error {
          padding: 12px 16px;
          border-radius: 12px;
          background: #fee2e2;
          border: 1px solid #fca5a5;
          color: #991b1b;
          font-size: 0.9rem;
          font-weight: 500;
          animation: shShake 0.32s ease;
        }
        .sh-success {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 14px 18px;
          border-radius: 12px;
          background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%);
          border: 1px solid #86efac;
          color: #14532d;
          animation: shSuccessPop 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .sh-check {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          background: #16a34a;
          color: #ffffff;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          flex-shrink: 0;
          animation: shCheckSpin 0.45s cubic-bezier(0.16, 1, 0.3, 1) 0.1s both;
        }
        .sh-submit {
          position: relative;
          overflow: hidden;
          align-self: flex-start;
          padding: 13px 30px;
          background: linear-gradient(135deg, #2563eb, #4f46e5);
          color: #ffffff;
          border: none;
          border-radius: 12px;
          font-size: 0.95rem;
          font-weight: 600;
          cursor: pointer;
          box-shadow: 0 8px 20px -4px rgba(37, 99, 235, 0.45);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .sh-submit::after {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 60%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.32), transparent);
          transition: left 0.55s ease;
        }
        .sh-submit:hover:not(:disabled)::after {
          left: 130%;
        }
        .sh-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 14px 26px -6px rgba(37, 99, 235, 0.6);
        }
        .sh-submit:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }
      `}</style>

      <div className="sh-grid" />
      <div className="sh-orb sh-orb-1" />
      <div className="sh-orb sh-orb-2" />
      <div className="sh-orb sh-orb-3" />

      <div className="sh-container">
        <div className="sh-header">
          <div>
            <span className="sh-pill">Student Helpdesk</span>
            <h1 className="sh-title">Submit a Complaint</h1>
            <p className="sh-sub">
              Report campus maintenance problems and track resolution progress.
            </p>
          </div>

          <button
            type="button"
            className="sh-history-btn"
            onClick={() => navigate('/student/profile')}
          >
            My Complaint History →
          </button>
        </div>

        <form className="sh-card" onSubmit={handleSubmit}>
          <div className="sh-group sh-f1">
            <label className="sh-label">Complaint Category</label>
            <select
              className="sh-input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option>Electrical</option>
              <option>Carpenter</option>
              <option>Plumber</option>
              <option>Others</option>
            </select>
          </div>

          <div className="sh-group sh-f2">
            <label className="sh-label">Complaint Description</label>
            <textarea
              className="sh-input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue, room/block number, and any helpful details..."
              required
              rows={5}
              style={{ resize: 'vertical' }}
            />
          </div>

          <div className="sh-group sh-f3">
            <label className="sh-label">Upload Photo (Optional, max 5MB)</label>
            <input
              type="file"
              className="sh-file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setPhoto(e.target.files[0] || null)}
            />
          </div>

          {photo && (
            <div className="sh-preview">
              <p style={{ margin: '0 0 8px', fontSize: '0.85rem', fontWeight: 600, color: '#64748b' }}>
                Selected photo preview
              </p>
              <img
                src={URL.createObjectURL(photo)}
                alt="Preview"
              />
            </div>
          )}

          {error && <div className="sh-error">{error}</div>}

          {message && (
            <div className="sh-success" role="status">
              <span className="sh-check">✓</span>
              <div>
                <strong style={{ display: 'block', fontSize: '0.95rem' }}>{message}</strong>
                <span style={{ display: 'block', fontSize: '0.84rem', color: '#166534' }}>
                  Our maintenance team has received your ticket.
                </span>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="sh-submit"
            disabled={loading}
          >
            {loading ? 'Submitting…' : 'Submit Complaint'}
          </button>
        </form>
      </div>
    </div>
  )
}

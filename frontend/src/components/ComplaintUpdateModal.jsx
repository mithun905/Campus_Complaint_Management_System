import { useState } from 'react'

export default function ComplaintUpdateModal({
  complaint: c,
  workers = [],
  saving,
  assigning,
  onClose,
  onUpdate,
  onAssignWorker,
}) {
  const [status, setStatus] = useState(c.status || 'NOT_STARTED')
  const [description, setDescription] = useState(c.adminDescription || '')
  const [photo, setPhoto] = useState(null)
  const [showAssignList, setShowAssignList] = useState(false)

  const matchingWorkers = workers.filter(
    w => w.specialty?.toLowerCase() === c.category?.toLowerCase()
  )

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
          maxWidth: 640,
          maxHeight: '90vh',
          overflowY: 'auto',
          background: '#ffffff',
          borderRadius: 20,
          padding: 26,
          boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.28)',
        }}
      >
        {/* Top Header with + Assign Worker in Top Right */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 14,
        }}>
          <div>
            <h2 style={{ margin: 0, color: '#0f172a', fontSize: '1.3rem', fontWeight: 800 }}>
              {c.category} Complaint
            </h2>
            <div style={{ marginTop: 6, fontSize: '0.88rem' }}>
              <b>Assigned Worker: </b>
              {c.assignedWorkerName ? (
                <span style={{
                  padding: '3px 10px',
                  borderRadius: 999,
                  background: '#eff6ff',
                  color: '#1d4ed8',
                  fontWeight: 700,
                  border: '1px solid #bfdbfe',
                }}>
                  {c.assignedWorkerName}
                </span>
              ) : (
                <span style={{ color: '#64748b', fontStyle: 'italic' }}>Unassigned</span>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              disabled={assigning}
              onClick={() => setShowAssignList(prev => !prev)}
              style={{
                padding: '8px 14px',
                background: 'linear-gradient(135deg, #16a34a, #15803d)',
                color: '#ffffff',
                border: 'none',
                borderRadius: 10,
                fontWeight: 700,
                fontSize: '0.86rem',
                cursor: 'pointer',
                boxShadow: '0 6px 16px -4px rgba(22, 163, 74, 0.45)',
              }}
            >
              {assigning ? 'Assigning...' : '+ Assign Worker'}
            </button>
            <button
              type="button"
              onClick={onClose}
              style={{
                border: 'none',
                background: '#f1f5f9',
                borderRadius: 8,
                padding: '7px 12px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              ✕
            </button>
          </div>
        </div>

        {/* Worker Selection List when + Assign Worker is clicked */}
        {showAssignList && (
          <div style={{
            padding: 14,
            marginBottom: 16,
            borderRadius: 14,
            background: '#f8fafc',
            border: '1px solid #cbd5e1',
          }}>
            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#334155', marginBottom: 8 }}>
              Select a {c.category} Worker to Assign / Reassign:
            </div>

            {matchingWorkers.length === 0 ? (
              <div style={{ fontSize: '0.88rem', color: '#64748b' }}>
                No workers available in {c.category}. Add one from the Workers page first.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {matchingWorkers.map(w => {
                  const isCurrent = w.id === c.assignedWorkerId
                  return (
                    <button
                      key={w.id}
                      type="button"
                      disabled={assigning || isCurrent}
                      onClick={async () => {
                        await onAssignWorker(c.id, w.id)
                        setShowAssignList(false)
                      }}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: `1px solid ${isCurrent ? '#86efac' : '#cbd5e1'}`,
                        background: isCurrent ? '#f0fdf4' : '#ffffff',
                        cursor: isCurrent ? 'default' : 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.92rem' }}>
                          {w.name}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                          {w.phoneNumber} • {w.email}
                        </div>
                      </div>
                      <span style={{
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        color: isCurrent ? '#15803d' : '#2563eb',
                      }}>
                        {isCurrent ? 'Currently Assigned ✓' : 'Assign →'}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        )}

        <p style={{ margin: '6px 0' }}><b>Student:</b> {c.studentName} ({c.rollNumber})</p>
        <p style={{ margin: '8px 0', color: '#1e293b' }}><b>Description:</b> {c.description}</p>
        <p style={{ margin: '6px 0', fontSize: '0.88rem', color: '#475569' }}>
          <b>Submitted:</b> {c.createdAt ? new Date(c.createdAt).toLocaleString() : 'Unavailable'}
        </p>

        {c.photo && (
          <div style={{ marginTop: 12 }}>
            <p style={{ margin: '0 0 6px' }}><b>Complaint Photo:</b></p>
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
          <option value="IN_PROGRESS">In Progress / Assigned</option>
          <option value="COMPLETED">Completed</option>
        </select>

        <label style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>Admin Work Description</label>
        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          rows="3"
          placeholder="Describe the work done or current progress..."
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
          Completion Proof Photo (Optional, max 5MB)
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
            <p style={{ margin: '0 0 6px' }}><b>Uploaded Completion Proof:</b></p>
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
              background: 'linear-gradient(135deg, #2563eb, #4f46e5)',
              color: '#ffffff',
              border: 'none',
              borderRadius: 12,
              fontWeight: 600,
              cursor: saving ? 'not-allowed' : 'pointer',
              opacity: saving ? 0.65 : 1,
            }}
          >
            {saving ? 'Updating...' : 'Save Update'}
          </button>
        </div>
      </div>
    </div>
  )
}

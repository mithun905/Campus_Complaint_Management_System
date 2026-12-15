import { useAuth } from '../context/AuthContext.jsx'

export default function WorkerProfile() {
  const { user } = useAuth()

  return (
    <div style={{
      minHeight: 'calc(100vh - 60px)',
      padding: '36px 20px 64px',
      background: 'linear-gradient(-45deg, #e0f2fe, #eef2ff, #f5f3ff, #ecfeff, #f8fafc)',
    }}>
      <div style={{ maxWidth: 680, margin: '0 auto' }}>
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
          Technician Profile
        </span>
        <h1 style={{ margin: '0 0 20px', color: '#0f172a', fontSize: '1.9rem', fontWeight: 800 }}>
          My Profile
        </h1>

        <div style={{
          background: 'rgba(255, 255, 255, 0.88)',
          backdropFilter: 'blur(18px)',
          borderRadius: 20,
          padding: 30,
          border: '1px solid rgba(255, 255, 255, 0.95)',
          boxShadow: '0 20px 44px -12px rgba(15, 23, 42, 0.11)',
        }}>
          <div style={{ display: 'grid', gap: 14, fontSize: '1rem', color: '#0f172a' }}>
            <div style={{ padding: '12px 16px', borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Name</div>
              <div style={{ fontWeight: 700, marginTop: 3 }}>{user?.name || 'Unavailable'}</div>
            </div>

            <div style={{ padding: '12px 16px', borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Email</div>
              <div style={{ fontWeight: 700, marginTop: 3 }}>{user?.email || 'Unavailable'}</div>
            </div>

            <div style={{ padding: '12px 16px', borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Phone Number</div>
              <div style={{ fontWeight: 700, marginTop: 3 }}>{user?.phoneNumber || 'Unavailable'}</div>
            </div>

            <div style={{ padding: '12px 16px', borderRadius: 12, background: '#ecfdf5', border: '1px solid #a7f3d0' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#059669', textTransform: 'uppercase' }}>Work Type / Specialty</div>
              <div style={{ fontWeight: 800, color: '#065f46', marginTop: 3 }}>{user?.specialty || 'General'}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

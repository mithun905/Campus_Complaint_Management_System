import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { homeFor } from '../components/ProtectedRoute.jsx'

const PORTALS = [
  {
    key: 'STUDENT',
    title: 'Student',
    subtitle: 'Raise maintenance tickets, upload photos, and track repair progress.',
    to: '/login',
    accent: '#60a5fa',
    accentGradient: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
    badgeBg: 'rgba(59, 130, 246, 0.16)',
    border: 'rgba(96, 165, 250, 0.3)',
    hoverBorder: 'rgba(96, 165, 250, 0.8)',
    glow: 'rgba(59, 130, 246, 0.28)',
    badge: 'Student Portal',
  },
  {
    key: 'ADMIN',
    title: 'Admin',
    subtitle: 'Monitor campus complaints, manage technicians, and oversee assignments.',
    to: '/admin/login',
    accent: '#a78bfa',
    accentGradient: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
    badgeBg: 'rgba(139, 92, 246, 0.16)',
    border: 'rgba(167, 139, 250, 0.3)',
    hoverBorder: 'rgba(167, 139, 250, 0.8)',
    glow: 'rgba(139, 92, 246, 0.28)',
    badge: 'Administration',
  },
  {
    key: 'WORKER',
    title: 'Worker',
    subtitle: 'View assigned maintenance tasks and submit completion proof.',
    to: '/worker/login',
    accent: '#34d399',
    accentGradient: 'linear-gradient(135deg, #10b981, #14b8a6)',
    badgeBg: 'rgba(16, 185, 129, 0.16)',
    border: 'rgba(52, 211, 153, 0.3)',
    hoverBorder: 'rgba(52, 211, 153, 0.8)',
    glow: 'rgba(16, 185, 129, 0.28)',
    badge: 'Technician Desk',
  },
]

export default function Landing() {
  const { user } = useAuth()
  const [mousePos, setMousePos] = useState({ x: 50, y: 40 })
  const [hoveredPortal, setHoveredPortal] = useState(null)

  if (user) return <Navigate to={homeFor(user)} replace />

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setMousePos({ x, y })
  }

  return (
    <div
      className="lp-page"
      onMouseMove={handleMouseMove}
      style={{
        '--mx': `${mousePos.x}%`,
        '--my': `${mousePos.y}%`,
      }}
    >
      <style>{`
        @keyframes lpAurora {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes lpFloatOne {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(50px, -35px) scale(1.1); }
        }
        @keyframes lpFloatTwo {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-45px, 35px) scale(1.08); }
        }
        @keyframes lpPulseDot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.45; transform: scale(1.35); }
        }
        @keyframes lpRise {
          from { opacity: 0; transform: translateY(22px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes lpShimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        .lp-page {
          position: relative;
          min-height: 100vh;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px 20px;
          background: linear-gradient(-45deg, #020617, #0b1120, #17153b, #042f2e, #060913);
          background-size: 320% 320%;
          animation: lpAurora 16s ease infinite;
        }
        .lp-spotlight {
          position: absolute;
          inset: 0;
          background: radial-gradient(
            650px circle at var(--mx) var(--my),
            rgba(56, 189, 248, 0.14),
            rgba(139, 92, 246, 0.06) 40%,
            transparent 75%
          );
          pointer-events: none;
          transition: background 0.08s ease-out;
        }
        .lp-grid {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(148, 163, 184, 0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(148, 163, 184, 0.06) 1px, transparent 1px);
          background-size: 42px 42px;
          mask-image: radial-gradient(circle at center, rgba(0, 0, 0, 0.9), transparent 82%);
          -webkit-mask-image: radial-gradient(circle at center, rgba(0, 0, 0, 0.9), transparent 82%);
          pointer-events: none;
        }
        .lp-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(100px);
          pointer-events: none;
          opacity: 0.65;
        }
        .lp-orb-1 {
          width: 480px;
          height: 480px;
          top: -130px;
          left: -100px;
          background: radial-gradient(circle, rgba(59, 130, 246, 0.42), transparent 70%);
          animation: lpFloatOne 14s ease-in-out infinite;
        }
        .lp-orb-2 {
          width: 500px;
          height: 500px;
          bottom: -140px;
          right: -100px;
          background: radial-gradient(circle, rgba(16, 185, 129, 0.34), transparent 70%);
          animation: lpFloatTwo 17s ease-in-out infinite;
        }
        .lp-orb-3 {
          width: 400px;
          height: 400px;
          top: 32%;
          left: 55%;
          background: radial-gradient(circle, rgba(139, 92, 246, 0.28), transparent 70%);
          animation: lpFloatOne 20s ease-in-out infinite reverse;
        }
        .lp-hero {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 1040px;
          text-align: center;
          animation: lpRise 0.65s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .lp-pill {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 7px 18px;
          border-radius: 999px;
          background: rgba(15, 23, 42, 0.8);
          border: 1px solid rgba(96, 165, 250, 0.35);
          color: #93c5fd;
          font-size: 0.78rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          margin-bottom: 16px;
          box-shadow: 0 10px 28px rgba(2, 6, 23, 0.5);
        }
        .lp-live-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #34d399;
          box-shadow: 0 0 10px #34d399;
          animation: lpPulseDot 2s ease-in-out infinite;
        }
        .lp-title {
          margin: 0 auto 14px;
          font-size: clamp(2.2rem, 4.8vw, 3.45rem);
          font-weight: 900;
          letter-spacing: -0.025em;
          background: linear-gradient(90deg, #ffffff 0%, #93c5fd 35%, #c4b5fd 65%, #ffffff 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: lpShimmer 8s linear infinite;
          line-height: 1.12;
        }
        .lp-desc {
          max-width: 660px;
          margin: 0 auto 36px;
          font-size: 1.05rem;
          line-height: 1.65;
          color: #94a3b8;
        }
        .lp-login-box {
          background: rgba(15, 23, 42, 0.72);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border-radius: 26px;
          padding: 34px 28px;
          border: 1px solid rgba(148, 163, 184, 0.18);
          box-shadow: 0 30px 70px -14px rgba(0, 0, 0, 0.72);
        }
        .lp-cards {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 20px;
          margin-top: 24px;
        }
        .lp-card {
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          text-align: left;
          text-decoration: none;
          padding: 26px 24px;
          border-radius: 20px;
          background: rgba(30, 41, 59, 0.62);
          border: 1.5px solid var(--card-border);
          transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1),
                      box-shadow 0.25s ease,
                      border-color 0.25s ease,
                      background-color 0.25s ease,
                      opacity 0.2s ease;
        }
        .lp-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: var(--card-gradient);
          opacity: 0.55;
          transition: opacity 0.25s ease, height 0.25s ease;
        }
        .lp-card:hover {
          transform: translateY(-7px) scale(1.015);
          background: rgba(30, 41, 59, 0.94);
          border-color: var(--card-hover-border);
          box-shadow: 0 24px 44px -10px var(--card-glow);
        }
        .lp-card:hover::before {
          opacity: 1;
          height: 4px;
        }
        .lp-card-cta {
          display: inline-flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          padding: 10px 14px;
          border-radius: 12px;
          background: rgba(15, 23, 42, 0.65);
          border: 1px solid rgba(148, 163, 184, 0.16);
          font-weight: 800;
          font-size: 0.9rem;
          color: var(--card-accent);
          transition: background-color 0.2s ease;
        }
        .lp-card:hover .lp-card-cta {
          background: rgba(15, 23, 42, 0.95);
        }
        .lp-card-arrow {
          transition: transform 0.22s ease;
        }
        .lp-card:hover .lp-card-arrow {
          transform: translateX(5px);
        }
      `}</style>

      <div className="lp-spotlight" />
      <div className="lp-grid" />
      <div className="lp-orb lp-orb-1" />
      <div className="lp-orb lp-orb-2" />
      <div className="lp-orb lp-orb-3" />

      <div className="lp-hero">
        <span className="lp-pill">
          <span className="lp-live-dot" />
          Smart Campus Maintenance & Support
        </span>

        <h1 className="lp-title">Campus Complaint Management</h1>

        <p className="lp-desc">
          A unified platform connecting students, campus administrators, and maintenance technicians
          for rapid issue reporting, smart assignment, and transparent resolution tracking.
        </p>

        <div className="lp-login-box">
          <h2 style={{ margin: 0, fontSize: '1.45rem', fontWeight: 800, color: '#f8fafc' }}>
            Log in as
          </h2>
          <p style={{ margin: '6px 0 0', fontSize: '0.94rem', color: '#94a3b8' }}>
            Choose your portal below to continue
          </p>

          <div className="lp-cards">
            {PORTALS.map((p) => {
              const isDimmed = hoveredPortal && hoveredPortal !== p.key
              return (
                <Link
                  key={p.key}
                  to={p.to}
                  className="lp-card"
                  onMouseEnter={() => setHoveredPortal(p.key)}
                  onMouseLeave={() => setHoveredPortal(null)}
                  style={{
                    '--card-border': p.border,
                    '--card-hover-border': p.hoverBorder,
                    '--card-glow': p.glow,
                    '--card-accent': p.accent,
                    '--card-gradient': p.accentGradient,
                    opacity: isDimmed ? 0.68 : 1,
                  }}
                >
                  <div>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '4px 12px',
                        borderRadius: 999,
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        background: p.badgeBg,
                        color: p.accent,
                        marginBottom: 14,
                      }}
                    >
                      {p.badge}
                    </span>

                    <h3 style={{ margin: '0 0 8px', fontSize: '1.45rem', fontWeight: 800, color: '#f8fafc' }}>
                      {p.title}
                    </h3>

                    <p style={{ margin: '0 0 22px', fontSize: '0.9rem', lineHeight: 1.55, color: '#cbd5e1' }}>
                      {p.subtitle}
                    </p>
                  </div>

                  <div className="lp-card-cta">
                    <span>Continue as {p.title}</span>
                    <span className="lp-card-arrow">→</span>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

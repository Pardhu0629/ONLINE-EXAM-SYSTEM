import React from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, Home } from 'lucide-react'

function NotFoundPage() {
  return (
    <div className="landing-container" style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div className="glow-grid"></div>
      <div className="glass-card" style={{ padding: '50px 40px', maxWidth: '480px', width: '100%', textAlign: 'center' }}>
        <div className="portal-icon-container" style={{ margin: '0 auto 20px auto', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--color-danger)', borderColor: 'rgba(239, 68, 68, 0.2)' }}>
          <AlertCircle size={36} />
        </div>
        <h2 style={{ fontSize: '3rem', marginBottom: '10px', background: 'linear-gradient(135deg, #ffffff 40%, #fca5a5 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>404</h2>
        <h3 style={{ fontSize: '1.4rem', marginBottom: '15px', color: 'var(--text-primary)' }}>Page Not Found</h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '30px', fontSize: '0.95rem', lineHeight: '1.5' }}>
          The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
        </p>
        <Link to="/" className="btn btn-primary" style={{ width: '100%' }}>
          <Home size={16} /> Return to Home
        </Link>
      </div>
    </div>
  )
}

export default NotFoundPage

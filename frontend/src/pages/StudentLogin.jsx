import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { GraduationCap, Mail, Lock, User, AlertCircle, ArrowLeft } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

function StudentLogin() {
  const { loginStudent, registerStudent } = useAuth()
  const navigate = useNavigate()

  const [isRegister, setIsRegister] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      if (isRegister) {
        if (!name.trim()) throw new Error('Name is required.')
        const res = await registerStudent(name, email, password)
        if (res.success) {
          setSuccess('Account created! Please sign in.')
          setIsRegister(false)
          setName('')
        }
      } else {
        await loginStudent(email, password)
        navigate('/student/dashboard')
      }
    } catch (err) {
      console.error('Student registration/login error:', err);
      if (err.response) {
        setError(err.response.data?.message || `Server Error (${err.response.status}): ${err.response.data?.error || 'Unknown error'}`);
      } else if (err.request) {
        setError('Network Error: No response received from server. Please verify the backend is running and CORS is configured.');
      } else {
        setError(err.message || 'An unexpected error occurred.');
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="landing-container" style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div className="glow-grid"></div>

      <div className="glass-card" style={{ padding: '40px', maxWidth: '440px', width: '100%' }}>
        {/* Back Link */}
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
          <ArrowLeft size={14} /> Back to Home
        </Link>

        {/* Portal Icon */}
        <div className="portal-icon-container" style={{ margin: '0 auto 20px auto' }}>
          <GraduationCap size={32} />
        </div>

        <h2 style={{ textAlign: 'center', marginBottom: '10px', fontSize: '1.8rem' }}>
          Student {isRegister ? 'Register' : 'Portal'}
        </h2>
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>
          {isRegister ? 'Create a secure student account.' : 'Sign in to access your dashboard & active exams.'}
        </p>

        {error && (
          <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', borderColor: 'rgba(239, 68, 68, 0.2)', background: 'rgba(239, 68, 68, 0.05)', color: 'var(--color-danger)', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem' }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', borderColor: 'rgba(16, 185, 129, 0.2)', background: 'rgba(16, 185, 129, 0.05)', color: 'var(--color-success)', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem' }}>
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {isRegister && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{ width: '100%', padding: '12px 12px 12px 38px', borderRadius: '8px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--card-border)', color: 'var(--text-primary)', fontSize: '0.95rem' }}
                  required
                />
              </div>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ width: '100%', padding: '12px 12px 12px 38px', borderRadius: '8px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--card-border)', color: 'var(--text-primary)', fontSize: '0.95rem' }}
                required
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ width: '100%', padding: '12px 12px 12px 38px', borderRadius: '8px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--card-border)', color: 'var(--text-primary)', fontSize: '0.95rem' }}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', padding: '14px', marginTop: '10px' }}
          >
            {loading ? 'Processing...' : isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          {isRegister ? (
            <span>
              Already have an account?{' '}
              <button onClick={() => { setIsRegister(false); setError(''); }} style={{ background: 'none', border: 'none', color: 'var(--accent-cyan)', cursor: 'pointer', fontWeight: 600 }}>
                Sign In
              </button>
            </span>
          ) : (
            <span>
              New to SecureExam?{' '}
              <button onClick={() => { setIsRegister(true); setError(''); }} style={{ background: 'none', border: 'none', color: 'var(--accent-cyan)', cursor: 'pointer', fontWeight: 600 }}>
                Register Account
              </button>
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

export default StudentLogin

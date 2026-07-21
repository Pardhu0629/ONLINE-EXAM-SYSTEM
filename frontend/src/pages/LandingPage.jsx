import React from 'react'
import { Link } from 'react-router-dom'
import { ShieldCheck, GraduationCap, UserCheck, Activity, ArrowRight } from 'lucide-react'
import '../App.css'

function LandingPage() {
  return (
    <div className="landing-container">
      <div className="glow-grid"></div>

      <header className="landing-header glass-panel">
        <div className="logo-section">
          <ShieldCheck size={28} style={{ stroke: 'url(#accent-gradient)' }} />
          <span>SecureExam</span>
        </div>
        <div className="badge badge-cyan">
          <Activity size={12} style={{ marginRight: '6px' }} />
          Proctor Active
        </div>
      </header>

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <section className="landing-hero">
          <span className="badge badge-indigo" style={{ marginBottom: '20px' }}>
            System Version 1.0.0
          </span>
          <h1>Online Examination Reimagined</h1>
          <p>
            A secure, automated, and timed testing platform. Features browser-event tracking,
            tab-switch logging, and modern glassmorphic dashboard controls.
          </p>
        </section>

        <section className="portal-grid">
          {/* Student Card */}
          <div className="portal-card glass-card">
            <div className="portal-icon-container">
              <GraduationCap size={36} />
            </div>
            <h3>Student Portal</h3>
            <p>
              Access your timed online exams, read instructions, view instant grades, and monitor results.
            </p>
            <Link to="/student/login" className="btn btn-primary" id="student-portal-btn" style={{ width: '100%' }}>
              Student Login <ArrowRight size={16} />
            </Link>
          </div>

          {/* Instructor Card */}
          <div className="portal-card glass-card">
            <div className="portal-icon-container">
              <UserCheck size={36} />
            </div>
            <h3>Instructor Portal</h3>
            <p>
              Create and manage tests, customize questions, review scores, and trace browser activity logs.
            </p>
            <Link to="/instructor/login" className="btn btn-secondary" id="instructor-portal-btn" style={{ width: '100%' }}>
              Instructor Login <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </main>

      <svg width="0" height="0">
        <linearGradient id="accent-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="50%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#06B6D4" />
        </linearGradient>
      </svg>

      <footer className="landing-footer">
        <p>&copy; {new Date().getFullYear()} SecureExam System. Engineered for academic integrity.</p>
      </footer>
    </div>
  )
}

export default LandingPage

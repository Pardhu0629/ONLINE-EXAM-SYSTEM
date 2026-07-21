import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, ShieldAlert, Award, Calendar, ExternalLink } from 'lucide-react'
import api from '../services/api'

function ActivityLogs() {
  const { examId } = useParams()
  const [attempts, setAttempts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchAttempts = async () => {
      try {
        setLoading(true)
        const res = await api.get(`/instructor/exams/${examId}/attempts`)
        if (res.data.success) {
          setAttempts(res.data.attempts)
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch exam attempts data.')
      } finally {
        setLoading(false)
      }
    }
    fetchAttempts()
  }, [examId])

  // Proctoring Risk Evaluator helper
  const getRiskStatus = (violationsCount) => {
    if (violationsCount >= 6) {
      return { label: 'Highly Suspicious', color: 'var(--color-danger)', styleClass: 'badge-red' }
    }
    if (violationsCount >= 3) {
      return { label: 'Warning', color: 'var(--color-warning)', styleClass: 'badge-orange' }
    }
    return { label: 'Normal', color: 'var(--color-success)', styleClass: 'badge-green' }
  }

  return (
    <div className="landing-container" style={{ justifyContent: 'flex-start', padding: '30px' }}>
      <div className="glow-grid"></div>

      <header className="landing-header glass-panel" style={{ width: '100%', marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to="/instructor/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
        <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Proctoring Activity & Attempts</span>
      </header>

      {error && (
        <div className="glass-panel" style={{ padding: '12px', borderColor: 'rgba(239, 68, 68, 0.2)', background: 'rgba(239, 68, 68, 0.05)', color: 'var(--color-danger)', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem', width: '100%' }}>
          {error}
        </div>
      )}

      <div className="glass-card" style={{ width: '100%', padding: '35px' }}>
        <h3 style={{ fontSize: '1.4rem', marginBottom: '10px' }}>Student Attempt Submissions</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '25px' }}>
          Evaluate scores, trace durations, and monitor integrity violations of students who started this exam.
        </p>

        {loading ? (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Loading attempts logs...</p>
        ) : attempts.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px' }}>No attempts have been recorded for this exam yet.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--card-border)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '12px 16px' }}>Student Details</th>
                  <th style={{ padding: '12px 16px' }}>Started At</th>
                  <th style={{ padding: '12px 16px' }}>Status</th>
                  <th style={{ padding: '12px 16px' }}>Final Score</th>
                  <th style={{ padding: '12px 16px' }}>Violations Count</th>
                  <th style={{ padding: '12px 16px' }}>Risk Assessment</th>
                  <th style={{ padding: '12px 16px', textAlign: 'center' }}>Details</th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((att) => {
                  const risk = getRiskStatus(att.violation_count)
                  return (
                    <tr key={att.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.03)' }}>
                      <td style={{ padding: '16px' }}>
                        <strong style={{ color: 'var(--text-primary)', display: 'block' }}>{att.student_name}</strong>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{att.student_email}</span>
                      </td>
                      <td style={{ padding: '16px', fontSize: '0.85rem' }}>{new Date(att.started_at).toLocaleString()}</td>
                      <td style={{ padding: '16px' }}>
                        <span className={`badge ${att.status === 'COMPLETED' ? 'badge-cyan' : 'badge-indigo'}`}>{att.status}</span>
                      </td>
                      <td style={{ padding: '16px', fontWeight: 600 }}>{att.status === 'COMPLETED' ? `${att.score}%` : 'N/A'}</td>
                      <td style={{ padding: '16px', fontWeight: 600, color: att.violation_count > 0 ? risk.color : 'inherit' }}>
                        {att.violation_count}
                      </td>
                      <td style={{ padding: '16px' }}>
                        <span className={`badge ${risk.styleClass}`} style={{ color: risk.color, borderColor: risk.color }}>
                          {risk.label}
                        </span>
                      </td>
                      <td style={{ padding: '16px', textAlign: 'center' }}>
                        <Link to={`/instructor/attempts/${att.id}`} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          Audit <ExternalLink size={12} />
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <style>{`
        .badge-green { background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.2); }
        .badge-orange { background: rgba(245, 158, 11, 0.1); border: 1px solid rgba(245, 158, 11, 0.2); }
        .badge-red { background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.2); animation: warning-glow 1s infinite alternate; }
        @keyframes warning-glow {
          0% { box-shadow: 0 0 5px rgba(239,68,68,0.1); }
          100% { box-shadow: 0 0 10px rgba(239,68,68,0.3); }
        }
      `}</style>
    </div>
  )
}

export default ActivityLogs

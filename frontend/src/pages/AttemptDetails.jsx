import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Clock, ShieldAlert, Award, Calendar, CheckCircle, AlertTriangle } from 'lucide-react'
import api from '../services/api'

function AttemptDetails() {
  const { attemptId } = useParams()
  
  const [data, setData] = useState(null)
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchAuditData = async () => {
      try {
        setLoading(true)
        const detRes = await api.get(`/instructor/attempts/${attemptId}/details`)
        const logRes = await api.get(`/instructor/attempts/${attemptId}/logs`)

        if (detRes.data.success && logRes.data.success) {
          setData(detRes.data)
          setLogs(logRes.data.logs)
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch student attempt auditing logs.')
      } finally {
        setLoading(false)
      }
    }
    fetchAuditData()
  }, [attemptId])

  if (loading) {
    return (
      <div className="landing-container" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading student attempt metrics...</p>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="landing-container" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div className="glass-card" style={{ padding: '40px', textAlign: 'center', maxWidth: '400px' }}>
          <ShieldAlert size={40} style={{ color: 'var(--color-danger)', marginBottom: '15px' }} />
          <h3>Audit Fetch Failed</h3>
          <p style={{ color: 'var(--text-secondary)', margin: '15px 0 25px' }}>{error}</p>
          <Link to="/instructor/dashboard" className="btn btn-secondary" style={{ width: '100%' }}>
            Dashboard
          </Link>
        </div>
      </div>
    )
  }

  const { attempt, questions } = data
  const violationCount = logs.length
  
  return (
    <div className="landing-container" style={{ justifyContent: 'flex-start', padding: '30px' }}>
      <div className="glow-grid"></div>

      <header className="landing-header glass-panel" style={{ width: '100%', marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button onClick={() => window.history.back()} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          <ArrowLeft size={16} /> Back to Attempts list
        </button>
        <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Proctor Audit Console</span>
      </header>

      {/* Overview Stats banner */}
      <div className="glass-card" style={{ width: '100%', padding: '30px', marginBottom: '30px', display: 'flex', flexWrap: 'wrap', gap: '20px', justifyBetween: 'space-between', alignItems: 'center' }}>
        <div>
          <span className="badge badge-indigo" style={{ marginBottom: '8px' }}>Student Attempt</span>
          <h2 style={{ fontSize: '1.6rem', color: 'var(--text-primary)' }}>{attempt.student_name}</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>{attempt.student_email} | Exam: <strong>{attempt.exam_title}</strong></p>
        </div>

        <div style={{ display: 'flex', gap: '20px', marginLeft: 'auto', flexWrap: 'wrap' }}>
          <div className="glass-panel" style={{ padding: '12px 20px', minWidth: '130px', textAlign: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Score</span>
            <strong style={{ fontSize: '1.2rem', color: 'var(--accent-cyan)' }}>{attempt.status === 'COMPLETED' ? `${parseFloat(attempt.score).toFixed(0)}%` : 'N/A'}</strong>
          </div>

          <div className="glass-panel" style={{ padding: '12px 20px', minWidth: '130px', textAlign: 'center', borderColor: violationCount >= 6 ? 'rgba(239, 68, 68, 0.4)' : violationCount >= 3 ? 'rgba(245, 158, 11, 0.4)' : 'rgba(255,255,255,0.05)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Violations</span>
            <strong style={{ fontSize: '1.2rem', color: violationCount >= 6 ? 'var(--color-danger)' : violationCount >= 3 ? 'var(--color-warning)' : 'var(--color-success)' }}>{violationCount}</strong>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '30px', width: '100%', alignItems: 'start' }}>
        {/* Proctoring Timeline logs */}
        <div className="glass-card" style={{ padding: '25px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldAlert size={18} style={{ color: 'var(--color-warning)' }} /> Proctoring Log
          </h3>

          {logs.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No suspicious activity recorded for this attempt.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', maxHeight: '450px', overflowY: 'auto', paddingRight: '5px' }}>
              {logs.map((log, idx) => (
                <div key={idx} className="glass-panel" style={{ padding: '10px 14px', borderLeft: '3px solid', borderColor: log.activity_type === 'TAB_SWITCH' ? 'var(--color-danger)' : 'var(--color-warning)', background: 'rgba(255,255,255,0.01)' }}>
                  <span style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                    {log.activity_type.replace('_', ' ')}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginTop: '4px' }}>
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Answers audit breakdown */}
        <div className="glass-card" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '25px' }}>
          <h3 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle size={18} style={{ color: 'var(--accent-cyan)' }} /> Question Review
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {questions.map((q, idx) => {
              const isCorrect = q.selected_option && q.selected_option.toUpperCase() === q.correct_option.toUpperCase()
              return (
                <div key={q.id} className="glass-panel" style={{ padding: '20px', borderLeft: '3px solid', borderColor: q.selected_option ? (isCorrect ? 'var(--color-success)' : 'var(--color-danger)') : 'var(--text-muted)' }}>
                  <h4 style={{ fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '12px', lineHeight: '1.4' }}>
                    {idx + 1}. {q.question_text}
                  </h4>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.85rem' }}>
                    <div style={{ padding: '8px 12px', background: 'rgba(255,255,255,0.01)', borderRadius: '6px', border: '1px solid var(--glass-panel-border)' }}>
                      <span style={{ color: 'var(--text-muted)', marginRight: '4px' }}>Correct Key:</span>
                      <strong style={{ color: 'var(--color-success)' }}>{q.correct_option}</strong>
                    </div>

                    <div style={{ padding: '8px 12px', background: 'rgba(255,255,255,0.01)', borderRadius: '6px', border: '1px solid var(--glass-panel-border)' }}>
                      <span style={{ color: 'var(--text-muted)', marginRight: '4px' }}>Selection:</span>
                      {q.selected_option ? (
                        <strong style={{ color: isCorrect ? 'var(--color-success)' : 'var(--color-danger)' }}>{q.selected_option}</strong>
                      ) : (
                        <strong style={{ color: 'var(--text-muted)' }}>Skipped</strong>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AttemptDetails

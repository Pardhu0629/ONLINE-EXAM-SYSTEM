import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { GraduationCap, BookOpen, Clock, LogOut, CheckCircle, HelpCircle, FileText } from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../hooks/useAuth'

function StudentDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [exams, setExams] = useState([])
  const [attempts, setAttempts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const fetchData = async () => {
    try {
      setLoading(true)
      const examsRes = await api.get('/student/exams')
      const attemptsRes = await api.get('/student/attempts')
      if (examsRes.data.success) setExams(examsRes.data.exams)
      if (attemptsRes.data.success) setAttempts(attemptsRes.data.attempts)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch student dashboard data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  return (
    <div className="landing-container" style={{ justifyContent: 'flex-start', padding: '30px' }}>
      <div className="glow-grid"></div>

      {/* Navigation Header */}
      <header className="landing-header glass-panel" style={{ width: '100%', marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: '1.4rem', background: 'linear-gradient(135deg, #ffffff 40%, #06b6d4 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Student Hub
        </h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Welcome, <strong>{user?.name}</strong></span>
          <button className="btn btn-secondary" onClick={handleLogout} style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
            <LogOut size={14} /> Log Out
          </button>
        </div>
      </header>

      {error && (
        <div className="glass-panel" style={{ padding: '12px', borderColor: 'rgba(239, 68, 68, 0.2)', background: 'rgba(239, 68, 68, 0.05)', color: 'var(--color-danger)', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem', width: '100%' }}>
          {error}
        </div>
      )}

      {loading ? (
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)', width: '100%', marginTop: '40px' }}>Loading your dashboard...</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '40px', width: '100%' }}>
          {/* Available Exams */}
          <div>
            <h3 style={{ fontSize: '1.4rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BookOpen size={20} style={{ color: 'var(--accent-cyan)' }} /> Available Examinations
            </h3>
            
            {exams.length === 0 ? (
              <p className="glass-panel" style={{ padding: '30px', textAlign: 'center', color: 'var(--text-secondary)' }}>No exams are currently active.</p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                {exams.map((exam) => (
                  <div key={exam.id} className="glass-card" style={{ padding: '25px', display: 'flex', flexDirection: 'column', justifyBetween: 'space-between', gap: '15px' }}>
                    <div>
                      <span className="badge badge-cyan" style={{ marginBottom: '10px' }}>{exam.instructor_name}</span>
                      <h4 style={{ fontSize: '1.2rem', color: 'var(--text-primary)', marginBottom: '8px' }}>{exam.title}</h4>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {exam.description || 'No exam description provided.'}
                      </p>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '15px', marginTop: 'auto' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={14} /> {exam.duration_minutes} mins
                      </span>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <HelpCircle size={14} /> {exam.question_count} Qs
                      </span>
                    </div>

                    <Link to={`/student/exam/instructions/${exam.id}`} className="btn btn-primary" style={{ padding: '10px', fontSize: '0.85rem', width: '100%', marginTop: '5px' }}>
                      Instructions & Start
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Exam History */}
          <div className="glass-card" style={{ padding: '30px' }}>
            <h3 style={{ fontSize: '1.4rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileText size={20} style={{ color: 'var(--accent-indigo)' }} /> My Attempts History
            </h3>

            {attempts.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '20px' }}>You have not attempted any exams yet.</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--card-border)', color: 'var(--text-secondary)' }}>
                      <th style={{ padding: '12px 16px' }}>Exam Title</th>
                      <th style={{ padding: '12px 16px' }}>Attempt Date</th>
                      <th style={{ padding: '12px 16px' }}>Status</th>
                      <th style={{ padding: '12px 16px' }}>Score</th>
                      <th style={{ padding: '12px 16px', textAlign: 'center' }}>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attempts.map((att) => (
                      <tr key={att.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.03)' }}>
                        <td style={{ padding: '16px' }}><strong>{att.exam_title}</strong></td>
                        <td style={{ padding: '16px', fontSize: '0.85rem' }}>{new Date(att.started_at).toLocaleString()}</td>
                        <td style={{ padding: '16px' }}>
                          <span className={`badge ${att.status === 'COMPLETED' ? 'badge-cyan' : 'badge-indigo'}`}>
                            {att.status}
                          </span>
                        </td>
                        <td style={{ padding: '16px', fontWeight: 600 }}>{att.status === 'COMPLETED' ? `${att.score}%` : 'N/A'}</td>
                        <td style={{ padding: '16px', textAlign: 'center' }}>
                          {att.status === 'COMPLETED' ? (
                            <Link to={`/student/result/${att.id}`} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.75rem' }}>
                              View Grade
                            </Link>
                          ) : (
                            <Link to={`/student/exam/${att.exam_id}?attemptId=${att.id}`} className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.75rem', background: 'var(--accent-gradient)' }}>
                              Resume
                            </Link>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default StudentDashboard

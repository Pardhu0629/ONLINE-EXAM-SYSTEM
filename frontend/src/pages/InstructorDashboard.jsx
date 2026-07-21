import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BookOpen, Users, Award, Plus, Trash2, Edit3, LogOut, Activity, AlertCircle } from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../hooks/useAuth'

function InstructorDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [stats, setStats] = useState({ totalExams: 0, totalAttempts: 0, totalStudents: 0 })
  const [exams, setExams] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const fetchData = async () => {
    try {
      setLoading(true)
      const statsRes = await api.get('/instructor/stats')
      const examsRes = await api.get('/instructor/exams')
      if (statsRes.data.success) setStats(statsRes.data.stats)
      if (examsRes.data.success) setExams(examsRes.data.exams)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch dashboard data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleDeleteExam = async (examId) => {
    if (!window.confirm('Are you sure you want to delete this exam? All questions, attempts, and logs will be deleted!')) return
    try {
      const res = await api.delete(`/instructor/exams/${examId}`)
      if (res.data.success) {
        fetchData() // Refresh list and stats
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete exam.')
    }
  }

  return (
    <div className="landing-container" style={{ justifyContent: 'flex-start', padding: '30px' }}>
      <div className="glow-grid"></div>

      {/* Glass Navigation Header */}
      <header className="landing-header glass-panel" style={{ width: '100%', marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: '1.4rem', background: 'linear-gradient(135deg, #ffffff 40%, #c084fc 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Instructor Console
        </h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Welcome, <strong>{user?.name}</strong></span>
          <button className="btn btn-secondary" onClick={handleLogout} style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
            <LogOut size={14} /> Log Out
          </button>
        </div>
      </header>

      {error && (
        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', borderColor: 'rgba(239, 68, 68, 0.2)', background: 'rgba(239, 68, 68, 0.05)', color: 'var(--color-danger)', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem', width: '100%' }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Stats Cards Section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', width: '100%', marginBottom: '40px' }}>
        <div className="glass-card" style={{ padding: '25px', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div className="portal-icon-container" style={{ margin: 0, width: '50px', height: '50px' }}><BookOpen size={24} /></div>
          <div>
            <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Created Exams</h4>
            <p style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>{stats.totalExams}</p>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '25px', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div className="portal-icon-container" style={{ margin: 0, width: '50px', height: '50px', color: 'var(--accent-violet)', background: 'rgba(139, 92, 246, 0.1)', borderColor: 'rgba(139, 92, 246, 0.2)' }}><Award size={24} /></div>
          <div>
            <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Total Attempts</h4>
            <p style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>{stats.totalAttempts}</p>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '25px', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div className="portal-icon-container" style={{ margin: 0, width: '50px', height: '50px', color: 'var(--accent-cyan)', background: 'rgba(6, 182, 212, 0.1)', borderColor: 'rgba(6, 182, 212, 0.2)' }}><Users size={24} /></div>
          <div>
            <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Unique Students</h4>
            <p style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>{stats.totalStudents}</p>
          </div>
        </div>
      </div>

      {/* Exams Management Section */}
      <div className="glass-card" style={{ width: '100%', padding: '30px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '15px' }}>
          <h3 style={{ fontSize: '1.4rem' }}>Manage Exams</h3>
          <Link to="/instructor/exams" className="btn btn-primary" style={{ padding: '10px 20px', fontSize: '0.9rem' }}>
            <Plus size={16} /> Create Exam
          </Link>
        </div>

        {loading ? (
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Loading examinations...</p>
        ) : exams.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '30px' }}>No exams created yet. Click "Create Exam" to get started.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--card-border)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '12px 16px' }}>Exam Title</th>
                  <th style={{ padding: '12px 16px' }}>Duration</th>
                  <th style={{ padding: '12px 16px' }}>Questions</th>
                  <th style={{ padding: '12px 16px', textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {exams.map((exam) => (
                  <tr key={exam.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.03)' }}>
                    <td style={{ padding: '16px' }}>
                      <strong style={{ color: 'var(--text-primary)', display: 'block' }}>{exam.title}</strong>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{exam.description || 'No description provided'}</span>
                    </td>
                    <td style={{ padding: '16px' }}>{exam.duration_minutes} mins</td>
                    <td style={{ padding: '16px' }}>
                      <span className="badge badge-indigo">{exam.question_count} Qs</span>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                        <Link to={`/instructor/exams/${exam.id}/questions`} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem', borderColor: 'rgba(6, 182, 212, 0.3)', color: 'var(--accent-cyan)' }}>
                          Questions
                        </Link>
                        <Link to={`/instructor/exams/${exam.id}/logs`} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem', borderColor: 'rgba(139, 92, 246, 0.3)', color: 'var(--accent-violet)' }}>
                          <Activity size={12} style={{ marginRight: '4px' }} /> Logs
                        </Link>
                        <button onClick={() => handleDeleteExam(exam.id)} className="btn btn-secondary" style={{ padding: '6px 10px', color: 'var(--color-danger)', borderColor: 'rgba(239, 68, 68, 0.2)' }}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default InstructorDashboard

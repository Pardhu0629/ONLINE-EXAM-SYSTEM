import React, { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Clock, ShieldAlert, CheckCircle, HelpCircle } from 'lucide-react'
import api from '../services/api'

function Instructions() {
  const { examId } = useParams()
  const navigate = useNavigate()

  const [exam, setExam] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [acknowledged, setAcknowledged] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const fetchExamDetails = async () => {
      try {
        setLoading(true)
        const res = await api.get(`/student/exams/${examId}`)
        if (res.data.success) {
          setExam(res.data.exam)
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch exam details.')
      } finally {
        setLoading(false)
      }
    }
    fetchExamDetails()
  }, [examId])

  const handleStartExam = async () => {
    if (!acknowledged || submitting) return
    try {
      setSubmitting(true)
      const res = await api.post('/student/attempts/start', { examId })
      if (res.data.success) {
        // Redirect to exam screen passing the attemptId as query param
        navigate(`/student/exam/${examId}?attemptId=${res.data.attemptId}`)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to start exam attempt.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="landing-container" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading exam instructions...</p>
      </div>
    )
  }

  if (error || !exam) {
    return (
      <div className="landing-container" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div className="glass-card" style={{ padding: '40px', textAlign: 'center', maxWidth: '400px' }}>
          <ShieldAlert size={40} style={{ color: 'var(--color-danger)', marginBottom: '15px' }} />
          <h3>Error Loading Exam</h3>
          <p style={{ color: 'var(--text-secondary)', margin: '15px 0 25px' }}>{error || 'Exam details could not be found.'}</p>
          <Link to="/student/dashboard" className="btn btn-secondary" style={{ width: '100%' }}>
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="landing-container" style={{ justifyContent: 'flex-start', padding: '30px' }}>
      <div className="glow-grid"></div>

      <header className="landing-header glass-panel" style={{ width: '100%', marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to="/student/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          <ArrowLeft size={16} /> Cancel & Return
        </Link>
        <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Proctored Test Instructions</span>
      </header>

      <div className="glass-card" style={{ maxWidth: '720px', width: '100%', margin: '0 auto', padding: '40px' }}>
        <span className="badge badge-cyan" style={{ marginBottom: '15px' }}>Instructor: {exam.instructor_name}</span>
        <h2 style={{ fontSize: '2.2rem', marginBottom: '15px', color: 'var(--text-primary)' }}>{exam.title}</h2>
        
        {exam.description && (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '25px', padding: '15px', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '8px', borderLeft: '3px solid var(--accent-indigo)' }}>
            {exam.description}
          </p>
        )}

        {/* Core Stats Bar */}
        <div style={{ display: 'flex', gap: '20px', marginBottom: '30px', flexWrap: 'wrap' }}>
          <div className="glass-panel" style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: '10px', flex: '1 1 180px' }}>
            <Clock size={20} style={{ color: 'var(--accent-cyan)' }} />
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Time Limit</span>
              <strong style={{ fontSize: '1.05rem' }}>{exam.duration_minutes} Minutes</strong>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: '10px', flex: '1 1 180px' }}>
            <HelpCircle size={20} style={{ color: 'var(--accent-indigo)' }} />
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Questions</span>
              <strong style={{ fontSize: '1.05rem' }}>{exam.question_count} MCQs</strong>
            </div>
          </div>
        </div>

        {/* Proctoring Warnings */}
        <div className="glass-panel" style={{ padding: '24px', borderColor: 'rgba(245, 158, 11, 0.2)', background: 'rgba(245, 158, 11, 0.03)', borderRadius: '12px', marginBottom: '35px' }}>
          <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-warning)', marginBottom: '12px', fontSize: '1.1rem' }}>
            <ShieldAlert size={20} /> Integrity & Proctoring Notice
          </h4>
          <ul style={{ paddingLeft: '20px', fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.6', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li>This exam is timed. The clock starts immediately when you enter the exam screen.</li>
            <li>
              <strong>Tab-switching, minimizing the browser window, or opening other applications is strictly prohibited.</strong> Every such event will trigger a log sent to the instructor.
            </li>
            <li>If you exceed 5 switch violations, you will be flagged as "Highly Suspicious".</li>
            <li>The test will automatically submit answers and compute your score if the timer hits 0.</li>
          </ul>
        </div>

        {/* Acknowledgment */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '30px' }}>
          <input
            type="checkbox"
            id="ack-checkbox"
            checked={acknowledged}
            onChange={(e) => setAcknowledged(e.target.checked)}
            style={{ width: '18px', height: '18px', marginTop: '3px', cursor: 'pointer' }}
          />
          <label htmlFor="ack-checkbox" style={{ fontSize: '0.9rem', color: 'var(--text-primary)', cursor: 'pointer', lineHeight: '1.4' }}>
            I understand that this test is timed and monitored. I agree to comply with the academic integrity regulations and am ready to begin.
          </label>
        </div>

        <button
          onClick={handleStartExam}
          className="btn btn-primary"
          disabled={!acknowledged || submitting}
          style={{ width: '100%', padding: '16px', fontSize: '1rem' }}
        >
          {submitting ? 'Starting Session...' : 'Start Examination'}
        </button>
      </div>
    </div>
  )
}

export default Instructions

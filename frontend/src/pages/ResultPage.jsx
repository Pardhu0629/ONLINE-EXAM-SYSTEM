import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Award, Clock, ArrowLeft, CheckCircle2, XCircle, AlertCircle } from 'lucide-react'
import api from '../services/api'

function ResultPage() {
  const { attemptId } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchResult = async () => {
      try {
        setLoading(true)
        const res = await api.get(`/student/attempts/${attemptId}/result`)
        if (res.data.success) {
          setData(res.data)
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch exam result.')
      } finally {
        setLoading(false)
      }
    }
    fetchResult()
  }, [attemptId])

  if (loading) {
    return (
      <div className="landing-container" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Analyzing results and grading...</p>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="landing-container" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div className="glass-card" style={{ padding: '40px', textAlign: 'center', maxWidth: '400px' }}>
          <AlertCircle size={40} style={{ color: 'var(--color-danger)', marginBottom: '15px' }} />
          <h3>Failed to Load Result</h3>
          <p style={{ color: 'var(--text-secondary)', margin: '15px 0 25px' }}>{error}</p>
          <Link to="/student/dashboard" className="btn btn-secondary" style={{ width: '100%' }}>
            Dashboard
          </Link>
        </div>
      </div>
    )
  }

  const { attempt, questions } = data
  const score = parseFloat(attempt.score)
  const isPassed = score >= 50.0 // Let's define 50% as passing score

  // Calculate correct answers count
  const correctCount = questions.filter(q => q.selected_option && q.selected_option.toUpperCase() === q.correct_option.toUpperCase()).length

  // Calculate time spent
  const timeTakenMin = Math.round((new Date(attempt.completed_at).getTime() - new Date(attempt.started_at).getTime()) / 60000)

  return (
    <div className="landing-container" style={{ justifyContent: 'flex-start', padding: '30px' }}>
      <div className="glow-grid"></div>

      <header className="landing-header glass-panel" style={{ width: '100%', marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to="/student/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          <ArrowLeft size={16} /> Return to Dashboard
        </Link>
        <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Feedback Summary</span>
      </header>

      {/* Grade / Stats Overview */}
      <div className="glass-card" style={{ maxWidth: '800px', width: '100%', margin: '0 auto 40px auto', padding: '40px', display: 'flex', alignItems: 'center', gap: '40px', flexWrap: 'wrap', justifyContent: 'center' }}>
        {/* Score Ring */}
        <div style={{ position: 'relative', width: '140px', height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', background: isPassed ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.08)', border: '2px solid', borderColor: isPassed ? 'var(--color-success)' : 'var(--color-danger)', boxShadow: '0 0 25px rgba(255,255,255,0.03)' }}>
          <div style={{ textAlign: 'center' }}>
            <span style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--text-primary)', display: 'block' }}>{score.toFixed(0)}%</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>{isPassed ? 'Passed' : 'Failed'}</span>
          </div>
        </div>

        {/* Detailed Stats */}
        <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <h3 style={{ fontSize: '1.6rem' }}>{attempt.title}</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Attempt finalized on {new Date(attempt.completed_at).toLocaleString()}</p>
          
          <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', marginTop: '10px' }}>
            <div className="glass-panel" style={{ padding: '10px 15px', flex: '1 1 120px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Correct Key</span>
              <strong style={{ fontSize: '1.05rem', color: 'var(--text-primary)' }}>{correctCount} / {questions.length}</strong>
            </div>

            <div className="glass-panel" style={{ padding: '10px 15px', flex: '1 1 120px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Time Taken</span>
              <strong style={{ fontSize: '1.05rem', color: 'var(--text-primary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <Clock size={14} /> {timeTakenMin} mins
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* Answer Key Breakdown */}
      <div style={{ maxWidth: '800px', width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <h3 style={{ fontSize: '1.3rem' }}>Question Breakdown</h3>

        {questions.map((q, idx) => {
          const isCorrect = q.selected_option && q.selected_option.toUpperCase() === q.correct_option.toUpperCase()
          
          return (
            <div key={q.id} className="glass-card" style={{ padding: '30px', borderLeft: '4px solid', borderColor: q.selected_option ? (isCorrect ? 'var(--color-success)' : 'var(--color-danger)') : 'var(--text-muted)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px', gap: '15px' }}>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 500, lineHeight: '1.4' }}>{idx + 1}. {q.question_text}</h4>
                {q.selected_option ? (
                  isCorrect ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--color-success)', fontSize: '0.85rem', fontWeight: 600 }}><CheckCircle2 size={16} /> Correct</span>
                  ) : (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--color-danger)', fontSize: '0.85rem', fontWeight: 600 }}><XCircle size={16} /> Incorrect</span>
                  )
                ) : (
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 500 }}>Skipped</span>
                )}
              </div>

              {/* Options list */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
                {['A', 'B', 'C', 'D'].map((opt) => {
                  const optionText = q[`option_${opt.toLowerCase()}`]
                  const isSelected = q.selected_option === opt
                  const isCorrectAnswer = q.correct_option === opt

                  let optionStyle = { padding: '12px 16px', borderRadius: '8px', border: '1px solid var(--glass-panel-border)', background: 'rgba(255, 255, 255, 0.01)', fontSize: '0.9rem', color: 'var(--text-secondary)' }

                  if (isCorrectAnswer) {
                    optionStyle.borderColor = 'rgba(16, 185, 129, 0.4)'
                    optionStyle.background = 'rgba(16, 185, 129, 0.08)'
                    optionStyle.color = 'var(--text-primary)'
                  } else if (isSelected && !isCorrect) {
                    optionStyle.borderColor = 'rgba(239, 68, 68, 0.4)'
                    optionStyle.background = 'rgba(239, 68, 68, 0.08)'
                    optionStyle.color = 'var(--text-primary)'
                  }

                  return (
                    <div key={opt} style={optionStyle}>
                      <span style={{ fontWeight: 600, marginRight: '8px' }}>{opt}.</span>
                      {optionText}
                      {isCorrectAnswer && <strong style={{ float: 'right', fontSize: '0.8rem', color: 'var(--color-success)' }}>Correct Answer</strong>}
                      {isSelected && !isCorrect && <strong style={{ float: 'right', fontSize: '0.8rem', color: 'var(--color-danger)' }}>Your Answer</strong>}
                      {isSelected && isCorrect && <strong style={{ float: 'right', fontSize: '0.8rem', color: 'var(--color-success)' }}>Correct (Your Selection)</strong>}
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default ResultPage

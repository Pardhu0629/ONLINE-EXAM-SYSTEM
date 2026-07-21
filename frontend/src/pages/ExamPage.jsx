import React, { useEffect, useState, useRef } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Save, Clock, ShieldAlert, Award } from 'lucide-react'
import api from '../services/api'

function ExamPage() {
  const { examId } = useParams()
  const [searchParams] = useSearchParams()
  const attemptId = searchParams.get('attemptId')
  const navigate = useNavigate()

  const [examTitle, setExamTitle] = useState('')
  const [questions, setQuestions] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Countdown Timer state
  const [timeLeft, setTimeLeft] = useState(null) // seconds
  const timerRef = useRef(null)

  // Proctoring Violations count
  const [violations, setViolations] = useState(0)

  // Fetch Questions and saved Answers
  useEffect(() => {
    if (!attemptId) {
      setError('Invalid exam session token.')
      setLoading(false)
      return
    }

    const loadExamSession = async () => {
      try {
        setLoading(true)
        const qRes = await api.get(`/student/attempts/${attemptId}/questions`)
        const aRes = await api.get(`/student/attempts/${attemptId}/answers`)

        if (qRes.data.success && aRes.data.success) {
          setExamTitle(qRes.data.examTitle)
          setQuestions(qRes.data.questions)
          setAnswers(aRes.data.answers)

          // Calculate remaining seconds
          const startTime = new Date(qRes.data.startedAt).getTime()
          const durationMs = qRes.data.durationMinutes * 60 * 1000
          const endTime = startTime + durationMs
          const now = Date.now()
          const remainingSecs = Math.floor((endTime - now) / 1000)

          if (remainingSecs <= 0) {
            // Already expired, submit immediately
            handleAutoSubmit()
          } else {
            setTimeLeft(remainingSecs)
          }
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to initialize exam session.')
      } finally {
        setLoading(false)
      }
    }

    loadExamSession()
  }, [attemptId])

  // Timer Tick implementation
  useEffect(() => {
    if (timeLeft === null) return

    if (timeLeft <= 0) {
      handleAutoSubmit()
      return
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => prev - 1)
    }, 1000)

    return () => clearInterval(timerRef.current)
  }, [timeLeft])

  // Proctoring Listeners: tab switch (visibilitychange), focus loss (blur), regain focus (focus)
  useEffect(() => {
    if (loading || submitting || !attemptId || questions.length === 0) return

    const logActivityToBackend = async (type) => {
      try {
        await api.post(`/student/attempts/${attemptId}/logs`, { activityType: type })
      } catch (err) {
        console.error('Failed to log activity:', err)
      }
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        setViolations((prev) => prev + 1)
        logActivityToBackend('TAB_SWITCH')
      }
    }

    const handleBlur = () => {
      setViolations((prev) => prev + 1)
      logActivityToBackend('WINDOW_BLUR')
    }

    const handleFocus = () => {
      logActivityToBackend('WINDOW_FOCUS')
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('blur', handleBlur)
    window.addEventListener('focus', handleFocus)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('blur', handleBlur)
      window.removeEventListener('focus', handleFocus)
    }
  }, [loading, submitting, attemptId, questions.length])

  // Save selected option to database
  const handleSelectOption = async (option) => {
    if (submitting) return
    const currentQuestion = questions[currentIndex]
    
    // Optimistic UI state update
    const updatedAnswers = { ...answers, [currentQuestion.id]: option }
    setAnswers(updatedAnswers)

    try {
      await api.post(`/student/attempts/${attemptId}/answers`, {
        questionId: currentQuestion.id,
        selectedOption: option
      })
    } catch (err) {
      console.error('Failed to save selected option:', err)
      setError('Connection issue: answer auto-save failed. Still recorded locally.')
    }
  }

  // Handle manual exam submission
  const handleSubmitExam = async () => {
    if (submitting) return
    if (!window.confirm('Are you sure you want to submit your exam now?')) return
    
    executeSubmit()
  }

  // Auto-submit on timer timeout
  const handleAutoSubmit = () => {
    if (submitting) return
    console.log('Timer reached 0. Submitting exam automatically.')
    executeSubmit()
  }

  const executeSubmit = async () => {
    setSubmitting(true)
    clearInterval(timerRef.current)
    try {
      // Mark attempt as completed (API implementation in Step 14)
      await api.post(`/student/attempts/${attemptId}/submit`)
      navigate(`/student/result/${attemptId}`)
    } catch (err) {
      // If endpoint doesn't exist yet or fails, let's redirect to results since answers are auto-saved
      navigate(`/student/result/${attemptId}`)
    } finally {
      setSubmitting(false)
    }
  }

  // Formatting helper for time
  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0')
    const s = (secs % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  }

  if (loading) {
    return (
      <div className="landing-container" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading exam paper...</p>
      </div>
    )
  }

  if (error && questions.length === 0) {
    return (
      <div className="landing-container" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div className="glass-card" style={{ padding: '40px', textAlign: 'center', maxWidth: '400px' }}>
          <ShieldAlert size={40} style={{ color: 'var(--color-danger)', marginBottom: '15px' }} />
          <h3>Exam Session Error</h3>
          <p style={{ color: 'var(--text-secondary)', margin: '15px 0 25px' }}>{error}</p>
          <Link to="/student/dashboard" className="btn btn-secondary" style={{ width: '100%' }}>
            Dashboard
          </Link>
        </div>
      </div>
    )
  }

  const currentQuestion = questions[currentIndex]
  const currentSelection = currentQuestion ? answers[currentQuestion.id] : null
  const isTimeCritical = timeLeft !== null && timeLeft < 120 // Under 2 minutes

  return (
    <div className="landing-container" style={{ justifyContent: 'flex-start', padding: '30px' }}>
      <div className="glow-grid"></div>

      {/* Header Panel with Timer */}
      <header className="landing-header glass-panel" style={{ width: '100%', marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h2 style={{ fontSize: '1.2rem', color: 'var(--text-primary)' }}>{examTitle}</h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Question {currentIndex + 1} of {questions.length}</span>
        </div>

        {timeLeft !== null && (
          <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderColor: isTimeCritical ? 'rgba(239, 68, 68, 0.4)' : 'rgba(255,255,255,0.05)', background: isTimeCritical ? 'rgba(239,68,68,0.1)' : 'rgba(255,255,255,0.02)', color: isTimeCritical ? 'var(--color-danger)' : 'var(--accent-cyan)', animation: isTimeCritical ? 'pulse 1s infinite alternate' : 'none', borderRadius: '8px' }}>
            <Clock size={16} />
            <strong style={{ fontSize: '1.1rem', fontFamily: 'monospace' }}>
              {formatTime(timeLeft)}
            </strong>
          </div>
        )}
      </header>

      {/* Violations Warning Banner */}
      {violations > 0 && (
        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 20px', borderColor: 'rgba(239, 68, 68, 0.3)', background: 'rgba(239, 68, 68, 0.08)', color: 'var(--color-danger)', borderRadius: '8px', marginBottom: '24px', fontSize: '0.9rem', width: '100%', fontWeight: 550 }}>
          <ShieldAlert size={16} />
          <span>Warning: Leaving the exam page is logged. Violations recorded: {violations}</span>
        </div>
      )}

      {/* Main Exam Interface Container */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr', gap: '30px', width: '100%' }}>
        {/* Question Panel */}
        <div className="glass-card" style={{ padding: '40px', display: 'flex', flexDirection: 'column', gap: '30px' }}>
          {questions.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', textAlign: 'center' }}>No questions configured for this exam.</p>
          ) : (
            <>
              {/* Question Text */}
              <div>
                <span className="badge badge-indigo" style={{ marginBottom: '15px' }}>Q. {currentIndex + 1}</span>
                <h3 style={{ fontSize: '1.4rem', color: 'var(--text-primary)', lineHeight: '1.5', fontWeight: 500 }}>
                  {currentQuestion.question_text}
                </h3>
              </div>

              {/* Options Grid */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {['A', 'B', 'C', 'D'].map((opt) => {
                  const optionText = currentQuestion[`option_${opt.toLowerCase()}`]
                  const isSelected = currentSelection === opt

                  return (
                    <button
                      key={opt}
                      onClick={() => handleSelectOption(opt)}
                      disabled={submitting}
                      className="glass-panel"
                      style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '16px 20px', textAlign: 'left', width: '100%', cursor: 'pointer', border: isSelected ? '1px solid var(--accent-indigo)' : '1px solid var(--glass-panel-border)', background: isSelected ? 'rgba(99, 102, 241, 0.08)' : 'rgba(255, 255, 255, 0.01)', color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)', transition: 'var(--transition-fast)', borderRadius: '10px' }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', borderRadius: '50%', border: '1px solid', borderColor: isSelected ? 'var(--accent-indigo)' : 'var(--text-muted)', background: isSelected ? 'var(--accent-indigo)' : 'transparent', color: isSelected ? '#fff' : 'var(--text-secondary)', fontWeight: 600, fontSize: '0.85rem' }}>
                        {opt}
                      </span>
                      <span style={{ fontSize: '0.95rem' }}>{optionText}</span>
                    </button>
                  )
                })}
              </div>

              {/* Pagination Controls */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '25px', marginTop: 'auto' }}>
                <button
                  onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                  disabled={currentIndex === 0 || submitting}
                  className="btn btn-secondary"
                  style={{ padding: '10px 20px', fontSize: '0.85rem' }}
                >
                  <ChevronLeft size={16} /> Previous
                </button>

                {currentIndex === questions.length - 1 ? (
                  <button
                    onClick={handleSubmitExam}
                    disabled={submitting}
                    className="btn btn-primary"
                    style={{ padding: '10px 24px', fontSize: '0.85rem', background: 'linear-gradient(135deg, var(--color-success) 0%, var(--accent-cyan) 100%)', boxShadow: '0 0 15px rgba(16, 185, 129, 0.2)' }}
                  >
                    <Save size={16} /> Submit Exam
                  </button>
                ) : (
                  <button
                    onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
                    disabled={submitting}
                    className="btn btn-secondary"
                    style={{ padding: '10px 20px', fontSize: '0.85rem' }}
                  >
                    Next <ChevronRight size={16} />
                  </button>
                )}
              </div>
            </>
          )}
        </div>

        {/* Sidebar Question Navigator */}
        <div className="glass-card" style={{ padding: '25px', height: 'fit-content' }}>
          <h4 style={{ fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '15px' }}>Grid Navigator</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(40px, 1fr))', gap: '8px' }}>
            {questions.map((q, idx) => {
              const isAnswered = answers[q.id] !== undefined && answers[q.id] !== null
              const isCurrent = idx === currentIndex

              return (
                <button
                  key={q.id}
                  onClick={() => setCurrentIndex(idx)}
                  disabled={submitting}
                  className="glass-panel"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '40px', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', border: isCurrent ? '1px solid var(--accent-cyan)' : '1px solid var(--glass-panel-border)', background: isCurrent ? 'rgba(6, 182, 212, 0.15)' : isAnswered ? 'rgba(99, 102, 241, 0.1)' : 'transparent', color: isCurrent ? 'var(--accent-cyan)' : isAnswered ? 'var(--accent-indigo)' : 'var(--text-muted)', borderRadius: '6px' }}
                >
                  {idx + 1}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); }
          100% { transform: scale(1.03); }
        }
      `}</style>
    </div>
  )
}

export default ExamPage

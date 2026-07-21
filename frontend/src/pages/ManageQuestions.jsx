import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Plus, Edit3, Trash2, HelpCircle, Save, AlertCircle } from 'lucide-react'
import api from '../services/api'

function ManageQuestions() {
  const { examId } = useParams()

  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Form states
  const [editId, setEditId] = useState(null)
  const [questionText, setQuestionText] = useState('')
  const [optionA, setOptionA] = useState('')
  const [optionB, setOptionB] = useState('')
  const [optionC, setOptionC] = useState('')
  const [optionD, setOptionD] = useState('')
  const [correctOption, setCorrectOption] = useState('A')

  const fetchQuestions = async () => {
    try {
      setLoading(true)
      const res = await api.get(`/instructor/exams/${examId}/questions`)
      if (res.data.success) {
        setQuestions(res.data.questions)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch questions.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchQuestions()
  }, [examId])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    const payload = {
      question_text: questionText,
      option_a: optionA,
      option_b: optionB,
      option_c: optionC,
      option_d: optionD,
      correct_option: correctOption
    }

    try {
      if (editId) {
        // Edit Question
        const res = await api.put(`/instructor/questions/${editId}`, payload)
        if (res.data.success) {
          setSuccess('Question updated successfully!')
          setEditId(null)
        }
      } else {
        // Create Question
        const res = await api.post(`/instructor/exams/${examId}/questions`, payload)
        if (res.data.success) {
          setSuccess('Question added successfully!')
        }
      }

      // Reset fields
      setQuestionText('')
      setOptionA('')
      setOptionB('')
      setOptionC('')
      setOptionD('')
      setCorrectOption('A')
      fetchQuestions()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save question.')
    }
  }

  const handleEditSelect = (q) => {
    setEditId(q.id)
    setQuestionText(q.question_text)
    setOptionA(q.option_a)
    setOptionB(q.option_b)
    setOptionC(q.option_c)
    setOptionD(q.option_d)
    setCorrectOption(q.correct_option)
    setError('')
    setSuccess('')
  }

  const handleDeleteQuestion = async (qId) => {
    if (!window.confirm('Are you sure you want to delete this question?')) return
    try {
      const res = await api.delete(`/instructor/questions/${qId}`)
      if (res.data.success) {
        setSuccess('Question deleted successfully.')
        fetchQuestions()
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete question.')
    }
  }

  const handleCancelEdit = () => {
    setEditId(null)
    setQuestionText('')
    setOptionA('')
    setOptionB('')
    setOptionC('')
    setOptionD('')
    setCorrectOption('A')
  }

  return (
    <div className="landing-container" style={{ justifyContent: 'flex-start', padding: '30px' }}>
      <div className="glow-grid"></div>

      <header className="landing-header glass-panel" style={{ width: '100%', marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to="/instructor/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
        <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Questions Configuration</span>
      </header>

      {error && (
        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', borderColor: 'rgba(239, 68, 68, 0.2)', background: 'rgba(239, 68, 68, 0.05)', color: 'var(--color-danger)', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem', width: '100%' }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', borderColor: 'rgba(16, 185, 129, 0.2)', background: 'rgba(16, 185, 129, 0.05)', color: 'var(--color-success)', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem', width: '100%' }}>
          <span>{success}</span>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '30px', width: '100%' }}>
        {/* Add/Edit Form */}
        <div className="glass-card" style={{ padding: '30px', height: 'fit-content' }}>
          <h3>{editId ? 'Edit MCQ Question' : 'Add MCQ Question'}</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '20px' }}>Configure multiple choices and correct grading key.</p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Question text</label>
              <textarea
                placeholder="Type your question prompt here..."
                rows="3"
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--card-border)', color: 'var(--text-primary)', fontSize: '0.95rem', resize: 'vertical' }}
                required
              />
            </div>

            {['A', 'B', 'C', 'D'].map((opt) => {
              const val = opt === 'A' ? optionA : opt === 'B' ? optionB : opt === 'C' ? optionC : optionD
              const setVal = opt === 'A' ? setOptionA : opt === 'B' ? setOptionB : opt === 'C' ? setOptionC : setOptionD
              return (
                <div key={opt} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Option {opt}</label>
                  <input
                    type="text"
                    placeholder={`Answer option ${opt}...`}
                    value={val}
                    onChange={(e) => setVal(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--card-border)', color: 'var(--text-primary)', fontSize: '0.95rem' }}
                    required
                  />
                </div>
              )
            })}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Correct Option Key</label>
              <select
                value={correctOption}
                onChange={(e) => setCorrectOption(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: '#11121c', border: '1px solid var(--card-border)', color: 'var(--text-primary)', fontSize: '0.95rem', cursor: 'pointer' }}
              >
                <option value="A">Option A</option>
                <option value="B">Option B</option>
                <option value="C">Option C</option>
                <option value="D">Option D</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <button type="submit" className="btn btn-primary" style={{ flex: 1, padding: '12px' }}>
                <Save size={16} /> {editId ? 'Update Question' : 'Save Question'}
              </button>
              {editId && (
                <button type="button" onClick={handleCancelEdit} className="btn btn-secondary" style={{ padding: '12px' }}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Existing Questions list */}
        <div className="glass-card" style={{ padding: '30px' }}>
          <h3>Exam Question Pool</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '20px' }}>List of questions added to this test.</p>

          {loading ? (
            <p style={{ color: 'var(--text-muted)' }}>Loading questions pool...</p>
          ) : questions.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No questions added to this exam yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxHeight: '600px', overflowY: 'auto', paddingRight: '5px' }}>
              {questions.map((q, idx) => (
                <div key={q.id} className="glass-panel" style={{ padding: '20px', position: 'relative' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                    <span className="badge badge-indigo">Question {idx + 1}</span>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={() => handleEditSelect(q)} className="btn btn-secondary" style={{ padding: '6px', minWidth: 0 }}>
                        <Edit3 size={12} />
                      </button>
                      <button onClick={() => handleDeleteQuestion(q.id)} className="btn btn-secondary" style={{ padding: '6px', minWidth: 0, color: 'var(--color-danger)', borderColor: 'rgba(239, 68, 68, 0.2)' }}>
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>

                  <h4 style={{ fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '10px', lineHeight: '1.4' }}>{q.question_text}</h4>
                  
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                    <span>A: {q.option_a}</span>
                    <span>B: {q.option_b}</span>
                    <span>C: {q.option_c}</span>
                    <span>D: {q.option_d}</span>
                  </div>

                  <div style={{ marginTop: '12px', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '8px', fontSize: '0.8rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Correct Key: </span>
                    <strong style={{ color: 'var(--color-success)' }}>Option {q.correct_option}</strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ManageQuestions

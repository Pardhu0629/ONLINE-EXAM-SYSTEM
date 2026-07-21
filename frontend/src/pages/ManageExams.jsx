import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, BookOpen, Clock, AlertCircle, Edit3 } from 'lucide-react'
import api from '../services/api'

function ManageExams() {
  const navigate = useNavigate()

  const [exams, setExams] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Form Fields
  const [editId, setEditId] = useState(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [duration, setDuration] = useState('')

  const fetchExams = async () => {
    try {
      setLoading(true)
      const res = await api.get('/instructor/exams')
      if (res.data.success) {
        setExams(res.data.exams)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load exams.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchExams()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!title.trim() || !duration) {
      setError('Title and duration are required.')
      return
    }

    try {
      if (editId) {
        // Update Exam
        const res = await api.put(`/instructor/exams/${editId}`, {
          title,
          description,
          duration_minutes: parseInt(duration, 10)
        })
        if (res.data.success) {
          setSuccess('Exam updated successfully!')
          setEditId(null)
        }
      } else {
        // Create Exam
        const res = await api.post('/instructor/exams', {
          title,
          description,
          duration_minutes: parseInt(duration, 10)
        })
        if (res.data.success) {
          setSuccess('Exam created successfully!')
        }
      }
      
      // Reset Form
      setTitle('')
      setDescription('')
      setDuration('')
      fetchExams()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save exam.')
    }
  }

  const handleEditSelect = (exam) => {
    setEditId(exam.id)
    setTitle(exam.title)
    setDescription(exam.description || '')
    setDuration(exam.duration_minutes)
    setError('')
    setSuccess('')
  }

  const handleCancelEdit = () => {
    setEditId(null)
    setTitle('')
    setDescription('')
    setDuration('')
  }

  return (
    <div className="landing-container" style={{ justifyContent: 'flex-start', padding: '30px' }}>
      <div className="glow-grid"></div>

      <header className="landing-header glass-panel" style={{ width: '100%', marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to="/instructor/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
        <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Exam Config</span>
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
        {/* Exam creation / Edit Form */}
        <div className="glass-card" style={{ padding: '30px', height: 'fit-content' }}>
          <h3>{editId ? 'Edit Examination' : 'Create New Examination'}</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '20px' }}>
            Set titles, custom instructions, and time limit durations.
          </p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Exam Title</label>
              <input
                type="text"
                placeholder="e.g. Midterm Physics Exam"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--card-border)', color: 'var(--text-primary)', fontSize: '0.95rem' }}
                required
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Description / Instructions</label>
              <textarea
                placeholder="Instructions displayed before students begin..."
                rows="4"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--card-border)', color: 'var(--text-primary)', fontSize: '0.95rem', resize: 'vertical' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Duration (Minutes)</label>
              <input
                type="number"
                placeholder="e.g. 60"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--card-border)', color: 'var(--text-primary)', fontSize: '0.95rem' }}
                required
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <button type="submit" className="btn btn-primary" style={{ flex: 1, padding: '12px' }}>
                {editId ? 'Save Changes' : 'Create Exam'}
              </button>
              {editId && (
                <button type="button" onClick={handleCancelEdit} className="btn btn-secondary" style={{ padding: '12px' }}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Existing Exams Quick-List for editing selection */}
        <div className="glass-card" style={{ padding: '30px' }}>
          <h3>Existing Exams</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '20px' }}>
            Select an exam below to quickly modify its title and duration configurations.
          </p>

          {loading ? (
            <p style={{ color: 'var(--text-muted)' }}>Loading exams...</p>
          ) : exams.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No exams configured yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {exams.map((exam) => (
                <div key={exam.id} className="glass-panel" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h4 style={{ fontSize: '1rem', color: 'var(--text-primary)' }}>{exam.title}</h4>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                      <Clock size={12} /> {exam.duration_minutes} mins
                    </span>
                  </div>
                  <button onClick={() => handleEditSelect(exam)} className="btn btn-secondary" style={{ padding: '8px 12px', fontSize: '0.8rem' }}>
                    <Edit3 size={12} style={{ marginRight: '4px' }} /> Edit
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ManageExams

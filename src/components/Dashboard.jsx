import React, { useState, useEffect } from 'react'
import { supabase } from '../utils/supabaseClient'
import { useNavigate } from 'react-router-dom'

function Dashboard() {
  const [consultations, setConsultations] = useState([])
  const [loading, setLoading] = useState(true)
  const [userName, setUserName] = useState('')
  const [stats, setStats] = useState({ total: 0, pending: 0, confirmed: 0, completed: 0 })
  const [showConfirm, setShowConfirm] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    checkUser()
    fetchConsultations()
  }, [])

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) navigate('/login')
    else {
      const { data } = await supabase.from('clients').select('full_name').eq('id', user.id).single()
      if (data) setUserName(data.full_name)
    }
  }

  const fetchConsultations = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('consultations')
        .select('*, lawyers(name, specialty, hourly_rate)')
        .eq('client_id', user.id)
        .order('consultation_date', { ascending: false })

      setConsultations(data || [])
      
      const pending = data?.filter(c => c.status === 'pending').length || 0
      const confirmed = data?.filter(c => c.status === 'confirmed').length || 0
      const completed = data?.filter(c => c.status === 'done').length || 0
      setStats({ total: data?.length || 0, pending, confirmed, completed })
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (consultationId) => {
    setDeleting(true)
    try {
      // Step 1: Get the consultation to find the file
      const { data: consultation, error: fetchError } = await supabase
        .from('consultations')
        .select('proof_file_url')
        .eq('id', consultationId)
        .single()

      if (fetchError) throw fetchError

      // Step 2: Delete from database
      const { error: deleteError } = await supabase
        .from('consultations')
        .delete()
        .eq('id', consultationId)

      if (deleteError) throw deleteError

      // Step 3: Delete file from storage if it exists
      if (consultation?.proof_file_url) {
        const urlParts = consultation.proof_file_url.split('/')
        const fileName = urlParts[urlParts.length - 1]
        const filePath = `${consultationId}/${fileName}`
        
        const { error: storageError } = await supabase.storage
          .from('proof_documents')
          .remove([filePath])
        
        if (storageError) console.log('Storage delete error:', storageError)
      }

      // Step 4: Refresh the list
      await fetchConsultations()
      setShowConfirm(null)
      
      alert('✓ Consultation permanently deleted')
    } catch (err) {
      console.error('Delete error:', err)
      alert('Failed to delete: ' + err.message)
    } finally {
      setDeleting(false)
    }
  }

  const getStatusBadge = (status) => {
    const badges = {
      pending: { class: 'badge-pending', text: 'Under Review' },
      confirmed: { class: 'badge-confirmed', text: 'Confirmed' },
      done: { class: 'badge-completed', text: 'Completed' }
    }
    return badges[status] || { class: 'badge-pending', text: status }
  }

  if (loading) return <div className="loading-container"><div className="loading-spinner"></div></div>

  const firstName = userName.split(' ')[0] || 'Counselor'

  return (
    <div className="dashboard-professional">
      <div className="dashboard-header">
        <div>
          <h1 style={{ color: '#c9a03d' }}>
            Welcome back,{' '}
            <span style={{ 
              color: '#c9a03d', 
              fontWeight: '700',
              background: 'transparent',
              display: 'inline-block'
            }}>
              {firstName}
            </span>
          </h1>
          <p style={{ color: '#64748b', marginTop: '8px' }}>Manage your legal consultations and case files</p>
        </div>
        <button onClick={() => navigate('/lawyers')} className="btn-primary">+ New Consultation</button>
      </div>

      <div className="stats-grid">
        <div className="stat-card"><div className="stat-value">{stats.total}</div><div className="stat-label">Total Cases</div></div>
        <div className="stat-card"><div className="stat-value">{stats.pending}</div><div className="stat-label">Under Review</div></div>
        <div className="stat-card"><div className="stat-value">{stats.confirmed}</div><div className="stat-label">Confirmed</div></div>
        <div className="stat-card"><div className="stat-value">{stats.completed}</div><div className="stat-label">Resolved</div></div>
      </div>

      <div className="cases-section">
        <h2>Recent Consultations</h2>
        {consultations.length === 0 ? (
          <div className="empty-state">
            <p>No consultations scheduled</p>
            <button onClick={() => navigate('/lawyers')} className="btn-outline">Browse Lawyers</button>
          </div>
        ) : (
          <div className="cases-table">
            {consultations.map(consultation => {
              const badge = getStatusBadge(consultation.status)
              return (
                <div key={consultation.id} className="case-row">
                  <div className="case-lawyer">
                    <strong>{consultation.lawyers?.name}</strong>
                    <span>{consultation.lawyers?.specialty}</span>
                  </div>
                  <div className="case-date">{new Date(consultation.consultation_date).toLocaleDateString()}</div>
                  <div className="case-status"><span className={`status-badge ${badge.class}`}>{badge.text}</span></div>
                  <div className="case-actions">
                    {consultation.proof_file_url && (
                      <a href={consultation.proof_file_url} target="_blank" rel="noopener noreferrer" className="case-link">View Document</a>
                    )}
                  </div>
                  <div className="case-delete">
                    {showConfirm === consultation.id ? (
                      <div className="delete-confirm-buttons">
                        <span className="confirm-text">Delete?</span>
                        <button
                          onClick={() => handleDelete(consultation.id)}
                          disabled={deleting}
                          className="confirm-yes-btn"
                        >
                          Yes
                        </button>
                        <button
                          onClick={() => setShowConfirm(null)}
                          className="confirm-no-btn"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setShowConfirm(consultation.id)}
                        className="delete-btn"
                      >
                        🗑️ Delete
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
import React, { useState, useEffect } from 'react'
import { supabase } from '../utils/supabaseClient'
import { useNavigate } from 'react-router-dom'

function Dashboard() {
  const [consultations, setConsultations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [userName, setUserName] = useState('')
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    confirmed: 0,
    completed: 0
  })
  const navigate = useNavigate()

  useEffect(() => {
    checkUser()
    fetchConsultations()
  }, [])

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      navigate('/login')
    } else {
      const { data: clientData } = await supabase
        .from('clients')
        .select('full_name')
        .eq('id', user.id)
        .single()
      
      if (clientData) {
        setUserName(clientData.full_name)
      }
    }
  }

  const fetchConsultations = async () => {
    try {
      setLoading(true)
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        navigate('/login')
        return
      }

      const { data, error } = await supabase
        .from('consultations')
        .select(`
          *,
          lawyers (
            id,
            name,
            specialty,
            hourly_rate
          )
        `)
        .eq('client_id', user.id)
        .order('consultation_date', { ascending: false })

      if (error) throw error
      
      setConsultations(data || [])
      
      // Calculate stats
      const pending = data?.filter(c => c.status === 'pending').length || 0
      const confirmed = data?.filter(c => c.status === 'confirmed').length || 0
      const completed = data?.filter(c => c.status === 'done').length || 0
      
      setStats({
        total: data?.length || 0,
        pending,
        confirmed,
        completed
      })
      
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const getStatusConfig = (status) => {
    switch(status) {
      case 'pending':
        return { 
          label: 'Pending Review', 
          color: '#d97706', 
          bg: '#fef3c7',
          border: '#f59e0b',
          icon: '⏳'
        }
      case 'confirmed':
        return { 
          label: 'Confirmed', 
          color: '#059669', 
          bg: '#d1fae5',
          border: '#10b981',
          icon: '✓'
        }
      case 'done':
        return { 
          label: 'Completed', 
          color: '#4f46e5', 
          bg: '#e0e7ff',
          border: '#6366f1',
          icon: '✗'
        }
      default:
        return { 
          label: status, 
          color: '#6b7280', 
          bg: '#f3f4f6',
          border: '#9ca3af',
          icon: '●'
        }
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getDaysUntil = (dateString) => {
    const consultDate = new Date(dateString)
    const today = new Date()
    const diffTime = consultDate - today
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays < 0) return 'Past'
    if (diffDays === 0) return 'Today'
    if (diffDays === 1) return 'Tomorrow'
    return `${diffDays} days`
  }

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading your legal consultations...</p>
      </div>
    )
  }

  return (
    <div className="dashboard-professional">
      {/* Header Section */}
      <div className="dashboard-professional-header">
        <div className="header-left">
          <h1 className="welcome-title">
            Welcome back, <span className="user-name">{userName || 'Client'}</span>
          </h1>
          <p className="welcome-subtitle">Manage your legal consultations and case documents</p>
        </div>
        <button 
          className="new-case-btn"
          onClick={() => navigate('/lawyers')}
        >
          <span className="btn-icon">+</span>
          New Consultation
        </button>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid-professional">
        <div className="stat-card-professional total">
          <div className="stat-icon">📋</div>
          <div className="stat-content">
            <div className="stat-number">{stats.total}</div>
            <div className="stat-label">Total Consultations</div>
          </div>
        </div>
        <div className="stat-card-professional pending">
          <div className="stat-icon">⏳</div>
          <div className="stat-content">
            <div className="stat-number">{stats.pending}</div>
            <div className="stat-label">Pending Review</div>
          </div>
        </div>
        <div className="stat-card-professional confirmed">
          <div className="stat-icon">✓</div>
          <div className="stat-content">
            <div className="stat-number">{stats.confirmed}</div>
            <div className="stat-label">Confirmed</div>
          </div>
        </div>
        <div className="stat-card-professional completed">
          <div className="stat-icon">✗</div>
          <div className="stat-content">
            <div className="stat-number">{stats.completed}</div>
            <div className="stat-label">Completed</div>
          </div>
        </div>
      </div>

      {error && (
        <div className="error-alert">
          <span className="alert-icon">⚠️</span>
          <span className="alert-message">{error}</span>
        </div>
      )}

      {/* Consultations Section */}
      <div className="consultations-section-professional">
        <div className="section-header">
          <h2>Recent Consultations</h2>
          <span className="section-badge">{consultations.length} cases</span>
        </div>

        {consultations.length === 0 ? (
          <div className="empty-state-professional">
            <div className="empty-icon">⚖️</div>
            <h3>No consultations yet</h3>
            <p>Start by booking your first legal consultation with one of our expert lawyers.</p>
            <button onClick={() => navigate('/lawyers')} className="empty-state-btn">
              Browse Lawyers
            </button>
          </div>
        ) : (
          <div className="consultations-table">
            {consultations.map((consultation) => {
              const statusConfig = getStatusConfig(consultation.status)
              return (
                <div key={consultation.id} className="consultation-row">
                  <div className="consultation-status">
                    <div 
                      className="status-indicator"
                      style={{ backgroundColor: statusConfig.color }}
                    ></div>
                    <span className="status-text" style={{ color: statusConfig.color }}>
                      {statusConfig.icon} {statusConfig.label}
                    </span>
                  </div>
                  
                  <div className="consultation-lawyer">
                    <div className="lawyer-avatar-professional">
                      <span>👨‍⚖️</span>
                    </div>
                    <div className="lawyer-details">
                      <h4>{consultation.lawyers?.name || 'Lawyer'}</h4>
                      <span className="lawyer-specialty-professional">
                        {consultation.lawyers?.specialty || 'Legal Expert'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="consultation-datetime">
                    <div className="datetime-icon">📅</div>
                    <div>
                      <div className="datetime-main">{formatDate(consultation.consultation_date)}</div>
                      <div className="datetime-tag">{getDaysUntil(consultation.consultation_date)}</div>
                    </div>
                  </div>
                  
                  <div className="consultation-rate">
                    <span className="rate-label">Hourly Rate</span>
                    <span className="rate-value">${consultation.lawyers?.hourly_rate || 0}</span>
                  </div>
                  
                  <div className="consultation-document">
                    {consultation.proof_file_url ? (
                      <a 
                        href={consultation.proof_file_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="document-link"
                      >
                        📄 View Document
                      </a>
                    ) : (
                      <span className="no-document">No document</span>
                    )}
                  </div>
                  
                  <div className="consultation-actions">
                    <button 
                      className="view-details-btn"
                      onClick={() => alert(`Consultation ID: ${consultation.id}\nStatus: ${statusConfig.label}\nDate: ${formatDate(consultation.consultation_date)}`)}
                    >
                      Details
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Legal Notice */}
      <div className="legal-notice">
        <p>⚖️ All consultations are confidential and protected by attorney-client privilege.</p>
      </div>
    </div>
  )
}

export default Dashboard
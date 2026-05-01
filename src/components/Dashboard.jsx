import React, { useState, useEffect } from 'react'
import { supabase } from '../utils/supabaseClient'
import { useNavigate } from 'react-router-dom'

function Dashboard() {
  const [consultations, setConsultations] = useState([])
  const [loading, setLoading] = useState(true)
  const [userName, setUserName] = useState('')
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
      
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    switch(status) {
      case 'pending': return 'orange'
      case 'confirmed': return 'green'
      case 'done': return 'blue'
      default: return 'gray'
    }
  }

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '50px' }}>Loading...</div>
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
      <h1>Welcome back, {userName || 'Client'}!</h1>
      <p>Your legal consultations</p>
      
      {consultations.length === 0 ? (
        <p>No consultations yet. <button onClick={() => navigate('/lawyers')}>Book one now</button></p>
      ) : (
        consultations.map(consultation => (
          <div key={consultation.id} style={{ border: '1px solid #ddd', margin: '10px 0', padding: '15px', borderRadius: '8px' }}>
            <h3>{consultation.lawyers?.name || 'Lawyer'}</h3>
            <p>Specialty: {consultation.lawyers?.specialty}</p>
            <p>Date: {new Date(consultation.consultation_date).toLocaleString()}</p>
            <p>Status: <span style={{ color: getStatusColor(consultation.status) }}>{consultation.status}</span></p>
            {consultation.proof_file_url && (
              <a href={consultation.proof_file_url} target="_blank" rel="noopener noreferrer">View Document</a>
            )}
          </div>
        ))
      )}
    </div>
  )
}

export default Dashboard
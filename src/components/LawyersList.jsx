import React, { useState, useEffect } from 'react'
import { supabase } from '../utils/supabaseClient'
import { useNavigate } from 'react-router-dom'

function LawyersList() {
  const [lawyers, setLawyers] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    fetchLawyers()
  }, [])

  const fetchLawyers = async () => {
    try {
      const { data, error } = await supabase
        .from('lawyers')
        .select('*')
        .order('name')

      if (error) throw error
      setLawyers(data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleConsult = (lawyerId) => {
    navigate(`/new-consultation?lawyerId=${lawyerId}`)
  }

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '50px' }}>Loading lawyers...</div>
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
      <h1>Our Lawyers</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
        {lawyers.map(lawyer => (
          <div key={lawyer.id} style={{ border: '1px solid #ddd', padding: '20px', borderRadius: '8px' }}>
            <h3>{lawyer.name}</h3>
            <p><strong>{lawyer.specialty}</strong></p>
            <p>{lawyer.bio}</p>
            <p>Rate: ${lawyer.hourly_rate}/hour</p>
            <button 
              onClick={() => handleConsult(lawyer.id)}
              style={{ background: '#667eea', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '5px', cursor: 'pointer' }}
            >
              Book Consultation
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default LawyersList
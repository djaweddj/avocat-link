import React, { useState, useEffect } from 'react'
import { supabase } from '../utils/supabaseClient'
import { useNavigate } from 'react-router-dom'

function LawyersList() {
  const [lawyers, setLawyers] = useState([])
  const [filteredLawyers, setFilteredLawyers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedSpecialty, setSelectedSpecialty] = useState('')
  const [specialties, setSpecialties] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    fetchLawyers()
  }, [])

  useEffect(() => {
    filterLawyers()
  }, [searchTerm, selectedSpecialty, lawyers])

  const fetchLawyers = async () => {
    try {
      const { data, error } = await supabase
        .from('lawyers')
        .select('*')
        .order('name')

      if (error) throw error
      setLawyers(data || [])
      setFilteredLawyers(data || [])
      
      const uniqueSpecialties = [...new Set(data.map(lawyer => lawyer.specialty).filter(Boolean))]
      setSpecialties(uniqueSpecialties)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const filterLawyers = () => {
    let filtered = [...lawyers]
    if (searchTerm) {
      filtered = filtered.filter(lawyer =>
        lawyer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lawyer.specialty?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }
    if (selectedSpecialty) {
      filtered = filtered.filter(lawyer => lawyer.specialty === selectedSpecialty)
    }
    setFilteredLawyers(filtered)
  }

  const handleConsult = (lawyerId) => {
    navigate(`/new-consultation?lawyerId=${lawyerId}`)
  }

  if (loading) {
    return <div className="loading-container"><div className="loading-spinner"></div></div>
  }

  return (
    <div className="lawyers-professional">
      <div className="lawyers-header">
        <div className="lawyers-header-content">
          <h1>Our Legal Experts</h1>
          <p>Experienced attorneys specializing in various areas of law</p>
        </div>
      </div>

      <div className="lawyers-filters">
        <div className="search-bar-professional">
          <input
            type="text"
            placeholder="Search by name or specialty..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-select">
          <select value={selectedSpecialty} onChange={(e) => setSelectedSpecialty(e.target.value)}>
            <option value="">All Specialties</option>
            {specialties.map((specialty, index) => (
              <option key={index} value={specialty}>{specialty}</option>
            ))}
          </select>
        </div>
      </div>

      {filteredLawyers.length === 0 ? (
        <div className="empty-state-lawyers">
          <p>No lawyers found matching your criteria</p>
        </div>
      ) : (
        <div className="lawyers-grid-professional">
          {filteredLawyers.map((lawyer) => (
            <div key={lawyer.id} className="lawyer-card-professional">
              <div className="lawyer-card-header">
                <div className="lawyer-avatar">
                  <span className="avatar-icon">⚖️</span>
                </div>
                <div className="lawyer-title">
                  <h3>{lawyer.name}</h3>
                  <span className="lawyer-specialty">{lawyer.specialty}</span>
                </div>
              </div>
              <div className="lawyer-card-body">
                <p className="lawyer-bio">{lawyer.bio || 'Experienced legal professional dedicated to providing expert counsel.'}</p>
                <div className="lawyer-rate">
                  <span className="rate-label">Hourly Rate</span>
                  <span className="rate-value">${lawyer.hourly_rate}/hr</span>
                </div>
              </div>
              <div className="lawyer-card-footer">
                <button onClick={() => handleConsult(lawyer.id)} className="consult-btn-professional">
                  Schedule Consultation
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default LawyersList
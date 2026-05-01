import React, { useState, useEffect } from 'react'
import { supabase } from '../utils/supabaseClient'
import { useNavigate } from 'react-router-dom'

function LawyersList() {
  const [lawyers, setLawyers] = useState([])
  const [filteredLawyers, setFilteredLawyers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedSpecialty, setSelectedSpecialty] = useState('')
  const [specialties, setSpecialties] = useState([])
  const [hoveredCard, setHoveredCard] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    fetchLawyers()
  }, [])

  useEffect(() => {
    filterLawyers()
  }, [searchTerm, selectedSpecialty, lawyers])

  const fetchLawyers = async () => {
    try {
      setLoading(true)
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
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const filterLawyers = () => {
    let filtered = [...lawyers]
    
    if (searchTerm) {
      filtered = filtered.filter(lawyer =>
        lawyer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lawyer.specialty?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lawyer.bio?.toLowerCase().includes(searchTerm.toLowerCase())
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

  const clearFilters = () => {
    setSearchTerm('')
    setSelectedSpecialty('')
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading legal experts...</p>
      </div>
    )
  }

  return (
    <div className="lawyers-container-modern">
      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">
            Find Your Perfect Legal Expert
          </h1>
          <p className="hero-subtitle">
            Connect with experienced lawyers who specialize in your legal needs
          </p>
          <div className="hero-stats">
            <div className="stat">
              <span className="stat-number">{lawyers.length}+</span>
              <span className="stat-label">Expert Lawyers</span>
            </div>
            <div className="stat">
              <span className="stat-number">24/7</span>
              <span className="stat-label">Support</span>
            </div>
            <div className="stat">
              <span className="stat-number">100%</span>
              <span className="stat-label">Confidential</span>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="filters-section-modern">
        <div className="filters-container">
          <div className="search-box">
            <i className="search-icon">🔍</i>
            <input
              type="text"
              placeholder="Search by name, specialty, or expertise..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          
          <div className="filter-group">
            <select
              value={selectedSpecialty}
              onChange={(e) => setSelectedSpecialty(e.target.value)}
              className="specialty-select"
            >
              <option value="">All Specialties</option>
              {specialties.map((specialty, index) => (
                <option key={index} value={specialty}>
                  {specialty}
                </option>
              ))}
            </select>
            
            {(searchTerm || selectedSpecialty) && (
              <button onClick={clearFilters} className="clear-btn">
                Clear Filters ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="error-banner">
          ⚠️ {error}
        </div>
      )}

      {/* Lawyers Grid */}
      {filteredLawyers.length === 0 ? (
        <div className="no-results-modern">
          <div className="no-results-icon">⚖️</div>
          <h3>No lawyers found</h3>
          <p>Try adjusting your search or filters</p>
          <button onClick={clearFilters} className="browse-btn">
            Browse All Lawyers
          </button>
        </div>
      ) : (
        <div className="lawyers-grid-modern">
          {filteredLawyers.map((lawyer, index) => (
            <div 
              key={lawyer.id} 
              className={`lawyer-card-modern ${hoveredCard === index ? 'hovered' : ''}`}
              onMouseEnter={() => setHoveredCard(index)}
              onMouseLeave={() => setHoveredCard(null)}
            >
              <div className="card-badge">
                <span className="badge-icon">⭐</span>
                <span className="badge-text">Top Rated</span>
              </div>
              
              <div className="card-header">
                <div className="lawyer-avatar-modern">
                  <div className="avatar-inner">
                    <span className="avatar-emoji">👨‍⚖️</span>
                  </div>
                </div>
                <div className="lawyer-info-modern">
                  <h3 className="lawyer-name">{lawyer.name}</h3>
                  <span className="specialty-tag">{lawyer.specialty || 'Legal Expert'}</span>
                </div>
              </div>

              <div className="card-body">
                <p className="lawyer-bio-modern">{lawyer.bio || 'Experienced legal professional dedicated to providing expert advice and representation.'}</p>
                
                <div className="stats-grid">
                  <div className="stat-item">
                    <span className="stat-icon">💰</span>
                    <div>
                      <div className="stat-label-small">Hourly Rate</div>
                      <div className="stat-value">${lawyer.hourly_rate}</div>
                    </div>
                  </div>
                  <div className="stat-item">
                    <span className="stat-icon">📅</span>
                    <div>
                      <div className="stat-label-small">Experience</div>
                      <div className="stat-value">{lawyer.experience_years || 10}+ years</div>
                    </div>
                  </div>
                  <div className="stat-item">
                    <span className="stat-icon">📋</span>
                    <div>
                      <div className="stat-label-small">Cases</div>
                      <div className="stat-value">{lawyer.cases_handled || 500}+</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card-footer">
                <button 
                  onClick={() => handleConsult(lawyer.id)} 
                  className="consult-btn-modern"
                >
                  <span>Book Consultation</span>
                  <span className="btn-arrow">→</span>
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
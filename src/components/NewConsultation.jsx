import React, { useState, useEffect } from 'react'
import { supabase } from '../utils/supabaseClient'
import { useNavigate, useLocation } from 'react-router-dom'

function NewConsultation() {
  const [lawyers, setLawyers] = useState([])
  const [selectedLawyer, setSelectedLawyer] = useState('')
  const [consultationDate, setConsultationDate] = useState('')
  const [consultationNotes, setConsultationNotes] = useState('')
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    fetchLawyers()
    const params = new URLSearchParams(location.search)
    const lawyerId = params.get('lawyerId')
    if (lawyerId) setSelectedLawyer(lawyerId)
  }, [location])

  const fetchLawyers = async () => {
    const { data, error } = await supabase
      .from('lawyers')
      .select('id, name, specialty, hourly_rate')
    
    if (!error && data) setLawyers(data)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      
      if (userError || !user) {
        throw new Error('User not authenticated. Please login again.')
      }

      console.log('Current user:', user.id)

      // Create consultation with explicit client_id
      const consultationData = {
        client_id: user.id,  // This MUST match the authenticated user's ID
        lawyer_id: selectedLawyer,
        consultation_date: consultationDate,
        notes: consultationNotes || '',
        status: 'pending'
      }

      console.log('Inserting consultation:', consultationData)

      const { data: consultation, error: consultationError } = await supabase
        .from('consultations')
        .insert([consultationData])
        .select()
        .single()

      if (consultationError) {
        console.error('Consultation error:', consultationError)
        throw new Error(`Insert failed: ${consultationError.message}`)
      }

      console.log('Consultation created:', consultation)

      // Handle file upload if present
      if (file && consultation) {
        setUploading(true)
        const fileExt = file.name.split('.').pop()
        const fileName = `${user.id}/${consultation.id}/${Date.now()}.${fileExt}`
        
        const { error: uploadError } = await supabase.storage
          .from('proof_documents')
          .upload(fileName, file)

        if (uploadError) {
          console.error('Upload error:', uploadError)
        } else {
          // Get public URL and update consultation
          const { data: { publicUrl } } = supabase.storage
            .from('proof_documents')
            .getPublicUrl(fileName)
          
          await supabase
            .from('consultations')
            .update({ proof_file_url: publicUrl })
            .eq('id', consultation.id)
        }
        setUploading(false)
      }

      setSuccess('Consultation booked successfully! Redirecting...')
      
      setTimeout(() => {
        navigate('/dashboard')
      }, 2000)

    } catch (err) {
      console.error('Submit error:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="consultation-container">
      <div className="consultation-form-wrapper">
        <div className="form-header">
          <span className="form-icon">⚖️</span>
          <h1>Book a Legal Consultation</h1>
          <p>Schedule a confidential consultation with our legal experts</p>
        </div>

        <form onSubmit={handleSubmit} className="consultation-form">
          <div className="form-group">
            <label>Select Lawyer *</label>
            <select
              value={selectedLawyer}
              onChange={(e) => setSelectedLawyer(e.target.value)}
              required
              className="form-select"
            >
              <option value="">Choose a lawyer...</option>
              {lawyers.map(lawyer => (
                <option key={lawyer.id} value={lawyer.id}>
                  {lawyer.name} - {lawyer.specialty} (${lawyer.hourly_rate}/hour)
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Consultation Date & Time *</label>
            <input
              type="datetime-local"
              value={consultationDate}
              onChange={(e) => setConsultationDate(e.target.value)}
              required
              min={new Date().toISOString().slice(0, 16)}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Case Description / Notes</label>
            <textarea
              value={consultationNotes}
              onChange={(e) => setConsultationNotes(e.target.value)}
              placeholder="Briefly describe your legal issue..."
              rows="4"
              className="form-textarea"
            />
          </div>

          <div className="form-group">
            <label>Legal Document (PDF)</label>
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setFile(e.target.files[0])}
              className="file-input"
            />
            <small>Upload case documents, evidence, or contracts (PDF only, max 5MB)</small>
          </div>

          {error && (
            <div className="error-message">
              ❌ {error}
            </div>
          )}

          {success && (
            <div className="success-message">
              ✅ {success}
            </div>
          )}

          <div className="form-actions">
            <button 
              type="button" 
              onClick={() => navigate('/lawyers')}
              className="cancel-btn"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={loading || uploading}
              className="submit-btn"
            >
              {loading ? 'Booking...' : uploading ? 'Uploading...' : 'Book Consultation →'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default NewConsultation
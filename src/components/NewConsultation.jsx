import React, { useState, useEffect } from 'react'
import { supabase } from '../utils/supabaseClient'
import { useNavigate, useLocation } from 'react-router-dom'

function NewConsultation() {
  const [lawyers, setLawyers] = useState([])
  const [selectedLawyer, setSelectedLawyer] = useState('')
  const [consultationDate, setConsultationDate] = useState('')
  const [consultationNotes, setConsultationNotes] = useState('')
  const [file, setFile] = useState(null)
  const [fileName, setFileName] = useState('')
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
    const { data } = await supabase.from('lawyers').select('id, name, specialty, hourly_rate')
    if (data) setLawyers(data)
  }

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      if (selectedFile.type !== 'application/pdf') {
        setError('Please upload a PDF file')
        return
      }
      if (selectedFile.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB')
        return
      }
      setFile(selectedFile)
      setFileName(selectedFile.name)
      setError('')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('User not authenticated')

      const { data: consultation, error: consultationError } = await supabase
        .from('consultations')
        .insert([{
          client_id: user.id,
          lawyer_id: selectedLawyer,
          consultation_date: consultationDate,
          notes: consultationNotes,
          status: 'pending'
        }])
        .select()
        .single()

      if (consultationError) throw consultationError

      if (file && consultation) {
        const fileExt = file.name.split('.').pop()
        const filePath = `${user.id}/${consultation.id}/${Date.now()}.${fileExt}`
        const { error: uploadError } = await supabase.storage
          .from('proof_documents')
          .upload(filePath, file)
        
        if (!uploadError) {
          const { data: { publicUrl } } = supabase.storage.from('proof_documents').getPublicUrl(filePath)
          await supabase.from('consultations').update({ proof_file_url: publicUrl }).eq('id', consultation.id)
        }
      }

      setSuccess('Consultation scheduled successfully!')
      setTimeout(() => navigate('/dashboard'), 2000)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const selectedLawyerDetails = lawyers.find(l => l.id === selectedLawyer)

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0e17 0%, #1a1f2e 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem'
    }}>
      <div style={{ maxWidth: '800px', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <span style={{ fontSize: '48px', display: 'block', marginBottom: '1rem' }}>⚖️</span>
          <h1 style={{ fontSize: '32px', color: '#ffffff', marginBottom: '0.5rem' }}>Schedule Consultation</h1>
          <p style={{ color: '#c9a03d', fontSize: '14px' }}>Book a confidential meeting with our legal experts</p>
        </div>

        <div style={{
          background: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '20px',
          padding: '2rem'
        }}>
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#a0aec0' }}>Select Legal Expert *</label>
              <select 
                value={selectedLawyer} 
                onChange={(e) => setSelectedLawyer(e.target.value)} 
                required
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '10px',
                  color: '#ffffff',
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                <option value="" style={{ background: '#1a1f2e', color: '#a0aec0' }}>Choose an attorney...</option>
                {lawyers.map(lawyer => (
                  <option key={lawyer.id} value={lawyer.id} style={{ background: '#1a1f2e', color: '#ffffff', padding: '10px' }}>
                    {lawyer.name} - {lawyer.specialty} (${lawyer.hourly_rate}/hr)
                  </option>
                ))}
              </select>
            </div>

            {selectedLawyerDetails && (
              <div style={{
                background: 'rgba(201, 160, 61, 0.1)',
                borderLeft: '4px solid #c9a03d',
                padding: '1rem',
                borderRadius: '8px',
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem'
              }}>
                <span style={{ fontSize: '28px' }}>⚖️</span>
                <div>
                  <strong style={{ display: 'block', color: '#ffffff' }}>{selectedLawyerDetails.name}</strong>
                  <span style={{ display: 'block', color: '#a0aec0', fontSize: '13px' }}>{selectedLawyerDetails.specialty}</span>
                  <small style={{ color: '#c9a03d', fontWeight: '600' }}>${selectedLawyerDetails.hourly_rate}/hour</small>
                </div>
              </div>
            )}

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#a0aec0' }}>Consultation Date & Time *</label>
              <input
                type="datetime-local"
                value={consultationDate}
                onChange={(e) => setConsultationDate(e.target.value)}
                min={new Date().toISOString().slice(0, 16)}
                required
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '10px',
                  color: '#ffffff',
                  fontSize: '14px'
                }}
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#a0aec0' }}>Case Description</label>
              <textarea
                value={consultationNotes}
                onChange={(e) => setConsultationNotes(e.target.value)}
                placeholder="Briefly describe your legal matter..."
                rows="4"
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '10px',
                  color: '#ffffff',
                  fontSize: '14px',
                  fontFamily: 'inherit',
                  resize: 'vertical'
                }}
              />
            </div>

            {/* Improved File Upload */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#a0aec0' }}>Upload Document (PDF)</label>
              <div style={{
                position: 'relative',
                width: '100%'
              }}>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  id="file-upload"
                  style={{
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    opacity: 0,
                    cursor: 'pointer',
                    zIndex: 2
                  }}
                />
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: `1px solid ${fileName ? 'rgba(201, 160, 61, 0.5)' : 'rgba(255, 255, 255, 0.1)'}`,
                  borderRadius: '10px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '20px' }}>📄</span>
                    <span style={{ color: fileName ? '#c9a03d' : '#a0aec0', fontSize: '14px' }}>
                      {fileName || 'Choose PDF file'}
                    </span>
                  </span>
                  <span style={{
                    background: '#c9a03d',
                    color: '#0a0e17',
                    padding: '6px 12px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: '600'
                  }}>
                    Browse
                  </span>
                </div>
              </div>
              <small style={{ display: 'block', marginTop: '6px', color: '#64748b', fontSize: '12px' }}>
                Supported: PDF files only. Max size: 5MB
              </small>
              {fileName && (
                <div style={{
                  marginTop: '8px',
                  padding: '8px 12px',
                  background: 'rgba(201, 160, 61, 0.1)',
                  borderRadius: '6px',
                  fontSize: '12px',
                  color: '#c9a03d',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <span>✅</span> File ready: {fileName}
                </div>
              )}
            </div>

            {error && (
              <div style={{
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#f87171',
                padding: '12px',
                borderRadius: '10px',
                marginBottom: '1.5rem',
                fontSize: '13px'
              }}>
                {error}
              </div>
            )}

            {success && (
              <div style={{
                background: 'rgba(34, 197, 94, 0.15)',
                border: '1px solid rgba(34, 197, 94, 0.3)',
                color: '#4ade80',
                padding: '12px',
                borderRadius: '10px',
                marginBottom: '1.5rem',
                fontSize: '13px'
              }}>
                {success}
              </div>
            )}

            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
              <button 
                type="button" 
                onClick={() => navigate('/lawyers')} 
                style={{
                  flex: 1,
                  padding: '12px',
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '10px',
                  color: '#ffffff',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={loading} 
                style={{
                  flex: 2,
                  padding: '12px',
                  background: '#c9a03d',
                  color: '#0a0e17',
                  border: 'none',
                  borderRadius: '10px',
                  fontWeight: '600',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.7 : 1
                }}
              >
                {loading ? 'Processing...' : 'Confirm Consultation'}
              </button>
            </div>
          </form>

          <div style={{
            marginTop: '2rem',
            padding: '1rem',
            background: 'rgba(255, 255, 255, 0.05)',
            borderRadius: '10px'
          }}>
            <h4 style={{ marginBottom: '0.5rem', color: '#ffffff' }}>📋 Important Information</h4>
            <ul style={{ marginLeft: '1.5rem', color: '#a0aec0', fontSize: '13px' }}>
              <li>All consultations are confidential and privileged</li>
              <li>You will receive a confirmation email with meeting details</li>
              <li>Consultations can be rescheduled up to 24 hours in advance</li>
              <li>Payment is required 48 hours before scheduled time</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default NewConsultation
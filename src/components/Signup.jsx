import React, { useState } from 'react'
import { supabase } from '../utils/supabaseClient'
import { useNavigate, Link } from 'react-router-dom'

function Signup() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [isRateLimited, setIsRateLimited] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSignup = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setIsRateLimited(false)

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }

    // Validate password strength
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long')
      setLoading(false)
      return
    }

    try {
      // Attempt sign up with email confirmation disabled
      const { data: { user }, error: signUpError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          emailRedirectTo: window.location.origin + '/login',
          data: {
            full_name: formData.fullName,
            phone: formData.phone
          }
        }
      })

      if (signUpError) {
        // Check for rate limit error
        if (signUpError.message.includes('rate limit') || signUpError.status === 429) {
          setIsRateLimited(true)
          setError('Email rate limit exceeded. Please wait 5-10 minutes before trying again.')
        } else {
          setError(signUpError.message)
        }
        setLoading(false)
        return
      }

      if (user) {
        console.log('User created:', user.id)

        // Try to create profile, but don't fail if it doesn't work
        try {
          const { error: profileError } = await supabase
            .from('clients')
            .insert([
              {
                id: user.id,
                full_name: formData.fullName,
                phone: formData.phone,
                email: formData.email
              }
            ])

          if (profileError) {
            console.warn('Profile creation warning:', profileError)
            // Don't show error to user, profile can be created later
          }
        } catch (profileErr) {
          console.warn('Profile creation error:', profileErr)
        }
        
        // Show success message
        alert('Account created successfully! You can now login.')
        navigate('/login')
      }
      
    } catch (err) {
      console.error('Signup error:', err)
      setError(err.message || 'An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  // Alternative: Use a different email
  const tryDifferentEmail = () => {
    const timestamp = Date.now()
    setFormData({
      ...formData,
      email: `user${timestamp}@example.com`
    })
    setIsRateLimited(false)
    setError('')
  }

  return (
    <div className="auth-container">
      <div className="auth-card signup-card">
        <div className="auth-header">
          <span className="auth-icon">⚖️</span>
          <h2>Create an Account</h2>
          <p>Join Avocat-Link for legal consultations</p>
        </div>

        {isRateLimited ? (
          <div className="rate-limit-message">
            <div className="error-message" style={{ background: '#fff3cd', color: '#856404', borderLeftColor: '#ffc107' }}>
              <strong>⚠️ Email Rate Limit Exceeded</strong>
              <p>You've created too many accounts too quickly. Please:</p>
              <ul style={{ marginLeft: '20px', marginTop: '10px' }}>
                <li>Wait 5-10 minutes before trying again</li>
                <li>Or use a different email address</li>
                <li>Or sign in with an existing account</li>
              </ul>
              <button 
                onClick={tryDifferentEmail}
                style={{ marginTop: '15px', padding: '8px 16px', background: '#667eea', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
              >
                Use Different Email
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSignup}>
            <div className="form-group">
              <label htmlFor="fullName">Full Name *</label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="John Doe"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address *</label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="client@example.com"
                required
              />
              <small>Use a unique email if you've signed up before</small>
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+1234567890"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password *</label>
              <input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Minimum 6 characters"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password *</label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
                required
              />
            </div>

            {error && (
              <div className="error-message">
                ❌ {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="signup-btn">
              {loading ? 'Creating account...' : 'Sign Up'}
            </button>
          </form>
        )}

        <div className="auth-footer">
          <p>
            Already have an account? <Link to="/login">Login here</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Signup
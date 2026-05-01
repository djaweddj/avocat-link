import React, { useState } from 'react'
import { supabase } from '../utils/supabaseClient'
import { useNavigate, Link } from 'react-router-dom'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      navigate('/dashboard')
    }
  }

  return (
    <div className="login-professional">
      <div className="login-bg"></div>
      <div className="login-container">
        <div className="login-brand">
          <span className="brand-icon">⚖️</span>
          <h1>Avocat-Link</h1>
          <p>Legal Counsel Platform</p>
        </div>
        <div className="login-card">
          <h2>Welcome Back</h2>
          <p className="login-subtitle">Sign in to access your legal cases</p>
          
          <form onSubmit={handleLogin}>
            <div className="input-group">
              <label>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="attorney@lawfirm.com"
                required
              />
            </div>

            <div className="input-group">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            {error && <div className="error-alert">{error}</div>}

            <button type="submit" disabled={loading} className="login-btn">
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

          <div className="login-footer">
            <p>New to Avocat-Link? <Link to="/signup">Create Account</Link></p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
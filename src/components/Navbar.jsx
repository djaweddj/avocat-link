import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { supabase } from '../utils/supabaseClient'

function Navbar() {
  const [user, setUser] = useState(null)
  const [userName, setUserName] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    // Get initial user
    getUser()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        setUser(session.user)
        fetchUserName(session.user.id)
      } else {
        setUser(null)
        setUserName('')
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const getUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      setUser(user)
      await fetchUserName(user.id)
    }
  }

  const fetchUserName = async (userId) => {
    const { data, error } = await supabase
      .from('clients')
      .select('full_name')
      .eq('id', userId)
      .single()
    
    if (data && !error) {
      setUserName(data.full_name)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
    setMobileMenuOpen(false)
  }

  const isActive = (path) => {
    return location.pathname === path
  }

  return (
    <nav className="navbar">
      <div className="nav-container">
        {/* Logo */}
        <Link to="/" className="nav-logo">
          <span className="logo-icon">⚖️</span>
          <span className="logo-text">Avocat-Link</span>
        </Link>

        {/* Mobile Menu Button */}
        <button 
          className="mobile-menu-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          <span className={`hamburger ${mobileMenuOpen ? 'open' : ''}`}>☰</span>
        </button>

        {/* Desktop Navigation Links */}
        <div className={`nav-links ${mobileMenuOpen ? 'mobile-open' : ''}`}>
          {user ? (
            <>
              {/* Authenticated User Links */}
              <Link 
                to="/dashboard" 
                className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="nav-icon">📊</span>
                Dashboard
              </Link>

              <Link 
                to="/lawyers" 
                className={`nav-link ${isActive('/lawyers') ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="nav-icon">👨‍⚖️</span>
                Find a Lawyer
              </Link>

              <Link 
                to="/new-consultation" 
                className={`nav-link ${isActive('/new-consultation') ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="nav-icon">📝</span>
                New Consultation
              </Link>

              {/* User Profile Section */}
              <div className="user-section">
                <div className="user-info">
                  <span className="user-avatar">👤</span>
                  <span className="user-name">{userName || user.email?.split('@')[0]}</span>
                </div>
                <button onClick={handleLogout} className="logout-btn">
                  <span className="nav-icon">🚪</span>
                  Logout
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Unauthenticated User Links */}
              <Link 
                to="/login" 
                className={`nav-link ${isActive('/login') ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Login
              </Link>

              <Link 
                to="/signup" 
                className={`nav-link signup-link ${isActive('/signup') ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
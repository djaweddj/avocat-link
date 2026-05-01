import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { supabase } from '../utils/supabaseClient'

function Navbar({ session }) {
  const [userName, setUserName] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (session?.user) {
      fetchUserName(session.user.id)
    }
  }, [session])

  const fetchUserName = async (userId) => {
    const { data } = await supabase
      .from('clients')
      .select('full_name')
      .eq('id', userId)
      .single()
    if (data) setUserName(data.full_name)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const navLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/lawyers', label: 'Our Lawyers', icon: '⚖️' },
    { path: '/new-consultation', label: 'New Case', icon: '📝' }
  ]

  return (
    <nav className={`navbar-professional ${scrolled ? 'scrolled' : ''}`}>
      <div className="nav-container-professional">
        <Link to="/" className="nav-logo-professional">
          <span className="logo-icon">⚖️</span>
          <div>
            <span className="logo-text">AVOCAT-LINK</span>
            <span className="logo-subtitle">Legal Counsel</span>
          </div>
        </Link>

        <div className="nav-links-professional">
          {session ? (
            <>
              {navLinks.map(link => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`nav-link-professional ${location.pathname === link.path ? 'active' : ''}`}
                >
                  <span className="nav-link-icon">{link.icon}</span>
                  {link.label}
                </Link>
              ))}
              <div className="nav-user-section">
                <span className="nav-user-name">{userName || 'Client'}</span>
                <button onClick={handleLogout} className="logout-btn-professional">
                  Sign Out
                </button>
              </div>
            </>
          ) : (
            <div className="nav-auth-buttons">
              <Link to="/login" className="nav-login-btn">Sign In</Link>
              <Link to="/signup" className="nav-signup-btn">Get Started</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
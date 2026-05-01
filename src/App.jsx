import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { supabase } from './utils/supabaseClient'
import './App.css'  // Make sure this line exists

// Lazy load components to avoid import issues
const Login = React.lazy(() => import('./components/Login'))
const Signup = React.lazy(() => import('./components/Signup'))
const Dashboard = React.lazy(() => import('./components/Dashboard'))
const LawyersList = React.lazy(() => import('./components/LawyersList'))
const NewConsultation = React.lazy(() => import('./components/NewConsultation'))
const Navbar = React.lazy(() => import('./components/Navbar'))

function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (loading) {
    return <div>Loading...</div>
  }

  return (
    <Router>
      <React.Suspense fallback={<div>Loading...</div>}>
        <Navbar session={session} />
        <div style={{ padding: '20px' }}>
          <Routes>
            <Route path="/login" element={!session ? <Login /> : <Navigate to="/dashboard" />} />
            <Route path="/signup" element={!session ? <Signup /> : <Navigate to="/dashboard" />} />
            <Route path="/dashboard" element={session ? <Dashboard /> : <Navigate to="/login" />} />
            <Route path="/lawyers" element={session ? <LawyersList /> : <Navigate to="/login" />} />
            <Route path="/new-consultation" element={session ? <NewConsultation /> : <Navigate to="/login" />} />
            <Route path="/" element={<Navigate to={session ? "/dashboard" : "/login"} />} />
          </Routes>
        </div>
      </React.Suspense>
    </Router>
  )
}

export default App
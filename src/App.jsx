import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { supabase } from './utils/supabaseClient'
import Login from './components/Login'
import Signup from './components/Signup'
import Dashboard from './components/Dashboard'
import LawyersList from './components/LawyersList'
import NewConsultation from './components/NewConsultation'
import Navbar from './components/Navbar'
import './App.css'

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
    return <div className="loading-container">Loading...</div>
  }

  return (
    <Router>
      <div className="app">
        <Navbar session={session} />
        <main className="main-content">
          <Routes>
            <Route path="/login" element={!session ? <Login /> : <Navigate to="/dashboard" />} />
            <Route path="/signup" element={!session ? <Signup /> : <Navigate to="/dashboard" />} />
            <Route path="/dashboard" element={session ? <Dashboard /> : <Navigate to="/login" />} />
            <Route path="/lawyers" element={session ? <LawyersList /> : <Navigate to="/login" />} />
            <Route path="/new-consultation" element={session ? <NewConsultation /> : <Navigate to="/login" />} />
            <Route path="/" element={<Navigate to={session ? "/dashboard" : "/login"} />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
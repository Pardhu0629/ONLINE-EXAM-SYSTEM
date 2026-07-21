import React, { createContext, useContext, useState, useEffect } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Load user from localStorage on initial render
  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    const storedToken = localStorage.getItem('token')
    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser))
    }
    setLoading(false)
  }, [])

  const handleLoginResponse = (data) => {
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    setUser(data.user)
    return data.user
  }

  const loginStudent = async (email, password) => {
    const response = await api.post('/auth/student/login', { email, password })
    if (response.data && response.data.success) {
      return handleLoginResponse(response.data)
    }
    throw new Error(response.data.message || 'Login failed')
  }

  const loginInstructor = async (email, password) => {
    const response = await api.post('/auth/instructor/login', { email, password })
    if (response.data && response.data.success) {
      return handleLoginResponse(response.data)
    }
    throw new Error(response.data.message || 'Login failed')
  }

  const registerStudent = async (name, email, password) => {
    const response = await api.post('/auth/student/register', { name, email, password })
    return response.data
  }

  const registerInstructor = async (name, email, password) => {
    const response = await api.post('/auth/instructor/register', { name, email, password })
    return response.data
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  const value = {
    user,
    loading,
    loginStudent,
    loginInstructor,
    registerStudent,
    registerInstructor,
    logout
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

import React, { createContext, useContext, useState } from 'react'
import client from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('placeai_user')
    return stored ? JSON.parse(stored) : null
  })

  const login = async (email, password) => {
    const res = await client.post('/auth/login', { email, password })
    localStorage.setItem('placeai_token', res.data.token)
    localStorage.setItem('placeai_user', JSON.stringify(res.data))
    setUser(res.data)
    return res.data
  }

  const signup = async (fullName, email, password, role) => {
    const res = await client.post('/auth/signup', { fullName, email, password, role })
    localStorage.setItem('placeai_token', res.data.token)
    localStorage.setItem('placeai_user', JSON.stringify(res.data))
    setUser(res.data)
    return res.data
  }

  const logout = () => {
    localStorage.removeItem('placeai_token')
    localStorage.removeItem('placeai_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}

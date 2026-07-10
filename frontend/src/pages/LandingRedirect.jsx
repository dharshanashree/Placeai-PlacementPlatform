import React from 'react'
import { Navigate } from 'react-router-dom'

export default function LandingRedirect({ user }) {
  if (!user) return <Navigate to="/login" replace />
  const target = { STUDENT: '/student', OFFICER: '/officer', RECRUITER: '/recruiter' }[user.role] || '/login'
  return <Navigate to={target} replace />
}

import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'

import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import LandingRedirect from './pages/LandingRedirect'

import StudentDashboard from './pages/StudentDashboard'
import ResumeHubPage from './pages/ResumeHubPage'
import CareerAIAgentPage from './pages/CareerAIAgentPage'
import CompaniesPage from './pages/CompaniesPage'
import DrivesPage from './pages/DrivesPage'
import ReportsPage from './pages/ReportsPage'
import MockInterviewPage from './pages/MockInterviewPage'
import MyApplicationsPage from './pages/MyApplicationsPage'

import OfficerDashboard from './pages/OfficerDashboard'
import OfficerCompaniesPage from './pages/OfficerCompaniesPage'
import OfficerDrivesPage from './pages/OfficerDrivesPage'
import OfficerReportsPage from './pages/OfficerReportsPage'
import OfficerApplicationsPage from './pages/OfficerApplicationsPage'

import RecruiterDashboard from './pages/RecruiterDashboard'
import RecruiterAnalyticsPage from './pages/RecruiterAnalyticsPage'
import RecruiterSettingsPage from './pages/RecruiterSettingsPage'
import AppBackground from './components/AppBackground'

function ProtectedRoute({ children, allowRole }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (allowRole && user.role !== allowRole) return <Navigate to="/" replace />
  return children
}

function AppRoutes() {
  const { user } = useAuth()
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      {/* Student routes */}
      <Route path="/student" element={<ProtectedRoute allowRole="STUDENT"><StudentDashboard /></ProtectedRoute>} />
      <Route path="/student/resume-hub" element={<ProtectedRoute allowRole="STUDENT"><ResumeHubPage /></ProtectedRoute>} />
      <Route path="/student/career-agent" element={<ProtectedRoute allowRole="STUDENT"><CareerAIAgentPage /></ProtectedRoute>} />
      <Route path="/student/companies" element={<ProtectedRoute allowRole="STUDENT"><CompaniesPage /></ProtectedRoute>} />
      <Route path="/student/drives" element={<ProtectedRoute allowRole="STUDENT"><DrivesPage /></ProtectedRoute>} />
      <Route path="/student/reports" element={<ProtectedRoute allowRole="STUDENT"><ReportsPage /></ProtectedRoute>} />
      <Route path="/student/mock-interview" element={<ProtectedRoute allowRole="STUDENT"><MockInterviewPage /></ProtectedRoute>} />
      <Route path="/student/applications" element={<ProtectedRoute allowRole="STUDENT"><MyApplicationsPage /></ProtectedRoute>} />

      {/* Officer routes */}
      <Route path="/officer" element={<ProtectedRoute allowRole="OFFICER"><OfficerDashboard /></ProtectedRoute>} />
      <Route path="/officer/companies" element={<ProtectedRoute allowRole="OFFICER"><OfficerCompaniesPage /></ProtectedRoute>} />
      <Route path="/officer/drives" element={<ProtectedRoute allowRole="OFFICER"><OfficerDrivesPage /></ProtectedRoute>} />
      <Route path="/officer/applications" element={<ProtectedRoute allowRole="OFFICER"><OfficerApplicationsPage /></ProtectedRoute>} />
      <Route path="/officer/reports" element={<ProtectedRoute allowRole="OFFICER"><OfficerReportsPage /></ProtectedRoute>} />

      {/* Recruiter routes */}
      <Route path="/recruiter" element={<ProtectedRoute allowRole="RECRUITER"><RecruiterDashboard /></ProtectedRoute>} />
      <Route path="/recruiter/offers" element={<ProtectedRoute allowRole="RECRUITER"><RecruiterDashboard /></ProtectedRoute>} />
      <Route path="/recruiter/analytics" element={<ProtectedRoute allowRole="RECRUITER"><RecruiterAnalyticsPage /></ProtectedRoute>} />
      <Route path="/recruiter/settings" element={<ProtectedRoute allowRole="RECRUITER"><RecruiterSettingsPage /></ProtectedRoute>} />

      <Route path="/" element={<LandingRedirect user={user} />} />
    </Routes>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppBackground />
          <div className="relative" style={{ zIndex: 1 }}>
            <AppRoutes />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}

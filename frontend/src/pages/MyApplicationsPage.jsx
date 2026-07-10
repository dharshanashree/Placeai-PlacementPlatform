import React, { useCallback, useState } from 'react'
import { LayoutGrid, FileText, Bot, Building2, CalendarDays, BarChart3, ClipboardList } from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'
import RefreshButton from '../components/RefreshButton'
import useAutoRefresh from '../hooks/useAutoRefresh'
import client from '../api/client'

const NAV = [
  { label: 'Dashboard', href: '/student', icon: LayoutGrid },
  { label: 'Resume Hub', href: '/student/resume-hub', icon: FileText },
  { label: 'Career AI Agent', href: '/student/career-agent', icon: Bot },
  { label: 'Companies', href: '/student/companies', icon: Building2 },
  { label: 'Drives', href: '/student/drives', icon: CalendarDays },
  { label: 'My Applications', href: '/student/applications', icon: ClipboardList },
  { label: 'Reports', href: '/student/reports', icon: BarChart3 },
]

const statusColor = {
  APPLIED: 'text-brand-secondary bg-brand-secondary/10',
  INTERVIEW_SCHEDULED: 'text-brand-primary bg-brand-primary/10',
  ASSESSMENT_PENDING: 'text-warning bg-warning/10',
  SELECTED: 'text-success bg-success/10',
  NOT_SELECTED: 'text-danger bg-danger/10',
}

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState([])

  const loadApplications = useCallback(async () => {
    const res = await client.get('/applications/mine')
    setApplications(res.data || [])
  }, [])

  const { loading, refreshing, refresh } = useAutoRefresh(loadApplications, [])

  return (
    <DashboardLayout portalLabel="STUDENT PORTAL" navItems={NAV}>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-text-primary">My Applications</h1>
          <p className="text-text-secondary mt-1">Track every application you've submitted, end to end.</p>
        </div>
        <RefreshButton onClick={refresh} refreshing={refreshing} />
      </div>

      {loading ? (
        <p className="text-text-muted">Loading...</p>
      ) : applications.length === 0 ? (
        <div className="panel p-8 text-center">
          <p className="text-text-secondary">You haven't applied to any drives yet.</p>
        </div>
      ) : (
        <div className="panel divide-y divide-bord">
          {applications.map((a) => (
            <div key={a.id} className="flex items-center gap-4 p-5 flex-wrap">
              <div className="w-11 h-11 rounded-xl bg-bg-panel2 flex items-center justify-center font-bold text-brand-primary">
                {a.companyName?.charAt(0)}
              </div>
              <div className="flex-1 min-w-[180px]">
                <p className="font-semibold text-text-primary text-sm">{a.companyName}</p>
                <p className="text-xs text-text-muted">{a.roleTitle}</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-text-muted">MATCH</p>
                <p className="font-bold text-brand-primary">{a.matchPercent}%</p>
              </div>
              <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${statusColor[a.status] || 'bg-bg-panel2 text-text-muted'}`}>
                {a.status?.replaceAll('_', ' ')}
              </span>
              {a.aiFeedback && <p className="text-xs text-text-muted w-full sm:w-auto">{a.aiFeedback}</p>}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  )
}

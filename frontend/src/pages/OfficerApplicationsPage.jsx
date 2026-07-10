import React, { useCallback, useState } from 'react'
import { LayoutGrid, Building2, CalendarDays, BarChart3, ClipboardCheck } from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'
import RefreshButton from '../components/RefreshButton'
import useAutoRefresh from '../hooks/useAutoRefresh'
import client from '../api/client'

const NAV = [
  { label: 'Command Center', href: '/officer', icon: LayoutGrid },
  { label: 'Companies', href: '/officer/companies', icon: Building2 },
  { label: 'Drives', href: '/officer/drives', icon: CalendarDays },
  { label: 'Applications', href: '/officer/applications', icon: ClipboardCheck },
  { label: 'Reports', href: '/officer/reports', icon: BarChart3 },
]

const statusColor = {
  APPLIED: 'text-brand-secondary bg-brand-secondary/10',
  INTERVIEW_SCHEDULED: 'text-brand-primary bg-brand-primary/10',
  SELECTED: 'text-success bg-success/10',
  NOT_SELECTED: 'text-danger bg-danger/10',
}

export default function OfficerApplicationsPage() {
  const [applications, setApplications] = useState([])
  const [actingId, setActingId] = useState(null)

  const load = useCallback(async () => {
    const res = await client.get('/applications/officer/all')
    setApplications(res.data || [])
  }, [])

  const { loading, refreshing, refresh } = useAutoRefresh(load, [])

  const handleDecision = async (applicationId, decision) => {
    setActingId(applicationId)
    try {
      await client.post(`/applications/officer/${applicationId}/decision`, { decision })
      await load()
    } catch {
      // silent fail acceptable for now
    } finally {
      setActingId(null)
    }
  }

  return (
    <DashboardLayout portalLabel="OFFICER PORTAL" navItems={NAV}>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-text-primary">Review Applications</h1>
          <p className="text-text-secondary mt-1">Approve, schedule interviews, or reject — students get notified automatically.</p>
        </div>
        <RefreshButton onClick={refresh} refreshing={refreshing} />
      </div>

      {loading ? (
        <p className="text-text-muted">Loading applications...</p>
      ) : applications.length === 0 ? (
        <div className="panel p-8 text-center"><p className="text-text-secondary">No applications yet.</p></div>
      ) : (
        <div className="panel divide-y divide-bord">
          {applications.map((a) => (
            <div key={a.id} className="flex items-center gap-4 p-5 flex-wrap">
              <div className="w-11 h-11 rounded-xl bg-bg-panel2 flex items-center justify-center font-bold text-brand-primary">
                {a.studentName?.charAt(0)}
              </div>
              <div className="flex-1 min-w-[200px]">
                <p className="font-semibold text-text-primary text-sm">{a.studentName}</p>
                <p className="text-xs text-text-muted">{a.roleTitle} @ {a.companyName}</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-text-muted">MATCH</p>
                <p className="font-bold text-brand-primary">{a.matchPercent}%</p>
              </div>
              <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${statusColor[a.status] || 'bg-bg-panel2 text-text-muted'}`}>
                {a.status?.replaceAll('_', ' ')}
              </span>
              {a.status === 'APPLIED' && (
                <div className="flex gap-2">
                  <button disabled={actingId === a.id} onClick={() => handleDecision(a.id, 'INTERVIEW_SCHEDULED')}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-brand-primary/10 text-brand-primary disabled:opacity-50">
                    Schedule Interview
                  </button>
                  <button disabled={actingId === a.id} onClick={() => handleDecision(a.id, 'NOT_SELECTED')}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-danger/10 text-danger disabled:opacity-50">
                    Reject
                  </button>
                </div>
              )}
              {a.status === 'INTERVIEW_SCHEDULED' && (
                <div className="flex gap-2">
                  <button disabled={actingId === a.id} onClick={() => handleDecision(a.id, 'SELECTED')}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-success/10 text-success disabled:opacity-50">
                    Mark Selected
                  </button>
                  <button disabled={actingId === a.id} onClick={() => handleDecision(a.id, 'NOT_SELECTED')}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-danger/10 text-danger disabled:opacity-50">
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  )
}

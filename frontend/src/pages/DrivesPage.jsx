import React, { useEffect, useState } from 'react'
import { LayoutGrid, FileText, Bot, Building2, CalendarDays, BarChart3, Clock, MapPin, CheckCircle2 } from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'
import client from '../api/client'

const NAV = [
  { label: 'Dashboard', href: '/student', icon: LayoutGrid },
  { label: 'Resume Hub', href: '/student/resume-hub', icon: FileText },
  { label: 'Career AI Agent', href: '/student/career-agent', icon: Bot },
  { label: 'Companies', href: '/student/companies', icon: Building2 },
  { label: 'Drives', href: '/student/drives', icon: CalendarDays },
  { label: 'Reports', href: '/student/reports', icon: BarChart3 },
]

export default function DrivesPage() {
  const [drives, setDrives] = useState([])
  const [myApplications, setMyApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [applyingId, setApplyingId] = useState(null)
  const [message, setMessage] = useState('')

  const loadData = async () => {
    setLoading(true)
    try {
      const [drivesRes, appsRes] = await Promise.all([
        client.get('/students/drives'),
        client.get('/applications/mine'),
      ])
      setDrives(drivesRes.data)
      setMyApplications(appsRes.data)
    } catch (err) {
      setMessage('Could not load drives. Make sure the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [])

  const alreadyAppliedIds = new Set(myApplications.map(a => a.driveId))

  const handleApply = async (driveId) => {
    setApplyingId(driveId)
    setMessage('')
    try {
      const res = await client.post(`/applications/apply/${driveId}`)
      if (res.data.error) {
        setMessage(res.data.error)
      } else {
        setMessage(`Applied successfully! Your match score: ${res.data.matchPercent}%`)
        await loadData()
      }
    } catch (err) {
      setMessage(err.response?.data?.error || 'Application failed. Try again.')
    } finally {
      setApplyingId(null)
    }
  }

  return (
    <DashboardLayout portalLabel="STUDENT PORTAL" navItems={NAV}>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-text-primary">Upcoming Placement Drives</h1>
        <p className="text-text-secondary mt-1">Apply directly — your application is saved and tracked through to offer stage.</p>
      </div>

      {message && (
        <div className="mb-4 px-4 py-3 rounded-xl bg-brand-primary/10 border border-brand-primary/30 text-brand-primary text-sm">
          {message}
        </div>
      )}

      {loading ? (
        <p className="text-text-muted">Loading drives...</p>
      ) : drives.length === 0 ? (
        <p className="text-text-muted">No drives available right now. Check back soon!</p>
      ) : (
        <div className="space-y-4">
          {drives.map((d) => {
            const applied = alreadyAppliedIds.has(d.id)
            return (
              <div key={d.id} className="panel panel-hover p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-bg-panel2 flex items-center justify-center font-bold text-brand-primary text-lg shrink-0">
                  {d.companyName?.charAt(0)}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-text-primary">{d.companyName}</h3>
                  <p className="text-sm text-text-secondary">{d.roleTitle}</p>
                  <p className="text-xs text-text-muted flex items-center gap-3 mt-1">
                    <span className="flex items-center gap-1"><Clock size={11} /> {d.driveDate}</span>
                    <span className="flex items-center gap-1"><MapPin size={11} /> {d.mode}</span>
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-text-muted mb-1">WIN PROBABILITY</p>
                  <p className={`text-xl font-bold ${d.winProbability > 80 ? 'text-success' : 'text-warning'}`}>{d.winProbability}%</p>
                </div>
                <button
                  disabled={applied || applyingId === d.id}
                  onClick={() => handleApply(d.id)}
                  className={`px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap flex items-center gap-2 ${
                    applied ? 'bg-success/10 text-success' : 'btn-primary disabled:opacity-50'
                  }`}>
                  {applied ? (<><CheckCircle2 size={15} /> Applied</>) : applyingId === d.id ? 'Applying...' : 'Apply Now'}
                </button>
              </div>
            )
          })}
        </div>
      )}
    </DashboardLayout>
  )
}

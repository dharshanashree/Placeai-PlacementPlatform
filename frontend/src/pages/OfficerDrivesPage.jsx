import React, { useCallback, useEffect, useState } from 'react'
import { LayoutGrid, Building2, CalendarDays, BarChart3, Plus, ClipboardCheck, X } from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'
import RefreshButton from '../components/RefreshButton'
import useAutoRefresh from '../hooks/useAutoRefresh'
import client from '../api/client'

const NAV = [
  { label: 'Command Center', href: '/officer', icon: LayoutGrid },
  { label: 'Companies', href: '/officer/companies', icon: Building2 },
  { label: 'Drives', href: '/officer/drives', icon: CalendarDays },
  { label: 'Applications', href: '/officer/applications', icon: ClipboardCheck },
  { label: 'Reports', href: '/officer/reports', icon: BarChart3, ClipboardCheck },
]

const stateColor = {
  MATCH_LOCKED: 'text-brand-primary bg-brand-primary/10',
  AI_ANALYZING: 'text-warning bg-warning/10',
  VALIDATED: 'text-success bg-success/10',
}

const stateLabel = {
  MATCH_LOCKED: 'Match Locked',
  AI_ANALYZING: 'AI Analyzing',
  VALIDATED: 'Validated',
}

const EMPTY_FORM = { companyId: '', roleTitle: '', employmentType: 'Full Time', driveDate: '', mode: 'Virtual Drive', eligiblePool: '', winProbability: '' }

export default function OfficerDrivesPage() {
  const [drives, setDrives] = useState([])
  const [companies, setCompanies] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [eligibility, setEligibility] = useState(null) // { drive, applications } | null
  const [eligibilityLoading, setEligibilityLoading] = useState(false)

  const loadDrives = useCallback(async () => {
    const res = await client.get('/officer/drives')
    setDrives(res.data || [])
  }, [])

  const { loading, refreshing, refresh } = useAutoRefresh(loadDrives, [])

  // Companies dropdown for the "Schedule New Drive" form — loaded once when the form opens.
  useEffect(() => {
    if (showForm && companies.length === 0) {
      client.get('/officer/companies?limit=100&offset=0')
        .then(res => setCompanies(res.data.companies || []))
        .catch(() => {})
    }
  }, [showForm, companies.length])

  const submitDrive = async () => {
    if (!form.companyId || !form.roleTitle.trim() || !form.driveDate) {
      setError('Company, role, and drive date are required.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await client.post('/officer/drives', {
        companyId: form.companyId,
        roleTitle: form.roleTitle,
        employmentType: form.employmentType,
        driveDate: form.driveDate,
        mode: form.mode,
        eligiblePool: form.eligiblePool || 0,
        winProbability: form.winProbability || 50,
      })
      setForm(EMPTY_FORM)
      setShowForm(false)
      await refresh()
    } catch {
      setError('Could not schedule drive. Check backend logs.')
    } finally {
      setSaving(false)
    }
  }

  const viewEligibility = async (driveId) => {
    setEligibilityLoading(true)
    setEligibility({ driveId })
    try {
      const res = await client.get(`/officer/drives/${driveId}/eligibility`)
      setEligibility(res.data)
    } catch {
      setEligibility({ error: 'Could not load eligibility data.' })
    } finally {
      setEligibilityLoading(false)
    }
  }

  return (
    <DashboardLayout portalLabel="OFFICER PORTAL" navItems={NAV}>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-text-primary">Placement Drives</h1>
          <p className="text-text-secondary mt-1">Manage active recruitment pipelines and AI-driven eligibility checks.</p>
        </div>
        <div className="flex gap-3">
          <RefreshButton onClick={refresh} refreshing={refreshing} />
          <button onClick={() => setShowForm(s => !s)} className="btn-primary px-4 py-2.5 text-sm flex items-center gap-2">
            {showForm ? <X size={16} /> : <Plus size={16} />} {showForm ? 'Cancel' : 'Schedule New Drive'}
          </button>
        </div>
      </div>

      {showForm && (
        <div className="panel p-5 mb-6">
          <h3 className="font-display font-bold text-text-primary mb-4">New Drive</h3>
          {error && <p className="text-danger text-sm mb-3">{error}</p>}
          <div className="grid sm:grid-cols-2 gap-3 mb-3">
            <select value={form.companyId} onChange={(e) => setForm({ ...form, companyId: e.target.value })}
              className="bg-bg-panel2 border border-bord rounded-lg px-3 py-2.5 text-sm text-text-primary">
              <option value="">Select company...</option>
              {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <input placeholder="Role title (e.g. Software Developer Trainee)" value={form.roleTitle}
              onChange={(e) => setForm({ ...form, roleTitle: e.target.value })}
              className="bg-bg-panel2 border border-bord rounded-lg px-3 py-2.5 text-sm text-text-primary" />
            <input type="date" value={form.driveDate}
              onChange={(e) => setForm({ ...form, driveDate: e.target.value })}
              className="bg-bg-panel2 border border-bord rounded-lg px-3 py-2.5 text-sm text-text-primary" />
            <select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })}
              className="bg-bg-panel2 border border-bord rounded-lg px-3 py-2.5 text-sm text-text-primary">
              <option value="Virtual Drive">Virtual Drive</option>
              <option value="On Campus">On Campus</option>
              <option value="Off Campus">Off Campus</option>
            </select>
            <input placeholder="Eligible pool (e.g. 300)" type="number" value={form.eligiblePool}
              onChange={(e) => setForm({ ...form, eligiblePool: e.target.value })}
              className="bg-bg-panel2 border border-bord rounded-lg px-3 py-2.5 text-sm text-text-primary" />
            <input placeholder="Win probability % (e.g. 75)" type="number" value={form.winProbability}
              onChange={(e) => setForm({ ...form, winProbability: e.target.value })}
              className="bg-bg-panel2 border border-bord rounded-lg px-3 py-2.5 text-sm text-text-primary" />
          </div>
          <button disabled={saving} onClick={submitDrive} className="btn-primary px-5 py-2 text-sm disabled:opacity-60">
            {saving ? 'Scheduling...' : 'Schedule Drive'}
          </button>
        </div>
      )}

      {loading ? (
        <p className="text-text-muted">Loading drives...</p>
      ) : drives.length === 0 ? (
        <div className="panel p-8 text-center"><p className="text-text-secondary">No drives scheduled yet.</p></div>
      ) : (
        <div className="panel divide-y divide-bord">
          {drives.map((d) => (
            <div key={d.id} className="flex items-center gap-4 p-5 flex-wrap">
              <div className="w-11 h-11 rounded-xl bg-bg-panel2 flex items-center justify-center font-bold text-brand-primary">
                {d.companyName?.charAt(0)}
              </div>
              <div className="flex-1 min-w-[180px]">
                <p className="font-semibold text-text-primary text-sm">{d.companyName}</p>
                <p className="text-xs text-text-muted">{d.roleTitle}</p>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${stateColor[d.eligibilityState] || 'bg-bg-panel2 text-text-muted'}`}>
                {stateLabel[d.eligibilityState] || d.eligibilityState}
              </span>
              <div className="text-center">
                <p className="text-lg font-bold text-text-primary">{d.totalApplications}</p>
                <p className="text-xs text-text-muted">Applications</p>
              </div>
              <p className="text-sm text-text-secondary w-28">{d.driveDate}</p>
              <button onClick={() => viewEligibility(d.id)} className="btn-primary px-4 py-2 text-xs">View Eligibility</button>
            </div>
          ))}
        </div>
      )}

      {eligibility && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setEligibility(null)}>
          <div className="panel p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-text-primary text-lg">Drive Eligibility</h3>
              <button onClick={() => setEligibility(null)} className="text-text-muted hover:text-text-primary"><X size={20} /></button>
            </div>

            {eligibilityLoading ? (
              <p className="text-text-muted">Loading eligibility data...</p>
            ) : eligibility.error ? (
              <p className="text-danger">{eligibility.error}</p>
            ) : (
              <>
                <div className="grid sm:grid-cols-3 gap-3 mb-5">
                  <div className="bg-bg-panel2 rounded-xl p-3 text-center">
                    <p className="text-xs text-text-muted">ELIGIBLE POOL</p>
                    <p className="text-xl font-bold text-text-primary">{eligibility.drive?.eligiblePool}</p>
                  </div>
                  <div className="bg-bg-panel2 rounded-xl p-3 text-center">
                    <p className="text-xs text-text-muted">APPLICATIONS</p>
                    <p className="text-xl font-bold text-text-primary">{eligibility.drive?.totalApplications}</p>
                  </div>
                  <div className="bg-bg-panel2 rounded-xl p-3 text-center">
                    <p className="text-xs text-text-muted">WIN PROBABILITY</p>
                    <p className="text-xl font-bold text-success">{eligibility.drive?.winProbability}%</p>
                  </div>
                </div>

                {(!eligibility.applications || eligibility.applications.length === 0) ? (
                  <p className="text-text-muted text-sm">No students have applied to this drive yet.</p>
                ) : (
                  <div className="space-y-2">
                    {eligibility.applications.map((a) => (
                      <div key={a.id} className="flex items-center justify-between bg-bg-panel2 rounded-lg p-3">
                        <div>
                          <p className="font-semibold text-text-primary text-sm">{a.studentName}</p>
                          <p className="text-xs text-text-muted">{a.status?.replaceAll('_', ' ')}</p>
                        </div>
                        <span className="font-bold text-brand-primary text-sm">{a.matchPercent}%</span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}

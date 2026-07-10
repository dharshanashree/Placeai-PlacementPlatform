import React, { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { LayoutGrid, FileText, Bot, Building2, CalendarDays, BarChart3, Sparkles, Mic, ClipboardList } from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'
import RefreshButton from '../components/RefreshButton'
import useAutoRefresh from '../hooks/useAutoRefresh'
import { useAuth } from '../context/AuthContext'
import client from '../api/client'

const NAV = [
  { label: 'Dashboard', href: '/student', icon: LayoutGrid },
  { label: 'Resume Hub', href: '/student/resume-hub', icon: FileText },
  { label: 'Career AI Agent', href: '/student/career-agent', icon: Bot },
  { label: 'Companies', href: '/student/companies', icon: Building2 },
  { label: 'Drives', href: '/student/drives', icon: CalendarDays },
  { label: 'Mock Interview', href: '/student/mock-interview', icon: Mic },
  { label: 'My Applications', href: '/student/applications', icon: ClipboardList },
  { label: 'Reports', href: '/student/reports', icon: BarChart3 },
]

export default function StudentDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [insight, setInsight] = useState('')
  const [loadingInsight, setLoadingInsight] = useState(false)

  const readiness = user?.readinessScore ?? 84
  const aptitude = user?.aptitudeScore ?? 92
  const coding = user?.codingScore ?? 78

  const [matches, setMatches] = useState([])
  const [drives, setDrives] = useState([])

  const fetchInsight = async () => {
    setLoadingInsight(true)
    try {
      const res = await client.post('/students/skill-gap-tip', { skillName: 'System Design', progress: 40 })
      setInsight(res.data.tip)
    } catch {
      setInsight("Focus on distributed caching and load balancing patterns — that's the biggest gap holding back your Big Tech readiness.")
    } finally {
      setLoadingInsight(false)
    }
  }

  useEffect(() => { fetchInsight() }, [])

  // Real DB-backed data — replaces the old hardcoded "Nexus Systems / Meta Infotech" placeholders.
  // Polls every 15s so newly added/updated drives show up without a manual browser refresh.
  const loadDashboardData = useCallback(async () => {
    const [matchesRes, drivesRes] = await Promise.all([
      client.get('/students/matches?limit=2').catch(() => ({ data: [] })),
      client.get('/students/drives/upcoming?limit=3').catch(() => ({ data: [] })),
    ])
    setMatches(matchesRes.data || [])
    setDrives(drivesRes.data || [])
  }, [])

  const { refreshing, refresh } = useAutoRefresh(loadDashboardData, [])

  return (
    <DashboardLayout portalLabel="STUDENT PORTAL" navItems={NAV}>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-text-primary">Good Morning, {user?.fullName?.split(' ')[0] || 'Student'}.</h1>
          <p className="text-text-secondary mt-1">The Predictive Engine projects 3 high-success matches for you today.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="px-3 py-1.5 rounded-full bg-brand-primary/10 text-brand-primary text-xs font-semibold flex items-center gap-1.5">
            <Sparkles size={13} /> AI Live Sync
          </span>
          <RefreshButton onClick={refresh} refreshing={refreshing} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Readiness ring */}
        <div className="panel panel-hover p-6 flex flex-col items-center">
          <p className="text-xs font-semibold text-text-secondary mb-4 self-start">PLACEMENT READINESS</p>
          <div className="relative w-40 h-40 mb-4">
            <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
              <circle cx="60" cy="60" r="52" fill="none" stroke="var(--color-bg-panel2)" strokeWidth="12" />
              <circle cx="60" cy="60" r="52" fill="none" stroke="var(--color-brand-primary)" strokeWidth="12"
                strokeDasharray={`${2 * Math.PI * 52}`}
                strokeDashoffset={`${2 * Math.PI * 52 * (1 - readiness / 100)}`}
                strokeLinecap="round" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-text-primary">{readiness}%</span>
              <span className="text-[10px] font-semibold text-text-muted">TARGET: 92%</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 w-full">
            <div className="bg-bg-panel2 rounded-xl p-3 text-center">
              <p className="text-xs text-text-muted">APTITUDE</p>
              <p className="text-xl font-bold text-brand-secondary">{aptitude}</p>
            </div>
            <div className="bg-bg-panel2 rounded-xl p-3 text-center">
              <p className="text-xs text-text-muted">CODING</p>
              <p className="text-xl font-bold text-brand-secondary">{coding}</p>
            </div>
          </div>
        </div>

        {/* ATS Performance */}
        <div className="panel panel-hover p-6">
          <p className="text-xs font-semibold text-text-secondary mb-3">ATS PERFORMANCE</p>
          <p className="text-4xl font-bold gradient-text mb-1">742<span className="text-lg text-text-muted">/800</span></p>
          <div className="w-full h-2 bg-bg-panel2 rounded-full mb-4 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-brand-primary to-brand-secondary rounded-full" style={{ width: '92%' }} />
          </div>
          <p className="text-sm text-text-secondary">Your resume structure is optimized for FinTech and SaaS roles. 4 keywords missing for "Big Tech" tiering.</p>
        </div>

        {/* AI Skill Gap - powered by Gemini */}
        <div className="panel panel-hover p-6">
          <p className="text-xs font-semibold text-text-secondary mb-3 flex items-center gap-1.5"><Sparkles size={13} className="text-brand-accent" /> AI SKILL COACH</p>
          <p className="font-semibold text-text-primary mb-2">System Design — Critical Gap</p>
          <p className="text-sm text-text-secondary leading-relaxed">
            {loadingInsight ? 'Generating personalized tip...' : insight}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <h2 className="font-display text-xl font-bold text-text-primary mb-4">AI Predicted Matches</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {matches.length === 0 && <p className="text-text-muted text-sm col-span-2">No active drives right now — check back soon.</p>}
            {matches.map((m) => (
              <div key={m.id} className="panel panel-hover p-5">
                <span className="inline-block px-2 py-1 rounded-md bg-success/10 text-success text-xs font-semibold mb-3">MATCH: {m.win_probability}%</span>
                <h3 className="font-semibold text-text-primary">{m.role_title}</h3>
                <p className="text-sm text-text-secondary mb-3">{m.company_name} · {m.mode}</p>
                <div className="flex items-center justify-between">
                  <span className="text-brand-secondary font-semibold text-sm">
                    {m.avg_package_lpa ? `₹${Number(m.avg_package_lpa).toFixed(1)} LPA avg` : 'Package TBD'}
                  </span>
                  <button onClick={() => navigate('/student/drives')} className="btn-primary px-4 py-1.5 text-sm">Apply</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="font-display text-xl font-bold text-text-primary mb-4">Upcoming Drives</h2>
          <div className="panel divide-y divide-white/5">
            {drives.length === 0 && <p className="text-text-muted text-sm p-4">No upcoming drives scheduled yet.</p>}
            {drives.map((d) => {
              const closed = d.status === 'Closed'
              return (
                <div key={d.id} className="p-4">
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-semibold text-text-primary text-sm">{d.companyName}</p>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded ${closed ? 'bg-bg-panel2 text-text-muted' : 'bg-success/10 text-success'}`}>{d.winProbability}%</span>
                  </div>
                  <p className="text-xs text-text-muted mb-3">{d.driveDate}</p>
                  <button disabled={closed} onClick={() => navigate('/student/drives')} className={`w-full py-1.5 rounded-lg text-xs font-semibold ${closed ? 'bg-bg-panel2 text-text-muted' : 'btn-primary'}`}>
                    {closed ? 'Registration Closed' : 'Register Now'}
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

import React, { useState } from 'react'
import { LayoutGrid, FileText, Bot, Building2, CalendarDays, BarChart3, MapPin, TrendingUp, Mic, ClipboardList } from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'
import { TN_COMPANIES } from '../data/tnData'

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

const tierColor = { STRATEGIC: 'text-brand-primary bg-brand-primary/10', GOLD: 'text-warning bg-warning/10', SILVER: 'text-text-muted bg-bg-panel2' }

export default function CompaniesPage() {
  const [filter, setFilter] = useState('ALL')
  const industries = ['ALL', ...new Set(TN_COMPANIES.map(c => c.industry))]
  const filtered = filter === 'ALL' ? TN_COMPANIES : TN_COMPANIES.filter(c => c.industry === filter)

  return (
    <DashboardLayout portalLabel="STUDENT PORTAL" navItems={NAV}>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-text-primary">Companies Recruiting in Tamil Nadu</h1>
        <p className="text-text-secondary mt-1">Real recruiters that hire from TN campuses — from Chennai's SaaS scene to Coimbatore's industrial belt.</p>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {industries.map((ind) => (
          <button key={ind} onClick={() => setFilter(ind)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${filter === ind ? 'btn-primary' : 'panel text-text-secondary'}`}>
            {ind}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((c) => (
          <div key={c.name} className="panel panel-hover p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="w-11 h-11 rounded-xl bg-bg-panel2 flex items-center justify-center font-bold text-brand-primary text-lg">
                {c.name.charAt(0)}
              </div>
              <span className={`px-2 py-1 rounded-md text-xs font-semibold ${tierColor[c.tier]}`}>{c.tier}</span>
            </div>
            <h3 className="font-semibold text-text-primary mb-1">{c.name}</h3>
            <p className="text-xs text-text-muted flex items-center gap-1 mb-3"><MapPin size={11} /> {c.location}</p>
            <p className="text-sm text-text-secondary leading-relaxed mb-4">{c.desc}</p>
            <div className="flex items-center justify-between pt-3 border-t border-bord">
              <span className="text-xs text-text-muted">{c.industry}</span>
              <span className="text-sm font-semibold text-brand-primary flex items-center gap-1">
                <TrendingUp size={13} /> Avg {c.avgPackage}
              </span>
            </div>
            <div className="mt-3">
              <div className="flex justify-between text-xs mb-1"><span className="text-text-muted">AI Health Score</span><span className="text-text-primary font-semibold">{c.health}</span></div>
              <div className="h-1.5 bg-bg-panel2 rounded-full"><div className="h-full bg-success rounded-full" style={{ width: `${c.health}%` }} /></div>
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  )
}

import React from 'react'
import { LayoutGrid, FileText, Bot, Building2, CalendarDays, BarChart3, Download, Mic, ClipboardList } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'
import DashboardLayout from '../components/DashboardLayout'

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

const progressData = [
  { week: 'Wk 1', readiness: 52 }, { week: 'Wk 2', readiness: 58 }, { week: 'Wk 3', readiness: 65 },
  { week: 'Wk 4', readiness: 71 }, { week: 'Wk 5', readiness: 76 }, { week: 'Wk 6', readiness: 84 },
]

export default function ReportsPage() {
  return (
    <DashboardLayout portalLabel="STUDENT PORTAL" navItems={NAV}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-text-primary">My Placement Reports</h1>
          <p className="text-text-secondary mt-1">Track your readiness journey over time.</p>
        </div>
        <button className="btn-primary px-4 py-2.5 text-sm flex items-center gap-2"><Download size={15} /> Download Report</button>
      </div>

      <div className="panel p-6 mb-6">
        <h3 className="font-display font-bold text-text-primary mb-4">Readiness Progress (6 Weeks)</h3>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={progressData}>
            <XAxis dataKey="week" stroke="var(--color-text-muted)" fontSize={12} />
            <YAxis stroke="var(--color-text-muted)" fontSize={12} domain={[0, 100]} />
            <Tooltip contentStyle={{ background: 'var(--color-bg-panel)', border: '1px solid var(--color-border)', borderRadius: 12 }} />
            <Line type="monotone" dataKey="readiness" stroke="var(--color-brand-primary)" strokeWidth={3} dot={{ r: 5, fill: 'var(--color-brand-primary)' }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid sm:grid-cols-3 gap-5">
        {[
          { label: 'Applications Sent', value: '12' },
          { label: 'Interviews Scheduled', value: '4' },
          { label: 'Offers Received', value: '1' },
        ].map(s => (
          <div key={s.label} className="panel panel-hover p-6 text-center">
            <p className="text-3xl font-bold gradient-text mb-1">{s.value}</p>
            <p className="text-sm text-text-secondary">{s.label}</p>
          </div>
        ))}
      </div>
    </DashboardLayout>
  )
}

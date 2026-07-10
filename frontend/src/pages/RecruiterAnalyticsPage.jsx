import React from 'react'
import { LayoutGrid, FileText, LineChart as LineChartIcon, Settings } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'
import DashboardLayout from '../components/DashboardLayout'

const NAV = [
  { label: 'Pipeline', href: '/recruiter', icon: LayoutGrid },
  { label: 'Offers', href: '/recruiter/offers', icon: FileText },
  { label: 'Analytics', href: '/recruiter/analytics', icon: LineChartIcon },
  { label: 'Settings', href: '/recruiter/settings', icon: Settings },
]

const hireTrend = [
  { month: 'Feb', hires: 28 }, { month: 'Mar', hires: 35 }, { month: 'Apr', hires: 42 },
  { month: 'May', hires: 38 }, { month: 'Jun', hires: 51 }, { month: 'Jul', hires: 58 },
]

export default function RecruiterAnalyticsPage() {
  return (
    <DashboardLayout portalLabel="RECRUITER PORTAL" navItems={NAV}>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-text-primary">Hiring Analytics</h1>
        <p className="text-text-secondary mt-1">Monthly hiring trend across Tamil Nadu campus drives.</p>
      </div>

      <div className="panel p-6 mb-6">
        <h3 className="font-display font-bold text-text-primary mb-4">Hires Per Month</h3>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={hireTrend}>
            <XAxis dataKey="month" stroke="var(--color-text-muted)" fontSize={12} />
            <YAxis stroke="var(--color-text-muted)" fontSize={12} />
            <Tooltip contentStyle={{ background: 'var(--color-bg-panel)', border: '1px solid var(--color-border)', borderRadius: 12 }} />
            <Line type="monotone" dataKey="hires" stroke="var(--color-brand-primary)" strokeWidth={3} dot={{ r: 5 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid sm:grid-cols-3 gap-5">
        {[
          { label: 'Avg Time-to-Hire', value: '18 days' },
          { label: 'Cost per Hire', value: '₹8,400' },
          { label: 'Offer-to-Join Rate', value: '76%' },
        ].map(s => (
          <div key={s.label} className="panel panel-hover p-6 text-center">
            <p className="text-2xl font-bold gradient-text mb-1">{s.value}</p>
            <p className="text-sm text-text-secondary">{s.label}</p>
          </div>
        ))}
      </div>
    </DashboardLayout>
  )
}

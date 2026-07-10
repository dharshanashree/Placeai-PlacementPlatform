import React, { useCallback, useState } from 'react'
import { LayoutGrid, Building2, CalendarDays, BarChart3, ClipboardCheck } from 'lucide-react'
import { BarChart, Bar, XAxis, ResponsiveContainer, Cell } from 'recharts'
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

const trendData = [
  { name: '1', value: 40 }, { name: '2', value: 55 }, { name: '3', value: 68 },
  { name: '4', value: 78 }, { name: 'Now', value: 78, current: true },
  { name: '5', value: 88 }, { name: '6', value: 94 }, { name: '7', value: 98 },
]

export default function OfficerDashboard() {
  const [companies, setCompanies] = useState([])

  const loadCompanies = useCallback(async () => {
    const res = await client.get('/officer/companies?limit=3&offset=0')
    setCompanies(res.data.companies || [])
  }, [])

  const { refreshing, refresh } = useAutoRefresh(loadCompanies, [])

  return (
    <DashboardLayout portalLabel="OFFICER PORTAL" navItems={NAV}>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-text-primary">Command Center</h1>
          <p className="text-text-secondary mt-1">Batch of 2024 · Real-time Placement Performance</p>
        </div>
        <div className="flex gap-3">
          <RefreshButton onClick={refresh} refreshing={refreshing} />
          <button className="panel px-4 py-2 text-sm text-text-secondary">This Month</button>
          <button className="btn-primary px-4 py-2 text-sm">Export</button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'PLACEMENT %', value: '78.4%', color: 'text-brand-secondary' },
          { label: 'AVG PACKAGE', value: '$112K', color: 'text-text-primary' },
          { label: 'READY FOR INTERVIEW', value: '422/500', color: 'text-brand-primary' },
          { label: 'AI PREDICTED REACH', value: '94%', color: 'text-brand-accent' },
        ].map(s => (
          <div key={s.label} className="panel panel-hover p-5">
            <p className="text-xs font-semibold text-text-secondary mb-2">{s.label}</p>
            <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 panel p-6">
          <h3 className="font-display font-bold text-text-primary mb-4">Predictive Performance Trend</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={trendData}>
              <XAxis dataKey="name" stroke="var(--color-text-muted)" fontSize={11} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {trendData.map((d, i) => (
                  <Cell key={i} fill={d.current ? 'var(--color-brand-primary)' : 'var(--color-brand-secondary)'} opacity={d.current ? 1 : 0.35} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="panel p-6">
          <h3 className="font-display font-bold text-text-primary mb-4">Readiness Heatmap</h3>
          <div className="grid grid-cols-5 gap-1.5 mb-4">
            {Array.from({ length: 25 }).map((_, i) => (
              <div key={i} className="aspect-square rounded"
                style={{ backgroundColor: `var(--color-brand-${['primary','secondary','accent'][i % 3]})`, opacity: 0.3 + (i % 5) * 0.15 }} />
            ))}
          </div>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1"><span className="text-text-secondary">Top Tier</span><span className="text-text-primary font-semibold">124</span></div>
              <div className="h-1.5 bg-bg-panel2 rounded-full"><div className="h-full bg-brand-primary rounded-full" style={{ width: '25%' }} /></div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1"><span className="text-text-secondary">Market Ready</span><span className="text-text-primary font-semibold">298</span></div>
              <div className="h-1.5 bg-bg-panel2 rounded-full"><div className="h-full bg-success rounded-full" style={{ width: '60%' }} /></div>
            </div>
          </div>
        </div>
      </div>

      <div className="panel p-6">
        <h3 className="font-display font-bold text-text-primary mb-4">Company Directory</h3>
        <div className="divide-y divide-white/5">
          {companies.map((c, i) => (
            <div key={i} className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-bg-panel2 flex items-center justify-center font-bold text-brand-primary">{c.name?.charAt(0)}</div>
                <div>
                  <p className="font-semibold text-text-primary text-sm">{c.name}</p>
                  <p className="text-xs text-text-muted">{c.status}</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-xs bg-bg-panel2 text-text-secondary">{c.industry}</span>
              <span className={`text-sm font-semibold ${c.tier === 'STRATEGIC' ? 'text-brand-primary' : c.tier === 'GOLD' ? 'text-warning' : 'text-text-muted'}`}>{c.tier}</span>
              <div className="w-32">
                <div className="flex justify-between text-xs mb-1"><span className="text-text-muted">{c.aiHealthScore}</span></div>
                <div className="h-1.5 bg-bg-panel2 rounded-full"><div className="h-full bg-success rounded-full" style={{ width: `${c.aiHealthScore}%` }} /></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}

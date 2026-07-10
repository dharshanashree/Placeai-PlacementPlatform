import React, { useState } from 'react'
import { LayoutGrid, Building2, CalendarDays, BarChart3, Download, ClipboardCheck } from 'lucide-react'
import { BarChart, Bar, XAxis, ResponsiveContainer, Cell } from 'recharts'
import DashboardLayout from '../components/DashboardLayout'
import client from '../api/client'

const NAV = [
  { label: 'Command Center', href: '/officer', icon: LayoutGrid },
  { label: 'Companies', href: '/officer/companies', icon: Building2 },
  { label: 'Drives', href: '/officer/drives', icon: CalendarDays },
  { label: 'Applications', href: '/officer/applications', icon: ClipboardCheck },
  { label: 'Reports', href: '/officer/reports', icon: BarChart3, ClipboardCheck },
]

const branchData = [
  { name: 'CSE', placed: 92 }, { name: 'ECE', placed: 78 }, { name: 'EEE', placed: 71 },
  { name: 'Mech', placed: 64 }, { name: 'Civil', placed: 55 }, { name: 'IT', placed: 88 },
]

export default function OfficerReportsPage() {
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState('')

  // Downloads a real CSV built from the drives table (company, role, date, status, applications, win %).
  const exportReport = async () => {
    setExporting(true)
    setError('')
    try {
      const res = await client.get('/officer/reports/export', { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }))
      const link = document.createElement('a')
      link.href = url
      link.download = 'placement-report.csv'
      link.click()
      window.URL.revokeObjectURL(url)
    } catch {
      setError('Could not export report. Check backend logs.')
    } finally {
      setExporting(false)
    }
  }

  return (
    <DashboardLayout portalLabel="OFFICER PORTAL" navItems={NAV}>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-text-primary">Placement Reports</h1>
          <p className="text-text-secondary mt-1">Batch of 2026 — department-wise placement performance.</p>
        </div>
        <button disabled={exporting} onClick={exportReport} className="btn-primary px-4 py-2.5 text-sm flex items-center gap-2 disabled:opacity-60">
          <Download size={15} /> {exporting ? 'Exporting...' : 'Export Report'}
        </button>
      </div>

      {error && <p className="text-danger text-sm mb-4">{error}</p>}

      <div className="panel p-6">
        <h3 className="font-display font-bold text-text-primary mb-4">Placement % by Department</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={branchData}>
            <XAxis dataKey="name" stroke="var(--color-text-muted)" fontSize={12} />
            <Bar dataKey="placed" radius={[8,8,0,0]}>
              {branchData.map((_, i) => <Cell key={i} fill="var(--color-brand-primary)" opacity={0.55 + (i % 3) * 0.15} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </DashboardLayout>
  )
}

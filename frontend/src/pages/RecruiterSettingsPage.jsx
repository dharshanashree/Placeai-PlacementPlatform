import React from 'react'
import { LayoutGrid, FileText, LineChart, Settings as SettingsIcon } from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'
import { useAuth } from '../context/AuthContext'

const NAV = [
  { label: 'Pipeline', href: '/recruiter', icon: LayoutGrid },
  { label: 'Offers', href: '/recruiter/offers', icon: FileText },
  { label: 'Analytics', href: '/recruiter/analytics', icon: LineChart },
  { label: 'Settings', href: '/recruiter/settings', icon: SettingsIcon },
]

export default function RecruiterSettingsPage() {
  const { user } = useAuth()
  return (
    <DashboardLayout portalLabel="RECRUITER PORTAL" navItems={NAV}>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-text-primary">Account Settings</h1>
        <p className="text-text-secondary mt-1">Manage your recruiter profile and notification preferences.</p>
      </div>

      <div className="panel p-6 max-w-xl">
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-text-secondary block mb-2">FULL NAME</label>
            <input readOnly value={user?.fullName || ''} className="w-full bg-bg-panel2 border border-bord rounded-xl py-3 px-4 text-text-primary" />
          </div>
          <div>
            <label className="text-xs font-semibold text-text-secondary block mb-2">EMAIL</label>
            <input readOnly value={user?.email || ''} className="w-full bg-bg-panel2 border border-bord rounded-xl py-3 px-4 text-text-primary" />
          </div>
          <div>
            <label className="text-xs font-semibold text-text-secondary block mb-2">ROLE</label>
            <input readOnly value={user?.role || ''} className="w-full bg-bg-panel2 border border-bord rounded-xl py-3 px-4 text-text-primary" />
          </div>
          <button className="btn-primary px-5 py-2.5 text-sm">Save Changes</button>
        </div>
      </div>
    </DashboardLayout>
  )
}

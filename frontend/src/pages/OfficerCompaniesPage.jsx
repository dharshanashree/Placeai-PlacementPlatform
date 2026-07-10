import React, { useCallback, useState } from 'react'
import { LayoutGrid, Building2, CalendarDays, BarChart3, MapPin, Plus, ClipboardCheck, X } from 'lucide-react'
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

const tierColor = { STRATEGIC: 'text-brand-primary bg-brand-primary/10', GOLD: 'text-warning bg-warning/10', SILVER: 'text-text-muted bg-bg-panel2' }

const EMPTY_FORM = { name: '', industry: '', tier: 'SILVER', avgPackageLpa: '', status: 'Idle', description: '' }

export default function OfficerCompaniesPage() {
  const [companies, setCompanies] = useState([])
  const [total, setTotal] = useState(0)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const loadCompanies = useCallback(async () => {
    const res = await client.get('/officer/companies?limit=50&offset=0')
    setCompanies(res.data.companies || [])
    setTotal(res.data.total || 0)
  }, [])

  const { loading, refreshing, refresh } = useAutoRefresh(loadCompanies, [])

  const avgHealth = companies.length
    ? Math.round(companies.reduce((a, c) => a + (c.aiHealthScore || 0), 0) / companies.length)
    : 0

  const submitCompany = async () => {
    if (!form.name.trim()) {
      setError('Company name is required.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await client.post('/officer/companies', {
        name: form.name,
        industry: form.industry,
        tier: form.tier,
        avgPackageLpa: form.avgPackageLpa || 0,
        status: form.status,
        description: form.description,
      })
      setForm(EMPTY_FORM)
      setShowForm(false)
      await refresh()
    } catch {
      setError('Could not add company. Check backend logs.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <DashboardLayout portalLabel="OFFICER PORTAL" navItems={NAV}>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-text-primary">Company Management</h1>
          <p className="text-text-secondary mt-1">Partner companies actively recruiting from your campus.</p>
        </div>
        <div className="flex gap-3">
          <RefreshButton onClick={refresh} refreshing={refreshing} />
          <button onClick={() => setShowForm(s => !s)} className="btn-primary px-4 py-2.5 text-sm flex items-center gap-2">
            {showForm ? <X size={16} /> : <Plus size={16} />} {showForm ? 'Cancel' : 'Add New Company'}
          </button>
        </div>
      </div>

      {showForm && (
        <div className="panel p-5 mb-6">
          <h3 className="font-display font-bold text-text-primary mb-4">New Company</h3>
          {error && <p className="text-danger text-sm mb-3">{error}</p>}
          <div className="grid sm:grid-cols-2 gap-3 mb-3">
            <input placeholder="Company name (e.g. Zoho Corporation)" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="bg-bg-panel2 border border-bord rounded-lg px-3 py-2.5 text-sm text-text-primary" />
            <input placeholder="Industry (e.g. SAAS, FINTECH)" value={form.industry}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
              className="bg-bg-panel2 border border-bord rounded-lg px-3 py-2.5 text-sm text-text-primary" />
            <select value={form.tier} onChange={(e) => setForm({ ...form, tier: e.target.value })}
              className="bg-bg-panel2 border border-bord rounded-lg px-3 py-2.5 text-sm text-text-primary">
              <option value="STRATEGIC">Strategic</option>
              <option value="GOLD">Gold</option>
              <option value="SILVER">Silver</option>
            </select>
            <input placeholder="Avg package (LPA, e.g. 6.5)" value={form.avgPackageLpa} type="number" step="0.1"
              onChange={(e) => setForm({ ...form, avgPackageLpa: e.target.value })}
              className="bg-bg-panel2 border border-bord rounded-lg px-3 py-2.5 text-sm text-text-primary" />
            <input placeholder="Status (e.g. Active Recruitment)" value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="bg-bg-panel2 border border-bord rounded-lg px-3 py-2.5 text-sm text-text-primary sm:col-span-2" />
            <textarea placeholder="Short description (optional)" value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="bg-bg-panel2 border border-bord rounded-lg px-3 py-2.5 text-sm text-text-primary sm:col-span-2" rows={2} />
          </div>
          <button disabled={saving} onClick={submitCompany} className="btn-primary px-5 py-2 text-sm disabled:opacity-60">
            {saving ? 'Saving...' : 'Save Company'}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="panel p-5"><p className="text-xs font-semibold text-text-secondary mb-1">TOTAL PARTNERS</p><p className="text-3xl font-bold text-text-primary">{total}</p></div>
        <div className="panel p-5"><p className="text-xs font-semibold text-text-secondary mb-1">STRATEGIC TIER</p><p className="text-3xl font-bold text-brand-primary">{companies.filter(c => c.tier === 'STRATEGIC').length}</p></div>
        <div className="panel p-5"><p className="text-xs font-semibold text-text-secondary mb-1">AVG AI HEALTH</p><p className="text-3xl font-bold text-success">{avgHealth}</p></div>
      </div>

      {loading ? (
        <p className="text-text-muted">Loading companies...</p>
      ) : companies.length === 0 ? (
        <div className="panel p-8 text-center"><p className="text-text-secondary">No partner companies added yet.</p></div>
      ) : (
        <div className="panel divide-y divide-bord">
          {companies.map((c) => (
            <div key={c.id} className="flex items-center gap-4 p-4">
              <div className="w-10 h-10 rounded-lg bg-bg-panel2 flex items-center justify-center font-bold text-brand-primary">{c.name?.charAt(0)}</div>
              <div className="flex-1">
                <p className="font-semibold text-text-primary text-sm">{c.name}</p>
                <p className="text-xs text-text-muted flex items-center gap-1"><MapPin size={10}/> {c.status}</p>
              </div>
              <span className="px-2 py-0.5 rounded text-xs bg-bg-panel2 text-text-secondary">{c.industry}</span>
              <span className={`text-sm font-semibold px-2 py-0.5 rounded-md ${tierColor[c.tier] || 'text-text-muted bg-bg-panel2'}`}>{c.tier}</span>
              <div className="w-28">
                <div className="h-1.5 bg-bg-panel2 rounded-full"><div className="h-full bg-success rounded-full" style={{width:`${c.aiHealthScore}%`}} /></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  )
}

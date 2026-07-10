import React, { useCallback, useState } from 'react'
import { LayoutGrid, FileText, LineChart, Settings, Users, Download } from 'lucide-react'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts'
import DashboardLayout from '../components/DashboardLayout'
import RefreshButton from '../components/RefreshButton'
import useAutoRefresh from '../hooks/useAutoRefresh'
import client from '../api/client'

const NAV = [
  { label: 'Pipeline', href: '/recruiter', icon: LayoutGrid },
  { label: 'Offers', href: '/recruiter/offers', icon: FileText },
  { label: 'Analytics', href: '/recruiter/analytics', icon: LineChart },
  { label: 'Settings', href: '/recruiter/settings', icon: Settings },
]

export default function RecruiterDashboard() {
  const [summary, setSummary] = useState({ total: 0, acceptanceRate: 0, accepted: 0, pending: 0, declined: 0, rescinded: 0 })
  const [offers, setOffers] = useState([])
  const [pendingCandidates, setPendingCandidates] = useState([])
  const [issuingFor, setIssuingFor] = useState(null)
  const [form, setForm] = useState({ packageAmount: '', department: '' })
  const [message, setMessage] = useState('')

  const loadAll = useCallback(async () => {
    const [summaryRes, offersRes, pendingRes] = await Promise.all([
      client.get('/recruiter/offers/summary').catch(() => ({ data: {} })),
      client.get('/recruiter/offers?limit=10&offset=0').catch(() => ({ data: { offers: [] } })),
      client.get('/recruiter/candidates/pending-offer').catch(() => ({ data: [] })),
    ])
    setSummary(summaryRes.data || {})
    setOffers(offersRes.data.offers || [])
    setPendingCandidates(pendingRes.data || [])
  }, [])

  const { refreshing, refresh } = useAutoRefresh(loadAll, [])

  const pieData = [
    { name: 'Accepted', value: summary.accepted, color: 'var(--color-success)' },
    { name: 'Pending', value: summary.pending, color: 'var(--color-brand-secondary)' },
    { name: 'Declined', value: summary.declined, color: 'var(--color-danger)' },
    { name: 'Rescinded', value: summary.rescinded, color: 'var(--color-text-muted)' },
  ]

  const statusColor = { ACCEPTED: 'text-success bg-success/10', PENDING: 'text-brand-secondary bg-brand-secondary/10', DECLINED: 'text-danger bg-danger/10', RESCINDED: 'text-text-muted bg-bg-panel2' }

  const openIssueForm = (application) => {
    setIssuingFor(application.id)
    setForm({ packageAmount: '', department: application.roleTitle || '' })
    setMessage('')
  }

  const submitOffer = async (applicationId) => {
    if (!form.packageAmount || !form.department) {
      setMessage('Enter both package amount and department.')
      return
    }
    try {
      await client.post('/recruiter/offers/issue', {
        applicationId,
        packageAmount: form.packageAmount,
        department: form.department,
      })
      setMessage('Offer issued! Email notification sent to the candidate (if mail is configured).')
      setIssuingFor(null)
      await loadAll()
    } catch (err) {
      setMessage('Failed to issue offer. Check backend logs.')
    }
  }

  const downloadOfferPdf = async (offer) => {
    try {
      const res = await client.get(`/recruiter/offers/${offer.id}/pdf`, {
        params: {
          applicationId: offer.applicationId,
          packageAmount: '₹' + Number(offer.packageAmount).toLocaleString(),
          department: offer.department,
        },
        responseType: 'blob',
      })
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
      const link = document.createElement('a')
      link.href = url
      link.download = `offer-letter-${offer.id}.pdf`
      link.click()
      window.URL.revokeObjectURL(url)
    } catch {
      setMessage('Could not download PDF. Check backend logs.')
    }
  }

  return (
    <DashboardLayout portalLabel="RECRUITER PORTAL" navItems={NAV}>
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <h1 className="font-display text-3xl font-bold text-text-primary">Offer Management</h1>
        <RefreshButton onClick={refresh} refreshing={refreshing} />
      </div>

      {message && (
        <div className="mb-4 px-4 py-3 rounded-xl bg-brand-primary/10 border border-brand-primary/30 text-brand-primary text-sm">
          {message}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="panel panel-hover p-5">
          <p className="text-xs font-semibold text-text-secondary mb-2">TOTAL OFFERS RELEASED</p>
          <p className="text-3xl font-bold text-text-primary">{summary.total}</p>
        </div>
        <div className="panel panel-hover p-5">
          <p className="text-xs font-semibold text-text-secondary mb-2">ACCEPTANCE RATE</p>
          <p className="text-3xl font-bold text-success">{summary.acceptanceRate}%</p>
          <div className="h-1.5 bg-bg-panel2 rounded-full mt-2"><div className="h-full bg-success rounded-full" style={{ width: `${summary.acceptanceRate}%` }} /></div>
        </div>
        <div className="panel panel-hover p-5">
          <p className="text-xs font-semibold text-text-secondary mb-2">PENDING RESPONSES</p>
          <p className="text-3xl font-bold text-brand-secondary">{summary.pending}</p>
        </div>
        <div className="panel panel-hover p-5 border-brand-primary/40">
          <p className="text-xs font-semibold text-text-secondary mb-2">CANDIDATES AWAITING OFFER</p>
          <p className="text-3xl font-bold text-brand-primary">{pendingCandidates.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 panel p-6">
          <h3 className="font-display font-bold text-text-primary mb-4">Offer Status Distribution</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100} paddingAngle={3}>
                {pieData.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="panel p-6">
          <h3 className="font-display font-bold text-text-primary mb-4 flex items-center gap-2"><Users size={18}/> Candidates Awaiting Offer</h3>
          {pendingCandidates.length === 0 ? (
            <p className="text-text-muted text-sm">No selected candidates awaiting an offer right now.</p>
          ) : (
            <div className="space-y-3 max-h-72 overflow-y-auto">
              {pendingCandidates.map((c) => (
                <div key={c.id} className="bg-bg-panel2 rounded-xl p-3">
                  <p className="font-semibold text-text-primary text-sm">{c.studentName}</p>
                  <p className="text-xs text-text-muted mb-2">{c.roleTitle} @ {c.companyName}</p>
                  {issuingFor === c.id ? (
                    <div className="space-y-2">
                      <input placeholder="Package amount (₹)" value={form.packageAmount}
                        onChange={(e) => setForm({ ...form, packageAmount: e.target.value })}
                        className="w-full bg-bg-panel border border-bord rounded-lg px-3 py-2 text-xs text-text-primary" />
                      <input placeholder="Department" value={form.department}
                        onChange={(e) => setForm({ ...form, department: e.target.value })}
                        className="w-full bg-bg-panel border border-bord rounded-lg px-3 py-2 text-xs text-text-primary" />
                      <div className="flex gap-2">
                        <button onClick={() => submitOffer(c.id)} className="btn-primary flex-1 py-1.5 text-xs">Confirm</button>
                        <button onClick={() => setIssuingFor(null)} className="px-3 py-1.5 text-xs bg-bg-panel rounded-lg text-text-muted">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <button onClick={() => openIssueForm(c)} className="btn-primary w-full py-1.5 text-xs">Issue Offer</button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="panel p-6">
        <h3 className="font-display font-bold text-text-primary mb-4">Recent Offer Activity</h3>
        {offers.length === 0 ? (
          <p className="text-text-muted text-sm">No offers issued yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-text-muted text-xs font-semibold border-b border-bord">
                <th className="pb-3">Candidate</th><th className="pb-3">Department</th><th className="pb-3">Package</th><th className="pb-3">Status</th><th className="pb-3">AI Yield</th><th className="pb-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bord">
              {offers.map((o, i) => (
                <tr key={i}>
                  <td className="py-3 font-medium text-text-primary">{o.candidateName}</td>
                  <td className="py-3 text-text-secondary">{o.department}</td>
                  <td className="py-3 text-text-secondary">₹{Number(o.packageAmount).toLocaleString()}</td>
                  <td className="py-3"><span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusColor[o.status]}`}>{o.status}</span></td>
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-bg-panel2 rounded-full"><div className="h-full bg-brand-primary rounded-full" style={{ width: `${o.aiYieldScore}%` }} /></div>
                      <span className="text-xs text-text-secondary">{o.aiYieldScore}%</span>
                    </div>
                  </td>
                  <td className="py-3">
                    <button
                      onClick={() => downloadOfferPdf(o)}
                      className="text-xs text-brand-primary flex items-center gap-1"
                    >
                      <Download size={12} /> PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </DashboardLayout>
  )
}

import React, { useState } from 'react'
import { LayoutGrid, FileText, Bot, Building2, CalendarDays, BarChart3, ClipboardList, Mic, Sparkles } from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'
import client from '../api/client'

const NAV = [
  { label: 'Dashboard', href: '/student', icon: LayoutGrid },
  { label: 'Resume Hub', href: '/student/resume-hub', icon: FileText },
  { label: 'Career AI Agent', href: '/student/career-agent', icon: Bot },
  { label: 'Companies', href: '/student/companies', icon: Building2 },
  { label: 'Drives', href: '/student/drives', icon: CalendarDays },
  { label: 'My Applications', href: '/student/applications', icon: ClipboardList },
  { label: 'Reports', href: '/student/reports', icon: BarChart3 },
]

const ROLES = ['Software Developer Trainee', 'Associate Support Engineer', 'Systems Engineer', 'Data Analyst', 'Product Support Specialist']

export default function MockInterviewPage() {
  const [role, setRole] = useState(ROLES[0])
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!answer.trim()) return
    setLoading(true)
    setFeedback('')
    try {
      const res = await client.post('/students/mock-interview-feedback', { role, answer })
      setFeedback(res.data.feedback)
    } catch {
      setFeedback('Could not reach the AI service. Check backend + Gemini API key configuration.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <DashboardLayout portalLabel="STUDENT PORTAL" navItems={NAV}>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-text-primary flex items-center gap-2">
          <Mic className="text-brand-primary" /> AI Mock Interview
        </h1>
        <p className="text-text-secondary mt-1">Practice answering a question, get instant AI feedback on what to improve.</p>
      </div>

      <div className="panel p-6 max-w-2xl">
        <label className="text-xs font-semibold text-text-secondary block mb-2">TARGET ROLE</label>
        <select value={role} onChange={(e) => setRole(e.target.value)}
          className="w-full bg-bg-panel2 border border-bord rounded-xl py-3 px-4 text-text-primary mb-5 focus:outline-none focus:border-brand-primary">
          {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
        </select>

        <label className="text-xs font-semibold text-text-secondary block mb-2">
          SAMPLE QUESTION: "Tell me about a challenging project you worked on."
        </label>
        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          rows={6}
          placeholder="Type your answer here as if you were in a real interview..."
          className="w-full bg-bg-panel2 border border-bord rounded-xl p-4 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-brand-primary resize-none mb-4"
        />

        <button onClick={handleSubmit} disabled={loading} className="btn-primary w-full py-3 disabled:opacity-50">
          {loading ? 'Getting AI Feedback...' : 'Submit Answer for Feedback'}
        </button>

        {feedback && (
          <div className="mt-5 bg-bg-panel2 rounded-xl p-4 text-sm text-text-primary leading-relaxed">
            <p className="text-xs font-semibold text-brand-primary mb-2 flex items-center gap-1.5"><Sparkles size={13}/> AI INTERVIEWER FEEDBACK</p>
            {feedback}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

import React, { useState } from 'react'
import { LayoutGrid, FileText, Bot, Building2, CalendarDays, BarChart3, Sparkles, Upload, Mic, ClipboardList } from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'
import client from '../api/client'
import { SKILL_MODULES_TN } from '../data/tnData'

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

export default function ResumeHubPage() {
  const [resumeText, setResumeText] = useState('')
  const [analysis, setAnalysis] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleAnalyze = async () => {
    if (!resumeText.trim()) {
      setError('Paste your resume text first, machi.')
      return
    }
    setError('')
    setLoading(true)
    setAnalysis('')
    try {
      const res = await client.post('/students/analyze-resume', { resumeText })
      setAnalysis(res.data.summary)
    } catch (err) {
      setError('Could not reach the AI service. Check backend is running and Gemini key is set.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <DashboardLayout portalLabel="STUDENT PORTAL" navItems={NAV}>
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-text-primary">AI Resume Hub</h1>
        <p className="text-text-secondary mt-1">Paste your resume text below — our AI (Gemini) extracts your skills and gives you a placement-readiness summary, tuned for TN campus drives.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="panel p-6">
          <p className="text-xs font-semibold text-brand-primary mb-3 flex items-center gap-1.5"><Upload size={14} /> PASTE RESUME TEXT</p>
          <textarea
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            rows={14}
            placeholder="Paste your resume content here (education, skills, projects, internships)..."
            className="w-full bg-bg-panel2 border border-bord rounded-xl p-4 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-brand-primary resize-none"
          />
          {error && <p className="text-danger text-sm mt-2">{error}</p>}
          <button onClick={handleAnalyze} disabled={loading} className="btn-primary w-full py-3 mt-4 disabled:opacity-50">
            {loading ? 'Analyzing with Gemini...' : 'Analyze My Resume'}
          </button>
        </div>

        <div className="panel p-6">
          <p className="text-xs font-semibold text-brand-primary mb-3 flex items-center gap-1.5"><Sparkles size={14} /> AI ANALYSIS RESULT</p>
          {!analysis && !loading && (
            <p className="text-text-muted text-sm">Your extracted skills & summary will appear here after analysis.</p>
          )}
          {loading && <p className="text-text-secondary text-sm animate-pulse">Reading your resume, one moment...</p>}
          {analysis && (
            <div className="bg-bg-panel2 rounded-xl p-4 text-sm text-text-primary leading-relaxed whitespace-pre-wrap">
              {analysis}
            </div>
          )}
        </div>
      </div>

      <div className="mt-8">
        <h2 className="font-display text-xl font-bold text-text-primary mb-4">TN-Focused Prep Modules</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {SKILL_MODULES_TN.map((m) => (
            <div key={m.name} className="panel panel-hover p-5">
              <span className="inline-block px-2 py-1 rounded-md bg-brand-primary/10 text-brand-primary text-xs font-semibold mb-3">{m.category}</span>
              <h3 className="font-semibold text-text-primary mb-2">{m.name}</h3>
              <p className="text-sm text-text-secondary leading-relaxed">{m.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}

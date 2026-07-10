import React, { useState, useRef, useEffect } from 'react'
import { LayoutGrid, FileText, Bot, Building2, CalendarDays, BarChart3, Send, Sparkles, Mic, ClipboardList } from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'
import client from '../api/client'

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

const STARTER_PROMPTS = [
  'How do I prepare for Zoho\'s coding round?',
  'What\'s the typical CTC at TCS Chennai for freshers?',
  'How do I explain a backlog in my interview?',
  'Tips for Cognizant Coimbatore aptitude test?',
]

export default function CareerAIAgentPage() {
  const [messages, setMessages] = useState([
    { role: 'agent', text: "Vanakkam! I'm your PlaceAI Career Agent. Ask me anything about placements, interview prep, or specific TN companies — Zoho, Freshworks, TCS, Cognizant, and more." }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const scrollRef = useRef(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  const send = async (text) => {
    const messageText = text || input
    if (!messageText.trim()) return
    setMessages((prev) => [...prev, { role: 'user', text: messageText }])
    setInput('')
    setLoading(true)
    try {
      const res = await client.post('/students/career-chat', { message: messageText })
      setMessages((prev) => [...prev, { role: 'agent', text: res.data.reply }])
    } catch {
      setMessages((prev) => [...prev, { role: 'agent', text: "Sorry, I couldn't reach the AI service right now. Check that the backend is running and a Gemini API key is configured." }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <DashboardLayout portalLabel="STUDENT PORTAL" navItems={NAV}>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-text-primary flex items-center gap-2">
            <Bot className="text-brand-primary" /> Career AI Agent
          </h1>
          <p className="text-text-secondary mt-1">Powered by Google Gemini — grounded in Tamil Nadu placement context.</p>
        </div>
      </div>

      <div className="panel flex flex-col h-[560px]">
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-gradient-to-br from-brand-primary to-brand-secondary text-white'
                  : 'bg-bg-panel2 text-text-primary'
              }`}>
                {m.role === 'agent' && <Sparkles size={12} className="inline mr-1.5 text-brand-primary" />}
                {m.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-bg-panel2 rounded-2xl px-4 py-3 text-sm text-text-muted animate-pulse">Thinking...</div>
            </div>
          )}
        </div>

        <div className="border-t border-bord p-4">
          <div className="flex flex-wrap gap-2 mb-3">
            {STARTER_PROMPTS.map((p) => (
              <button key={p} onClick={() => send(p)} className="text-xs px-3 py-1.5 rounded-full bg-bg-panel2 text-text-secondary hover:text-brand-primary hover:bg-brand-primary/10 transition">
                {p}
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()}
              placeholder="Ask about placements, interviews, or specific companies..."
              className="flex-1 bg-bg-panel2 border border-bord rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-brand-primary"
            />
            <button onClick={() => send()} disabled={loading} className="btn-primary px-5 py-3 disabled:opacity-50">
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

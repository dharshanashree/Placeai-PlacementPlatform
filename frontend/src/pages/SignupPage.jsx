import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Zap, User, Mail, Lock, GraduationCap, ShieldCheck, Briefcase } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import ThemeSwitcher from '../components/ThemeSwitcher'

const ROLES = [
  { id: 'STUDENT', label: 'Student', icon: GraduationCap },
  { id: 'OFFICER', label: 'Officer', icon: ShieldCheck },
  { id: 'RECRUITER', label: 'Recruiter', icon: Briefcase },
]

export default function SignupPage() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('STUDENT')
  const [agreed, setAgreed] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signup } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!agreed) {
      setError('Please agree to the Terms of Service and Privacy Policy.')
      return
    }
    setLoading(true)
    try {
      const data = await signup(fullName, email, password, role)
      const target = { STUDENT: '/student', OFFICER: '/officer', RECRUITER: '/recruiter' }[data.role] || '/'
      navigate(target)
    } catch (err) {
      setError(err.response?.data?.error || 'Signup failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 relative">
      <div className="absolute top-6 right-6"><ThemeSwitcher /></div>
      <div className="absolute -top-32 left-1/4 w-96 h-96 rounded-full bg-brand-primary opacity-10 blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-72 h-72 rounded-full bg-brand-accent opacity-10 blur-3xl" />

      <div className="panel w-full max-w-lg p-8 relative z-10">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center">
            <Zap size={16} className="text-white" fill="currentColor" />
          </div>
          <span className="font-display font-bold text-text-primary">PlaceAI</span>
        </div>

        <h2 className="font-display text-2xl font-bold text-text-primary mb-1">Create an account</h2>
        <p className="text-text-secondary text-sm mb-6">Elevate your recruitment journey today.</p>

        {error && (
          <div className="mb-4 px-4 py-3 rounded-lg bg-danger/10 border border-danger/30 text-danger text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-text-secondary block mb-2">FULL NAME</label>
            <div className="relative">
              <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
              <input required value={fullName} onChange={(e) => setFullName(e.target.value)}
                placeholder="John Doe"
                className="w-full bg-bg-panel2 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-brand-primary transition" />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-text-secondary block mb-2">WORK / COLLEGE EMAIL</label>
            <div className="relative">
              <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="john@university.edu"
                className="w-full bg-bg-panel2 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-brand-primary transition" />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-text-secondary block mb-2">YOUR ROLE</label>
            <div className="grid grid-cols-3 gap-3">
              {ROLES.map(({ id, label, icon: Icon }) => (
                <button type="button" key={id} onClick={() => setRole(id)}
                  className={`flex flex-col items-center gap-2 py-4 rounded-xl border transition ${
                    role === id ? 'border-brand-primary bg-brand-primary/10 shadow-glow' : 'border-white/10 bg-bg-panel2'
                  }`}>
                  <Icon size={20} className={role === id ? 'text-brand-primary' : 'text-text-muted'} />
                  <span className={`text-sm font-medium ${role === id ? 'text-brand-primary' : 'text-text-secondary'}`}>{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-text-secondary block mb-2">PASSWORD</label>
            <div className="relative">
              <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-bg-panel2 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-brand-primary transition" />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-text-secondary">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)}
              className="rounded accent-brand-primary" />
            I agree to the Terms of Service and Privacy Policy.
          </label>

          <button type="submit" disabled={loading} className="w-full btn-primary py-3.5 font-display disabled:opacity-50">
            {loading ? 'Creating Account...' : 'Create Account →'}
          </button>
        </form>

        <p className="text-center text-text-secondary text-sm mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-secondary font-semibold hover:underline">Sign in here</Link>
        </p>
      </div>
    </div>
  )
}

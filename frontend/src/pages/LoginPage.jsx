import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Zap, Mail, Lock, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import ThemeSwitcher from '../components/ThemeSwitcher'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await login(email, password)
      const target = { STUDENT: '/student', OFFICER: '/officer', RECRUITER: '/recruiter' }[data.role] || '/'
      navigate(target)
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel - branding */}
      <div className="hidden lg:flex flex-col justify-center flex-1 px-16 relative overflow-hidden">
        <div className="absolute -top-20 -left-20 w-96 h-96 rounded-full bg-brand-primary opacity-20 blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-0 right-0 w-72 h-72 rounded-full bg-brand-accent opacity-10 blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-12">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center">
              <Zap size={20} className="text-white" fill="currentColor" />
            </div>
            <span className="font-display font-bold text-xl text-text-primary">PlaceAI</span>
          </div>

          <p className="text-brand-primary font-semibold text-sm tracking-widest mb-4">VANAKKAM · TAMIL NADU'S CAMPUS PLACEMENT AI</p>
          <h1 className="font-display text-5xl font-bold leading-tight mb-6 gradient-text">
            Un Padipu, Un Ooru,<br />Un Placement.<br />AI Udan.
          </h1>
          <p className="text-text-secondary max-w-md mb-10">
            Built for Tamil Nadu engineering colleges — from Chennai's SaaS giants like Zoho and
            Freshworks to Coimbatore's industrial belt. Real readiness scoring connects your
            skills with the companies actually hiring here.
          </p>

          <div className="flex gap-4">
            <div className="panel px-6 py-4">
              <p className="text-brand-primary text-xs font-semibold mb-1">TN COMPANIES ONBOARD</p>
              <p className="text-2xl font-bold text-text-primary">120+</p>
            </div>
            <div className="panel px-6 py-4">
              <p className="text-brand-primary text-xs font-semibold mb-1">ACTIVE DRIVES</p>
              <p className="text-2xl font-bold text-text-primary">340+</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right panel - form */}
      <div className="w-full lg:w-[480px] flex flex-col justify-center px-8 sm:px-16 bg-bg-panel relative">
        <div className="absolute top-6 right-6"><ThemeSwitcher /></div>

        <h2 className="font-display text-3xl font-bold text-text-primary mb-2">Welcome Back</h2>
        <p className="text-text-secondary mb-8">Access your placement dashboard and AI insights.</p>

        {error && (
          <div className="mb-4 px-4 py-3 rounded-lg bg-danger/10 border border-danger/30 text-danger text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-xs font-semibold text-text-secondary block mb-2">CORPORATE EMAIL</label>
            <div className="relative">
              <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full bg-bg-panel2 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-brand-primary transition"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-text-secondary block mb-2">SECURITY PASSWORD</label>
            <div className="relative">
              <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                type={showPassword ? 'text' : 'password'} required value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-bg-panel2 border border-white/10 rounded-xl py-3 pl-11 pr-11 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-brand-primary transition"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted">
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading}
            className="w-full btn-primary py-3.5 font-display disabled:opacity-50">
            {loading ? 'Signing In...' : 'Sign In to Portal'}
          </button>
        </form>

        <p className="text-center text-text-secondary text-sm mt-8">
          New to the platform?{' '}
          <Link to="/signup" className="text-brand-secondary font-semibold hover:underline">Request Access</Link>
        </p>
      </div>
    </div>
  )
}

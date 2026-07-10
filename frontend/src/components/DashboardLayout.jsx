import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Zap, Bell, LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import ThemeSwitcher from './ThemeSwitcher'

export default function DashboardLayout({ portalLabel, navItems, children }) {
  const { user, logout } = useAuth()
  const location = useLocation()

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-bord flex flex-col p-6 hidden md:flex bg-bg-panel/40">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center shadow-glow">
            <Zap size={17} className="text-white" fill="currentColor" />
          </div>
          <span className="font-display font-bold text-lg text-text-primary">PlaceAI</span>
        </div>
        <p className="text-[11px] font-semibold tracking-wide text-brand-primary/70 mb-10 uppercase">{portalLabel}</p>

        <nav className="space-y-1 flex-1">
          {navItems.map((item) => {
            const active = location.pathname === item.href
            return (
              <Link key={item.label} to={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition ${
                  active
                    ? 'bg-brand-primary/10 text-brand-primary font-semibold'
                    : 'text-text-secondary hover:bg-bg-panel2'
                }`}>
                <item.icon size={17} />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <button onClick={logout} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-text-secondary hover:bg-bg-panel2 mt-auto">
          <LogOut size={17} /> Logout
        </button>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        <header className="flex items-center justify-between px-8 py-5 border-b border-bord">
          <div className="relative w-96 max-w-full hidden sm:block">
            <input placeholder="Search..." className="w-full bg-bg-panel border border-bord rounded-xl py-2.5 px-4 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-brand-primary" />
          </div>
          <div className="flex items-center gap-4 ml-auto">
            <ThemeSwitcher />
            <button className="relative w-10 h-10 rounded-xl panel flex items-center justify-center">
              <Bell size={17} className="text-text-secondary" />
              <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-danger" />
            </button>
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-text-primary leading-tight">{user?.fullName}</p>
                <p className="text-xs text-brand-primary font-semibold">{user?.role}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center text-white font-bold">
                {user?.fullName?.charAt(0) || 'U'}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-8 overflow-y-auto">{children}</main>
      </div>
    </div>
  )
}

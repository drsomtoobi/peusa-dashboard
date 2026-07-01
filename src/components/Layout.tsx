import { NavLink, Outlet } from 'react-router-dom'
import {
  LayoutDashboard,
  FileText,
  DollarSign,
  Activity,
  Bell,
  Brain,
} from 'lucide-react'

const nav = [
  { to: '/', label: 'Case Pipeline', icon: LayoutDashboard },
  { to: '/reports', label: 'Report Tracker', icon: FileText },
  { to: '/billing', label: 'Billing', icon: DollarSign },
  { to: '/activity', label: 'Activity Log', icon: Activity },
  { to: '/notifications', label: 'Notifications', icon: Bell },
]

export default function Layout() {
  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#F4F7FB' }}>
      {/* Sidebar */}
      <aside className="w-60 flex-shrink-0 flex flex-col relative" style={{
        background: 'linear-gradient(180deg, #0F1E3C 0%, #1B2A4A 100%)',
        boxShadow: '4px 0 24px rgba(0,0,0,0.15)'
      }}>
        {/* Logo */}
        <div className="px-5 py-6">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #00B48C, #00D4A8)', boxShadow: '0 2px 8px rgba(0,180,140,0.4)' }}>
              <Brain size={17} className="text-white" />
            </div>
            <div>
              <div className="text-white font-bold text-sm tracking-wide">PEUSA</div>
              <div className="text-white/40 text-xs">Case Management</div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="mx-5 mb-4" style={{ height: '1px', background: 'rgba(255,255,255,0.07)' }} />

        {/* Nav */}
        <nav className="flex-1 px-3 space-y-0.5">
          <p className="text-white/25 text-xs font-semibold uppercase tracking-widest px-3 mb-2">Navigation</p>
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-150 ${
                  isActive
                    ? 'text-white font-semibold'
                    : 'text-white/50 hover:text-white/90 hover:bg-white/5'
                }`
              }
              style={({ isActive }) => isActive ? {
                background: 'linear-gradient(135deg, rgba(0,180,140,0.25), rgba(0,180,140,0.1))',
                boxShadow: 'inset 0 0 0 1px rgba(0,180,140,0.3)'
              } : {}}
            >
              {({ isActive }) => (
                <>
                  <span className={`flex-shrink-0 ${isActive ? 'text-teal-400' : ''}`}>
                    <Icon size={15} />
                  </span>
                  {label}
                  {isActive && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-teal-400 flex-shrink-0" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 mx-3 mb-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #00B48C, #00D4A8)' }}>
              <span className="text-white text-xs font-bold">SO</span>
            </div>
            <div className="min-w-0">
              <div className="text-white text-xs font-semibold truncate">Dr. Somto Obi</div>
              <div className="text-white/35 text-xs">Administrator</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        {/* Top bar */}
        <div className="sticky top-0 z-10 px-6 py-3 flex items-center justify-between"
          style={{
            background: 'rgba(244,247,251,0.85)',
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid rgba(0,0,0,0.06)'
          }}>
          <div className="text-xs text-slate-400 font-medium">
            Psychiatric Evaluations USA · Case Management System
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
            <span className="text-xs text-slate-400">Live</span>
          </div>
        </div>
        <div className="page-enter">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

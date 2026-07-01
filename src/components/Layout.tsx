import { NavLink, Outlet } from 'react-router-dom'
import {
  LayoutDashboard,
  FileText,
  DollarSign,
  Activity,
  Bell,
  Stethoscope,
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
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 flex flex-col" style={{ background: '#1B2A4A' }}>
        {/* Logo */}
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: '#00B48C' }}>
              <Stethoscope size={16} className="text-white" />
            </div>
            <div>
              <div className="text-white font-bold text-sm">PEUSA</div>
              <div className="text-white/50 text-xs">Case Management</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'text-white font-medium'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`
              }
              style={({ isActive }) => isActive ? { background: '#00B48C' } : {}}
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
              <span className="text-white text-xs font-bold">SO</span>
            </div>
            <div>
              <div className="text-white text-xs font-medium">Dr. Somto Obi</div>
              <div className="text-white/40 text-xs">Admin</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}

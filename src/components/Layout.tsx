import { NavLink, Outlet } from 'react-router-dom'
import {
  LayoutDashboard,
  FileText,
  DollarSign,
  Activity,
  Bell,
  Scale,
} from 'lucide-react'

const nav = [
  { to: '/', label: 'Case Pipeline', icon: LayoutDashboard },
  { to: '/reports', label: 'Report Tracker', icon: FileText },
  { to: '/billing', label: 'Billing', icon: DollarSign },
  { to: '/activity', label: 'Activity Log', icon: Activity },
  { to: '/notifications', label: 'Notifications', icon: Bell },
]

const NAVY = '#1E3A5F'

export default function Layout() {
  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#F9FAFB' }}>
      {/* Sidebar */}
      <aside style={{
        width: 232,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        background: NAVY,
        boxShadow: '2px 0 16px rgba(0,0,0,0.12)',
        zIndex: 10,
      }}>
        {/* Logo */}
        <div style={{ padding: '22px 20px 18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 8,
              background: 'white',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}>
              <Scale size={17} style={{ color: NAVY }} />
            </div>
            <div>
              <div style={{ color: 'white', fontWeight: 700, fontSize: 13, letterSpacing: '0.02em', lineHeight: 1.2 }}>
                PEUSA
              </div>
              <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: 10.5, marginTop: 1, lineHeight: 1.2 }}>
                Case Management
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: 'rgba(255,255,255,0.1)', margin: '0 16px 12px' }} />

        {/* Nav label */}
        <div style={{ padding: '0 20px 6px', fontSize: 10, fontWeight: 700, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          Menu
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '0 10px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '9px 12px',
                borderRadius: 8,
                fontSize: 13.5,
                fontWeight: isActive ? 600 : 400,
                color: isActive ? 'white' : 'rgba(255,255,255,0.55)',
                textDecoration: 'none',
                background: isActive ? 'rgba(255,255,255,0.12)' : 'transparent',
                transition: 'all 0.15s',
                borderLeft: isActive ? '3px solid rgba(255,255,255,0.8)' : '3px solid transparent',
              })}
              onMouseEnter={e => {
                const el = e.currentTarget as HTMLElement
                if (!el.style.background.includes('0.12')) {
                  el.style.background = 'rgba(255,255,255,0.06)'
                  el.style.color = 'rgba(255,255,255,0.85)'
                }
              }}
              onMouseLeave={e => {
                const el = e.currentTarget as HTMLElement
                if (!el.style.background.includes('0.12')) {
                  el.style.background = 'transparent'
                  el.style.color = 'rgba(255,255,255,0.55)'
                }
              }}
            >
              <Icon size={15} style={{ flexShrink: 0 }} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div style={{
          margin: '12px 10px',
          padding: '11px 12px',
          borderRadius: 8,
          background: 'rgba(255,255,255,0.07)',
          border: '1px solid rgba(255,255,255,0.1)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}>
          <div style={{
            width: 30, height: 30, borderRadius: 6,
            background: 'white',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <span style={{ fontSize: 10.5, fontWeight: 800, color: NAVY }}>SO</span>
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600, color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Dr. Somto Obi
            </div>
            <div style={{ fontSize: 10.5, color: 'rgba(255,255,255,0.35)', marginTop: 1 }}>Administrator</div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
        {/* Topbar */}
        <div style={{
          position: 'sticky', top: 0, zIndex: 9,
          padding: '10px 28px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: 'rgba(249,250,251,0.92)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid #E5E7EB',
        }}>
          <span style={{ fontSize: 12, color: '#9CA3AF', fontWeight: 500 }}>
            Psychiatric Evaluations USA · Case Management System
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#22C55E' }} />
            <span style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 500 }}>Live</span>
          </div>
        </div>
        <div className="page-enter" style={{ flex: 1 }}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}

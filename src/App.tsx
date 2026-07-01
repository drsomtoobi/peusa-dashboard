import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import CaseDetail from './pages/CaseDetail'
import ReportTracker from './pages/ReportTracker'
import Billing from './pages/Billing'
import ActivityLog from './pages/ActivityLog'
import Notifications from './pages/Notifications'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="cases/:id" element={<CaseDetail />} />
          <Route path="reports" element={<ReportTracker />} />
          <Route path="billing" element={<Billing />} />
          <Route path="activity" element={<ActivityLog />} />
          <Route path="notifications" element={<Notifications />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

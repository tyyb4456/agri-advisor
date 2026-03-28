import { Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import FarmersPage from './pages/FarmersPage'
import FarmerDetailPage from './pages/FarmerDetailPage'
import FieldHealthMapPage from './pages/FieldHealthMapPage'
import ProtectedRoute from './components/ProtectedRoute'
import AppLayout from './components/AppLayout'

function ProtectedLayout({ children }) {
  return (
    <ProtectedRoute>
      <AppLayout>{children}</AppLayout>
    </ProtectedRoute>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/login"          element={<LoginPage />} />
      <Route path="/dashboard"      element={<ProtectedLayout><DashboardPage /></ProtectedLayout>} />
      <Route path="/farmers"        element={<ProtectedLayout><FarmersPage /></ProtectedLayout>} />
      <Route path="/farmers/:phone" element={<ProtectedLayout><FarmerDetailPage /></ProtectedLayout>} />
      <Route path="/field-health"   element={<ProtectedLayout><FieldHealthMapPage /></ProtectedLayout>} />
      <Route path="*"               element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
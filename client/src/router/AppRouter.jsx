import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

import Home from '../pages/Home'
import ParcourDetail from '../pages/ParcourDetail'
import StepVideo from '../pages/StepVideo'
import MapScreen from '../pages/MapScreen'
import QRScanner from '../pages/QRScanner'
import FinParcours from '../pages/FinParcours'
import Quiz from '../pages/Quiz'
import Login from '../pages/Login'
import EtapeBloquee from '../pages/EtapeBloque'
import AdminDashboard from '../pages/AdminDashboard'
import EditParcours from '../pages/EditParcours'
import ProtectedRoute from './ProtectedRoute'

export default function AppRouter() {
  const { loading } = useAuth()

  if (loading) return (
    <div className="flex items-center justify-center h-screen">
      <div className="w-10 h-10 border-4 rounded-full animate-spin"
        style={{ borderColor: '#8B0000', borderTopColor: 'transparent' }} />
    </div>
  )

  return (
    <BrowserRouter>
      <Routes>
        {/* pages visiteurs */}
        <Route path="/" element={<Home />} />
        <Route path="/parcours/:id" element={<ParcourDetail />} />
        <Route path="/parcours/:id/etape/:etapeId" element={<StepVideo />} />
        <Route path="/parcours/:id/carte" element={<MapScreen />} />
        <Route path="/parcours/:id/fin" element={<FinParcours />} />
        <Route path="/parcours/:id/quiz" element={<Quiz />} />
        <Route path="/scanner" element={<QRScanner />} />
        <Route path="/carte" element={<MapScreen />} />
        <Route path="/login" element={<Login />} />

        {/* pages admin */}
        <Route path="/admin" element={
          <ProtectedRoute><AdminDashboard /></ProtectedRoute>
        } />
        <Route path="/admin/parcours/nouveau" element={
          <ProtectedRoute><EditParcours /></ProtectedRoute>
        } />
        <Route path="/admin/parcours/:id" element={
          <ProtectedRoute><EditParcours /></ProtectedRoute>
        } />
        <Route path="/parcours/:id/etape/:etapeId/bloquee" element={
          <EtapeBloquee />} />
      </Routes>

    </BrowserRouter>
  )
}
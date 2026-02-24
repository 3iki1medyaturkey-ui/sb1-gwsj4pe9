import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import { AdminProvider, useAdmin } from './AdminContext'
import AdminLayout from './components/AdminLayout'
import AdminLogin from './pages/AdminLogin'

const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))
const AdminKullanicilar = lazy(() => import('./pages/AdminKullanicilar'))
const AdminKatilimlar = lazy(() => import('./pages/AdminKatilimlar'))
const AdminKazananlar = lazy(() => import('./pages/AdminKazananlar'))
const AdminCekilis = lazy(() => import('./pages/AdminCekilis'))
const AdminAyarlar = lazy(() => import('./pages/AdminAyarlar'))

function AdminRoutes() {
  const { isAuthenticated } = useAdmin()

  if (!isAuthenticated) return <AdminLogin />

  const loader = (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-2 border-turuncu border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <AdminLayout>
      <Suspense fallback={loader}>
        <Routes>
          <Route index element={<AdminDashboard />} />
          <Route path="kullanicilar" element={<AdminKullanicilar />} />
          <Route path="katilimlar" element={<AdminKatilimlar />} />
          <Route path="kazananlar" element={<AdminKazananlar />} />
          <Route path="cekilis" element={<AdminCekilis />} />
          <Route path="ayarlar" element={<AdminAyarlar />} />
        </Routes>
      </Suspense>
    </AdminLayout>
  )
}

export default function AdminApp() {
  return (
    <AdminProvider>
      <AdminRoutes />
    </AdminProvider>
  )
}

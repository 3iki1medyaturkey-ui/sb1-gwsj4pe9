import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import AnaSayfa from './pages/AnaSayfa'

const AdminApp = lazy(() => import('./admin/AdminApp'))

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={
              <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-turuncu border-t-transparent rounded-full animate-spin" />
              </div>
            }>
              <AdminApp />
            </Suspense>
          }
        />
        <Route
          path="*"
          element={
            <AppProvider>
              <AnaSayfa />
            </AppProvider>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

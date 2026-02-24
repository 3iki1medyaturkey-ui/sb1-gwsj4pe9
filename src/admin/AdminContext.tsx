import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'

interface AdminAuth {
  token: string
  expiry: string
  kullanici_adi: string
}

interface AdminContextType {
  auth: AdminAuth | null
  girisYap: (auth: AdminAuth) => void
  cikisYap: () => void
  isAuthenticated: boolean
}

const AdminContext = createContext<AdminContextType | null>(null)

export function useAdmin() {
  const ctx = useContext(AdminContext)
  if (!ctx) throw new Error('useAdmin must be used within AdminProvider')
  return ctx
}

export function AdminProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AdminAuth | null>(null)

  useEffect(() => {
    const saved = localStorage.getItem('173_admin')
    if (saved) {
      try {
        const parsed: AdminAuth = JSON.parse(saved)
        if (new Date(parsed.expiry) > new Date()) {
          setAuth(parsed)
        } else {
          localStorage.removeItem('173_admin')
        }
      } catch {
        localStorage.removeItem('173_admin')
      }
    }
  }, [])

  function girisYap(a: AdminAuth) {
    localStorage.setItem('173_admin', JSON.stringify(a))
    setAuth(a)
  }

  function cikisYap() {
    localStorage.removeItem('173_admin')
    setAuth(null)
  }

  return (
    <AdminContext.Provider value={{ auth, girisYap, cikisYap, isAuthenticated: !!auth }}>
      {children}
    </AdminContext.Provider>
  )
}

import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { currentSession } from '../services/adminBackend'

export function AdminRouteGuard() {
  const [state, setState] = useState<'checking' | 'allowed' | 'denied'>('checking')
  useEffect(() => { let alive = true; currentSession().then((session) => { if (alive) setState(session ? 'allowed' : 'denied') }); return () => { alive = false } }, [])
  if (state === 'checking') return <div className="admin-loading">Checking Leadership Portal access…</div>
  return state === 'allowed' ? <Outlet /> : <Navigate to="/admin/login" replace />
}

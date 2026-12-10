import { useState, type FormEvent } from 'react'
import { ArrowLeft, KeyRound, ShieldCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { previewBanner, previewMode, signIn } from '../services/adminBackend'

export function AdminLoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState(previewMode ? (import.meta.env.VITE_DEMO_ADMIN_EMAIL || 'leadership@ucp.local') : '')
  const [password, setPassword] = useState(previewMode ? (import.meta.env.VITE_DEMO_ADMIN_PASSWORD || 'ChangeThisDemoPassword!') : '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError('')
    try { await signIn(email.trim(), password); navigate('/admin', { replace: true }) }
    catch (err) { setError(err instanceof Error ? err.message : 'Sign-in failed.') }
    finally { setBusy(false) }
  }
  return <div className="admin-login-page">
    <Link to="/" className="admin-back-link"><ArrowLeft size={16} /> Return to UCP</Link>
    <section className="admin-login-card">
      <div className="admin-login-mark"><ShieldCheck size={28} /></div>
      <span className="admin-eyebrow">UCP · LEADERSHIP ACCESS</span>
      <h1>Leadership Portal</h1>
      <p>Sign in with an authorized executive account to review submissions and coordinate follow-up.</p>
      {previewMode && <div className="admin-preview-banner">{previewBanner}</div>}
      {error && <div className="admin-form-error" role="alert">{error}</div>}
      <form onSubmit={submit} className="admin-login-form">
        <label>Executive email<input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@ucp.example" /></label>
        <label>Password<input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" /></label>
        <button className="button button-gold" disabled={busy}><KeyRound size={16} /> {busy ? 'Signing in…' : 'Sign in securely'}</button>
      </form>
      {previewMode && <small className="admin-login-hint">Preview login: leadership@ucp.local · ChangeThisDemoPassword! (override with VITE_DEMO_ADMIN_EMAIL / VITE_DEMO_ADMIN_PASSWORD).</small>}
      <div className="admin-attribution">Designed &amp; Engineered by <strong>Invinceible Core Software Firm</strong></div>
    </section>
  </div>
}

export type SubmissionKind = 'aspirant_applications' | 'member_registrations' | 'comrades_issues'
export type AdminRecord = Record<string, unknown> & {
  id: string
  reference_code: string
  created_at: string
  status: string
  school?: string
  department?: string
  programme_level?: string
  internal_notes?: string
  priority?: string
  phone?: string
  full_name?: string
}
export type AdminSection = 'overview' | 'aspirants' | 'members' | 'issues' | 'activity'
export const tables: { key: AdminSection; label: string; table?: SubmissionKind }[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'aspirants', label: 'Aspirant Vetting', table: 'aspirant_applications' },
  { key: 'members', label: 'Members & Volunteers', table: 'member_registrations' },
  { key: 'issues', label: "Comrades’ Voice", table: 'comrades_issues' },
  { key: 'activity', label: 'Activity Log' },
]

const env = import.meta.env
const baseUrl = (env.VITE_SUPABASE_URL || '').replace(/\/$/, '')
const anonKey = env.VITE_SUPABASE_ANON_KEY || ''
const live = Boolean(baseUrl && anonKey)
const SESSION_KEY = 'ucp-admin-session-v1'
const DATA_KEY = 'ucp-admin-preview-data-v1'
const ACTIVITY_KEY = 'ucp-admin-preview-activity-v1'
const DEMO_EMAIL = env.VITE_DEMO_ADMIN_EMAIL || 'leadership@ucp.local'
const DEMO_PASSWORD = env.VITE_DEMO_ADMIN_PASSWORD || 'ChangeThisDemoPassword!'
export const previewMode = !live
export const previewBanner = 'Local Preview Mode — Connect Supabase env vars for live multi-device sync.'

type Session = { access_token: string; refresh_token?: string; user: { id: string; email: string } }
const sessionStore = {
  read(): Session | null { try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null') } catch { return null } },
  write(value: Session | null) { if (value) sessionStorage.setItem(SESSION_KEY, JSON.stringify(value)); else sessionStorage.removeItem(SESSION_KEY) },
}

function ref(prefix: string) { return `${prefix}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random().toString(36).slice(2, 7).toUpperCase()}` }
function sampleRows(): Record<SubmissionKind, AdminRecord[]> {
  const now = new Date().toISOString()
  return {
    aspirant_applications: [
      { id: 'demo-a1', reference_code: 'UCP-ASP-DEMO-001', created_at: now, status: 'Secretariat Review', priority: 'Medium', full_name: 'Sample Aspirant — Preview Only', ballot_name: 'Comrade Sample', reg_number: 'DEMO/0001/2026', school: 'School of Business and Economics (SBE)', department: 'Department of Accounting and Finance (DAF)', programme_level: 'Undergraduate', year: '2nd Year', phone: '0700000001', email: 'aspirant@example.test', seat: 'Secretary General', pitch: 'This clearly labeled preview entry demonstrates the leadership vetting desk.', experience: 'Sample entry only.', internal_notes: 'Preview sample. Not a real applicant.' },
      { id: 'demo-a2', reference_code: 'UCP-ASP-DEMO-002', created_at: now, status: 'Submitted', priority: 'Low', full_name: 'Demo Applicant — Preview Only', reg_number: 'DEMO/0002/2026', school: 'School of Computing and Mathematics (SCM)', department: 'Department of Computer Science and Information Technology (DCSIT)', programme_level: 'Undergraduate', year: '1st Year', phone: '0700000002', email: 'demo@example.test', seat: 'Finance Secretary', pitch: 'A sample proposal for student representation and support.', internal_notes: 'Preview sample. Not a real applicant.' },
    ],
    member_registrations: [{ id: 'demo-m1', reference_code: 'UCP-MEM-DEMO-001', created_at: now, status: 'New', priority: 'Low', full_name: 'Sample Volunteer — Preview Only', school: 'School of Co-operatives and Community Development (SCCD)', department: 'Department of Community Development and Environmental Management (DCEM)', programme_level: 'Undergraduate', year: '3rd Year', phone: '0700000003', volunteer_track: 'Campus Mobilization & Ground Team', internal_notes: 'Preview sample. Not a real registration.' }],
    comrades_issues: [{ id: 'demo-i1', reference_code: 'UCP-ISS-DEMO-001', created_at: now, status: 'New', priority: 'Urgent', school: 'Institute of Technical and Vocational Education and Training (ITVET)', department: 'Diploma & Certificate Programmes (TVET)', programme_level: 'Diploma', is_anonymous: true, topic: 'Campus Wi-Fi & Digital Access', message: 'Preview issue entry for the Comrades’ Voice desk.', internal_notes: 'Preview sample. Not a real issue.' }],
  }
}
function readData(): Record<SubmissionKind, AdminRecord[]> {
  try {
    const parsed = JSON.parse(localStorage.getItem(DATA_KEY) || 'null')
    return parsed || sampleRows()
  } catch { return sampleRows() }
}
function writeData(value: ReturnType<typeof sampleRows>) { localStorage.setItem(DATA_KEY, JSON.stringify(value)) }
function readActivity(): AdminRecord[] {
  try { return JSON.parse(localStorage.getItem(ACTIVITY_KEY) || '[]') } catch { return [] }
}
function restHeaders(token?: string) { return { apikey: anonKey, Authorization: `Bearer ${token || anonKey}`, 'Content-Type': 'application/json' } }
async function rest<T>(path: string, token?: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${baseUrl}/rest/v1/${path}`, { ...init, headers: { ...restHeaders(token), ...(init?.headers || {}) } })
  if (!response.ok) throw new Error((await response.text()) || `Supabase request failed (${response.status})`)
  const body = await response.text()
  if (!body) return undefined as T
  return JSON.parse(body) as T
}

export async function signIn(email: string, password: string): Promise<Session> {
  if (!live) {
    if (email !== DEMO_EMAIL || password !== DEMO_PASSWORD) throw new Error('Demo sign-in did not match .env.local credentials.')
    const session = { access_token: 'local-preview-session', user: { id: 'local-preview-admin', email } }
    sessionStore.write(session); ensurePreviewSeed(); return session
  }
  const response = await fetch(`${baseUrl}/auth/v1/token?grant_type=password`, { method: 'POST', headers: { apikey: anonKey, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) })
  const data = await response.json()
  if (!response.ok) throw new Error(data.msg || data.message || 'Unable to sign in.')
  const session = data as Session
  try { const allowed = await rest<{ user_id: string }[]>(`admin_users?select=user_id&user_id=eq.${encodeURIComponent(session.user.id)}&limit=1`, session.access_token); if (!allowed.length) throw new Error('not authorized') }
  catch { sessionStore.write(null); throw new Error('This account is not authorized for the UCP Leadership Portal.') }
  sessionStore.write(session)
  return session
}
export function signOut() { sessionStore.write(null) }
export async function currentSession(): Promise<Session | null> {
  const session = sessionStore.read()
  if (!session) return null
  if (!live) return session.user.id === 'local-preview-admin' ? session : null
  try {
    const response = await fetch(`${baseUrl}/auth/v1/user`, { headers: { apikey: anonKey, Authorization: `Bearer ${session.access_token}` } })
    if (!response.ok) { sessionStore.write(null); return null }
    const user = await response.json()
    const allowed = await rest<{ user_id: string }[]>(`admin_users?select=user_id&user_id=eq.${encodeURIComponent(user.id)}&limit=1`, session.access_token)
    if (!allowed.length) { sessionStore.write(null); return null }
    return { ...session, user: { id: user.id, email: user.email } }
  } catch { sessionStore.write(null); return null }
}
function ensurePreviewSeed() { if (!localStorage.getItem(DATA_KEY)) writeData(sampleRows()) }
export async function submitPublicRecord(table: SubmissionKind, payload: Record<string, unknown>) {
  const prefix = table === 'aspirant_applications' ? 'UCP-ASP' : table === 'member_registrations' ? 'UCP-MEM' : 'UCP-ISS'
  const record = { ...payload, reference_code: payload.reference_code || ref(prefix), status: payload.status || (table === 'aspirant_applications' ? 'Submitted' : 'New'), priority: payload.priority || 'Medium' }
  if (live) {
    await rest<void>(table, undefined, { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(record) })
    return record as AdminRecord
  }
  ensurePreviewSeed()
  const data = readData(); const saved = { ...record, id: crypto.randomUUID(), created_at: new Date().toISOString() } as AdminRecord
  data[table].unshift(saved); writeData(data); return saved
}
export async function listSubmissions(table: SubmissionKind): Promise<AdminRecord[]> {
  const session = await currentSession(); if (!session) throw new Error('Sign in required.')
  if (!live) { ensurePreviewSeed(); return readData()[table] }
  return rest<AdminRecord[]>(`${table}?select=*&order=created_at.desc`, session.access_token)
}
export async function listActivity(): Promise<AdminRecord[]> {
  const session = await currentSession(); if (!session) throw new Error('Sign in required.')
  if (!live) return readActivity()
  return rest<AdminRecord[]>('admin_activity_logs?select=*&order=created_at.desc&limit=300', session.access_token)
}
export async function updateSubmission(table: SubmissionKind, id: string, patch: Record<string, unknown>) {
  const session = await currentSession(); if (!session) throw new Error('Sign in required.')
  if (live) return rest<AdminRecord[]>(`${table}?id=eq.${encodeURIComponent(id)}`, session.access_token, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ ...patch, updated_at: new Date().toISOString() }) })
  const data = readData(); const rows = data[table]; const at = rows.findIndex((r) => r.id === id)
  if (at < 0) throw new Error('Submission not found.')
  rows[at] = { ...rows[at], ...patch, updated_at: new Date().toISOString() }; writeData(data); return [rows[at]]
}
export async function deleteSubmission(table: SubmissionKind, id: string) {
  const session = await currentSession(); if (!session) throw new Error('Sign in required.')
  if (live) await rest(`${table}?id=eq.${encodeURIComponent(id)}`, session.access_token, { method: 'DELETE' })
  else { const data = readData(); data[table] = data[table].filter((r) => r.id !== id); writeData(data) }
}
export async function logAdminAction(action: string, targetReference: string, summary: string) {
  const session = await currentSession(); if (!session) return
  const row: AdminRecord = { id: crypto.randomUUID(), reference_code: targetReference, actor_email: session.user.email, action, summary, created_at: new Date().toISOString(), status: action }
  if (live) await rest('admin_activity_logs', session.access_token, { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ actor_email: session.user.email, action, target_reference: targetReference, summary }) })
  else { localStorage.setItem(ACTIVITY_KEY, JSON.stringify([row, ...readActivity()].slice(0, 300))) }
}

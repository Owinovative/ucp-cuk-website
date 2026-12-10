import { useCallback, useEffect, useMemo, useState } from 'react'
import { Activity, ArrowDownToLine, ArrowUpRight, Bell, Check, ClipboardList, Filter, LayoutDashboard, LogOut, MessageCircle, Search, ShieldCheck, Trash2, Users, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { cukAcademics } from '../config/cukAcademics'
import { buildWhatsAppUrl, siteConfig } from '../config/siteConfig'
import { currentSession, deleteSubmission, listActivity, listSubmissions, logAdminAction, previewBanner, previewMode, signOut, tables, updateSubmission, type AdminRecord, type AdminSection, type SubmissionKind } from '../services/adminBackend'

const stages: Record<SubmissionKind, string[]> = {
  aspirant_applications: ['Submitted', 'Secretariat Review', 'Shortlisted for Panel', 'Vetted & Approved', 'Not Approved'],
  member_registrations: ['New', 'Contacted', 'Verified Active'],
  comrades_issues: ['New', 'Under Review', 'Escalated to CUK Admin', 'Resolved'],
}
const labels: Record<SubmissionKind, string> = { aspirant_applications: 'Aspirant Applications', member_registrations: 'Members & Volunteers', comrades_issues: 'Campus Issues' }
const schoolNames = cukAcademics.map((unit) => unit.name)
const departments = cukAcademics.flatMap((unit) => unit.departments)
function value(record: AdminRecord, key: string) { const v = record[key]; return v === null || v === undefined || v === '' ? '—' : String(v) }
function csv(rows: AdminRecord[]) {
  if (!rows.length) return ''
  const keys = [...new Set(rows.flatMap((row) => Object.keys(row)))].filter((key) => key !== 'id')
  return [keys.join(','), ...rows.map((row) => keys.map((key) => `"${String(row[key] ?? '').replace(/"/g, '""')}"`).join(','))].join('\r\n')
}
function exportRows(rows: AdminRecord[], name: string) {
  const blob = new Blob([csv(rows)], { type: 'text/csv;charset=utf-8' }); const url = URL.createObjectURL(blob)
  const a = document.createElement('a'); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url)
}
function useRows() {
  const [data, setData] = useState<Record<SubmissionKind, AdminRecord[]>>({ aspirant_applications: [], member_registrations: [], comrades_issues: [] })
  const [activity, setActivity] = useState<AdminRecord[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const reload = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const [aspirants, members, issues, logs] = await Promise.all([listSubmissions('aspirant_applications'), listSubmissions('member_registrations'), listSubmissions('comrades_issues'), listActivity()])
      setData({ aspirant_applications: aspirants, member_registrations: members, comrades_issues: issues }); setActivity(logs)
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to load submissions.') }
    finally { setLoading(false) }
  }, [])
  useEffect(() => { reload() }, [reload])
  return { data, activity, error, loading, reload }
}

export function AdminDashboardPage() {
  const navigate = useNavigate()
  const { data, activity, error, loading, reload } = useRows()
  const [actor, setActor] = useState('UCP Leadership')
  const [section, setSection] = useState<AdminSection>('overview')
  const [query, setQuery] = useState('')
  const [school, setSchool] = useState('')
  const [department, setDepartment] = useState('')
  const [status, setStatus] = useState('')
  const [track, setTrack] = useState('')
  const [year, setYear] = useState('')
  const [selected, setSelected] = useState<{ table: SubmissionKind; row: AdminRecord } | null>(null)
  const [notes, setNotes] = useState('')
  const [mobileNav, setMobileNav] = useState(false)

  useEffect(() => { currentSession().then((s) => s?.user.email && setActor(s.user.email)) }, [])
  const all = [...data.aspirant_applications, ...data.member_registrations, ...data.comrades_issues]
  const currentTable = tables.find((item) => item.key === section)?.table
  const records = currentTable ? data[currentTable] : []
  const filtered = useMemo(() => records.filter((row) => {
    const q = query.trim().toLowerCase()
    const searchable = Object.values(row).map(String).join(' ').toLowerCase()
    return (!q || searchable.includes(q)) && (!school || row.school === school) && (!department || row.department === department) && (!status || row.status === status) && (!track || row.volunteer_track === track) && (!year || row.year === year)
  }), [records, query, school, department, status, track, year])
  const openRecord = (table: SubmissionKind, row: AdminRecord) => { setSelected({ table, row }); setNotes(String(row.internal_notes || '')) }
  async function changeField(table: SubmissionKind, row: AdminRecord, field: string, next: string) {
    try { await updateSubmission(table, String(row.id), { [field]: next, reviewed_by: actor }); await logAdminAction(`${field} changed`, value(row, 'reference_code'), `${field.replace(/_/g, ' ')} set to ${next}`); await reload(); setSelected((prev) => prev && prev.row.id === row.id ? { table, row: { ...prev.row, [field]: next } } : prev) }
    catch (e) { window.alert(e instanceof Error ? e.message : 'Could not save change.') }
  }
  async function saveNotes() {
    if (!selected) return
    await updateSubmission(selected.table, String(selected.row.id), { internal_notes: notes, reviewed_by: actor })
    await logAdminAction('notes saved', value(selected.row, 'reference_code'), 'Private leadership notes updated')
    await reload(); setSelected({ ...selected, row: { ...selected.row, internal_notes: notes } })
  }
  async function removeSelected() {
    if (!selected || !window.confirm(`Permanently delete ${value(selected.row, 'reference_code')}? This cannot be undone.`)) return
    const ref = value(selected.row, 'reference_code')
    await deleteSubmission(selected.table, String(selected.row.id)); await logAdminAction('submission deleted', ref, 'Spam or duplicate submission removed'); setSelected(null); await reload()
  }
  async function logout() { signOut(); navigate('/admin/login', { replace: true }) }
  function navTo(next: AdminSection) { setSection(next); setMobileNav(false); setQuery(''); setStatus(''); setSchool(''); setDepartment(''); setYear('') }
  const openIssues = data.comrades_issues.filter((item) => item.status !== 'Resolved').length
  const pending = data.aspirant_applications.filter((item) => !['Vetted & Approved', 'Not Approved'].includes(String(item.status))).length
  const approved = data.aspirant_applications.filter((item) => item.status === 'Vetted & Approved').length
  const latest = [...all].sort((a, b) => Date.parse(String(b.created_at)) - Date.parse(String(a.created_at))).slice(0, 6)
  const chartUnits = cukAcademics.map((unit) => ({ label: unit.name.match(/\((.*?)\)/)?.[1] || unit.name, count: all.filter((r) => r.school === unit.name).length }))
  const maxUnit = Math.max(1, ...chartUnits.map((u) => u.count))

  return <div className="admin-shell">
    <aside className={`admin-sidebar ${mobileNav ? 'is-open' : ''}`}>
      <div className="admin-brand"><span className="admin-brand-mark">U</span><span><strong>UCP COMMAND</strong><small>LEADERSHIP PORTAL</small></span></div>
      <div className="admin-side-caption">COMMAND CENTER</div>
      <nav>{tables.map((item) => {
        const Icon = item.key === 'overview' ? LayoutDashboard : item.key === 'activity' ? Activity : item.key === 'issues' ? MessageCircle : item.key === 'members' ? Users : ClipboardList
        return <button className={section === item.key ? 'active' : ''} key={item.key} onClick={() => navTo(item.key)}><Icon size={17} />{item.label}{item.key === 'issues' && openIssues > 0 && <b>{openIssues}</b>}</button>
      })}</nav>
      <div className="admin-side-footer"><div className="admin-online"><i /> {previewMode ? 'LOCAL PREVIEW' : 'SUPABASE LIVE'}</div><small>Designed &amp; Engineered by<br/><strong>Invinceible Core Software Firm</strong></small></div>
    </aside>
    <div className="admin-main">
      <header className="admin-topbar"><button className="admin-menu-toggle" onClick={() => setMobileNav(!mobileNav)} aria-label="Toggle dashboard menu">☰</button><div><small>UCP · CUK KAREN</small><strong>{tables.find((item) => item.key === section)?.label}</strong></div><div className="admin-top-actions"><span className="admin-actor"><ShieldCheck size={15}/>{actor}</span><button className="admin-icon-button" onClick={reload} title="Refresh submissions"><Activity size={17}/></button><button className="admin-logout" onClick={logout}><LogOut size={16}/> <span>Sign out</span></button></div></header>
      {previewMode && <div className="admin-preview-banner admin-preview-inline">{previewBanner}</div>}
      <div className="admin-content">
        {error && <div className="admin-form-error">{error}</div>}
        {loading && <div className="admin-loading">Refreshing leadership records…</div>}
        {section === 'overview' && <>
          <div className="admin-welcome"><div><span className="admin-eyebrow">EXECUTIVE BRIEFING · {new Date().toLocaleDateString('en-KE', { dateStyle: 'full' })}</span><h1>Leadership Command Center</h1><p>Review the movement’s applications, membership, and comrade support requests.</p></div><button className="admin-export-button" onClick={() => exportRows(all, 'ucp-all-submissions.csv')}><ArrowDownToLine size={16}/> Export All</button></div>
          <div className="admin-kpis"><Kpi label="Aspirant applications" value={data.aspirant_applications.length} icon={<ClipboardList/>} /><Kpi label="Pending vetting" value={pending} icon={<Bell/>} /><Kpi label="Approved UCP tickets" value={approved} icon={<ShieldCheck/>} /><Kpi label="Members & volunteers" value={data.member_registrations.length} icon={<Users/>} /><Kpi label="Open campus issues" value={openIssues} icon={<MessageCircle/>} /></div>
          <div className="admin-overview-grid"><section className="admin-panel"><PanelHeading title="Engagement by school / institute" subtitle="Submission distribution across official CUK units"/><div className="admin-bars">{chartUnits.map((unit) => <div className="admin-bar-row" key={unit.label}><span>{unit.label}</span><div><i style={{ width: `${unit.count / maxUnit * 100}%` }}/></div><b>{unit.count}</b></div>)}</div><div className="admin-top-departments"><strong>Top departments</strong>{cukAcademics.flatMap((u) => u.departments).map((dep) => ({ name: dep, count: all.filter((r) => r.department === dep).length })).sort((a, b) => b.count - a.count).slice(0, 4).map((dep) => <span key={dep.name}>{dep.name}<b>{dep.count}</b></span>)}</div></section>
          <section className="admin-panel"><PanelHeading title="Recent submissions" subtitle="Latest activity from CUK comrades"/><div className="admin-recent-list">{latest.map((row) => <button key={String(row.id)} onClick={() => openRecord(row.reference_code.startsWith('UCP-ASP') ? 'aspirant_applications' : row.reference_code.startsWith('UCP-MEM') ? 'member_registrations' : 'comrades_issues', row)}><span className="admin-recent-icon"><Activity size={15}/></span><span><b>{value(row, 'full_name') === '—' ? value(row, 'topic') : value(row, 'full_name')}</b><small>{value(row, 'reference_code')} · {value(row, 'school').match(/\((.*?)\)/)?.[1] || 'CUK'}</small></span><StatusPill status={String(row.status)}/></button>)}</div></section></div>
        </>}
        {currentTable && <>
          <div className="admin-welcome"><div><span className="admin-eyebrow">SUBMISSION MANAGEMENT</span><h1>{labels[currentTable]}</h1><p>{currentTable === 'aspirant_applications' ? 'Review applicant credentials, ballot details, and manifesto pitches.' : currentTable === 'member_registrations' ? 'Coordinate comrade membership and mobilization follow-up.' : 'Triage student welfare, academic, and campus access concerns.'}</p></div><button className="admin-export-button" onClick={() => exportRows(filtered, `${currentTable}.csv`)}><ArrowDownToLine size={16}/> Export CSV</button></div>
          <div className="admin-filters"><label className="admin-search"><Search size={16}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, ref, phone, department…"/></label><label><Filter size={14}/><select value={school} onChange={(e) => { setSchool(e.target.value); setDepartment('') }}><option value="">All schools / institutes</option>{schoolNames.map((x) => <option key={x}>{x}</option>)}</select></label><label><select value={department} onChange={(e) => setDepartment(e.target.value)}><option value="">All departments</option>{(school ? cukAcademics.find((u) => u.name === school)?.departments || [] : departments).map((x) => <option key={x}>{x}</option>)}</select></label>{currentTable === 'member_registrations' && <label><select value={year} onChange={(e) => setYear(e.target.value)}><option value="">All study years</option>{siteConfig.studyYears.map((x) => <option key={x}>{x}</option>)}</select></label>}{currentTable === 'member_registrations' && <label><select value={track} onChange={(e) => setTrack(e.target.value)}><option value="">All volunteer tracks</option>{['Registered UCP Member','Campus Mobilization & Ground Team','Media, Photography & Digital Comms Team','Polling Agent & Election Protection Desk'].map((x) => <option key={x}>{x}</option>)}</select></label>}<label><select value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option>{stages[currentTable].map((x) => <option key={x}>{x}</option>)}</select></label></div>
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Reference / Name</th><th>School &amp; Department</th><th>{currentTable === 'aspirant_applications' ? 'Seat Contested' : currentTable === 'member_registrations' ? 'Volunteer Track' : 'Issue'}</th><th>Status / Priority</th><th>Received</th><th></th></tr></thead><tbody>{filtered.map((row) => <tr key={String(row.id)} onClick={() => openRecord(currentTable, row)}><td><strong>{value(row, 'reference_code')}</strong><small>{row.is_anonymous ? 'Anonymous comrade' : value(row, 'full_name')}</small></td><td><strong>{value(row, 'school').match(/\((.*?)\)/)?.[1] || value(row, 'school')}</strong><small>{value(row, 'department')}</small></td><td>{value(row, currentTable === 'aspirant_applications' ? 'seat' : currentTable === 'member_registrations' ? 'volunteer_track' : 'topic')}</td><td><StatusPill status={String(row.status)}/><small className={`priority-${row.priority}`}>{value(row, 'priority')} priority</small></td><td>{new Date(String(row.created_at)).toLocaleDateString('en-KE')}</td><td><ArrowUpRight size={17}/></td></tr>)}</tbody></table>{filtered.length === 0 && <div className="admin-empty">No records match these filters.</div>}</div>
          {currentTable === 'member_registrations' && <button className="admin-copy-button" onClick={() => navigator.clipboard.writeText(filtered.map((row) => value(row,'phone')).filter((x) => x !== '—').join('\n'))}><MessageCircle size={15}/> Copy filtered WhatsApp numbers</button>}
        </>}
        {section === 'activity' && <><div className="admin-welcome"><div><span className="admin-eyebrow">ACCOUNTABILITY RECORD</span><h1>Activity Audit Log</h1><p>Leadership actions with timestamp, actor, target reference, and summary.</p></div><button className="admin-export-button" onClick={() => exportRows(activity, 'ucp-admin-activity-log.csv')}><ArrowDownToLine size={16}/> Export Log</button></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Timestamp</th><th>Actor</th><th>Action</th><th>Target</th><th>Summary</th></tr></thead><tbody>{activity.map((row) => <tr key={String(row.id)}><td>{new Date(String(row.created_at)).toLocaleString('en-KE')}</td><td>{value(row,'actor_email')}</td><td>{value(row,'action')}</td><td>{value(row,'reference_code') === '—' ? value(row,'target_reference') : value(row,'reference_code')}</td><td>{value(row,'summary')}</td></tr>)}</tbody></table>{activity.length === 0 && <div className="admin-empty">No leadership actions recorded yet.</div>}</div></>}
      </div>
    </div>
    {selected && <div className="admin-drawer-backdrop" onClick={(e) => e.target === e.currentTarget && setSelected(null)}><aside className="admin-drawer"><div className="admin-drawer-head"><span><small>SUBMISSION RECORD</small><strong>{value(selected.row,'reference_code')}</strong></span><button onClick={() => setSelected(null)} aria-label="Close record"><X/></button></div><div className="admin-drawer-body"><StatusPill status={String(selected.row.status)}/><h2>{selected.row.is_anonymous ? 'Anonymous Comrade' : value(selected.row,'full_name')}</h2><p className="admin-record-kind">{labels[selected.table]} · {new Date(String(selected.row.created_at)).toLocaleString('en-KE')}</p><div className="admin-detail-grid">{Object.entries(selected.row).filter(([key, v]) => !['id','created_at','updated_at','internal_notes','status','priority','reviewed_by'].includes(key) && v !== null && v !== '').map(([key, v]) => <div key={key}><small>{key.replace(/_/g,' ')}</small><strong>{String(v)}</strong></div>)}</div><label className="admin-status-field">Workflow status<select value={String(selected.row.status)} onChange={(e) => changeField(selected.table, selected.row, 'status', e.target.value)}>{stages[selected.table].map((x) => <option key={x}>{x}</option>)}</select></label><label className="admin-status-field">Priority<select value={String(selected.row.priority || 'Medium')} onChange={(e) => changeField(selected.table, selected.row, 'priority', e.target.value)}>{['Low','Medium','Urgent'].map((x) => <option key={x}>{x}</option>)}</select></label><label className="admin-notes-field">Private leadership notes<textarea rows={5} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Interview date, panel score, follow-up or resolution notes…"/></label><button className="button button-gold admin-save-notes" onClick={saveNotes}><Check size={16}/> Save leadership notes</button></div><div className="admin-drawer-actions">{value(selected.row,'phone') !== '—' && <a className="button button-navy" href={buildWhatsAppUrl(`Hello ${value(selected.row,'full_name')}, an update regarding ${value(selected.row,'reference_code')}: ${selected.row.status}.`)} target="_blank" rel="noreferrer"><MessageCircle size={16}/> WhatsApp</a>}<button className="admin-delete-button" onClick={removeSelected}><Trash2 size={15}/> Archive / Delete</button></div></aside></div>}
  </div>
}

function Kpi({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) { return <article className="admin-kpi"><span>{icon}</span><small>{label}</small><strong>{value}</strong></article> }
function PanelHeading({ title, subtitle }: { title: string; subtitle: string }) { return <div className="admin-panel-heading"><h2>{title}</h2><p>{subtitle}</p></div> }
function StatusPill({ status }: { status: string }) { return <span className={`admin-status-pill ${status.toLowerCase().replace(/[^a-z]+/g,'-')}`}>{status}</span> }

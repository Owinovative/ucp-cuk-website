import { useEffect, useState, type FormEvent } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Copy,
  Megaphone,
  MessageCircle,
  Shield,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react'
import {
  buildWhatsAppUrl,
  siteConfig,
  type ContributionPathwayId,
} from '../config/siteConfig'
import { mediaUrl } from '../utils/media'
import { SchoolDepartmentFields } from './SchoolDepartmentFields'
import { submitPublicRecord } from '../services/adminBackend'

export type ContributeTab = 'aspirant' | 'volunteer' | 'voice'

interface ContributePortalProps {
  selectedPathway: ContributionPathwayId
  onSelectPathway: (pathway: ContributionPathwayId) => void
  activeTab: ContributeTab
  onTabChange: (tab: ContributeTab) => void
}

interface AspirantFormState {
  legalName: string
  ballotName: string
  regNumber: string
  school: string
  department: string
  programmeLevel: string
  year: string
  phone: string
  email: string
  seat: string
  customSeat: string
  pitch: string
  experience: string
  declarationAccepted: boolean
}

interface SubmittedAspirantRecord extends AspirantFormState {
  referenceCode: string
  resolvedSeat: string
  submittedAt: string
}

const initialAspirantState: AspirantFormState = {
  legalName: '',
  ballotName: '',
  regNumber: '',
  school: '',
  department: '',
  programmeLevel: '',
  year: '',
  phone: '',
  email: '',
  seat: '',
  customSeat: '',
  pitch: '',
  experience: '',
  declarationAccepted: false,
}

const pathwayIcons = {
  aspirant: Award,
  member: Users,
  mobilizer: Megaphone,
  media: Camera,
  agent: Shield,
}

function generateReferenceCode(): string {
  const digits = Math.floor(1000 + Math.random() * 9000)
  return `UCP-ASP-2026-${digits}`
}

function buildAspirantSummaryText(record: SubmittedAspirantRecord): string {
  return [
    '*UCP ASPIRANT APPLICATION & VETTING SUBMISSION*',
    `Reference Code: ${record.referenceCode}`,
    `Submitted: ${record.submittedAt}`,
    '----------------------------------',
    `Legal Name: ${record.legalName}`,
    `Ballot / Popular Name: ${record.ballotName.trim() || 'N/A'}`,
    `CUK Reg / Admission No: ${record.regNumber}`,
    `School / Faculty: ${record.school}`,
    `Department: ${record.department}`,
    `Programme Level: ${record.programmeLevel}`,
    `Year of Study: ${record.year}`,
    `WhatsApp / Phone: ${record.phone}`,
    `Email: ${record.email}`,
    `Seat Contested: ${record.resolvedSeat}`,
    '',
    'Manifesto Pitch (Why UCP):',
    record.pitch.trim(),
    '',
    'Prior Leadership & Campus Involvement:',
    record.experience.trim() || 'Not specified',
    '----------------------------------',
    'Vetting Pledge: Confirmed commitment to UCP ("Si Mimi Ni Sisi") and official vetting conducted by UCP Party Leadership.',
  ].join('\n')
}

export function ContributePortal({
  selectedPathway,
  onSelectPathway,
  activeTab,
  onTabChange,
}: ContributePortalProps) {
  const [aspirantStep, setAspirantStep] = useState<1 | 2>(1)
  const [aspirant, setAspirant] = useState<AspirantFormState>(initialAspirantState)
  const [aspirantErrors, setAspirantErrors] = useState<Partial<Record<keyof AspirantFormState, string>>>({})
  const [submittedAspirant, setSubmittedAspirant] = useState<SubmittedAspirantRecord | null>(null)
  const [copiedSummary, setCopiedSummary] = useState(false)

  const [volunteerFields, setVolunteerFields] = useState({
    name: '',
    school: '',
    department: '',
    programmeLevel: '',
    year: '',
    phone: '',
    role: 'Registered UCP Member',
    notes: '',
  })
  const [volunteerSubmitted, setVolunteerSubmitted] = useState(false)

  const [voiceSchool, setVoiceSchool] = useState('')
  const [voiceDepartment, setVoiceDepartment] = useState('')
  const [voiceProgrammeLevel, setVoiceProgrammeLevel] = useState('')
  const [submissionError, setSubmissionError] = useState('')
  const [voiceTopic, setVoiceTopic] = useState('Academic & Lecture Support')
  const [voiceMessage, setVoiceMessage] = useState('')
  const [voiceAnonymous, setVoiceAnonymous] = useState(true)
  const [voiceName, setVoiceName] = useState('')
  const [voicePhone, setVoicePhone] = useState('')
  const [voiceSubmitted, setVoiceSubmitted] = useState(false)

  // Keep volunteer dropdown synced when user clicks one of the 5 contribution pathway cards
  useEffect(() => {
    const pathway = siteConfig.contributionPathways.find((p) => p.id === selectedPathway)
    if (pathway?.presetRole) {
      setVolunteerFields((prev) => ({ ...prev, role: pathway.presetRole! }))
    }
  }, [selectedPathway])

  const handlePathwayClick = (id: ContributionPathwayId) => {
    onSelectPathway(id)
    const pathway = siteConfig.contributionPathways.find((p) => p.id === id)
    if (pathway) {
      onTabChange(pathway.tabTarget)
      document.getElementById('contribute-workspace')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }

  const validateStepOne = (): boolean => {
    const errors: Partial<Record<keyof AspirantFormState, string>> = {}
    if (!aspirant.legalName.trim() || aspirant.legalName.trim().length < 3) {
      errors.legalName = 'Please enter your full legal name.'
    }
    if (!aspirant.regNumber.trim() || aspirant.regNumber.trim().length < 4) {
      errors.regNumber = 'Enter your valid CUK admission / registration number.'
    }
    if (!aspirant.school || !aspirant.department || !aspirant.programmeLevel) {
      errors.school = 'Select your official School / Institute, Department, and Programme Level.'
    }
    if (!aspirant.year) {
      errors.year = 'Select your year of study.'
    }
    const cleanPhone = aspirant.phone.replace(/\s+/g, '')
    if (!cleanPhone || cleanPhone.length < 9) {
      errors.phone = 'Enter an active WhatsApp phone number.'
    }
    if (!aspirant.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(aspirant.email.trim())) {
      errors.email = 'Enter a valid student or personal email address.'
    }
    setAspirantErrors(errors)
    return Object.keys(errors).length === 0
  }

  const validateStepTwo = (): boolean => {
    const errors: Partial<Record<keyof AspirantFormState, string>> = {}
    if (!aspirant.seat) {
      errors.seat = 'Select the student leadership seat you wish to contest.'
    }
    if (aspirant.seat === 'Other — Specify' && !aspirant.customSeat.trim()) {
      errors.customSeat = 'Please specify the position you are applying for.'
    }
    if (!aspirant.pitch.trim() || aspirant.pitch.trim().length < 20) {
      errors.pitch = 'Share at least a short pitch (20+ characters) on why you want to serve comrades under UCP.'
    }
    if (!aspirant.declarationAccepted) {
      errors.declarationAccepted =
        'You must confirm commitment to UCP values and leadership vetting before submitting.'
    }
    setAspirantErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleNextStep = () => {
    if (validateStepOne()) {
      setAspirantStep(2)
    }
  }

  const handleAspirantSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!validateStepOne()) {
      setAspirantStep(1)
      return
    }
    if (!validateStepTwo()) return

    const resolvedSeat =
      aspirant.seat === 'Other — Specify' ? aspirant.customSeat.trim() : aspirant.seat

    const record: SubmittedAspirantRecord = {
      ...aspirant,
      resolvedSeat,
      referenceCode: generateReferenceCode(),
      submittedAt: new Date().toLocaleString('en-KE', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
    }

    setSubmissionError('')
    try {
      await submitPublicRecord('aspirant_applications', { reference_code: record.referenceCode, full_name: record.legalName, ballot_name: record.ballotName, reg_number: record.regNumber, school: record.school, department: record.department, programme_level: record.programmeLevel, year: record.year, phone: record.phone, email: record.email, seat: record.resolvedSeat, pitch: record.pitch, prior_leadership: record.experience, status: 'Submitted' })
    } catch (error) { setSubmissionError(error instanceof Error ? error.message : 'Unable to save application. Please try again.'); return }
    setSubmittedAspirant(record)
    setCopiedSummary(false)

    // Optional leadership backend hook (zero-config when empty)
    if (siteConfig.aspirantWebhookUrl) {
      try {
        await fetch(siteConfig.aspirantWebhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(record),
        })
      } catch {
        // WhatsApp desk handoff remains primary even if optional webhook fails
      }
    }
  }

  const handleCopySummary = async () => {
    if (!submittedAspirant) return
    const text = buildAspirantSummaryText(submittedAspirant)
    try {
      await navigator.clipboard.writeText(text)
      setCopiedSummary(true)
      setTimeout(() => setCopiedSummary(false), 3000)
    } catch {
      setCopiedSummary(false)
    }
  }

  const handleVolunteerSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setSubmissionError('')
    try { await submitPublicRecord('member_registrations', { full_name: volunteerFields.name, school: volunteerFields.school, department: volunteerFields.department, programme_level: volunteerFields.programmeLevel, year: volunteerFields.year, phone: volunteerFields.phone, volunteer_track: volunteerFields.role, notes: volunteerFields.notes, status: 'New' }); setVolunteerSubmitted(true) }
    catch (error) { setSubmissionError(error instanceof Error ? error.message : 'Unable to save registration. Please try again.') }
  }

  const openVolunteerWhatsApp = () => {
    const message = [
      '*UCP CAMPAIGN REGISTRATION — CUK KAREN*',
      `Pathway / Role: ${volunteerFields.role}`,
      `Full Name: ${volunteerFields.name}`,
      `School / Faculty: ${volunteerFields.school}`,
      `Department: ${volunteerFields.department}`,
      `Programme Level: ${volunteerFields.programmeLevel}`,
      `Year of Study: ${volunteerFields.year}`,
      `Phone: ${volunteerFields.phone}`,
      volunteerFields.notes.trim() ? `Skills / Notes: ${volunteerFields.notes.trim()}` : '',
      'Si Mimi Ni Sisi!',
    ]
      .filter(Boolean)
      .join('\n')

    window.open(buildWhatsAppUrl(message), '_blank', 'noopener,noreferrer')
  }

  const handleVoiceSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setSubmissionError('')
    try { await submitPublicRecord('comrades_issues', { full_name: voiceAnonymous ? null : voiceName, phone: voiceAnonymous ? null : voicePhone, is_anonymous: voiceAnonymous, school: voiceSchool, department: voiceDepartment, programme_level: voiceProgrammeLevel, topic: voiceTopic, message: voiceMessage, status: 'New', priority: 'Medium' }); setVoiceSubmitted(true) }
    catch (error) { setSubmissionError(error instanceof Error ? error.message : 'Unable to save your note. Please try again.') }
  }

  const openVoiceWhatsApp = () => {
    const msg = [
      '*COMRADES’ VOICE — CUK KAREN FEEDBACK*',
      `Topic: ${voiceTopic}`,
      `Mode: ${voiceAnonymous ? 'Anonymous Comrade Submission' : 'Open Comrade Submission'}`,
      `Message: ${voiceMessage.trim() || 'Submitted via website'}`,
    ].join('\n')
    window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer')
  }

  return (
    <section className="contribute-section section-pad-compact" id="contribute">
      <div className="fluid-shell">
        <div className="contribute-head">
          <div className="section-intro">
            <span className="eyebrow">
              <i />
              FIVE WAYS TO CONTRIBUTE
            </span>
            <h2>
              Choose how you want to{' '}
              <em className="editorial-serif">make an impact.</em>
            </h2>
            <p>
              Select a pathway below to launch the Aspirant Vetting Portal, register as a party
              member or team volunteer, or flag a campus issue.
            </p>
          </div>
          <div className="vetting-assurance-pill">
            <ShieldCheck size={18} />
            <div>
              <strong>Official Party Vetting</strong>
              <small>Conducted by UCP Party Leadership · Reference tracking included</small>
            </div>
          </div>
        </div>

        {/* 5 Contribution Pathways Grid */}
        <div className="pathways-grid" role="list" aria-label="Ways to contribute to UCP">
          {siteConfig.contributionPathways.map((pathway) => {
            const Icon = pathwayIcons[pathway.id]
            const isSelected = selectedPathway === pathway.id
            return (
              <button
                key={pathway.id}
                type="button"
                role="listitem"
                onClick={() => handlePathwayClick(pathway.id)}
                className={`pathway-card ${pathway.featured ? 'pathway-featured' : ''} ${
                  isSelected ? 'is-selected' : ''
                }`}
              >
                <div className="pathway-top">
                  <span className="pathway-icon">
                    <Icon size={20} strokeWidth={1.8} />
                  </span>
                  <span className="pathway-num">{pathway.number}</span>
                </div>

                {pathway.badge && <span className="pathway-gold-badge">{pathway.badge}</span>}

                <h3>{pathway.title}</h3>
                <p>{pathway.summary}</p>

                <div className="pathway-footer">
                  <span>{pathway.commitment}</span>
                  <ArrowRight size={15} />
                </div>
              </button>
            )
          })}
        </div>

        {/* Interactive Conversion Workspace */}
        <div className="workspace-shell" id="contribute-workspace">
          <div className="workspace-tabs" role="tablist" aria-label="UCP Participation Desks">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'aspirant'}
              className={`workspace-tab ${activeTab === 'aspirant' ? 'is-active' : ''}`}
              onClick={() => {
                onTabChange('aspirant')
                onSelectPathway('aspirant')
              }}
            >
              <Award size={16} />
              <span>Aspirant Application &amp; Vetting</span>
              <em className="tab-pill-gold">Flagship</em>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'volunteer'}
              className={`workspace-tab ${activeTab === 'volunteer' ? 'is-active' : ''}`}
              onClick={() => onTabChange('volunteer')}
            >
              <UserCheck size={16} />
              <span>Member &amp; Volunteer Desk</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'voice'}
              className={`workspace-tab ${activeTab === 'voice' ? 'is-active' : ''}`}
              onClick={() => onTabChange('voice')}
            >
              <MessageCircle size={16} />
              <span>Comrades’ Voice (Issue Desk)</span>
            </button>
          </div>

          {/* TAB 1: ASPIRANT APPLICATION & LEADERSHIP VETTING */}
          {activeTab === 'aspirant' && (
            <div className="aspirant-panel" role="tabpanel" aria-label="Aspirant Application Portal">
              <div className="aspirant-grid">
                {/* Left Column: 4-Step Leadership Vetting Roadmap */}
                <aside className="vetting-roadmap-card">
                  <div className="roadmap-header">
                    <span className="card-eyebrow">UCP PARTY LEADERSHIP VETTING</span>
                    <h3>
                      From aspiration to the{' '}
                      <em className="editorial-serif">official UCP ticket.</em>
                    </h3>
                    <p>
                      To protect comrade trust and uphold <strong>“{siteConfig.slogan}”</strong>,
                      all aspirants contesting under the UCP banner undergo a transparent vetting
                      process conducted by UCP Party Leadership.
                    </p>
                  </div>

                  <ol className="roadmap-steps">
                    {siteConfig.vettingRoadmap.map((item) => (
                      <li className="roadmap-step" key={item.step}>
                        <span className="roadmap-num">{item.step}</span>
                        <div>
                          <strong>{item.title}</strong>
                          <p>{item.description}</p>
                        </div>
                      </li>
                    ))}
                  </ol>

                  <div className="roadmap-note">
                    <ShieldCheck size={18} />
                    <div>
                      <strong>Direct Vetting Desk</strong>
                      <small>
                        Need clarification before submitting? Reach Secretariat on WhatsApp:{' '}
                        <a href={siteConfig.contact.whatsappDefaultUrl} target="_blank" rel="noreferrer">
                          {siteConfig.contact.whatsappLocal}
                        </a>
                      </small>
                    </div>
                  </div>
                </aside>

                {/* Right Column: Structured 2-Step Aspirant Form or Confirmation Docket */}
                <div className="aspirant-form-card">
                  {submittedAspirant ? (
                    <div className="docket-confirmation" aria-live="polite">
                      <div className="docket-header">
                        <div className="docket-badge-wrap">
                          <span className="success-icon">
                            <Check size={20} />
                          </span>
                          <div>
                            <span className="docket-kicker">OFFICIAL ASPIRANT DOSSIER GENERATED</span>
                            <h3>Application Ready for UCP Vetting Desk</h3>
                          </div>
                        </div>
                        <div className="ref-code-box">
                          <small>REFERENCE CODE</small>
                          <strong>{submittedAspirant.referenceCode}</strong>
                        </div>
                      </div>

                      <p className="docket-lead">
                        Thank you, <strong>{submittedAspirant.legalName}</strong>. Your intent to
                        contest for <strong>{submittedAspirant.resolvedSeat}</strong> has been
                        formatted for UCP Party Leadership vetting. Send it directly to the Vetting
                        Desk via WhatsApp below to complete your check-in.
                      </p>

                      <dl className="docket-summary-grid">
                        <div>
                          <dt>Legal &amp; Ballot Name</dt>
                          <dd>
                            {submittedAspirant.legalName}
                            {submittedAspirant.ballotName
                              ? ` (“${submittedAspirant.ballotName}”)`
                              : ''}
                          </dd>
                        </div>
                        <div>
                          <dt>CUK Reg. Number</dt>
                          <dd>{submittedAspirant.regNumber}</dd>
                        </div>
                        <div>
                          <dt>School &amp; Year</dt>
                          <dd>
                            {submittedAspirant.school} · {submittedAspirant.year}
                          </dd>
                        </div>
                        <div>
                          <dt>Desired Seat</dt>
                          <dd>{submittedAspirant.resolvedSeat}</dd>
                        </div>
                        <div>
                          <dt>Contact</dt>
                          <dd>
                            {submittedAspirant.phone} · {submittedAspirant.email}
                          </dd>
                        </div>
                        <div>
                          <dt>Vetting Status</dt>
                          <dd className="status-pending-vetting">
                            Awaiting Leadership Vetting Handoff
                          </dd>
                        </div>
                      </dl>

                      <div className="docket-pitch-box">
                        <small>MANIFESTO PITCH</small>
                        <p>{submittedAspirant.pitch}</p>
                      </div>

                      <div className="docket-actions">
                        <a
                          className="button button-gold docket-wa-btn"
                          href={buildWhatsAppUrl(buildAspirantSummaryText(submittedAspirant))}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <MessageCircle size={18} />
                          <span>Send Application to UCP Vetting Desk via WhatsApp</span>
                          <ArrowRight size={16} />
                        </a>

                        <div className="docket-secondary-row">
                          <button
                            type="button"
                            className="button button-outline-navy"
                            onClick={handleCopySummary}
                          >
                            {copiedSummary ? <CheckCircle2 size={16} /> : <Copy size={16} />}
                            <span>
                              {copiedSummary
                                ? 'Summary Copied to Clipboard!'
                                : 'Copy Application Summary'}
                            </span>
                          </button>

                          <button
                            type="button"
                            className="text-link"
                            onClick={() => {
                              setSubmittedAspirant(null)
                              setAspirant(initialAspirantState)
                              setAspirantStep(1)
                            }}
                          >
                            Submit another application
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <form className="aspirant-form" onSubmit={handleAspirantSubmit} noValidate>
                      {submissionError && <p className="admin-form-error">{submissionError}</p>}
                      <div className="form-head-bar">
                        <div>
                          <span className="card-eyebrow">ASPIRANT INTEREST &amp; VETTING FORM</span>
                          <h3>Apply to Contest Under UCP</h3>
                        </div>
                        <div className="step-indicator" aria-label="Form progress">
                          <span className={aspirantStep === 1 ? 'is-current' : 'is-done'}>
                            1. Comrade Profile
                          </span>
                          <i />
                          <span className={aspirantStep === 2 ? 'is-current' : ''}>
                            2. Seat &amp; Vetting Pledge
                          </span>
                        </div>
                      </div>

                      {aspirantStep === 1 ? (
                        <div className="form-step-fields">
                          <div className="form-row">
                            <label>
                              Full Legal Name *
                              <input
                                type="text"
                                required
                                autoComplete="name"
                                placeholder="e.g. Achieng Grace Mwangi"
                                value={aspirant.legalName}
                                onChange={(e) =>
                                  setAspirant({ ...aspirant, legalName: e.target.value })
                                }
                              />
                              {aspirantErrors.legalName && (
                                <span className="field-error">{aspirantErrors.legalName}</span>
                              )}
                            </label>

                            <label>
                              Popular Campus / Ballot Name (Optional)
                              <input
                                type="text"
                                placeholder="e.g. Comrade Grace"
                                value={aspirant.ballotName}
                                onChange={(e) =>
                                  setAspirant({ ...aspirant, ballotName: e.target.value })
                                }
                              />
                            </label>
                          </div>

                          <div className="form-row">
                            <label>
                              CUK Admission / Registration No. *
                              <input
                                type="text"
                                required
                                placeholder="e.g. BCOM/0412/2024"
                                value={aspirant.regNumber}
                                onChange={(e) =>
                                  setAspirant({ ...aspirant, regNumber: e.target.value })
                                }
                              />
                              {aspirantErrors.regNumber && (
                                <span className="field-error">{aspirantErrors.regNumber}</span>
                              )}
                            </label>

                            <label>
                              Year of Study *
                              <span className="select-wrap">
                                <select
                                  required
                                  value={aspirant.year}
                                  onChange={(e) =>
                                    setAspirant({ ...aspirant, year: e.target.value })
                                  }
                                >
                                  <option value="" disabled>
                                    Select year of study
                                  </option>
                                  {siteConfig.studyYears.map((yr) => (
                                    <option key={yr} value={yr}>
                                      {yr}
                                    </option>
                                  ))}
                                </select>
                                <ChevronDown size={16} />
                              </span>
                              {aspirantErrors.year && (
                                <span className="field-error">{aspirantErrors.year}</span>
                              )}
                            </label>
                          </div>

                          <SchoolDepartmentFields
                            school={aspirant.school} department={aspirant.department} programmeLevel={aspirant.programmeLevel}
                            onSchoolChange={(school, department) => setAspirant({ ...aspirant, school, department })}
                            onDepartmentChange={(department) => setAspirant({ ...aspirant, department })}
                            onProgrammeLevelChange={(programmeLevel) => setAspirant({ ...aspirant, programmeLevel })}
                          />
                          {aspirantErrors.school && <span className="field-error">{aspirantErrors.school}</span>}

                          <div className="form-row">
                            <label>
                              WhatsApp / Phone Number *
                              <input
                                type="tel"
                                required
                                autoComplete="tel"
                                placeholder="e.g. 0712 345 678"
                                value={aspirant.phone}
                                onChange={(e) =>
                                  setAspirant({ ...aspirant, phone: e.target.value })
                                }
                              />
                              {aspirantErrors.phone && (
                                <span className="field-error">{aspirantErrors.phone}</span>
                              )}
                            </label>

                            <label>
                              Email Address *
                              <input
                                type="email"
                                required
                                autoComplete="email"
                                placeholder="e.g. comrade@cuk.ac.ke"
                                value={aspirant.email}
                                onChange={(e) =>
                                  setAspirant({ ...aspirant, email: e.target.value })
                                }
                              />
                              {aspirantErrors.email && (
                                <span className="field-error">{aspirantErrors.email}</span>
                              )}
                            </label>
                          </div>

                          <button
                            type="button"
                            className="button button-navy form-submit"
                            onClick={handleNextStep}
                          >
                            <span>Continue to Seat &amp; Manifesto Pitch</span>
                            <ArrowRight size={17} />
                          </button>
                        </div>
                      ) : (
                        <div className="form-step-fields">
                          <label>
                            Desired Seat / Position to Contest *
                            <span className="select-wrap">
                              <select
                                required
                                value={aspirant.seat}
                                onChange={(e) =>
                                  setAspirant({ ...aspirant, seat: e.target.value })
                                }
                              >
                                <option value="" disabled>
                                  Choose the leadership seat you wish to contest
                                </option>
                                {siteConfig.aspirantSeats.map((seat) => (
                                  <option key={seat} value={seat}>
                                    {seat}
                                  </option>
                                ))}
                              </select>
                              <ChevronDown size={16} />
                            </span>
                            {aspirantErrors.seat && (
                              <span className="field-error">{aspirantErrors.seat}</span>
                            )}
                          </label>

                          {aspirant.seat === 'Other — Specify' && (
                            <label>
                              Specify Seat / Position *
                              <input
                                type="text"
                                required
                                placeholder="Enter exact campus position title"
                                value={aspirant.customSeat}
                                onChange={(e) =>
                                  setAspirant({ ...aspirant, customSeat: e.target.value })
                                }
                              />
                              {aspirantErrors.customSeat && (
                                <span className="field-error">{aspirantErrors.customSeat}</span>
                              )}
                            </label>
                          )}

                          <label>
                            Brief Manifesto Pitch — Why You Want to Serve Under UCP *
                            <textarea
                              rows={4}
                              required
                              placeholder="Share the top 2–3 comrade issues you will champion and how your leadership reflects 'Si Mimi Ni Sisi'..."
                              value={aspirant.pitch}
                              onChange={(e) =>
                                setAspirant({ ...aspirant, pitch: e.target.value })
                              }
                            />
                            {aspirantErrors.pitch && (
                              <span className="field-error">{aspirantErrors.pitch}</span>
                            )}
                          </label>

                          <label>
                            Prior Leadership Experience or Campus Involvement
                            <textarea
                              rows={3}
                              placeholder="Clubs, class rep roles, religious/sports leadership, hall stewardship, or community work..."
                              value={aspirant.experience}
                              onChange={(e) =>
                                setAspirant({ ...aspirant, experience: e.target.value })
                              }
                            />
                          </label>

                          <label className="declaration-checkbox">
                            <input
                              type="checkbox"
                              checked={aspirant.declarationAccepted}
                              onChange={(e) =>
                                setAspirant({
                                  ...aspirant,
                                  declarationAccepted: e.target.checked,
                                })
                              }
                            />
                            <span>
                              I commit to uphold UCP values (<strong>“Si Mimi Ni Sisi”</strong>) and
                              submit to the official vetting process conducted by{' '}
                              <strong>UCP Party Leadership</strong>.
                            </span>
                          </label>
                          {aspirantErrors.declarationAccepted && (
                            <span className="field-error">
                              {aspirantErrors.declarationAccepted}
                            </span>
                          )}

                          <div className="step-two-actions">
                            <button
                              type="button"
                              className="button button-outline-navy"
                              onClick={() => setAspirantStep(1)}
                            >
                              <ArrowLeft size={16} />
                              <span>Edit Profile</span>
                            </button>

                            <button type="submit" className="button button-gold form-submit">
                              <ClipboardCheck size={17} />
                              <span>Generate Vetting Dossier</span>
                              <ArrowRight size={17} />
                            </button>
                          </div>
                        </div>
                      )}
                    </form>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: GENERAL MEMBER & VOLUNTEER DESK */}
          {activeTab === 'volunteer' && (
            <div className="secondary-desk-grid" role="tabpanel" aria-label="Member and Volunteer Registration">
              <article className="action-card join-card">
                <div className="action-card-head">
                  <span className="action-icon">
                    <Users size={20} />
                  </span>
                  <span className="action-index">JOIN &amp; MOBILIZE</span>
                </div>

                <h3>
                  Become part of <em className="editorial-serif">the ground force.</em>
                </h3>
                <p>
                  Whether joining as a registered party member, campus mobilizer, media creator, or
                  election protection agent — register below and connect straight with the CUK
                  Secretariat on WhatsApp (<strong>{siteConfig.contact.whatsappLocal}</strong>).
                </p>

                {volunteerSubmitted ? (
                  <div className="success-panel">
                    <span className="success-icon">
                      <Check size={19} />
                    </span>
                    <strong>Welcome aboard, {volunteerFields.name.split(' ')[0]}!</strong>
                    <p>
                      You selected <strong>{volunteerFields.role}</strong>. Click below to introduce
                      yourself directly to the UCP Secretariat on WhatsApp so you can be added to
                      your campus coordination team.
                    </p>
                    <button
                      className="button button-gold"
                      type="button"
                      onClick={openVolunteerWhatsApp}
                    >
                      <MessageCircle size={17} />
                      <span>Continue on WhatsApp ({siteConfig.contact.whatsappLocal})</span>
                      <ArrowRight size={16} />
                    </button>
                    <button
                      type="button"
                      className="text-link reset-link"
                      onClick={() => setVolunteerSubmitted(false)}
                    >
                      Update details or register another role
                    </button>
                  </div>
                ) : (
                  <form className="join-form" onSubmit={handleVolunteerSubmit}>
                    <div>
                      <label>
                        Full Name *
                        <input
                          required
                          value={volunteerFields.name}
                          onChange={(e) =>
                            setVolunteerFields({ ...volunteerFields, name: e.target.value })
                          }
                          placeholder="Your full name"
                          autoComplete="name"
                        />
                      </label>
                      <SchoolDepartmentFields
                        school={volunteerFields.school} department={volunteerFields.department} programmeLevel={volunteerFields.programmeLevel}
                        onSchoolChange={(school, department) => setVolunteerFields({ ...volunteerFields, school, department })}
                        onDepartmentChange={(department) => setVolunteerFields({ ...volunteerFields, department })}
                        onProgrammeLevelChange={(programmeLevel) => setVolunteerFields({ ...volunteerFields, programmeLevel })}
                      />
                    </div>

                    <div className="form-row">
                      <label>
                        Year of Study *
                        <span className="select-wrap">
                          <select
                            required
                            value={volunteerFields.year}
                            onChange={(e) =>
                              setVolunteerFields({ ...volunteerFields, year: e.target.value })
                            }
                          >
                            <option value="" disabled>
                              Select year
                            </option>
                            {siteConfig.studyYears.map((yr) => (
                              <option key={yr} value={yr}>
                                {yr}
                              </option>
                            ))}
                          </select>
                          <ChevronDown size={16} />
                        </span>
                      </label>
                      <label>
                        WhatsApp Number *
                        <input
                          required
                          type="tel"
                          value={volunteerFields.phone}
                          onChange={(e) =>
                            setVolunteerFields({ ...volunteerFields, phone: e.target.value })
                          }
                          placeholder="e.g. 07XX XXX XXX"
                          autoComplete="tel"
                        />
                      </label>
                    </div>

                    <label>
                      Contribution Pathway *
                      <span className="select-wrap">
                        <select
                          value={volunteerFields.role}
                          onChange={(e) =>
                            setVolunteerFields({ ...volunteerFields, role: e.target.value })
                          }
                        >
                          <option value="Registered UCP Member">Registered UCP Member</option>
                          <option value="Campus Mobilization & Ground Team">
                            Campus Mobilization &amp; Ground Team
                          </option>
                          <option value="Media, Photography & Digital Comms Team">
                            Media, Photography &amp; Digital Comms Team
                          </option>
                          <option value="Polling Agent & Election Protection Desk">
                            Polling Agent &amp; Election Protection Desk
                          </option>
                        </select>
                        <ChevronDown size={16} />
                      </span>
                    </label>

                    <label>
                      Skills, Hostel / Hall, or Notes (Optional)
                      <input
                        type="text"
                        value={volunteerFields.notes}
                        onChange={(e) =>
                          setVolunteerFields({ ...volunteerFields, notes: e.target.value })
                        }
                        placeholder="e.g. Graphic design, camera/TikTok editing, hall rep..."
                      />
                    </label>

                    <button className="button button-gold form-submit" type="submit">
                      <span>Complete Registration</span>
                      <ArrowRight size={17} />
                    </button>
                  </form>
                )}
              </article>

              <aside className="desk-aside-card">
                <span className="card-eyebrow">WHY JOIN THE MOVEMENT</span>
                <h4>Every comrade strengthens the movement.</h4>
                <p>
                  From hostels to lecture blocks, UCP operates on shared initiative —{' '}
                  <em>Si Mimi Ni Sisi</em>.
                </p>
                <div className="desk-aside-photo">
                  <img
                    src={mediaUrl('ucp-solidarity-tote.webp')}
                    alt="UCP comrades smiling on campus"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="desk-switch-prompt">
                  <small>Considering running for an elective CUKSA seat instead?</small>
                  <button
                    type="button"
                    className="text-link"
                    onClick={() => handlePathwayClick('aspirant')}
                  >
                    <span>Switch to Aspirant Vetting Portal</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              </aside>
            </div>
          )}

          {/* TAB 3: COMRADES' VOICE (ANONYMOUS ISSUE DESK) */}
          {activeTab === 'voice' && (
            <div className="secondary-desk-grid" role="tabpanel" aria-label="Comrades Voice Issue Desk">
              <article className="action-card voice-card">
                <div className="action-card-head">
                  <span className="action-icon voice-icon">
                    <MessageCircle size={20} />
                  </span>
                  <span className="action-index">COMRADES’ VOICE</span>
                </div>

                <h3>
                  What should leadership <em className="editorial-serif">fix next?</em>
                </h3>
                <p>
                  Flag an urgent campus issue, academic bottleneck, welfare concern, or bold idea.
                  Submit confidentially or escalate directly to our WhatsApp desk.
                </p>

                {voiceSubmitted ? (
                  <div className="success-panel voice-success">
                    <span className="success-icon">
                      <Check size={19} />
                    </span>
                    <strong>We hear you, Comrade.</strong>
                    <p>
                      Your {voiceAnonymous ? 'anonymous ' : ''}note on{' '}
                      <strong>{voiceTopic}</strong> has been logged for review. Want immediate
                      follow-up? Forward it straight to our Secretariat WhatsApp desk.
                    </p>
                    <button
                      type="button"
                      className="button button-navy"
                      onClick={openVoiceWhatsApp}
                    >
                      <MessageCircle size={16} />
                      <span>Escalate to WhatsApp ({siteConfig.contact.whatsappLocal})</span>
                    </button>
                    <button
                      className="text-link reset-link"
                      onClick={() => {
                        setVoiceSubmitted(false)
                        setVoiceMessage('')
                      }}
                      type="button"
                    >
                      Share another campus thought <ArrowRight size={15} />
                    </button>
                  </div>
                ) : (
                  <form className="issue-form" onSubmit={handleVoiceSubmit}>
                    {submissionError && <p className="admin-form-error">{submissionError}</p>}
                    <label>
                      Issue or Policy Area
                      <span className="select-wrap">
                        <select
                          value={voiceTopic}
                          onChange={(e) => setVoiceTopic(e.target.value)}
                        >
                          <option>Academic &amp; Lecture Support</option>
                          <option>Student Welfare &amp; Hostels</option>
                          <option>Campus Wi-Fi &amp; Digital Access</option>
                          <option>Bursaries &amp; HELB Assistance</option>
                          <option>Sports, Clubs &amp; Campus Life</option>
                          <option>Security &amp; Other Campus Concern</option>
                        </select>
                        <ChevronDown size={16} />
                      </span>
                    </label>

                    <SchoolDepartmentFields school={voiceSchool} department={voiceDepartment} programmeLevel={voiceProgrammeLevel}
                      onSchoolChange={(school, department) => { setVoiceSchool(school); setVoiceDepartment(department) }}
                      onDepartmentChange={setVoiceDepartment} onProgrammeLevelChange={setVoiceProgrammeLevel} />
                    {!voiceAnonymous && <div className="form-row">
                      <label>Your Name *<input required value={voiceName} onChange={(e) => setVoiceName(e.target.value)} placeholder="Your full name" /></label>
                      <label>Phone for follow-up *<input required type="tel" value={voicePhone} onChange={(e) => setVoicePhone(e.target.value)} placeholder="0712 345 678" /></label>
                    </div>}
                    <label>
                      Your Message *
                      <textarea
                        required
                        rows={5}
                        value={voiceMessage}
                        onChange={(e) => setVoiceMessage(e.target.value)}
                        placeholder="Describe what’s happening on campus and how UCP leadership should respond..."
                      />
                    </label>

                    <label className="toggle-row">
                      <span className="toggle-copy">
                        <strong>Submit anonymously</strong>
                        <small>Your name and phone are not requested or stored with an anonymous report.</small>
                      </span>
                      <span className={`toggle ${voiceAnonymous ? 'on' : ''}`}>
                        <input
                          type="checkbox"
                          checked={voiceAnonymous}
                          onChange={(e) => setVoiceAnonymous(e.target.checked)}
                          aria-label="Submit anonymously"
                        />
                        <i />
                      </span>
                    </label>

                    <button className="button button-navy form-submit" type="submit">
                      <span>Log Comrade Feedback</span>
                      <ArrowRight size={17} />
                    </button>
                  </form>
                )}
              </article>

              <aside className="desk-aside-card">
                <span className="card-eyebrow">OPEN-DOOR GOVERNANCE</span>
                <h4>Listening is where every policy begins.</h4>
                <p>
                  During town halls across CUK Karen, student feedback shaped our 5 Manifesto
                  Pillars. Keep the dialogue alive.
                </p>
                <div className="desk-aside-photo">
                  <img
                    src={mediaUrl('cuk-lecture-hall-dialogue.webp')}
                    alt="CUK student dialogue in lecture hall"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="desk-switch-prompt">
                  <small>Prefer speaking to a student leader directly right now?</small>
                  <a
                    className="text-link"
                    href={siteConfig.contact.whatsappDefaultUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>Chat on WhatsApp · {siteConfig.contact.whatsappLocal}</span>
                    <ArrowRight size={15} />
                  </a>
                </div>
              </aside>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

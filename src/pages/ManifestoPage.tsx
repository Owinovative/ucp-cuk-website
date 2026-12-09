import { useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  FileDown,
  HeartHandshake,
  Home,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  Wallet,
  Wifi,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLightbox } from '../components/Layout'
import { PageBanner } from '../components/PageBanner'
import { siteConfig } from '../config/siteConfig'
import { mediaUrl } from '../utils/media'

const pillarIcons = [BookOpen, Home, Wifi, Wallet, Trophy]
const qualities = [
  {
    icon: Users,
    title: 'Together, always',
    text: 'Comrades at the centre of every conversation, hostel, and lecture hall.',
  },
  {
    icon: ShieldCheck,
    title: 'Leadership you can trust',
    text: 'Open, accountable representation grounded in verifiable campus service.',
  },
  {
    icon: Sparkles,
    title: 'Progress with purpose',
    text: 'Practical ideas turned into tangible results for the CUK Karen we deserve.',
  },
]

export function ManifestoPage() {
  const { openLightboxById } = useLightbox()
  const [activePillarIndex, setActivePillarIndex] = useState(0)

  const selectedPillar = siteConfig.pillars[activePillarIndex]
  const SelectedIcon = pillarIcons[activePillarIndex] ?? Sparkles

  return (
    <>
      <PageBanner
        crumb="Manifesto"
        eyebrow="IDEOLOGY & POLICY · CUK KAREN"
        title={
          <>
            A party built around <em className="editorial-serif">the power of us.</em>
          </>
        }
        subtitle="Explore Unified Comrades Party's founding story at The Co-operative University of Kenya, our shared values, and the 5-pillar policy agenda advancing every student's campus experience."
        actions={
          <Link className="button button-gold" to="/contribute?pathway=aspirant">
            <span>Run on This Manifesto</span>
            <ArrowRight size={16} />
          </Link>
        }
      />

      {/* About UCP + Story Gallery Strip */}
      <section className="about-section section-pad">
        <div className="fluid-shell">
          <div className="about-header-grid">
            <div className="section-intro">
              <span className="eyebrow">
                <i />
                WHO WE ARE AT CUK KAREN
              </span>
              <h2>
                Rooted in comradeship.{' '}
                <em className="editorial-serif">Built for practical results.</em>
              </h2>
              <p>
                Unified Comrades Party (UCP) emerged at The Co-operative University of Kenya, Karen
                Campus, around one uniting truth: <strong>“{siteConfig.slogan}”</strong> (Not Me,
                It Is Us). Two years on, UCP stands as a disciplined movement championing student
                dignity, transparent welfare advocacy, and open-door campus governance.
              </p>
            </div>

            <div className="about-story-strip">
              <button
                type="button"
                className="story-photo-card"
                onClick={() => openLightboxById('img-ucp2-cake')}
              >
                <img
                  src={mediaUrl('ucp-anniversary-cake.webp')}
                  alt="UCP 2nd Anniversary cake inscribed Si Mimi Ni Sisi"
                  loading="lazy"
                />
                <span>UCP @ 2 Milestone</span>
              </button>
              <button
                type="button"
                className="story-photo-card"
                onClick={() => openLightboxById('img-pillars-dialogue')}
              >
                <img
                  src={mediaUrl('cuk-pillars-dialogue.webp')}
                  alt="Comrades conversing at CUK Karen blue colonnade"
                  loading="lazy"
                  className="img-focus-top"
                />
                <span>Colonnade Dialogue</span>
              </button>
              <button
                type="button"
                className="story-photo-card"
                onClick={() => openLightboxById('img-comrade-gathering')}
              >
                <img
                  src={mediaUrl('ucp-comrade-campus-gathering.webp')}
                  alt="A comrade shares a moment with fellow students"
                  loading="lazy"
                  className="img-focus-top"
                />
                <span>Comrades in Community</span>
              </button>
            </div>
          </div>

          <div className="purpose-grid">
            <article className="purpose-card">
              <div className="purpose-top">
                <span>01</span>
                <span className="purpose-icon">
                  <ArrowUpRight size={19} />
                </span>
              </div>
              <span className="card-eyebrow">OUR VISION</span>
              <p>{siteConfig.vision}</p>
            </article>

            <article className="purpose-card purpose-featured">
              <div className="purpose-top">
                <span>02</span>
                <span className="purpose-icon">
                  <HeartHandshake size={19} />
                </span>
              </div>
              <span className="card-eyebrow">OUR MISSION</span>
              <p>{siteConfig.mission}</p>
            </article>

            <article className="purpose-card">
              <div className="purpose-top">
                <span>03</span>
                <span className="purpose-icon">
                  <ShieldCheck size={19} />
                </span>
              </div>
              <span className="card-eyebrow">CORE VALUES</span>
              <div className="value-chips">
                {siteConfig.values.map((v) => (
                  <span key={v}>{v}</span>
                ))}
              </div>
            </article>
          </div>

          {/* Interactive 5-Pillar Deep Dive */}
          <div className="manifesto-head">
            <div>
              <span className="eyebrow">
                <i />
                INTERACTIVE 5-PILLAR POLICY AGENDA
              </span>
              <h3>
                Progress that feels like <em className="editorial-serif">progress.</em>
              </h3>
            </div>
            <p>Select any manifesto pillar below to inspect its action commitment for CUK Karen.</p>
          </div>

          <div className="pillar-grid">
            {siteConfig.pillars.map((pillar, i) => {
              const Icon = pillarIcons[i] ?? Sparkles
              const active = activePillarIndex === i
              return (
                <button
                  type="button"
                  key={pillar.title}
                  onClick={() => setActivePillarIndex(i)}
                  className={`pillar-card pillar-interactive ${active ? 'is-selected' : ''}`}
                >
                  <span className="pillar-index">0{i + 1}</span>
                  <div className="pillar-icon">
                    <Icon size={21} strokeWidth={1.8} />
                  </div>
                  <h4>{pillar.title}</h4>
                  <p>{pillar.text}</p>
                  <span className="pillar-bottom">
                    <span />
                    {active ? 'ACTIVE PILLAR' : 'VIEW ACTION PLAN'}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Deep-dive Spotlight Card for Selected Pillar */}
          <div className="pillar-deepdive-card">
            <div className="deepdive-badge">
              <SelectedIcon size={24} />
              <span>PILLAR 0{activePillarIndex + 1} ACTION BRIEF</span>
            </div>
            <div className="deepdive-body">
              <h4>{selectedPillar.title}</h4>
              <p>{selectedPillar.detail}</p>
              <div className="deepdive-footer">
                <span className="deepdive-check">
                  <CheckCircle2 size={16} />
                  <span>Backed by CUK Student Assembly Consultations</span>
                </span>
                <Link className="text-link" to="/contribute?tab=voice">
                  <span>Suggest an improvement via Comrades’ Voice</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>

          {/* Manifesto PDF Download Block */}
          <div className="manifesto-cta">
            <div>
              <strong>Official UCP Policy Manifesto Booklet (2026/27 Edition)</strong>
              <small>
                {siteConfig.manifestoPdf
                  ? 'Download the full signed policy document for CUK Karen comrades.'
                  : 'Full compiled PDF booklet is being finalized with student town-hall inputs — submit your priority via Comrades’ Voice or apply as an aspirant.'}
              </small>
            </div>
            <div className="manifesto-cta-actions">
              {siteConfig.manifestoPdf ? (
                <a
                  className="button button-gold"
                  href={siteConfig.manifestoPdf}
                  target="_blank"
                  rel="noreferrer"
                >
                  <FileDown size={16} />
                  <span>Download Full Manifesto (PDF)</span>
                </a>
              ) : (
                <Link className="button button-outline-navy" to="/contribute?tab=voice">
                  <FileDown size={16} />
                  <span>Share Manifesto Input</span>
                </Link>
              )}
              <Link className="button button-navy" to="/contribute?pathway=aspirant">
                <span>Apply as an Aspirant</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="ethos-band" aria-label="UCP core principles">
        <div className="fluid-shell ethos-grid">
          {qualities.map(({ icon: Icon, title, text }, i) => (
            <div className="ethos-item" key={title}>
              <span className="ethos-num">0{i + 1}</span>
              <Icon size={22} strokeWidth={1.6} />
              <div>
                <strong>{title}</strong>
                <small>{text}</small>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}

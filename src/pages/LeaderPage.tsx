import { useMemo, useState } from 'react'
import { ArrowRight, ArrowUpRight, Award, CheckCircle2, Film, Search, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLightbox } from '../components/Layout'
import { PageBanner } from '../components/PageBanner'
import { siteConfig, type ExecutiveMember } from '../config/siteConfig'
import { cukAcademics } from '../config/cukAcademics'

type RosterFilter = 'All' | ExecutiveMember['category']

export function LeaderPage() {
  const { openLightboxById } = useLightbox()
  const [rosterFilter, setRosterFilter] = useState<RosterFilter>('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [academicSchool, setAcademicSchool] = useState('')
  const [academicDepartment, setAcademicDepartment] = useState('')

  const filteredRoster = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return siteConfig.leadersRoster.filter((person) => {
      const matchesCat = rosterFilter === 'All' || person.category === rosterFilter
      const matchesSchool = !academicSchool || person.school === academicSchool
      const matchesDepartment = !academicDepartment || ('department' in person && person.department === academicDepartment)
      const matchesQuery =
        !q ||
        person.name.toLowerCase().includes(q) ||
        person.seat.toLowerCase().includes(q) ||
        person.school.toLowerCase().includes(q) ||
        person.portfolio.toLowerCase().includes(q)
      return matchesCat && matchesSchool && matchesDepartment && matchesQuery
    })
  }, [rosterFilter, searchQuery, academicSchool, academicDepartment])

  return (
    <>
      <PageBanner
        crumb="Party Leader & Leadership"
        eyebrow="EXECUTIVE STEWARDSHIP · CUK KAREN"
        title={
          <>
            Leadership rooted in <em className="editorial-serif">comrade service.</em>
          </>
        }
        subtitle="Meet Party Leader & Current CUK President Hon. Dr. Samuel Owino (2025–2026) and the executive leadership steering UCP across The Co-operative University of Kenya."
        actions={
          <Link className="button button-gold" to="/contribute?pathway=aspirant">
            <span>Apply for 2026/27 UCP Ticket</span>
            <ArrowRight size={16} />
          </Link>
        }
      />

      {/* Editorial Feature for Dr. Samuel Owino */}
      <section className="leader-section section-pad">
        <div className="fluid-shell leader-layout">
          <div className="leader-visual-col">
            <div className="leader-image-wrap">
              <div className="leader-photo-frame">
                <img
                  src={siteConfig.leader.image}
                  alt="Hon. Dr. Samuel Owino, Party Leader and Current CUK President 2025–2026"
                />
              </div>

              <div className="leader-image-label">
                <span>OFFICE OF THE PARTY LEADER</span>
                <span>CUK · 2025–2026</span>
              </div>

              <div className="leader-nameplate">
                <span className="nameplate-mark">
                  <img src={siteConfig.crest} alt="UCP Crest" />
                </span>
                <div className="nameplate-text">
                  <strong>{siteConfig.leader.name}</strong>
                  <small>Party Leader &amp; CUK President (2025–2026)</small>
                </div>
                <button
                  type="button"
                  className="nameplate-poster-btn"
                  onClick={() => openLightboxById('img-dr-owino-poster')}
                  aria-label="Inspect campaign poster"
                >
                  <ArrowUpRight size={18} />
                </button>
              </div>
            </div>

            <button
              type="button"
              className="leader-poster-peek leader-secondary-visuals"
              onClick={() => openLightboxById('img-duncan-secretary-general')}
            >
              <img src={siteConfig.leadersRoster.find((person) => person.id === 'duncan-otieno')?.photo || '/images/ucp-logo.jpeg'} alt="Duncan Otieno, UCP Secretary General" className="img-focus-top" />
              <div><span className="peek-kicker">EXECUTIVE TEAM</span><strong>Duncan Otieno</strong><small>Secretary General</small></div>
              <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="leader-copy">
            <span className="eyebrow">
              <i />
              A MESSAGE FROM OUR PARTY LEADER
            </span>

            <h2>
              One voice starts a movement.{' '}
              <em className="editorial-serif">All of us make it.</em>
            </h2>

            <div className="leader-title">
              <span className="title-line" />
              <div>
                <strong>{siteConfig.leader.honorificName}</strong>
                <span>{siteConfig.leader.title}</span>
              </div>
            </div>

            <blockquote className="leader-quote">“{siteConfig.leader.message}”</blockquote>

            <div className="leader-highlights-grid">
              {siteConfig.leader.highlights.map((item) => (
                <div className="leader-highlight-card" key={item.label}>
                  <Award size={16} />
                  <div>
                    <small>{item.label}</small>
                    <strong>{item.value}</strong>
                  </div>
                </div>
              ))}
            </div>

            <div className="leader-ethos">
              {siteConfig.leader.ethos.map((item, idx) => (
                <div className="leader-ethos-row" key={item}>
                  <span className="ethos-pill-num">0{idx + 1}</span>
                  <span>{item}</span>
                  <CheckCircle2 size={15} className="ethos-check" />
                </div>
              ))}
            </div>

            {/* Embedded Podium Address Video Player */}
            <div className="podium-player-card">
              <div className="podium-player-head">
                <Film size={16} />
                <div>
                  <strong>Watch: Hon. Dr. Samuel Owino — CUK Podium Address</strong>
                  <small>Direct comrade address inside CUK lecture hall (0:48)</small>
                </div>
              </div>
              <video
                controls
                playsInline
                preload="none"
                poster={siteConfig.leader.podiumPoster}
                src={siteConfig.leader.podiumVideo}
                className="podium-video-element"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Filterable Executive & Aspirants Roster */}
      <section className="roster-section section-pad">
        <div className="fluid-shell">
          <div className="roster-header-bar">
            <div className="section-intro">
              <span className="eyebrow">
                <i />
                UCP LEADERSHIP ROSTER
              </span>
              <h2>
                Executive Council &amp;{' '}
                <em className="editorial-serif">Campus Representatives.</em>
              </h2>
              <p>
                Filter the UCP leadership team by portfolio category or search by name, seat, or
                school.
              </p>
            </div>

            <div className="roster-controls">
              <div className="roster-search">
                <Search size={16} />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, seat, or school..."
                  aria-label="Search leadership roster"
                />
              </div>

              <div className="roster-academic-filters">
                <label>School / Institute<select value={academicSchool} onChange={(e) => { setAcademicSchool(e.target.value); setAcademicDepartment('') }}>
                  <option value="">All CUK Schools / Institutes</option>{cukAcademics.map((unit) => <option key={unit.name}>{unit.name}</option>)}
                </select></label>
                <label>Department<select value={academicDepartment} onChange={(e) => setAcademicDepartment(e.target.value)} disabled={!academicSchool}>
                  <option value="">All Departments</option>{(cukAcademics.find((unit) => unit.name === academicSchool)?.departments || []).map((department) => <option key={department}>{department}</option>)}
                </select></label>
              </div>
              <div className="roster-filter-pills" role="tablist" aria-label="Filter roster">
                {(['All', 'Executive', 'Leadership', 'Aspirants'] as RosterFilter[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={rosterFilter === cat}
                    className={`media-filter-tab ${rosterFilter === cat ? 'is-active' : ''}`}
                    onClick={() => setRosterFilter(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredRoster.length === 0 ? (
            <div className="empty-roster-state">
              <Users size={28} />
              <strong>No matching leadership profiles found</strong>
              <p>Try clearing your search term or switching back to All portfolios.</p>
              <button
                type="button"
                className="button button-outline-navy"
                onClick={() => {
                  setRosterFilter('All')
                  setSearchQuery('')
                }}
              >
                Reset Roster Filter
              </button>
            </div>
          ) : (
            <div className="leader-grid">
              {filteredRoster.map((person, i) => (
                <article
                  className={`leader-card ${person.featured ? 'leader-card-featured' : ''}`}
                  key={person.id}
                >
                  <div className="mini-photo">
                    <img
                      src={person.photo}
                      alt={`${person.name} — ${person.seat}`}
                      loading="lazy"
                    />
                  </div>
                  <div className="leader-card-content">
                    <span className="seat-label">{person.seat}</span>
                    <h3>{person.name}</h3>
                    <span className="leader-school">{person.school}</span>
                    <p>{person.bio}</p>

                    {person.category === 'Aspirants' ? (
                      <Link className="pledge pledge-button" to="/contribute?pathway=aspirant">
                        <i />
                        <span>{person.pledge}</span>
                        <ArrowRight size={13} />
                      </Link>
                    ) : (
                      <span className={`pledge ${person.featured ? 'pledge-gold' : ''}`}>
                        <i />
                        <span>{person.pledge}</span>
                      </span>
                    )}
                  </div>
                  <span className="card-ordinal">0{i + 1}</span>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}

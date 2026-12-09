import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Film,
  Home,
  Images,
  Play,
  ShieldCheck,
  Trophy,
  Users,
  Wallet,
  Wifi,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useLightbox } from '../components/Layout'
import { PageTransitionButton } from '../components/QuickHelpers'
import { SocialIconLink, socialList } from '../components/SocialIcons'
import { siteConfig } from '../config/siteConfig'
import { allMediaAssets, getMediaById } from '../data/mediaCatalog'
import { mediaUrl } from '../utils/media'

const pillarIcons = [BookOpen, Home, Wifi, Wallet, Trophy]

const homeFeaturedIds = [
  'img-dr-owino-poster',
  'img-ucp2-group',
  'img-sunroof-rally',
  'vid-lecture-hall-rally',
]

export function HomePage() {
  const navigate = useNavigate()
  const { openLightboxById } = useLightbox()

  const handlePlaceholderSocial = (label: string) => {
    navigate(`/connect?notice=${encodeURIComponent(label)}`)
  }

  return (
    <>
      {/* 1. Full-Bleed Edge-to-Edge 12-Col Hero */}
      <section className="hero hero-full" id="home">
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-glow" aria-hidden="true" />
        <div className="hero-radial-ring" aria-hidden="true" />

        <div className="fluid-shell hero-inner">
          <div className="hero-12col">
            {/* Left 5 Columns: Commanding Campaign Typography & CTAs */}
            <div className="hero-copy-col">
              <div className="campus-pill">
                <span className="campus-dot" />
                <span>{siteConfig.campus}</span>
              </div>

              <span className="hero-kicker">Official Student Movement · CUK Karen</span>

              <h1>
                Unified Comrades
                <br />
                <span>
                  Party <em>(UCP)</em>
                </span>
              </h1>

              <div className="hero-slogan">
                <span className="slogan-rule" />
                <span className="slogan-serif">{siteConfig.slogan}</span>
                <span className="slogan-tag">Together We Rise</span>
              </div>

              <p className="hero-description">
                One campus. Many voices. Proven student leadership led by{' '}
                <strong>Hon. Dr. Samuel Owino</strong> — turning everyday comrade priorities at
                The Co-operative University of Kenya into lasting action.
              </p>

              <div className="hero-actions">
                <Link className="button button-gold" to="/contribute?pathway=aspirant">
                  <span>Apply as an Aspirant</span>
                  <ArrowRight size={17} />
                </Link>
                <Link className="button button-glass" to="/contribute?tab=volunteer">
                  <span>Join the Movement</span>
                </Link>
                <Link className="button button-outline" to="/manifesto">
                  <span>Explore Manifesto</span>
                </Link>
              </div>

              <div className="hero-socials">
                <span>Official Channels</span>
                <div className="hero-social-row">
                  {socialList.map((item) => (
                    <SocialIconLink
                      key={item.key}
                      item={item}
                      onPlaceholderClick={handlePlaceholderSocial}
                    />
                  ))}
                </div>
                <a
                  className="hero-phone-chip"
                  href={siteConfig.contact.whatsappDefaultUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp: <strong>{siteConfig.contact.whatsappLocal}</strong>
                </a>
              </div>
            </div>

            {/* Right 7 Columns: Wide Multi-Photo & Video Campus Showcase */}
            <div className="hero-showcase-col">
              <div className="hero-showcase-frame">
                <div className="showcase-grid">
                  <button
                    type="button"
                    className="showcase-tile showcase-lead"
                    onClick={() => openLightboxById('img-ucp2-group')}
                  >
                    <img
                      src={mediaUrl('ucp-anniversary-group.webp')}
                      alt="UCP comrades united at CUK Karen Campus"
                    />
                    <div className="showcase-overlay">
                      <span className="collage-tag">CUK KAREN · UCP @ 2</span>
                      <strong>Solidarity Across Every Faculty</strong>
                    </div>
                  </button>

                  <button
                    type="button"
                    className="showcase-tile"
                    onClick={() => openLightboxById('img-duncan-secretary-general')}
                  >
                    <img
                      src={mediaUrl('ucp-duncan-otieno-secretary-general.webp')}
                      alt="Duncan Otieno, UCP Secretary General, speaking at CUK Karen"
                    />
                    <div className="showcase-overlay">
                      <span className="collage-tag">EXECUTIVE LEADERSHIP</span>
                      <strong>Duncan Otieno · Secretary General</strong>
                    </div>
                  </button>

                  <button
                    type="button"
                    className="showcase-tile"
                    onClick={() => openLightboxById('img-sunroof-rally')}
                  >
                    <img
                      src={mediaUrl('ucp-sunroof-rally.webp')}
                      alt="Dr. Samuel Owino engaging supporters on the campaign trail"
                    />
                    <div className="showcase-overlay">
                      <span className="collage-tag">CAMPAIGN TRAIL</span>
                      <strong>People-Driven Energy</strong>
                    </div>
                  </button>

                  <button
                    type="button"
                    className="showcase-tile showcase-video-card"
                    onClick={() => openLightboxById('vid-dr-owino-podium')}
                  >
                    <img
                      src={mediaUrl('poster-dr-owino-podium-address.webp')}
                      alt="Dr. Samuel Owino podium address video preview"
                    />
                    <span className="showcase-play-circle" aria-hidden="true">
                      <Play size={18} fill="currentColor" />
                    </span>
                    <div className="showcase-overlay">
                      <span className="collage-tag">PODIUM REEL · 0:48</span>
                      <strong>Watch Dr. Owino Live</strong>
                    </div>
                  </button>

                  <button
                    type="button"
                    className="showcase-tile"
                    onClick={() => openLightboxById('vid-comrade-campus-moment')}
                  >
                    <img
                      src={mediaUrl('poster-ucp-comrade-campus-moment.webp')}
                      alt="UCP comrades gathered at CUK Karen"
                    />
                    <div className="showcase-overlay">
                      <span className="collage-tag">COMRADE GATHERING · 0:14</span>
                      <strong>Moments Together</strong>
                    </div>
                  </button>
                </div>

                <div className="hero-crest-badge">
                  <img src={siteConfig.crest} alt="Unified Comrades Party Official Crest" />
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Stats Strip with Right Safe Clearance */}
          <div className="hero-stats-strip" role="region" aria-label="Movement highlights">
            {siteConfig.heroStats.map((stat, idx) => (
              <div className="hero-stat-item" key={stat.label}>
                <span className="stat-index">0{idx + 1}</span>
                <div>
                  <strong>{stat.value}</strong>
                  <small>{stat.label}</small>
                </div>
              </div>
            ))}
            <Link className="hero-stat-badge" to="/contribute?pathway=aspirant">
              <ShieldCheck size={16} />
              <span>2026 Leadership Vetting Open →</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Party Leader Preview + Executive Snapshot */}
      <section className="home-preview-band section-pad-compact">
        <div className="fluid-shell">
          <div className="leader-preview-card">
            <div className="leader-preview-media">
              <img
                src={siteConfig.leader.image}
                alt="Hon. Dr. Samuel Owino, Party Leader and Current CUK President 2025-2026"
              />
              <span className="preview-role-pill">Party Leader · CUK President 2025–2026</span>
            </div>

            <div className="leader-preview-body">
              <span className="eyebrow">
                <i />
                EXECUTIVE LEADERSHIP SPOTLIGHT
              </span>
              <h2>
                Guided by <em className="editorial-serif">{siteConfig.leader.honorificName}</em> &amp;
                an accountable comrade team.
              </h2>
              <blockquote>“{siteConfig.leader.message}”</blockquote>
              <div className="leader-mini-roster">
                {siteConfig.leadersRoster.slice(1, 5).map((member) => (
                  <div className="mini-roster-chip" key={member.id}>
                    <img src={member.photo} alt={member.name} loading="lazy" />
                    <div>
                      <strong>{member.name}</strong>
                      <small>{member.seat}</small>
                    </div>
                  </div>
                ))}
              </div>
              <div className="preview-actions">
                <Link className="button button-navy" to="/leader">
                  <span>Meet Full Leadership &amp; Roster</span>
                  <ArrowRight size={16} />
                </Link>
                <button
                  type="button"
                  className="button button-outline-navy"
                  onClick={() => openLightboxById('vid-dr-owino-podium')}
                >
                  <Play size={15} />
                  <span>Watch Podium Reel</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. 5 Manifesto Pillars Teaser */}
      <section className="home-manifesto-teaser section-pad-compact">
        <div className="fluid-shell">
          <div className="teaser-head">
            <div>
              <span className="eyebrow">
                <i />
                OUR 5-PILLAR MANIFESTO
              </span>
              <h2>
                Practical priorities for <em className="editorial-serif">every comrade.</em>
              </h2>
            </div>
            <Link className="text-link" to="/manifesto">
              <span>Read Full Manifesto &amp; Vision</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="pillar-grid">
            {siteConfig.pillars.map((pillar, i) => {
              const Icon = pillarIcons[i] ?? BookOpen
              return (
                <Link className="pillar-card pillar-link-card" key={pillar.title} to="/manifesto">
                  <span className="pillar-index">0{i + 1}</span>
                  <div className="pillar-icon">
                    <Icon size={21} strokeWidth={1.8} />
                  </div>
                  <h4>{pillar.title}</h4>
                  <p>{pillar.text}</p>
                  <span className="pillar-bottom">
                    <span />
                    EXPLORE PILLAR →
                  </span>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* 4. Featured Media & Campaign Reels Teaser */}
      <section className="home-media-teaser section-pad-compact">
        <div className="fluid-shell">
          <div className="teaser-head">
            <div>
              <span className="eyebrow">
                <i />
                CAMPUS MEDIA &amp; REELS
              </span>
              <h2>
                {allMediaAssets.length} real photos &amp; videos from <em className="editorial-serif">CUK Karen.</em>
              </h2>
            </div>
            <div className="teaser-head-actions">
              <a
                className="tiktok-inline-pill"
                href={siteConfig.social.tiktok}
                target="_blank"
                rel="noreferrer"
              >
                <span>▶ Watch UCP on TikTok</span>
                <ArrowUpRight size={15} />
              </a>
              <Link className="button button-navy" to="/media">
                <Images size={16} />
                <span>Open Full Media Gallery ({allMediaAssets.length})</span>
              </Link>
            </div>
          </div>

          <div className="home-media-strip">
            {homeFeaturedIds.map((id) => {
              const asset = getMediaById(id)
              if (!asset) return null
              const thumb = asset.type === 'video' ? asset.poster || '' : asset.src
              return (
                <button
                  key={asset.id}
                  type="button"
                  className="home-media-card"
                  onClick={() => openLightboxById(asset.id)}
                >
                  <img
                    src={thumb}
                    alt={asset.title}
                    loading="lazy"
                    className={asset.focusTop ? 'img-focus-top' : ''}
                  />
                  <div className="home-media-scrim" />
                  {asset.type === 'video' && (
                    <span className="tile-center-play" aria-hidden="true">
                      <Film size={20} />
                    </span>
                  )}
                  <div className="home-media-caption">
                    <span className="tile-category-badge">{asset.category}</span>
                    <strong>{asset.title}</strong>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* 5. How to Contribute CTA Banner */}
      <section className="home-cta-banner section-pad-compact">
        <div className="fluid-shell">
          <div className="contribute-cta-panel">
            <div className="contribute-cta-copy">
              <span className="eyebrow eyebrow-light">
                <i />
                HOW TO CONTRIBUTE TO UCP
              </span>
              <h2>
                Ready to run for office or join the{' '}
                <em className="editorial-serif">ground movement?</em>
              </h2>
              <p>
                Submit your Aspirant Application for official vetting conducted by UCP Party
                Leadership, register as a party member, or bring campus issues to Comrades’ Voice.
              </p>
            </div>

            <div className="contribute-cta-actions">
              <PageTransitionButton
                to="/contribute?pathway=aspirant"
                className="button button-gold"
                icon={<Award size={17} />}
                label="Apply as a UCP Aspirant"
              />
              <PageTransitionButton
                to="/contribute?tab=volunteer"
                className="button button-glass"
                icon={<Users size={17} />}
                label="Join Mobilization & Teams"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

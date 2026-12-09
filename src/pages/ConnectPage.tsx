import { useEffect, useState } from 'react'
import { ArrowRight, ArrowUpRight, Clock, MapPin, MessageCircle, Phone, Send } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageBanner } from '../components/PageBanner'
import { socialList } from '../components/SocialIcons'
import { buildWhatsAppUrl, isLiveSocialUrl, siteConfig } from '../config/siteConfig'
import { mediaUrl } from '../utils/media'

const quickInquiryShortcuts = [
  {
    title: 'Aspirant Vetting Desk Inquiry',
    desc: 'Ask about CUK eligibility, vetting dates, or ticket requirements.',
    message:
      'Hello UCP Secretariat! I would like guidance on the 2026 Aspirant Application and UCP Party Leadership vetting schedule.',
  },
  {
    title: 'Join Campus Mobilization Team',
    desc: 'Connect directly with CUK Karen hostel & faculty organizers.',
    message:
      'Hello UCP Team! I am a CUK Karen comrade interested in joining the Campus Mobilization & Ground Team.',
  },
  {
    title: 'Report Urgent Student Welfare Issue',
    desc: 'Flag an academic, hostel, HELB, or campus service concern.',
    message:
      'Hello UCP Leadership! I would like to highlight an urgent student welfare/academic matter at CUK Karen.',
  },
  {
    title: 'Media, Photography & TikTok Collab',
    desc: 'Join the creative crew capturing rallies and student stories.',
    message:
      'Hello UCP Digital Desk! I would like to contribute to photography, TikTok reels, and campus communications.',
  },
]

export function ConnectPage() {
  const [searchParams] = useSearchParams()
  const [noticeLabel, setNoticeLabel] = useState<string | null>(() => searchParams.get('notice'))

  useEffect(() => {
    const q = searchParams.get('notice')
    if (q) setNoticeLabel(q)
  }, [searchParams])

  return (
    <>
      <PageBanner
        crumb="Connect & Official Channels"
        eyebrow="SECRETARIAT & COMMUNITY HUB"
        title={
          <>
            Stay connected with <em className="editorial-serif">UCP Karen.</em>
          </>
        }
        subtitle="Reach the UCP Secretariat directly on WhatsApp, watch official campaign moments on TikTok, or send a quick campus inquiry straight to party leadership."
        actions={
          <a
            className="button button-gold"
            href={siteConfig.contact.whatsappDefaultUrl}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle size={17} />
            <span>Chat on WhatsApp · {siteConfig.contact.whatsappLocal}</span>
          </a>
        }
      />

      <section className="social-section section-pad-compact">
        <div className="fluid-shell">
          <div className="connect-hub-grid">
            {/* Left Column: Direct Secretariat + Campus Info */}
            <div className="connect-left-col">
              <div className="direct-contact-card">
                <div className="direct-contact-icon">
                  <MessageCircle size={22} />
                </div>
                <div>
                  <small>OFFICIAL WHATSAPP SECRETARIAT</small>
                  <strong>
                    {siteConfig.contact.whatsappLocal} · {siteConfig.contact.whatsappIntl}
                  </strong>
                </div>
                <a
                  href={siteConfig.contact.whatsappDefaultUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="button button-gold direct-wa-btn"
                >
                  <span>Chat Now</span>
                  <ArrowUpRight size={15} />
                </a>
              </div>

              <div className="campus-info-card">
                <div className="campus-info-media">
                  <img
                    src={mediaUrl('cuk-karen-cyclists.webp')}
                    alt="CUK comrades in Karen, Nairobi"
                    className="img-focus-top"
                  />
                </div>
                <div className="campus-info-body">
                  <span className="card-eyebrow">CAMPUS HEADQUARTERS</span>
                  <h3>{siteConfig.campus}</h3>
                  <p>
                    Rooted across every lecture block, library wing, and student residence in Karen,
                    Nairobi. Open to every comrade regardless of school or year of study.
                  </p>
                  <div className="campus-info-links">
                    <span className="campus-meta-item">
                      <MapPin size={15} />
                      <span>Karen, Nairobi — Main University Campus</span>
                    </span>
                    <a
                      className="campus-meta-item"
                      href={`tel:+${siteConfig.contact.whatsappRaw}`}
                    >
                      <Phone size={15} />
                      <span>Call / WhatsApp: {siteConfig.contact.whatsappLocal}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Official Social Channels + Quick Inquiry Shortcuts */}
            <div className="connect-right-col">
              {noticeLabel && (
                <div className="social-placeholder-notice" role="status">
                  <Clock size={16} />
                  <span>
                    <strong>{noticeLabel}</strong> official channel link is activating shortly via
                    the UCP Secretariat. Reach us immediately on <strong>TikTok</strong> or{' '}
                    <strong>WhatsApp ({siteConfig.contact.whatsappLocal})</strong>!
                  </span>
                </div>
              )}

              <div className="social-links">
                {socialList.map((item) => {
                  const url = siteConfig.social[item.key]
                  const isLive = isLiveSocialUrl(url)
                  const isFeaturedTikTok = item.key === 'tiktok'
                  const isWhatsApp = item.key === 'whatsappContact'

                  if (!isLive) {
                    return (
                      <button
                        key={item.key}
                        type="button"
                        className="social-link social-link-soon"
                        onClick={() => setNoticeLabel(item.label)}
                      >
                        <span className="social-link-icon">{item.icon}</span>
                        <span className="social-link-copy">
                          <span className="social-label-row">
                            <strong>{item.label}</strong>
                            <span className="soon-pill">Activating Soon</span>
                          </span>
                          <small>{item.description}</small>
                        </span>
                        <Clock size={15} className="social-arrow" />
                      </button>
                    )
                  }

                  return (
                    <a
                      key={item.key}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className={`social-link ${
                        isFeaturedTikTok
                          ? 'social-tiktok-featured'
                          : isWhatsApp
                          ? 'social-channel'
                          : ''
                      }`}
                    >
                      <span className="social-link-icon">{item.icon}</span>
                      <span className="social-link-copy">
                        <span className="social-label-row">
                          <strong>{item.shortCta}</strong>
                          {item.badge && <span className="live-pill">{item.badge}</span>}
                        </span>
                        <small>{item.description}</small>
                      </span>
                      <ArrowUpRight size={17} className="social-arrow" />
                    </a>
                  )
                })}
              </div>

              <div className="quick-inquiries-box">
                <div className="quick-inquiries-head">
                  <span className="card-eyebrow">ONE-CLICK WHATSAPP SHORTCUTS</span>
                  <h3>Quick Comrade Inquiries</h3>
                </div>
                <div className="quick-inquiries-grid">
                  {quickInquiryShortcuts.map((item) => (
                    <a
                      key={item.title}
                      href={buildWhatsAppUrl(item.message)}
                      target="_blank"
                      rel="noreferrer"
                      className="quick-inquiry-card"
                    >
                      <div>
                        <strong>{item.title}</strong>
                        <small>{item.desc}</small>
                      </div>
                      <Send size={15} />
                    </a>
                  ))}
                </div>
                <div className="quick-inquiries-footer">
                  <span>Ready to contest on the ballot or log a campus issue?</span>
                  <Link className="text-link" to="/contribute">
                    <span>Open Contribute &amp; Vetting Hub</span>
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

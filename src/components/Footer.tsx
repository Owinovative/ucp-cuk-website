import { ArrowUpRight, MessageCircle, Phone } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { siteConfig } from '../config/siteConfig'
import { SocialIconLink, socialList } from './SocialIcons'

export function Footer() {
  const navigate = useNavigate()

  const handlePlaceholderSocial = (label: string) => {
    navigate(`/connect?notice=${encodeURIComponent(label)}`)
  }

  return (
    <footer className="footer">
      <div className="fluid-shell">
        <div className="footer-main">
          <div className="footer-brand">
            <Link className="brand footer-logo" to="/">
              <span className="brand-mark">
                <img className="crest" src={siteConfig.crest} alt="UCP Official Crest" />
              </span>
              <span className="brand-copy">
                <strong>UCP</strong>
                <small>{siteConfig.slogan}</small>
              </span>
            </Link>

            <p>
              Unified Comrades Party — a student-led movement built for unity, integrity, and
              everyday progress at The Co-operative University of Kenya, Karen.
            </p>
            <span className="footer-campus">{siteConfig.campus}</span>

            <div className="footer-socials">
              {socialList.map((item) => (
                <SocialIconLink
                  item={item}
                  key={item.key}
                  onPlaceholderClick={handlePlaceholderSocial}
                />
              ))}
            </div>
          </div>

          <div className="footer-nav-block">
            <span className="footer-heading">NAVIGATE UCP</span>
            {siteConfig.nav.map((item) => (
              <Link key={item.to} to={item.to}>
                {item.label}
              </Link>
            ))}
            <Link className="footer-action-link" to="/contribute?pathway=aspirant">
              Aspirant Vetting Portal →
            </Link>
            <Link className="footer-portal-link" to="/admin">Leadership Portal <ArrowUpRight size={13} /></Link>
          </div>

          <div className="footer-contact">
            <span className="footer-heading">SECRETARIAT &amp; CHANNELS</span>
            <p>
              Direct comrade desk for membership, aspirant vetting, manifesto questions, and
              student support.
            </p>

            <a
              className="footer-contact-link"
              href={siteConfig.contact.whatsappDefaultUrl}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={16} />
              <span>WhatsApp: {siteConfig.contact.whatsappLocal}</span>
              <ArrowUpRight size={15} />
            </a>

            <a className="footer-contact-link" href={`tel:+${siteConfig.contact.whatsappRaw}`}>
              <Phone size={15} />
              <span>{siteConfig.contact.whatsappIntl}</span>
              <ArrowUpRight size={15} />
            </a>

            <a
              className="footer-contact-link"
              href={siteConfig.social.tiktok}
              target="_blank"
              rel="noreferrer"
            >
              <span className="footer-tiktok-dot">▶</span>
              <span>Watch UCP on TikTok</span>
              <ArrowUpRight size={15} />
            </a>

            <button
              type="button"
              className="footer-backtop"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              Back to top ↑
            </button>
          </div>
        </div>

        <div className="footer-credit">
          <div className="engineering-attribution">
            <img
              src={siteConfig.engineeringFirm.logo}
              alt={`${siteConfig.engineeringFirm.name} logo`}
            />
            <span>
              <small>{siteConfig.engineeringFirm.creditLabel.toUpperCase()}</small>
              <strong>
                {siteConfig.engineeringFirm.creditLabel} {siteConfig.engineeringFirm.name}
              </strong>
            </span>
          </div>

          <span className="copyright">
            © {new Date().getFullYear()} Unified Comrades Party <i /> CUK Karen Campus
          </span>
        </div>
      </div>
    </footer>
  )
}

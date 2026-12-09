import { useEffect, useState } from 'react'
import { ArrowRight, Menu, X } from 'lucide-react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { siteConfig } from '../config/siteConfig'
import { useScrolledPast } from '../hooks/useMotion'

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const scrolled = useScrolledPast(16)
  const navigate = useNavigate()
  const { pathname } = useLocation()

  // Auto-close mobile drawer on route transitions
  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  const handleApplyClick = () => {
    setMenuOpen(false)
    navigate('/contribute?pathway=aspirant')
  }

  return (
    <header className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
      <div className="nav-inner fluid-shell">
        <Link className="brand" to="/" aria-label="Unified Comrades Party home">
          <span className="brand-mark">
            <img className="crest" src={siteConfig.crest} alt="UCP Official Crest" />
          </span>
          <span className="brand-copy">
            <strong>UCP</strong>
            <small>{siteConfig.slogan}</small>
          </span>
        </Link>

        <nav className={`desktop-nav ${menuOpen ? 'open' : ''}`} aria-label="Main navigation">
          {siteConfig.nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => (isActive ? 'is-active' : '')}
            >
              {item.label}
            </NavLink>
          ))}
          <button type="button" className="mobile-join" onClick={handleApplyClick}>
            <span>Apply as Aspirant / Join UCP</span>
            <ArrowRight size={16} />
          </button>
        </nav>

        <div className="nav-actions">
          <button type="button" className="button button-gold nav-cta" onClick={handleApplyClick}>
            <span>Apply / Join UCP</span>
            <ArrowRight size={15} />
          </button>
          <button
            type="button"
            className="menu-button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </header>
  )
}

import type { ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

interface PageBannerProps {
  crumb: string
  eyebrow: string
  title: ReactNode
  subtitle: string
  actions?: ReactNode
}

export function PageBanner({ crumb, eyebrow, title, subtitle, actions }: PageBannerProps) {
  return (
    <section className="page-banner">
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-glow" aria-hidden="true" />
      <div className="fluid-shell page-banner-inner">
        <div className="page-banner-copy">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={13} />
            <span>{crumb}</span>
          </nav>
          <span className="page-banner-eyebrow">
            <i />
            {eyebrow}
          </span>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
        {actions && <div className="page-banner-actions">{actions}</div>}
      </div>
    </section>
  )
}

import { ArrowRight, Home } from 'lucide-react'
import { Link } from 'react-router-dom'
import { allMediaAssets } from '../data/mediaCatalog'

export function NotFoundPage() {
  return (
    <section className="not-found-section section-pad">
      <div className="fluid-shell not-found-inner">
        <span className="eyebrow">
          <i />
          404 · PAGE NOT FOUND
        </span>
        <h1>
          Let’s take you back to{' '}
          <em className="editorial-serif">Campaign HQ.</em>
        </h1>
        <p>
          That page link is unavailable or moved. Explore the official UCP sections below.
        </p>
        <div className="not-found-actions">
          <Link className="button button-navy" to="/">
            <Home size={16} />
            <span>Back to Home</span>
          </Link>
          <Link className="button button-gold" to="/contribute?pathway=aspirant">
            <span>Aspirant Vetting Portal</span>
            <ArrowRight size={16} />
          </Link>
          <Link className="button button-outline-navy" to="/media">
            <span>Browse Media Gallery ({allMediaAssets.length})</span>
          </Link>
        </div>
      </div>
    </section>
  )
}

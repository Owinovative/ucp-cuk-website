import { useMemo, useState } from 'react'
import { ArrowUpRight, Expand, Film, MapPin, Play } from 'lucide-react'
import { useLightbox } from '../components/Layout'
import { PageBanner } from '../components/PageBanner'
import { siteConfig } from '../config/siteConfig'
import {
  allMediaAssets,
  filterMediaAssets,
  mediaFilters,
  type MediaFilterId,
} from '../data/mediaCatalog'

export function MediaPage() {
  const { openLightbox } = useLightbox()
  const [activeFilter, setActiveFilter] = useState<MediaFilterId>('all')

  const visibleItems = useMemo(() => {
    const base = filterMediaAssets(activeFilter)
    if (activeFilter !== 'all') return base
    // Lead All Media with flagship multi-page portraits, posters, and key reels
    return [...base].sort((a, b) => {
      const score = (item: typeof a) =>
        (item.id === 'img-dr-owino-poster' ? 40 : 0) +
        (item.pages.length > 1 ? 20 : 0) +
        (item.bentoSpan ? 10 : 0)
      return score(b) - score(a)
    })
  }, [activeFilter])

  const counts = useMemo<Record<MediaFilterId, number>>(
    () => ({
      all: allMediaAssets.length,
      videos: allMediaAssets.filter((m) => m.type === 'video').length,
      mobilization: allMediaAssets.filter((m) => m.category === 'Campus Mobilization').length,
      events: allMediaAssets.filter((m) => m.category === 'Events & Leadership').length,
      community: allMediaAssets.filter((m) => m.category === 'Comrades & Community').length,
    }),
    []
  )

  return (
    <>
      <PageBanner
        crumb="Media & Campaign Reels"
        eyebrow={`COMPLETE CAMPUS ARCHIVE · ${allMediaAssets.length} ASSETS`}
        title={
          <>
            Real comrades. <em className="editorial-serif">Real campus energy.</em>
          </>
        }
        subtitle="Every official UCP portrait, lecture-hall town hall, UCP @ 2 anniversary milestone, Ngong Hills excursion, Karen rally moment, and campaign video reel — all in one archive."
        actions={
          <a
            className="tiktok-spotlight-card"
            href={siteConfig.social.tiktok}
            target="_blank"
            rel="noreferrer"
          >
            <div className="tiktok-badge-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M19.6 7.2a6.7 6.7 0 0 1-4.1-1.4v8.7a6.1 6.1 0 1 1-5.3-6.1v3.4a2.7 2.7 0 1 0 1.9 2.6V2.5h3.4c.2 2.4 1.8 4.2 4.1 4.7z" />
              </svg>
            </div>
            <div className="tiktok-spotlight-copy">
              <span className="tiktok-kicker">OFFICIAL CAMPAIGN TIKTOK</span>
              <strong>Watch UCP on TikTok</strong>
              <small>Live campus clips &amp; student voices</small>
            </div>
            <ArrowUpRight size={18} className="tiktok-arrow" />
          </a>
        }
      />

      <section className="media-section section-pad-compact">
        <div className="fluid-shell">
          <div className="media-toolbar">
            <div
              className="media-filter-bar"
              role="tablist"
              aria-label="Filter campaign photos and videos"
            >
              {mediaFilters.map((tab) => {
                const active = activeFilter === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`media-filter-tab ${active ? 'is-active' : ''}`}
                    onClick={() => setActiveFilter(tab.id)}
                  >
                    <span>{tab.label}</span>
                    <span className="tab-count">{counts[tab.id]}</span>
                  </button>
                )
              })}
            </div>

            <div className="media-count-status">
              Showing <strong>{visibleItems.length}</strong> of {allMediaAssets.length} curated
              assets ({allMediaAssets.filter((m) => m.type === 'image').length} Photos · {counts.videos} Videos)
            </div>
          </div>

          {activeFilter === 'videos' ? (
            <div className="video-reels-grid">
              {visibleItems.map((video) => (
                <article className="video-inline-card" key={video.id}>
                  <div className="video-inline-frame">
                    <video
                      controls
                      playsInline
                      preload="none"
                      poster={video.poster}
                      src={video.src}
                    />
                  </div>
                  <div className="video-inline-meta">
                    <div className="video-meta-top">
                      <span className="tile-category-badge">
                        <Film size={11} />
                        <span>{video.durationLabel || 'Campaign Reel'}</span>
                      </span>
                      <button
                        type="button"
                        className="text-link"
                        onClick={() => openLightbox(video, visibleItems)}
                      >
                        <span>Full Screen</span>
                        <Expand size={14} />
                      </button>
                    </div>
                    <h3>{video.title}</h3>
                    <p>{video.caption}</p>
                    <span className="tile-location">
                      <MapPin size={12} />
                      <span>{video.location}</span>
                    </span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="bento-gallery bento-gallery-wide">
              {visibleItems.map((asset) => {
                const spanClass =
                  activeFilter === 'all' && asset.bentoSpan
                    ? `bento-${asset.bentoSpan}`
                    : 'bento-regular'
                const thumbSrc = asset.type === 'video' ? asset.poster || '' : asset.src

                return (
                  <button
                    key={asset.id}
                    type="button"
                    className={`gallery-tile ${spanClass}`}
                    onClick={() => openLightbox(asset, visibleItems)}
                    aria-label={`Open ${asset.title}`}
                  >
                    <img
                      src={thumbSrc}
                      alt={asset.title}
                      loading="lazy"
                      decoding="async"
                      className={asset.focusTop ? 'img-focus-top' : ''}
                    />
                    <div className="gallery-tile-scrim" />

                    <div className="gallery-tile-top">
                      <span className="tile-expand-icon" aria-hidden="true">
                        {asset.type === 'video' ? (
                          <Play size={14} fill="currentColor" />
                        ) : (
                          <Expand size={14} />
                        )}
                      </span>
                    </div>

                    {asset.type === 'video' && (
                      <span className="tile-center-play" aria-hidden="true">
                        <Play size={22} fill="currentColor" />
                      </span>
                    )}

                    <div className="gallery-tile-caption">
                      <span className="tile-category-badge">
                        {asset.type === 'video' ? (
                          <>
                            <Film size={11} />
                            <span>{asset.durationLabel || 'Video Reel'}</span>
                          </>
                        ) : (
                          <span>{asset.category}</span>
                        )}
                      </span>
                      <strong>{asset.title}</strong>
                      <p>{asset.caption}</p>
                      <span className="tile-location">
                        <MapPin size={11} />
                        <span>{asset.location}</span>
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </section>
    </>
  )
}

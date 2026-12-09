import { useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight, MapPin, Play, X } from 'lucide-react'
import type { MediaAsset } from '../data/mediaCatalog'

interface LightboxModalProps {
  items: MediaAsset[]
  activeIndex: number | null
  onClose: () => void
  onSelectIndex: (index: number) => void
}

export function LightboxModal({
  items,
  activeIndex,
  onClose,
  onSelectIndex,
}: LightboxModalProps) {
  const touchStartX = useRef<number | null>(null)
  const touchStartY = useRef<number | null>(null)

  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < items.length
  const item = isOpen ? items[activeIndex] : null

  const goPrev = () => {
    if (!isOpen) return
    onSelectIndex((activeIndex - 1 + items.length) % items.length)
  }

  const goNext = () => {
    if (!isOpen) return
    onSelectIndex((activeIndex + 1) % items.length)
  }

  useEffect(() => {
    if (!isOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowLeft') onSelectIndex((activeIndex - 1 + items.length) % items.length)
      else if (e.key === 'ArrowRight') onSelectIndex((activeIndex + 1) % items.length)
    }

    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKey)
    }
  }, [isOpen, activeIndex, items.length, onClose, onSelectIndex])

  if (!isOpen || !item) return null

  return (
    <div
      className="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX
        touchStartY.current = e.touches[0].clientY
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null || touchStartY.current === null) return
        const dx = e.changedTouches[0].clientX - touchStartX.current
        const dy = e.changedTouches[0].clientY - touchStartY.current
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          if (dx > 0) goPrev()
          else goNext()
        }
        touchStartX.current = null
        touchStartY.current = null
      }}
    >
      <div className="lightbox-shell">
        <div className="lightbox-topbar">
          <div className="lightbox-counter">
            <span>
              {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
            </span>
            <span className="lightbox-cat-pill">{item.category}</span>
          </div>
          <button
            type="button"
            className="lightbox-close"
            onClick={onClose}
            aria-label="Close media viewer"
          >
            <X size={20} />
          </button>
        </div>

        <div className="lightbox-stage">
          <button
            type="button"
            className="lightbox-arrow lightbox-prev"
            onClick={goPrev}
            aria-label="Previous media item"
          >
            <ChevronLeft size={24} />
          </button>

          <div className="lightbox-media-box">
            {item.type === 'video' ? (
              <video
                key={item.id}
                src={item.src}
                poster={item.poster}
                controls
                autoPlay
                playsInline
                preload="metadata"
                className="lightbox-video"
              />
            ) : (
              <img key={item.id} src={item.src} alt={item.title} className="lightbox-img" />
            )}
          </div>

          <button
            type="button"
            className="lightbox-arrow lightbox-next"
            onClick={goNext}
            aria-label="Next media item"
          >
            <ChevronRight size={24} />
          </button>
        </div>

        <div className="lightbox-footer">
          <div className="lightbox-caption-wrap">
            <h3>
              {item.type === 'video' && <Play size={14} className="inline-video-icon" />}
              {item.title}
            </h3>
            <p>{item.caption}</p>
          </div>
          <div className="lightbox-meta-right">
            <span className="lightbox-location">
              <MapPin size={13} />
              <span>{item.location}</span>
            </span>
            <span className="lightbox-hint">Swipe or use ← → keys</span>
          </div>
        </div>
      </div>
    </div>
  )
}

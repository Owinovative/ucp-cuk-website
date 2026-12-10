import { useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { Outlet, useLocation, useOutletContext } from 'react-router-dom'
import { siteConfig } from '../config/siteConfig'
import { allMediaAssets, getMediaById, type MediaAsset } from '../data/mediaCatalog'
import { Footer } from './Footer'
import { LightboxModal } from './LightboxModal'
import { Navbar } from './Navbar'
import { ScrollToTop } from './ScrollToTop'

export interface LayoutOutletContext {
  openLightbox: (asset: MediaAsset, pool?: MediaAsset[]) => void
  openLightboxById: (assetId: string) => void
}

export function useLightbox() {
  return useOutletContext<LayoutOutletContext>()
}

export function Layout() {
  const { pathname } = useLocation()
  const [lightboxPool, setLightboxPool] = useState<MediaAsset[]>(allMediaAssets)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const openLightbox = (asset: MediaAsset, pool: MediaAsset[] = allMediaAssets) => {
    setLightboxPool(pool)
    const idx = pool.findIndex((item) => item.id === asset.id)
    setLightboxIndex(idx >= 0 ? idx : 0)
  }

  const openLightboxById = (assetId: string) => {
    const asset = getMediaById(assetId)
    if (!asset) return
    openLightbox(asset, allMediaAssets)
  }

  return (
    <div className="app-shell">
      <ScrollToTop />
      {!pathname.startsWith('/admin') && <Navbar />}

      <main className="page-transition" key={pathname}>
        <Outlet context={{ openLightbox, openLightboxById } satisfies LayoutOutletContext} />
      </main>

      {!pathname.startsWith('/admin') && <Footer />}

      {!pathname.startsWith('/admin') && <a
        className="floating-whatsapp"
        href={siteConfig.contact.whatsappDefaultUrl}
        aria-label={`Chat with UCP Secretariat on WhatsApp at ${siteConfig.contact.whatsappLocal}`}
        target="_blank"
        rel="noreferrer"
      >
        <MessageCircle size={20} />
        <span>WhatsApp · {siteConfig.contact.whatsappLocal}</span>
      </a>}

      <LightboxModal
        items={lightboxPool}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onSelectIndex={setLightboxIndex}
      />
    </div>
  )
}

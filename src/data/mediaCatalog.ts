import { siteConfig, type MediaRegistryItem } from '../config/siteConfig'

export type MediaAsset = MediaRegistryItem

export type MediaFilterId =
  | 'all'
  | 'videos'
  | 'mobilization'
  | 'events'
  | 'community'

export const mediaFilters: { id: MediaFilterId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'events', label: 'Events & Leadership' },
  { id: 'mobilization', label: 'Campus Mobilization' },
  { id: 'videos', label: 'Videos & Reels' },
  { id: 'community', label: 'Comrades & Community' },
]

export const allMediaAssets: MediaAsset[] = siteConfig.mediaCatalog

export function filterMediaAssets(filter: MediaFilterId): MediaAsset[] {
  switch (filter) {
    case 'videos':
      return allMediaAssets.filter((m) => m.type === 'video')
    case 'mobilization':
      return allMediaAssets.filter((m) => m.category === 'Campus Mobilization')
    case 'events':
      return allMediaAssets.filter((m) => m.category === 'Events & Leadership')
    case 'community':
      return allMediaAssets.filter((m) => m.category === 'Comrades & Community')
    default:
      return allMediaAssets
  }
}

export function getMediaById(id: string): MediaAsset | undefined {
  return allMediaAssets.find((item) => item.id === id)
}

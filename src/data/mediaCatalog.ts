import { siteConfig, type MediaRegistryItem } from '../config/siteConfig'

export type MediaAsset = MediaRegistryItem

export type MediaFilterId =
  | 'all'
  | 'photos'
  | 'videos'
  | 'mobilization'
  | 'events'

export const mediaFilters: { id: MediaFilterId; label: string }[] = [
  { id: 'all', label: 'All Media' },
  { id: 'photos', label: 'Photos' },
  { id: 'videos', label: 'Videos & Reels' },
  { id: 'mobilization', label: 'Campus Mobilization' },
  { id: 'events', label: 'Events & Leadership' },
]

export const allMediaAssets: MediaAsset[] = siteConfig.mediaCatalog

export function filterMediaAssets(filter: MediaFilterId): MediaAsset[] {
  switch (filter) {
    case 'photos':
      return allMediaAssets.filter((m) => m.type === 'image')
    case 'videos':
      return allMediaAssets.filter((m) => m.type === 'video')
    case 'mobilization':
      return allMediaAssets.filter((m) => m.category === 'Campus Mobilization')
    case 'events':
      return allMediaAssets.filter((m) => m.category === 'Events & Leadership')
    default:
      return allMediaAssets
  }
}

export function getMediaById(id: string): MediaAsset | undefined {
  return allMediaAssets.find((item) => item.id === id)
}

import type { ReactNode } from 'react'
import { MessageCircle } from 'lucide-react'
import { isLiveSocialUrl, siteConfig, type SocialKey } from '../config/siteConfig'

export interface SocialMeta {
  key: SocialKey
  label: string
  shortCta: string
  description: string
  badge?: string
  icon: ReactNode
}

export const socialList: SocialMeta[] = [
  {
    key: 'tiktok',
    label: 'TikTok',
    shortCta: 'Watch UCP on TikTok',
    description: 'Campus reels, rally moments & live updates',
    badge: 'Live Official',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M19.6 7.2a6.7 6.7 0 0 1-4.1-1.4v8.7a6.1 6.1 0 1 1-5.3-6.1v3.4a2.7 2.7 0 1 0 1.9 2.6V2.5h3.4c.2 2.4 1.8 4.2 4.1 4.7z" />
      </svg>
    ),
  },
  {
    key: 'whatsappContact',
    label: 'WhatsApp Desk',
    shortCta: siteConfig.contact.whatsappLocal,
    description: `Direct Secretariat line · ${siteConfig.contact.whatsappIntl}`,
    badge: 'Live Line',
    icon: <MessageCircle size={18} strokeWidth={2} />,
  },
  {
    key: 'whatsappChannel',
    label: 'WhatsApp Channel',
    shortCta: 'Broadcast Channel',
    description: 'Official announcements & campus memos',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.5 3.5A11.8 11.8 0 0 0 2 17.7L.5 23.5l6-1.6A11.8 11.8 0 0 0 20.5 3.5Zm-8.4 17.1a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.6 1 1-3.5-.3-.4a9.8 9.8 0 1 1 8.3 4.5Zm5.4-7.3c-.3-.2-1.7-.9-2-.9s-.5-.2-.7.2-.8.9-1 1.1-.3.2-.7.1a8 8 0 0 1-2.4-1.5 9 9 0 0 1-1.6-2c-.2-.3 0-.5.1-.6l.5-.6.2-.5-.1-.5-.9-2c-.2-.5-.5-.4-.7-.4h-.6c-.2 0-.5.1-.8.4s-1 1-1 2.4 1.1 2.8 1.3 3 .2.4 2.2 3.3c1.4 2 3.3 2.8 3.9 3.1.6.2 1.1.2 1.6.1.5-.1 1.7-.7 1.9-1.4.3-.7.3-1.3.2-1.4 0-.1-.2-.2-.5-.4Z" />
      </svg>
    ),
  },
  {
    key: 'facebook',
    label: 'Facebook',
    shortCta: 'Official Page',
    description: 'Community posts, photo albums & events',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M13.4 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.5 1.6-1.5h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.2v3.2H10V21z" />
      </svg>
    ),
  },
  {
    key: 'instagram',
    label: 'Instagram',
    shortCta: 'Visual Stories',
    description: 'Highlights, leadership reels & campus life',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7.5 2.8h9A4.7 4.7 0 0 1 21.2 7.5v9a4.7 4.7 0 0 1-4.7 4.7h-9a4.7 4.7 0 0 1-4.7-4.7v-9a4.7 4.7 0 0 1 4.7-4.7Zm0 2A2.7 2.7 0 0 0 4.8 7.5v9a2.7 2.7 0 0 0 2.7 2.7h9a2.7 2.7 0 0 0 2.7-2.7v-9a2.7 2.7 0 0 0-2.7-2.7h-9ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.2-3a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z" />
      </svg>
    ),
  },
]

export function SocialIconLink({
  item,
  className = '',
  onPlaceholderClick,
}: {
  item: SocialMeta
  className?: string
  onPlaceholderClick?: (label: string) => void
}) {
  const url = siteConfig.social[item.key]
  const live = isLiveSocialUrl(url)

  if (!live) {
    return (
      <button
        type="button"
        className={`${className} is-placeholder-link`.trim()}
        aria-label={`${item.label} — Official link activating soon`}
        title={`${item.label} — Official link activating soon`}
        onClick={() => onPlaceholderClick?.(item.label)}
      >
        {item.icon}
      </button>
    )
  }

  return (
    <a
      className={className}
      href={url}
      target="_blank"
      rel="noreferrer"
      aria-label={`${item.label} (opens in new tab)`}
      title={item.label}
    >
      {item.icon}
    </a>
  )
}

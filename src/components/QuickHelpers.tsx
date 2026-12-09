import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export function PageTransitionButton({
  to,
  className,
  icon,
  label,
}: {
  to: string
  className: string
  icon?: ReactNode
  label: string
}) {
  return (
    <Link className={className} to={to}>
      {icon}
      <span>{label}</span>
      <ArrowRight size={16} />
    </Link>
  )
}

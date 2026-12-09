import { useEffect, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { ContributePortal, type ContributeTab } from '../components/ContributePortal'
import { PageBanner } from '../components/PageBanner'
import type { ContributionPathwayId } from '../config/siteConfig'

const validPathways: ContributionPathwayId[] = [
  'aspirant',
  'member',
  'mobilizer',
  'media',
  'agent',
]

export function ContributePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const paramPathway = searchParams.get('pathway') as ContributionPathwayId | null
  const paramTab = searchParams.get('tab') as ContributeTab | null

  const [selectedPathway, setSelectedPathway] = useState<ContributionPathwayId>(() =>
    paramPathway && validPathways.includes(paramPathway) ? paramPathway : 'aspirant'
  )
  const [activeTab, setActiveTab] = useState<ContributeTab>(() => {
    if (paramTab === 'volunteer' || paramTab === 'voice' || paramTab === 'aspirant') {
      return paramTab
    }
    if (paramPathway && paramPathway !== 'aspirant') return 'volunteer'
    return 'aspirant'
  })

  useEffect(() => {
    if (paramPathway && validPathways.includes(paramPathway)) {
      setSelectedPathway(paramPathway)
      if (!paramTab) {
        setActiveTab(paramPathway === 'aspirant' ? 'aspirant' : 'volunteer')
      }
    }
    if (paramTab === 'volunteer' || paramTab === 'voice' || paramTab === 'aspirant') {
      setActiveTab(paramTab)
    }
  }, [paramPathway, paramTab])

  const handleSelectPathway = (pathway: ContributionPathwayId) => {
    setSelectedPathway(pathway)
    const nextTab: ContributeTab = pathway === 'aspirant' ? 'aspirant' : 'volunteer'
    setActiveTab(nextTab)
    setSearchParams({ pathway, tab: nextTab }, { replace: true })
  }

  const handleTabChange = (tab: ContributeTab) => {
    setActiveTab(tab)
    setSearchParams({ pathway: selectedPathway, tab }, { replace: true })
  }

  return (
    <>
      <PageBanner
        crumb="Contribute & Vetting"
        eyebrow="ASPIRANTS, MEMBERS & COMRADES’ VOICE"
        title={
          <>
            Step up. Serve comrades.{' '}
            <em className="editorial-serif">Lead with UCP.</em>
          </>
        }
        subtitle="Apply to contest under the UCP ticket with official vetting conducted by UCP Party Leadership, join campus mobilization & media teams, or share anonymous student issues."
        actions={
          <div className="banner-assurance-box">
            <ShieldCheck size={18} />
            <div>
              <strong>Official Party Vetting Open</strong>
              <small>Reference tracking &amp; direct WhatsApp handoff</small>
            </div>
          </div>
        }
      />

      <ContributePortal
        selectedPathway={selectedPathway}
        onSelectPathway={handleSelectPathway}
        activeTab={activeTab}
        onTabChange={handleTabChange}
      />
    </>
  )
}

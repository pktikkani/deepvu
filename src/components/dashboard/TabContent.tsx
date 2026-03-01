'use client'

import type { DashboardTab } from '@/lib/types'
import { CampaignOverview } from './CampaignOverview'
import { ReachFrequency } from './ReachFrequency'
import { DeviceType } from './DeviceType'
import { GeoTrends } from './GeoTrends'
import { Creative } from './Creative'
import { Placements } from './Placements'

const TAB_COMPONENTS: Record<string, React.ComponentType<{ tab: DashboardTab }>> = {
  campaign_overview: CampaignOverview,
  reach_frequency: ReachFrequency,
  device_type: DeviceType,
  geo_trends: GeoTrends,
  creative: Creative,
  placements: Placements,
}

interface TabContentProps {
  tab: DashboardTab
}

export function TabContent({ tab }: TabContentProps) {
  const Component = TAB_COMPONENTS[tab.key]
  if (!Component) {
    return <div className="text-mauve-500">Unknown tab: {tab.key}</div>
  }
  return <Component tab={tab} />
}

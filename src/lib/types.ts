// Dashboard config types matching backend schemas

export interface TableColumn {
  key: string
  label: string
  sortable: boolean
}

export interface TableSchema {
  key: string
  label: string
  columns: TableColumn[]
  layout: string | null
}

export interface ChartConfig {
  key: string
  label: string
  type: string
}

export interface FilterConfig {
  key: string
  label: string
  type: string
  layout: string | null
}

export interface SubTab {
  key: string
  label: string
  charts: ChartConfig[]
  tables: TableSchema[]
}

export interface DashboardTab {
  key: string
  label: string
  order: number
  sub_tabs: SubTab[]
  filters: FilterConfig[]
  charts: ChartConfig[]
  tables: TableSchema[]
}

export interface DashboardConfigResponse {
  dashboard_type: 'comprehensive' | 'limited'
  tabs: DashboardTab[]
}

export interface QueryRequest {
  sql: string
  params: Record<string, string>
}

export interface QueryResponse {
  data: Record<string, unknown>[]
  row_count: number
  cached: boolean
}

export interface TokenResponse {
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
}

export interface WhitelabelResponse {
  logo_url: string | null
  primary_color: string
  secondary_color: string
  custom_css: string | null
  tenant_id: string | null
}

// Type guards
export function isDashboardConfigResponse(obj: unknown): obj is DashboardConfigResponse {
  if (typeof obj !== 'object' || obj === null) return false
  const o = obj as Record<string, unknown>
  return (
    (o.dashboard_type === 'comprehensive' || o.dashboard_type === 'limited') &&
    Array.isArray(o.tabs)
  )
}

export function isQueryResponse(obj: unknown): obj is QueryResponse {
  if (typeof obj !== 'object' || obj === null) return false
  const o = obj as Record<string, unknown>
  return Array.isArray(o.data) && typeof o.row_count === 'number'
}

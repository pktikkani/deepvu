import { describe, it, expect } from 'vitest'
import { isDashboardConfigResponse, isQueryResponse } from '@/lib/types'

describe('isDashboardConfigResponse', () => {
  it('returns true for valid comprehensive config', () => {
    expect(
      isDashboardConfigResponse({
        dashboard_type: 'comprehensive',
        tabs: [{ key: 'campaign_overview', label: 'Campaign Overview', order: 1, sub_tabs: [], filters: [], charts: [], tables: [] }],
      }),
    ).toBe(true)
  })

  it('returns true for valid limited config', () => {
    expect(isDashboardConfigResponse({ dashboard_type: 'limited', tabs: [] })).toBe(true)
  })

  it('returns false for invalid dashboard_type', () => {
    expect(isDashboardConfigResponse({ dashboard_type: 'unknown', tabs: [] })).toBe(false)
  })

  it('returns false for missing tabs', () => {
    expect(isDashboardConfigResponse({ dashboard_type: 'comprehensive' })).toBe(false)
  })

  it('returns false for null', () => {
    expect(isDashboardConfigResponse(null)).toBe(false)
  })

  it('returns false for non-object', () => {
    expect(isDashboardConfigResponse('string')).toBe(false)
  })
})

describe('isQueryResponse', () => {
  it('returns true for valid query response', () => {
    expect(isQueryResponse({ data: [{ id: 1 }], row_count: 1, cached: false })).toBe(true)
  })

  it('returns true for empty data', () => {
    expect(isQueryResponse({ data: [], row_count: 0, cached: false })).toBe(true)
  })

  it('returns false for missing data', () => {
    expect(isQueryResponse({ row_count: 0, cached: false })).toBe(false)
  })

  it('returns false for non-array data', () => {
    expect(isQueryResponse({ data: 'not-array', row_count: 0 })).toBe(false)
  })

  it('returns false for missing row_count', () => {
    expect(isQueryResponse({ data: [] })).toBe(false)
  })
})

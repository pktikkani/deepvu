'use client'

import { clsx } from 'clsx/lite'
import type { FilterConfig } from '@/lib/types'

interface FilterBarProps {
  filters: FilterConfig[]
  values: Record<string, string>
  onChange: (key: string, value: string) => void
  options?: Record<string, string[]>
  className?: string
}

export function FilterBar({ filters, values, onChange, options = {}, className }: FilterBarProps) {
  const isInline = filters.some((f) => f.layout === 'inline')

  return (
    <div
      className={clsx(
        'flex gap-4',
        isInline ? 'flex-row flex-wrap items-end' : 'flex-col',
        className,
      )}
    >
      {filters.map((filter) => (
        <div key={filter.key} className="flex flex-col gap-1">
          <label htmlFor={`filter-${filter.key}`} className="text-sm font-medium text-mauve-700">
            {filter.label}
          </label>
          <select
            id={`filter-${filter.key}`}
            aria-label={filter.label}
            value={values[filter.key] || ''}
            onChange={(e) => onChange(filter.key, e.target.value)}
            className="rounded-lg border border-mauve-300 bg-white px-3 py-2 text-sm text-mauve-950 focus:border-mauve-500 focus:outline-none focus:ring-1 focus:ring-mauve-500"
          >
            <option value="">All</option>
            {(options[filter.key] || []).map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      ))}
    </div>
  )
}

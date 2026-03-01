'use client'

import { useState, useMemo } from 'react'
import { clsx } from 'clsx/lite'
import type { TableColumn } from '@/lib/types'

interface SortableTableProps {
  columns: TableColumn[]
  data: Record<string, unknown>[]
  className?: string
}

type SortDir = 'asc' | 'desc'

export function SortableTable({ columns, data, className }: SortableTableProps) {
  const [sortKey, setSortKey] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<SortDir>('asc')

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  const sortedData = useMemo(() => {
    if (!sortKey) return data
    return [...data].sort((a, b) => {
      const aVal = a[sortKey]
      const bVal = b[sortKey]
      if (aVal == null && bVal == null) return 0
      if (aVal == null) return 1
      if (bVal == null) return -1

      let cmp: number
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        cmp = aVal - bVal
      } else {
        cmp = String(aVal).localeCompare(String(bVal))
      }
      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [data, sortKey, sortDir])

  return (
    <div className={clsx('overflow-x-auto rounded-lg border border-mauve-200', className)}>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-mauve-200 bg-mauve-50">
            {columns.map((col) => (
              <th
                key={col.key}
                className={clsx(
                  'px-4 py-3 text-left font-medium text-mauve-700',
                  col.sortable && 'cursor-pointer select-none hover:text-mauve-950',
                )}
                onClick={() => col.sortable && handleSort(col.key)}
              >
                <span className="inline-flex items-center gap-1">
                  {col.label}
                  {sortKey === col.key && (
                    <span className="text-mauve-500">{sortDir === 'asc' ? '↑' : '↓'}</span>
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sortedData.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-mauve-500">
                No data available
              </td>
            </tr>
          ) : (
            sortedData.map((row, i) => (
              <tr key={i} className="border-b border-mauve-100 hover:bg-mauve-50/50">
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3 text-mauve-700">
                    {row[col.key] != null ? String(row[col.key]) : ''}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

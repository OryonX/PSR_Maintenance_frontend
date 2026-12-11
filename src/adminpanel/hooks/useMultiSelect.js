import { useState, useCallback, useMemo } from 'react'

/**
 * Selection state for multi-select tables.
 * Works with the current page of rows — "select all" toggles only visible rows.
 */
export function useMultiSelect(rows, rowKey = 'id') {
  const [selected, setSelected] = useState(new Set())

  const toggle = useCallback((id) => {
    setSelected((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }, [])

  const toggleAll = useCallback(() => {
    if (!rows?.length) return
    setSelected((prev) => {
      const ids = rows.map((r) => r[rowKey])
      const allSelected = ids.every((id) => prev.has(id))
      if (allSelected) {
        const next = new Set(prev)
        ids.forEach((id) => next.delete(id))
        return next
      }
      return new Set([...prev, ...ids])
    })
  }, [rows, rowKey])

  const clear = useCallback(() => setSelected(new Set()), [])

  const allSelected = useMemo(
    () => rows?.length > 0 && rows.every((r) => selected.has(r[rowKey])),
    [rows, selected, rowKey]
  )

  const someSelected = useMemo(
    () => rows?.some((r) => selected.has(r[rowKey])) && !allSelected,
    [rows, selected, rowKey, allSelected]
  )

  return { selected, toggle, toggleAll, clear, allSelected, someSelected, count: selected.size }
}

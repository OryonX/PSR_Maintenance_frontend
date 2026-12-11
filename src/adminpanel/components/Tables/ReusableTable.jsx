import React from 'react'
import Spinner from '../../../ui/Spinner.jsx'
import EmptyState from '../../../ui/EmptyState.jsx'

const HIDE_CLASSES = {
  sm: 'hidden sm:table-cell',
  md: 'hidden md:table-cell',
  lg: 'hidden lg:table-cell'
}

// columns: [{ key, label, hideBelow?: 'sm'|'md'|'lg', render?: (row) => node }]
// selection (optional): { selected: Set, toggle, toggleAll, allSelected, someSelected }
function ReusableTable({ columns, rows, loading, emptyMessage, onRowClick, rowKey = 'id', selection }) {
  if (loading) return <Spinner />
  if (!rows || rows.length === 0) return <EmptyState message={emptyMessage} />

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100">
            {selection && (
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  checked={selection.allSelected}
                  ref={(el) => { if (el) el.indeterminate = selection.someSelected }}
                  onChange={selection.toggleAll}
                  className="rounded border-gray-300 text-navy-900 focus:ring-navy-900/30 cursor-pointer"
                />
              </th>
            )}
            {columns.map((col) => (
              <th
                key={col.key}
                className={`text-left font-semibold text-xs uppercase tracking-wide text-gray-400 px-4 py-3 ${col.hideBelow ? HIDE_CLASSES[col.hideBelow] : ''}`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {rows.map((row) => (
            <tr
              key={row[rowKey]}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={`${onRowClick ? 'cursor-pointer hover:bg-surface-light transition-colors' : ''} ${selection?.selected.has(row[rowKey]) ? 'bg-navy-900/5' : ''}`}
            >
              {selection && (
                <td className="w-10 px-4 py-3.5">
                  <input
                    type="checkbox"
                    checked={selection.selected.has(row[rowKey])}
                    onChange={() => selection.toggle(row[rowKey])}
                    onClick={(e) => e.stopPropagation()}
                    className="rounded border-gray-300 text-navy-900 focus:ring-navy-900/30 cursor-pointer"
                  />
                </td>
              )}
              {columns.map((col) => (
                <td key={col.key} className={`px-4 py-3.5 text-navy-900 ${col.hideBelow ? HIDE_CLASSES[col.hideBelow] : ''}`}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default ReusableTable

import React from 'react'
import { RefreshCw } from 'lucide-react'

/**
 * Drop-in "refresh now" button for dashboard/list pages.
 * Spins while a manual refresh is in flight; pairs with useAutoRefresh().
 */
export default function RefreshButton({ onClick, refreshing, label = 'Refresh' }) {
  return (
    <button
      onClick={onClick}
      disabled={refreshing}
      title="Refresh data now"
      className="panel px-4 py-2 text-sm text-text-secondary flex items-center gap-2 disabled:opacity-60"
    >
      <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
      {refreshing ? 'Refreshing…' : label}
    </button>
  )
}

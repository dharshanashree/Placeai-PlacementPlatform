import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Runs `fetchFn` immediately, then again every `intervalMs` (default 15s),
 * so dashboards/lists stay live without the user hitting browser refresh.
 * Also exposes a manual `refresh()` you can wire to a button/keypress for
 * an instant on-demand update (e.g. right after an approve/reject/issue action).
 *
 * Usage:
 *   const { loading, refreshing, refresh } = useAutoRefresh(loadAll, [])
 */
export default function useAutoRefresh(fetchFn, deps = [], intervalMs = 15000) {
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const fetchRef = useRef(fetchFn)
  fetchRef.current = fetchFn

  const run = useCallback(async (isManual) => {
    if (isManual) setRefreshing(true)
    try {
      await fetchRef.current()
    } finally {
      if (isManual) setRefreshing(false)
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    run(false)
    const id = setInterval(() => run(false), intervalMs)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  const refresh = useCallback(() => run(true), [run])

  return { loading, refreshing, refresh }
}

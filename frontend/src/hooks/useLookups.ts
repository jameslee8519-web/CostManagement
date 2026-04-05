import { useEffect, useState } from 'react'

import { apiGet } from '@/lib/api'
import type { Lookups } from '@/types/domain'

export function useLookups() {
  const [data, setData] = useState<Lookups | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    setLoading(true)
    void apiGet<Lookups>('/api/lookups')
      .then((d) => {
        if (alive) {
          setData(d)
          setError(null)
        }
      })
      .catch((e: unknown) => {
        if (alive) setError(e instanceof Error ? e.message : 'エラー')
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])

  return { data, loading, error }
}

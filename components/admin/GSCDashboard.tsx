'use client'

import { useEffect, useState } from 'react'
import { GSCWidget } from './GSCWidget'

interface GSCData {
  dateRangeStart: string
  dateRangeEnd: string
  impressions: number
  clicks: number
  ctr: number
  avgPosition: number
  topPages: any[]
  topQueries: any[]
  cached: boolean
}

export default function GSCDashboard() {
  const [connected, setConnected] = useState(false)
  const [data, setData] = useState<GSCData | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // Check connection status and fetch data
    fetch('/api/admin/gsc/analytics')
      .then(res => res.json())
      .then(result => {
        if (result.error === 'GSC not connected') {
          setConnected(false)
        } else {
          setConnected(true)
          setData(result)
        }
      })
      .catch(() => {
        setConnected(false)
      })
  }, [])

  const handleConnect = () => {
    window.location.href = '/api/admin/gsc/auth'
  }

  const handleRefresh = () => {
    setLoading(true)
    fetch('/api/admin/gsc/analytics?force=true')
      .then(res => res.json())
      .then(result => {
        setData(result)
        setLoading(false)
      })
      .catch(() => {
        setLoading(false)
      })
  }

  return (
    <GSCWidget
      data={data}
      connected={connected}
      onConnect={handleConnect}
      onRefresh={handleRefresh}
      loading={loading}
    />
  )
}

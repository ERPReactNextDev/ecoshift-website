'use client'

import { useEffect, useState } from 'react'
import { GSCWidget } from './GSCWidget'

interface GSCData {
  dateRangeStart: string
  dateRangeEnd: string
  impressions: number | undefined
  clicks: number | undefined
  ctr: number | undefined
  avgPosition: number | undefined
  topPages: any[] | undefined
  topQueries: any[] | undefined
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
    // Fetch the auth URL and redirect
    fetch('/api/admin/gsc/auth')
      .then(res => res.json())
      .then(data => {
        if (data.url) {
          window.location.href = data.url
        } else {
          console.error('Failed to get auth URL:', data.error)
        }
      })
      .catch(err => {
        console.error('Failed to connect GSC:', err)
      })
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

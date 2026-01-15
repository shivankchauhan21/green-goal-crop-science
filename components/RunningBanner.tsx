'use client'

import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { settingsApi } from '@/lib/api/settings'

export default function RunningBanner() {
  const [bannerText, setBannerText] = useState('')
  const [isVisible, setIsVisible] = useState(false)
  const [isClosed, setIsClosed] = useState(false)

  useEffect(() => {
    fetchBanner()
  }, [])

  const fetchBanner = async () => {
    try {
      const result = await settingsApi.getSettings({ category: 'homepage_banner', activeOnly: true })
      
      if (result.success && result.data?.settings && result.data.settings.length > 0) {
        const banner = result.data.settings[0]
        if (banner.is_active && banner.value?.text) {
          setBannerText(banner.value.text)
          setIsVisible(true)
        }
      }
    } catch (err) {
      console.error('Failed to fetch banner:', err)
    }
  }

  const handleClose = () => {
    setIsClosed(true)
    setIsVisible(false)
  }

  if (!isVisible || isClosed || !bannerText) {
    return null
  }

  return (
    <div className="bg-primary-600 text-white py-2 px-4 relative overflow-hidden">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex-1 overflow-hidden">
          <div className="animate-marquee whitespace-nowrap">
            <span className="text-sm font-medium">{bannerText}</span>
          </div>
        </div>
        <button
          onClick={handleClose}
          className="ml-4 p-1 hover:bg-primary-700 rounded-full transition-colors flex-shrink-0"
          aria-label="Close banner"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

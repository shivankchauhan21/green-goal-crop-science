'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAppSelector } from '@/lib/store/hooks'

export default function DashboardPage() {
  const router = useRouter()
  const { isAuthenticated, userRole } = useAppSelector(state => state.auth)

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth')
      return
    }

    switch (userRole) {
      case 'superadmin':
        router.push('/dashboard/superadmin')
        break
      case 'admin':
        router.push('/dashboard/admin')
        break
      case 'user':
        router.push('/dashboard/user')
        break
      default:
        router.push('/auth')
    }
  }, [router, isAuthenticated, userRole])

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading dashboard...</p>
      </div>
    </div>
  )
}
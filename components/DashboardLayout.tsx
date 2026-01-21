'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { LogOut, Menu, X, ShoppingCart, User } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks'
import { logout } from '@/lib/store/slices/authSlice'
import { clearCart } from '@/lib/store/slices/cartSlice'

interface DashboardLayoutProps {
  children: React.ReactNode
  title: string
  showCart?: boolean
  cartCount?: number
  onCartClick?: () => void
  showProfile?: boolean
  onProfileClick?: () => void
}

export function DashboardLayout({ 
  children, 
  title, 
  showCart = false, 
  cartCount = 0, 
  onCartClick,
  showProfile = false,
  onProfileClick
}: DashboardLayoutProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const router = useRouter()
  const dispatch = useAppDispatch()
  const { isAuthenticated, userRole } = useAppSelector(state => state.auth)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth')
    }
  }, [isAuthenticated, router])

  const handleLogout = () => {
    dispatch(clearCart())
    dispatch(logout())
    router.push('/auth')
  }

  const getRoleDisplay = () => {
    if (!mounted) return ''
    switch (userRole) {
      case 'superadmin': return 'Super Admin'
      case 'admin': return 'Sales Admin'
      case 'user': return 'Shop Owner'
      default: return ''
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 hover:bg-gray-100 rounded-lg"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
                <p className="text-sm text-gray-600">{getRoleDisplay()}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              {showCart && (
                <button
                  onClick={onCartClick}
                  className="relative p-2 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-primary-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </button>
              )}
              
              {showProfile && (
                <button
                  onClick={onProfileClick}
                  className="p-2 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg"
                >
                  <User className="w-5 h-5" />
                </button>
              )}
              
              <button
                onClick={handleLogout}
                className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setIsMobileMenuOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-64 bg-white shadow-xl">
            <div className="p-4">
              <h2 className="font-semibold text-gray-900">Green Goal Crop Science</h2>
              <p className="text-sm text-gray-600">{getRoleDisplay()}</p>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="p-4">
        {children}
      </main>
    </div>
  )
}
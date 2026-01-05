'use client'

import { useState } from 'react'
import { Search, ShoppingCart as CartIcon, User, ChevronDown, LogOut, Package, Heart, Menu, X, Globe } from 'lucide-react'
import { useTranslation } from '@/lib/translations'

interface EcomHeaderProps {
  cartCount: number
  onCartClick: () => void
  onProfileClick: () => void
  onOrdersClick: () => void
  onLogout: () => void
  searchTerm: string
  onSearchChange: (term: string) => void
  isAuthenticated?: boolean
}

export function EcomHeader({ 
  cartCount, 
  onCartClick, 
  onProfileClick, 
  onOrdersClick, 
  onLogout,
  searchTerm,
  onSearchChange,
  isAuthenticated = false
}: EcomHeaderProps) {
  const { t, language, setLanguage } = useTranslation()
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [showMobileSearch, setShowMobileSearch] = useState(false)

  const labels = {
    greenGoal: t.header.greenGoal,
    searchPlaceholder: t.header.searchPlaceholder,
    searchProducts: t.header.searchProducts,
    profile: t.common.profile,
    myProfile: t.header.myProfile,
    orders: t.header.orders,
    wishlist: t.header.wishlist,
    logout: t.common.logout,
    login: t.auth.login
  }

  return (
    <header className="bg-white shadow-sm border-b sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <h1 className="text-lg md:text-xl font-bold text-primary-600">{labels.greenGoal}</h1>
          </div>

          {/* Desktop Search Bar */}
          <div className="hidden md:flex flex-1 max-w-2xl mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder={labels.searchPlaceholder}
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center space-x-2">
            {/* Language Toggle */}
            <button
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="p-2 text-gray-700 hover:text-primary-600 hover:bg-primary-50 rounded-lg flex items-center space-x-1"
            >
              <Globe className="w-4 h-4" />
              <span className="text-sm font-medium">{language === 'en' ? 'हिं' : 'EN'}</span>
            </button>

            {/* Mobile Search Toggle */}
            <button
              onClick={() => setShowMobileSearch(!showMobileSearch)}
              className="md:hidden p-2 text-gray-700 hover:text-primary-600 hover:bg-primary-50 rounded-lg"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center space-x-1 p-2 text-gray-700 hover:text-primary-600 hover:bg-primary-50 rounded-lg"
              >
                <User className="w-5 h-5" />
                <span className="hidden sm:block text-sm">{labels.profile}</span>
                <ChevronDown className="w-3 h-3" />
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border py-2 z-50">
                  {isAuthenticated ? (
                    <>
                      <button
                        onClick={() => {
                          onProfileClick()
                          setShowProfileMenu(false)
                        }}
                        className="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center space-x-2"
                      >
                        <User className="w-4 h-4" />
                        <span>{labels.myProfile}</span>
                      </button>
                      <button
                        onClick={() => {
                          onOrdersClick()
                          setShowProfileMenu(false)
                        }}
                        className="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center space-x-2"
                      >
                        <Package className="w-4 h-4" />
                        <span>{labels.orders}</span>
                      </button>
                      <button
                        onClick={() => {
                          setShowProfileMenu(false)
                        }}
                        className="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center space-x-2"
                      >
                        <Heart className="w-4 h-4" />
                        <span>{labels.wishlist}</span>
                      </button>
                      <hr className="my-2" />
                      <button
                        onClick={() => {
                          onLogout()
                          setShowProfileMenu(false)
                        }}
                        className="w-full px-4 py-2 text-left text-red-600 hover:bg-red-50 flex items-center space-x-2"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>{labels.logout}</span>
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => {
                        onProfileClick()
                        setShowProfileMenu(false)
                      }}
                      className="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center space-x-2"
                    >
                      <User className="w-4 h-4" />
                      <span>{labels.login}</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Cart */}
            <button
              onClick={onCartClick}
              className="relative p-2 text-gray-700 hover:text-primary-600 hover:bg-primary-50 rounded-lg"
            >
              <CartIcon className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        {showMobileSearch && (
          <div className="md:hidden mt-3 pb-2">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder={labels.searchProducts}
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                autoFocus
              />
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
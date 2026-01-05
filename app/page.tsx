'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { EcomHeader } from '@/components/EcomHeader'
import { EcomProductGrid } from '@/components/EcomProductGrid'
import { ProductCarousel } from '@/components/ProductCarousel'
import { ShoppingCart } from '@/components/ShoppingCart'
import { LoginModal } from '@/components/LoginModal'
import { OrderSuccess } from '@/components/OrderSuccess'
import { products, CartItem } from '@/lib/data'
import { useTranslation } from '@/lib/translations'

export default function HomePage() {
  const { t } = useTranslation()
  const router = useRouter()
  
  const [cart, setCart] = useState<CartItem[]>([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false)
  const [showOrderSuccess, setShowOrderSuccess] = useState(false)
  const [lastOrderId, setLastOrderId] = useState<string>('')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  const labels = {
    featuredProducts: t.common.featuredProducts,
    allProducts: t.common.allProducts,
    searchPlaceholder: t.common.searchPlaceholder,
    categories: t.common.categories,
    all: t.common.all
  }

  // Check authentication status
  const checkAuth = () => {
    const userRole = localStorage.getItem('userRole')
    const userPhone = localStorage.getItem('userPhone')
    return !!(userRole && userPhone)
  }

  const handleAddToCart = (productId: string) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === productId)
      if (existing) {
        return prev.map(item => 
          item.productId === productId 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }
      return [...prev, { productId, quantity: 1 }]
    })
  }

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart(prev => prev.filter(item => item.productId !== productId))
    } else {
      setCart(prev => prev.map(item => 
        item.productId === productId 
          ? { ...item, quantity }
          : item
      ))
    }
  }

  const handlePlaceOrder = () => {
    // Check if user is authenticated before placing order
    if (!checkAuth()) {
      setIsLoginModalOpen(true)
      return
    }

    const orderId = `ORD${Date.now().toString().slice(-6)}`
    setLastOrderId(orderId)
    setCart([])
    setIsCartOpen(false)
    setShowOrderSuccess(true)
  }

  const handleLoginSuccess = () => {
    setIsAuthenticated(true)
    setIsLoginModalOpen(false)
    // Proceed with order after login
    handlePlaceOrder()
  }

  const handleLogout = () => {
    localStorage.removeItem('userRole')
    localStorage.removeItem('userPhone')
    setIsAuthenticated(false)
  }

  const handleProfileClick = () => {
    if (!checkAuth()) {
      setIsLoginModalOpen(true)
      return
    }
    // Navigate to profile or show profile modal
  }

  const handleOrdersClick = () => {
    if (!checkAuth()) {
      setIsLoginModalOpen(true)
      return
    }
    // Navigate to orders page
  }

  // Filter products based on search and category
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const categories = ['all', ...Array.from(new Set(products.map(p => p.category)))]

  return (
    <div className="min-h-screen bg-gray-50">
      <EcomHeader
        cartCount={cartCount}
        onCartClick={() => setIsCartOpen(true)}
        onProfileClick={handleProfileClick}
        onOrdersClick={handleOrdersClick}
        onLogout={handleLogout}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        isAuthenticated={checkAuth()}
      />

      <main className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
        {/* Featured Products Carousel */}
        <section className="mb-8">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">{labels.featuredProducts}</h2>
          <ProductCarousel products={products.slice(0, 6)} />
        </section>

        {/* Category Filter */}
        <section className="mb-6">
          <div className="flex flex-wrap gap-2">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedCategory === category
                    ? 'bg-primary-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                {category === 'all' ? labels.all : category}
              </button>
            ))}
          </div>
        </section>

        {/* All Products */}
        <section>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">{labels.allProducts}</h2>
          <EcomProductGrid
            products={filteredProducts}
            cart={cart}
            onAddToCart={handleAddToCart}
            onUpdateQuantity={handleUpdateQuantity}
          />
        </section>
      </main>

      <ShoppingCart
        cart={cart}
        products={products}
        onUpdateQuantity={handleUpdateQuantity}
        onPlaceOrder={handlePlaceOrder}
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
      />

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      <OrderSuccess
        isOpen={showOrderSuccess}
        onClose={() => setShowOrderSuccess(false)}
        orderId={lastOrderId}
      />
    </div>
  )
}
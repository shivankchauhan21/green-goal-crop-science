'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { EcomHeader } from '@/components/EcomHeader'
import { EcomProductGrid } from '@/components/EcomProductGrid'
import { ProductCarousel } from '@/components/ProductCarousel'
import { ShoppingCart } from '@/components/ShoppingCart'
import { LoginModal } from '@/components/LoginModal'
import { OrderSuccess } from '@/components/OrderSuccess'
import { UserProfile } from '@/components/UserProfile'
import { OrderDrawer } from '@/components/OrderDrawer'
import { Footer } from '@/components/Footer'
import { products, Order } from '@/lib/data'
import { useTranslation } from '@/lib/translations'
import { useAppSelector, useAppDispatch } from '@/lib/store/hooks'
import { logout } from '@/lib/store/slices/authSlice'
import { addToCart, updateQuantity } from '@/lib/store/slices/cartSlice'
import { 
  setCartOpen, 
  setLoginModalOpen, 
  setProfileOpen, 
  setOrderDrawerOpen, 
  setShowOrderSuccess,
  setSearchTerm,
  setSelectedCategory
} from '@/lib/store/slices/uiSlice'
import { useState } from 'react'

export default function HomePage() {
  const { t } = useTranslation()
  const router = useRouter()
  const dispatch = useAppDispatch()
  
  const { isAuthenticated } = useAppSelector(state => state.auth)
  const { items: cart } = useAppSelector(state => state.cart)
  const { 
    isCartOpen, 
    isLoginModalOpen, 
    isProfileOpen, 
    isOrderDrawerOpen, 
    showOrderSuccess, 
    lastOrderId,
    searchTerm,
    selectedCategory
  } = useAppSelector(state => state.ui)
  
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  const labels = {
    featuredProducts: t.common.featuredProducts,
    allProducts: t.common.allProducts,
    searchPlaceholder: t.common.searchPlaceholder,
    categories: t.common.categories,
    all: t.common.all
  }

  const handleAddToCart = (productId: string) => {
    dispatch(addToCart(productId))
  }

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    dispatch(updateQuantity({ productId, quantity }))
  }

  const handlePlaceOrder = () => {
    if (!isAuthenticated) {
      dispatch(setLoginModalOpen(true))
      return
    }

    const orderId = `ORD${Date.now().toString().slice(-6)}`
    dispatch(setShowOrderSuccess({ show: true, orderId }))
    dispatch(setCartOpen(false))
  }

  const handleLoginSuccess = (userRole: string) => {
    dispatch(setLoginModalOpen(false))
    
    switch(userRole) {
      case 'superadmin':
        router.push('/dashboard/superadmin')
        break
      case 'admin':
        router.push('/dashboard/admin')
        break
      case 'user':
      default:
        break
    }
  }

  const handleLogout = () => {
    dispatch(logout())
  }

  const handleProfileClick = () => {
    if (!isAuthenticated) {
      dispatch(setLoginModalOpen(true))
      return
    }
    dispatch(setProfileOpen(true))
  }

  const handleOrdersClick = () => {
    if (!isAuthenticated) {
      dispatch(setLoginModalOpen(true))
      return
    }
    dispatch(setProfileOpen(true))
  }

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order)
    dispatch(setOrderDrawerOpen(true))
    dispatch(setProfileOpen(false))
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
        onCartClick={() => dispatch(setCartOpen(true))}
        onProfileClick={handleProfileClick}
        onOrdersClick={handleOrdersClick}
        onLogout={handleLogout}
        searchTerm={searchTerm}
        onSearchChange={(term) => dispatch(setSearchTerm(term))}
        isAuthenticated={isAuthenticated}
      />

      <main className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
        {/* Featured Products Carousel */}
        <section className="mb-8">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">{labels.featuredProducts}</h2>
          <ProductCarousel />
        </section>

        {/* Category Filter */}
        <section className="mb-6">
          <div className="flex flex-wrap gap-2">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => dispatch(setSelectedCategory(category))}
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
        onClose={() => dispatch(setCartOpen(false))}
      />

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => dispatch(setLoginModalOpen(false))}
        onLoginSuccess={handleLoginSuccess}
      />

      <OrderSuccess
        isOpen={showOrderSuccess}
        onClose={() => dispatch(setShowOrderSuccess({ show: false }))}
        orderId={lastOrderId}
      />

      <UserProfile
        isOpen={isProfileOpen}
        onClose={() => dispatch(setProfileOpen(false))}
        onViewOrder={handleViewOrder}
      />

      <OrderDrawer
        order={selectedOrder}
        isOpen={isOrderDrawerOpen}
        onClose={() => dispatch(setOrderDrawerOpen(false))}
      />

      <Footer />
    </div>
  )
}
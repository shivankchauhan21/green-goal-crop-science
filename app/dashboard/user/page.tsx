'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { EcomHeader } from '@/components/EcomHeader'
import { ProductCarousel } from '@/components/ProductCarousel'
import { EcomProductGrid } from '@/components/EcomProductGrid'
import { ShoppingCart } from '@/components/ShoppingCart'
import { OrderSuccess } from '@/components/OrderSuccess'
import { UserProfile } from '@/components/UserProfile'
import { OrderDrawer } from '@/components/OrderDrawer'
import { Filter } from 'lucide-react'
import { products, categories, Order } from '@/lib/data'
import { getCategoryLabel } from '@/lib/utils'
import { useTranslation } from '@/lib/translations'
import { useAppSelector, useAppDispatch } from '@/lib/store/hooks'
import { logout } from '@/lib/store/slices/authSlice'
import { addToCart, updateQuantity, clearCart } from '@/lib/store/slices/cartSlice'
import { 
  setCartOpen, 
  setProfileOpen, 
  setOrderDrawerOpen, 
  setShowOrderSuccess,
  setSearchTerm,
  setSelectedCategory
} from '@/lib/store/slices/uiSlice'
import { useState } from 'react'

export default function UserDashboard() {
  const { t } = useTranslation()
  const router = useRouter()
  const dispatch = useAppDispatch()
  
  const { isAuthenticated, userRole } = useAppSelector(state => state.auth)
  const { items: cart } = useAppSelector(state => state.cart)
  const { 
    isCartOpen, 
    isProfileOpen, 
    isOrderDrawerOpen, 
    showOrderSuccess, 
    lastOrderId,
    searchTerm,
    selectedCategory
  } = useAppSelector(state => state.ui)
  
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  useEffect(() => {
    if (!isAuthenticated || userRole !== 'user') {
      router.push('/')
    }
  }, [isAuthenticated, userRole, router])

  const labels = {
    ourProducts: t.products.ourProducts
  }

  const handleAddToCart = (productId: string) => {
    dispatch(addToCart(productId))
  }

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    dispatch(updateQuantity({ productId, quantity }))
  }

  const handlePlaceOrder = () => {
    const orderId = `ORD${Date.now().toString().slice(-6)}`
    dispatch(setShowOrderSuccess({ show: true, orderId }))
    dispatch(clearCart())
    dispatch(setCartOpen(false))
  }

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order)
    dispatch(setOrderDrawerOpen(true))
    dispatch(setProfileOpen(false))
  }

  const handleLogout = () => {
    dispatch(logout())
    router.push('/')
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  return (
    <div className="min-h-screen bg-gray-50">
      <EcomHeader
        cartCount={cartCount}
        onCartClick={() => dispatch(setCartOpen(true))}
        onProfileClick={() => dispatch(setProfileOpen(true))}
        onOrdersClick={() => dispatch(setProfileOpen(true))}
        onLogout={handleLogout}
        searchTerm={searchTerm}
        onSearchChange={(term) => dispatch(setSearchTerm(term))}
      />

      <main className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4 sm:space-y-6 lg:space-y-8">
        {/* Hero Carousel */}
        <ProductCarousel />

        {/* Category Filter */}
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">{labels.ourProducts}</h2>
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
            <select
              value={selectedCategory}
              onChange={(e) => dispatch(setSelectedCategory(e.target.value))}
              className="border border-gray-300 rounded-lg px-2 py-1.5 sm:px-3 sm:py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {categories.map(category => (
                <option key={category} value={category}>{getCategoryLabel(category, t)}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Product Grid */}
        <EcomProductGrid
          products={filteredProducts}
          cart={cart}
          onAddToCart={handleAddToCart}
          onUpdateQuantity={handleUpdateQuantity}
        />
      </main>

      <ShoppingCart
        cart={cart}
        products={products}
        onUpdateQuantity={handleUpdateQuantity}
        onPlaceOrder={handlePlaceOrder}
        isOpen={isCartOpen}
        onClose={() => dispatch(setCartOpen(false))}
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
    </div>
  )
}
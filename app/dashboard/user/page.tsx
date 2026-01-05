'use client'

import { useState } from 'react'
import { EcomHeader } from '@/components/EcomHeader'
import { ProductCarousel } from '@/components/ProductCarousel'
import { EcomProductGrid } from '@/components/EcomProductGrid'
import { ShoppingCart } from '@/components/ShoppingCart'
import { OrderSuccess } from '@/components/OrderSuccess'
import { UserProfile } from '@/components/UserProfile'
import { OrderDrawer } from '@/components/OrderDrawer'
import { Filter } from 'lucide-react'
import { products, categories, CartItem, Order } from '@/lib/data'
import { getCategoryLabel } from '@/lib/utils'
import { useRouter } from 'next/navigation'
import { useTranslation } from '@/lib/translations'

export default function UserDashboard() {
  const { t } = useTranslation()
  const [cart, setCart] = useState<CartItem[]>([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [showOrderSuccess, setShowOrderSuccess] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [isOrderDrawerOpen, setIsOrderDrawerOpen] = useState(false)
  const [lastOrderId, setLastOrderId] = useState<string>('')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const router = useRouter()

  const labels = {
    ourProducts: t.products.ourProducts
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
    const orderId = `ORD${Date.now().toString().slice(-6)}`
    setLastOrderId(orderId)
    setCart([])
    setIsCartOpen(false)
    setShowOrderSuccess(true)
  }

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order)
    setIsOrderDrawerOpen(true)
    setIsProfileOpen(false)
  }

  const handleLogout = () => {
    localStorage.removeItem('userRole')
    localStorage.removeItem('userPhone')
    router.push('/auth')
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
        onCartClick={() => setIsCartOpen(true)}
        onProfileClick={() => setIsProfileOpen(true)}
        onOrdersClick={() => setIsProfileOpen(true)}
        onLogout={handleLogout}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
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
              onChange={(e) => setSelectedCategory(e.target.value)}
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
        onClose={() => setIsCartOpen(false)}
      />

      <OrderSuccess
        isOpen={showOrderSuccess}
        onClose={() => setShowOrderSuccess(false)}
        orderId={lastOrderId}
      />

      <UserProfile
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        onViewOrder={handleViewOrder}
      />

      <OrderDrawer
        order={selectedOrder}
        isOpen={isOrderDrawerOpen}
        onClose={() => setIsOrderDrawerOpen(false)}
      />
    </div>
  )
}
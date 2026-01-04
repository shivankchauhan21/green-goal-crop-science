'use client'

import { useState } from 'react'
import { DashboardLayout } from '@/components/DashboardLayout'
import { ProductCatalog } from '@/components/ProductCatalog'
import { ShoppingCart } from '@/components/ShoppingCart'
import { OrderSuccess } from '@/components/OrderSuccess'
import { products, CartItem } from '@/lib/data'

export default function ProductsPage() {
  const [cart, setCart] = useState<CartItem[]>([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [showOrderSuccess, setShowOrderSuccess] = useState(false)
  const [lastOrderId, setLastOrderId] = useState<string>('')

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

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <DashboardLayout 
      title="Products" 
      showCart={true}
      cartCount={cartCount}
      onCartClick={() => setIsCartOpen(true)}
    >
      <ProductCatalog
        products={products}
        cart={cart}
        onAddToCart={handleAddToCart}
        onUpdateQuantity={handleUpdateQuantity}
      />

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
    </DashboardLayout>
  )
}
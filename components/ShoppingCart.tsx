'use client'

import React, { useState } from 'react'
import { X, Plus, Minus, ShoppingCart as CartIcon } from 'lucide-react'
import { CartItem } from '@/lib/data'
import { ordersApi } from '@/lib/api/orders'
import { productsApi, ApiProduct } from '@/lib/api/products'
import { apiClient } from '@/lib/api-client'

interface ShoppingCartProps {
  cart: CartItem[]
  onUpdateQuantity: (productId: string, quantity: number) => void
  onPlaceOrder: () => void
  isOpen: boolean
  onClose: () => void
  contextUser?: string
}

interface UserProfile {
  user: {
    id: string
    name: string
    phone: string
    email: string | null
    address: {
      street: string
      city: string
      state: string
      pincode: string
      landmark?: string
    } | null
  }
}

export function ShoppingCart({ 
  cart, 
  onUpdateQuantity, 
  onPlaceOrder, 
  isOpen, 
  onClose,
  contextUser 
}: ShoppingCartProps) {
  const [products, setProducts] = useState<ApiProduct[]>([])
  const [loading, setLoading] = useState(false)
  const [placingOrder, setPlacingOrder] = useState(false)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)

  // Fetch user profile for delivery address
  const fetchUserProfile = async () => {
    try {
      const result = await apiClient.get('/users/profile')
      if (result.success) {
        setUserProfile(result.data)
      }
    } catch (err) {
      console.error('Failed to fetch user profile:', err)
    }
  }

  // Fetch product details for cart items
  const fetchCartProducts = async () => {
    if (cart.length === 0) return
    
    try {
      setLoading(true)
      const result = await productsApi.getProducts({ limit: 100 })
      if (result.success) {
        const productsData = result.data.products || result.data
        setProducts(productsData)
      }
    } catch (err) {
      console.error('Failed to fetch cart products:', err)
    } finally {
      setLoading(false)
    }
  }

  // Fetch products and profile when cart opens
  React.useEffect(() => {
    if (isOpen && cart.length > 0) {
      fetchCartProducts()
      fetchUserProfile()
    }
  }, [isOpen, cart.length])

  const handlePlaceOrder = async () => {
    try {
      setPlacingOrder(true)
      
      // Check if user has address
      if (!userProfile?.user?.address) {
        alert('Please add your delivery address in your profile before placing an order.')
        return
      }
      
      const orderItems = cart.map(item => ({
        productId: item.productId,
        quantity: item.quantity
      }))
      
      console.log('Cart items for order:', orderItems)
      console.log('Available products:', products.map(p => ({ id: p.id, name: p.name })))
      
      // Format delivery address
      const address = userProfile.user.address
      const deliveryAddress = `${address.street}, ${address.city}, ${address.state} - ${address.pincode}${address.landmark ? `, ${address.landmark}` : ''}`
      
      const result = await ordersApi.createOrder({
        items: orderItems,
        deliveryAddress,
        notes: contextUser ? `Order placed by admin for: ${contextUser}` : undefined
      })
      
      if (result.success) {
        onPlaceOrder() // This will show success modal and clear cart
      } else {
        alert('Failed to place order: ' + result.error)
      }
    } catch (err) {
      console.error('Failed to place order:', err)
      alert('Failed to place order. Please try again.')
    } finally {
      setPlacingOrder(false)
    }
  }

  if (!isOpen) return null

  const cartItems = cart.map(item => {
    const product = products.find(p => p.id === item.productId)
    return { ...item, product }
  }).filter(item => item.product)

  const total = cartItems.reduce((sum, item) => 
    sum + (item.product!.price * item.quantity), 0
  )

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      
      <div className="absolute right-0 top-0 h-full w-full max-w-sm sm:max-w-md bg-white shadow-xl">
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-3 sm:p-4 border-b">
            <h2 className="text-lg font-semibold flex items-center space-x-2">
              <CartIcon className="w-5 h-5" />
              <span>Cart ({cart.length})</span>
            </h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>

          {contextUser && (
            <div className="p-3 sm:p-4 bg-blue-50 border-b">
              <p className="text-sm text-blue-800">Order for: {contextUser}</p>
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-3 sm:p-4">
            {cart.length === 0 ? (
              <div className="text-center py-8 sm:py-12">
                <CartIcon className="w-10 h-10 sm:w-12 sm:h-12 text-gray-300 mx-auto mb-3 sm:mb-4" />
                <p className="text-gray-500">Your cart is empty</p>
              </div>
            ) : loading ? (
              <div className="space-y-3">
                {cart.map((_, i) => (
                  <div key={i} className="animate-pulse p-3 bg-gray-50 rounded-lg">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3 sm:space-y-4">
                {cartItems.map(item => (
                  <div key={item.productId} className="flex items-center space-x-2 sm:space-x-3 p-2 sm:p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm truncate">{item.product!.name}</h4>
                      <p className="text-xs text-gray-600">{item.product!.unit}</p>
                      <p className="text-sm font-medium text-primary-600">
                        ₹{item.product!.price} × {item.quantity} = ₹{item.product!.price * item.quantity}
                      </p>
                    </div>
                    <div className="flex items-center space-x-1 sm:space-x-2 flex-shrink-0">
                      <button
                        onClick={() => onUpdateQuantity(item.productId, item.quantity - 1)}
                        className="p-1 rounded-full bg-gray-200 hover:bg-gray-300"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-medium w-6 sm:w-8 text-center text-sm">{item.quantity}</span>
                      <button
                        onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
                        className="p-1 rounded-full bg-primary-100 hover:bg-primary-200 text-primary-600"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {cartItems.length > 0 && (
            <div className="p-3 sm:p-4 border-t bg-gray-50">
              <div className="flex justify-between items-center mb-3 sm:mb-4">
                <span className="text-lg font-semibold">Total:</span>
                <span className="text-xl font-bold text-primary-600">₹{total.toLocaleString()}</span>
              </div>
              <button
                onClick={handlePlaceOrder}
                disabled={placingOrder}
                className="btn-primary w-full py-3 disabled:opacity-50"
              >
                {placingOrder ? 'Placing Order...' : 'Place Order'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
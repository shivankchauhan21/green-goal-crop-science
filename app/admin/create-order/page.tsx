'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, Plus, Minus, ShoppingCart, Trash2 } from 'lucide-react'
import { productsApi, ApiProduct } from '@/lib/api/products'
import { usersApi, ApiUser } from '@/lib/api/users'
import { ordersApi } from '@/lib/api/orders'
import { couponsApi } from '@/lib/api/coupons'
import { CartItem } from '@/lib/data'

interface OrderItem extends CartItem {
  product?: ApiProduct
}

export default function AdminCreateOrder() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const userId = searchParams.get('userId')
  
  const [user, setUser] = useState<ApiUser | null>(null)
  const [products, setProducts] = useState<ApiProduct[]>([])
  const [cart, setCart] = useState<OrderItem[]>([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  
  // Order details
  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [couponCode, setCouponCode] = useState('')
  const [couponDiscount, setCouponDiscount] = useState(0)
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (!userId) {
      router.push('/dashboard/admin')
      return
    }
    loadData()
  }, [userId])

  const loadData = async () => {
    setLoading(true)
    try {
      const [userResult, productsResult] = await Promise.all([
        usersApi.getUserById(userId!),
        productsApi.getProducts({ limit: 100 })
      ])

      if (userResult.success) {
        setUser(userResult.data)
        setDeliveryAddress(userResult.data.address || '')
      }

      if (productsResult.success) {
        setProducts(productsResult.data.products || productsResult.data)
      }
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  const addToCart = (product: ApiProduct) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id)
      if (existing) {
        return prev.map(item =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }
      return [...prev, { productId: product.id, quantity: 1, product }]
    })
  }

  const updateQuantity = (productId: string, quantity: number) => {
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

  const applyCoupon = async () => {
    if (!couponCode.trim()) return

    try {
      const result = await couponsApi.validateCoupon(couponCode, subtotal)
      if (result.success && result.data.valid) {
        setCouponDiscount(result.data.discountAmount || 0)
      } else {
        alert(result.data.error || 'Invalid coupon code')
        setCouponDiscount(0)
      }
    } catch (error) {
      console.error('Coupon validation failed:', error)
      setCouponDiscount(0)
    }
  }

  const placeOrder = async () => {
    if (cart.length === 0 || !deliveryAddress.trim()) return

    setSubmitting(true)
    try {
      const result = await ordersApi.createOrder({
        items: cart.map(item => ({
          productId: item.productId,
          quantity: item.quantity
        })),
        userId: userId!,
        deliveryAddress,
        notes,
        couponCode: couponCode || undefined
      })

      if (result.success) {
        alert('Order placed successfully!')
        router.push('/dashboard/admin')
      } else {
        alert('Failed to place order')
      }
    } catch (error) {
      console.error('Order placement failed:', error)
      alert('Failed to place order')
    } finally {
      setSubmitting(false)
    }
  }

  const getCartQuantity = (productId: string) => {
    const item = cart.find(item => item.productId === productId)
    return item ? item.quantity : 0
  }

  const subtotal = cart.reduce((sum, item) => {
    const product = products.find(p => p.id === item.productId)
    return sum + (product ? product.price * item.quantity : 0)
  }, 0)

  const tax = (subtotal - couponDiscount) * 0.18
  const total = subtotal - couponDiscount + tax

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-20 bg-gray-200 rounded"></div>
                ))}
              </div>
              <div className="h-96 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-6">
          <button
            onClick={() => router.push('/dashboard/admin')}
            className="p-2 hover:bg-gray-200 rounded-lg"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold">Create Order</h1>
            <p className="text-gray-600">For: {user?.name}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Products List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm">
              <div className="p-4 border-b">
                <h2 className="text-lg font-semibold">Products</h2>
              </div>
              <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
                {products.map(product => {
                  const quantity = getCartQuantity(product.id)
                  return (
                    <div key={product.id} className="flex items-center space-x-4 p-3 border rounded-lg hover:bg-gray-50">
                      <img 
                        src={product.image || 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg'} 
                        alt={product.name}
                        className="w-12 h-12 object-cover rounded"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium truncate">{product.name}</h3>
                        <p className="text-sm text-gray-500">{product.unit} • ₹{product.price}</p>
                        <p className="text-xs text-gray-400">Stock: {product.stock}</p>
                      </div>
                      <div className="flex-shrink-0">
                        {quantity === 0 ? (
                          <button
                            onClick={() => addToCart(product)}
                            disabled={product.stock === 0}
                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 text-sm"
                          >
                            Add
                          </button>
                        ) : (
                          <div className="flex items-center space-x-2 bg-gray-100 rounded p-1">
                            <button
                              onClick={() => updateQuantity(product.id, quantity - 1)}
                              className="p-1 hover:bg-gray-200 rounded"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="w-8 text-center font-medium">{quantity}</span>
                            <button
                              onClick={() => updateQuantity(product.id, quantity + 1)}
                              disabled={quantity >= product.stock}
                              className="p-1 hover:bg-gray-200 rounded disabled:opacity-50"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Cart & Checkout */}
          <div className="space-y-6">
            {/* Cart */}
            <div className="bg-white rounded-lg shadow-sm">
              <div className="p-4 border-b flex items-center space-x-2">
                <ShoppingCart className="w-5 h-5" />
                <h2 className="text-lg font-semibold">Cart ({cart.length})</h2>
              </div>
              <div className="p-4">
                {cart.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No items in cart</p>
                ) : (
                  <div className="space-y-3 max-h-48 overflow-y-auto">
                    {cart.map(item => {
                      const product = products.find(p => p.id === item.productId)
                      if (!product) return null
                      return (
                        <div key={item.productId} className="flex items-center space-x-3 p-2 bg-gray-50 rounded">
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">{product.name}</p>
                            <p className="text-xs text-gray-500">₹{product.price} × {item.quantity}</p>
                          </div>
                          <div className="flex items-center space-x-1">
                            <button
                              onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                              className="p-1 hover:bg-gray-200 rounded"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-6 text-center text-sm">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                              className="p-1 hover:bg-gray-200 rounded"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => updateQuantity(item.productId, 0)}
                              className="p-1 hover:bg-red-100 text-red-600 rounded ml-2"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Order Details */}
            {cart.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm">
                <div className="p-4 border-b">
                  <h2 className="text-lg font-semibold">Order Details</h2>
                </div>
                <div className="p-4 space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Delivery Address *</label>
                    <textarea
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      className="w-full p-2 border rounded-lg text-sm"
                      rows={3}
                      placeholder="Enter delivery address"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Coupon Code</label>
                    <div className="flex space-x-2">
                      <input
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        className="flex-1 p-2 border rounded-lg text-sm"
                        placeholder="Enter coupon code"
                      />
                      <button
                        onClick={applyCoupon}
                        className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 text-sm"
                      >
                        Apply
                      </button>
                    </div>
                    {couponDiscount > 0 && (
                      <p className="text-green-600 text-sm mt-1">Discount: -₹{couponDiscount}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Notes</label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full p-2 border rounded-lg text-sm"
                      rows={2}
                      placeholder="Order notes (optional)"
                    />
                  </div>

                  {/* Order Summary */}
                  <div className="border-t pt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Subtotal:</span>
                      <span>₹{subtotal}</span>
                    </div>
                    {couponDiscount > 0 && (
                      <div className="flex justify-between text-sm text-green-600">
                        <span>Discount:</span>
                        <span>-₹{couponDiscount}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm">
                      <span>Tax (18%):</span>
                      <span>₹{tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-semibold text-lg border-t pt-2">
                      <span>Total:</span>
                      <span>₹{total.toFixed(2)}</span>
                    </div>
                  </div>

                  <button
                    onClick={placeOrder}
                    disabled={!deliveryAddress.trim() || submitting}
                    className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium"
                  >
                    {submitting ? 'Placing Order...' : 'Place Order'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
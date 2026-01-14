'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Plus, Minus, Trash2, Tag, MapPin, ShoppingBag } from 'lucide-react'
import { CartItem } from '@/lib/data'
import { productsApi, ApiProduct } from '@/lib/api/products'
import { apiClient } from '@/lib/api-client'
import { ordersApi } from '@/lib/api/orders'

import { couponsApi } from '@/lib/api/coupons'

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

export default function CartPage() {
  const router = useRouter()
  const [cart, setCart] = useState<CartItem[]>([])
  const [products, setProducts] = useState<ApiProduct[]>([])
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [placingOrder, setPlacingOrder] = useState(false)
  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null)
  const [validatingCoupon, setValidatingCoupon] = useState(false)
  const [couponError, setCouponError] = useState('')

  useEffect(() => {
    loadCart()
    fetchUserProfile()
    fetchProducts()
  }, [])

  const loadCart = () => {
    const savedCart = localStorage.getItem('cart')
    if (savedCart) {
      setCart(JSON.parse(savedCart))
    }
  }

  const saveCart = (newCart: CartItem[]) => {
    setCart(newCart)
    localStorage.setItem('cart', JSON.stringify(newCart))
  }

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

  const fetchProducts = async () => {
    try {
      setLoading(true)
      const result = await productsApi.getProducts({ limit: 100 })
      if (result.success) {
        const productsData = result.data.products || result.data
        setProducts(productsData)
      }
    } catch (err) {
      console.error('Failed to fetch products:', err)
    } finally {
      setLoading(false)
    }
  }

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId)
      return
    }
    const newCart = cart.map(item =>
      item.productId === productId ? { ...item, quantity } : item
    )
    saveCart(newCart)
  }

  const removeItem = (productId: string) => {
    const newCart = cart.filter(item => item.productId !== productId)
    saveCart(newCart)
  }

  const applyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError('Please enter a coupon code')
      return
    }

    try {
      setValidatingCoupon(true)
      setCouponError('')
      const result = await couponsApi.validateCoupon(couponCode, subtotal)
      
      console.log('Validation result:', result)
      
      if (result.success && result.data) {
        if (result.data.valid && result.data.discountAmount !== undefined) {
          setAppliedCoupon({
            code: couponCode.toUpperCase(),
            discount: result.data.discountAmount
          })
          setCouponCode('')
          setCouponError('')
        } else {
          setCouponError(result.data.error || 'Invalid coupon code')
        }
      } else {
        setCouponError(result.error || 'Failed to validate coupon')
      }
    } catch (err) {
      console.error('Coupon validation error:', err)
      setCouponError('Failed to validate coupon. Please try again.')
    } finally {
      setValidatingCoupon(false)
    }
  }

  const removeCoupon = () => {
    setAppliedCoupon(null)
    setCouponCode('')
    setCouponError('')
  }

  const handlePlaceOrder = async () => {
    if (!userProfile?.user?.address) {
      alert('Please add your delivery address in your profile before placing an order.')
      router.push('/profile')
      return
    }

    try {
      setPlacingOrder(true)
      
      const orderItems = cart.map(item => ({
        productId: item.productId,
        quantity: item.quantity
      }))
      
      const address = userProfile.user.address
      const deliveryAddress = `${address.street}, ${address.city}, ${address.state} - ${address.pincode}${address.landmark ? `, ${address.landmark}` : ''}`
      
      const result = await ordersApi.createOrder({
        items: orderItems,
        deliveryAddress,
        couponCode: appliedCoupon?.code,
        notes: appliedCoupon ? `Coupon applied: ${appliedCoupon.code}` : undefined
      })
      
      if (result.success) {
        saveCart([])
        setAppliedCoupon(null)
        setCouponCode('')
        router.push('/orders')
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

  const cartItems = cart.map(item => {
    const product = products.find(p => p.id === item.productId)
    return { ...item, product }
  }).filter(item => item.product)

  const subtotal = cartItems.reduce((sum, item) => 
    sum + (item.product!.price * item.quantity), 0
  )
  
  const discount = appliedCoupon?.discount || 0
  const subtotalAfterDiscount = subtotal - discount
  const gst = subtotalAfterDiscount * 0.18
  const total = subtotalAfterDiscount + gst

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="px-4 py-4 flex items-center space-x-3">
          <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 rounded-lg">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Shopping Cart</h1>
            <p className="text-sm text-gray-500">{cart.length} items</p>
          </div>
        </div>
      </div>

      {cart.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4">
          <ShoppingBag className="w-20 h-20 text-gray-300 mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Your cart is empty</h2>
          <p className="text-gray-500 mb-6">Add products to get started</p>
          <button onClick={() => router.push('/')} className="btn-primary">
            Continue Shopping
          </button>
        </div>
      ) : (
        <div className="max-w-4xl mx-auto p-4 space-y-4 pb-24">
          {/* Cart Items */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-4 border-b border-gray-200">
              <h2 className="font-semibold text-gray-900">Cart Items</h2>
            </div>
            <div className="divide-y divide-gray-200">
              {cartItems.map(item => (
                <div key={item.productId} className="p-4">
                  <div className="flex items-start space-x-3">
                    {item.product!.images[0] && (
                      <img 
                        src={item.product!.images.find(img => img.is_primary)?.image_url} 
                        alt={item.product!.name}
                        className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900">{item.product!.name}</h3>
                      <p className="text-sm text-gray-500">{item.product!.category.name} • {item.product!.unit}</p>
                      <p className="text-lg font-semibold text-primary-600 mt-1">₹{item.product!.price}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center space-x-3 bg-gray-50 rounded-lg p-2">
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        className="p-1 rounded-full hover:bg-gray-200"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="font-medium w-8 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        className="p-1 rounded-full hover:bg-gray-200"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center space-x-4">
                      <p className="font-semibold text-gray-900">₹{(item.product!.price * item.quantity).toLocaleString()}</p>
                      <button
                        onClick={() => removeItem(item.productId)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Coupon Section */}
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center space-x-2 mb-3">
              <Tag className="w-5 h-5 text-primary-600" />
              <h2 className="font-semibold text-gray-900">Apply Coupon</h2>
            </div>
            {appliedCoupon ? (
              <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg p-3">
                <div>
                  <p className="font-medium text-green-800">{appliedCoupon.code} Applied</p>
                  <p className="text-sm text-green-600">You saved ₹{appliedCoupon.discount.toFixed(2)}</p>
                </div>
                <button onClick={removeCoupon} className="text-red-600 hover:text-red-700 font-medium text-sm">
                  Remove
                </button>
              </div>
            ) : (
              <>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Enter coupon code"
                    value={couponCode}
                    onChange={(e) => {
                      setCouponCode(e.target.value.toUpperCase())
                      setCouponError('')
                    }}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                  <button onClick={applyCoupon} disabled={validatingCoupon} className="btn-primary px-6 disabled:opacity-50">
                    {validatingCoupon ? 'Validating...' : 'Apply'}
                  </button>
                </div>
                {couponError && (
                  <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-600">{couponError}</p>
                  </div>
                )}
                <p className="text-xs text-gray-500 mt-2">Try: NEW10 for 10% off</p>
              </>
            )}
          </div>

          {/* Delivery Address */}
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center space-x-2 mb-3">
              <MapPin className="w-5 h-5 text-primary-600" />
              <h2 className="font-semibold text-gray-900">Delivery Address</h2>
            </div>
            {userProfile?.user?.address ? (
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="font-medium text-gray-900">{userProfile.user.name}</p>
                <p className="text-sm text-gray-600 mt-1">
                  {userProfile.user.address.street}, {userProfile.user.address.city}
                </p>
                <p className="text-sm text-gray-600">
                  {userProfile.user.address.state} - {userProfile.user.address.pincode}
                </p>
                {userProfile.user.address.landmark && (
                  <p className="text-sm text-gray-500 mt-1">Landmark: {userProfile.user.address.landmark}</p>
                )}
                <button 
                  onClick={() => router.push('/profile')}
                  className="text-primary-600 hover:text-primary-700 font-medium text-sm mt-2"
                >
                  Change Address
                </button>
              </div>
            ) : (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <p className="text-sm text-yellow-800 mb-2">No delivery address found</p>
                <button 
                  onClick={() => router.push('/profile')}
                  className="text-primary-600 hover:text-primary-700 font-medium text-sm"
                >
                  Add Address
                </button>
              </div>
            )}
          </div>

          {/* Price Breakdown */}
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <h2 className="font-semibold text-gray-900 mb-4">Price Details</h2>
            <div className="space-y-3">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal ({cartItems.length} items)</span>
                <span>₹{subtotal.toLocaleString()}</span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-green-600">
                  <span>Discount ({appliedCoupon.code})</span>
                  <span>- ₹{discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>GST (18%)</span>
                <span>₹{gst.toFixed(2)}</span>
              </div>
              <div className="border-t border-gray-200 pt-3 flex justify-between items-center">
                <span className="text-lg font-semibold text-gray-900">Total Amount</span>
                <span className="text-2xl font-bold text-primary-600">₹{total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Bottom Button */}
      {cart.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 z-10">
          <div className="max-w-4xl mx-auto">
            <button
              onClick={handlePlaceOrder}
              disabled={placingOrder || !userProfile?.user?.address}
              className="btn-primary w-full py-4 text-lg disabled:opacity-50"
            >
              {placingOrder ? 'Placing Order...' : `Place Order • ₹${total.toFixed(2)}`}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

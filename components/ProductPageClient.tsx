'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { EcomHeader } from '@/components/EcomHeader'
import { ShoppingCart } from '@/components/ShoppingCart'
import { OrderSuccess } from '@/components/OrderSuccess'
import { Star, Plus, Minus, ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import { products, reviews, CartItem, Product } from '@/lib/data'
import { getCategoryLabel } from '@/lib/utils'
import { useTranslation } from '@/lib/translations'

interface ProductPageClientProps {
  product: Product
  productReviews: any[]
  relatedProducts: Product[]
}

export function ProductPageClient({ product, productReviews, relatedProducts }: ProductPageClientProps) {
  const { t } = useTranslation()
  const router = useRouter()
  
  const [cart, setCart] = useState<CartItem[]>([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [showOrderSuccess, setShowOrderSuccess] = useState(false)
  const [lastOrderId, setLastOrderId] = useState<string>('')
  const [searchTerm, setSearchTerm] = useState('')
  const [currentReviewPage, setCurrentReviewPage] = useState(1)
  const [showAllDescription, setShowAllDescription] = useState(false)

  const labels = {
    aboutProduct: t.products.aboutProduct,
    customerReviews: t.products.customerReviews,
    showMore: t.products.showMore,
    showLess: t.products.showLess,
    reviewsCount: t.products.reviewsCount,
    outOf5: t.products.outOf5,
    verified: t.products.verified,
    addToCart: t.products.addToCart,
    inStock: t.products.inStock,
    lowStock: t.products.lowStock,
    left: t.products.left,
    relatedProducts: t.products.relatedProducts
  }

  const reviewsPerPage = 5
  const totalPages = Math.ceil(productReviews.length / reviewsPerPage)
  const currentReviews = productReviews.slice(
    (currentReviewPage - 1) * reviewsPerPage,
    currentReviewPage * reviewsPerPage
  )

  const averageRating = productReviews.length > 0 
    ? productReviews.reduce((sum, review) => sum + review.rating, 0) / productReviews.length 
    : 0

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

  const handleLogout = () => {
    localStorage.removeItem('userRole')
    localStorage.removeItem('userPhone')
    router.push('/auth')
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const cartQuantity = cart.find(item => item.productId === product.id)?.quantity || 0
  const stockStatus = product.stock <= 5 ? labels.lowStock : labels.inStock
  const stockColor = product.stock <= 5 ? 'text-red-600' : 'text-green-600'

  return (
    <div className="min-h-screen bg-gray-50">
      <EcomHeader
        cartCount={cartCount}
        onCartClick={() => setIsCartOpen(true)}
        onProfileClick={() => {}}
        onOrdersClick={() => {}}
        onLogout={handleLogout}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
      />

      <main className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
        <button
          onClick={() => router.back()}
          className="flex items-center space-x-2 text-gray-600 hover:text-primary-600 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 mb-8">
          <div className="bg-white rounded-lg p-4">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-64 sm:h-80 lg:h-96 object-cover rounded-lg"
            />
          </div>

          <div className="space-y-4">
            <div>
              <span className="text-sm text-gray-500 uppercase tracking-wide">
                {getCategoryLabel(product.category, t)}
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">{product.name}</h1>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-5 h-5 ${i < Math.floor(averageRating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                  />
                ))}
                <span className="ml-2 text-sm text-gray-600">
                  {averageRating.toFixed(1)} {labels.outOf5} ({productReviews.length} {labels.reviewsCount})
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <span className="text-3xl font-bold text-primary-600">₹{product.price}</span>
                <span className="text-gray-500 ml-2">/{product.unit}</span>
              </div>
              <div className="text-right">
                <span className={`px-2 py-1 rounded-full text-sm font-medium bg-white ${stockColor}`}>
                  {stockStatus}
                </span>
                <p className="text-sm text-gray-500 mt-1">{product.stock} {labels.left}</p>
              </div>
            </div>

            <div className="space-y-4">
              {cartQuantity > 0 ? (
                <div className="flex items-center justify-between bg-primary-50 rounded-lg p-3">
                  <button
                    onClick={() => handleUpdateQuantity(product.id, cartQuantity - 1)}
                    className="p-2 rounded-full bg-white shadow-sm hover:shadow-md"
                  >
                    <Minus className="w-4 h-4 text-primary-600" />
                  </button>
                  <span className="font-semibold text-primary-600 text-lg">{cartQuantity}</span>
                  <button
                    onClick={() => handleUpdateQuantity(product.id, cartQuantity + 1)}
                    className="p-2 rounded-full bg-white shadow-sm hover:shadow-md"
                  >
                    <Plus className="w-4 h-4 text-primary-600" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => handleAddToCart(product.id)}
                  className="w-full bg-primary-600 text-white py-3 px-6 rounded-lg hover:bg-primary-700 transition-colors font-semibold"
                >
                  {labels.addToCart}
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">{labels.aboutProduct}</h2>
          <div className="text-gray-700 leading-relaxed">
            <p className={showAllDescription ? '' : 'line-clamp-3'}>
              {product.description}
            </p>
            <button
              onClick={() => setShowAllDescription(!showAllDescription)}
              className="text-primary-600 hover:text-primary-700 mt-2 text-sm font-medium"
            >
              {showAllDescription ? labels.showLess : labels.showMore}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 mb-8">
          <h2 className="text-xl font-semibold mb-6">{labels.customerReviews}</h2>
          
          <div className="space-y-6">
            {currentReviews.map(review => (
              <div key={review.id} className="border-b border-gray-200 pb-6 last:border-b-0">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-medium text-gray-900">{review.userName}</h4>
                    <div className="flex items-center mt-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                        />
                      ))}
                      <span className="ml-2 text-sm text-gray-500">{labels.verified}</span>
                    </div>
                  </div>
                  <span className="text-sm text-gray-500">{new Date(review.date).toLocaleDateString()}</span>
                </div>
                <p className="text-gray-700">{review.comment}</p>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center space-x-2 mt-6">
              <button
                onClick={() => setCurrentReviewPage(prev => Math.max(prev - 1, 1))}
                disabled={currentReviewPage === 1}
                className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentReviewPage(i + 1)}
                  className={`px-3 py-2 rounded-lg ${
                    currentReviewPage === i + 1
                      ? 'bg-primary-600 text-white'
                      : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              
              <button
                onClick={() => setCurrentReviewPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentReviewPage === totalPages}
                className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-6">{labels.relatedProducts}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {relatedProducts.map(relatedProduct => (
              <div
                key={relatedProduct.id}
                onClick={() => router.push(`/product/${relatedProduct.id}`)}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
              >
                <img
                  src={relatedProduct.image}
                  alt={relatedProduct.name}
                  className="w-full h-32 object-cover rounded-lg mb-3"
                />
                <h3 className="font-medium text-gray-900 mb-1 line-clamp-2">{relatedProduct.name}</h3>
                <p className="text-sm text-gray-600 mb-2">{getCategoryLabel(relatedProduct.category, t)}</p>
                <p className="text-lg font-bold text-primary-600">₹{relatedProduct.price}</p>
              </div>
            ))}
          </div>
        </div>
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
    </div>
  )
}
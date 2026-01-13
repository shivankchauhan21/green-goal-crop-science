'use client'

import { ShoppingCart, Plus, Minus, Star } from 'lucide-react'
import { CartItem } from '@/lib/data'
import { useTranslation } from '@/lib/translations'
import { useRouter } from 'next/navigation'
import { ApiProduct } from '@/lib/api/products'

interface EcomProductGridProps {
  products: ApiProduct[]
  cart: CartItem[]
  onAddToCart: (productId: string) => void
  onUpdateQuantity: (productId: string, quantity: number) => void
  loading?: boolean
}

export function EcomProductGrid({ 
  products,
  cart, 
  onAddToCart, 
  onUpdateQuantity,
  loading = false
}: EcomProductGridProps) {
  const { t } = useTranslation()
  const router = useRouter()
  
  const labels = {
    inStock: t.products.inStock,
    lowStock: t.products.lowStock,
    left: t.products.left,
    addToCart: t.products.addToCart,
    add: t.products.add
  }

  const getCartQuantity = (productId: string) => {
    return cart.find(item => item.productId === productId)?.quantity || 0
  }

  const getStockStatus = (stock: number) => {
    if (stock <= 5) return { text: labels.lowStock, color: 'text-red-600' }
    return { text: labels.inStock, color: 'text-green-600' }
  }

  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
            <div className="h-32 sm:h-40 lg:h-48 bg-gray-200"></div>
            <div className="p-2 sm:p-3 lg:p-4 space-y-2">
              <div className="h-3 bg-gray-200 rounded w-1/3"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              <div className="h-8 bg-gray-200 rounded"></div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (!Array.isArray(products) || products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No products available</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
      {products.map(product => {
        const cartQuantity = getCartQuantity(product.id)
        const stockStatus = getStockStatus(product.stock)
        const primaryImage = product.images.find(img => img.is_primary)?.image_url
        
        return (
              <div
                key={product.id}
                onClick={() => router.push(`/product/${product.id}`)}
                className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden cursor-pointer"
              >
            {/* Product Image */}
            <div className="relative h-32 sm:h-40 lg:h-48 bg-gray-100">
              {primaryImage ? (
                <img
                  src={primaryImage}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  No Image
                </div>
              )}
              <div className="absolute top-1 right-1 sm:top-2 sm:right-2">
                <span className={`px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-xs font-medium bg-white ${stockStatus.color}`}>
                  {stockStatus.text}
                </span>
              </div>
            </div>

            {/* Product Info */}
            <div className="p-2 sm:p-3 lg:p-4">
              <div className="mb-1 sm:mb-2">
                <span className="text-xs text-gray-500 uppercase tracking-wide">{product.category.name}</span>
              </div>
              
              <h3 className="font-semibold text-gray-900 mb-1 sm:mb-2 text-sm sm:text-base line-clamp-2 leading-tight">
                {product.name}
              </h3>
              
              <div className="flex items-center mb-1 sm:mb-2">
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3 h-3 sm:w-4 sm:h-4 fill-current" />
                  ))}
                </div>
                <span className="text-xs text-gray-500 ml-1 sm:ml-2">(4.5)</span>
              </div>

              <div className="flex items-center justify-between mb-2 sm:mb-3">
                <div>
                  <span className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900">₹{product.price}</span>
                  <span className="text-xs sm:text-sm text-gray-500 ml-1">/{product.unit}</span>
                </div>
                <span className="text-xs text-gray-500">{product.stock} {labels.left}</span>
              </div>

              {/* Add to Cart / Quantity Controls */}
              <div onClick={(e) => e.stopPropagation()}>
                {cartQuantity > 0 ? (
                  <div className="flex items-center justify-between bg-primary-50 rounded-lg p-1.5 sm:p-2">
                    <button
                      onClick={() => onUpdateQuantity(product.id, cartQuantity - 1)}
                      className="p-1 rounded-full bg-white shadow-sm hover:shadow-md"
                    >
                      <Minus className="w-3 h-3 sm:w-4 sm:h-4 text-primary-600" />
                    </button>
                    <span className="font-semibold text-primary-600 text-sm sm:text-base">{cartQuantity}</span>
                    <button
                      onClick={() => onUpdateQuantity(product.id, cartQuantity + 1)}
                      className="p-1 rounded-full bg-white shadow-sm hover:shadow-md"
                    >
                      <Plus className="w-3 h-3 sm:w-4 sm:h-4 text-primary-600" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => onAddToCart(product.id)}
                    className="w-full bg-primary-600 text-white py-1.5 sm:py-2 px-2 sm:px-4 rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-center space-x-1 sm:space-x-2 text-sm sm:text-base"
                  >
                    <ShoppingCart className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="hidden sm:inline">{labels.addToCart}</span>
                    <span className="sm:hidden">{labels.add}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
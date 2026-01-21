'use client'

import { useState, useEffect } from 'react'
import { Plus, Minus } from 'lucide-react'
import { productsApi, ApiProduct } from '@/lib/api/products'
import { CartItem } from '@/lib/data'

interface ProductOrderListProps {
  cart: CartItem[]
  onAddToCart: (productId: string) => void
  onUpdateQuantity: (productId: string, quantity: number) => void
}

export function ProductOrderList({ cart, onAddToCart, onUpdateQuantity }: ProductOrderListProps) {
  const [products, setProducts] = useState<ApiProduct[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = async () => {
    setLoading(true)
    try {
      const result = await productsApi.getProducts({ limit: 100 })
      if (result.success) {
        setProducts(result.data.products || result.data)
      }
    } catch (error) {
      console.error('Failed to load products:', error)
    } finally {
      setLoading(false)
    }
  }

  const getCartQuantity = (productId: string) => {
    const item = cart.find(item => item.productId === productId)
    return item ? item.quantity : 0
  }

  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="animate-pulse flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
            <div className="w-16 h-16 bg-gray-200 rounded"></div>
            <div className="flex-1">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
            <div className="w-20 h-8 bg-gray-200 rounded"></div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {products.map(product => {
        const quantity = getCartQuantity(product.id)
        return (
          <div key={product.id} className="flex items-center space-x-4 p-4 bg-white border rounded-lg hover:shadow-sm transition-shadow">
            {/* Product Image */}
            <div className="w-16 h-16 flex-shrink-0">
              <img 
                src={product.image || 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg'} 
                alt={product.name}
                className="w-full h-full object-cover rounded-lg"
              />
            </div>
            
            {/* Product Info */}
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-gray-900 truncate">{product.name}</h3>
              <p className="text-sm text-gray-500">{product.unit}</p>
              <p className="text-sm font-medium text-green-600">₹{product.price}</p>
              <p className="text-xs text-gray-400">Stock: {product.stock}</p>
            </div>
            
            {/* Add/Quantity Controls */}
            <div className="flex-shrink-0">
              {quantity === 0 ? (
                <button
                  onClick={() => onAddToCart(product.id)}
                  disabled={product.stock === 0}
                  className="btn-primary px-4 py-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add
                </button>
              ) : (
                <div className="flex items-center space-x-2 bg-gray-50 rounded-lg p-1">
                  <button
                    onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                    className="p-1 rounded-full bg-white hover:bg-gray-100 border"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-medium w-8 text-center">{quantity}</span>
                  <button
                    onClick={() => onUpdateQuantity(product.id, quantity + 1)}
                    disabled={quantity >= product.stock}
                    className="p-1 rounded-full bg-white hover:bg-gray-100 border disabled:opacity-50"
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
  )
}
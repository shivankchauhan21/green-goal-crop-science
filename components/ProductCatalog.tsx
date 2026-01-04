'use client'

import { useState } from 'react'
import { Search, Grid, List, ShoppingCart, Plus, Minus } from 'lucide-react'
import { Product, categories, CartItem } from '@/lib/data'

interface ProductCatalogProps {
  products: Product[]
  cart: CartItem[]
  onAddToCart: (productId: string) => void
  onUpdateQuantity: (productId: string, quantity: number) => void
  contextUser?: string // For admin mode: "Placing order for: [User Name]"
}

export function ProductCatalog({ 
  products, 
  cart, 
  onAddToCart, 
  onUpdateQuantity, 
  contextUser 
}: ProductCatalogProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const getCartQuantity = (productId: string) => {
    return cart.find(item => item.productId === productId)?.quantity || 0
  }

  const getStockStatus = (stock: number) => {
    if (stock <= 5) return { text: 'Low Stock', color: 'text-red-600 bg-red-50' }
    return { text: 'Available', color: 'text-green-600 bg-green-50' }
  }

  return (
    <div className="space-y-6">
      {/* Context Header for Admin Mode */}
      {contextUser && (
        <div className="card bg-blue-50 border-blue-200">
          <p className="text-blue-800 font-medium">Placing order for: {contextUser}</p>
        </div>
      )}

      {/* Search and Filters */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="input-field md:w-48"
          >
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
          <div className="flex border border-gray-300 rounded-lg">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 ${viewMode === 'grid' ? 'bg-primary-100 text-primary-600' : 'text-gray-600'}`}
            >
              <Grid className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 ${viewMode === 'list' ? 'bg-primary-100 text-primary-600' : 'text-gray-600'}`}
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Products Grid/List */}
      <div className={viewMode === 'grid' 
        ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' 
        : 'space-y-4'
      }>
        {filteredProducts.map(product => {
          const cartQuantity = getCartQuantity(product.id)
          const stockStatus = getStockStatus(product.stock)
          
          return (
            <div key={product.id} className={`card ${viewMode === 'list' ? 'flex items-center space-x-4' : ''}`}>
              {viewMode === 'grid' ? (
                <>
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-medium text-gray-900">{product.name}</h3>
                      <p className="text-sm text-gray-600">{product.category}</p>
                      <p className="text-sm text-gray-600">{product.unit}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${stockStatus.color}`}>
                      {stockStatus.text}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-lg font-bold text-primary-600">₹{product.price}</p>
                    <p className="text-sm text-gray-500">{product.stock} in stock</p>
                  </div>
                  {cartQuantity > 0 ? (
                    <div className="flex items-center justify-between mt-3">
                      <button
                        onClick={() => onUpdateQuantity(product.id, cartQuantity - 1)}
                        className="p-1 rounded-full bg-gray-100 hover:bg-gray-200"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="font-medium">{cartQuantity}</span>
                      <button
                        onClick={() => onUpdateQuantity(product.id, cartQuantity + 1)}
                        className="p-1 rounded-full bg-primary-100 hover:bg-primary-200 text-primary-600"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => onAddToCart(product.id)}
                      className="btn-primary w-full mt-3 flex items-center justify-center space-x-2"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>Add to Cart</span>
                    </button>
                  )}
                </>
              ) : (
                <>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{product.name}</h3>
                    <p className="text-sm text-gray-600">{product.category} • {product.unit}</p>
                    <div className="flex items-center space-x-4 mt-1">
                      <p className="text-lg font-bold text-primary-600">₹{product.price}</p>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${stockStatus.color}`}>
                        {stockStatus.text}
                      </span>
                      <p className="text-sm text-gray-500">{product.stock} in stock</p>
                    </div>
                  </div>
                  {cartQuantity > 0 ? (
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => onUpdateQuantity(product.id, cartQuantity - 1)}
                        className="p-1 rounded-full bg-gray-100 hover:bg-gray-200"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="font-medium w-8 text-center">{cartQuantity}</span>
                      <button
                        onClick={() => onUpdateQuantity(product.id, cartQuantity + 1)}
                        className="p-1 rounded-full bg-primary-100 hover:bg-primary-200 text-primary-600"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => onAddToCart(product.id)}
                      className="btn-primary flex items-center space-x-2"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>Add to Cart</span>
                    </button>
                  )}
                </>
              )}
            </div>
          )
        })}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No products found matching your criteria</p>
        </div>
      )}
    </div>
  )
}
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Star, Plus, Minus } from 'lucide-react'
import { Product, products } from '@/lib/data'
import { EcomHeader } from '@/components/EcomHeader'
import { ShoppingCart } from '@/components/ShoppingCart'
import { OrderSuccess } from '@/components/OrderSuccess'
import { getCategoryLabel } from '@/lib/utils'
import { useTranslation } from '@/lib/translations'
import { useAppSelector, useAppDispatch } from '@/lib/store/hooks'
import { logout } from '@/lib/store/slices/authSlice'
import { addToCart, updateQuantity, clearCart } from '@/lib/store/slices/cartSlice'
import { 
  setCartOpen, 
  setShowOrderSuccess,
  setSearchTerm
} from '@/lib/store/slices/uiSlice'

interface ProductPageClientProps {
  product: Product
}

export default function ProductPageClient({ product }: ProductPageClientProps) {
  const { t } = useTranslation()
  const router = useRouter()
  const dispatch = useAppDispatch()
  
  const { items: cart } = useAppSelector(state => state.cart)
  const { isCartOpen, showOrderSuccess, lastOrderId, searchTerm } = useAppSelector(state => state.ui)
  
  const [showAllDescription, setShowAllDescription] = useState(false)

  const labels = {
    lowStock: t.products.lowStock,
    inStock: t.products.inStock,
    left: t.products.left,
    addToCart: t.products.addToCart,
    aboutProduct: t.products.aboutProduct,
    showMore: t.products.showMore,
    showLess: t.products.showLess,
    relatedProducts: t.products.relatedProducts
  }

  const relatedProducts = products.filter(p => 
    product.relatedProducts?.includes(p.id) || 
    (p.category === product.category && p.id !== product.id)
  ).slice(0, 3)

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

  const handleLogout = () => {
    dispatch(logout())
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
        onCartClick={() => dispatch(setCartOpen(true))}
        onProfileClick={() => {}}
        onOrdersClick={() => {}}
        onLogout={handleLogout}
        searchTerm={searchTerm}
        onSearchChange={(term) => dispatch(setSearchTerm(term))}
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
                    className={`w-5 h-5 ${i < 4 ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                  />
                ))}
                <span className="ml-2 text-sm text-gray-600">4.5 out of 5</span>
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

        <div className="bg-white rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-6">{labels.relatedProducts}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {relatedProducts.map(relatedProduct => {
              const relatedCartQuantity = cart.find(item => item.productId === relatedProduct.id)?.quantity || 0
              
              return (
                <div
                  key={relatedProduct.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div 
                    onClick={() => router.push(`/product/${relatedProduct.id}`)}
                    className="cursor-pointer"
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
                  
                  <div className="mt-3" onClick={(e) => e.stopPropagation()}>
                    {relatedCartQuantity > 0 ? (
                      <div className="flex items-center justify-between bg-primary-50 rounded-lg p-2">
                        <button
                          onClick={() => handleUpdateQuantity(relatedProduct.id, relatedCartQuantity - 1)}
                          className="p-1 rounded-full bg-white shadow-sm hover:shadow-md"
                        >
                          <Minus className="w-3 h-3 text-primary-600" />
                        </button>
                        <span className="font-semibold text-primary-600 text-sm">{relatedCartQuantity}</span>
                        <button
                          onClick={() => handleUpdateQuantity(relatedProduct.id, relatedCartQuantity + 1)}
                          className="p-1 rounded-full bg-white shadow-sm hover:shadow-md"
                        >
                          <Plus className="w-3 h-3 text-primary-600" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleAddToCart(relatedProduct.id)}
                        className="w-full bg-primary-600 text-white py-2 px-3 rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium"
                      >
                        {labels.addToCart}
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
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
    </div>
  )
}
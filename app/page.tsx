'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { EcomHeader } from '@/components/EcomHeader'
import { EcomProductGrid } from '@/components/EcomProductGrid'
import { ProductCarousel } from '@/components/ProductCarousel'
import { ShoppingCart } from '@/components/ShoppingCart'
import { LoginModal } from '@/components/LoginModal'
import { OrderSuccess } from '@/components/OrderSuccess'
import { OrderDrawer } from '@/components/OrderDrawer'
import { Footer } from '@/components/Footer'
import { Order } from '@/lib/data'
import { useTranslation } from '@/lib/translations'
import { useAppSelector, useAppDispatch } from '@/lib/store/hooks'
import { logout } from '@/lib/store/slices/authSlice'
import { addToCart, updateQuantity } from '@/lib/store/slices/cartSlice'
import { 
  setCartOpen, 
  setLoginModalOpen, 
  setOrderDrawerOpen, 
  setShowOrderSuccess,
  setSearchTerm,
  setSelectedCategory
} from '@/lib/store/slices/uiSlice'
import { productsApi, ApiProduct } from '@/lib/api/products'
import { categoriesApi } from '@/lib/api/categories'

export default function HomePage() {
  const { t } = useTranslation()
  const router = useRouter()
  const dispatch = useAppDispatch()
  
  const { isAuthenticated } = useAppSelector(state => state.auth)
  const { items: cart } = useAppSelector(state => state.cart)
  const { 
    isCartOpen, 
    isLoginModalOpen, 
    isOrderDrawerOpen, 
    showOrderSuccess, 
    lastOrderId,
    searchTerm,
    selectedCategory
  } = useAppSelector(state => state.ui)
  
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([{ id: 'all', name: 'all' }])
  const [products, setProducts] = useState<ApiProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const productsPerPage = 20

  const labels = {
    featuredProducts: t.common.featuredProducts,
    allProducts: t.common.allProducts,
    searchPlaceholder: t.common.searchPlaceholder,
    categories: t.common.categories,
    all: t.common.all,
    previous: 'Previous',
    next: 'Next',
    page: 'Page'
  }

  useEffect(() => {
    fetchProducts()
    if (currentPage === 1) {
      fetchCategories()
    }
  }, [searchTerm, selectedCategory, currentPage])

  const fetchCategories = async () => {
    try {
      const result = await categoriesApi.getCategories()
      if (result.success) {
        const categoryOptions = [
          { id: 'all', name: 'all' },
          ...result.data.map(cat => ({ id: cat.id, name: cat.name }))
        ]
        setCategories(categoryOptions)
      }
    } catch (err) {
      console.error('Failed to fetch categories:', err)
    }
  }

  const fetchProducts = async () => {
    try {
      setLoading(true)
      const selectedCat = categories.find(cat => cat.name === selectedCategory)
      
      const result = await productsApi.getProducts({
        search: searchTerm || undefined,
        categoryId: selectedCat && selectedCat.id !== 'all' ? selectedCat.id : undefined,
        page: currentPage,
        limit: productsPerPage
      })
      
      if (result.success && result.data) {
        // Handle both old and new API response formats
        const productsData = result.data.products || result.data
        if (Array.isArray(productsData)) {
          setProducts(productsData)
          setHasMore(productsData.length === productsPerPage)
        } else {
          setProducts([])
          setHasMore(false)
        }
      } else {
        setProducts([])
        setHasMore(false)
      }
    } catch (err) {
      console.error('Failed to fetch products:', err)
      setProducts([])
      setHasMore(false)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = (productId: string) => {
    dispatch(addToCart(productId))
  }

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    dispatch(updateQuantity({ productId, quantity }))
  }

  const handlePlaceOrder = () => {
    if (!isAuthenticated) {
      dispatch(setLoginModalOpen(true))
      return
    }

    const orderId = `ORD${Date.now().toString().slice(-6)}`
    dispatch(setShowOrderSuccess({ show: true, orderId }))
    dispatch(setCartOpen(false))
  }

  const handleLoginSuccess = (userRole: string) => {
    dispatch(setLoginModalOpen(false))
    
    if (userRole === 'admin') {
      router.push('/dashboard/admin')
    } else if (userRole === 'superadmin') {
      router.push('/dashboard/superadmin')
    }
  }

  const handleLogout = () => {
    dispatch(logout())
  }

  const handleProfileClick = () => {
    if (!isAuthenticated) {
      dispatch(setLoginModalOpen(true))
      return
    }
    router.push('/profile')
  }

  const handleOrdersClick = () => {
    if (!isAuthenticated) {
      dispatch(setLoginModalOpen(true))
      return
    }
    router.push('/orders')
  }

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order)
    dispatch(setOrderDrawerOpen(true))
  }

  const handleCategoryChange = (categoryName: string) => {
    dispatch(setSelectedCategory(categoryName))
    setCurrentPage(1)
  }

  const handleSearchChange = (term: string) => {
    dispatch(setSearchTerm(term))
    setCurrentPage(1)
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <div className="min-h-screen bg-gray-50">
      <EcomHeader
        cartCount={cartCount}
        onCartClick={() => dispatch(setCartOpen(true))}
        onProfileClick={handleProfileClick}
        onOrdersClick={handleOrdersClick}
        onLogout={handleLogout}
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
        isAuthenticated={isAuthenticated}
      />

      <main className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
        {/* Featured Products Carousel */}
        <section className="mb-8">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">{labels.featuredProducts}</h2>
          <ProductCarousel />
        </section>

        {/* Category Filter */}
        <section className="mb-6">
          <div className="flex flex-wrap gap-2">
            {categories.map(category => (
              <button
                key={category.id}
                onClick={() => handleCategoryChange(category.name)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedCategory === category.name
                    ? 'bg-primary-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                {category.name === 'all' ? labels.all : category.name}
              </button>
            ))}
          </div>
        </section>

        {/* All Products */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">{labels.allProducts}</h2>
            {!loading && products.length > 0 && (
              <p className="text-sm text-gray-600">
                {labels.page} {currentPage}
              </p>
            )}
          </div>
          
          <EcomProductGrid
            products={products}
            cart={cart}
            onAddToCart={handleAddToCart}
            onUpdateQuantity={handleUpdateQuantity}
            loading={loading}
          />
          
          {/* Pagination */}
          {!loading && products.length === productsPerPage && (
            <div className="flex justify-center items-center space-x-4 mt-8">
              {currentPage > 1 && (
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  &lt;&lt;
                </button>
              )}
              
              <span className="px-4 py-2 bg-primary-600 text-white rounded-lg">
                {currentPage}
              </span>
              
              {hasMore && (
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  &gt;&gt;
                </button>
              )}
            </div>
          )}
        </section>
      </main>

      <ShoppingCart
        cart={cart}
        products={[]} // Will be fetched inside ShoppingCart component
        onUpdateQuantity={handleUpdateQuantity}
        onPlaceOrder={handlePlaceOrder}
        isOpen={isCartOpen}
        onClose={() => dispatch(setCartOpen(false))}
      />

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => dispatch(setLoginModalOpen(false))}
        onLoginSuccess={handleLoginSuccess}
      />

      <OrderSuccess
        isOpen={showOrderSuccess}
        onClose={() => dispatch(setShowOrderSuccess({ show: false }))}
        orderId={lastOrderId}
      />

      <OrderDrawer
        order={selectedOrder}
        isOpen={isOrderDrawerOpen}
        onClose={() => dispatch(setOrderDrawerOpen(false))}
      />

      <Footer />
    </div>
  )
}
'use client'

import { useEffect, useState } from 'react'
import { productsApi, ApiProduct } from '@/lib/api/products'
import ProductPageClient from '@/components/ProductPageClient'

export default function ProductPage({ params }: { params: { id: string } }) {
  const [product, setProduct] = useState<ApiProduct | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetchProduct()
  }, [params.id])

  const fetchProduct = async () => {
    try {
      setLoading(true)
      const result = await productsApi.getProductById(params.id)
      
      if (result.success && result.data) {
        setProduct(result.data)
      } else {
        setError(true)
      }
    } catch (err) {
      console.error('Failed to fetch product:', err)
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Product not found</h1>
          <p className="text-gray-600">The product you're looking for doesn't exist.</p>
        </div>
      </div>
    )
  }

  return <ProductPageClient product={product} />
}
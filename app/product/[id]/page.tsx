import { products, reviews } from '@/lib/data'
import { ProductPageClient } from '@/components/ProductPageClient'

export async function generateStaticParams() {
  return products.map((product) => ({
    id: product.id,
  }))
}

export default function ProductPage({ params }: { params: { id: string } }) {
  const product = products.find(p => p.id === params.id)
  
  if (!product) {
    return <div>Product not found</div>
  }

  const productReviews = reviews.filter(r => r.productId === params.id)
  const relatedProducts = products.filter(p => product.relatedProducts.includes(p.id))

  return (
    <ProductPageClient 
      product={product}
      productReviews={productReviews}
      relatedProducts={relatedProducts}
    />
  )
}
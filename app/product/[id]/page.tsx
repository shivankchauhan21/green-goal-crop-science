import { products } from '@/lib/data'
import ProductPageClient from '@/components/ProductPageClient'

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

  return (
    <ProductPageClient 
      product={product}
    />
  )
}
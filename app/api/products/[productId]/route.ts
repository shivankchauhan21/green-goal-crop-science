import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/client'
import { 
  withAuth, 
  validateRequest, 
  errorResponse, 
  successResponse, 
  logRequest,
  validators
} from '@/lib/api/utils'

export const dynamic = 'force-dynamic'

const updateProductSchema = {
  name: { required: false },
  categoryId: { required: false, type: 'uuid' },
  price: { required: false },
  unit: { required: false },
  description: { required: false },
  stock: { required: false },
  sku: { required: false },
  isActive: { required: false }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { productId: string } }
) {
  try {
    const { productId } = params
    if (!validators.uuid(productId)) {
      return errorResponse('Invalid product ID', 400)
    }

    const { data: product, error } = await supabaseAdmin
      .from('products')
      .select(`
        id, name, slug, description, price, unit, stock, sku, is_active,
        created_at, updated_at,
        category:categories(id, name, slug, description),
        images:product_images(id, image_url, alt_text, is_primary),
        created_by_user:users!products_created_by_fkey(id, name)
      `)
      .eq('id', productId)
      .single()

    if (error || !product) {
      return errorResponse('Product not found', 404)
    }

    return successResponse(product)
  } catch (error) {
    return errorResponse('Failed to fetch product', 500)
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { productId: string } }
) {
  try {
    logRequest(request, `Update product ${params.productId}`)
    
    const authResult = await withAuth(request, ['admin', 'superadmin'])
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const { productId } = params
    if (!validators.uuid(productId)) {
      return errorResponse('Invalid product ID', 400)
    }

    const data = await request.json()
    const validation = validateRequest(updateProductSchema)(data)
    if (!validation.valid) {
      return errorResponse(validation.errors.join(', '), 400)
    }

    const { name, categoryId, price, unit, description, stock, sku, isActive } = data

    // Check if product exists
    const { data: existingProduct } = await supabaseAdmin
      .from('products')
      .select('id, name')
      .eq('id', productId)
      .single()

    if (!existingProduct) {
      return errorResponse('Product not found', 404)
    }

    // Check if category exists
    if (categoryId) {
      const { data: category } = await supabaseAdmin
        .from('categories')
        .select('id')
        .eq('id', categoryId)
        .single()

      if (!category) {
        return errorResponse('Category not found', 404)
      }
    }

    const updates: any = {}
    if (name !== undefined) {
      updates.name = name
      updates.slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    }
    if (categoryId !== undefined) updates.category_id = categoryId
    if (price !== undefined) updates.price = parseFloat(price)
    if (unit !== undefined) updates.unit = unit
    if (description !== undefined) updates.description = description
    if (stock !== undefined) updates.stock = parseInt(stock)
    if (sku !== undefined) updates.sku = sku
    if (isActive !== undefined) updates.is_active = isActive

    const { data: product, error } = await supabaseAdmin
      .from('products')
      .update(updates)
      .eq('id', productId)
      .select(`
        id, name, slug, description, price, unit, stock, sku, is_active,
        created_at, updated_at,
        category:categories(id, name, slug)
      `)
      .single()

    if (error) {
      if (error.code === '23505') {
        return errorResponse('Product with this name or SKU already exists', 409)
      }
      return errorResponse('Failed to update product', 500)
    }

    return successResponse(product, 'Product updated successfully')
  } catch (error) {
    return errorResponse('Failed to update product', 500)
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { productId: string } }
) {
  try {
    logRequest(request, `Delete product ${params.productId}`)
    
    const authResult = await withAuth(request, ['superadmin'])
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const { productId } = params
    if (!validators.uuid(productId)) {
      return errorResponse('Invalid product ID', 400)
    }

    // Check if product has orders
    const { data: orderItems } = await supabaseAdmin
      .from('order_items')
      .select('id')
      .eq('product_id', productId)
      .limit(1)

    if (orderItems && orderItems.length > 0) {
      return errorResponse('Cannot delete product with existing orders', 400)
    }

    // Soft delete by setting is_active to false
    const { data: product, error } = await supabaseAdmin
      .from('products')
      .update({ is_active: false })
      .eq('id', productId)
      .select('id, name')
      .single()

    if (error || !product) {
      return errorResponse('Product not found', 404)
    }

    return successResponse(null, 'Product deleted successfully')
  } catch (error) {
    return errorResponse('Failed to delete product', 500)
  }
}
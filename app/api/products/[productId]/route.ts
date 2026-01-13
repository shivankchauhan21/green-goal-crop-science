import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/client'
import { 
  getAuthUser, 
  requireRole, 
  errorResponse, 
  successResponse, 
  logRequest 
} from '@/lib/api/utils'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest, { params }: { params: { productId: string } }) {
  try {
    const { data: product, error } = await supabaseAdmin
      .from('products')
      .select(`
        *,
        category:categories(id, name, slug),
        images:product_images(image_url, alt_text, is_primary, display_order)
      `)
      .eq('id', params.productId)
      .eq('is_active', true)
      .single()

    if (error || !product) {
      return errorResponse('Product not found', 404)
    }

    return successResponse(product)
  } catch (error) {
    return errorResponse('Failed to fetch product', 500)
  }
}

export async function PUT(request: NextRequest, { params }: { params: { productId: string } }) {
  try {
    logRequest(request, 'Update product')
    
    const userRole = request.headers.get('x-user-role')
    if (!requireRole(userRole!, ['superadmin'])) {
      return errorResponse('Superadmin access required', 403)
    }

    const { name, description, category_id, price, unit, stock, sku, is_active } = await request.json()

    const updateData: any = {}
    if (name) {
      updateData.name = name
      updateData.slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    }
    if (description !== undefined) updateData.description = description
    if (category_id) updateData.category_id = category_id
    if (price !== undefined) updateData.price = parseFloat(price)
    if (unit) updateData.unit = unit
    if (stock !== undefined) updateData.stock = parseInt(stock)
    if (sku !== undefined) updateData.sku = sku
    if (is_active !== undefined) updateData.is_active = is_active

    const { data: product, error } = await supabaseAdmin
      .from('products')
      .update(updateData)
      .eq('id', params.productId)
      .select()
      .single()

    if (error) {
      return errorResponse('Failed to update product', 500)
    }

    return successResponse(product, 'Product updated successfully')
  } catch (error) {
    return errorResponse('Failed to update product', 500)
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { productId: string } }) {
  try {
    logRequest(request, 'Delete product')
    
    const userRole = request.headers.get('x-user-role')
    if (!requireRole(userRole!, ['superadmin'])) {
      return errorResponse('Superadmin access required', 403)
    }

    // Soft delete by setting is_active to false
    const { error } = await supabaseAdmin
      .from('products')
      .update({ is_active: false })
      .eq('id', params.productId)

    if (error) {
      return errorResponse('Failed to delete product', 500)
    }

    return successResponse(null, 'Product deleted successfully')
  } catch (error) {
    return errorResponse('Failed to delete product', 500)
  }
}
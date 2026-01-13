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

const updateCategorySchema = {
  name: { required: false },
  description: { required: false },
  parentId: { required: false, type: 'uuid' },
  displayOrder: { required: false },
  isActive: { required: false }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { categoryId: string } }
) {
  try {
    const { categoryId } = params
    if (!validators.uuid(categoryId)) {
      return errorResponse('Invalid category ID', 400)
    }

    const { data: category, error } = await supabaseAdmin
      .from('categories')
      .select('id, name, slug, description, parent_id, display_order, is_active, created_at, updated_at')
      .eq('id', categoryId)
      .single()

    if (error || !category) {
      return errorResponse('Category not found', 404)
    }

    // Get parent category if exists
    let parent = null
    if (category.parent_id) {
      const { data: parentData } = await supabaseAdmin
        .from('categories')
        .select('id, name')
        .eq('id', category.parent_id)
        .single()
      parent = parentData
    }

    // Get children categories
    const { data: children } = await supabaseAdmin
      .from('categories')
      .select('id, name, slug')
      .eq('parent_id', categoryId)
      .eq('is_active', true)

    // Get products count
    const { data: products } = await supabaseAdmin
      .from('products')
      .select('id, name, price, stock')
      .eq('category_id', categoryId)
      .eq('is_active', true)
      .limit(10)

    return successResponse({
      ...category,
      parent,
      children: children || [],
      products: products || []
    })
  } catch (error) {
    console.error('Category fetch error:', error)
    return errorResponse('Failed to fetch category', 500)
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { categoryId: string } }
) {
  try {
    logRequest(request, `Update category ${params.categoryId}`)
    
    const authResult = await withAuth(request, ['admin', 'superadmin'])
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const { categoryId } = params
    if (!validators.uuid(categoryId)) {
      return errorResponse('Invalid category ID', 400)
    }

    const data = await request.json()
    const validation = validateRequest(updateCategorySchema)(data)
    if (!validation.valid) {
      return errorResponse(validation.errors.join(', '), 400)
    }

    const { name, description, parentId, displayOrder, isActive } = data

    // Check if category exists
    const { data: existingCategory } = await supabaseAdmin
      .from('categories')
      .select('id, name')
      .eq('id', categoryId)
      .single()

    if (!existingCategory) {
      return errorResponse('Category not found', 404)
    }

    // Check if parent exists and prevent circular reference
    if (parentId) {
      if (parentId === categoryId) {
        return errorResponse('Category cannot be its own parent', 400)
      }

      const { data: parent } = await supabaseAdmin
        .from('categories')
        .select('id')
        .eq('id', parentId)
        .single()

      if (!parent) {
        return errorResponse('Parent category not found', 404)
      }
    }

    const updates: any = {}
    if (name !== undefined) {
      updates.name = name
      updates.slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    }
    if (description !== undefined) updates.description = description
    if (parentId !== undefined) updates.parent_id = parentId
    if (displayOrder !== undefined) updates.display_order = displayOrder
    if (isActive !== undefined) updates.is_active = isActive

    const { data: category, error } = await supabaseAdmin
      .from('categories')
      .update(updates)
      .eq('id', categoryId)
      .select()
      .single()

    if (error) {
      if (error.code === '23505') {
        return errorResponse('Category with this name already exists', 409)
      }
      return errorResponse('Failed to update category', 500)
    }

    return successResponse(category, 'Category updated successfully')
  } catch (error) {
    return errorResponse('Failed to update category', 500)
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { categoryId: string } }
) {
  try {
    logRequest(request, `Delete category ${params.categoryId}`)
    
    const authResult = await withAuth(request, ['superadmin'])
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const { categoryId } = params
    if (!validators.uuid(categoryId)) {
      return errorResponse('Invalid category ID', 400)
    }

    // Check if category has products
    const { data: products } = await supabaseAdmin
      .from('products')
      .select('id')
      .eq('category_id', categoryId)
      .limit(1)

    if (products && products.length > 0) {
      return errorResponse('Cannot delete category with existing products', 400)
    }

    // Check if category has children
    const { data: children } = await supabaseAdmin
      .from('categories')
      .select('id')
      .eq('parent_id', categoryId)
      .limit(1)

    if (children && children.length > 0) {
      return errorResponse('Cannot delete category with subcategories', 400)
    }

    const { error } = await supabaseAdmin
      .from('categories')
      .delete()
      .eq('id', categoryId)

    if (error) {
      return errorResponse('Failed to delete category', 500)
    }

    return successResponse(null, 'Category deleted successfully')
  } catch (error) {
    return errorResponse('Failed to delete category', 500)
  }
}
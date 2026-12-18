import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/client'
import { 
  withAuth, 
  validateRequest, 
  errorResponse, 
  successResponse, 
  logRequest 
} from '@/lib/api/utils'

export const dynamic = 'force-dynamic'

const createCategorySchema = {
  name: { required: true },
  description: { required: false },
  parentId: { required: false, type: 'uuid' },
  displayOrder: { required: false }
}

const updateCategorySchema = {
  name: { required: false },
  description: { required: false },
  parentId: { required: false, type: 'uuid' },
  displayOrder: { required: false },
  isActive: { required: false }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const includeInactive = searchParams.get('includeInactive') === 'true'
    const parentId = searchParams.get('parentId')

    let query = supabaseAdmin
      .from('categories')
      .select('id, name, slug, description, parent_id, display_order, is_active, created_at, updated_at')
      .order('display_order', { ascending: true })
      .order('name', { ascending: true })

    if (!includeInactive) {
      query = query.eq('is_active', true)
    }

    if (parentId) {
      query = query.eq('parent_id', parentId)
    }

    const { data: categories, error } = await query

    if (error) {
      console.error('Categories fetch error:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code
      })
      return errorResponse(`Failed to fetch categories: ${error.message}`, 500)
    }

    return successResponse(categories || [])
  } catch (error: any) {
    console.error('Categories API error:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    })
    return errorResponse(`Failed to fetch categories: ${error.message}`, 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    logRequest(request, 'Create category')
    
    const authResult = await withAuth(request, ['admin', 'superadmin'])
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const data = await request.json()
    const validation = validateRequest(createCategorySchema)(data)
    if (!validation.valid) {
      return errorResponse(validation.errors.join(', '), 400)
    }

    const { name, description, parentId, displayOrder } = data
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

    // Check if parent exists
    if (parentId) {
      const { data: parent } = await supabaseAdmin
        .from('categories')
        .select('id')
        .eq('id', parentId)
        .single()

      if (!parent) {
        return errorResponse('Parent category not found', 404)
      }
    }

    const { data: category, error } = await supabaseAdmin
      .from('categories')
      .insert({
        name,
        slug,
        description,
        parent_id: parentId || null,
        display_order: displayOrder || 0
      })
      .select()
      .single()

    if (error) {
      if (error.code === '23505') {
        return errorResponse('Category with this name already exists', 409)
      }
      return errorResponse('Failed to create category', 500)
    }

    return successResponse(category, 'Category created successfully')
  } catch (error) {
    return errorResponse('Failed to create category', 500)
  }
}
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

const createProductSchema = {
  name: { required: true },
  categoryId: { required: true, type: 'uuid' },
  price: { required: true },
  unit: { required: true },
  description: { required: false },
  stock: { required: false },
  sku: { required: false }
}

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

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search') || ''
    const categoryId = searchParams.get('categoryId') || ''
    const includeInactive = searchParams.get('includeInactive') === 'true'
    const offset = (page - 1) * limit

    let query = supabaseAdmin
      .from('products')
      .select(`
        id, name, slug, description, price, unit, stock, sku, is_active,
        created_at, updated_at,
        category:categories(id, name, slug),
        images:product_images(image_url, alt_text, is_primary),
        created_by_user:users!products_created_by_fkey(id, name)
      `)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (!includeInactive) {
      query = query.eq('is_active', true)
    }

    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`)
    }

    if (categoryId) {
      query = query.eq('category_id', categoryId)
    }

    const { data: products, error } = await query

    if (error) {
      return errorResponse('Failed to fetch products', 500)
    }

    // Get total count for pagination
    let countQuery = supabaseAdmin
      .from('products')
      .select('*', { count: 'exact', head: true })

    if (!includeInactive) {
      countQuery = countQuery.eq('is_active', true)
    }
    if (search) {
      countQuery = countQuery.or(`name.ilike.%${search}%,description.ilike.%${search}%`)
    }
    if (categoryId) {
      countQuery = countQuery.eq('category_id', categoryId)
    }

    const { count } = await countQuery

    return successResponse({
      products: products || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit)
      }
    })
  } catch (error) {
    return errorResponse('Failed to fetch products', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    logRequest(request, 'Create product')
    
    const authResult = await withAuth(request, ['admin', 'superadmin'])
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const data = await request.json()
    const validation = validateRequest(createProductSchema)(data)
    if (!validation.valid) {
      return errorResponse(validation.errors.join(', '), 400)
    }

    const { name, description, categoryId, price, unit, stock, sku } = data
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

    // Check if category exists
    const { data: category } = await supabaseAdmin
      .from('categories')
      .select('id')
      .eq('id', categoryId)
      .single()

    if (!category) {
      return errorResponse('Category not found', 404)
    }

    const { data: product, error } = await supabaseAdmin
      .from('products')
      .insert({
        name,
        slug,
        description,
        category_id: categoryId,
        price: parseFloat(price),
        unit,
        stock: parseInt(stock) || 0,
        sku,
        created_by: authResult.user!.id
      })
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
      return errorResponse('Failed to create product', 500)
    }

    return successResponse(product, 'Product created successfully')
  } catch (error) {
    return errorResponse('Failed to create product', 500)
  }
}
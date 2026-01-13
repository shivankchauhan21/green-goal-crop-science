import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/client'
import { 
  withAuth, 
  validateRequest, 
  errorResponse, 
  successResponse, 
  logRequest 
} from '@/lib/api/middleware'

export const dynamic = 'force-dynamic'

const createProductSchema = {
  name: { required: true },
  category_id: { required: true, type: 'uuid' },
  price: { required: true },
  unit: { required: true }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search') || ''
    const category = searchParams.get('category') || ''
    const offset = (page - 1) * limit

    let query = supabaseAdmin
      .from('products')
      .select(`
        *,
        category:categories(id, name, slug),
        images:product_images(image_url, alt_text, is_primary)
      `)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (search) {
      query = query.ilike('name', `%${search}%`)
    }

    if (category) {
      query = query.eq('categories.slug', category)
    }

    const { data: products, error } = await query

    if (error) {
      return errorResponse('Failed to fetch products', 500)
    }

    return successResponse(products || [])
  } catch (error) {
    return errorResponse('Failed to fetch products', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    logRequest(request, 'Create product')
    
    const authResult = await withAuth(request, ['superadmin'])
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const data = await request.json()
    const validation = validateRequest(createProductSchema)(data)
    if (!validation.valid) {
      return errorResponse(validation.errors.join(', '), 400)
    }

    const { name, description, category_id, price, unit, stock, sku } = data
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

    const { data: product, error } = await supabaseAdmin
      .from('products')
      .insert({
        name,
        slug,
        description,
        category_id,
        price: parseFloat(price),
        unit,
        stock: parseInt(stock) || 0,
        sku,
        created_by: authResult.user!.id
      })
      .select()
      .single()

    if (error) {
      return errorResponse('Failed to create product', 500)
    }

    return successResponse(product, 'Product created successfully')
  } catch (error) {
    return errorResponse('Failed to create product', 500)
  }
}
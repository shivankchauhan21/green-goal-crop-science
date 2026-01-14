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

const createCouponSchema = {
  code: { required: true },
  description: { required: false },
  discountType: { required: true, enum: ['PERCENTAGE', 'FIXED'] },
  discountValue: { required: true },
  minOrderAmount: { required: false },
  maxDiscountAmount: { required: false },
  usageLimit: { required: false },
  validFrom: { required: false },
  validUntil: { required: false }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const includeInactive = searchParams.get('includeInactive') === 'true'
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = (page - 1) * limit

    let query = supabaseAdmin
      .from('coupons')
      .select('id, code, description, discount_type, discount_value, min_order_amount, max_discount_amount, usage_limit, used_count, valid_from, valid_until, is_active, created_at, updated_at')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (!includeInactive) {
      query = query.eq('is_active', true)
    }

    const { data: coupons, error } = await query

    if (error) {
      return errorResponse('Failed to fetch coupons', 500)
    }

    return successResponse({ coupons: coupons || [], page, limit })
  } catch (error) {
    return errorResponse('Failed to fetch coupons', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    logRequest(request, 'Create coupon')
    
    const authResult = await withAuth(request, ['superadmin'])
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const data = await request.json()
    const validation = validateRequest(createCouponSchema)(data)
    if (!validation.valid) {
      return errorResponse(validation.errors.join(', '), 400)
    }

    const { 
      code, 
      description, 
      discountType, 
      discountValue, 
      minOrderAmount, 
      maxDiscountAmount, 
      usageLimit, 
      validFrom, 
      validUntil 
    } = data

    const { data: coupon, error } = await supabaseAdmin
      .from('coupons')
      .insert({
        code: code.toUpperCase(),
        description,
        discount_type: discountType,
        discount_value: parseFloat(discountValue),
        min_order_amount: minOrderAmount ? parseFloat(minOrderAmount) : 0,
        max_discount_amount: maxDiscountAmount ? parseFloat(maxDiscountAmount) : null,
        usage_limit: usageLimit ? parseInt(usageLimit) : null,
        valid_from: validFrom || new Date().toISOString(),
        valid_until: validUntil || null,
        created_by: authResult.user!.id
      })
      .select()
      .single()

    if (error) {
      if (error.code === '23505') {
        return errorResponse('Coupon code already exists', 409)
      }
      return errorResponse('Failed to create coupon', 500)
    }

    return successResponse(coupon, 'Coupon created successfully')
  } catch (error) {
    return errorResponse('Failed to create coupon', 500)
  }
}

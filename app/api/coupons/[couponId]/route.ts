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

const updateCouponSchema = {
  code: { required: false },
  description: { required: false },
  discountType: { required: false, enum: ['PERCENTAGE', 'FIXED'] },
  discountValue: { required: false },
  minOrderAmount: { required: false },
  maxDiscountAmount: { required: false },
  usageLimit: { required: false },
  validFrom: { required: false },
  validUntil: { required: false },
  isActive: { required: false }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { couponId: string } }
) {
  try {
    const { couponId } = params
    if (!validators.uuid(couponId)) {
      return errorResponse('Invalid coupon ID', 400)
    }

    const { data: coupon, error } = await supabaseAdmin
      .from('coupons')
      .select('id, code, description, discount_type, discount_value, min_order_amount, max_discount_amount, usage_limit, used_count, valid_from, valid_until, is_active, created_at, updated_at')
      .eq('id', couponId)
      .single()

    if (error || !coupon) {
      return errorResponse('Coupon not found', 404)
    }

    return successResponse(coupon)
  } catch (error) {
    return errorResponse('Failed to fetch coupon', 500)
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { couponId: string } }
) {
  try {
    logRequest(request, `Update coupon ${params.couponId}`)
    
    const authResult = await withAuth(request, ['superadmin'])
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const { couponId } = params
    if (!validators.uuid(couponId)) {
      return errorResponse('Invalid coupon ID', 400)
    }

    const data = await request.json()
    const validation = validateRequest(updateCouponSchema)(data)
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
      validUntil,
      isActive
    } = data

    const { data: existingCoupon } = await supabaseAdmin
      .from('coupons')
      .select('id')
      .eq('id', couponId)
      .single()

    if (!existingCoupon) {
      return errorResponse('Coupon not found', 404)
    }

    const updates: any = {}
    if (code !== undefined) updates.code = code.toUpperCase()
    if (description !== undefined) updates.description = description
    if (discountType !== undefined) updates.discount_type = discountType
    if (discountValue !== undefined) updates.discount_value = parseFloat(discountValue)
    if (minOrderAmount !== undefined) updates.min_order_amount = parseFloat(minOrderAmount)
    if (maxDiscountAmount !== undefined) updates.max_discount_amount = maxDiscountAmount ? parseFloat(maxDiscountAmount) : null
    if (usageLimit !== undefined) updates.usage_limit = usageLimit ? parseInt(usageLimit) : null
    if (validFrom !== undefined) updates.valid_from = validFrom
    if (validUntil !== undefined) updates.valid_until = validUntil
    if (isActive !== undefined) updates.is_active = isActive

    const { data: coupon, error } = await supabaseAdmin
      .from('coupons')
      .update(updates)
      .eq('id', couponId)
      .select()
      .single()

    if (error) {
      if (error.code === '23505') {
        return errorResponse('Coupon code already exists', 409)
      }
      return errorResponse('Failed to update coupon', 500)
    }

    return successResponse(coupon, 'Coupon updated successfully')
  } catch (error) {
    return errorResponse('Failed to update coupon', 500)
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { couponId: string } }
) {
  try {
    logRequest(request, `Delete coupon ${params.couponId}`)
    
    const authResult = await withAuth(request, ['superadmin'])
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const { couponId } = params
    if (!validators.uuid(couponId)) {
      return errorResponse('Invalid coupon ID', 400)
    }

    // Check if coupon has been used in orders
    const { data: orders } = await supabaseAdmin
      .from('orders')
      .select('id')
      .eq('coupon_id', couponId)
      .limit(1)

    if (orders && orders.length > 0) {
      return errorResponse('Cannot delete coupon that has been used in orders', 400)
    }

    const { error } = await supabaseAdmin
      .from('coupons')
      .delete()
      .eq('id', couponId)

    if (error) {
      return errorResponse('Failed to delete coupon', 500)
    }

    return successResponse(null, 'Coupon deleted successfully')
  } catch (error) {
    return errorResponse('Failed to delete coupon', 500)
  }
}

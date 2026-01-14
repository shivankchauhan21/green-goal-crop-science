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

const updateOrderSchema = {
  status: { 
    required: false, 
    enum: ['PLACED', 'CONFIRMED', 'PACKED', 'BILLED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED']
  },
  notes: { required: false }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { orderId: string } }
) {
  try {
    const authResult = await withAuth(request)
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const { orderId } = params
    if (!validators.uuid(orderId)) {
      return errorResponse('Invalid order ID', 400)
    }

    const user = authResult.user!

    let query = supabaseAdmin
      .from('orders')
      .select('id, order_number, user_id, admin_id, coupon_id, coupon_code, status, subtotal, discount_amount, tax_amount, total_amount, delivery_address, delivery_otp, notes, created_at, updated_at')
      .eq('id', orderId)

    // Role-based access control
    if (user.role === 'user') {
      query = query.eq('user_id', user.id)
    }

    const { data: order, error } = await query.single()

    if (error || !order) {
      return errorResponse('Order not found', 404)
    }

    // Get user details
    const { data: userData } = await supabaseAdmin
      .from('users')
      .select('id, name, phone, email')
      .eq('id', order.user_id)
      .single()

    // Get admin details if exists
    let adminData = null
    if (order.admin_id) {
      const { data: admin } = await supabaseAdmin
        .from('users')
        .select('id, name')
        .eq('id', order.admin_id)
        .single()
      adminData = admin
    }

    // Get order items with product details
    const { data: items } = await supabaseAdmin
      .from('order_items')
      .select('id, product_id, product_name, product_sku, quantity, unit_price, total_price')
      .eq('order_id', orderId)

    const enrichedItems = await Promise.all(
      (items || []).map(async (item) => {
        const { data: product } = await supabaseAdmin
          .from('products')
          .select('id, name, image_url, description')
          .eq('id', item.product_id)
          .single()
        
        return {
          ...item,
          product: product || null
        }
      })
    )

    // Get coupon details if coupon was used
    let couponData = null
    if (order.coupon_id) {
      const { data: coupon } = await supabaseAdmin
        .from('coupons')
        .select('id, code, description, discount_type, discount_value')
        .eq('id', order.coupon_id)
        .single()
      couponData = coupon
    }

    const enrichedOrder = {
      ...order,
      user: userData,
      admin: adminData,
      coupon: couponData,
      order_items: enrichedItems
    }

    return successResponse({ order: enrichedOrder })
  } catch (error) {
    console.error('Order fetch error:', error)
    return errorResponse('Failed to fetch order', 500)
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { orderId: string } }
) {
  try {
    logRequest(request, `Update order ${params.orderId}`)
    
    const authResult = await withAuth(request, ['admin', 'superadmin'])
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const { orderId } = params
    if (!validators.uuid(orderId)) {
      return errorResponse('Invalid order ID', 400)
    }

    const data = await request.json()
    const validation = validateRequest(updateOrderSchema)(data)
    if (!validation.valid) {
      return errorResponse(validation.errors.join(', '), 400)
    }

    const { status, notes } = data

    // Check if order exists
    const { data: existingOrder, error: fetchError } = await supabaseAdmin
      .from('orders')
      .select('id, status, user_id')
      .eq('id', orderId)
      .single()

    if (fetchError || !existingOrder) {
      return errorResponse('Order not found', 404)
    }

    // Validate status transition
    if (status && existingOrder.status === 'CANCELLED') {
      return errorResponse('Cannot update cancelled order', 400)
    }

    if (status && existingOrder.status === 'DELIVERED') {
      return errorResponse('Cannot update delivered order', 400)
    }

    const updates: any = {}
    if (status) updates.status = status
    if (notes !== undefined) updates.notes = notes

    const { error: updateError } = await supabaseAdmin
      .from('orders')
      .update(updates)
      .eq('id', orderId)

    if (updateError) {
      return errorResponse('Failed to update order', 500)
    }

    // Get updated order
    const { data: updatedOrder } = await supabaseAdmin
      .from('orders')
      .select('id, order_number, user_id, admin_id, status, subtotal, tax_amount, total_amount, delivery_address, notes, created_at, updated_at')
      .eq('id', orderId)
      .single()

    // Get user and admin details
    const { data: userData } = await supabaseAdmin
      .from('users')
      .select('id, name, phone')
      .eq('id', updatedOrder.user_id)
      .single()

    let adminData = null
    if (updatedOrder.admin_id) {
      const { data: admin } = await supabaseAdmin
        .from('users')
        .select('id, name')
        .eq('id', updatedOrder.admin_id)
        .single()
      adminData = admin
    }

    const enrichedOrder = {
      ...updatedOrder,
      user: userData,
      admin: adminData
    }

    return successResponse({ order: enrichedOrder }, 'Order updated successfully')
  } catch (error) {
    return errorResponse('Failed to update order', 500)
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { orderId: string } }
) {
  try {
    logRequest(request, `Cancel order ${params.orderId}`)
    
    const authResult = await withAuth(request)
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const { orderId } = params
    if (!validators.uuid(orderId)) {
      return errorResponse('Invalid order ID', 400)
    }

    const user = authResult.user!

    // Check if order exists and user has permission
    let query = supabaseAdmin
      .from('orders')
      .select('id, status, user_id, order_items(product_id, quantity)')
      .eq('id', orderId)

    if (user.role === 'user') {
      query = query.eq('user_id', user.id)
    }

    const { data: order, error: fetchError } = await query.single()

    if (fetchError || !order) {
      return errorResponse('Order not found', 404)
    }

    if (order.status === 'CANCELLED') {
      return errorResponse('Order already cancelled', 400)
    }

    if (['DELIVERED', 'OUT_FOR_DELIVERY'].includes(order.status)) {
      return errorResponse('Cannot cancel order in current status', 400)
    }

    // Cancel order
    const { error: cancelError } = await supabaseAdmin
      .from('orders')
      .update({ status: 'CANCELLED' })
      .eq('id', orderId)

    if (cancelError) {
      return errorResponse('Failed to cancel order', 500)
    }

    // Restore product stock
    for (const item of order.order_items) {
      const { data: currentProduct } = await supabaseAdmin
        .from('products')
        .select('stock')
        .eq('id', item.product_id)
        .single()
      
      if (currentProduct) {
        await supabaseAdmin
          .from('products')
          .update({ 
            stock: currentProduct.stock + item.quantity
          })
          .eq('id', item.product_id)
      }
    }

    return successResponse(null, 'Order cancelled successfully')
  } catch (error) {
    return errorResponse('Failed to cancel order', 500)
  }
}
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

const createOrderSchema = {
  items: { required: true },
  deliveryAddress: { required: true },
  notes: { required: false },
  couponCode: { required: false },
  userId: { required: false } // For admin creating order for user
}

export async function GET(request: NextRequest) {
  try {
    const authResult = await withAuth(request)
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const status = searchParams.get('status')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const offset = (page - 1) * limit

    const user = authResult.user!
    let query = supabaseAdmin
      .from('orders')
      .select('id, order_number, user_id, admin_id, coupon_id, coupon_code, status, subtotal, discount_amount, tax_amount, total_amount, delivery_address, notes, created_at, updated_at', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    // Role-based filtering
    if (user.role === 'user') {
      query = query.eq('user_id', user.id)
    } else if (user.role === 'admin' && userId) {
      query = query.eq('user_id', userId)
    }

    if (status) {
      query = query.eq('status', status)
    }

    const { data: orders, error, count } = await query

    if (error) {
      console.error('Orders fetch error:', error)
      return errorResponse('Failed to fetch orders', 500)
    }

    // Fetch related data separately
    const enrichedOrders = await Promise.all(
      (orders || []).map(async (order) => {
        // Get user details
        const { data: userData } = await supabaseAdmin
          .from('users')
          .select('id, name, phone')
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

        // Get order items
        const { data: items } = await supabaseAdmin
          .from('order_items')
          .select('id, product_id, product_name, product_sku, quantity, unit_price, total_price')
          .eq('order_id', order.id)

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

        return {
          ...order,
          user: userData,
          admin: adminData,
          coupon: couponData,
          order_items: items || []
        }
      })
    )

    return successResponse({ orders: enrichedOrders, total: count || 0, page, limit })
  } catch (error) {
    console.error('Orders API error:', error)
    return errorResponse('Failed to fetch orders', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    logRequest(request, 'Create order')
    
    const authResult = await withAuth(request)
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const data = await request.json()
    const validation = validateRequest(createOrderSchema)(data)
    if (!validation.valid) {
      return errorResponse(validation.errors.join(', '), 400)
    }

    const { items, deliveryAddress, notes, userId: targetUserId } = data
    const user = authResult.user!

    // Determine order user
    let orderUserId = user.id
    let adminId = null

    if (targetUserId && (user.role === 'admin' || user.role === 'superadmin')) {
      orderUserId = targetUserId
      adminId = user.id
    }

    // Validate items and calculate totals
    if (!Array.isArray(items) || items.length === 0) {
      return errorResponse('Order must contain at least one item', 400)
    }

    let subtotal = 0
    const orderItems = []

    for (const item of items) {
      const { productId, quantity } = item
      
      if (!productId || !quantity || quantity <= 0) {
        return errorResponse('Invalid item data', 400)
      }

      // Get product details
      const { data: product, error: productError } = await supabaseAdmin
        .from('products')
        .select('id, name, sku, price, stock')
        .eq('id', productId)
        .single()

      if (productError || !product) {
        return errorResponse(`Product not found: ${productId}`, 404)
      }

      if (product.stock < quantity) {
        return errorResponse(`Insufficient stock for ${product.name}`, 400)
      }

      const itemTotal = product.price * quantity
      subtotal += itemTotal

      orderItems.push({
        product_id: productId,
        product_name: product.name,
        product_sku: product.sku,
        quantity,
        unit_price: product.price
      })
    }

    const taxAmount = subtotal * 0.18 // 18% GST
    const totalAmount = subtotal + taxAmount

    // Create order
    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .insert({
        user_id: orderUserId,
        admin_id: adminId,
        subtotal,
        tax_amount: taxAmount,
        total_amount: totalAmount,
        delivery_address: deliveryAddress,
        notes
      })
      .select('id, order_number, delivery_otp')
      .single()

    if (orderError) {
      return errorResponse('Failed to create order', 500)
    }

    // Create order items
    const orderItemsWithOrderId = orderItems.map(item => ({
      ...item,
      order_id: order.id
    }))

    const { error: itemsError } = await supabaseAdmin
      .from('order_items')
      .insert(orderItemsWithOrderId)

    if (itemsError) {
      // Rollback order
      await supabaseAdmin.from('orders').delete().eq('id', order.id)
      return errorResponse('Failed to create order items', 500)
    }

    // Update product stock
    for (const item of items) {
      const { data: currentProduct } = await supabaseAdmin
        .from('products')
        .select('stock')
        .eq('id', item.productId)
        .single()
      
      if (currentProduct) {
        await supabaseAdmin
          .from('products')
          .update({ 
            stock: currentProduct.stock - item.quantity
          })
          .eq('id', item.productId)
      }
    }

    return successResponse({
      orderId: order.id,
      orderNumber: order.order_number,
      deliveryOtp: order.delivery_otp,
      totalAmount
    }, 'Order created successfully')
  } catch (error) {
    return errorResponse('Failed to create order', 500)
  }
}
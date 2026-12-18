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
  userId: { required: false }
}

export async function GET(request: NextRequest) {
  try {
    const authResult = await withAuth(request)
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const adminId = searchParams.get('adminId')
    const status = searchParams.get('status')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const offset = (page - 1) * limit

    const user = authResult.user!
    let query = supabaseAdmin
      .from('orders')
      .select('id, order_number, user_id, admin_id, coupon_id, coupon_code, status, subtotal, discount_amount, tax_amount, total_amount, delivery_address, notes, created_at, updated_at')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    // Role-based filtering
    if (user.role === 'user') {
      // Users can only see their own orders
      query = query.eq('user_id', user.id)
    } else if (user.role === 'admin') {
      // Admins can only see orders they created (where admin_id = their id)
      query = query.eq('admin_id', user.id)
      
      // If userId is specified, filter by that user (but still only orders created by this admin)
      if (userId) {
        query = query.eq('user_id', userId)
      }
    } else if (user.role === 'superadmin') {
      // Superadmins can see all orders with optional filters
      if (userId) {
        query = query.eq('user_id', userId)
      }
      if (adminId) {
        query = query.eq('admin_id', adminId)
      }
    } else {
      return errorResponse('Invalid user role', 403)
    }

    // Apply status filter if provided
    if (status) {
      query = query.eq('status', status)
    }

    const { data: orders, error } = await query

    if (error) {
      console.error('Orders fetch error:', error)
      return errorResponse('Failed to fetch orders', 500)
    }

    // Enrich orders with related data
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

    return successResponse({ orders: enrichedOrders, page, limit })
  } catch (error) {
    console.error('Orders API error:', error)
    return errorResponse('Failed to fetch orders', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    logRequest(request, 'Create user order')
    
    const authResult = await withAuth(request)
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const data = await request.json()
    const validation = validateRequest(createOrderSchema)(data)
    if (!validation.valid) {
      return errorResponse(validation.errors.join(', '), 400)
    }

    const { items, deliveryAddress, notes, couponCode, userId: targetUserId } = data
    const user = authResult.user!

    // Determine order user and admin
    let orderUserId = user.id
    let adminId = null

    if (targetUserId && (user.role === 'admin' || user.role === 'superadmin')) {
      // Admin/Superadmin creating order for another user
      orderUserId = targetUserId
      adminId = user.id
    } else if (targetUserId && user.role === 'user') {
      return errorResponse('Users cannot create orders for other users', 403)
    }
    // If no targetUserId, user is creating order for themselves (adminId remains null)

    // Validate items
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

    // Validate and apply coupon if provided
    let couponId = null
    let discountAmount = 0
    
    if (couponCode) {
      const { data: coupon, error: couponError } = await supabaseAdmin
        .from('coupons')
        .select('id, code, discount_type, discount_value, min_order_amount, max_discount_amount, usage_limit, used_count, valid_from, valid_until, is_active')
        .eq('code', couponCode.toUpperCase())
        .single()

      if (couponError || !coupon) {
        return errorResponse('Invalid coupon code', 400)
      }

      if (!coupon.is_active) {
        return errorResponse('Coupon is not active', 400)
      }

      const now = new Date()
      if (coupon.valid_from && new Date(coupon.valid_from) > now) {
        return errorResponse('Coupon is not yet valid', 400)
      }

      if (coupon.valid_until && new Date(coupon.valid_until) < now) {
        return errorResponse('Coupon has expired', 400)
      }

      if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
        return errorResponse('Coupon usage limit reached', 400)
      }

      if (coupon.min_order_amount && subtotal < coupon.min_order_amount) {
        return errorResponse(`Minimum order amount of ₹${coupon.min_order_amount} required for this coupon`, 400)
      }

      // Calculate discount
      if (coupon.discount_type === 'PERCENTAGE') {
        discountAmount = (subtotal * coupon.discount_value) / 100
      } else if (coupon.discount_type === 'FIXED') {
        discountAmount = coupon.discount_value
      }

      // Apply max discount limit if set
      if (coupon.max_discount_amount && discountAmount > coupon.max_discount_amount) {
        discountAmount = coupon.max_discount_amount
      }

      // Ensure discount doesn't exceed subtotal
      if (discountAmount > subtotal) {
        discountAmount = subtotal
      }

      couponId = coupon.id
    }

    const taxAmount = (subtotal - discountAmount) * 0.18
    const totalAmount = subtotal - discountAmount + taxAmount

    // Create order
    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .insert({
        user_id: orderUserId,
        admin_id: adminId,
        coupon_id: couponId,
        coupon_code: couponCode?.toUpperCase() || null,
        subtotal,
        discount_amount: discountAmount,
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
      await supabaseAdmin.from('orders').delete().eq('id', order.id)
      return errorResponse('Failed to create order items', 500)
    }

    // Update coupon usage count only after order and items are persisted
    if (couponId) {
      const { data: currentCoupon } = await supabaseAdmin
        .from('coupons')
        .select('used_count')
        .eq('id', couponId)
        .single()
      
      if (currentCoupon) {
        await supabaseAdmin
          .from('coupons')
          .update({ used_count: currentCoupon.used_count + 1 })
          .eq('id', couponId)
      }
    }

    // Update stock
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
      subtotal,
      discountAmount,
      taxAmount,
      totalAmount
    }, 'Order created successfully')
  } catch (error) {
    return errorResponse('Failed to create order', 500)
  }
}
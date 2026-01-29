export interface User {
  id: string
  name: string
  phone: string
  role: string
  is_active: boolean
  zones?: Array<{ id: string; name: string }>
  created_at: string
}

export interface Admin {
  id: string
  name: string
  phone: string
  role: string
  is_active: boolean
  zones?: Array<{ id: string; name: string }>
  created_at: string
}

export interface Order {
  id: string
  order_number: string
  user_id: string
  user?: { id: string; name: string; phone: string }
  admin?: { id: string; name: string }
  status: string
  subtotal: number
  discount_amount?: number
  tax_amount: number
  total_amount: number
  delivery_address: string
  coupon_id?: string
  coupon_code?: string
  coupon?: {
    id: string
    code: string
    description: string
    discount_type: string
    discount_value: number
  }
  notes?: string
  created_at: string
  order_items?: Array<{
    id: string
    product_name: string
    quantity: number
    unit_price: number
    total_price: number
  }>
}

export interface Coupon {
  id: string
  code: string
  description?: string
  discount_type: 'PERCENTAGE' | 'FIXED'
  discount_value: number
  min_order_amount?: number
  max_discount_amount?: number
  usage_limit?: number
  used_count: number
  valid_from: string
  valid_until?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface CouponFormData {
  code: string
  description?: string
  discountType: 'PERCENTAGE' | 'FIXED'
  discountValue: number
  minOrderAmount?: number
  maxDiscountAmount?: number
  usageLimit?: number
  validFrom?: string
  validUntil?: string
}

export interface Zone {
  id: string
  name: string
}

export interface PaginationState {
  page: number
  total: number
  loading: boolean
}
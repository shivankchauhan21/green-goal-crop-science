'use client'

import { useState, useEffect } from 'react'
import { Search, Package, Clock, CheckCircle, XCircle, Eye, ChevronRight, Calendar, IndianRupee, Tag } from 'lucide-react'
import { ordersApi } from '@/lib/api/orders'

interface OrderItem {
  id: string
  product_id: string
  product_name: string
  product_sku: string
  quantity: number
  unit_price: number
  total_price: number
}

interface Order {
  id: string
  order_number: string
  user_id: string
  admin_id?: string
  coupon_id?: string
  coupon_code?: string
  status: string
  subtotal: number
  discount_amount?: number
  tax_amount: number
  total_amount: number
  delivery_address: any
  notes?: string
  created_at: string
  updated_at: string
  order_items: OrderItem[]
  coupon?: {
    id: string
    code: string
    description: string
    discount_type: string
    discount_value: number
  }
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  useEffect(() => {
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    try {
      setLoading(true)
      console.log('Fetching orders...')
      const result = await ordersApi.getUserOrders()
      console.log('Orders result:', result)
      if (result.success && result.data?.orders) {
        setOrders(result.data.orders)
      } else {
        setOrders([])
      }
    } catch (err) {
      console.error('Orders fetch error:', err)
      setOrders([])
    } finally {
      setLoading(false)
    }
  }

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.order_number?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'ALL' || order.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PLACED': return <Clock className="w-4 h-4 text-yellow-500" />
      case 'CONFIRMED': return <CheckCircle className="w-4 h-4 text-blue-500" />
      case 'PACKED': return <Package className="w-4 h-4 text-purple-500" />
      case 'OUT_FOR_DELIVERY': return <Package className="w-4 h-4 text-orange-500" />
      case 'DELIVERED': return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'CANCELLED': return <XCircle className="w-4 h-4 text-red-500" />
      default: return <Clock className="w-4 h-4 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PLACED': return 'bg-yellow-100 text-yellow-800'
      case 'CONFIRMED': return 'bg-blue-100 text-blue-800'
      case 'PACKED': return 'bg-purple-100 text-purple-800'
      case 'OUT_FOR_DELIVERY': return 'bg-orange-100 text-orange-800'
      case 'DELIVERED': return 'bg-green-100 text-green-800'
      case 'CANCELLED': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4">
        <h1 className="text-xl font-semibold text-gray-900">Your Orders</h1>
      </div>

      {/* Search and Filter */}
      <div className="bg-white border-b border-gray-200 p-4 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search orders..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        >
          <option value="ALL">All Orders</option>
          <option value="PLACED">Placed</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="PACKED">Packed</option>
          <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
          <option value="DELIVERED">Delivered</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {/* Orders List */}
      <div className="p-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            <p className="mt-3 text-gray-600">Loading orders...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Package className="w-16 h-16 text-gray-300 mb-4" />
            <p className="text-gray-500 text-center">No orders found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredOrders.map((order) => (
              <div key={order.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                {/* Order Header */}
                <div className="p-4 border-b border-gray-100">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {new Date(order.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </span>
                    </div>
                    <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                      {getStatusIcon(order.status)}
                      <span>{order.status.replace('_', ' ')}</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Order #{order.order_number}</p>
                      <div className="flex items-center space-x-1 mt-1">
                        <IndianRupee className="w-4 h-4 text-gray-900" />
                        <span className="text-lg font-semibold text-gray-900">
                          {order.total_amount.toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="flex items-center space-x-1 text-primary-600 hover:text-primary-700 font-medium"
                    >
                      <span className="text-sm">View Details</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Order Items Preview */}
                <div className="p-4">
                  <div className="space-y-2">
                    {order.order_items.slice(0, 2).map((item, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {item.product_name}
                          </p>
                          <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                        </div>
                        <p className="text-sm font-medium text-gray-900 ml-2">
                          ₹{(item.unit_price * item.quantity).toLocaleString()}
                        </p>
                      </div>
                    ))}
                    {order.order_items.length > 2 && (
                      <p className="text-xs text-gray-500 pt-1">
                        +{order.order_items.length - 2} more items
                      </p>
                    )}
                    {order.coupon_code && (
                      <div className="pt-2 border-t border-gray-100">
                        <div className="flex items-center space-x-1 text-green-600">
                          <Tag className="w-3 h-3" />
                          <span className="text-xs font-medium">{order.coupon_code}</span>
                          {order.discount_amount && (
                            <span className="text-xs">(-₹{order.discount_amount.toFixed(2)})</span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 py-4">
            <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => setSelectedOrder(null)} />
            <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-hidden">
              {/* Header */}
              <div className="bg-white px-4 py-4 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-gray-900">Order Details</h3>
                  <button onClick={() => setSelectedOrder(null)} className="text-gray-400 hover:text-gray-600">
                    <XCircle className="w-6 h-6" />
                  </button>
                </div>
              </div>
              
              {/* Content */}
              <div className="bg-white px-4 py-4 overflow-y-auto" style={{maxHeight: 'calc(90vh - 80px)'}}>
                {/* Order Info Cards */}
                <div className="space-y-3 mb-6">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500 mb-1">Order Number</p>
                    <p className="font-semibold text-gray-900">{selectedOrder.order_number}</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500 mb-1">Status</p>
                      <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedOrder.status)}`}>
                        {getStatusIcon(selectedOrder.status)}
                        <span>{selectedOrder.status.replace('_', ' ')}</span>
                      </span>
                    </div>
                    
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500 mb-1">Order Date</p>
                      <p className="font-semibold text-gray-900 text-sm">
                        {new Date(selectedOrder.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                  
                  <div className="bg-primary-50 rounded-lg p-3">
                    <p className="text-xs text-primary-600 mb-1">Total Amount</p>
                    <div className="flex items-center space-x-1">
                      <IndianRupee className="w-5 h-5 text-primary-600" />
                      <p className="text-xl font-bold text-primary-600">
                        {selectedOrder.total_amount.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
                
                {/* Order Items */}
                <div>
                  <h4 className="text-sm font-semibold text-gray-900 mb-3">Order Items ({selectedOrder.order_items.length})</h4>
                  <div className="space-y-3">
                    {selectedOrder.order_items.map((item, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-3">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <p className="font-medium text-gray-900 text-sm leading-tight">
                              {item.product_name}
                            </p>
                            <div className="flex items-center space-x-4 mt-2">
                              <span className="text-xs text-gray-500">
                                Qty: <span className="font-medium text-gray-700">{item.quantity}</span>
                              </span>
                              <span className="text-xs text-gray-500">
                                Rate: <span className="font-medium text-gray-700">₹{item.unit_price.toLocaleString()}</span>
                              </span>
                            </div>
                          </div>
                          <div className="text-right ml-3">
                            <p className="font-semibold text-gray-900">₹{(item.unit_price * item.quantity).toLocaleString()}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Price Breakdown */}
                <div className="mt-6 bg-gray-50 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-gray-900 mb-3">Price Details</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>Subtotal</span>
                      <span>₹{selectedOrder.subtotal.toLocaleString()}</span>
                    </div>
                    {selectedOrder.discount_amount && selectedOrder.discount_amount > 0 && (
                      <div className="flex justify-between text-sm text-green-600">
                        <div className="flex items-center space-x-1">
                          <Tag className="w-3 h-3" />
                          <span>Discount {selectedOrder.coupon_code && `(${selectedOrder.coupon_code})`}</span>
                        </div>
                        <span>- ₹{selectedOrder.discount_amount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>GST (18%)</span>
                      <span>₹{selectedOrder.tax_amount.toFixed(2)}</span>
                    </div>
                    <div className="border-t border-gray-200 pt-2 flex justify-between items-center">
                      <span className="font-semibold text-gray-900">Total Amount</span>
                      <span className="text-lg font-bold text-primary-600">₹{selectedOrder.total_amount.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
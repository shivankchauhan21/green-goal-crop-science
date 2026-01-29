'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/DashboardLayout'
import { Pagination } from '@/components/Pagination'
import { Search, Filter, Eye, Package, Calendar, Phone, Users, MapPin, XCircle } from 'lucide-react'
import { LoadingSpinner, TableLoadingSkeleton } from '@/components/LoadingSpinner'
import { useAppSelector } from '@/lib/store/hooks'
import { Order } from '../types'
import { getAuthHeaders } from '../utils'

export default function OrdersManagement() {
  const router = useRouter()
  const { isAuthenticated, userRole } = useAppSelector(state => state.auth)
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)
  const [modalLoading, setModalLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  
  // Modal states
  const [showOrderModal, setShowOrderModal] = useState(false)
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  const orderStatuses = ['PLACED', 'CONFIRMED', 'PACKED', 'BILLED', 'OUT_FOR_DELIVERY', 'DELIVERED']
  const statusColors = {
    'PLACED': 'bg-yellow-100 text-yellow-800',
    'CONFIRMED': 'bg-blue-100 text-blue-800',
    'PACKED': 'bg-purple-100 text-purple-800',
    'BILLED': 'bg-orange-100 text-orange-800',
    'OUT_FOR_DELIVERY': 'bg-indigo-100 text-indigo-800',
    'DELIVERED': 'bg-green-100 text-green-800',
    'CANCELLED': 'bg-red-100 text-red-800'
  }

  useEffect(() => {
    if (!isAuthenticated || userRole !== 'superadmin') {
      router.push('/auth')
    } else {
      fetchOrders()
    }
  }, [isAuthenticated, userRole, router, page, statusFilter])

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const statusParam = statusFilter !== 'all' ? `&status=${statusFilter}` : ''
      const response = await fetch(`/api/orders?page=${page}&limit=30${statusParam}`, {
        headers: getAuthHeaders()
      })
      const data = await response.json()
      
      if (data.success) {
        setOrders(data.data.orders || [])
        setTotal(data.data.total || 0)
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchOrderDetails = async (orderId: string) => {
    setShowOrderModal(true)
    setModalLoading(true)
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        headers: getAuthHeaders()
      })
      
      const data = await response.json()
      if (data.success) {
        setSelectedOrder(data.data.order)
      }
    } catch (error) {
      console.error('Failed to fetch order details:', error)
    } finally {
      setModalLoading(false)
    }
  }

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    setLoading(true)
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: newStatus })
      })
      
      if (response.ok) {
        await fetchOrders()
        setSelectedOrder(null)
        setShowOrderModal(false)
      }
    } catch (error) {
      console.error('Failed to update order status:', error)
    } finally {
      setLoading(false)
    }
  }

  const cancelOrder = async () => {
    if (!selectedOrder) return
    
    setLoading(true)
    try {
      const response = await fetch(`/api/orders/${selectedOrder.id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      })
      
      if (response.ok) {
        await fetchOrders()
        setShowCancelModal(false)
        setShowOrderModal(false)
        setSelectedOrder(null)
      }
    } catch (error) {
      console.error('Failed to cancel order:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.order_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.user?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesSearch
  })

  return (
    <DashboardLayout title="Orders Management">
      {loading && orders.length === 0 ? (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Orders Management</h2>
          </div>
          <div className="flex space-x-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search orders by number or customer..."
                disabled
                className="pl-10 pr-4 py-2 border rounded-lg w-full bg-gray-100"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <select
                disabled
                className="pl-10 pr-8 py-2 border rounded-lg appearance-none bg-gray-100"
              >
                <option>All Status</option>
              </select>
            </div>
          </div>
          <TableLoadingSkeleton />
        </div>
      ) : (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">Orders Management</h2>
        </div>
        
        <div className="flex space-x-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search orders by number or customer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border rounded-lg w-full"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="pl-10 pr-8 py-2 border rounded-lg appearance-none bg-white"
            >
              <option value="all">All Status</option>
              {orderStatuses.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredOrders.map(order => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                        <Package className="w-4 h-4 text-green-600" />
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">{order.order_number}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{order.user?.name || 'Unknown'}</div>
                      <div className="text-sm text-gray-500">{order.user?.phone}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">₹{order.total_amount?.toLocaleString()}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      statusColors[order.status as keyof typeof statusColors] || 'bg-gray-100 text-gray-800'
                    }`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-500">
                      <Calendar className="w-4 h-4 mr-1" />
                      {new Date(order.created_at).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <button
                      onClick={() => fetchOrderDetails(order.id)}
                      className="inline-flex items-center px-3 py-1 rounded-md text-sm font-medium bg-blue-100 text-blue-700 hover:bg-blue-200"
                    >
                      <Eye className="w-4 h-4 mr-1" /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          <Pagination
            currentPage={page}
            totalItems={total}
            itemsPerPage={30}
            onPageChange={setPage}
            itemName="orders"
          />
        </div>

        {/* Order Details Modal */}
        {showOrderModal && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4">
              <div className="fixed inset-0 bg-black opacity-50" onClick={() => setShowOrderModal(false)}></div>
              <div className="bg-white rounded-lg p-6 w-full max-w-4xl relative z-10 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-semibold">Order Details</h3>
                  <button
                    onClick={() => setShowOrderModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XCircle className="w-6 h-6" />
                  </button>
                </div>
                
                {modalLoading ? (
                  <div className="flex items-center justify-center h-64">
                    <LoadingSpinner size="lg" text="Loading order details..." />
                  </div>
                ) : selectedOrder ? (
                  <>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Order Info */}
                      <div className="space-y-4">
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <h4 className="font-medium text-gray-900 mb-3">Order Information</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-gray-600">Order Number:</span>
                              <span className="font-medium">{selectedOrder.order_number}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Status:</span>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                statusColors[selectedOrder.status as keyof typeof statusColors] || 'bg-gray-100 text-gray-800'
                              }`}>
                                {selectedOrder.status}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Order Date:</span>
                              <span>{new Date(selectedOrder.created_at).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>

                        {/* Customer Info */}
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <h4 className="font-medium text-gray-900 mb-3">Customer Information</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex items-center">
                              <Users className="w-4 h-4 text-gray-400 mr-2" />
                              <span>{selectedOrder.user?.name || 'Unknown'}</span>
                            </div>
                            <div className="flex items-center">
                              <Phone className="w-4 h-4 text-gray-400 mr-2" />
                              <span>{selectedOrder.user?.phone}</span>
                            </div>
                            <div className="flex items-start">
                              <MapPin className="w-4 h-4 text-gray-400 mr-2 mt-0.5" />
                              <span className="text-gray-600">{selectedOrder.delivery_address}</span>
                            </div>
                          </div>
                        </div>

                        {/* Admin Info */}
                        {selectedOrder.admin && (
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <h4 className="font-medium text-gray-900 mb-3">Handled By</h4>
                            <div className="text-sm">
                              <div className="flex items-center">
                                <Users className="w-4 h-4 text-gray-400 mr-2" />
                                <span>{selectedOrder.admin.name}</span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Order Items & Billing */}
                      <div className="space-y-4">
                        {/* Order Items */}
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <h4 className="font-medium text-gray-900 mb-3">Order Items</h4>
                          <div className="space-y-2">
                            {selectedOrder.order_items?.map(item => (
                              <div key={item.id} className="flex justify-between items-center py-2 border-b border-gray-200 last:border-0">
                                <div>
                                  <div className="text-sm font-medium">{item.product_name}</div>
                                  <div className="text-xs text-gray-500">Qty: {item.quantity} × ₹{item.unit_price}</div>
                                </div>
                                <div className="text-sm font-medium">₹{(item.quantity * item.unit_price).toLocaleString()}</div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Billing Summary */}
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <h4 className="font-medium text-gray-900 mb-3">Billing Summary</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-gray-600">Subtotal:</span>
                              <span>₹{selectedOrder.subtotal?.toLocaleString()}</span>
                            </div>
                            {selectedOrder.coupon && selectedOrder.discount_amount && (
                              <div className="flex justify-between text-green-600">
                                <span>Coupon ({selectedOrder.coupon.code}):</span>
                                <span>-₹{selectedOrder.discount_amount?.toLocaleString()}</span>
                              </div>
                            )}
                            <div className="flex justify-between">
                              <span className="text-gray-600">Tax (GST):</span>
                              <span>₹{selectedOrder.tax_amount?.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between font-medium text-base border-t border-gray-300 pt-2">
                              <span>Total Amount:</span>
                              <span>₹{selectedOrder.total_amount?.toLocaleString()}</span>
                            </div>
                          </div>
                        </div>

                        {/* Notes */}
                        {selectedOrder.notes && (
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <h4 className="font-medium text-gray-900 mb-2">Notes</h4>
                            <p className="text-sm text-gray-600">{selectedOrder.notes}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-6 pt-6 border-t border-gray-200 space-y-4">
                      {/* Cancel Order Button */}
                      <div className="flex justify-start">
                        <button
                          onClick={() => setShowCancelModal(true)}
                          disabled={loading || selectedOrder.status === 'CANCELLED'}
                          className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium bg-red-100 text-red-700 hover:bg-red-200 disabled:opacity-50"
                        >
                          <XCircle className="w-4 h-4 mr-1" />
                          {selectedOrder.status === 'CANCELLED' ? 'Already Cancelled' : 'Cancel Order'}
                        </button>
                      </div>

                      {/* Status Update Section */}
                      {!['DELIVERED', 'CANCELLED'].includes(selectedOrder.status) && (
                        <div>
                          <h4 className="font-medium text-gray-900 mb-3">Update Order Status</h4>
                          <div className="flex flex-wrap gap-2">
                            {orderStatuses.map(status => {
                              const currentIndex = orderStatuses.indexOf(selectedOrder.status)
                              const statusIndex = orderStatuses.indexOf(status)
                              const isNext = statusIndex === currentIndex + 1
                              const isCurrent = status === selectedOrder.status
                              
                              if (isCurrent) return null
                              
                              return (
                                <button
                                  key={status}
                                  onClick={() => updateOrderStatus(selectedOrder.id, status)}
                                  disabled={loading || (!isNext && statusIndex > currentIndex + 1)}
                                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                    isNext
                                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                                      : statusIndex <= currentIndex
                                      ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                  } disabled:opacity-50`}
                                >
                                  {loading ? <LoadingSpinner size="sm" /> : `Mark as ${status}`}
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-center h-64">
                    <div className="text-lg text-gray-500">Failed to load order details</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Cancel Order Confirmation Modal */}
        {showCancelModal && selectedOrder && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4">
              <div className="fixed inset-0 bg-black opacity-50" onClick={() => setShowCancelModal(false)}></div>
              <div className="bg-white rounded-lg p-6 w-full max-w-md relative z-10">
                <h3 className="text-lg font-semibold mb-4">Confirm Cancel Order</h3>
                <p className="text-sm text-gray-600 mb-6">
                  Are you sure you want to cancel order "{selectedOrder.order_number}"? This action cannot be undone.
                </p>
                
                <div className="flex space-x-3">
                  <button
                    onClick={cancelOrder}
                    disabled={loading}
                    className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 disabled:opacity-50"
                  >
                    {loading ? <LoadingSpinner size="sm" /> : 'Cancel Order'}
                  </button>
                  <button
                    onClick={() => setShowCancelModal(false)}
                    className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      )}
    </DashboardLayout>
  )
}
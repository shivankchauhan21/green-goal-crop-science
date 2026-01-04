'use client'

import { X, Download, MessageCircle, Eye } from 'lucide-react'
import { Order, products } from '@/lib/data'
import { OrderStepper } from './OrderStepper'

interface OrderDrawerProps {
  order: Order | null
  isOpen: boolean
  onClose: () => void
}

export function OrderDrawer({ order, isOpen, onClose }: OrderDrawerProps) {
  if (!isOpen || !order) return null

  const orderProducts = order.items.map(item => {
    const product = products.find(p => p.id === item.productId)
    return { ...item, product }
  })

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      
      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-xl">
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-4 border-b">
            <h2 className="text-lg font-semibold">Order Details</h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {/* Order Info */}
            <div>
              <h3 className="font-medium mb-2">Order Information</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Order ID:</span>
                  <span className="font-medium">{order.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Customer:</span>
                  <span className="font-medium">{order.userName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Sales Rep:</span>
                  <span className="font-medium">{order.adminName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Amount:</span>
                  <span className="font-medium">₹{order.amount.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Products */}
            <div>
              <h3 className="font-medium mb-2">Products</h3>
              <div className="space-y-2">
                {orderProducts.map((item, index) => (
                  <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                    <div>
                      <p className="font-medium text-sm">{item.product?.name}</p>
                      <p className="text-xs text-gray-600">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-medium">₹{(item.price * item.quantity).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Status */}
            <div>
              <h3 className="font-medium mb-2">Order Status</h3>
              <OrderStepper currentStatus={order.status} />
            </div>

            {/* Delivery OTP */}
            {order.status === 'OUT_FOR_DELIVERY' && (
              <div>
                <h3 className="font-medium mb-2">Delivery OTP</h3>
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-800">OTP: ****</p>
                  <p className="text-xs text-yellow-600 mt-1">Share with delivery person</p>
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="p-4 border-t space-y-2">
            <button className="btn-primary w-full flex items-center justify-center space-x-2">
              <Download className="w-4 h-4" />
              <span>Download Invoice</span>
            </button>
            <button className="btn-secondary w-full flex items-center justify-center space-x-2">
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Customer</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
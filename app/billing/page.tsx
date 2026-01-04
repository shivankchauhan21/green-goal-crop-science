'use client'

import { useState } from 'react'
import { DashboardLayout } from '@/components/DashboardLayout'
import { Download, MessageCircle, Eye, CheckCircle } from 'lucide-react'
import { products } from '@/lib/data'

export default function BillingPage() {
  const [showInvoice, setShowInvoice] = useState(false)
  const [otpGenerated, setOtpGenerated] = useState(false)

  const mockOrder = {
    id: 'ORD003',
    customerName: 'Rajesh Agro Store',
    customerPhone: '+919876543210',
    items: [
      { productId: '1', quantity: 2, price: 450 },
      { productId: '3', quantity: 5, price: 280 }
    ],
    subtotal: 2300,
    tax: 414,
    total: 2714,
    deliveryOtp: '9012'
  }

  const orderProducts = mockOrder.items.map(item => {
    const product = products.find(p => p.id === item.productId)
    return { ...item, product }
  })

  const generateOtp = () => {
    setOtpGenerated(true)
  }

  return (
    <DashboardLayout title="Billing & Invoice">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Order Summary */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Order Summary</h3>
          <div className="space-y-2 text-sm mb-4">
            <div className="flex justify-between">
              <span className="text-gray-600">Order ID:</span>
              <span className="font-medium">{mockOrder.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Customer:</span>
              <span className="font-medium">{mockOrder.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Phone:</span>
              <span className="font-medium">{mockOrder.customerPhone}</span>
            </div>
          </div>

          {/* Products */}
          <div className="border-t pt-4">
            <h4 className="font-medium mb-3">Products</h4>
            <div className="space-y-2">
              {orderProducts.map((item, index) => (
                <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                  <div>
                    <p className="font-medium text-sm">{item.product?.name}</p>
                    <p className="text-xs text-gray-600">
                      {item.quantity} × ₹{item.price} = ₹{item.quantity * item.price}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Totals */}
          <div className="border-t pt-4 mt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span>Subtotal:</span>
              <span>₹{mockOrder.subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Tax (18%):</span>
              <span>₹{mockOrder.tax.toLocaleString()}</span>
            </div>
            <div className="flex justify-between font-semibold text-lg border-t pt-2">
              <span>Total:</span>
              <span>₹{mockOrder.total.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => setShowInvoice(true)}
            className="btn-secondary flex items-center justify-center space-x-2"
          >
            <Eye className="w-4 h-4" />
            <span>Preview Invoice</span>
          </button>
          <button className="btn-secondary flex items-center justify-center space-x-2">
            <Download className="w-4 h-4" />
            <span>Download PDF</span>
          </button>
        </div>

        {/* OTP Generation */}
        <div className="card">
          <h3 className="font-semibold mb-4">Delivery OTP</h3>
          {!otpGenerated ? (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                Generate OTP for delivery verification
              </p>
              <button
                onClick={generateOtp}
                className="btn-primary w-full"
              >
                Generate Delivery OTP
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center space-x-2 text-green-600">
                <CheckCircle className="w-5 h-5" />
                <span className="font-medium">OTP Generated Successfully</span>
              </div>
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-800 mb-2">
                  Delivery OTP: <span className="font-mono font-bold text-lg">{mockOrder.deliveryOtp}</span>
                </p>
                <div className="flex items-center space-x-2 text-sm text-green-600">
                  <MessageCircle className="w-4 h-4" />
                  <span>OTP sent to customer via WhatsApp</span>
                </div>
              </div>
              <button className="btn-primary w-full">
                Mark as Out for Delivery
              </button>
            </div>
          )}
        </div>

        {/* Invoice Preview Modal */}
        {showInvoice && (
          <div className="fixed inset-0 z-50 overflow-hidden">
            <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setShowInvoice(false)} />
            <div className="absolute inset-4 bg-white rounded-lg shadow-xl overflow-hidden">
              <div className="flex flex-col h-full">
                <div className="p-4 border-b flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Invoice Preview</h3>
                  <button
                    onClick={() => setShowInvoice(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    ×
                  </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6">
                  {/* Invoice Content */}
                  <div className="max-w-md mx-auto bg-white">
                    <div className="text-center mb-6">
                      <h2 className="text-xl font-bold">Green Goal Crop Science</h2>
                      <p className="text-sm text-gray-600">B2B Pesticide Marketplace</p>
                      <p className="text-sm text-gray-600">Invoice #{mockOrder.id}</p>
                    </div>

                    <div className="mb-6">
                      <h3 className="font-semibold mb-2">Bill To:</h3>
                      <p className="text-sm">{mockOrder.customerName}</p>
                      <p className="text-sm">{mockOrder.customerPhone}</p>
                    </div>

                    <div className="mb-6">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left py-2">Item</th>
                            <th className="text-right py-2">Qty</th>
                            <th className="text-right py-2">Amount</th>
                          </tr>
                        </thead>
                        <tbody>
                          {orderProducts.map((item, index) => (
                            <tr key={index} className="border-b">
                              <td className="py-2">{item.product?.name}</td>
                              <td className="text-right py-2">{item.quantity}</td>
                              <td className="text-right py-2">₹{(item.quantity * item.price).toLocaleString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span>Subtotal:</span>
                        <span>₹{mockOrder.subtotal.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Tax (18%):</span>
                        <span>₹{mockOrder.tax.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between font-bold text-lg border-t pt-2">
                        <span>Total:</span>
                        <span>₹{mockOrder.total.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
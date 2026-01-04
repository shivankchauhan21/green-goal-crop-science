'use client'

import { useState } from 'react'
import { DashboardLayout } from '@/components/DashboardLayout'
import { OrderStepper } from '@/components/OrderStepper'
import { CheckCircle, MessageCircle, DollarSign } from 'lucide-react'

export default function DeliveryPage() {
  const [otp, setOtp] = useState('')
  const [paymentAmount, setPaymentAmount] = useState('')
  const [paymentMode, setPaymentMode] = useState('cash')
  const [isDelivered, setIsDelivered] = useState(false)

  const mockOrder = {
    id: 'ORD002',
    customerName: 'Sharma Seeds',
    amount: 1600,
    status: 'OUT_FOR_DELIVERY' as const,
    deliveryOtp: '5678'
  }

  const handleDeliveryConfirm = () => {
    if (otp === mockOrder.deliveryOtp) {
      setIsDelivered(true)
    }
  }

  return (
    <DashboardLayout title="Delivery & Payment">
      <div className="max-w-md mx-auto space-y-6">
        {!isDelivered ? (
          <>
            {/* Order Info */}
            <div className="card">
              <h3 className="font-semibold mb-4">Order Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Order ID:</span>
                  <span className="font-medium">{mockOrder.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Customer:</span>
                  <span className="font-medium">{mockOrder.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Amount:</span>
                  <span className="font-medium">₹{mockOrder.amount.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* OTP Verification */}
            <div className="card">
              <h3 className="font-semibold mb-4">Delivery Confirmation</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Enter OTP from Customer
                  </label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter 4-digit OTP"
                    className="input-field text-center text-2xl tracking-widest"
                    maxLength={4}
                  />
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <MessageCircle className="w-4 h-4" />
                  <span>OTP sent to customer via WhatsApp</span>
                </div>
                <button
                  onClick={handleDeliveryConfirm}
                  disabled={otp.length !== 4}
                  className="btn-primary w-full disabled:opacity-50"
                >
                  Confirm Delivery
                </button>
              </div>
            </div>

            {/* Order Status */}
            <div className="card">
              <h3 className="font-semibold mb-4">Order Status</h3>
              <OrderStepper currentStatus={mockOrder.status} />
            </div>
          </>
        ) : (
          <>
            {/* Delivery Success */}
            <div className="card text-center">
              <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-green-800 mb-2">Delivery Confirmed!</h3>
              <p className="text-gray-600">Order {mockOrder.id} has been successfully delivered</p>
            </div>

            {/* Payment Collection */}
            <div className="card">
              <h3 className="font-semibold mb-4 flex items-center space-x-2">
                <DollarSign className="w-5 h-5" />
                <span>Collect Payment</span>
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Amount Collected
                  </label>
                  <input
                    type="number"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    placeholder="Enter amount"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Mode
                  </label>
                  <select
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                    className="input-field"
                  >
                    <option value="cash">Cash</option>
                    <option value="upi">UPI</option>
                    <option value="cheque">Cheque</option>
                  </select>
                </div>
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    Outstanding Balance: ₹{mockOrder.amount.toLocaleString()}
                  </p>
                </div>
                <button className="btn-primary w-full">
                  Record Payment
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  )
}
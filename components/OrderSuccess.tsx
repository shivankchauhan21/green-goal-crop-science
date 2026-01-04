'use client'

import { CheckCircle, MessageCircle } from 'lucide-react'

interface OrderSuccessProps {
  isOpen: boolean
  onClose: () => void
  orderId?: string
  contextUser?: string
}

export function OrderSuccess({ isOpen, onClose, orderId, contextUser }: OrderSuccessProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      
      <div className="absolute inset-4 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full">
          <div className="text-center">
            <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-green-800 mb-2">Order Placed Successfully!</h3>
            {orderId && (
              <p className="text-gray-600 mb-4">Order ID: {orderId}</p>
            )}
            {contextUser && (
              <p className="text-gray-600 mb-4">Order placed for: {contextUser}</p>
            )}
            
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <div className="flex items-center space-x-2 text-green-800">
                <MessageCircle className="w-5 h-5" />
                <span className="font-medium">WhatsApp Notification</span>
              </div>
              <p className="text-sm text-green-700 mt-2">
                {contextUser ? 'Customer' : 'You'} will receive invoice & delivery OTP on WhatsApp
              </p>
            </div>

            <button
              onClick={onClose}
              className="btn-primary w-full"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
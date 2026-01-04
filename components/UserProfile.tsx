'use client'

import { X, FileText, CreditCard, DollarSign, User } from 'lucide-react'
import { Order, orders } from '@/lib/data'
import { OrderTable } from './OrderTable'

interface UserProfileProps {
  isOpen: boolean
  onClose: () => void
  onViewOrder: (order: Order) => void
}

export function UserProfile({ isOpen, onClose, onViewOrder }: UserProfileProps) {
  if (!isOpen) return null

  const userOrders = orders.filter(order => order.userName === 'Rajesh Agro Store')
  const deliveredOrders = userOrders.filter(o => o.status === 'DELIVERED')
  const outstandingBalance = userOrders
    .filter(o => o.status !== 'DELIVERED')
    .reduce((sum, order) => sum + order.amount, 0)

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      
      <div className="absolute right-0 top-0 h-full w-full max-w-2xl bg-white shadow-xl">
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-4 border-b">
            <h2 className="text-lg font-semibold flex items-center space-x-2">
              <User className="w-5 h-5" />
              <span>Profile & Settings</span>
            </h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            <div className="card">
              <h3 className="font-semibold mb-4">Profile Information</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Shop Name:</span>
                  <span className="font-medium">Rajesh Agro Store</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Phone:</span>
                  <span className="font-medium">+91 9876543210</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Zone:</span>
                  <span className="font-medium">North Delhi</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Sales Rep:</span>
                  <span className="font-medium">Amit Kumar</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="card text-center">
                <FileText className="w-8 h-8 text-primary-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-gray-900">{userOrders.length}</p>
                <p className="text-sm text-gray-600">Total Orders</p>
              </div>
              <div className="card text-center">
                <CreditCard className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-gray-900">{deliveredOrders.length}</p>
                <p className="text-sm text-gray-600">Completed Orders</p>
              </div>
              <div className="card text-center">
                <DollarSign className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-gray-900">₹{outstandingBalance.toLocaleString()}</p>
                <p className="text-sm text-gray-600">Outstanding</p>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Order History</h3>
              <OrderTable
                orders={userOrders}
                onViewOrder={onViewOrder}
                showFilters={false}
              />
            </div>

            <div className="card">
              <h3 className="font-semibold mb-4">Recent Invoices</h3>
              <div className="space-y-2">
                {deliveredOrders.slice(0, 3).map(order => (
                  <div key={order.id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                    <div>
                      <p className="font-medium text-sm">{order.id}</p>
                      <p className="text-xs text-gray-600">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">₹{order.amount.toLocaleString()}</p>
                      <button className="text-xs text-primary-600 hover:underline">
                        Download
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <h3 className="font-semibold mb-4">Payment History</h3>
              <div className="space-y-2">
                {deliveredOrders.slice(0, 3).map(order => (
                  <div key={order.id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                    <div>
                      <p className="font-medium text-sm">Payment for {order.id}</p>
                      <p className="text-xs text-gray-600">Cash Payment</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-green-600">₹{order.amount.toLocaleString()}</p>
                      <p className="text-xs text-gray-600">Paid</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
'use client'

import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { Coupon } from '@/lib/api/coupons'

interface CouponsManagementProps {
  coupons: Coupon[]
}

export function CouponsManagement({ coupons }: CouponsManagementProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedCode(code)
      setTimeout(() => setCopiedCode(null), 2000)
    } catch (error) {
      console.error('Failed to copy code:', error)
    }
  }

  const activeCoupons = coupons.filter(c => c.is_active)

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="p-4 border-b">
          <h3 className="text-lg font-semibold">Available Coupons ({activeCoupons.length})</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-3 sm:p-4">Code</th>
                <th className="text-left p-3 sm:p-4 hidden sm:table-cell">Description</th>
                <th className="text-left p-3 sm:p-4">Discount</th>
                <th className="text-left p-3 sm:p-4 hidden md:table-cell">Min Order</th>
                <th className="text-left p-3 sm:p-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {activeCoupons.map(coupon => (
                <tr key={coupon.id} className="border-b hover:bg-gray-50">
                  <td className="p-3 sm:p-4">
                    <div className="flex items-center space-x-2">
                      <code className="bg-gray-100 px-2 py-1 rounded text-xs font-mono">
                        {coupon.code}
                      </code>
                      <button
                        onClick={() => handleCopyCode(coupon.code)}
                        className="p-1 hover:bg-gray-200 rounded"
                      >
                        {copiedCode === coupon.code ? (
                          <Check className="w-3 h-3 text-green-600" />
                        ) : (
                          <Copy className="w-3 h-3 text-gray-500" />
                        )}
                      </button>
                    </div>
                    <div className="sm:hidden text-xs text-gray-600 mt-1">
                      {coupon.description}
                    </div>
                  </td>
                  <td className="p-3 sm:p-4 hidden sm:table-cell">{coupon.description}</td>
                  <td className="p-3 sm:p-4">
                    <span className="font-medium text-sm">
                      {coupon.discount_type === 'PERCENTAGE' 
                        ? `${coupon.discount_value}%` 
                        : `₹${coupon.discount_value}`
                      }
                    </span>
                  </td>
                  <td className="p-3 sm:p-4 hidden md:table-cell">₹{coupon.min_order_amount}</td>
                  <td className="p-3 sm:p-4">
                    <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                      Active
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {activeCoupons.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              No active coupons found
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
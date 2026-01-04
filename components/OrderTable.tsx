import { Eye, Filter } from 'lucide-react'
import { Order } from '@/lib/data'

interface OrderTableProps {
  orders: Order[]
  onViewOrder: (order: Order) => void
  showFilters?: boolean
}

export function OrderTable({ orders, onViewOrder, showFilters = true }: OrderTableProps) {
  const getStatusColor = (status: string) => {
    const colors = {
      PLACED: 'bg-blue-100 text-blue-800',
      CONFIRMED: 'bg-yellow-100 text-yellow-800',
      PACKED: 'bg-purple-100 text-purple-800',
      BILLED: 'bg-indigo-100 text-indigo-800',
      OUT_FOR_DELIVERY: 'bg-orange-100 text-orange-800',
      DELIVERED: 'bg-green-100 text-green-800',
    }
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Orders</h3>
        {showFilters && (
          <button className="btn-secondary flex items-center space-x-2">
            <Filter className="w-4 h-4" />
            <span>Filter</span>
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-2 font-medium text-gray-700">Order ID</th>
              <th className="text-left py-3 px-2 font-medium text-gray-700">Customer</th>
              <th className="text-left py-3 px-2 font-medium text-gray-700">Status</th>
              <th className="text-left py-3 px-2 font-medium text-gray-700">Amount</th>
              <th className="text-left py-3 px-2 font-medium text-gray-700">Action</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-b border-gray-100">
                <td className="py-3 px-2 font-medium">{order.id}</td>
                <td className="py-3 px-2">{order.userName}</td>
                <td className="py-3 px-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                    {order.status.replace('_', ' ')}
                  </span>
                </td>
                <td className="py-3 px-2">₹{order.amount.toLocaleString()}</td>
                <td className="py-3 px-2">
                  <button
                    onClick={() => onViewOrder(order)}
                    className="p-2 text-gray-600 hover:text-primary-600"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/DashboardLayout'
import { KpiCard } from '@/components/KpiCard'
import { OrderTable } from '@/components/OrderTable'
import { OrderDrawer } from '@/components/OrderDrawer'
import { ShoppingCart, Clock, DollarSign, Users } from 'lucide-react'
import { orders, Order } from '@/lib/data'
import { useAppSelector } from '@/lib/store/hooks'

export default function SuperadminDashboard() {
  const router = useRouter()
  const { isAuthenticated, userRole } = useAppSelector(state => state.auth)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  useEffect(() => {
    if (!isAuthenticated || userRole !== 'superadmin') {
      router.push('/auth')
    }
  }, [isAuthenticated, userRole, router])

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order)
    setIsDrawerOpen(true)
  }

  const totalOrders = orders.length
  const pendingDeliveries = orders.filter(o => o.status !== 'DELIVERED').length
  const totalAmount = orders.reduce((sum, order) => sum + order.amount, 0)
  const outstandingAmount = orders
    .filter(o => o.status !== 'DELIVERED')
    .reduce((sum, order) => sum + order.amount, 0)

  return (
    <DashboardLayout title="Dashboard">
      <div className="space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            title="Total Orders"
            value={totalOrders}
            icon={<ShoppingCart className="w-6 h-6 text-primary-600" />}
            trend={{ value: "+12% from last month", isPositive: true }}
          />
          <KpiCard
            title="Pending Deliveries"
            value={pendingDeliveries}
            icon={<Clock className="w-6 h-6 text-primary-600" />}
          />
          <KpiCard
            title="Total Revenue"
            value={`₹${totalAmount.toLocaleString()}`}
            icon={<DollarSign className="w-6 h-6 text-primary-600" />}
            trend={{ value: "+8% from last month", isPositive: true }}
          />
          <KpiCard
            title="Outstanding Amount"
            value={`₹${outstandingAmount.toLocaleString()}`}
            icon={<Users className="w-6 h-6 text-primary-600" />}
          />
        </div>

        {/* Orders Table */}
        <OrderTable
          orders={orders}
          onViewOrder={handleViewOrder}
          showFilters={true}
        />

        {/* Order Drawer */}
        <OrderDrawer
          order={selectedOrder}
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
        />
      </div>
    </DashboardLayout>
  )
}
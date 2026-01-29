'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/DashboardLayout'
import { KpiCard } from '@/components/KpiCard'
import { ShoppingCart, Clock, DollarSign, Users, Tag } from 'lucide-react'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { useAppSelector } from '@/lib/store/hooks'

export default function SuperadminDashboard() {
  const router = useRouter()
  const { isAuthenticated, userRole } = useAppSelector(state => state.auth)
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingDeliveries: 0,
    totalRevenue: 0,
    totalUsers: 0
  })

  useEffect(() => {
    if (!isAuthenticated || userRole !== 'superadmin') {
      router.push('/auth')
    } else {
      fetchStats()
    }
  }, [isAuthenticated, userRole, router])

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('accessToken')
      const headers = {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
      }
      
      const [usersRes, ordersRes] = await Promise.all([
        fetch('/api/admins/users?role=user&page=1&limit=1', { headers }),
        fetch('/api/orders?page=1&limit=1', { headers })
      ])
      
      const [usersData, ordersData] = await Promise.all([
        usersRes.json(),
        ordersRes.json()
      ])
      
      if (usersData.success && ordersData.success) {
        const orders = ordersData.data.orders || []
        const pendingDeliveries = orders.filter((o: any) => !['DELIVERED', 'CANCELLED'].includes(o.status)).length
        const totalRevenue = orders.reduce((sum: number, order: any) => sum + (order.total_amount || 0), 0)
        
        setStats({
          totalOrders: ordersData.data.total || 0,
          pendingDeliveries,
          totalRevenue,
          totalUsers: usersData.data.total || 0
        })
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <DashboardLayout title="Superadmin Dashboard">
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" text="Loading dashboard..." />
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout title="Superadmin Dashboard">
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            title="Total Orders"
            value={stats.totalOrders}
            icon={<ShoppingCart className="w-6 h-6 text-primary-600" />}
          />
          <KpiCard
            title="Pending Deliveries"
            value={stats.pendingDeliveries}
            icon={<Clock className="w-6 h-6 text-primary-600" />}
          />
          <KpiCard
            title="Total Revenue"
            value={`₹${stats.totalRevenue.toLocaleString()}`}
            icon={<DollarSign className="w-6 h-6 text-primary-600" />}
          />
          <KpiCard
            title="Total Users"
            value={stats.totalUsers}
            icon={<Users className="w-6 h-6 text-primary-600" />}
          />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div 
            onClick={() => router.push('/dashboard/superadmin/users')}
            className="bg-white p-6 rounded-lg shadow hover:shadow-md cursor-pointer transition-shadow"
          >
            <div className="flex items-center">
              <Users className="w-8 h-8 text-blue-600 mr-3" />
              <div>
                <h3 className="font-semibold">Manage Users</h3>
                <p className="text-sm text-gray-600">View and manage user accounts</p>
              </div>
            </div>
          </div>
          
          <div 
            onClick={() => router.push('/dashboard/superadmin/admins')}
            className="bg-white p-6 rounded-lg shadow hover:shadow-md cursor-pointer transition-shadow"
          >
            <div className="flex items-center">
              <Users className="w-8 h-8 text-purple-600 mr-3" />
              <div>
                <h3 className="font-semibold">Manage Admins</h3>
                <p className="text-sm text-gray-600">View and manage admin accounts</p>
              </div>
            </div>
          </div>
          
          <div 
            onClick={() => router.push('/dashboard/superadmin/orders')}
            className="bg-white p-6 rounded-lg shadow hover:shadow-md cursor-pointer transition-shadow"
          >
            <div className="flex items-center">
              <ShoppingCart className="w-8 h-8 text-green-600 mr-3" />
              <div>
                <h3 className="font-semibold">Manage Orders</h3>
                <p className="text-sm text-gray-600">View and manage all orders</p>
              </div>
            </div>
          </div>
          
          <div 
            onClick={() => router.push('/dashboard/superadmin/coupons')}
            className="bg-white p-6 rounded-lg shadow hover:shadow-md cursor-pointer transition-shadow"
          >
            <div className="flex items-center">
              <Tag className="w-8 h-8 text-orange-600 mr-3" />
              <div>
                <h3 className="font-semibold">Manage Coupons</h3>
                <p className="text-sm text-gray-600">Create and manage discount coupons</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
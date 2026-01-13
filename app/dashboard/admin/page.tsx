'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/DashboardLayout'
import { ProductCatalog } from '@/components/ProductCatalog'
import { ShoppingCart } from '@/components/ShoppingCart'
import { OrderSuccess } from '@/components/OrderSuccess'
import { OrderTable } from '@/components/OrderTable'
import { OrderDrawer } from '@/components/OrderDrawer'
import { Plus, Users, MapPin } from 'lucide-react'
import { orders, users, products, Order, CartItem } from '@/lib/data'
import { useAppSelector } from '@/lib/store/hooks'

export default function AdminDashboard() {
  const router = useRouter()
  const { isAuthenticated, userRole } = useAppSelector(state => state.auth)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [showCreateUser, setShowCreateUser] = useState(false)
  const [selectedUser, setSelectedUser] = useState<string>('')
  const [cart, setCart] = useState<CartItem[]>([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [showOrderSuccess, setShowOrderSuccess] = useState(false)
  const [lastOrderId, setLastOrderId] = useState<string>('')

  useEffect(() => {
    if (!isAuthenticated || userRole !== 'admin') {
      router.push('/auth')
    }
  }, [isAuthenticated, userRole, router])

  // Filter data for current admin (mock: Amit Kumar)
  const adminOrders = orders.filter(order => order.adminName === 'Amit Kumar')
  const assignedUsers = users.filter(user => user.admin === 'Amit Kumar')

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order)
    setIsDrawerOpen(true)
  }

  const handlePlaceOrderForUser = (userId: string) => {
    const user = users.find(u => u.id === userId)
    if (user) {
      setSelectedUser(user.name)
      setCart([])
    }
  }

  const handleAddToCart = (productId: string) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === productId)
      if (existing) {
        return prev.map(item => 
          item.productId === productId 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }
      return [...prev, { productId, quantity: 1 }]
    })
  }

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart(prev => prev.filter(item => item.productId !== productId))
    } else {
      setCart(prev => prev.map(item => 
        item.productId === productId 
          ? { ...item, quantity }
          : item
      ))
    }
  }

  const handlePlaceOrder = () => {
    const orderId = `ORD${Date.now().toString().slice(-6)}`
    setLastOrderId(orderId)
    setCart([])
    setIsCartOpen(false)
    setShowOrderSuccess(true)
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  // Show product catalog if user is selected
  if (selectedUser) {
    return (
      <DashboardLayout 
        title={`Order for ${selectedUser}`}
        showCart={true}
        cartCount={cartCount}
        onCartClick={() => setIsCartOpen(true)}
      >
        <div className="mb-4">
          <button
            onClick={() => setSelectedUser('')}
            className="btn-secondary"
          >
            ← Back to Dashboard
          </button>
        </div>

        <ProductCatalog
          products={products}
          cart={cart}
          onAddToCart={handleAddToCart}
          onUpdateQuantity={handleUpdateQuantity}
          contextUser={selectedUser}
        />

        <ShoppingCart
          cart={cart}
          products={products}
          onUpdateQuantity={handleUpdateQuantity}
          onPlaceOrder={handlePlaceOrder}
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          contextUser={selectedUser}
        />

        <OrderSuccess
          isOpen={showOrderSuccess}
          onClose={() => {
            setShowOrderSuccess(false)
            setSelectedUser('')
          }}
          orderId={lastOrderId}
          contextUser={selectedUser}
        />
      </DashboardLayout>
    )
  }

  // Default admin dashboard view
  return (
    <DashboardLayout title="Sales Dashboard">
      <div className="space-y-6">
        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => setShowCreateUser(true)}
            className="card hover:shadow-md transition-shadow p-6 text-left"
          >
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-blue-50 rounded-lg">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold">Create New User</h3>
                <p className="text-sm text-gray-600">Add new shop owner to your zone</p>
              </div>
            </div>
          </button>

          <div className="card p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-3 bg-green-50 rounded-lg">
                <Plus className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold">Place Order for User</h3>
                <p className="text-sm text-gray-600">Create order on behalf of customer</p>
              </div>
            </div>
            <select
              onChange={(e) => e.target.value && handlePlaceOrderForUser(e.target.value)}
              className="input-field"
              defaultValue=""
            >
              <option value="">Select Customer</option>
              {assignedUsers.map(user => (
                <option key={user.id} value={user.id}>{user.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Assigned Zones & Users */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
              <MapPin className="w-5 h-5" />
              <span>Assigned Zones</span>
            </h3>
            <div className="space-y-2">
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="font-medium">North Delhi</p>
                <p className="text-sm text-gray-600">2 active customers</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="font-medium">Central Delhi</p>
                <p className="text-sm text-gray-600">1 active customer</p>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
              <Users className="w-5 h-5" />
              <span>Assigned Users</span>
            </h3>
            <div className="space-y-2">
              {assignedUsers.map(user => (
                <div key={user.id} className="p-3 bg-gray-50 rounded-lg flex justify-between items-center">
                  <div>
                    <p className="font-medium">{user.name}</p>
                    <p className="text-sm text-gray-600">{user.zone} • {user.phone}</p>
                  </div>
                  <button
                    onClick={() => handlePlaceOrderForUser(user.id)}
                    className="btn-primary text-sm px-3 py-1"
                  >
                    Add Order
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Orders Table */}
        <OrderTable
          orders={adminOrders}
          onViewOrder={handleViewOrder}
          showFilters={false}
        />

        {/* Order Drawer */}
        <OrderDrawer
          order={selectedOrder}
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
        />

        {/* Create User Modal */}
        {showCreateUser && (
          <div className="fixed inset-0 z-50 overflow-hidden">
            <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setShowCreateUser(false)} />
            <div className="absolute inset-x-4 top-20 bg-white rounded-lg shadow-xl max-w-md mx-auto">
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">Create New User</h3>
                <div className="space-y-4">
                  <input placeholder="Shop Name" className="input-field" />
                  <input placeholder="Owner Name" className="input-field" />
                  <input placeholder="Mobile Number" className="input-field" />
                  <select className="input-field">
                    <option>Select Zone</option>
                    <option>North Delhi</option>
                    <option>Central Delhi</option>
                  </select>
                  <div className="flex space-x-3">
                    <button className="btn-primary flex-1">Create User</button>
                    <button onClick={() => setShowCreateUser(false)} className="btn-secondary flex-1">Cancel</button>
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
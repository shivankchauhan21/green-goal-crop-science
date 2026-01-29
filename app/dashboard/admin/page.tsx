'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/DashboardLayout'
import { ProductCatalog } from '@/components/ProductCatalog'
import { ShoppingCart } from '@/components/ShoppingCart'
import { OrderSuccess } from '@/components/OrderSuccess'
import { zonesApi, Zone } from '@/lib/api/zones'
import { ProductOrderList } from '@/components/ProductOrderList'
import { CouponsManagement } from '@/components/CouponsManagement'
import { Plus, Users, ShoppingBag, Ticket, Search, Menu, X } from 'lucide-react'
import { useAppSelector } from '@/lib/store/hooks'
import { usersApi, ApiUser } from '@/lib/api/users'
import { ordersApi, ApiOrder } from '@/lib/api/orders'
import { couponsApi, Coupon } from '@/lib/api/coupons'
import { CartItem } from '@/lib/data'

type AdminView = 'dashboard' | 'users' | 'orders' | 'coupons' | 'create-order'

export default function AdminDashboard() {
  const router = useRouter()
  const { isAuthenticated, userRole, user } = useAppSelector(state => state.auth)
  const [currentView, setCurrentView] = useState<AdminView>('dashboard')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [users, setUsers] = useState<ApiUser[]>([])
  const [orders, setOrders] = useState<ApiOrder[]>([])
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [zones, setZones] = useState<Zone[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedUser, setSelectedUser] = useState<ApiUser | null>(null)
  const [cart, setCart] = useState<CartItem[]>([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [showOrderSuccess, setShowOrderSuccess] = useState(false)
  const [lastOrderId, setLastOrderId] = useState<string>('')
  const [searchTerm, setSearchTerm] = useState('')
  const [showCreateUser, setShowCreateUser] = useState(false)
  const [newUser, setNewUser] = useState({ name: '', phone: '', password: '', zoneId: '' })

  useEffect(() => {
    setMounted(true)
    if (!isAuthenticated || userRole !== 'admin') {
      router.push('/auth')
    } else {
      loadInitialData()
    }
  }, [isAuthenticated, userRole, router])

  const loadInitialData = async () => {
    setLoading(true)
    try {
      await Promise.all([
        loadUsers(),
        loadOrders(),
        loadCoupons(),
        loadZones()
      ])
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadUsers = async () => {
    try {
      const result = await usersApi.getAllUsers({ role: 'user' })
      if (result.success) {
        setUsers(result.data.users)
      }
    } catch (error) {
      console.error('Failed to load users:', error)
    }
  }

  const loadOrders = async () => {
    try {
      const result = await ordersApi.getUserOrders()
      if (result.success) {
        setOrders(result.data.orders)
      }
    } catch (error) {
      console.error('Failed to load orders:', error)
    }
  }

  const loadCoupons = async () => {
    try {
      const result = await couponsApi.getCoupons(true)
      if (result.success) {
        setCoupons(result.data.coupons)
      }
    } catch (error) {
      console.error('Failed to load coupons:', error)
    }
  }

  const loadZones = async () => {
    console.log('Loading zones for admin:', user?.id)
    try {
      const adminId = user?.id
      const result = await zonesApi.getZones(adminId)
      console.log('Zones fetched:', result)
      if (result.success) {
        setZones(result.data.zones)
      }
    } catch (error) {
      console.error('Failed to load zones:', error)
    }
  }

  const handleCreateUser = async () => {
    if (!newUser.name || !newUser.phone || !newUser.password || !newUser.zoneId) return
    
    try {
      const result = await usersApi.createUser({
        ...newUser,
        role: 'user',
        zoneIds: [newUser.zoneId]
      })
      
      if (result.success) {
        setShowCreateUser(false)
        setNewUser({ name: '', phone: '', password: '', zoneId: '' })
        await loadUsers()
      }
    } catch (error) {
      console.error('Failed to create user:', error)
    }
  }

  const handlePlaceOrderForUser = (user: ApiUser) => {
    setSelectedUser(user)
    setCart([])
    setCurrentView('create-order')
    setIsMobileMenuOpen(false)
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

  const handlePlaceOrder = async () => {
    if (!selectedUser || cart.length === 0) return

    try {
      const result = await ordersApi.createOrder({
        items: cart.map(item => ({
          productId: item.productId,
          quantity: item.quantity
        })),
        userId: selectedUser.id,
        deliveryAddress: selectedUser.address || 'Default address'
      })

      if (result.success) {
        setLastOrderId(result.data.id)
        setCart([])
        setIsCartOpen(false)
        setShowOrderSuccess(true)
        await loadOrders()
      }
    } catch (error) {
      console.error('Failed to place order:', error)
    }
  }

  const handleViewChange = (view: AdminView) => {
    setCurrentView(view)
    setIsMobileMenuOpen(false)
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.phone.includes(searchTerm)
  )

  const menuItems = [
    { key: 'dashboard', label: 'Dashboard', icon: Users },
    { key: 'users', label: 'Users', icon: Users },
    { key: 'orders', label: 'Orders', icon: ShoppingBag },
    { key: 'coupons', label: 'Coupons', icon: Ticket }
  ]

  // Create Order View
  if (currentView === 'create-order' && selectedUser) {
    return (
      <DashboardLayout 
        title={`Order for ${selectedUser.name}`}
        showCart={true}
        cartCount={cartCount}
        onCartClick={() => setIsCartOpen(true)}
      >
        <div className="mb-4">
          <button
            onClick={() => {
              setCurrentView('dashboard')
              setSelectedUser(null)
              setCart([])
            }}
            className="btn-secondary"
          >
            ← Back to Dashboard
          </button>
        </div>

        <ProductOrderList
          cart={cart}
          onAddToCart={handleAddToCart}
          onUpdateQuantity={handleUpdateQuantity}
        />

        <ShoppingCart
          cart={cart}
          onUpdateQuantity={handleUpdateQuantity}
          onPlaceOrder={handlePlaceOrder}
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          contextUser={selectedUser.name}
        />

        <OrderSuccess
          isOpen={showOrderSuccess}
          onClose={() => {
            setShowOrderSuccess(false)
            setCurrentView('dashboard')
            setSelectedUser(null)
          }}
          orderId={lastOrderId}
          contextUser={selectedUser.name}
        />
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout title="Admin Dashboard">
      <div className="flex h-full">
        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="lg:hidden fixed top-4 left-4 z-30 p-2 bg-white rounded-lg shadow-md"
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Sidebar */}
        <div className={`
          fixed lg:relative inset-y-0 left-0 z-40 w-64 bg-white border-r transform transition-transform duration-300 ease-in-out
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}>
          <div className="p-4 border-b">
            <h2 className="font-semibold text-gray-800">Admin Menu</h2>
          </div>
          <nav className="p-4 space-y-2">
            {menuItems.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => handleViewChange(key as AdminView)}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors ${
                  currentView === key
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Mobile Overlay */}
        {isMobileMenuOpen && (
          <div 
            className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}

        {/* Main Content */}
        <div className="flex-1 p-1 lg:p-2 overflow-auto">
          {/* Dashboard View */}
          {currentView === 'dashboard' && (
            <div className="space-y-4">
              {/* Stats Cards */}
              <div className="space-y-2">
                <button
                  onClick={() => handleViewChange('users')}
                  className="w-full bg-gradient-to-r from-blue-50 to-blue-100 p-3 rounded-lg border border-blue-200 hover:shadow-md transition-all duration-200"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                        <Users className="w-4 h-4 text-white" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-medium text-blue-700">Users</p>
                        <p className="text-xs text-blue-600">Manage customers</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-blue-700">{mounted ? users.length : 0}</p>
                    </div>
                  </div>
                </button>
                
                <button
                  onClick={() => handleViewChange('orders')}
                  className="w-full bg-gradient-to-r from-green-50 to-green-100 p-3 rounded-lg border border-green-200 hover:shadow-md transition-all duration-200"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                        <ShoppingBag className="w-4 h-4 text-white" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-medium text-green-700">Orders</p>
                        <p className="text-xs text-green-600">View my orders</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-green-700">{mounted ? orders.length : 0}</p>
                    </div>
                  </div>
                </button>
                
                <button
                  onClick={() => handleViewChange('coupons')}
                  className="w-full bg-gradient-to-r from-purple-50 to-purple-100 p-3 rounded-lg border border-purple-200 hover:shadow-md transition-all duration-200"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                        <Ticket className="w-4 h-4 text-white" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-medium text-purple-700">Coupons</p>
                        <p className="text-xs text-purple-600">Active discounts</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-purple-700">{mounted ? coupons.filter(c => c.is_active).length : 0}</p>
                    </div>
                  </div>
                </button>
              </div>
              
              {/* Quick Actions */}
              <div>
                <h2 className="text-base font-semibold mb-3">Quick Actions</h2>
                <div className="space-y-2">
                  <button
                    onClick={() => setShowCreateUser(true)}
                    className="w-full card p-3 hover:shadow-md transition-shadow text-left border border-dashed border-gray-300 hover:border-blue-400"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-50 rounded-lg">
                        <Plus className="w-4 h-4 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="text-sm font-medium">Add New User</h3>
                        <p className="text-xs text-gray-600">Create user with zone</p>
                      </div>
                    </div>
                  </button>
                  
                  <button
                    onClick={() => router.push('/admin/create-order')}
                    className="w-full card p-3 hover:shadow-md transition-shadow text-left border border-dashed border-gray-300 hover:border-green-400"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-green-50 rounded-lg">
                        <ShoppingBag className="w-4 h-4 text-green-600" />
                      </div>
                      <div>
                        <h3 className="text-sm font-medium">Create Order</h3>
                        <p className="text-xs text-gray-600">Full order management</p>
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Users View */}
          {currentView === 'users' && (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                <h1 className="text-lg font-semibold">Users ({filteredUsers.length})</h1>
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search users..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 pr-4 py-2 border rounded-lg w-full sm:w-auto text-sm"
                    />
                  </div>
                  <button
                    onClick={() => setShowCreateUser(true)}
                    className="btn-primary flex items-center justify-center space-x-2 w-full sm:w-auto text-sm px-3 py-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add User</span>
                  </button>
                </div>
              </div>
              
              {/* Cards View */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredUsers.map(user => (
                  <div key={user.id} className="card p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-base">{user.name}</h3>
                        <p className="text-sm text-gray-600">{user.phone}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          Created: {new Date(user.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <Users className="w-4 h-4 text-blue-600" />
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handlePlaceOrderForUser(user)}
                        className="btn-primary text-xs px-3 py-2 flex-1"
                      >
                        Create Order
                      </button>
                      <button
                        onClick={() => router.push(`/admin/create-order?userId=${user.id}`)}
                        className="btn-secondary text-xs px-3 py-2 flex-1"
                      >
                        New Order
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Orders View */}
          {currentView === 'orders' && (
            <div className="space-y-3">
              <h1 className="text-lg font-semibold">Orders ({orders.length})</h1>
              
              {/* Cards View */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {orders.map(order => (
                  <div key={order.id} className="card p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-base">#{order.orderNumber}</h3>
                        <p className="text-sm text-gray-600">{order.user?.name}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-lg text-green-600">₹{order.totalAmount}</div>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          order.status === 'DELIVERED' ? 'bg-green-100 text-green-800' :
                          order.status === 'OUT_FOR_DELIVERY' ? 'bg-blue-100 text-blue-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Coupons View */}
          {currentView === 'coupons' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h1 className="text-lg font-semibold">Coupons ({coupons.length})</h1>
                <span className="text-sm text-gray-600">{mounted ? coupons.filter(c => c.is_active).length : 0} active</span>
              </div>
              
              {/* Cards View */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {coupons.map(coupon => (
                  <div key={coupon.id} className="card p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-base">{coupon.code}</h3>
                        <p className="text-sm text-gray-600">
                          {coupon.discount_type === 'percentage' ? `${coupon.discount_value}% off` : `₹${coupon.discount_value} off`}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Min: ₹{coupon.min_order_amount} | Max: ₹{coupon.max_discount_amount}
                        </p>
                        <p className="text-xs text-gray-500">
                          Expires: {new Date(coupon.expiry_date).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          coupon.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {coupon.is_active ? 'Active' : 'Inactive'}
                        </span>
                        <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mt-2">
                          <Ticket className="w-4 h-4 text-purple-600" />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create User Modal */}
      {showCreateUser && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setShowCreateUser(false)} />
          <div className="absolute inset-x-4 top-20 bg-white rounded-lg shadow-xl max-w-md mx-auto">
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">Create New User</h3>
              <div className="space-y-4">
                <input 
                  placeholder="Shop Name" 
                  className="input-field"
                  value={newUser.name}
                  onChange={(e) => setNewUser(prev => ({ ...prev, name: e.target.value }))}
                />
                <input 
                  placeholder="Mobile Number" 
                  className="input-field"
                  value={newUser.phone}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 10)
                    setNewUser(prev => ({ ...prev, phone: value }))
                  }}
                  maxLength={10}
                  pattern="[0-9]{10}"
                />
                <input 
                  placeholder="Password" 
                  type="password"
                  className="input-field"
                  value={newUser.password}
                  onChange={(e) => setNewUser(prev => ({ ...prev, password: e.target.value }))}
                />
                <select
                  className="input-field"
                  value={newUser.zoneId}
                  onChange={(e) => setNewUser(prev => ({ ...prev, zoneId: e.target.value }))}
                >
                  <option value="">Select Zone</option>
                  {zones.map(zone => (
                    <option key={zone.id} value={zone.id}>{zone.name}</option>
                  ))}
                </select>
                <div className="flex space-x-3">
                  <button 
                    onClick={handleCreateUser}
                    className="btn-primary flex-1"
                    disabled={!newUser.name || !newUser.phone || !newUser.password || !newUser.zoneId}
                  >
                    Create User
                  </button>
                  <button 
                    onClick={() => {
                      setShowCreateUser(false)
                      setNewUser({ name: '', phone: '', password: '', zoneId: '' })
                    }} 
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
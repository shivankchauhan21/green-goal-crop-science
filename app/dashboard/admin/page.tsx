'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/DashboardLayout'
import { ProductCatalog } from '@/components/ProductCatalog'
import { ShoppingCart } from '@/components/ShoppingCart'
import { OrderSuccess } from '@/components/OrderSuccess'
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
  const { isAuthenticated, userRole } = useAppSelector(state => state.auth)
  const [currentView, setCurrentView] = useState<AdminView>('dashboard')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [users, setUsers] = useState<ApiUser[]>([])
  const [orders, setOrders] = useState<ApiOrder[]>([])
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedUser, setSelectedUser] = useState<ApiUser | null>(null)
  const [cart, setCart] = useState<CartItem[]>([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [showOrderSuccess, setShowOrderSuccess] = useState(false)
  const [lastOrderId, setLastOrderId] = useState<string>('')
  const [searchTerm, setSearchTerm] = useState('')
  const [showCreateUser, setShowCreateUser] = useState(false)
  const [newUser, setNewUser] = useState({ name: '', phone: '', password: '' })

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
        loadCoupons()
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

  const handleCreateUser = async () => {
    if (!newUser.name || !newUser.phone || !newUser.password) return
    
    try {
      const result = await usersApi.createUser({
        ...newUser,
        role: 'user'
      })
      
      if (result.success) {
        setShowCreateUser(false)
        setNewUser({ name: '', phone: '', password: '' })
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
          className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-md"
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
        <div className="flex-1 p-4 lg:p-6 overflow-auto">
          {/* Dashboard View */}
          {currentView === 'dashboard' && (
            <div className="space-y-6">
              <h1 className="text-2xl font-bold">Dashboard Overview</h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <button
                  onClick={() => handleViewChange('users')}
                  className="card p-6 hover:shadow-lg transition-all duration-200 text-left group cursor-pointer border-l-4 border-blue-500"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 group-hover:text-gray-700">Total Users</p>
                      <p className="text-3xl font-bold text-blue-600 group-hover:text-blue-700">{mounted ? users.length : 0}</p>
                      <p className="text-xs text-gray-500 mt-1">Click to manage</p>
                    </div>
                    <Users className="w-10 h-10 text-blue-500 group-hover:text-blue-600 transition-colors" />
                  </div>
                </button>
                
                <button
                  onClick={() => handleViewChange('orders')}
                  className="card p-6 hover:shadow-lg transition-all duration-200 text-left group cursor-pointer border-l-4 border-green-500"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 group-hover:text-gray-700">My Orders</p>
                      <p className="text-3xl font-bold text-green-600 group-hover:text-green-700">{mounted ? orders.length : 0}</p>
                      <p className="text-xs text-gray-500 mt-1">Click to view</p>
                    </div>
                    <ShoppingBag className="w-10 h-10 text-green-500 group-hover:text-green-600 transition-colors" />
                  </div>
                </button>
                
                <button
                  onClick={() => handleViewChange('coupons')}
                  className="card p-6 hover:shadow-lg transition-all duration-200 text-left group cursor-pointer border-l-4 border-purple-500"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 group-hover:text-gray-700">Active Coupons</p>
                      <p className="text-3xl font-bold text-purple-600 group-hover:text-purple-700">{mounted ? coupons.filter(c => c.is_active).length : 0}</p>
                      <p className="text-xs text-gray-500 mt-1">Click to view</p>
                    </div>
                    <Ticket className="w-10 h-10 text-purple-500 group-hover:text-purple-600 transition-colors" />
                  </div>
                </button>
                
                <div className="card p-6 border-l-4 border-orange-500">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Total Revenue</p>
                      <p className="text-3xl font-bold text-orange-600">
                        ₹{mounted ? orders.reduce((sum, order) => sum + order.totalAmount, 0).toLocaleString() : '0'}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">From my orders</p>
                    </div>
                    <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                      <span className="text-orange-600 font-bold text-lg">₹</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Users View */}
          {currentView === 'users' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                <h1 className="text-2xl font-bold">Users</h1>
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search users..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 pr-4 py-2 border rounded-lg w-full sm:w-auto"
                    />
                  </div>
                  <button
                    onClick={() => setShowCreateUser(true)}
                    className="btn-primary flex items-center justify-center space-x-2 w-full sm:w-auto"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add User</span>
                  </button>
                </div>
              </div>
              
              <div className="card">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-4">Name</th>
                        <th className="text-left p-4 hidden sm:table-cell">Phone</th>
                        <th className="text-left p-4 hidden md:table-cell">Created</th>
                        <th className="text-left p-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map(user => (
                        <tr key={user.id} className="border-b hover:bg-gray-50">
                          <td className="p-4">
                            <div className="font-medium">{user.name}</div>
                            <div className="sm:hidden text-sm text-gray-600">{user.phone}</div>
                          </td>
                          <td className="p-4 hidden sm:table-cell">{user.phone}</td>
                          <td className="p-4 hidden md:table-cell">{new Date(user.created_at).toLocaleDateString()}</td>
                          <td className="p-4">
                            <button
                              onClick={() => handlePlaceOrderForUser(user)}
                              className="btn-primary text-sm px-3 py-1"
                            >
                              Create Order
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Orders View */}
          {currentView === 'orders' && (
            <div className="space-y-4">
              <h1 className="text-2xl font-bold">My Orders</h1>
              <div className="card">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-4">Order ID</th>
                        <th className="text-left p-4 hidden sm:table-cell">Customer</th>
                        <th className="text-left p-4">Amount</th>
                        <th className="text-left p-4 hidden md:table-cell">Status</th>
                        <th className="text-left p-4 hidden lg:table-cell">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map(order => (
                        <tr key={order.id} className="border-b hover:bg-gray-50">
                          <td className="p-4 font-medium">{order.orderNumber}</td>
                          <td className="p-4 hidden sm:table-cell">{order.user?.name}</td>
                          <td className="p-4">₹{order.totalAmount}</td>
                          <td className="p-4 hidden md:table-cell">
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              order.status === 'DELIVERED' ? 'bg-green-100 text-green-800' :
                              order.status === 'OUT_FOR_DELIVERY' ? 'bg-blue-100 text-blue-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {order.status}
                            </span>
                          </td>
                          <td className="p-4 hidden lg:table-cell">{new Date(order.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Coupons View */}
          {currentView === 'coupons' && (
            <div className="space-y-4">
              <h1 className="text-2xl font-bold">Coupons</h1>
              <CouponsManagement 
                coupons={coupons}
              />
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
                  onChange={(e) => setNewUser(prev => ({ ...prev, phone: e.target.value }))}
                />
                <input 
                  placeholder="Password" 
                  type="password"
                  className="input-field"
                  value={newUser.password}
                  onChange={(e) => setNewUser(prev => ({ ...prev, password: e.target.value }))}
                />
                <div className="flex space-x-3">
                  <button 
                    onClick={handleCreateUser}
                    className="btn-primary flex-1"
                    disabled={!newUser.name || !newUser.phone || !newUser.password}
                  >
                    Create User
                  </button>
                  <button 
                    onClick={() => {
                      setShowCreateUser(false)
                      setNewUser({ name: '', phone: '', password: '' })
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
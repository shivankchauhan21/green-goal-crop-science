'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/DashboardLayout'
import { Pagination } from '@/components/Pagination'
import { LoadingSpinner, TableLoadingSkeleton } from '@/components/LoadingSpinner'
import { 
  Search, Plus, Edit, Trash2, Eye, Calendar, Percent, 
  DollarSign, Users, Clock, CheckCircle, XCircle, Tag
} from 'lucide-react'
import { useAppSelector } from '@/lib/store/hooks'
import { Coupon, CouponFormData } from '../types'
import { getAuthHeaders } from '../utils'

export default function CouponsManagement() {
  const router = useRouter()
  const { isAuthenticated, userRole } = useAppSelector(state => state.auth)
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [showInactive, setShowInactive] = useState(false)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  
  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null)
  
  // Form state
  const [formData, setFormData] = useState<CouponFormData>({
    code: '',
    description: '',
    discountType: 'PERCENTAGE',
    discountValue: 0,
    minOrderAmount: 0,
    maxDiscountAmount: undefined,
    usageLimit: undefined,
    validFrom: new Date().toISOString().split('T')[0],
    validUntil: ''
  })

  useEffect(() => {
    if (!isAuthenticated || userRole !== 'superadmin') {
      router.push('/auth')
    } else {
      fetchCoupons()
    }
  }, [isAuthenticated, userRole, router, page, showInactive])

  const fetchCoupons = async () => {
    setLoading(true)
    try {
      const includeInactive = showInactive ? '&includeInactive=true' : ''
      const response = await fetch(`/api/coupons?page=${page}&limit=30${includeInactive}`, {
        headers: getAuthHeaders()
      })
      const data = await response.json()
      
      if (data.success) {
        setCoupons(data.data.coupons || [])
        setTotal(data.data.total || data.data.coupons?.length || 0)
      }
    } catch (error) {
      console.error('Failed to fetch coupons:', error)
    } finally {
      setLoading(false)
    }
  }

  const createCoupon = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/coupons', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(formData)
      })
      
      if (response.ok) {
        await fetchCoupons()
        setShowCreateModal(false)
        resetForm()
      }
    } catch (error) {
      console.error('Failed to create coupon:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateCoupon = async () => {
    if (!selectedCoupon) return
    
    setLoading(true)
    try {
      const response = await fetch(`/api/coupons/${selectedCoupon.id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(formData)
      })
      
      if (response.ok) {
        await fetchCoupons()
        setShowEditModal(false)
        setSelectedCoupon(null)
        resetForm()
      }
    } catch (error) {
      console.error('Failed to update coupon:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleCouponStatus = async (coupon: Coupon) => {
    setLoading(true)
    try {
      const response = await fetch(`/api/coupons/${coupon.id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ isActive: !coupon.is_active })
      })
      
      if (response.ok) {
        await fetchCoupons()
      }
    } catch (error) {
      console.error('Failed to toggle coupon status:', error)
    } finally {
      setLoading(false)
    }
  }

  const deleteCoupon = async () => {
    if (!selectedCoupon) return
    
    setLoading(true)
    try {
      const response = await fetch(`/api/coupons/${selectedCoupon.id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      })
      
      if (response.ok) {
        await fetchCoupons()
        setShowDeleteModal(false)
        setSelectedCoupon(null)
      }
    } catch (error) {
      console.error('Failed to delete coupon:', error)
    } finally {
      setLoading(false)
    }
  }


  const resetForm = () => {
    setFormData({
      code: '',
      description: '',
      discountType: 'PERCENTAGE',
      discountValue: 0,
      minOrderAmount: 0,
      maxDiscountAmount: undefined,
      usageLimit: undefined,
      validFrom: new Date().toISOString().split('T')[0],
      validUntil: ''
    })
  }

  const handleEdit = (coupon: Coupon) => {
    setSelectedCoupon(coupon)
    setFormData({
      code: coupon.code,
      description: coupon.description || '',
      discountType: coupon.discount_type,
      discountValue: coupon.discount_value,
      minOrderAmount: coupon.min_order_amount || 0,
      maxDiscountAmount: coupon.max_discount_amount || undefined,
      usageLimit: coupon.usage_limit || undefined,
      validFrom: coupon.valid_from.split('T')[0],
      validUntil: coupon.valid_until ? coupon.valid_until.split('T')[0] : ''
    })
    setShowEditModal(true)
  }

  const isExpired = (coupon: Coupon) => {
    return coupon.valid_until && new Date(coupon.valid_until) < new Date()
  }

  const isUsageLimitReached = (coupon: Coupon) => {
    return coupon.usage_limit && coupon.used_count >= coupon.usage_limit
  }

  const getCouponStatus = (coupon: Coupon) => {
    if (!coupon.is_active) return { label: 'Inactive', color: 'bg-gray-100 text-gray-800' }
    if (isExpired(coupon)) return { label: 'Expired', color: 'bg-red-100 text-red-800' }
    if (isUsageLimitReached(coupon)) return { label: 'Limit Reached', color: 'bg-orange-100 text-orange-800' }
    return { label: 'Active', color: 'bg-green-100 text-green-800' }
  }

  const filteredCoupons = coupons.filter(coupon => {
    const matchesSearch = coupon.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         coupon.description?.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesSearch
  })

  return (
    <DashboardLayout title="Coupons Management">
      {loading && coupons.length === 0 ? (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Coupons Management</h2>
            <button disabled className="bg-gray-300 text-gray-500 px-4 py-2 rounded-lg">
              <Plus className="w-4 h-4 mr-2 inline" /> Add Coupon
            </button>
          </div>
          <div className="flex space-x-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search coupons..."
                disabled
                className="pl-10 pr-4 py-2 border rounded-lg w-full bg-gray-100"
              />
            </div>
            <label className="flex items-center space-x-2 text-sm text-gray-600">
              <input type="checkbox" disabled className="rounded" />
              <span>Show Inactive</span>
            </label>
          </div>
          <TableLoadingSkeleton />
        </div>
      ) : (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">Coupons Management</h2>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
          >
            <Plus className="w-4 h-4 mr-2" /> Add Coupon
          </button>
        </div>
        
        <div className="flex space-x-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search coupons by code or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border rounded-lg w-full"
            />
          </div>
          <label className="flex items-center space-x-2 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={showInactive}
              onChange={(e) => setShowInactive(e.target.checked)}
              className="rounded"
            />
            <span>Show Inactive</span>
          </label>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Coupon</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Discount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Usage</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Validity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredCoupons.map(coupon => {
                const status = getCouponStatus(coupon)
                return (
                  <tr key={coupon.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                          <Tag className="w-4 h-4 text-purple-600" />
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900">{coupon.code}</div>
                          <div className="text-sm text-gray-500">{coupon.description}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {coupon.discount_type === 'PERCENTAGE' ? (
                          <Percent className="w-4 h-4 text-green-600 mr-1" />
                        ) : (
                          <DollarSign className="w-4 h-4 text-green-600 mr-1" />
                        )}
                        <span className="text-sm font-medium">
                          {coupon.discount_type === 'PERCENTAGE' 
                            ? `${coupon.discount_value}%` 
                            : `₹${coupon.discount_value}`
                          }
                        </span>
                      </div>
                      {coupon.min_order_amount > 0 && (
                        <div className="text-xs text-gray-500">Min: ₹{coupon.min_order_amount}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm">
                        <Users className="w-4 h-4 text-gray-400 mr-1" />
                        <span>{coupon.used_count}</span>
                        {coupon.usage_limit && (
                          <span className="text-gray-500">/{coupon.usage_limit}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 text-gray-400 mr-1" />
                          {new Date(coupon.valid_from).toLocaleDateString()}
                        </div>
                        {coupon.valid_until && (
                          <div className="text-xs text-gray-500">
                            Until: {new Date(coupon.valid_until).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${status.color}`}>
                        {status.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => {
                            setSelectedCoupon(coupon)
                            setShowViewModal(true)
                          }}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEdit(coupon)}
                          className="text-green-600 hover:text-green-900"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => toggleCouponStatus(coupon)}
                          className={`${coupon.is_active ? 'text-orange-600 hover:text-orange-900' : 'text-green-600 hover:text-green-900'}`}
                        >
                          {coupon.is_active ? <XCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => {
                            setSelectedCoupon(coupon)
                            setShowDeleteModal(true)
                          }}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          
          <Pagination
            currentPage={page}
            totalItems={total}
            itemsPerPage={30}
            onPageChange={setPage}
            itemName="coupons"
          />
        </div>

        {/* Create/Edit Coupon Modal */}
        {(showCreateModal || showEditModal) && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4">
              <div className="fixed inset-0 bg-black opacity-50" onClick={() => {
                setShowCreateModal(false)
                setShowEditModal(false)
                resetForm()
              }}></div>
              <div className="bg-white rounded-lg p-6 w-full max-w-2xl relative z-10 max-h-[90vh] overflow-y-auto">
                <h3 className="text-lg font-semibold mb-4">
                  {showCreateModal ? 'Create New Coupon' : 'Edit Coupon'}
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Coupon Code *</label>
                    <input
                      type="text"
                      value={formData.code}
                      onChange={(e) => setFormData({...formData, code: e.target.value.toUpperCase()})}
                      className="w-full px-3 py-2 border rounded-lg"
                      placeholder="e.g., SAVE20"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Discount Type *</label>
                    <select
                      value={formData.discountType}
                      onChange={(e) => setFormData({...formData, discountType: e.target.value as 'PERCENTAGE' | 'FIXED'})}
                      className="w-full px-3 py-2 border rounded-lg"
                    >
                      <option value="PERCENTAGE">Percentage (%)</option>
                      <option value="FIXED">Fixed Amount (₹)</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Discount Value * {formData.discountType === 'PERCENTAGE' ? '(%)' : '(₹)'}
                    </label>
                    <input
                      type="number"
                      value={formData.discountValue}
                      onChange={(e) => setFormData({...formData, discountValue: parseFloat(e.target.value) || 0})}
                      className="w-full px-3 py-2 border rounded-lg"
                      min="0"
                      step={formData.discountType === 'PERCENTAGE' ? '1' : '0.01'}
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Min Order Amount (₹)</label>
                    <input
                      type="number"
                      value={formData.minOrderAmount || ''}
                      onChange={(e) => setFormData({...formData, minOrderAmount: parseFloat(e.target.value) || 0})}
                      className="w-full px-3 py-2 border rounded-lg"
                      min="0"
                      step="0.01"
                    />
                  </div>
                  
                  {formData.discountType === 'PERCENTAGE' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Max Discount Amount (₹)</label>
                      <input
                        type="number"
                        value={formData.maxDiscountAmount || ''}
                        onChange={(e) => setFormData({...formData, maxDiscountAmount: parseFloat(e.target.value) || undefined})}
                        className="w-full px-3 py-2 border rounded-lg"
                        min="0"
                        step="0.01"
                      />
                    </div>
                  )}
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Usage Limit</label>
                    <input
                      type="number"
                      value={formData.usageLimit || ''}
                      onChange={(e) => setFormData({...formData, usageLimit: parseInt(e.target.value) || undefined})}
                      className="w-full px-3 py-2 border rounded-lg"
                      min="1"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Valid From</label>
                    <input
                      type="date"
                      value={formData.validFrom}
                      onChange={(e) => setFormData({...formData, validFrom: e.target.value})}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Valid Until</label>
                    <input
                      type="date"
                      value={formData.validUntil}
                      onChange={(e) => setFormData({...formData, validUntil: e.target.value})}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      className="w-full px-3 py-2 border rounded-lg"
                      rows={3}
                      placeholder="Brief description of the coupon..."
                    />
                  </div>
                </div>

                <div className="flex space-x-3 mt-6">
                  <button
                    onClick={showCreateModal ? createCoupon : updateCoupon}
                    disabled={loading || !formData.code || !formData.discountValue}
                    className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center"
                  >
                    {loading ? <LoadingSpinner size="sm" /> : (showCreateModal ? 'Create Coupon' : 'Update Coupon')}
                  </button>
                  <button
                    onClick={() => {
                      setShowCreateModal(false)
                      setShowEditModal(false)
                      resetForm()
                    }}
                    className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* View Coupon Modal */}
        {showViewModal && selectedCoupon && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4">
              <div className="fixed inset-0 bg-black opacity-50" onClick={() => setShowViewModal(false)}></div>
              <div className="bg-white rounded-lg p-6 w-full max-w-2xl relative z-10">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-semibold">Coupon Details</h3>
                  <button
                    onClick={() => setShowViewModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XCircle className="w-6 h-6" />
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-medium text-gray-900 mb-3">Basic Information</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Code:</span>
                          <span className="font-medium">{selectedCoupon.code}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Type:</span>
                          <span>{selectedCoupon.discount_type}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Value:</span>
                          <span className="font-medium">
                            {selectedCoupon.discount_type === 'PERCENTAGE' 
                              ? `${selectedCoupon.discount_value}%` 
                              : `₹${selectedCoupon.discount_value}`
                            }
                          </span>
                        </div>
                        {selectedCoupon.description && (
                          <div>
                            <span className="text-gray-600">Description:</span>
                            <p className="text-gray-900 mt-1">{selectedCoupon.description}</p>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-medium text-gray-900 mb-3">Conditions</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Min Order:</span>
                          <span>₹{selectedCoupon.min_order_amount || 0}</span>
                        </div>
                        {selectedCoupon.max_discount_amount && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Max Discount:</span>
                            <span>₹{selectedCoupon.max_discount_amount}</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span className="text-gray-600">Usage Limit:</span>
                          <span>{selectedCoupon.usage_limit || 'Unlimited'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-medium text-gray-900 mb-3">Usage Statistics</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Times Used:</span>
                          <span className="font-medium">{selectedCoupon.used_count}</span>
                        </div>
                        {selectedCoupon.usage_limit && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Remaining:</span>
                            <span>{selectedCoupon.usage_limit - selectedCoupon.used_count}</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span className="text-gray-600">Status:</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCouponStatus(selectedCoupon).color}`}>
                            {getCouponStatus(selectedCoupon).label}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-medium text-gray-900 mb-3">Validity Period</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Valid From:</span>
                          <span>{new Date(selectedCoupon.valid_from).toLocaleDateString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Valid Until:</span>
                          <span>
                            {selectedCoupon.valid_until 
                              ? new Date(selectedCoupon.valid_until).toLocaleDateString()
                              : 'No expiry'
                            }
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Created:</span>
                          <span>{new Date(selectedCoupon.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && selectedCoupon && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4">
              <div className="fixed inset-0 bg-black opacity-50" onClick={() => setShowDeleteModal(false)}></div>
              <div className="bg-white rounded-lg p-6 w-full max-w-md relative z-10">
                <h3 className="text-lg font-semibold mb-4">Confirm Delete</h3>
                <p className="text-sm text-gray-600 mb-6">
                  Are you sure you want to delete coupon "{selectedCoupon.code}"? This action cannot be undone.
                </p>
                
                <div className="flex space-x-3">
                  <button
                    onClick={deleteCoupon}
                    disabled={loading}
                    className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center justify-center"
                  >
                    {loading ? <LoadingSpinner size="sm" /> : 'Delete'}
                  </button>
                  <button
                    onClick={() => setShowDeleteModal(false)}
                    className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      )}
    </DashboardLayout>
  )
}
